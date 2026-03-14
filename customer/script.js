// Dữ liệu sản phẩm mẫu (có thể đồng bộ với backend / web admin sau này)
const PRODUCTS = [
  { id: 1, name: "Áo thun nam cổ tròn", category: "ao", price: 250000, sku: "ATN001", image: "https://via.placeholder.com/400x300?text=Ao+thun+nam" },
  { id: 2, name: "Áo sơ mi trắng tay dài", category: "ao", price: 320000, sku: "ASM001", image: "https://via.placeholder.com/400x300?text=Ao+somi+trang" },
  { id: 3, name: "Quần jean nữ ống rộng", category: "quan", price: 450000, sku: "QJN001", image: "https://via.placeholder.com/400x300?text=Quan+jean+nu" },
  { id: 4, name: "Quần short nam kaki", category: "quan", price: 220000, sku: "QSN001", image: "https://via.placeholder.com/400x300?text=Quan+short+nam" },
  { id: 5, name: "Váy dài công sở", category: "vay", price: 520000, sku: "VDC001", image: "https://via.placeholder.com/400x300?text=Vay+dai+cong+so" },
  { id: 6, name: "Áo khoác nỉ có mũ", category: "ao-khoac", price: 600000, sku: "AKN001", image: "https://via.placeholder.com/400x300?text=Ao+khoac+ni" }
];

let cart = JSON.parse(localStorage.getItem("customer_cart") || "[]");
let currentCategory = "";
let currentSearch = "";
let currentSort = "default";

const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const heroShopBtn = document.getElementById("heroShopBtn");
const cartToggle = document.getElementById("cartToggle");
const cartClose = document.getElementById("cartClose");
const cartDrawer = document.getElementById("cartDrawer");
const cartOverlay = document.getElementById("cartOverlay");
const cartItemsEl = document.getElementById("cartItems");
const cartCountEl = document.getElementById("cartCount");
const cartSubtotalEl = document.getElementById("cartSubtotal");
const cartTotalEl = document.getElementById("cartTotal");
const checkoutBtn = document.getElementById("checkoutBtn");
const toast = document.getElementById("toast");

function formatCurrency(vnd) {
  return vnd.toLocaleString("vi-VN") + " đ";
}

function mapCategory(code) {
  switch (code) {
    case "ao": return "Áo";
    case "quan": return "Quần";
    case "vay": return "Váy";
    case "ao-khoac": return "Áo khoác";
    default: return "";
  }
}

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2000);
}

function filterAndSortProducts() {
  let data = [...PRODUCTS];

  if (currentCategory) {
    data = data.filter(p => p.category === currentCategory);
  }

  if (currentSearch.trim() !== "") {
    const kw = currentSearch.toLowerCase();
    data = data.filter(p => p.name.toLowerCase().includes(kw) || p.sku.toLowerCase().includes(kw));
  }

  switch (currentSort) {
    case "price-asc":
      data.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      data.sort((a, b) => b.price - a.price);
      break;
    case "name-asc":
      data.sort((a, b) => a.name.localeCompare(b.name, "vi"));
      break;
    default:
      break;
  }

  return data;
}

function renderProducts() {
  const data = filterAndSortProducts();

  if (data.length === 0) {
    productGrid.innerHTML = `<p class="muted">Không tìm thấy sản phẩm phù hợp.</p>`;
    return;
  }

  productGrid.innerHTML = data
    .map(
      p => `
      <article class="product-card">
        <img src="${p.image}" alt="${p.name}" class="product-image" />
        <div class="product-body">
          <h3 class="product-name">${p.name}</h3>
          <p class="product-meta">${mapCategory(p.category)} • Mã: ${p.sku}</p>
          <div class="product-footer">
            <span class="product-price">${formatCurrency(p.price)}</span>
            <div class="product-actions">
              <button data-id="${p.id}" class="btn-add-cart">
                <i class="fas fa-cart-plus"></i> Thêm
              </button>
            </div>
          </div>
        </div>
      </article>
    `
    )
    .join("");

  document.querySelectorAll(".btn-add-cart").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = Number(btn.getAttribute("data-id"));
      addToCart(id);
    });
  });
}

function addToCart(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;

  const existing = cart.find(i => i.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: product.id, name: product.name, price: product.price, image: product.image, qty: 1 });
  }

  saveCart();
  renderCart();
  showToast("Đã thêm vào giỏ hàng");
}

function changeQty(productId, delta) {
  const item = cart.find(i => i.id === productId);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter(i => i.id !== productId);
  }

  saveCart();
  renderCart();
}

function removeFromCart(productId) {
  cart = cart.filter(i => i.id !== productId);
  saveCart();
  renderCart();
}

function saveCart() {
  localStorage.setItem("customer_cart", JSON.stringify(cart));
}

function renderCart() {
  if (cart.length === 0) {
    cartItemsEl.innerHTML = `<p class="muted">Giỏ hàng trống</p>`;
  } else {
    cartItemsEl.innerHTML = cart
      .map(
        item => `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}" class="cart-item-img" />
        <div class="cart-item-body">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-meta">
            Đơn giá: ${formatCurrency(item.price)}
          </div>
          <div class="cart-item-controls">
            <button class="qty-btn" data-id="${item.id}" data-delta="-1">-</button>
            <span>${item.qty}</span>
            <button class="qty-btn" data-id="${item.id}" data-delta="1">+</button>
            <button class="remove-btn" data-id="${item.id}">Xóa</button>
          </div>
        </div>
      </div>
    `
      )
      .join("");
  }

  let totalQty = 0;
  let subtotal = 0;
  for (const item of cart) {
    totalQty += item.qty;
    subtotal += item.qty * item.price;
  }

  cartCountEl.textContent = String(totalQty);
  cartCountEl.style.display = totalQty > 0 ? "inline-flex" : "none";
  cartSubtotalEl.textContent = formatCurrency(subtotal);
  const shipping = subtotal > 0 ? 30000 : 0;
  cartTotalEl.textContent = formatCurrency(subtotal + shipping);

  cartItemsEl.querySelectorAll(".qty-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = Number(btn.getAttribute("data-id"));
      const delta = Number(btn.getAttribute("data-delta"));
      changeQty(id, delta);
    });
  });

  cartItemsEl.querySelectorAll(".remove-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = Number(btn.getAttribute("data-id"));
      removeFromCart(id);
    });
  });
}

function openCart() {
  cartDrawer.classList.add("show");
  cartOverlay.classList.add("show");
}

function closeCart() {
  cartDrawer.classList.remove("show");
  cartOverlay.classList.remove("show");
}

function initEvents() {
  document.querySelectorAll(".chip").forEach(chip => {
    chip.addEventListener("click", () => {
      document.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
      chip.classList.add("active");
      currentCategory = chip.getAttribute("data-category") || "";
      renderProducts();
    });
  });

  searchInput.addEventListener("input", () => {
    currentSearch = searchInput.value;
    renderProducts();
  });

  sortSelect.addEventListener("change", () => {
    currentSort = sortSelect.value;
    renderProducts();
  });

  heroShopBtn.addEventListener("click", () => {
    window.scrollTo({ top: productGrid.offsetTop - 80, behavior: "smooth" });
  });

  cartToggle.addEventListener("click", openCart);
  cartClose.addEventListener("click", closeCart);
  cartOverlay.addEventListener("click", closeCart);

  checkoutBtn.addEventListener("click", () => {
    if (cart.length === 0) {
      alert("Giỏ hàng trống, hãy thêm sản phẩm trước khi đặt hàng.");
      return;
    }
    alert("Đây là demo frontend. Khi kết nối với backend / web quản lý bán hàng, nút này sẽ tạo đơn hàng thực tế.");
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderProducts();
  renderCart();
  initEvents();
});



