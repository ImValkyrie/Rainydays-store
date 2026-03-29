const checkoutItems = document.getElementById("checkout-items");
const subtotalPrice = document.getElementById("subtotal-price");
const discountPrice = document.getElementById("discount-price");
const shippingPrice = document.getElementById("shipping-price");
const grandTotal = document.getElementById("grand-total");
const payNowBtn = document.getElementById("pay-now-btn");

function getCart() {
  return JSON.parse(localStorage.getItem("cart")) || [];
}

function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
}

function renderCheckoutItems() {
  const cart = getCart();

  if (!checkoutItems) return;

  if (!cart.length) {
    checkoutItems.innerHTML = "<p>Your cart is empty.</p>";
    updateTotals([]);
    return;
  }

  checkoutItems.innerHTML = "";

  cart.forEach((item, index) => {
    const quantity = item.quantity || 1;
    const currentPrice = Number(item.price);
    const oldPrice = item.oldPrice ? Number(item.oldPrice) : currentPrice;
    const itemSubtotal = oldPrice * quantity;
    const itemDiscount = (oldPrice - currentPrice) * quantity;

    const row = document.createElement("div");
    row.className = "bag-row";

    row.innerHTML = `
      <div class="product-image">
        <img src="${item.image}" alt="${item.title}">
      </div>

      <div class="bag-info">
        <a class="brand-link" href="../products/products.html">Rainydays</a>
        <p class="bag-name">${item.title} - <span>Size: ${item.size}</span></p>

        <div class="bag-controls">
          <label class="control">
            <span>Qty</span>
            <select aria-label="Select quantity" class="quantity-select" data-index="${index}">
              ${createQuantityOptions(quantity)}
            </select>
          </label>
        </div>

        <div class="bag-prices">
          ${oldPrice > currentPrice ? `<span class="old">€ ${itemSubtotal.toFixed(2)}</span>` : ""}
          <span class="new">€ ${(currentPrice * quantity).toFixed(2)}</span>
        </div>

        <button class="remove-btn" data-index="${index}">Remove</button>
      </div>
    `;

    checkoutItems.appendChild(row);
  });

  addCheckoutEventListeners();
  updateTotals(cart);
}

function createQuantityOptions(selectedQuantity) {
  let options = "";

  for (let i = 1; i <= 5; i++) {
    options += `<option value="${i}" ${i === selectedQuantity ? "selected" : ""}>${i}</option>`;
  }

  return options;
}

function addCheckoutEventListeners() {
  const quantitySelects = document.querySelectorAll(".quantity-select");
  const removeButtons = document.querySelectorAll(".remove-btn");

  quantitySelects.forEach((select) => {
    select.addEventListener("change", function () {
      const index = Number(select.dataset.index);
      updateQuantity(index, Number(select.value));
    });
  });

  removeButtons.forEach((button) => {
    button.addEventListener("click", function () {
      const index = Number(button.dataset.index);
      removeItem(index);
    });
  });
}

function updateQuantity(index, quantity) {
  const cart = getCart();

  if (!cart[index]) return;

  cart[index].quantity = quantity;
  saveCart(cart);
  renderCheckoutItems();
}

function removeItem(index) {
  const cart = getCart();
  cart.splice(index, 1);
  saveCart(cart);
  renderCheckoutItems();
}

function updateTotals(cart) {
  let subtotal = 0;
  let discount = 0;

  cart.forEach((item) => {
    const quantity = item.quantity || 1;
    const currentPrice = Number(item.price);
    const oldPrice = item.oldPrice ? Number(item.oldPrice) : currentPrice;

    subtotal += oldPrice * quantity;
    discount += (oldPrice - currentPrice) * quantity;
  });

  const selectedShipping = document.querySelector('input[name="shipping"]:checked');
  const shipping = selectedShipping ? Number(selectedShipping.value) : 6.9;
  const total = cart.length ? subtotal - discount + shipping : 0;

  subtotalPrice.textContent = `€ ${subtotal.toFixed(2)}`;
  discountPrice.textContent = `€ ${discount.toFixed(2)}`;
  shippingPrice.textContent = `€ ${cart.length ? shipping.toFixed(2) : "0.00"}`;
  grandTotal.textContent = `€ ${total.toFixed(2)}`;
}

function validateCheckoutForm() {
  const requiredFields = [
    "cardholder-name",
    "card-number",
    "expiration-date",
    "cvc",
    "first-name",
    "last-name",
    "email",
    "street",
    "zip-code",
    "city",
    "phone"
  ];

  for (const fieldId of requiredFields) {
    const field = document.getElementById(fieldId);

    if (!field || !field.value.trim()) {
      alert("Please fill in all required fields.");
      field.focus();
      return false;
    }
  }

  return true;
}

function handlePayment() {
  const cart = getCart();

  if (!cart.length) {
    alert("Your cart is empty.");
    return;
  }

  if (!validateCheckoutForm()) {
    return;
  }

  const orderNumber = Math.floor(100000000 + Math.random() * 900000000).toString();

  localStorage.setItem("lastOrder", JSON.stringify(cart));
  localStorage.setItem("orderNumber", orderNumber);
  localStorage.removeItem("cart");

  window.location.href = "../paymentcompleted/paymentcomplete.html";
}

const shippingOptions = document.querySelectorAll('input[name="shipping"]');
shippingOptions.forEach((option) => {
  option.addEventListener("change", function () {
    updateTotals(getCart());
  });
});

if (payNowBtn) {
  payNowBtn.addEventListener("click", handlePayment);
}

renderCheckoutItems();