
/* =========================================
   MG MOBILES - PREMIUM JAVASCRIPT
   COMPLETE CORRECTED VERSION
========================================= */

document.addEventListener("DOMContentLoaded", () => {

  // =====================================
  // 1. PRODUCT DATABASE
  // =====================================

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

  // =====================================
  // 2. HTML ELEMENTS
  // =====================================

  const $ = id => document.getElementById(id);

  const productGrid = $("productGrid");
  const wishlistGrid = $("wishlistGrid");
  const cartItems = $("cartItems");

  const searchInput = $("searchInput");
  const brandFilter = $("brandFilter");
  const sortFilter = $("sortFilter");

  const emptyState = $("emptyState");
  const wishlistEmpty = $("wishlistEmpty");

  const cartCount = $("cartCount");
  const wishlistCount = $("wishlistCount");
  const cartTotal = $("cartTotal");

  const toast = $("toast");

  // Essential HTML check
  const requiredElements = [
    productGrid,
    wishlistGrid,
    cartItems,
    searchInput,
    brandFilter,
    sortFilter
  ];

  if (requiredElements.some(element => !element)) {
    console.error(
      "MG MOBILES: Required HTML element is missing. Check your index.html IDs."
    );
    return;
  }

  // =====================================
  // 3. SAFE LOCAL STORAGE
  // =====================================

  function loadData(key) {
    try {
      const data = JSON.parse(localStorage.getItem(key));
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.warn("Storage read error:", key);
      return [];
    }
  }

  function saveData() {
    try {
      localStorage.setItem("mgCart", JSON.stringify(cart));
      localStorage.setItem("mgWishlist", JSON.stringify(wishlist));
    } catch (error) {
      console.warn("Storage save error:", error);
      showToast("Unable to save data in this browser.");
    }
  }

  let cart = loadData("mgCart").filter(item =>
    item &&
    Number.isInteger(item.id) &&
    Number.isInteger(item.quantity) &&
    item.quantity > 0 &&
    products.some(product => product.id === item.id)
  );

  let wishlist = [...new Set(
    loadData("mgWishlist").filter(id =>
      Number.isInteger(id) &&
      products.some(product => product.id === id)
    )
  )];

  let selectedCategory = "all";
  let toastTimer;

  // =====================================
  // 4. PRICE FORMAT
  // =====================================

  function formatPrice(price) {
    return "₹" + Number(price).toLocaleString("en-IN");
  }

  // =====================================
  // 5. TOAST MESSAGE
  // =====================================

  function showToast(message) {
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
      toast.classList.remove("show");
    }, 2200);
  }

  // =====================================
  // 6. BRAND FILTER
  // =====================================

  function fillBrands() {
    const existingBrands = [
      ...brandFilter.options
    ].map(option => option.value);

    const brands = [
      ...new Set(products.map(product => product.brand))
    ];

    brands.forEach(brand => {
      if (existingBrands.includes(brand)) return;

      const option = document.createElement("option");

      option.value = brand;
      option.textContent = brand;

      brandFilter.appendChild(option);
    });
  }

  // =====================================
  // 7. PRODUCT CARD
  // =====================================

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

        <p class="price">
          ${formatPrice(product.price)}
        </p>

        <div class="card-actions">

          <button
            class="add-btn"
            data-action="add"
            data-id="${product.id}">
            Add to Cart
          </button>

          <button
            class="wish-btn"
            data-action="wishlist"
            data-id="${product.id}">
            ${isWishlisted ? "❤️ Saved" : "♡ Wishlist"}
          </button>

          <button
            class="details-btn"
            data-action="details"
            data-id="${product.id}">
            Details
          </button>

        </div>

      </article>
    `;
  }

  // =====================================
  // 8. DISPLAY PRODUCTS
  // =====================================

  function renderProducts() {
    let filtered = [...products];

    const search = searchInput.value.toLowerCase().trim();
    const brand = brandFilter.value;
    const sort = sortFilter.value;

    // Search
    if (search) {
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(search) ||
        product.brand.toLowerCase().includes(search)
      );
    }

    // Brand
    if (brand !== "all") {
      filtered = filtered.filter(product =>
        product.brand === brand
      );
    }

    // Category
    if (selectedCategory !== "all") {
      filtered = filtered.filter(product =>
        product.brand === selectedCategory
      );
    }

    // Sorting
    if (sort === "low") {
      filtered.sort((a, b) => a.price - b.price);
    }

    else if (sort === "high") {
      filtered.sort((a, b) => b.price - a.price);
    }

    else if (sort === "name") {
      filtered.sort((a, b) =>
        a.name.localeCompare(b.name)
      );
    }

    productGrid.innerHTML =
      filtered.map(createProductCard).join("");

    if (emptyState) {
      emptyState.hidden = filtered.length !== 0;
    }
  }

  // =====================================
  // 9. ADD TO CART
  // =====================================

  function addToCart(id) {
    const product = products.find(item => item.id === id);

    if (!product) return;

    const existing = cart.find(item => item.id === id);

    if (existing) {
      existing.quantity++;
    } else {
      cart.push({
        id,
        quantity: 1
      });
    }

    saveData();
    updateCart();

    showToast(product.name + " added to cart!");
  }

  // =====================================
  // 10. UPDATE CART
  // =====================================

  function updateCart() {
    let total = 0;
    let quantity = 0;

    cart = cart.filter(item =>
      products.some(product => product.id === item.id)
    );

    cart.forEach(item => {
      const product = products.find(p => p.id === item.id);

      if (product) {
        total += product.price * item.quantity;
        quantity += item.quantity;
      }
    });

    if (cartCount) {
      cartCount.textContent = quantity;
    }

    if (cart.length === 0) {
      cartItems.innerHTML = `
        <p class="empty-state">
          Your cart is empty. Add some mobiles!
        </p>
      `;

      if (cartTotal) {
        cartTotal.textContent = formatPrice(0);
      }

      saveData();
      return;
    }

    cartItems.innerHTML = cart.map(item => {
      const product = products.find(p => p.id === item.id);

      return `
        <div class="cart-item">

          <img
            src="${product.image}"
            alt="${product.name}"
            onerror="this.onerror=null;this.src='https://placehold.co/100x100?text=Phone';">

          <div class="cart-item-info">
            <h3>${product.name}</h3>
            <p>${formatPrice(product.price * item.quantity)}</p>
          </div>

          <div class="quantity-controls">

            <button data-action="decrease" data-id="${item.id}">
              −
            </button>

            <span>${item.quantity}</span>

            <button data-action="increase" data-id="${item.id}">
              +
            </button>

          </div>

          <button
            class="remove-btn"
            data-action="remove"
            data-id="${item.id}">
            Remove
          </button>

        </div>
      `;
    }).join("");

    if (cartTotal) {
      cartTotal.textContent = formatPrice(total);
    }

    saveData();
  }

  // =====================================
  // 11. CHANGE QUANTITY
  // =====================================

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

  // =====================================
  // 12. REMOVE CART ITEM
  // =====================================

  function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);

    saveData();
    updateCart();

    showToast("Item removed from cart!");
  }

  // =====================================
  // 13. WISHLIST
  // =====================================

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

  // =====================================
  // 14. DISPLAY WISHLIST
  // =====================================

  function renderWishlist() {
    const savedProducts = products.filter(product =>
      wishlist.includes(product.id)
    );

    if (wishlistCount) {
      wishlistCount.textContent = savedProducts.length;
    }

    wishlistGrid.innerHTML =
      savedProducts.map(createProductCard).join("");

    if (wishlistEmpty) {
      wishlistEmpty.hidden = savedProducts.length !== 0;
    }

    saveData();
  }

  // =====================================
  // 15. PRODUCT DETAILS
  // =====================================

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

  // =====================================
  // 16. PRODUCT BUTTON EVENTS
  // =====================================

  function handleProductClick(event) {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = Number(button.dataset.id);
    const action = button.dataset.action;

    if (!Number.isInteger(id)) return;

    if (action === "add") {
      addToCart(id);
    }

    else if (action === "wishlist") {
      toggleWishlist(id);
    }

    else if (action === "details") {
      showDetails(id);
    }
  }

  productGrid.addEventListener("click", handleProductClick);
  wishlistGrid.addEventListener("click", handleProductClick);

  // =====================================
  // 17. CART BUTTON EVENTS
  // =====================================

  cartItems.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = Number(button.dataset.id);
    const action = button.dataset.action;

    if (!Number.isInteger(id)) return;

    if (action === "increase") {
      changeQuantity(id, 1);
    }

    else if (action === "decrease") {
      changeQuantity(id, -1);
    }

    else if (action === "remove") {
      removeFromCart(id);
    }
  });

  // =====================================
  // 18. SEARCH
  // =====================================

  searchInput.addEventListener("input", renderProducts);

  // =====================================
  // 19. BRAND FILTER
  // =====================================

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

  // =====================================
  // 20. SORT FILTER
  // =====================================

  sortFilter.addEventListener("change", renderProducts);

  // =====================================
  // 21. CATEGORY FILTER
  // =====================================

  document.querySelectorAll(".category-btn").forEach(button => {
    button.addEventListener("click", () => {

      document.querySelectorAll(".category-btn").forEach(btn => {
        btn.classList.remove("active");
      });

      button.classList.add("active");

      selectedCategory = button.dataset.category || "all";

      brandFilter.value = "all";

      renderProducts();
    });
  });

  // =====================================
  // 22. CLEAR CART
  // =====================================

  const clearCart = $("clearCart");

  if (clearCart) {
    clearCart.addEventListener("click", () => {
      cart = [];

      saveData();
      updateCart();

      showToast("Cart cleared!");
    });
  }

  // =====================================
  // 23. CHECKOUT DEMO
  // =====================================

  const checkoutBtn = $("checkoutBtn");

  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", () => {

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
  }

  // =====================================
  // 24. DARK / LIGHT MODE
  // =====================================

  const themeToggle = $("themeToggle");

  function applyTheme(theme) {
    const isLight = theme === "light";

    document.body.classList.toggle("light", isLight);

    if (themeToggle) {
      themeToggle.textContent = isLight ? "🌙" : "☀️";
    }

    try {
      localStorage.setItem("mgTheme", theme);
    } catch (error) {
      console.warn("Theme storage unavailable.");
    }
  }

  let savedTheme = "dark";

  try {
    savedTheme = localStorage.getItem("mgTheme") || "dark";
  } catch (error) {
    console.warn("Theme storage unavailable.");
  }

  applyTheme(savedTheme);

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const newTheme = document.body.classList.contains("light")
        ? "dark"
        : "light";

      applyTheme(newTheme);
    });
  }

  // =====================================
  // 25. MOBILE MENU
  // =====================================

  const menuToggle = $("menuToggle");
  const mainNav = $("mainNav");

  if (menuToggle && mainNav) {

    menuToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("open");

      menuToggle.textContent = isOpen ? "✕" : "☰";

      menuToggle.setAttribute(
        "aria-expanded",
        String(isOpen)
      );
    });

    mainNav.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        mainNav.classList.remove("open");
        menuToggle.textContent = "☰";
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // =====================================
  // 26. SCROLL PROGRESS
  // =====================================

  const scrollProgress = $("scrollProgress");
  const backToTop = $("backToTop");

  window.addEventListener("scroll", () => {

    const scrollable =
      document.documentElement.scrollHeight - window.innerHeight;

    const progress = scrollable > 0
      ? (window.scrollY / scrollable) * 100
      : 0;

    if (scrollProgress) {
      scrollProgress.style.width = progress + "%";
    }

    if (backToTop) {
      backToTop.classList.toggle(
        "visible",
        window.scrollY > 400
      );
    }
  });

  // =====================================
  // 27. BACK TO TOP
  // =====================================

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });
    });
  }

  // =====================================
  // 28. SCROLL REVEAL
  // =====================================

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

  // =====================================
  // 29. FOOTER YEAR
  // =====================================

  const year = $("year");

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  // =====================================
  // 30. INITIALIZE WEBSITE
  // =====================================

  fillBrands();

  renderProducts();

  renderWishlist();

  updateCart();

  console.log("MG MOBILES Premium Website Loaded!");
  console.log("Total Products:", products.length);

});
