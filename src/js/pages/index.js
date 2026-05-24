import { initStorageDefaults } from "../storage.js";
import { Toast } from "../ui/toast.js";
import { initHeader, getCurrentUser } from "../ui/header.js";
import { seedBooksIfNeeded } from "../data/seedBooks.js";
import { getBooks } from "../modules/books.js";
import { addToCart } from "../modules/cart.js";
import { closeModal, openModal } from "../ui/modal.js";
import { formatVND, escapeHTML, coverFallbackDataUri } from "../utils.js";

function starsHtml(rating) {
  const r = Math.max(0, Math.min(5, Number(rating) || 0));
  const filled = Math.round(r);
  const fullStar = "★";
  const emptyStar = "☆";
  let s = "";
  for (let i = 0; i < 5; i++) {
    s += i < filled ? fullStar : emptyStar;
  }
  return s;
}

function renderBookCard(book) {
  const ratingText = Number(book.rating ?? 0).toFixed(1);
  return `
    <div class="book-card" data-book-id="${book.id}">
      <a href="book.html?id=${encodeURIComponent(book.id)}" aria-label="Xem chi tiết ${book.title}">
        <div class="cover-wrap">
          <img
            src="${book.cover}"
            alt="Bìa ${escapeHTML(book.title)}"
            data-fallback-title="${escapeHTML(book.title)}"
            data-fallback-author="${escapeHTML(book.author)}"
          />
        </div>
      </a>

      <div class="card-body">
        <div class="book-title">${escapeHTML(book.title)}</div>
        <div class="book-meta">Tác giả: ${escapeHTML(book.author)}</div>
        <div class="rating" title="Đánh giá">
          <span class="stars" aria-hidden="true">${starsHtml(book.rating)}</span>
          <span class="pill" style="padding:6px 10px;">${ratingText}</span>
        </div>
        <div class="book-meta" style="display:flex; justify-content:space-between; gap:10px; align-items:center;">
          <span>Giá</span>
          <b style="color: rgba(255,255,255,0.92);">${formatVND(book.price)}</b>
        </div>
      </div>

      <div class="card-actions">
        <button class="btn btn-secondary btn-sm quickViewBtn" type="button" data-action="quickView">
          Xem nhanh
        </button>
        <button class="btn btn-primary btn-sm addCartBtn" type="button" data-action="addToCart">
          Thêm
        </button>
      </div>
    </div>
  `;
}

function redirectToLogin() {
  Toast.error("Vui lòng đăng nhập để thực hiện thao tác.");
  window.location.href = "login.html";
}

function wireQuickView(modalEls) {
  let currentBook = null;

  const { backdropEl, coverImg, titleEl, authorEl, starsEl, ratingTextEl, priceEl, categoryEl, descEl, detailsLinkEl, addBtn } = modalEls;

  function fill(book) {
    currentBook = book;
    titleEl.textContent = book.title;
    authorEl.textContent = `Tác giả: ${book.author}`;
    coverImg.onerror = () => {
      coverImg.src = coverFallbackDataUri(book.title, book.author);
    };
    coverImg.src = book.cover;
    starsEl.textContent = starsHtml(book.rating);
    ratingTextEl.textContent = Number(book.rating ?? 0).toFixed(1);
    priceEl.textContent = formatVND(book.price);
    categoryEl.textContent = `Thể loại: ${book.category}`;
    descEl.textContent = book.description;
    detailsLinkEl.href = `book.html?id=${encodeURIComponent(book.id)}`;
  }

  function open(book) {
    fill(book);
    openModal(backdropEl);
  }

  modalEls.closeBtn?.addEventListener("click", () => closeModal(backdropEl));
  backdropEl.addEventListener("click", (e) => {
    if (e.target === backdropEl) closeModal(backdropEl);
  });

  addBtn.addEventListener("click", () => {
    if (!currentBook) return;
    const session = getCurrentUser();
    if (!session?.email) {
      closeModal(backdropEl);
      redirectToLogin();
      return;
    }
    addToCart(currentBook.id, 1);
    Toast.success("Đã thêm vào giỏ hàng!");
    closeModal(backdropEl);
  });

  return { open };
}

function wire() {
  initStorageDefaults();
  seedBooksIfNeeded();
  initHeader();

  const booksGrid = document.getElementById("booksGrid");
  const searchInput = document.getElementById("searchInput");
  const categorySelect = document.getElementById("categorySelect");
  const sortSelect = document.getElementById("sortSelect");
  const clearFiltersBtn = document.getElementById("clearFiltersBtn");

  const allBooks = getBooks();
  const categories = Array.from(new Set(allBooks.map((b) => b.category))).sort((a, b) => a.localeCompare(b, "vi"));

  // Populate category dropdown.
  for (const cat of categories) {
    const opt = document.createElement("option");
    opt.value = cat;
    opt.textContent = cat;
    categorySelect.appendChild(opt);
  }

  // Quick view modal elements.
  const modalEls = {
    backdropEl: document.getElementById("quickViewBackdrop"),
    coverImg: document.getElementById("quickViewCoverImg"),
    titleEl: document.getElementById("quickViewTitle"),
    authorEl: document.getElementById("quickViewAuthor"),
    starsEl: document.getElementById("quickViewStars"),
    ratingTextEl: document.getElementById("quickViewRatingText"),
    priceEl: document.getElementById("quickViewPriceText"),
    categoryEl: document.getElementById("quickViewCategory"),
    descEl: document.getElementById("quickViewDescription"),
    detailsLinkEl: document.getElementById("quickViewDetailsLink"),
    addBtn: document.getElementById("quickViewAddToCartBtn"),
    closeBtn: document.getElementById("quickViewCloseBtn")
  };

  const quickView = wireQuickView(modalEls);

  function wireCoverFallbacks(rootEl) {
    if (!rootEl) return;
    const imgs = rootEl.querySelectorAll("img[data-fallback-title][data-fallback-author]");
    for (const img of imgs) {
      img.addEventListener(
        "error",
        () => {
          const t = img.getAttribute("data-fallback-title") || "";
          const a = img.getAttribute("data-fallback-author") || "";
          img.src = coverFallbackDataUri(t, a);
        },
        { once: true }
      );
    }
  }

  function applyFilters() {
    const keyword = (searchInput.value || "").trim().toLowerCase();
    const category = categorySelect.value;
    const sort = sortSelect.value;

    let books = allBooks.slice();

    if (keyword) {
      books = books.filter((b) => {
        const hay = `${b.title} ${b.author}`.toLowerCase();
        return hay.includes(keyword);
      });
    }

    if (category && category !== "ALL") {
      books = books.filter((b) => b.category === category);
    }

    if (sort === "priceAsc") {
      books.sort((a, b) => a.price - b.price);
    } else if (sort === "newest") {
      books.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    booksGrid.innerHTML = books.map(renderBookCard).join("");
    wireCoverFallbacks(booksGrid);
  }

  // Delegated click handling.
  booksGrid.addEventListener("click", (e) => {
    const card = e.target?.closest?.(".book-card");
    if (!card) return;
    const bookId = card.getAttribute("data-book-id");
    const book = allBooks.find((b) => String(b.id) === String(bookId));
    if (!book) return;

    const btn = e.target?.closest?.("button");
    const action = btn?.getAttribute("data-action");

    if (action === "quickView" || e.target?.classList?.contains("quickViewBtn")) {
      quickView.open(book);
      return;
    }

    if (action === "addToCart" || e.target?.classList?.contains("addCartBtn")) {
      const session = getCurrentUser();
      if (!session?.email) {
        redirectToLogin();
        return;
      }
      addToCart(book.id, 1);
      Toast.success("Đã thêm vào giỏ hàng!");
    }
  });

  searchInput.addEventListener("input", applyFilters);
  categorySelect.addEventListener("change", applyFilters);
  sortSelect.addEventListener("change", applyFilters);

  clearFiltersBtn.addEventListener("click", () => {
    searchInput.value = "";
    categorySelect.value = "ALL";
    sortSelect.value = "newest";
    applyFilters();
  });

  // Initial render.
  applyFilters();
}

wire();

