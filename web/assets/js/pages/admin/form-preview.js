/** N80 ดูตัวอย่างฟอร์ม: แสดงฟอร์มฝั่งผู้ปกครองใน iframe · สลับจอคอม / มือถือ (กว้าง 390) */
import { errorMessage, getAdminForm } from "../../api/index.js";
import { adminContent } from "../../admin/content.js";
import { mountProtectedAdminLayout, setAdminHeader } from "../../admin/guard.js";
import { loadingState } from "../../admin/page-states.js";
import { ADMIN_ROUTES } from "../../admin/routes.js";
import { h } from "../../lib/dom.js";
import { alert } from "../../../components/ui/alert/alert.js";
import { button } from "../../../components/ui/button/button.js";

const copy = adminContent.formPreview;
const params = new URLSearchParams(location.search);
const id = params.get("id") || "";
const step = params.get("step") || "0";

const breadcrumb = [{ label: adminContent.menu.forms, href: ADMIN_ROUTES.forms }];
// โครงหน้าวาดทันที · โหลดข้อมูลฟอร์มเพื่อเติมชื่อบนหัวหน้า ส่วนตัวอย่างโหลดใน iframe เอง
const main = await mountProtectedAdminLayout({
  active: "forms",
  title: copy.title,
  description: copy.description,
  breadcrumb: [...breadcrumb, { label: copy.title }],
  actions: [button({ text: copy.backToEditor, variant: "light", iconLeft: "arrow-left", href: ADMIN_ROUTES.formEdit(id) })],
});
if (main) main.replaceChildren(loadingState(6));
const form = main ? await getAdminForm(id).catch((error) => ({ error })) : { error: true };
if (!main) {
  // ไปหน้า login แล้ว
} else if (form.error) {
  setAdminHeader(main, { title: copy.notFound, breadcrumb: [...breadcrumb, { label: copy.notFound }], actions: null, description: null });
  main.replaceChildren(alert({ type: "danger", title: copy.notFound, text: errorMessage(form.error), action: button({ text: copy.backToForms, href: ADMIN_ROUTES.forms }) }));
} else {
  document.title = `${copy.title} · ${form.name} · ${adminContent.brand}`;
  setAdminHeader(main, {
    title: `${copy.title} · ${form.name}`,
    breadcrumb: [...breadcrumb, { label: form.name, href: ADMIN_ROUTES.formEdit(form.id) }, { label: copy.title }],
  });
  main.replaceChildren();
  const frame = h("iframe", {
    class: "admin-preview__frame",
    title: copy.frameTitle,
    src: `/apply/form.html?preview=${encodeURIComponent(form.id)}&step=${encodeURIComponent(step)}`,
  });
  const stage = h("div", { class: "admin-preview__stage" }, frame);
  const setDevice = (device) => { stage.dataset.device = device; };
  setDevice("desktop");
  const switcher = h(
    "div",
    { class: "admin-preview__devices", role: "group", "aria-label": copy.device },
    ["desktop", "mobile"].map((device) => {
      const btn = button({
        text: copy[device], size: "sm", variant: device === "desktop" ? "primary" : "light", iconLeft: device === "desktop" ? "monitor" : "smartphone",
        attrs: { "aria-pressed": String(device === "desktop") },
        onClick: () => {
          setDevice(device);
          switcher.querySelectorAll("button").forEach((item) => {
            const active = item === btn;
            item.setAttribute("aria-pressed", String(active));
            item.classList.toggle("btn--primary", active);
            item.classList.toggle("btn--light", !active);
          });
        },
      });
      return btn;
    }),
  );
  main?.append(
    h("div", { class: "admin-preview" },
      h("div", { class: "admin-preview__toolbar" }, alert({ type: "info", text: form.status === "draft" ? copy.draftNotice : copy.publishedNotice }), switcher),
      stage),
  );
}
