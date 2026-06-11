/**
 * Brew Haven Coffee Shop - Main JavaScript Utilities
 */

// Toast notification system
function showToast(message, type = 'info') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// Format currency
function formatPrice(price) {
  return `$${parseFloat(price).toFixed(2)}`;
}

// Format date
function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// Status badge HTML
function statusBadge(status) {
  return `<span class="badge badge-${status}">${status}</span>`;
}

// Mobile navigation toggle
function initMobileNav() {
  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      navLinks.classList.toggle('active');
    });
  }
}

// Update navbar based on auth state
function updateNavbar() {
  const user = api.getUser();
  const authLinks = document.getElementById('auth-links');
  const userMenu = document.getElementById('user-menu');
  const adminLink = document.getElementById('admin-link');
  const dashboardLink = document.getElementById('dashboard-link');

  if (api.isLoggedIn() && user) {
    if (authLinks) authLinks.style.display = 'none';
    if (userMenu) {
      userMenu.style.display = 'flex';
      const userName = userMenu.querySelector('.user-name');
      if (userName) userName.textContent = user.full_name.split(' ')[0];
    }
    if (adminLink) adminLink.style.display = api.isAdmin() ? 'block' : 'none';
    if (dashboardLink) dashboardLink.style.display = api.isAdmin() ? 'none' : 'block';
  } else {
    if (authLinks) authLinks.style.display = 'flex';
    if (userMenu) userMenu.style.display = 'none';
  }

  updateCartBadge();
}

// Update cart badge count
async function updateCartBadge() {
  const badge = document.querySelector('.cart-count');
  if (!badge) return;

  if (!api.isLoggedIn()) {
    badge.textContent = '0';
    badge.style.display = 'none';
    return;
  }

  try {
    const cart = await api.getCart();
    const count = cart.total_items || 0;
    badge.textContent = count;
    badge.style.display = count > 0 ? 'flex' : 'none';
  } catch {
    badge.textContent = '0';
    badge.style.display = 'none';
  }
}

// Logout handler
async function handleLogout() {
  try {
    await api.logout();
  } catch {
    // Continue logout even if API fails
  }
  api.clearSession();
  showToast('Logged out successfully', 'success');
  setTimeout(() => {
    window.location.href = '/index.html';
  }, 500);
}

// Protect pages that require authentication
function requireAuth(redirectUrl = '/login.html') {
  if (!api.isLoggedIn()) {
    window.location.href = redirectUrl;
    return false;
  }
  return true;
}

// Protect admin pages
function requireAdmin() {
  if (!requireAuth()) return false;
  if (!api.isAdmin()) {
    showToast('Admin access required', 'error');
    window.location.href = '/index.html';
    return false;
  }
  return true;
}

// Form validation helper
function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePassword(password) {
  return password.length >= 6;
}

// Set active nav link
function setActiveNav() {
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach((link) => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
}

// Modal helpers
function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.add('active');
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.remove('active');
}

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  updateNavbar();
  setActiveNav();

  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      handleLogout();
    });
  }

  document.querySelectorAll('.modal-overlay').forEach((overlay) => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay.classList.remove('active');
    });
  });
});
