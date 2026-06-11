/**
 * Brew Haven - Central image paths (local files, always available offline)
 */
const IMAGES = {
  fallback: '/images/fallback.jpg',
  fallbackCoffee: '/images/coffee/espresso.jpg',

  coffee: {
    'Espresso Classic': '/images/coffee/espresso.jpg',
    'Cappuccino Delight': '/images/coffee/cappuccino.jpg',
    'Caramel Latte': '/images/coffee/latte.jpg',
    'Mocha Magic': '/images/coffee/mocha.jpg',
    'Cold Brew Supreme': '/images/coffee/cold-brew.jpg',
    'Vanilla Frappé': '/images/coffee/frappe.jpg',
    'Vanilla Frappe': '/images/coffee/frappe.jpg',
    'Americano': '/images/coffee/americano.jpg',
    'Hazelnut Macchiato': '/images/coffee/macchiato.jpg',
    'Irish Coffee': '/images/coffee/irish.jpg',
    'Turkish Coffee': '/images/coffee/turkish.jpg',
  },

  interior: {
    hero: '/images/interior/hero.jpg',
    lounge: '/images/interior/lounge.jpg',
    bar: '/images/interior/bar.jpg',
    window: '/images/interior/window.jpg',
    evening: '/images/interior/evening.jpg',
    full: '/images/interior/full.jpg',
    heroBg: '/images/interior/hero-bg.jpg',
  },
};

/** Resolve coffee product image with local fallback */
function getCoffeeImage(coffee, size = 'card') {
  const name = typeof coffee === 'string' ? coffee : coffee?.name;
  const url = typeof coffee === 'object' ? coffee?.image_url : null;

  if (url && url.startsWith('/images/')) return url;
  if (name && IMAGES.coffee[name]) return IMAGES.coffee[name];
  if (url && !url.includes('unsplash.com')) return url;

  return size === 'detail' ? IMAGES.fallbackCoffee : IMAGES.fallbackCoffee;
}

/** Global image error handler — never show broken images */
function handleImgError(img, type = 'coffee') {
  if (!img || img.dataset.fallbackApplied) return;
  img.dataset.fallbackApplied = 'true';
  img.onerror = null;
  img.src = type === 'interior' ? IMAGES.interior.hero : IMAGES.fallbackCoffee;
}

/** Apply error handlers to all images on page */
function initImageFallbacks() {
  document.querySelectorAll('img').forEach((img) => {
    if (!img.onerror || img.getAttribute('onerror') === '') {
      img.addEventListener('error', () => {
        const isInterior = img.closest('.interior-card, .interior-hero') || img.classList.contains('interior-hero');
        handleImgError(img, isInterior ? 'interior' : 'coffee');
      });
    }
  });
}

document.addEventListener('DOMContentLoaded', initImageFallbacks);
