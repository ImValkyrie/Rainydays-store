const featuredLeft = document.getElementById("featured-left");
const featuredRight = document.getElementById("featured-right");
const newsletterForm = document.getElementById("newsletter-form");
const newsletterMessage = document.getElementById("newsletter-message");
const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");

const API_URL = "https://v2.api.noroff.dev/rainy-days";

function updateCartCount() {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  let count = 0;

  cart.forEach((item) => {
    count += item.quantity || 1;
  });

  const cartCount = document.getElementById("cart-count");

  if (cartCount) {
    cartCount.textContent = count;
    cartCount.style.display = count > 0 ? "block" : "none";
  }
}

async function fetchFeaturedProducts() {
  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error("Failed to fetch products");
    }

    const result = await response.json();
    const products = result.data || [];

    if (products.length >= 2) {
      renderFeaturedProduct(featuredLeft, products[0]);
      renderFeaturedProduct(featuredRight, products[1]);
    } else {
      showFeaturedError();
    }
  } catch (error) {
    showFeaturedError();
  }
}

function renderFeaturedProduct(container, product) {
  if (!container || !product) return;

  const isOnSale = product.discountedPrice < product.price;
  const displayPrice = isOnSale ? product.discountedPrice : product.price;
  const discountPercent = isOnSale
    ? Math.round(((product.price - product.discountedPrice) / product.price) * 100)
    : 0;

  container.innerHTML = `
    <img src="${product.image?.url || ""}" alt="${product.image?.alt || product.title}">
    <h2 class="title">${product.title}</h2>
    <p class="price">
      ${
        isOnSale
          ? `
            <span class="old">€${product.price}</span>
            <span class="new">€${displayPrice}</span>
            <span class="discount">-${discountPercent}%</span>
          `
          : `
            <span class="new">€${displayPrice}</span>
          `
      }
    </p>
    <a href="productdetails/productdetails.html?id=${product.id}" class="buy">Buy now</a>
  `;
}

function showFeaturedError() {
  if (featuredLeft) {
    featuredLeft.innerHTML = '<p class="error-message">Could not load product.</p>';
  }

  if (featuredRight) {
    featuredRight.innerHTML = '<p class="error-message">Could not load product.</p>';
  }
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function showNewsletterMessage(message, type) {
  if (!newsletterMessage) return;

  newsletterMessage.textContent = message;
  newsletterMessage.className = `form-message ${type}`;
}

if (newsletterForm) {
  newsletterForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const emailInput = newsletterForm.querySelector('input[type="email"]');
    const email = emailInput ? emailInput.value.trim() : "";

    if (!email) {
      showNewsletterMessage("Please enter your email.", "error");
      return;
    }

    if (!isValidEmail(email)) {
      showNewsletterMessage("Please enter a valid email.", "error");
      return;
    }

    showNewsletterMessage("Thanks for signing up!", "success");
    newsletterForm.reset();
  });
}

if (searchForm && searchInput) {
  searchForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const searchValue = searchInput.value.trim();

    if (!searchValue) {
      alert("Please enter something to search for.");
      searchInput.focus();
      return;
    }

    window.location.href = `products/products.html?search=${encodeURIComponent(searchValue)}`;
  });
}

updateCartCount();
fetchFeaturedProducts();