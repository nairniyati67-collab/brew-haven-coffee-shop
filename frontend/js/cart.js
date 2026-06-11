/**
 * Brew Haven Coffee Shop - Cart & Checkout Module
 */

async function loadCart() {
  const container = document.getElementById('cart-items');
  const summary = document.getElementById('cart-summary');
  const loading = document.getElementById('loading');

  if (!container) return;

  if (!requireAuth()) return;

  try {
    const cart = await api.getCart();
    if (loading) loading.style.display = 'none';

    if (!cart.items || cart.items.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">🛒</div>
          <h3>Your cart is empty</h3>
          <p>Add some delicious coffee to get started!</p>
          <a href="/menu.html" class="btn btn-primary" style="margin-top: 1rem;">Browse Menu</a>
        </div>`;
      if (summary) summary.style.display = 'none';
      return;
    }

    container.innerHTML = cart.items.map((item) => {
      const img = getCoffeeImage(item.product);
      return `
      <div class="cart-item" data-id="${item.id}">
        <img src="${img}" alt="${item.product.name}" class="cart-item-img"
             onerror="handleImgError(this, 'coffee')">
        <div class="cart-item-info">
          <h3>${item.product.name}</h3>
          <p style="color: var(--text-light); font-size: 0.9rem;">${item.product.category}</p>
          <p class="card-price">${formatPrice(item.product.price)} each</p>
        </div>
        <div class="quantity-control">
          <button class="qty-btn" onclick="updateQty(${item.id}, ${item.quantity - 1})">−</button>
          <span style="font-weight: 600; min-width: 30px; text-align: center;">${item.quantity}</span>
          <button class="qty-btn" onclick="updateQty(${item.id}, ${item.quantity + 1})">+</button>
        </div>
        <div style="text-align: right;">
          <p class="card-price">${formatPrice(item.product.price * item.quantity)}</p>
          <button class="btn btn-danger btn-sm" style="margin-top: 0.5rem;" onclick="removeItem(${item.id})">Remove</button>
        </div>
      </div>`;
    }).join('');

    if (summary) {
      summary.style.display = 'block';
      document.getElementById('subtotal').textContent = formatPrice(cart.total_price);
      document.getElementById('total').textContent = formatPrice(cart.total_price);
      document.getElementById('item-count').textContent = cart.total_items;
    }
  } catch (error) {
    if (loading) loading.style.display = 'none';
    container.innerHTML = `<div class="alert alert-error">${error.message}</div>`;
  }
}

async function updateQty(cartId, newQty) {
  if (newQty < 1) {
    await removeItem(cartId);
    return;
  }
  try {
    await api.updateCartItem(cartId, newQty);
    loadCart();
    updateCartBadge();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function removeItem(cartId) {
  try {
    await api.removeFromCart(cartId);
    showToast('Item removed from cart', 'info');
    loadCart();
    updateCartBadge();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function loadCheckout() {
  const container = document.getElementById('checkout-items');
  const loading = document.getElementById('loading');

  if (!container) return;
  if (!requireAuth()) return;

  try {
    const cart = await api.getCart();
    if (loading) loading.style.display = 'none';

    if (!cart.items || cart.items.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">🛒</div>
          <h3>Nothing to checkout</h3>
          <a href="/menu.html" class="btn btn-primary" style="margin-top: 1rem;">Browse Menu</a>
        </div>`;
      return;
    }

    container.innerHTML = `
      <div class="card" style="padding: 1.5rem; margin-bottom: 1.5rem;">
        <h3 style="margin-bottom: 1rem;">Order Summary</h3>
        ${cart.items.map((item) => `
          <div class="summary-row">
            <span>${item.product.name} × ${item.quantity}</span>
            <span>${formatPrice(item.product.price * item.quantity)}</span>
          </div>
        `).join('')}
        <div class="summary-row summary-total">
          <span>Total (${cart.total_items} items)</span>
          <span>${formatPrice(cart.total_price)}</span>
        </div>
      </div>
      <div class="card" style="padding: 1.5rem;">
        <h3 style="margin-bottom: 1rem;">Delivery Information</h3>
        <p style="color: var(--text-light); margin-bottom: 1rem;">
          Your order will be prepared at Brew Haven Coffee Shop. Pick up at the counter when ready.
        </p>
        <div class="form-group">
          <label>Special Instructions (optional)</label>
          <textarea class="form-control form-control-plain" id="special-notes" rows="3"
            placeholder="Any special requests for your order..."></textarea>
        </div>
        <button class="btn btn-primary btn-lg" style="width: 100%; margin-top: 1rem;" id="place-order-btn"
          onclick="placeOrder()">
          Place Order — ${formatPrice(cart.total_price)}
        </button>
      </div>`;
  } catch (error) {
    if (loading) loading.style.display = 'none';
    container.innerHTML = `<div class="alert alert-error">${error.message}</div>`;
  }
}

async function placeOrder() {
  const btn = document.getElementById('place-order-btn');
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Placing Order...';
  }

  try {
    const result = await api.placeOrder();
    showToast(result.message, 'success');
    updateCartBadge();
    setTimeout(() => {
      window.location.href = '/customer-dashboard.html';
    }, 1500);
  } catch (error) {
    showToast(error.message, 'error');
    if (btn) {
      btn.disabled = false;
      btn.textContent = 'Place Order';
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('cart-items')) loadCart();
  if (document.getElementById('checkout-items')) loadCheckout();
});
