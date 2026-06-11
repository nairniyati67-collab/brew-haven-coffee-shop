/**
 * Brew Haven Coffee Shop - Menu & Product Module
 */

let allCoffees = [];

async function loadMenu() {
  const grid = document.getElementById('coffee-grid');
  const loading = document.getElementById('loading');
  const searchInput = document.getElementById('search-input');
  const categoryFilter = document.getElementById('category-filter');

  if (!grid) return;

  try {
    const search = searchInput ? searchInput.value : '';
    const category = categoryFilter ? categoryFilter.value : '';
    allCoffees = await api.getCoffees(search, category);

    if (loading) loading.style.display = 'none';

    if (allCoffees.length === 0) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column: 1/-1;">
          <div class="empty-state-icon">☕</div>
          <h3>No coffees found</h3>
          <p>Try adjusting your search or filter criteria</p>
        </div>`;
      return;
    }

    grid.innerHTML = allCoffees.map((coffee) => createCoffeeCard(coffee)).join('');
  } catch (error) {
    if (loading) loading.style.display = 'none';
    grid.innerHTML = `<div class="alert alert-error" style="grid-column: 1/-1;">${error.message}</div>`;
  }
}

function createCoffeeCard(coffee) {
  const img = getCoffeeImage(coffee);
  return `
    <div class="coffee-card" data-id="${coffee.id}">
      <div class="coffee-card-img-wrap">
        <img src="${img}" alt="${coffee.name}" class="coffee-card-img" loading="lazy"
             onerror="handleImgError(this, 'coffee')">
        <span class="coffee-category">${coffee.category}</span>
      </div>
      <div class="coffee-card-body">
        <h3 class="card-title">${coffee.name}</h3>
        <p class="card-text">${(coffee.description || '').substring(0, 80)}${coffee.description && coffee.description.length > 80 ? '...' : ''}</p>
        <span class="card-price">${formatPrice(coffee.price)}</span>
      </div>
      <div class="coffee-card-footer">
        <a href="/product-details.html?id=${coffee.id}" class="btn btn-secondary btn-sm">View Details</a>
        <button class="btn btn-primary btn-sm" onclick="handleAddToCart(${coffee.id})" ${coffee.stock_quantity === 0 ? 'disabled' : ''}>
          ${coffee.stock_quantity === 0 ? 'Out of Stock' : 'Add to Cart'}
        </button>
      </div>
    </div>`;
}

async function handleAddToCart(productId) {
  if (!api.isLoggedIn()) {
    showToast('Please login to add items to cart', 'info');
    setTimeout(() => { window.location.href = '/login.html'; }, 1000);
    return;
  }

  try {
    await api.addToCart(productId, 1);
    showToast('Added to cart!', 'success');
    updateCartBadge();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function loadCategories() {
  const select = document.getElementById('category-filter');
  if (!select) return;

  try {
    const categories = await api.getCategories();
    categories.forEach((cat) => {
      const option = document.createElement('option');
      option.value = cat;
      option.textContent = cat;
      select.appendChild(option);
    });
  } catch (error) {
    console.error('Failed to load categories:', error);
  }
}

async function loadProductDetails() {
  const params = new URLSearchParams(window.location.search);
  const productId = params.get('id');
  const container = document.getElementById('product-detail');

  if (!productId || !container) return;

  try {
    const coffee = await api.getCoffee(productId);
    const img = getCoffeeImage(coffee, 'detail');

    container.innerHTML = `
      <div class="product-detail">
        <img src="${img}" alt="${coffee.name}" class="product-detail-img"
             onerror="handleImgError(this, 'coffee')">
        <div class="product-detail-info">
          <span class="badge badge-preparing">${coffee.category}</span>
          <h1>${coffee.name}</h1>
          <p class="product-detail-price">${formatPrice(coffee.price)}</p>
          <p style="color: var(--text-light); line-height: 1.8; margin: 1rem 0;">
            ${coffee.description || 'A delicious brew crafted with care.'}
          </p>
          <p><strong>Stock:</strong> ${coffee.stock_quantity} available</p>
          <div class="product-actions">
            <div class="quantity-control">
              <button class="qty-btn" onclick="changeDetailQty(-1)">−</button>
              <span id="detail-qty" style="font-weight: 600; min-width: 30px; text-align: center;">1</span>
              <button class="qty-btn" onclick="changeDetailQty(1)">+</button>
            </div>
            <button class="btn btn-primary btn-lg" onclick="addDetailToCart(${coffee.id})" ${coffee.stock_quantity === 0 ? 'disabled' : ''}>
              Add to Cart
            </button>
            <button class="btn btn-secondary" onclick="toggleFavorite(${coffee.id})" id="fav-btn">
              ♡ Add to Favorites
            </button>
          </div>
        </div>
      </div>`;

    if (api.isLoggedIn()) {
      checkFavoriteStatus(coffee.id);
    }
  } catch (error) {
    container.innerHTML = `<div class="alert alert-error">${error.message}</div>`;
  }
}

let detailQty = 1;

function changeDetailQty(delta) {
  const qtyEl = document.getElementById('detail-qty');
  detailQty = Math.max(1, detailQty + delta);
  if (qtyEl) qtyEl.textContent = detailQty;
}

async function addDetailToCart(productId) {
  if (!api.isLoggedIn()) {
    showToast('Please login first', 'info');
    setTimeout(() => { window.location.href = '/login.html'; }, 1000);
    return;
  }
  try {
    await api.addToCart(productId, detailQty);
    showToast('Added to cart!', 'success');
    updateCartBadge();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function checkFavoriteStatus(productId) {
  try {
    const favorites = await api.getFavorites();
    const isFav = favorites.some((f) => f.product_id === productId);
    const btn = document.getElementById('fav-btn');
    if (btn && isFav) {
      btn.textContent = '♥ Remove from Favorites';
      btn.dataset.favorited = 'true';
    }
  } catch {
    // Ignore
  }
}

async function toggleFavorite(productId) {
  if (!api.isLoggedIn()) {
    showToast('Please login first', 'info');
    return;
  }

  const btn = document.getElementById('fav-btn');
  try {
    if (btn && btn.dataset.favorited === 'true') {
      await api.removeFavorite(productId);
      btn.textContent = '♡ Add to Favorites';
      btn.dataset.favorited = 'false';
      showToast('Removed from favorites', 'info');
    } else {
      await api.addFavorite(productId);
      if (btn) {
        btn.textContent = '♥ Remove from Favorites';
        btn.dataset.favorited = 'true';
      }
      showToast('Added to favorites!', 'success');
    }
  } catch (error) {
    showToast(error.message, 'error');
  }
}

// Load featured coffees on home page
async function loadFeaturedCoffees() {
  const grid = document.getElementById('featured-coffees');
  if (!grid) return;

  try {
    const coffees = await api.getCoffees();
    const featured = coffees.slice(0, 4);
    grid.innerHTML = featured.map((coffee) => createCoffeeCard(coffee)).join('');
  } catch (error) {
    grid.innerHTML = `<div class="alert alert-error">${error.message}</div>`;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const searchInput = document.getElementById('search-input');
  const categoryFilter = document.getElementById('category-filter');

  if (document.getElementById('coffee-grid')) {
    loadCategories();
    loadMenu();

    let debounce;
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        clearTimeout(debounce);
        debounce = setTimeout(loadMenu, 300);
      });
    }
    if (categoryFilter) {
      categoryFilter.addEventListener('change', loadMenu);
    }
  }

  if (document.getElementById('product-detail')) {
    loadProductDetails();
  }

  if (document.getElementById('featured-coffees')) {
    loadFeaturedCoffees();
  }
});
