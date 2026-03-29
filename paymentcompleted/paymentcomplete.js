const orderItems = document.getElementById("order-items");
const orderNumber = document.getElementById("order-number");
const newsletterForm = document.getElementById("newsletter-form");
const newsletterEmail = document.getElementById("newsletter-email");
const newsletterMessage = document.getElementById("newsletter-message");

function getLastOrder() {
  return JSON.parse(localStorage.getItem("lastOrder")) || [];
}

function getOrderNumber() {
  return localStorage.getItem("orderNumber") || "Unavailable";
}

function renderOrder() {
  const lastOrder = getLastOrder();

  if (!orderItems) return;

  if (!lastOrder.length) {
    orderItems.innerHTML = '<p class="error-message">No order details found.</p>';
    return;
  }

  orderItems.innerHTML = "";

  let total = 0;

  lastOrder.forEach((item) => {
    const quantity = item.quantity || 1;
    const itemTotal = Number(item.price) * quantity;
    total += itemTotal;

    const orderItem = document.createElement("div");
    orderItem.className = "order-item";

    orderItem.innerHTML = `
      <div class="order-item-image">
        <img src="${item.image}" alt="${item.title}">
      </div>
      <div class="order-item-meta">
        <p class="order-item-title">${item.title}</p>
        <p>Size: ${item.size}</p>
        <p>Quantity: ${quantity}</p>
        <p>Total price: € ${itemTotal.toFixed(2)}</p>
      </div>
    `;

    orderItems.appendChild(orderItem);
  });

  const totalLine = document.createElement("div");
  totalLine.className = "order-total-line";
  totalLine.innerHTML = `
    <span>Order total</span>
    <span>€ ${total.toFixed(2)}</span>
  `;

  orderItems.appendChild(totalLine);
}

function renderOrderNumber() {
  if (!orderNumber) return;
  orderNumber.textContent = getOrderNumber();
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function showNewsletterMessage(text, type) {
  if (!newsletterMessage) return;

  newsletterMessage.textContent = text;
  newsletterMessage.className = `newsletter-message ${type}`;
}

if (newsletterForm) {
  newsletterForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const email = newsletterEmail.value.trim();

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

renderOrder();
renderOrderNumber();