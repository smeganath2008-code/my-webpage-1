
// =====================================
// MG MOBILES - COMPLETE JAVASCRIPT
// =====================================

// PRODUCT DATABASE
const products = [
  {
    id: 1,
    name: "iPhone 16 Pro Max",
    brand: "Apple",
    price: 129900,
    image: "https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=500"
  },
  {
    id: 2,
    name: "Samsung Galaxy S25 Ultra",
    brand: "Samsung",
    price: 129999,
    image: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=500"
  },
  {
    id: 3,
    name: "Vivo V50",
    brand: "Vivo",
    price: 34999,
    image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=500"
  },
  {
    id: 4,
    name: "Oppo Reno 13",
    brand: "Oppo",
    price: 37999,
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500"
  },
  {
    id: 5,
    name: "Redmi Note 14 Pro",
    brand: "Redmi",
    price: 24999,
    image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=500"
  },
  {
    id: 6,
    name: "Realme GT 6",
    brand: "Realme",
    price: 27999,
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500"
  },
  {
    id: 7,
    name: "iPhone 15",
    brand: "Apple",
    price: 59900,
    image: "https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=500"
  },
  {
    id: 8,
    name: "Samsung Galaxy A55",
    brand: "Samsung",
    price: 26999,
    image: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=500"
  }
];

// LOAD SAVED DATA
function loadData(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch (error) {
    return [];
  }
}

let cart = loadData("mgCart");
let wishlist = loadData("mgWishlist");
let selectedCategory = "all";

// ELEMENTS
const productGrid = document.getElementById("productGrid");
const wishlistGrid = document.getElementById("wishlistGrid");
const cartItems = document.getElementById("cartItems");
const searchInput = document.getElementById("searchInput");
const brandFilter = document.getElementById("brandFilter");
const sortFilter = document.getElementById("sortFilter");
const emptyState = document.getElementById("emptyState");
const wishlistEmpty = document.getElementById("wishlistEmpty");
const cartCount = document.getElementById("cartCount");
const wishlistCount = document.getElementById("wishlistCount");
const cartTotal = document.getElementById("cartTotal");
const toast = document.getElementById("toast");

// CURRENCY FORMAT
function formatPrice(price) {
  return "₹" + Number(price).toLocaleString("en-IN");
}

// SAVE DATA
function saveData() {
  localStorage.setItem("mgCart", JSON.stringify(cart));
  localStorage.setItem("mgWishlist", JSON.stringify(wishlist));
}

// TOAST MESSAGE
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 2200);
}

// BRAND FILTER OPTIONS
function fillBrands() {
  const brands = [...new Set(products.map(product => product.brand))];

  brands.forEach(brand => {
    const option = document.createElement("option");
    option.value = brand;
    option.textContent = brand;
    brandFilter.appendChild(option);
  });
}

// PRODUCT CARD
function createProductCard(product) {
  const isWishlisted = wishlist.includes(product.id);

  return `
    <article class="product-card">
      <img
        class="product-image"
        src="${product.image}"
        alt="${product.name}"
        loading="lazy"
        onerror="this.src='https://placehold.co/400x400?text=Mobile'">

      <p class="brand-name">${product.brand}</p>
      <h3>${product.name}</h3>
      <p class="price">${formatPrice(product.price)}</p>

      <div class="card-actions">
        <button class="add-btn" onclick="addToCart(${product.id})">
          Add to Cart
        </button>

        <button class="wish-btn" onclick="toggleWishlist(${product.id})">
          ${isWishlisted ? "❤️ Saved" : "♡ Wishlist"}
        </button>

        <button class="details-btn" onclick="showDetails(${product.id})">
          Details
        </button>
      </div>
    </article>
  `;
}

// DISPLAY PRODUCTS
function renderProducts() {
  let filtered = [...products];

  const search = searchInput.value.toLowerCase().trim();
  const brand = brandFilter.value;
  const sort = sortFilter.value;

  if (search) {
    filtered = filtered.filter(product =>
      product.name.toLowerCase().includes(search) ||
      product.brand.toLowerCase().includes(search)
    );
  }

  if (brand !== "all") {
    filtered = filtered.filter(product => product.brand === brand);
  }

  if (selectedCategory !== "all") {
    filtered = filtered.filter(product =>
      product.brand === selectedCategory
    );
  }

  if (sort === "low") {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sort === "high") {
    filtered.sort((a, b) => b.price - a.price);
  } else if (sort === "name") {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  }

  productGrid.innerHTML = filtered.map(createProductCard).join("");
  emptyState.hidden = filtered.length !== 0;
}

// ADD TO CART
function addToCart(id) {
  const existing = cart.find(item => item.id === id);

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({ id, quantity: 1 });
  }

  saveData();
  updateCart();
  showToast("Mobile added to cart!");
}

// UPDATE CART
function updateCart() {
  cart = cart.filter(item =>
    products.some(product => product.id === item.id)
  );

  saveData();

  const totalQuantity = cart.reduce(
    (sum, item) => sum + item.quantity, 0
  );

  cartCount.textContent = totalQuantity;

  if (cart.length === 0) {
    cartItems.innerHTML = '<p class="empty-state">Your cart is empty.</p>';
    cartTotal.textContent = formatPrice(0);
    return;
  }

  let total = 0;

  cartItems.innerHTML = cart.map(item => {
    const product = products.find(p => p.id === item.id);
    const subtotal = product.price * item.quantity;

    total += subtotal;

    return `
      <div class="cart-item">
        <img src="${product.image}" alt="${product.name}">

        <div class="cart-item-info">
          <h3>${product.name}</h3>
          <p>${formatPrice(subtotal)}</p>
        </div>

        <div class="quantity-controls">
          <button onclick="changeQuantity(${item.id}, -1)">−</button>
          <span>${item.quantity}</span>
          <button onclick="changeQuantity(${item.id}, 1)">+</button>
        </div>

        <button class="remove-btn" onclick="removeFromCart(${item.id})">
          Remove
        </button>
      </div>
    `;
  }).join("");

  cartTotal.textContent = formatPrice(total);
}

// CHANGE QUANTITY
function changeQuantity(id, amount) {
  const item = cart.find(product => product.id === id);

  if (!item) return;

  item.quantity += amount;

  if (item.quantity <= 0) {
    cart = cart.filter(product => product.id !== id);
  }

  saveData();
  updateCart();
}

// REMOVE CART ITEM
function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  saveData();
  updateCart();
  showToast("Item removed!");
}

// WISHLIST
function toggleWishlist(id) {
  if (wishlist.includes(id)) {
    wishlist = wishlist.filter(item => item !== id);
    showToast("Removed from wishlist");
  } else {
    wishlist.push(id);
    showToast("Added to wishlist!");
  }

  saveData();
  renderProducts();
  renderWishlist();
}

// DISPLAY WISHLIST
function renderWishlist() {
  wishlistCount.textContent = wishlist.length;

  const savedProducts = products.filter(product =>
    wishlist.includes(product.id)
  );

  wishlistGrid.innerHTML = savedProducts.map(createProductCard).join("");
  wishlistEmpty.hidden = savedProducts.length !== 0;
}

// PRODUCT DETAILS
function showDetails(id) {
  const product = products.find(item => item.id === id);

  if (!product) return;

  alert(
    "Product: " + product.name +
    "\nBrand: " + product.brand +
    "\nPrice: " + formatPrice(product.price)
  );
}

// SEARCH
searchInput.addEventListener("input", renderProducts);

// BRAND FILTER
brandFilter.addEventListener("change", renderProducts);

// SORT FILTER
sortFilter.addEventListener("change", renderProducts);

// CATEGORY FILTER
document.querySelectorAll(".category-btn").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".category-btn").forEach(btn =>
      btn.classList.remove("active")
    );

    button.classList.add("active");
    selectedCategory = button.dataset.category;

    brandFilter.value = "all";
    renderProducts();
  });
});

// CLEAR CART
document.getElementById("clearCart").addEventListener("click", () => {
  cart = [];
  saveData();
  updateCart();
  showToast("Cart cleared!");
});

// CHECKOUT DEMO
document.getElementById("checkoutBtn").addEventListener("click", () => {
  if (cart.length === 0) {
    showToast("Your cart is empty!");
    return;
  }

  alert(
    "Thank you for shopping at MG MOBILES!\n\n" +
    "Your order total is " + cartTotal.textContent +
    "\n\nThis is a demo checkout. No real payment was made."
  );
});

// DARK / LIGHT MODE
const themeToggle = document.getElementById("themeToggle");

if (localStorage.getItem("mgTheme") === "light") {
  document.body.classList.add("light");
  themeToggle.textContent = "☀️";
}

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("light");

  const isLight = document.body.classList.contains("light");

  themeToggle.textContent = isLight ? "☀️" : "🌙";
  localStorage.setItem("mgTheme", isLight ? "light" : "dark");
});

// MOBILE MENU
document.getElementById("menuToggle").addEventListener("click", () => {
  document.getElementById("mainNav").classList.toggle("open");
});

document.querySelectorAll("#mainNav a").forEach(link => {
  link.addEventListener("click", () => {
    document.getElementById("mainNav").classList.remove("open");
  });
});

// FOOTER YEAR
document.getElementById("year").textContent = new Date().getFullYear();

// INITIALIZE WEBSITE
fillBrands();
renderProducts();
renderWishlist();
updateCart();

console.log("MG MOBILES website loaded successfully!");
