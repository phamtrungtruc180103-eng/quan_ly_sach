let toastTimer = null;

function ensureContainer() {
  let container = document.querySelector(".toast-container");
  if (!container) {
    container = document.createElement("div");
    container.className = "toast-container";
    document.body.appendChild(container);
  }
  return container;
}

function show(type, title, message) {
  const container = ensureContainer();
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.setAttribute("role", "status");

  toast.innerHTML = `
    <div class="toast-dot"></div>
    <div>
      <p class="toast-title">${title}</p>
      <p class="toast-msg">${message ?? ""}</p>
    </div>
  `;

  container.appendChild(toast);

  // Auto-remove after short duration.
  toastTimer = window.setTimeout(() => {
    toast.remove();
  }, 3500);
}

export const Toast = {
  success(msg, title = "Thành công") {
    show("success", title, msg);
  },
  error(msg, title = "Lỗi") {
    show("error", title, msg);
  }
};

