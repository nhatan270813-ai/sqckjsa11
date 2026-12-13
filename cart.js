document.addEventListener("DOMContentLoaded", function () {
    const CART_KEY = "kingOfToyCart";
    let cart = JSON.parse(localStorage.getItem(CART_KEY)) || [];

    const openCartBtn = document.getElementById("openCartBtn");
    const closeCartBtn = document.getElementById("closeCartBtn");
    const cartDrawer = document.getElementById("cartDrawer");
    const cartOverlay = document.getElementById("cartOverlay");
    const cartItemsEl = document.getElementById("cartItems");
    const cartPageItemsEl = document.getElementById("cartPageItems");
    const cartCountEl = document.getElementById("cartCount");
    const summaryQtyEl = document.getElementById("summaryQty");
    const cartTotalEl = document.getElementById("cartTotal");
    const checkoutBtn = document.getElementById("checkoutBtn");
    const clearCartBtn = document.getElementById("clearCartBtn");
    const cartFooterEl = document.querySelector(".cart-footer");

    let nameInput = document.getElementById("customerName");
    let phoneInput = document.getElementById("customerPhone");
    let addressInput = document.getElementById("customerAddress");
    let noticeEl = document.getElementById("checkoutNotice");

    if (cartFooterEl && checkoutBtn && !nameInput) {
        const formBox = document.createElement("div");
        formBox.className = "checkout-panel";
        formBox.innerHTML = `
            <h4>THÔNG TIN NHẬN HÀNG</h4>
            <div class="checkout-field">
                <label for="customerName">Họ và tên</label>
                <input type="text" id="customerName" placeholder="Nhập họ và tên...">
            </div>
            <div class="checkout-field">
                <label for="customerPhone">Số điện thoại</label>
                <input type="tel" id="customerPhone" placeholder="Nhập số điện thoại...">
            </div>
            <div class="checkout-field">
                <label for="customerAddress">Địa chỉ nhận hàng</label>
                <input type="text" id="customerAddress" placeholder="Nhập địa chỉ nhận hàng...">
            </div>
        `;
        noticeEl = document.createElement("div");
        noticeEl.className = "checkout-notice";

        cartFooterEl.insertBefore(formBox, checkoutBtn);
        cartFooterEl.appendChild(noticeEl);

        nameInput = document.getElementById("customerName");
        phoneInput = document.getElementById("customerPhone");
        addressInput = document.getElementById("customerAddress");
    }

    function formatMoney(num) {
        return num.toLocaleString("vi-VN") + "đ";
    }

    function saveAndRender() {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
        renderCart();
    }

    function openDrawer() {
        if (cartDrawer && cartOverlay) {
            cartDrawer.classList.add("open");
            cartOverlay.classList.add("active");
        }
    }

    function closeDrawer() {
        if (cartDrawer && cartOverlay) {
            cartDrawer.classList.remove("open");
            cartOverlay.classList.remove("active");
        }
    }

    function addProduct(item) {
        const found = cart.find(p => p.id === item.id);
        if (found) {
            found.qty += 1;
        } else {
            cart.push({ ...item, qty: 1 });
        }
        saveAndRender();
        openDrawer();
    }

    function renderCart() {
        let totalQty = 0;
        let totalMoney = 0;

        for (let i = 0; i < cart.length; i++) {
            totalQty += cart[i].qty;
            totalMoney += cart[i].price * cart[i].qty;
        }

        if (cartCountEl) cartCountEl.textContent = totalQty;
        if (summaryQtyEl) summaryQtyEl.textContent = totalQty;
        if (cartTotalEl) cartTotalEl.textContent = formatMoney(totalMoney);

        let html = "";
        if (cart.length === 0) {
            html = `<p class="cart-empty">Giỏ hàng đang trống.</p>`;
        } else {
            for (let i = 0; i < cart.length; i++) {
                const p = cart[i];
                html += `
                    <div class="cart-item" data-id="${p.id}">
                        <img src="${p.image}" alt="${p.title}">
                        <div class="cart-item-info">
                            <div class="cart-item-title">${p.title}</div>
                            <div class="cart-item-price">${formatMoney(p.price)}</div>
                            <div class="cart-qty-controls">
                                <button type="button" class="cart-qty-btn dec-btn">-</button>
                                <span>${p.qty}</span>
                                <button type="button" class="cart-qty-btn inc-btn">+</button>
                            </div>
                        </div>
                        <button type="button" class="cart-remove-btn">🗑</button>
                    </div>
                `;
            }
        }

        if (cartItemsEl) cartItemsEl.innerHTML = html;
        if (cartPageItemsEl) cartPageItemsEl.innerHTML = html;
    }

    function handleCartClick(e) {
        const row = e.target.closest(".cart-item");
        if (!row) return;
        const id = row.dataset.id;
        const index = cart.findIndex(p => p.id === id);
        if (index === -1) return;

        if (e.target.classList.contains("inc-btn")) {
            cart[index].qty += 1;
        } else if (e.target.classList.contains("dec-btn")) {
            cart[index].qty -= 1;
            if (cart[index].qty <= 0) cart.splice(index, 1);
        } else if (e.target.classList.contains("cart-remove-btn")) {
            cart.splice(index, 1);
        } else {
            return;
        }
        saveAndRender();
    }

    if (cartItemsEl) cartItemsEl.addEventListener("click", handleCartClick);
    if (cartPageItemsEl) cartPageItemsEl.addEventListener("click", handleCartClick);

    document.querySelectorAll(".pop-add-btn").forEach((btn, idx) => {
        btn.addEventListener("click", function () {
            const card = btn.closest(".product-card");
            if (!card) return;
            const title = card.querySelector("h3").textContent.trim();
            const usd = parseFloat(card.querySelector(".price").textContent.replace(/[^0-9.]/g, "")) || 0;
            const price = Math.round(usd * 25000);
            const image = card.querySelector(".product-image img").src;
            const id = "pop-" + idx;
            addProduct({ id, title, price, image });
        });
    });

    document.querySelectorAll(".btn-add-cart").forEach((btn, idx) => {
        btn.addEventListener("click", function () {
            const card = btn.closest(".deal-card");
            if (!card) return;
            const title = card.querySelector(".deal-title").textContent.trim();
            const priceText = card.querySelector(".price-new").textContent;
            const price = Number(priceText.replace(/[^\d]/g, "")) || 0;
            const image = card.querySelector(".deal-img-box img").src;
            const id = "deal-" + idx + "-" + title;
            addProduct({ id, title, price, image });
        });
    });

    if (openCartBtn) openCartBtn.addEventListener("click", openDrawer);
    if (closeCartBtn) closeCartBtn.addEventListener("click", closeDrawer);
    if (cartOverlay) cartOverlay.addEventListener("click", closeDrawer);

    if (clearCartBtn) {
        clearCartBtn.addEventListener("click", function () {
            cart = [];
            saveAndRender();
            if (noticeEl) {
                noticeEl.className = "checkout-notice";
                noticeEl.textContent = "";
            }
        });
    }

    if (checkoutBtn) {
        checkoutBtn.addEventListener("click", function () {
            if (!noticeEl) return;
            if (cart.length === 0) {
                noticeEl.className = "checkout-notice error";
                noticeEl.textContent = "Giỏ hàng đang trống!";
                return;
            }

            const name = nameInput ? nameInput.value.trim() : "";
            const phone = phoneInput ? phoneInput.value.trim() : "";
            const address = addressInput ? addressInput.value.trim() : "";

            if (!name || !phone || !address) {
                noticeEl.className = "checkout-notice error";
                noticeEl.textContent = "Vui lòng nhập đủ Họ tên, Số điện thoại và Địa chỉ!";
                return;
            }

            let total = 0;
            for (let i = 0; i < cart.length; i++) {
                total += cart[i].price * cart[i].qty;
            }

            noticeEl.className = "checkout-notice success";
            noticeEl.innerHTML = `Đặt hàng thành công!<br>Người nhận: ${name} (${phone})<br>Địa chỉ: ${address}<br>Tổng tiền: ${formatMoney(total)}`;

            cart = [];
            saveAndRender();
            if (nameInput) nameInput.value = "";
            if (phoneInput) phoneInput.value = "";
            if (addressInput) addressInput.value = "";
        });
    }

    renderCart();
});