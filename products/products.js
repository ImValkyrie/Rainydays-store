const productsContainer = document.getElementById("products-container");
const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const genderFilter = document.getElementById("gender-filter");
const tagFilter = document.getElementById("tag-filter");
const priceSort = document.getElementById("price-sort");
const resetFiltersBtn = document.getElementById("reset-filters-btn");

const API_URL = "https://v2.api.noroff.dev/rainy-days";

let allProducts = [];

async function fetchProducts() {
  productsContainer.innerHTML =
    '<p class="loading-message">Loading products...</p>';

  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error("Failed to fetch products");
    }

    const result = await response.json();
    allProducts = result.data || [];

    populateCategoryFilter(allProducts);
    renderProducts(allProducts);
  } catch (error) {
    productsContainer.innerHTML =
      '<p class="error-message">Sorry, something went wrong while loading products.</p>';
  }
}

function populateCategoryFilter(products) {
  if (!tagFilter) return;

  const ignoredTags = ["mens", "womens", "male", "female"];
  const tagSet = new Set();

  for (const product of products) {
    if (Array.isArray(product.tags)) {
      for (const tag of product.tags) {
        const normalizedTag = tag.toLowerCase();

        if (!ignoredTags.includes(normalizedTag)) {
          tagSet.add(tag);
        }
      }
    }
  }

  const sortedTags = Array.from(tagSet).sort((a, b) => a.localeCompare(b));

  tagFilter.innerHTML = '<option value="all">All</option>';

  for (const tag of sortedTags) {
    const option = document.createElement("option");
    option.value = tag;
    option.textContent = capitalizeFirstLetter(tag);
    tagFilter.appendChild(option);
  }
}

function renderProducts(products) {
  productsContainer.innerHTML = "";

  if (!products.length) {
    productsContainer.innerHTML =
      '<p class="error-message">No products found.</p>';
    return;
  }

  for (const product of products) {
    const isOnSale = product.discountedPrice < product.price;
    const discountPercent = isOnSale
      ? Math.round(
          ((product.price - product.discountedPrice) / product.price) * 100,
        )
      : 0;

    const productCard = document.createElement("div");
    productCard.className = "product-card";

    productCard.innerHTML = `
      ${isOnSale ? '<span class="sale-badge">SALE</span>' : ""}
      <img src="${product.image?.url || ""}" alt="${product.image?.alt || product.title}">
      <h2>${product.title}</h2>
      <p class="price">
        ${
          isOnSale
            ? `<span class="old">€${product.price}</span>
               <span class="new">€${product.discountedPrice}</span>
               <span class="discount">-${discountPercent}%</span>`
            : `<span class="regular">€${product.price}</span>`
        }
      </p>
      <a href="../productdetails/productdetails.html?id=${product.id}" class="details-btn">
        More details
      </a>
    `;

    productsContainer.appendChild(productCard);
  }
}

function getProductPrice(product) {
  return product.discountedPrice ?? product.price;
}

function applyFilters() {
  const searchValue = (searchInput?.value || "").trim().toLowerCase();
  const selectedGender = genderFilter?.value || "all";
  const selectedTag = tagFilter?.value || "all";
  const selectedSort = priceSort?.value || "all";

  let filteredProducts = [...allProducts];

  if (searchValue) {
    filteredProducts = filteredProducts.filter((product) => {
      const searchableText = `
        ${product.title || ""}
        ${product.description || ""}
        ${product.gender || ""}
        ${product.baseColor || ""}
        ${Array.isArray(product.tags) ? product.tags.join(" ") : ""}
      `.toLowerCase();

      return searchableText.includes(searchValue);
    });
  }

  if (selectedGender !== "all") {
    filteredProducts = filteredProducts.filter(
      (product) =>
        (product.gender || "").toLowerCase() === selectedGender.toLowerCase(),
    );
  }

  if (selectedTag !== "all") {
    filteredProducts = filteredProducts.filter(
      (product) =>
        Array.isArray(product.tags) &&
        product.tags.some(
          (tag) => tag.toLowerCase() === selectedTag.toLowerCase(),
        ),
    );
  }

  if (selectedSort === "low-to-high") {
    filteredProducts.sort((a, b) => getProductPrice(a) - getProductPrice(b));
  } else if (selectedSort === "high-to-low") {
    filteredProducts.sort((a, b) => getProductPrice(b) - getProductPrice(a));
  }
  renderProducts(filteredProducts);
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

function resetFilters() {
  if (searchInput) searchInput.value = "";
  if (genderFilter) genderFilter.value = "all";
  if (tagFilter) tagFilter.value = "all";
  if (priceSort) priceSort.value = "default";
  renderProducts(allProducts);
}

function capitalizeFirstLetter(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

if (searchForm) {
  searchForm.addEventListener("submit", function (event) {
    event.preventDefault();
    applyFilters();
  });
}

if (searchInput) {
  searchInput.addEventListener("input", applyFilters);
}

if (genderFilter) {
  genderFilter.addEventListener("change", applyFilters);
}

if (tagFilter) {
  tagFilter.addEventListener("change", applyFilters);
}

if (priceSort) {
  priceSort.addEventListener("change", applyFilters);
}

if (resetFiltersBtn) {
  resetFiltersBtn.addEventListener("click", resetFilters);
}

fetchProducts();
updateCartCount();
