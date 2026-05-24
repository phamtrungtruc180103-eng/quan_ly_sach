import { initStorageDefaults, STORAGE_KEYS, readJSON, writeJSON } from "../storage.js";
import { Toast } from "../ui/toast.js";
import { initHeader, getCurrentUser } from "../ui/header.js";
import { seedBooksIfNeeded } from "../data/seedBooks.js";
import { getBooks } from "../modules/books.js";
import { getCartDetailed, clearCart } from "../modules/cart.js";
import { formatVND } from "../utils.js";

const SHIPPING_FEE_BASE = 30000;
const BANK_ACCOUNT_NUMBER = "0123456789";
const BANK_NAME = "Ngân hàng TMCP Demo";
const BANK_CONTENT = "Đơn hàng Nhóm 16";
const MOMO_PHONE = "09xxxxxxxx";
const MOMO_NAME = "MoMo Ví Demo";
const MOMO_CONTENT = "Đơn hàng Nhóm 16";

function redirectToLogin() {
  Toast.error("Vui lòng đăng nhập để thanh toán.");
  window.location.href = "login.html";
}

function requireLogin() {
  const session = getCurrentUser();
  if (!session?.email) {
    redirectToLogin();
    return null;
  }
  return session;
}

function applyDiscount({ code, subtotal }) {
  const clean = String(code || "").trim().toUpperCase();
  if (!clean) {
    return { appliedCode: null, discountAmount: 0, shippingFee: SHIPPING_FEE_BASE, valid: true, hint: "" };
  }

  if (clean === "GIA10") {
    const discountAmount = subtotal * 0.1;
    return { appliedCode: clean, discountAmount, shippingFee: SHIPPING_FEE_BASE, valid: true, hint: "Mã GIA10 giảm 10% tạm tính." };
  }

  if (clean === "FREESHIP") {
    return { appliedCode: clean, discountAmount: 0, shippingFee: 0, valid: true, hint: "Mã FREESHIP miễn phí vận chuyển." };
  }

  return { appliedCode: null, discountAmount: 0, shippingFee: SHIPPING_FEE_BASE, valid: false, hint: "Mã giảm giá không hợp lệ." };
}

function renderSummary({ subtotal, shippingFee, discountAmount, total }) {
  const subtotalText = document.getElementById("subtotalText");
  const shippingFeeText = document.getElementById("shippingFeeText");
  const discountAmountText = document.getElementById("discountAmountText");
  const totalText = document.getElementById("totalText");
  if (!subtotalText || !shippingFeeText || !discountAmountText || !totalText) return;

  subtotalText.textContent = formatVND(subtotal);
  shippingFeeText.textContent = formatVND(shippingFee);
  discountAmountText.textContent = formatVND(discountAmount);
  totalText.textContent = formatVND(total);
}

function renderOrderItems(items) {
  const orderItemsEl = document.getElementById("orderItems");
  if (!orderItemsEl) return;

  orderItemsEl.innerHTML = items
    .map((it) => {
      return `
        <div style="display:flex; justify-content:space-between; gap: 12px; align-items:flex-start;">
          <div style="min-width:0;">
            <div style="font-weight:900; line-height:1.25;">${it.title}</div>
            <div class="subtext" style="margin: 4px 0 0; font-weight:800;">
              SL: ${it.qty} × ${formatVND(it.unitPrice)}
            </div>
          </div>
          <div class="pill" style="padding:6px 10px; font-weight:900; white-space:nowrap;">
            ${formatVND(it.lineTotal)}
          </div>
        </div>
      `;
    })
    .join("");
}

function wire() {
  initStorageDefaults();
  seedBooksIfNeeded();
  initHeader();

  const session = requireLogin();
  if (!session) return;

  const books = getBooks();
  const cartDetail = getCartDetailed(books);

  if (!cartDetail.items.length) {
    Toast.error("Giỏ hàng của bạn đang trống.");
    window.location.href = "index.html";
    return;
  }

  const checkoutForm = document.getElementById("checkoutForm");
  const orderSuccessEl = document.getElementById("orderSuccess");
  const orderSuccessText = document.getElementById("orderSuccessText");
  const discountCodeInput = document.getElementById("discountCodeInput");
  const applyDiscountBtn = document.getElementById("applyDiscountBtn");
  const discountHint = document.getElementById("discountHint");
  const bankInfoBox = document.getElementById("bankInfoBox");
  const qrBox = document.getElementById("qrBox");
  const qrImg = document.getElementById("qrImg");
  const qrTotalText = document.getElementById("qrTotalText");

  const orderItemsForSummary = cartDetail.items.map((it) => ({
    bookId: it.book.id,
    title: it.book.title,
    qty: it.qty,
    unitPrice: it.book.price,
    lineTotal: it.lineTotal
  }));
  renderOrderItems(orderItemsForSummary);

  let discountState = applyDiscount({ code: "", subtotal: cartDetail.subtotal });

  renderSummary({
    subtotal: cartDetail.subtotal,
    shippingFee: discountState.shippingFee,
    discountAmount: discountState.discountAmount,
    total: cartDetail.subtotal + discountState.shippingFee - discountState.discountAmount
  });

  function getSelectedPaymentMethod() {
    const selectedRadio = Array.from(document.querySelectorAll('input[name="paymentMethod"]')).find((r) => r.checked);
    const v = selectedRadio?.value;
    if (v === "BANK") return "BANK";
    if (v === "MOMO") return "MOMO";
    return "COD";
  }

  function buildQrData(total) {
    const amount = Math.max(0, Math.round(total || 0));
    const method = getSelectedPaymentMethod();
    const content = method === "MOMO" ? MOMO_CONTENT : BANK_CONTENT;
    if (method === "MOMO") {
      // Demo format - QR apps might not parse it automatically. It still serves as "amount + content" demo.
      return `MOMO:${MOMO_NAME};PHONE:${MOMO_PHONE};AMOUNT:${amount};CONTENT:${content};`;
    }
    return `BANK:${BANK_NAME};ACC:${BANK_ACCOUNT_NUMBER};AMOUNT:${amount};CONTENT:${content};`;
  }

  function updateQR(total) {
    if (!qrImg || !qrTotalText || !qrBox) return;
    const finalTotal = Math.max(0, Math.round(total || 0));
    qrTotalText.textContent = formatVND(finalTotal);
    const data = buildQrData(finalTotal);
    qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(data)}`;
  }

  function updateDiscountUI(hintText) {
    if (!discountHint) return;
    discountHint.textContent = hintText || "";
  }

  function recalcFromCurrentCode() {
    const code = discountCodeInput?.value || "";
    const state = applyDiscount({ code, subtotal: cartDetail.subtotal });
    discountState = state;

    if (!state.valid) {
      updateDiscountUI(state.hint);
    } else {
      updateDiscountUI(state.hint);
    }

    const total = cartDetail.subtotal + state.shippingFee - state.discountAmount;
    const totalFinal = Math.max(0, total);
    renderSummary({
      subtotal: cartDetail.subtotal,
      shippingFee: state.shippingFee,
      discountAmount: state.discountAmount,
      total: totalFinal
    });

    const method = getSelectedPaymentMethod();
    if (method === "BANK" || method === "MOMO") updateQR(totalFinal);
  }

  applyDiscountBtn?.addEventListener("click", () => {
    recalcFromCurrentCode();
  });

  // Payment method toggle
  const paymentRadios = document.querySelectorAll('input[name="paymentMethod"]');
  function wirePayment() {
    const checked = Array.from(paymentRadios).find((r) => r.checked);
    const method = checked?.value || "COD";
    const momoInfoBoxEl = document.getElementById("momoInfoBox");

    if (method === "BANK") {
      bankInfoBox.style.display = "block";
      momoInfoBoxEl && (momoInfoBoxEl.style.display = "none");
      qrBox.style.display = "block";
      const total = cartDetail.subtotal + discountState.shippingFee - discountState.discountAmount;
      updateQR(total);
    } else if (method === "MOMO") {
      bankInfoBox.style.display = "none";
      momoInfoBoxEl && (momoInfoBoxEl.style.display = "block");
      qrBox.style.display = "block";
      const total = cartDetail.subtotal + discountState.shippingFee - discountState.discountAmount;
      updateQR(total);
    } else {
      bankInfoBox.style.display = "none";
      momoInfoBoxEl && (momoInfoBoxEl.style.display = "none");
      qrBox.style.display = "none";
    }
  }
  paymentRadios.forEach((r) => r.addEventListener("change", wirePayment));
  wirePayment();

  checkoutForm?.addEventListener("submit", (e) => {
    e.preventDefault();

    if (!cartDetail.items.length) {
      Toast.error("Giỏ hàng đang trống, vui lòng thử lại.");
      window.location.href = "index.html";
      return;
    }

    const formData = new FormData(checkoutForm);
    const shippingName = String(formData.get("shippingName") || "").trim();
    const shippingPhone = String(formData.get("shippingPhone") || "").trim();
    const shippingAddress = String(formData.get("shippingAddress") || "").trim();
    const note = String(formData.get("note") || "").trim();

    if (!shippingName || shippingName.length < 2) {
      Toast.error("Vui lòng nhập họ tên giao hàng.");
      return;
    }
    const digits = shippingPhone.replaceAll(/\D/g, "");
    if (digits.length < 8) {
      Toast.error("Số điện thoại chưa hợp lệ.");
      return;
    }
    if (!shippingAddress || shippingAddress.length < 5) {
      Toast.error("Vui lòng nhập địa chỉ giao hàng đầy đủ.");
      return;
    }

    // Ensure discountState is up to date before computing total
    recalcFromCurrentCode();

    const selectedRadio = Array.from(paymentRadios).find((r) => r.checked);
    const paymentMethod = selectedRadio?.value === "MOMO" ? "MOMO" : selectedRadio?.value === "BANK" ? "BANK" : "COD";

    const total = cartDetail.subtotal + discountState.shippingFee - discountState.discountAmount;
    if (total < 0) {
      Toast.error("Tổng tiền không hợp lệ. Vui lòng kiểm tra lại mã giảm giá.");
      return;
    }

    const orders = readJSON(STORAGE_KEYS.ORDERS, []);
    const order = {
      id: `ORD-${Date.now()}`,
      userEmail: session.email,
      userName: session.fullName || session.email,
      shipping: {
        name: shippingName,
        phone: digits,
        address: shippingAddress,
        note
      },
      items: orderItemsForSummary,
      pricing: {
        subtotal: cartDetail.subtotal,
        shippingFee: discountState.shippingFee,
        discountAmount: discountState.discountAmount,
        total: Math.round(total)
      },
      paymentMethod,
      discountCode: discountState.appliedCode,
      createdAt: new Date().toISOString()
    };

    orders.push(order);
    writeJSON(STORAGE_KEYS.ORDERS, orders);

    clearCart();

    if (orderSuccessEl && orderSuccessText) {
      checkoutForm.style.display = "none";
      orderSuccessText.textContent = `Mã đơn: ${order.id}. Tổng tiền: ${formatVND(order.pricing.total)}.`;
      orderSuccessEl.classList.remove("hidden");
      Toast.success("Đặt hàng thành công!");
    } else {
      Toast.success("Đặt hàng thành công!");
      window.location.href = "index.html";
    }
  });
}

wire();

