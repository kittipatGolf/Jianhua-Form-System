import { h, navigate } from "../../lib/dom.js";
import { adminLogin, getAdminSession } from "../../api/index.js";
import { button, updateButton } from "../../../components/ui/button/button.js";
import { createInput } from "../../../components/ui/input/input.js";
import { modal } from "../../../components/ui/modal/modal.js";
import { field } from "../../../components/form/field/field.js";
import { adminContent } from "../../admin/content.js";
import { safeAdminNext } from "../../admin/guard.js";

const text = adminContent.login;
document.title = `${text.title} · ${adminContent.brand}`;
document.body.className = "admin-login";

const next = safeAdminNext(new URLSearchParams(window.location.search).get("next"));
const existing = await getAdminSession().catch(() => null);
if (existing) navigate(next, { replace: true });

let username;
let password;
const usernameField = field({
  label: text.username,
  required: true,
  control: ({ id }) => {
    username = createInput({ id, iconLeft: "user", placeholder: text.usernamePlaceholder, autoComplete: "username" });
    return username;
  },
  className: "admin-login__field",
});
const passwordField = field({
  label: text.password,
  required: true,
  control: ({ id }) => {
    password = createInput({ id, iconLeft: "lock", type: "password", placeholder: text.passwordPlaceholder, autoComplete: "current-password" });
    return password;
  },
  className: "admin-login__field",
});
const error = h("p", { class: "admin-login__error", role: "alert", hidden: true });
const submit = button({ text: text.submit, type: "submit", variant: "login", fullWidth: true, iconRight: "chevron-right" });

let forgot;
forgot = modal({
  title: text.forgotTitle,
  body: h("p", {}, text.forgotText),
  onClose: () => forgot.close(),
  footer: button({ text: "ปิด", variant: "light", onClick: () => forgot.close() }),
});

const form = h(
  "form",
  { class: "admin-login__card", novalidate: true },
  h("div", { class: "admin-login__head" }, h("img", { src: "/images/logo.png", alt: "ตราโรงเรียนเจี้ยนหัว", width: 110, height: 110 }), h("h1", {}, text.title)),
  usernameField.el,
  passwordField.el,
  error,
  submit,
  h("button", { type: "button", class: "admin-login__forgot focus-ring", onClick: () => forgot.open() }, text.forgot),
);

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const usernameValue = username.focusEl.value.trim();
  const passwordValue = password.focusEl.value;
  usernameField.setError(usernameValue ? undefined : "กรุณากรอกชื่อเข้าใช้งาน");
  passwordField.setError(passwordValue ? undefined : "กรุณากรอกรหัสผ่าน");
  if (!usernameValue || !passwordValue) return;
  error.hidden = true;
  updateButton(submit, { loading: true, disabled: true });
  try {
    await adminLogin({ username: usernameValue, password: passwordValue });
    navigate(next, { replace: true });
  } catch (loginError) {
    error.textContent = loginError.message || text.invalid;
    error.hidden = false;
    username.setInvalid(true);
    password.setInvalid(true);
    password.focusEl.focus();
    updateButton(submit, { loading: false, disabled: false });
  }
});

document.body.append(form);
