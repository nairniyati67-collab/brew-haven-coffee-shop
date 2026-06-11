/**
 * Brew Haven Coffee Shop - Dashboard Module (Admin & Customer)
 */

// ---- Customer Dashboard ----
async function loadCustomerDashboard() {
  if (!requireAuth()) return;

  const user = api.getUser();
  const welcomeEl = document.getElementById('welcome-name');
  if (welcomeEl && user) welcomeEl.textContent = user.full_name;

  loadCustomerOrders();
  loadCustomerFavorites();
  loadCustomerProfile();
}

async function loadCustomerOrders() {
  const container = document.getElementById('order-history');
  if (!container) return;

  try {
    const orders = await api.getMyOrders();

    if (orders.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">📦</div>
          <h3>No orders yet</h3>
          <p>Start by exploring our coffee menu!</p>
          <a href="/menu.html" class="btn btn-primary" style="margin-top: 1rem;">Browse Menu</a>
        </div>`;
      return;
    }

    container.innerHTML = `
      <div class="table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Date</th>
              <th>Items</th>
              <th>Total</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${orders.map((order) => `
              <tr>
                <td>#${order.id}</td>
                <td>${formatDate(order.created_at)}</td>
                <td>${order.items.length} item(s)</td>
                <td>${formatPrice(order.total_amount)}</td>
                <td>${statusBadge(order.order_status)}</td>
                <td>
                  ${order.order_status === 'pending' || order.order_status === 'preparing'
                    ? `<button class="btn btn-danger btn-sm" onclick="cancelCustomerOrder(${order.id})">Cancel</button>`
                    : '—'}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>`;
  } catch (error) {
    container.innerHTML = `<div class="alert alert-error">${error.message}</div>`;
  }
}

async function cancelCustomerOrder(orderId) {
  if (!confirm('Are you sure you want to cancel this order?')) return;
  try {
    await api.cancelOrder(orderId);
    showToast('Order cancelled', 'info');
    loadCustomerOrders();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function loadCustomerFavorites() {
  const container = document.getElementById('favorites-list');
  if (!container) return;

  try {
    const favorites = await api.getFavorites();

    if (favorites.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">♡</div>
          <h3>No favorites yet</h3>
          <p>Heart your favorite coffees from the menu!</p>
        </div>`;
      return;
    }

    container.innerHTML = `<div class="coffee-grid">${favorites.map((fav) => {
      const p = fav.product;
      const img = getCoffeeImage(p);
      return `
        <div class="coffee-card">
          <div class="coffee-card-img-wrap">
            <img src="${img}" alt="${p.name}" class="coffee-card-img"
                 onerror="handleImgError(this, 'coffee')">
            <span class="coffee-category">${p.category}</span>
          </div>
          <div class="coffee-card-body">
            <h3 class="card-title">${p.name}</h3>
            <span class="card-price">${formatPrice(p.price)}</span>
          </div>
          <div class="coffee-card-footer">
            <a href="/product-details.html?id=${p.id}" class="btn btn-secondary btn-sm">View</a>
            <button class="btn btn-danger btn-sm" onclick="removeFavItem(${p.id})">Remove</button>
          </div>
        </div>`;
    }).join('')}</div>`;
  } catch (error) {
    container.innerHTML = `<div class="alert alert-error">${error.message}</div>`;
  }
}

async function removeFavItem(productId) {
  try {
    await api.removeFavorite(productId);
    showToast('Removed from favorites', 'info');
    loadCustomerFavorites();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function loadCustomerProfile() {
  const form = document.getElementById('profile-form');
  if (!form) return;

  try {
    const user = await api.getProfile();
    document.getElementById('profile-name').value = user.full_name;
    document.getElementById('profile-email').value = user.email;
    document.getElementById('profile-role').value = user.role;
    document.getElementById('profile-joined').value = formatDate(user.created_at);
  } catch (error) {
    showToast(error.message, 'error');
  }
}

// ---- Admin Dashboard ----
async function loadAdminDashboard() {
  if (!requireAdmin()) return;

  try {
    const data = await api.getDashboard();
    const stats = data.stats;

    document.getElementById('stat-users').textContent = stats.total_users;
    document.getElementById('stat-orders').textContent = stats.total_orders;
    document.getElementById('stat-revenue').textContent = formatPrice(stats.total_revenue);
    document.getElementById('stat-products').textContent = stats.total_products;

    loadRecentOrders(data.recent_orders);
    loadInventory();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

function loadRecentOrders(orders) {
  const container = document.getElementById('recent-orders');
  if (!container) return;

  if (!orders || orders.length === 0) {
    container.innerHTML = '<p style="text-align:center; color: var(--text-light);">No orders yet</p>';
    return;
  }

  container.innerHTML = `
    <div class="table-container">
      <table class="data-table">
        <thead>
          <tr>
            <th>Order ID</th>
            <th>User ID</th>
            <th>Total</th>
            <th>Status</th>
            <th>Date</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          ${orders.map((order) => `
            <tr>
              <td>#${order.id}</td>
              <td>${order.user_id}</td>
              <td>${formatPrice(order.total_amount)}</td>
              <td>${statusBadge(order.order_status)}</td>
              <td>${formatDate(order.created_at)}</td>
              <td>
                <select class="filter-select" style="padding: 0.4rem; min-width: 120px; font-size: 0.8rem;"
                  onchange="updateStatus(${order.id}, this.value)">
                  <option value="">Update...</option>
                  <option value="pending" ${order.order_status === 'pending' ? 'selected' : ''}>Pending</option>
                  <option value="preparing" ${order.order_status === 'preparing' ? 'selected' : ''}>Preparing</option>
                  <option value="completed" ${order.order_status === 'completed' ? 'selected' : ''}>Completed</option>
                  <option value="cancelled" ${order.order_status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
                </select>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>`;
}

async function updateStatus(orderId, status) {
  if (!status) return;
  try {
    await api.updateOrderStatus(orderId, status);
    showToast('Order status updated', 'success');
    loadAdminDashboard();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function loadInventory() {
  const container = document.getElementById('inventory-table');
  if (!container) return;

  try {
    const coffees = await api.getCoffees();
    container.innerHTML = `
      <div class="table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${coffees.map((c) => `
              <tr>
                <td>${c.id}</td>
                <td>${c.name}</td>
                <td>${c.category}</td>
                <td>${formatPrice(c.price)}</td>
                <td>${c.stock_quantity}</td>
                <td>
                  <button class="btn btn-secondary btn-sm" onclick="editCoffee(${c.id})">Edit</button>
                  <button class="btn btn-danger btn-sm" onclick="deleteCoffeeItem(${c.id})">Delete</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>`;
  } catch (error) {
    container.innerHTML = `<div class="alert alert-error">${error.message}</div>`;
  }
}

async function deleteCoffeeItem(id) {
  if (!confirm('Delete this coffee product?')) return;
  try {
    await api.deleteCoffee(id);
    showToast('Product deleted', 'success');
    loadInventory();
    const dash = await api.getDashboard();
    document.getElementById('stat-products').textContent = dash.stats.total_products;
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function editCoffee(id) {
  try {
    const coffee = await api.getCoffee(id);
    document.getElementById('edit-coffee-id').value = coffee.id;
    document.getElementById('edit-name').value = coffee.name;
    document.getElementById('edit-category').value = coffee.category;
    document.getElementById('edit-description').value = coffee.description || '';
    document.getElementById('edit-price').value = coffee.price;
    document.getElementById('edit-stock').value = coffee.stock_quantity;
    document.getElementById('edit-image').value = coffee.image_url || '';
    openModal('edit-coffee-modal');
  } catch (error) {
    showToast(error.message, 'error');
  }
}

// Tab switching
function switchTab(tabId) {
  document.querySelectorAll('.tab-btn').forEach((btn) => btn.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach((tab) => tab.classList.remove('active'));

  const btn = document.querySelector(`[data-tab="${tabId}"]`);
  const content = document.getElementById(tabId);
  if (btn) btn.classList.add('active');
  if (content) content.classList.add('active');
}

document.addEventListener('DOMContentLoaded', () => {
  // Customer dashboard tabs
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  // Customer profile form
  const profileForm = document.getElementById('profile-form');
  if (profileForm) {
    profileForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const data = { full_name: document.getElementById('profile-name').value };
      const newPassword = document.getElementById('profile-password').value;
      if (newPassword) data.password = newPassword;

      try {
        await api.updateProfile(data);
        const updated = await api.getProfile();
        api.setSession(api.getToken(), updated);
        showToast('Profile updated successfully', 'success');
        document.getElementById('profile-password').value = '';
      } catch (error) {
        showToast(error.message, 'error');
      }
    });
  }

  // Settings form
  const settingsForm = document.getElementById('settings-form');
  if (settingsForm) {
    settingsForm.addEventListener('submit', (e) => {
      e.preventDefault();
      showToast('Settings saved successfully', 'success');
    });
  }

  // Add coffee form (admin)
  const addCoffeeForm = document.getElementById('add-coffee-form');
  if (addCoffeeForm) {
    addCoffeeForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const data = {
        name: document.getElementById('add-name').value,
        category: document.getElementById('add-category').value,
        description: document.getElementById('add-description').value,
        price: parseFloat(document.getElementById('add-price').value),
        stock_quantity: parseInt(document.getElementById('add-stock').value),
        image_url: document.getElementById('add-image').value || IMAGES.fallbackCoffee,
      };
      try {
        await api.createCoffee(data);
        showToast('Coffee added successfully', 'success');
        addCoffeeForm.reset();
        closeModal('add-coffee-modal');
        loadInventory();
        const dash = await api.getDashboard();
        document.getElementById('stat-products').textContent = dash.stats.total_products;
      } catch (error) {
        showToast(error.message, 'error');
      }
    });
  }

  // Edit coffee form (admin)
  const editCoffeeForm = document.getElementById('edit-coffee-form');
  if (editCoffeeForm) {
    editCoffeeForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = document.getElementById('edit-coffee-id').value;
      const data = {
        name: document.getElementById('edit-name').value,
        category: document.getElementById('edit-category').value,
        description: document.getElementById('edit-description').value,
        price: parseFloat(document.getElementById('edit-price').value),
        stock_quantity: parseInt(document.getElementById('edit-stock').value),
        image_url: document.getElementById('edit-image').value || IMAGES.fallbackCoffee,
      };
      try {
        await api.updateCoffee(id, data);
        showToast('Coffee updated successfully', 'success');
        closeModal('edit-coffee-modal');
        loadInventory();
      } catch (error) {
        showToast(error.message, 'error');
      }
    });
  }

  if (document.getElementById('customer-dashboard')) loadCustomerDashboard();
  if (document.getElementById('admin-dashboard')) loadAdminDashboard();
});
