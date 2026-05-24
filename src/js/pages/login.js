import { Toast } from "../ui/toast.js";
import { initStorageDefaults } from "../storage.js";
import { loginUser } from "../modules/auth.js";
import { initHeader } from "../ui/header.js";
import { getCurrentUser } from "../ui/header.js";

function getFormValue(form, name) {
  const el = form.elements[name];
  return el ? el.value : "";
}

function wire() {
  initStorageDefaults();
  initHeader();

  // If already logged in, go straight to store.
  const session = getCurrentUser();
  if (session?.email) {
    window.location.href = "index.html";
    return;
  }

  const form = document.getElementById("loginForm");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const payload = {
      email: getFormValue(form, "email"),
      password: getFormValue(form, "password")
    };

    const result = loginUser(payload);
    if (!result.ok) {
      Toast.error(result.message);
      return;
    }

    Toast.success("Đăng nhập thành công!");
    // Update header immediately (the requirement mentions showing user on Header).
    initHeader();
    window.setTimeout(() => {
      window.location.href = "index.html";
    }, 600);
  });
}

wire();

