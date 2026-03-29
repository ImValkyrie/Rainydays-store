const productContainer = document.getElementById("product-container");
const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");

const sideCartContent = document.getElementById("side-cart-content");
const cartTotal = document.getElementById("cart-total");
const cartOverlay = document.getElementById("cart-overlay");
const cartBackdrop = document.getElementById("cart-backdrop");
const cartClose = document.getElementById("cart-close");
const cartIconLink = document.getElementById("cart-icon-link");

const API_URL = "https://v2.api.noroff.dev/rainy-days";

function getProductId() {
  const params = new URLSearchParams(window.location.search);
  return params.get("id");
}

function getCart() {
  return JSON.parse(localStorage.getItem("cart")) || [];
}

function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
}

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

function openCart() {
  if (cartOverlay) {
    cartOverlay.classList.add("active");
    document.body.classList.add("cart-open");
  }
}

function closeCart() {
  if (cartOverlay) {
    cartOverlay.classList.remove("active");
    document.body.classList.remove("cart-open");
  }
}

function renderSideCart() {
  const cart = getCart();

  if (!sideCartContent || !cartTotal) return;

  if (!cart.length) {
    sideCartContent.innerHTML = "<p>Your cart is empty.</p>";
    cartTotal.textContent = "€0.00";
    return;
  }

  let total = 0;
  sideCartContent.innerHTML = "";

  cart.forEach((item, index) => {
    const itemTotal = Number(item.price) * Number(item.quantity);
    total += itemTotal;

    const cartItem = document.createElement("div");
    cartItem.className = "cart-item";

    cartItem.innerHTML = `
      <img src="${item.image}" alt="${item.title}" class="cart-item__img">
      <div class="cart-item__info">
        <p class="cart-item__title">${item.title}</p>
        <p>Size: ${item.size}</p>
        <p>Quantity: ${item.quantity}</p>
        <div class="cart-item__actions">
          <button class="quantity-btn" data-index="${index}" data-action="decrease">−</button>
          <button class="quantity-btn" data-index="${index}" data-action="increase">+</button>
          <button class="remove-item-btn" data-index="${index}">Remove</button>
        </div>
      </div>
      <div class="cart-item__price">
        <span class="new">€${itemTotal.toFixed(2)}</span>
      </div>
    `;

    sideCartContent.appendChild(cartItem);
  });

  cartTotal.textContent = `€${total.toFixed(2)}`;

  const removeButtons = document.querySelectorAll(".remove-item-btn");
  removeButtons.forEach((button) => {
    button.addEventListener("click", function () {
      removeFromCart(Number(button.dataset.index));
    });
  });

  const quantityButtons = document.querySelectorAll(".quantity-btn");
  quantityButtons.forEach((button) => {
    button.addEventListener("click", function () {
      const index = Number(button.dataset.index);
      const action = button.dataset.action;
      updateQuantity(index, action);
    });
  });
}

function removeFromCart(index) {
  const cart = getCart();
  cart.splice(index, 1);
  saveCart(cart);
  renderSideCart();
  updateCartCount();
}

function updateQuantity(index, action) {
  const cart = getCart();
  const item = cart[index];

  if (!item) return;

  if (action === "increase") {
    item.quantity += 1;
  }

  if (action === "decrease") {
    item.quantity -= 1;

    if (item.quantity <= 0) {
      cart.splice(index, 1);
      saveCart(cart);
      renderSideCart();
      updateCartCount();
      return;
    }
  }

  saveCart(cart);
  renderSideCart();
  updateCartCount();
}

async function fetchProduct() {
  const productId = getProductId();

  if (!productId) {
    productContainer.innerHTML =
      '<p class="error-message">No product ID was found in the URL.</p>';
    return;
  }

  productContainer.innerHTML =
    '<p class="loading-message">Loading product...</p>';

  try {
    const response = await fetch(`${API_URL}/${productId}`);

    if (!response.ok) {
      throw new Error("Failed to fetch product");
    }

    const result = await response.json();
    const product = result.data;

    renderProduct(product);
    setupAddToCart(product);
    document.title = `Rainydays - ${product.title}`;
  } catch (error) {
    productContainer.innerHTML =
      '<p class="error-message">Sorry, something went wrong while loading this product.</p>';
  }
}

function renderProduct(product) {
  const isOnSale = product.discountedPrice < product.price;
  const discountPercent = isOnSale
    ? Math.round(((product.price - product.discountedPrice) / product.price) * 100)
    : 0;

  const sizesHtml = Array.isArray(product.sizes)
    ? product.sizes.map((size) => `<option value="${size}">${size}</option>`).join("")
    : "";

  productContainer.innerHTML = `
    <div class="product-image">
      <img
        src="${product.image?.url || ""}"
        alt="${product.image?.alt || product.title}"
        class="product-main-image"
      >
      ${isOnSale ? '<span class="sale-badge">SALE</span>' : ""}
    </div>

    <div class="product-info">
      <h1 class="brand">Rainydays</h1>
      <h2 class="product-title">${product.title}</h2>

      <p class="price">
        <span class="new product-current-price">
          €${isOnSale ? product.discountedPrice : product.price}
        </span>
        <span class="note">including MVA.</span><br>

        ${
          isOnSale
            ? `<span class="old product-old-price">
                 Original price: <s>€${product.price}</s>
               </span>
               <span class="discount">-${discountPercent}%</span>`
            : ""
        }
      </p>

      <h3>Description:</h3>
      <p class="product-description">${product.description || "No description available."}</p>

      <h3>Product details:</h3>
      <ul class="product-details-list">
        <li><strong>Gender:</strong> ${product.gender || "Not specified"}</li>
        <li><strong>Base color:</strong> ${product.baseColor || "Not specified"}</li>
      </ul>

      <div class="actions-row">
        <select aria-label="Choose size" class="size-select">
          <option selected disabled>Choose size</option>
          ${sizesHtml}
        </select>

        <button class="btn-add" id="add-to-cart-btn">Add to cart</button>
      </div>
    </div>
  `;
}

function setupAddToCart(product) {
  const addToCartBtn = document.getElementById("add-to-cart-btn");
  const sizeSelect = document.querySelector(".size-select");

  if (!addToCartBtn) return;

  addToCartBtn.addEventListener("click", function () {
    const selectedSize = sizeSelect ? sizeSelect.value : "";

    if (!selectedSize || selectedSize === "Choose size") {
      alert("Please choose a size.");
      return;
    }

    const cart = getCart();
    const itemPrice =
      product.discountedPrice < product.price ? product.discountedPrice : product.price;

    const existingItem = cart.find(
      (item) => item.id === product.id && item.size === selectedSize
    );

    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.push({
        id: product.id,
        title: product.title,
        price: itemPrice,
        image: product.image?.url || "",
        size: selectedSize,
        quantity: 1
      });
    }

    saveCart(cart);
    renderSideCart();
    updateCartCount();
    openCart();
  });
}

if (cartIconLink) {
  cartIconLink.addEventListener("click", function (event) {
    event.preventDefault();
    renderSideCart();
    openCart();
  });
}

if (cartBackdrop) {
  cartBackdrop.addEventListener("click", closeCart);
}

if (cartClose) {
  cartClose.addEventListener("click", closeCart);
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

    window.location.href = `../products/products.html?search=${encodeURIComponent(searchValue)}`;
  });
}

renderSideCart();
fetchProduct();
updateCartCount();