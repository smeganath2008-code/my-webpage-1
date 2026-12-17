
/* =====================================
   MG MOBILES - PREMIUM JAVASCRIPT
===================================== */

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

// SAFE LOCAL STORAGE
function loadData(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return Array.isArray(data) ? data : [];
  } catch (error) {
    return [];
  }
}

let cart = loadData("mgCart")
  .filter(item =>
    item &&
    Number.isInteger(item.id) &&
    Number.isInteger(item.quantity) &&
    item.quantity > 0
  );

let wishlist = loadData("mgWishlist")
  .filter(id => Number.isInteger(id));

let selectedCategory = "all";

// HTML ELEMENTS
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

// PRICE FORMAT
function formatPrice(price) {
  return "₹" + Number(price).toLocaleString("en-IN");
}

// SAVE DATA
function saveData() {
  localStorage.setItem("mgCart", JSON.stringify(cart));
  localStorage.setItem("mgWishlist", JSON.stringify(wishlist));
}

// TOAST
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2200);
}

// BRAND FILTER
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
        onerror="this.onerror=null;this.src='https://placehold.co/400x400?text=MG+MOBILES';">

      <p class="brand-name">${product.brand}</p>

      <h3>${product.name}</h3>

      <p class="price">${formatPrice(product.price)}</p>

      <div class="card-actions">

        <button
          class="add-btn"
          onclick="addToCart(${product.id})">
          Add to Cart
        </button>

        <button
          class="wish-btn"
          onclick="toggleWishlist(${product.id})">
          ${isWishlisted ? "❤️ Saved" : "♡ Wishlist"}
        </button>

        <button
          class="details-btn"
          onclick="showDetails(${product.id})">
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
    filtered = filtered.filter(product =>
      product.brand === brand
    );
  }

  if (selectedCategory !== "all") {
    filtered = filtered.filter(product =>
      product.brand === selectedCategory
    );
  }

  if (sort === "low") {
    filtered.sort((a, b) => a.price - b.price);
  }

  if (sort === "high") {
    filtered.sort((a, b) => b.price - a.price);
  }

  if (sort === "name") {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  }

  productGrid.innerHTML = filtered.map(createProductCard).join("");

  emptyState.hidden = filtered.length !== 0;
}

// ADD TO CART
function addToCart(id) {
  const product = products.find(item => item.id === id);

  if (!product) return;

  const existing = cart.find(item => item.id === id);

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({
      id: id,
      quantity: 1
    });
  }

  saveData();
  updateCart();

  showToast(product.name + " added to cart!");
}

// UPDATE CART
function updateCart() {
  cart = cart.filter(item =>
    products.some(product => product.id === item.id)
  );

  const totalQuantity = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  cartCount.textContent = totalQuantity;

  let total = 0;

  if (cart.length === 0) {
    cartItems.innerHTML =
      '<p class="empty-state">Your cart is empty. Add some mobiles!</p>';

    cartTotal.textContent = formatPrice(0);

    saveData();
    return;
  }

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

        <button
          class="remove-btn"
          onclick="removeFromCart(${item.id})">
          Remove
        </button>

      </div>
    `;
  }).join("");

  cartTotal.textContent = formatPrice(total);

  saveData();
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

// REMOVE ITEM
function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);

  saveData();
  updateCart();

  showToast("Item removed from cart!");
}

// WISHLIST
function toggleWishlist(id) {
  if (wishlist.includes(id)) {
    wishlist = wishlist.filter(item => item !== id);
    showToast("Removed from wishlist!");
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
  wishlist = wishlist.filter(id =>
    products.some(product => product.id === id)
  );

  const savedProducts = products.filter(product =>
    wishlist.includes(product.id)
  );

  wishlistCount.textContent = wishlist.length;

  wishlistGrid.innerHTML =
    savedProducts.map(createProductCard).join("");

  wishlistEmpty.hidden = savedProducts.length !== 0;

  saveData();
}

// PRODUCT DETAILS
function showDetails(id) {
  const product = products.find(item => item.id === id);

  if (!product) return;

  alert(
    "📱 MG MOBILES\n\n" +
    "Product: " + product.name +
    "\nBrand: " + product.brand +
    "\nPrice: " + formatPrice(product.price)
  );
}

// SEARCH
searchInput.addEventListener("input", renderProducts);

// BRAND FILTER
brandFilter.addEventListener("change", () => {
  selectedCategory = "all";

  document.querySelectorAll(".category-btn").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.category === "all"
    );
  });

  renderProducts();
});

// SORT
sortFilter.addEventListener("change", renderProducts);

// CATEGORY FILTER
document.querySelectorAll(".category-btn").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".category-btn").forEach(btn => {
      btn.classList.remove("active");
    });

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

  const confirmed = confirm(
    "MG MOBILES\n\nOrder Total: " +
    cartTotal.textContent +
    "\n\nThis is a demo checkout. Continue?"
  );

  if (confirmed) {
    alert(
      "Thank you for choosing MG MOBILES!\n\n" +
      "This demo does not create a real order or process payment."
    );
  }
});

// DARK / LIGHT MODE
const themeToggle = document.getElementById("themeToggle");

function applyTheme(theme) {
  const isLight = theme === "light";

  document.body.classList.toggle("light", isLight);

  themeToggle.textContent = isLight ? "🌙" : "☀️";

  localStorage.setItem("mgTheme", theme);
}

applyTheme(localStorage.getItem("mgTheme") || "dark");

themeToggle.addEventListener("click", () => {
  const newTheme = document.body.classList.contains("light")
    ? "dark"
    : "light";

  applyTheme(newTheme);
});

// MOBILE MENU
const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");

menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");

  menuToggle.textContent = isOpen ? "✕" : "☰";
});

mainNav.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle.textContent = "☰";
  });
});

// SCROLL PROGRESS + BACK TO TOP
const scrollProgress = document.getElementById("scrollProgress");
const backToTop = document.getElementById("backToTop");

window.addEventListener("scroll", () => {
  const scrollable =
    document.documentElement.scrollHeight - window.innerHeight;

  const progress = scrollable > 0
    ? (window.scrollY / scrollable) * 100
    : 0;

  scrollProgress.style.width = progress + "%";

  backToTop.classList.toggle(
    "visible",
    window.scrollY > 400
  );
});

backToTop.addEventListener("click", () => {
  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
});

// SCROLL REVEAL ANIMATION
const revealElements = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12
  });

  revealElements.forEach(element => {
    revealObserver.observe(element);
  });
} else {
  revealElements.forEach(element => {
    element.classList.add("visible");
  });
}

// FOOTER YEAR
document.getElementById("year").textContent =
  new Date().getFullYear();

// INITIALIZE WEBSITE
fillBrands();
renderProducts();
renderWishlist();
updateCart();

console.log("MG MOBILES Premium Website Loaded!");
