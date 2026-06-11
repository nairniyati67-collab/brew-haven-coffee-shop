/**
 * Brew Haven Coffee Shop - API Client
 * Handles all REST API communication with FastAPI backend
 */

const API_BASE = window.location.origin;

class ApiClient {
  constructor() {
    this.baseUrl = API_BASE;
  }

  getToken() {
    return localStorage.getItem('brew_haven_token');
  }

  getUser() {
    const user = localStorage.getItem('brew_haven_user');
    return user ? JSON.parse(user) : null;
  }

  setSession(token, user) {
    localStorage.setItem('brew_haven_token', token);
    localStorage.setItem('brew_haven_user', JSON.stringify(user));
  }

  clearSession() {
    localStorage.removeItem('brew_haven_token');
    localStorage.removeItem('brew_haven_user');
  }

  isLoggedIn() {
    return !!this.getToken();
  }

  isAdmin() {
    const user = this.getUser();
    return user && user.role === 'admin';
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, { ...options, headers });

      if (response.status === 204) {
        return null;
      }

      const data = await response.json();

      if (!response.ok) {
        let message = 'Request failed';
        if (typeof data.detail === 'string') {
          message = data.detail;
        } else if (Array.isArray(data.detail)) {
          message = data.detail.map((e) => e.msg || e).join(', ');
        } else if (data.message) {
          message = data.message;
        }
        throw new Error(message);
      }

      return data;
    } catch (error) {
      if (error.message === 'Failed to fetch') {
        throw new Error('Unable to connect to server. Please ensure the backend is running.');
      }
      throw error;
    }
  }

  // Auth APIs
  register(userData) {
    return this.request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  login(credentials) {
    return this.request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  logout() {
    return this.request('/api/auth/logout', { method: 'POST' });
  }

  getProfile() {
    return this.request('/api/auth/me');
  }

  updateProfile(userData) {
    return this.request('/api/auth/me', {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  }

  forgotPassword(email) {
    return this.request('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  // Coffee APIs
  getCoffees(search = '', category = '') {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (category) params.append('category', category);
    const query = params.toString() ? `?${params}` : '';
    return this.request(`/api/coffee/${query}`);
  }

  getCoffee(id) {
    return this.request(`/api/coffee/${id}`);
  }

  getCategories() {
    return this.request('/api/coffee/categories');
  }

  createCoffee(data) {
    return this.request('/api/coffee/', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  updateCoffee(id, data) {
    return this.request(`/api/coffee/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  deleteCoffee(id) {
    return this.request(`/api/coffee/${id}`, { method: 'DELETE' });
  }

  // Cart APIs
  getCart() {
    return this.request('/api/cart/');
  }

  addToCart(productId, quantity = 1) {
    return this.request('/api/cart/add', {
      method: 'POST',
      body: JSON.stringify({ product_id: productId, quantity }),
    });
  }

  updateCartItem(cartId, quantity) {
    return this.request(`/api/cart/${cartId}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity }),
    });
  }

  removeFromCart(cartId) {
    return this.request(`/api/cart/${cartId}`, { method: 'DELETE' });
  }

  clearCart() {
    return this.request('/api/cart/', { method: 'DELETE' });
  }

  // Order APIs
  placeOrder() {
    return this.request('/api/orders/place', { method: 'POST' });
  }

  getMyOrders() {
    return this.request('/api/orders/my-orders');
  }

  getAllOrders() {
    return this.request('/api/orders/');
  }

  getOrder(id) {
    return this.request(`/api/orders/${id}`);
  }

  updateOrderStatus(orderId, status) {
    return this.request(`/api/orders/${orderId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ order_status: status }),
    });
  }

  cancelOrder(orderId) {
    return this.request(`/api/orders/${orderId}/cancel`, { method: 'PUT' });
  }

  // Favorites APIs
  getFavorites() {
    return this.request('/api/favorites/');
  }

  addFavorite(productId) {
    return this.request('/api/favorites/', {
      method: 'POST',
      body: JSON.stringify({ product_id: productId }),
    });
  }

  removeFavorite(productId) {
    return this.request(`/api/favorites/${productId}`, { method: 'DELETE' });
  }

  // Admin APIs
  getDashboard() {
    return this.request('/api/admin/dashboard');
  }

  getUsers() {
    return this.request('/api/admin/users');
  }
}

const api = new ApiClient();
