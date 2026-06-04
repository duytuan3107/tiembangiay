/* Backend-connected frontend integration for TIEMBANGIAY */
const API_BASE = '';
let PRODUCTS = [];
let cart = [];
let currentCat = 'all';
let currentSort = 'popular';
let selectedPayMethod = 'cod';
let discount = 0;
let currentUser = JSON.parse(localStorage.getItem('tbg_user') || 'null');
let quickCheckoutItems = null;
const detailState = {
  product: null,
  size: 42,
  qty: 1
};

function apiFetch(url, options = {}) {
  const config = {
    headers: {
      'Content-Type': 'application/json'
    },
    ...options
  };
  return fetch(API_BASE + url, config)
    .then(async response => {
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        const message = body?.message || body?.error || response.statusText;
        throw new Error(message || 'Lỗi kết nối tới server');
      }
      return body;
    });
}

function saveUser(user) {
  currentUser = user;
  localStorage.setItem('tbg_user', JSON.stringify(user));
  updateNavUser();
}

function logoutUser() {
  currentUser = null;
  localStorage.removeItem('tbg_user');
  updateNavUser();
  showPage('shop');
  showToast('👋 Đã đăng xuất!');
}

function updateNavUser() {
  const loginBtns = document.querySelectorAll('#navLoginBtn');
  const regBtns = document.querySelectorAll('#navRegisterBtn');
  const userInfoEls = document.querySelectorAll('#navUserInfo');
  const userNameEls = document.querySelectorAll('#navUserName');
  const avatarEls = document.querySelectorAll('#navUserAvatar');
  const dropName = document.getElementById('dropdownName');
  const dropEmail = document.getElementById('dropdownEmail');

  loginBtns.forEach(el => el.style.display = currentUser ? 'none' : '');
  regBtns.forEach(el => el.style.display = currentUser ? 'none' : '');
  userInfoEls.forEach(el => el.style.display = currentUser ? 'flex' : 'none');
  if (currentUser) {
    const firstName = currentUser.full_name.split(' ').pop();
    userNameEls.forEach(el => el.textContent = firstName);
    avatarEls.forEach(el => el.textContent = firstName[0].toUpperCase());
    if (dropName) dropName.textContent = currentUser.full_name;
    if (dropEmail) dropEmail.textContent = currentUser.email;
  }
}

function toggleUserMenu() {
  const dd = document.getElementById('userDropdown');
  dd.style.display = dd.style.display === 'none' ? 'block' : 'none';
}

document.addEventListener('click', function (e) {
  if (!e.target.closest('#navUserInfo')) {
    const dd = document.getElementById('userDropdown');
    if (dd) dd.style.display = 'none';
  }
});

async function fetchProducts() {
  try {
    PRODUCTS = await apiFetch('/api/products');
    renderProducts();
  } catch (error) {
    console.error(error);
    showToast('❌ Không tải được sản phẩm từ server.');
  }
}

function showPage(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const target = document.getElementById('page-' + page);
  if (target) target.classList.add('active');
  if (page === 'cart') renderCart();
  if (page === 'orders') renderOrders();
  window.scrollTo(0, 0);
}

function setNavActive(el) {
  document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
  el.classList.add('active');
}

const catNames = {
  all: 'Tất cả sản phẩm', thethao: 'Giày thể thao',
  nam: 'Giày nam', nu: 'Giày nữ', chaybo: 'Giày chạy bộ',
  thoitrang: 'Giày thời trang', thuonghieu: 'Theo thương hiệu'
};

function showCat(cat) { setCatById(cat); }

function setCat(btn, cat) {
  document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  currentCat = cat;
  document.getElementById('catTitle').textContent = catNames[cat] || 'Tất cả sản phẩm';
  renderProducts();
  updateNavUser();
}

function setCatById(cat) {
  currentCat = cat;
  document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.cat-btn').forEach(b => {
    if (b.getAttribute('onclick') && b.getAttribute('onclick').includes(`'${cat}'`)) b.classList.add('active');
  });
  document.getElementById('catTitle').textContent = catNames[cat] || 'Tất cả sản phẩm';
  renderProducts();
  updateNavUser();
}

function getFiltered() {
  let prods = [...PRODUCTS];
  const q = document.getElementById('searchInput') ? document.getElementById('searchInput').value.toLowerCase() : '';
  if (q) prods = prods.filter(p => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q));

  if (currentCat === 'nam') prods = prods.filter(p => p.gender === 'nam');
  else if (currentCat === 'nu') prods = prods.filter(p => p.gender === 'nu');
  else if (currentCat !== 'all' && currentCat !== 'thuonghieu') prods = prods.filter(p => p.cat === currentCat);

  const checkedCatInputs = [...document.querySelectorAll('input[data-filter="cat"]:checked')];
  const checkedGenderInputs = [...document.querySelectorAll('input[data-filter="gender"]:checked')];
  if (checkedCatInputs.length > 0 || checkedGenderInputs.length > 0) {
    prods = prods.filter(p => {
      const catMatch = checkedCatInputs.length === 0 || checkedCatInputs.some(cb => cb.dataset.val === p.cat);
      const genderMatch = checkedGenderInputs.length === 0 || checkedGenderInputs.some(cb => cb.dataset.val === p.gender);
      return catMatch && genderMatch;
    });
  }

  const checkedBrands = [...document.querySelectorAll('input[data-filter="brand"]:checked')].map(cb => cb.dataset.val);
  if (checkedBrands.length > 0) {
    prods = prods.filter(p => checkedBrands.includes(p.brand));
  }

  const minEl = document.getElementById('priceMin');
  const maxEl = document.getElementById('priceMax');
  if (minEl && maxEl) {
    const minP = parseInt(minEl.value) || 0;
    const maxP = parseInt(maxEl.value) || 99999999;
    prods = prods.filter(p => p.price >= minP && p.price <= maxP);
  }

  if (currentSort === 'price-asc') prods.sort((a, b) => a.price - b.price);
  else if (currentSort === 'price-desc') prods.sort((a, b) => b.price - a.price);
  else if (currentSort === 'newest') prods.sort((a, b) => b.id - a.id);
  else prods.sort((a, b) => (b.badge ? 1 : 0) - (a.badge ? 1 : 0));

  return prods;
}

function renderProducts() {
  const prods = getFiltered();
  const grid = document.getElementById('productGrid');
  document.getElementById('prodCount').innerHTML = `Hiển thị <strong>${prods.length}</strong> sản phẩm`;
  grid.innerHTML = prods.map(p => {
    const inCart = cart.find(c => c.id === p.id);
    return `<div class="product-card" onclick="openProductDetail(${p.id})">
      <div class="product-img">
        ${p.img ? `<img src="${p.img}" alt="${p.name}" style="width:100%;height:100%;object-fit:cover;border-radius:8px 8px 0 0;" onerror="this.style.display='none';this.nextSibling.style.display='flex'">` : ''}
        <div class="product-img-emoji" style="${p.img ? 'display:none;' : ''}align-items:center;justify-content:center;">${p.emoji}</div>
        ${p.badge ? `<span class="product-badge badge-${p.badge === 'sale' ? 'sale' : p.badge === 'new' ? 'new' : p.badge === 'hot' ? 'hot' : 'popular'}">${p.badge === 'hot' ? 'Bán chạy' : p.badge === 'new' ? 'Mới' : p.badge === 'sale' ? 'Sale' : 'Phổ biến'}</span>` : ''}
        <button class="product-wishlist ${inCart ? 'liked' : ''}" onclick="event.stopPropagation();toggleWish(this)">❤️</button>
      </div>
      <div class="product-info">
        <div class="product-brand">${p.brand} · ${p.cat === 'thethao' ? 'Giày thể thao' : p.cat === 'chaybo' ? 'Giày chạy bộ' : 'Giày thời trang'}</div>
        <div class="product-name">${p.name}</div>
        <div class="product-price-row">
          <div>
            <div class="product-price">${fmt(p.price)}</div>
            ${p.oldPrice ? `<div class="product-old-price">${fmt(p.oldPrice)}</div>` : ''}
          </div>
          <button class="add-btn" onclick="event.stopPropagation();addToCart(${p.id})">+ Thêm</button>
        </div>
      </div>
    </div>`;
  }).join('');
}

function openProductDetail(id) {
  const product = PRODUCTS.find(p => p.id === id);
  if (!product) return;
  detailState.product = product;
  detailState.size = 42;
  detailState.qty = 1;
  const target = document.getElementById('productDetailContent');
  if (!target) return;
  const sizes = [36, 37, 38, 39, 40, 41, 42, 43, 44, 45];
  target.innerHTML = `
    <div class="product-detail-header">
      <div class="product-detail-image">${product.img ? `<img src="${product.img}" alt="${product.name}" style="width:100%;height:100%;object-fit:cover;border-radius:24px;">` : product.emoji}</div>
      <div class="product-detail-info">
        <h2>${product.name}</h2>
        <div class="product-detail-brand">${product.brand} · ${product.category || (product.cat === 'thethao' ? 'Giày thể thao' : product.cat === 'chaybo' ? 'Giày chạy bộ' : product.cat === 'thoitrang' ? 'Giày thời trang' : product.cat)}</div>
        <div class="product-detail-price">${fmt(product.price)}</div>
        <div class="product-detail-desc">${product.description || 'Giày chất lượng, phong cách trẻ trung, phù hợp mọi hoạt động hàng ngày.'}</div>
      </div>
    </div>
    <div>
      <div class="modal-field"><label>Chọn size</label></div>
      <div class="detail-size-list">
        ${sizes.map(size => `<div class="detail-size-item${size === detailState.size ? ' selected' : ''}" onclick="selectDetailSize(${size})">${size}</div>`).join('')}
      </div>
      <div class="detail-qty-row">
        <button class="detail-qty-button" onclick="changeDetailQty(-1)">−</button>
        <div class="detail-qty-count" id="detailQtyCount">${detailState.qty}</div>
        <button class="detail-qty-button" onclick="changeDetailQty(1)">+</button>
      </div>
      <div class="product-detail-actions">
        <button class="pay-btn" style="min-width:170px;" onclick="detailBuyNow()">Mua ngay</button>
        <button class="checkout-btn" style="flex:1;min-width:170px;" onclick="detailAddToCart()">Thêm vào giỏ</button>
      </div>
    </div>
  `;
  document.getElementById('productDetailModal').classList.add('open');
}

function closeProductDetail() {
  const modal = document.getElementById('productDetailModal');
  if (modal) modal.classList.remove('open');
}

function selectDetailSize(size) {
  detailState.size = size;
  document.querySelectorAll('.detail-size-item').forEach(el => {
    el.classList.toggle('selected', parseInt(el.textContent, 10) === size);
  });
}

function changeDetailQty(delta) {
  detailState.qty = Math.max(1, detailState.qty + delta);
  const qtyEl = document.getElementById('detailQtyCount');
  if (qtyEl) qtyEl.textContent = detailState.qty;
}

function detailAddToCart() {
  if (!detailState.product) return;
  const existing = cart.find(c => c.id === detailState.product.id && c.size === detailState.size);
  if (existing) {
    existing.qty += detailState.qty;
  } else {
    cart.push({ ...detailState.product, qty: detailState.qty, size: detailState.size });
  }
  updateBadge();
  showToast(`✅ Đã thêm ${detailState.product.name} (Size ${detailState.size}) vào giỏ hàng!`);
  closeProductDetail();
}

function detailBuyNow() {
  if (!detailState.product) return;
  const item = {
    productId: detailState.product.id,
    quantity: detailState.qty,
    unitPrice: detailState.product.price,
    size: detailState.size
  };
  closeProductDetail();
  openPayment(item);
}

function sortProducts(val) { currentSort = val; renderProducts(); updateNavUser(); }
function filterProducts() { renderProducts(); updateNavUser(); }

function resetFilters() {
  document.querySelectorAll('.sidebar input[type=checkbox]').forEach(cb => cb.checked = false);
  document.getElementById('priceMin').value = 0;
  document.getElementById('priceMax').value = 6000000;
  document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
  renderProducts();
  updateNavUser();
  showToast('🔄 Đã xóa tất cả bộ lọc');
}
function doSearch() { renderProducts(); updateNavUser(); }
function toggleSize(btn) { btn.classList.toggle('active'); }
function toggleWish(btn) { btn.classList.toggle('liked'); }

function addToCart(id) {
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return;
  const existing = cart.find(c => c.id === id);
  if (existing) existing.qty++;
  else cart.push({ ...p, qty: 1 });
  updateBadge();
  showToast('✅ Đã thêm "' + p.name + '" vào giỏ hàng!');
}

function updateBadge() {
  const total = cart.reduce((s, c) => s + c.qty, 0);
  document.querySelectorAll('#cartBadge,#cartBadge2').forEach(b => b.textContent = total);
}

function renderCart() {
  const body = document.getElementById('cartBody');
  if (cart.length === 0) {
    body.innerHTML = `<div class="cart-empty">
      <div class="cart-empty-icon">🛒</div>
      <p>Bạn chưa có sản phẩm nào trong giỏ hàng</p>
      <button class="checkout-btn" style="width:auto;padding:14px 28px" onclick="showPage('shop')">Tiếp tục mua sắm</button>
    </div>`;
    updateSummary();
    return;
  }
  body.innerHTML = `
    <div class="shipping-bar">
      <span class="icon">🚚</span>
      <span style="color:#92400e">Mua thêm để được <strong>miễn phí vận chuyển!</strong> 🎉 <span style="color:#059669">Bạn được miễn phí vận chuyển cho đơn hàng này!</span></span>
    </div>
    <div class="cart-items-header" style="margin-top:20px">
      <span>Sản phẩm</span><span></span><span style="text-align:center">Số lượng</span><span style="text-align:right">Đơn giá</span><span></span>
    </div>
    <div class="cart-items">
      ${cart.map(item => `
        <div class="cart-item">
          <div class="cart-item-img">${item.emoji}</div>
          <div class="cart-item-info">
            <div class="cart-item-brand">${item.brand}</div>
            <div class="cart-item-name">${item.name}</div>
            <div class="cart-item-size">Size: ${item.size || 42} | Màu: Trắng/Đen</div>
          </div>
          <div class="qty-ctrl">
            <button class="qty-btn" onclick="changeQty(${item.id},-1)">−</button>
            <span class="qty-num">${item.qty}</span>
            <button class="qty-btn" onclick="changeQty(${item.id},1)">+</button>
          </div>
          <div class="cart-item-price">${fmt(item.price * item.qty)}</div>
          <button class="remove-btn" onclick="removeItem(${item.id})">🗑️</button>
        </div>
      `).join('')}
    </div>`;
  updateSummary();
}

function changeQty(id, delta) {
  const item = cart.find(c => c.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter(c => c.id !== id);
  updateBadge(); renderCart();
}
function removeItem(id) { cart = cart.filter(c => c.id !== id); updateBadge(); renderCart(); }

function updateSummary() {
  const sub = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const total = Math.max(0, sub - discount);
  document.getElementById('sumSubtotal').textContent = fmt(sub);
  document.getElementById('sumDiscount').textContent = discount > 0 ? '-' + fmt(discount) : 'Không có';
  document.getElementById('sumTotal').textContent = fmt(total);
}

async function renderOrders() {
  const body = document.getElementById('ordersBody');
  if (!body) return;
  if (!currentUser) {
    body.innerHTML = `<div class="cart-empty">
      <div class="cart-empty-icon">🔒</div>
      <p>Vui lòng đăng nhập để xem lịch sử đơn hàng.</p>
      <button class="checkout-btn" style="width:auto;padding:14px 28px" onclick="showPage('login')">Đăng nhập ngay</button>
    </div>`;
    return;
  }

  body.innerHTML = `<div class="cart-empty"><div class="cart-empty-icon">⏳</div><p>Đang tải đơn hàng...</p></div>`;

  try {
    const orders = await apiFetch(`/api/orders?userId=${currentUser.id}`);
    if (!orders || orders.length === 0) {
      body.innerHTML = `<div class="cart-empty">
        <div class="cart-empty-icon">📭</div>
        <p>Bạn chưa có đơn hàng nào.</p>
        <button class="checkout-btn" style="width:auto;padding:14px 28px" onclick="showPage('shop')">Mua sắm ngay</button>
      </div>`;
      return;
    }

    body.innerHTML = orders.map(order => `
      <div class="order-card">
        <div class="order-card-header">
          <div>
            <div class="order-code">Mã đơn: <strong>#${order.orderCode}</strong></div>
            <div class="order-meta">Ngày đặt: ${formatOrderDate(order.createdAt)} · Trạng thái: <span class="order-status status-${order.status}">${formatOrderStatus(order.status)}</span></div>
          </div>
          <div class="order-total">Tổng: <strong>${fmt(order.totalAmount)}</strong></div>
        </div>
        <div class="order-grid">
          ${order.items.map(item => `
            <div class="order-item">
              <div class="order-item-emoji">${item.emoji || '👟'}</div>
              <div>
                <div class="order-item-name">${item.name}</div>
                <div class="order-item-detail">Size ${item.size} · Số lượng ${item.quantity}</div>
              </div>
              <div class="order-item-price">${fmt(item.unitPrice * item.quantity)}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `).join('');
  } catch (error) {
    body.innerHTML = `<div class="cart-empty">
      <div class="cart-empty-icon">⚠️</div>
      <p>Không thể tải đơn hàng. Vui lòng thử lại sau.</p>
      <button class="checkout-btn" style="width:auto;padding:14px 28px" onclick="renderOrders()">Tải lại</button>
    </div>`;
    showToast('❌ Lỗi tải đơn hàng: ' + error.message);
  }
}

function formatOrderDate(value) {
  try {
    return new Date(value).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  } catch {
    return value;
  }
}

function formatOrderStatus(status) {
  if (status === 'pending') return 'Đang xử lý';
  if (status === 'confirmed') return 'Đã xác nhận';
  if (status === 'shipping') return 'Đang giao';
  if (status === 'delivered') return 'Đã giao';
  if (status === 'cancelled') return 'Đã hủy';
  return status;
}

function applyCoupon() {
  const code = document.getElementById('couponInput').value.trim().toUpperCase();
  if (code === 'TIEMGIAY10') { discount = 100000; showToast('🎉 Áp dụng mã giảm 100.000đ thành công!', 'success'); }
  else if (code === 'SALE20') { discount = 200000; showToast('🎉 Áp dụng mã giảm 200.000đ thành công!', 'success'); }
  else { discount = 0; showToast('❌ Mã giảm giá không hợp lệ'); }
  updateSummary();
}

function openPayment(quickItem = null) {
  const orderItems = quickItem ? [quickItem] : cart.map(item => ({ productId: item.id, quantity: item.qty, unitPrice: item.price, size: item.size || 42 }));
  if (orderItems.length === 0) { showToast('🛒 Giỏ hàng trống!'); return; }
  if (!currentUser) {
    showToast('🔒 Vui lòng đăng nhập để thanh toán!');
    setTimeout(() => showPage('login'), 800);
    return;
  }
  quickCheckoutItems = quickItem ? orderItems : null;
  const nameEl = document.getElementById('payName');
  const phoneEl = document.getElementById('payPhone');
  const addrEl = document.getElementById('payAddress');
  if (nameEl && !nameEl.value) nameEl.value = currentUser.full_name || '';
  if (phoneEl && !phoneEl.value) phoneEl.value = currentUser.phone || '';
  if (addrEl && !addrEl.value) addrEl.value = currentUser.address || '';
  const total = orderItems.reduce((s, item) => s + item.unitPrice * item.quantity, 0) - discount;
  document.getElementById('modalTotal').textContent = fmt(Math.max(0, total));
  document.getElementById('qrOrderId').textContent = String(Math.floor(Math.random() * 900) + 100);
  document.getElementById('paymentModal').classList.add('open');
}
function closePayment() { document.getElementById('paymentModal').classList.remove('open'); }

function selectPay(el, method) {
  document.querySelectorAll('.pay-method').forEach(m => m.classList.remove('selected'));
  el.classList.add('selected');
  selectedPayMethod = method;
  document.getElementById('payFormCOD').style.display = 'none';
  document.getElementById('payFormCARD').style.display = 'none';
  document.getElementById('payFormQR').style.display = 'none';
  if (method === 'cod') document.getElementById('payFormCOD').style.display = 'block';
  else if (method === 'card') document.getElementById('payFormCARD').style.display = 'block';
  else { document.getElementById('payFormQR').style.display = 'block'; document.getElementById('qrAppName').textContent = { momo: 'MoMo', vnpay: 'VNPay', zalopay: 'ZaloPay', banking: 'ngân hàng' }[method] || method; }
}

async function confirmPayment() {
  const addressInput = document.getElementById('payAddress');
  const shippingAddress = addressInput ? addressInput.value.trim() : currentUser.address;
  const items = quickCheckoutItems || cart.map(item => ({ productId: item.id, quantity: item.qty, unitPrice: item.price, size: item.size || 42 }));
  if (!shippingAddress) {
    showToast('❌ Vui lòng nhập địa chỉ giao hàng trước khi thanh toán.');
    return;
  }
  const payload = {
    userId: currentUser.id,
    items,
    shippingAddress,
    paymentMethod: selectedPayMethod,
    couponCode: document.getElementById('couponInput').value.trim().toUpperCase() || null,
    discountAmount: discount
  };
  const isQuick = Boolean(quickCheckoutItems);

  try {
    const result = await apiFetch('/api/orders', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    if (!isQuick) {
      cart = [];
      discount = 0;
      updateBadge();
    }
    quickCheckoutItems = null;
    document.getElementById('paymentContent').innerHTML = `<div class="success-modal">
      <div class="success-icon">🎉</div>
      <h2>Đặt hàng thành công!</h2>
      <p>Cảm ơn bạn đã mua hàng tại TIEMBANGIAY.<br>Đơn hàng của bạn sẽ được giao trong <strong>24 giờ</strong>.<br><br>Mã đơn hàng: <strong style="color:var(--red)">#TBGAY${result.orderId || Math.floor(Math.random() * 90000) + 10000}</strong></p>
      <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center;">
        <button class="auth-submit" style="margin-top:24px;min-width:140px;" onclick="showPage('orders')">Xem đơn hàng</button>
        <button class="auth-submit" style="margin-top:24px;min-width:140px;background:var(--gray2);color:#111;" onclick="afterOrder()">Về trang chủ</button>
      </div>
    </div>`;
  } catch (error) {
    showToast('❌ Lỗi thanh toán: ' + error.message);
  }
}

function afterOrder() {
  closePayment();
  cart = [];
  discount = 0;
  updateBadge();
  showPage('shop');
  setTimeout(() => {
    const pc = document.getElementById('paymentContent');
    if (pc) pc.innerHTML = window._paymentHTML;
  }, 400);
}

function fmt(n) { return n.toLocaleString('vi-VN') + 'đ'; }

function showToast(msg, type) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = 'toast show' + (type ? ' ' + type : '');
  clearTimeout(t._t);
  t._t = setTimeout(() => t.classList.remove('show'), 2800);
}

function checkStrength(input) {
  const val = input.value;
  const segs = [document.getElementById('s1'), document.getElementById('s2'), document.getElementById('s3'), document.getElementById('s4')];
  let strength = 0;
  if (val.length > 4) strength++;
  if (val.length > 8) strength++;
  if (/[A-Z]/.test(val) && /[0-9]/.test(val)) strength++;
  if (val.length > 12 && /[!@#$%^&*]/.test(val)) strength++;
  const colors = ['#ef4444', '#f59e0b', '#3b82f6', '#10b981'];
  segs.forEach((s, i) => { s.style.background = i < strength ? colors[strength - 1] : 'var(--gray2)'; });
}

async function handleLogin() {
  const email = document.getElementById('loginEmail') ? document.getElementById('loginEmail').value.trim() : '';
  const password = document.getElementById('loginPassword') ? document.getElementById('loginPassword').value : '';
  const errEl = document.getElementById('loginError');
  if (!email || !password) {
    if (errEl) { errEl.textContent = '❌ Vui lòng nhập đầy đủ thông tin!'; errEl.style.display = 'block'; }
    return;
  }
  try {
    const user = await apiFetch('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
    if (errEl) errEl.style.display = 'none';
    saveUser(user);
    document.getElementById('loginEmail').value = '';
    document.getElementById('loginPassword').value = '';
    showPage('shop');
    showToast('✅ Đăng nhập thành công! Chào ' + user.full_name.split(' ').pop());
  } catch (error) {
    if (errEl) { errEl.textContent = '❌ ' + error.message; errEl.style.display = 'block'; }
  }
}

async function handleRegister() {
  const name = document.getElementById('regName') ? document.getElementById('regName').value.trim() : '';
  const email = document.getElementById('regEmail') ? document.getElementById('regEmail').value.trim() : '';
  const phone = document.getElementById('regPhone') ? document.getElementById('regPhone').value.trim() : '';
  const password = document.getElementById('regPassword') ? document.getElementById('regPassword').value : '';
  const address = document.getElementById('regAddress') ? document.getElementById('regAddress').value.trim() : '';
  const errEl = document.getElementById('registerError');
  if (!name || !email || !password || !address) {
    if (errEl) { errEl.textContent = '❌ Vui lòng nhập đầy đủ thông tin!'; errEl.style.display = 'block'; }
    return;
  }
  if (password.length < 6) {
    if (errEl) { errEl.textContent = '❌ Mật khẩu phải có ít nhất 6 ký tự!'; errEl.style.display = 'block'; }
    return;
  }
  try {
    const user = await apiFetch('/api/auth/register', { method: 'POST', body: JSON.stringify({ full_name: name, email, phone, password, address }) });
    if (errEl) errEl.style.display = 'none';
    saveUser(user);
    document.getElementById('regName').value = '';
    document.getElementById('regEmail').value = '';
    document.getElementById('regPhone').value = '';
    document.getElementById('regPassword').value = '';
    document.getElementById('regAddress').value = '';
    showPage('shop');
    showToast('🎉 Đăng ký thành công! Chào mừng ' + name.split(' ').pop());
  } catch (error) {
    if (errEl) { errEl.textContent = '❌ ' + error.message; errEl.style.display = 'block'; }
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  await fetchProducts();
  updateNavUser();
  window._paymentHTML = document.getElementById('paymentContent').innerHTML;
});

document.getElementById('paymentModal').addEventListener('click', e => {
  if (e.target === document.getElementById('paymentModal')) closePayment();
});
