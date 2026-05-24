import { Toast } from "../ui/toast.js";
import { initStorageDefaults } from "../storage.js";
import { registerUser } from "../modules/auth.js";
import { initHeader } from "../ui/header.js";

function getFormValue(form, name) {
  const el = form.elements[name];
  return el ? el.value : "";
}

function wire() {
  initStorageDefaults();
  initHeader();

  const form = document.getElementById("registerForm");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const payload = {
      fullName: getFormValue(form, "fullName"),
      email: getFormValue(form, "email"),
      password: getFormValue(form, "password"),
      confirmPassword: getFormValue(form, "confirmPassword")
    };

    const result = registerUser(payload);
    if (!result.ok) {
      Toast.error(result.message);
      return;
    }

    Toast.success("Đăng ký thành công!");
    initHeader();
    window.setTimeout(() => {
      window.location.href = "index.html";
    }, 600);
  });
}

wire();

