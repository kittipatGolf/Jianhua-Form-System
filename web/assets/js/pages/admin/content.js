/** เนื้อหาหน้าแรก: หัวเรื่อง คำอธิบาย และประกาศบนหน้าแรกของระบบรับสมัคร */
import { getAdminHomeContent, updateAdminHomeContent } from "../../api/index.js";
import { adminContent } from "../../admin/content.js";
import { mountProtectedAdminLayout } from "../../admin/guard.js";
import { errorState, loadingState } from "../../admin/page-states.js";
import { ADMIN_ROUTES } from "../../admin/routes.js";
import { h, replace } from "../../lib/dom.js";
import { button, updateButton } from "../../../components/ui/button/button.js";
import { card } from "../../../components/ui/card/card.js";
import { createInput } from "../../../components/ui/input/input.js";
import { createTextarea } from "../../../components/ui/textarea/textarea.js";
import { toast } from "../../../components/ui/toast/toast.js";
import { field } from "../../../components/form/field/field.js";

const copy = adminContent.homeContent;
document.title = `${copy.title} · ${adminContent.brand}`;
const saveButton = button({ text: adminContent.actions.save, variant: "success", disabled: true, onClick: save });
const main = await mountProtectedAdminLayout({
  active: "content",
  title: copy.title,
  description: copy.description,
  breadcrumb: [{ label: "หน้าแรก", href: ADMIN_ROUTES.dashboard }, { label: adminContent.menu.settings }, { label: copy.title }],
  actions: [button({ text: copy.previewLink, variant: "light", iconLeft: "eye", href: "/", attrs: { target: "_blank", rel: "noopener" } }), saveButton],
});

let value = null;
let dirty = false;
let titleField;
const markDirty = () => { dirty = true; };
window.addEventListener("beforeunload", (event) => { if (dirty) event.preventDefault(); });

if (main) await load();

async function load() {
  replace(main, loadingState());
  try {
    value = await getAdminHomeContent();
    value.announcements ||= [];
    saveButton.disabled = false;
  } catch (error) {
    replace(main, errorState(error, load));
    return;
  }
  render();
}

function render() {
  titleField = field({ label: copy.heroTitle, required: true, control: (a) => createInput({ ...a, value: value.title || "", onInput: (next) => { value.title = next; titleField.setError(""); markDirty(); } }) });
  const intro = field({ label: copy.heroIntro, control: (a) => createTextarea({ ...a, value: value.intro || "", rows: 3, onInput: (next) => { value.intro = next; markDirty(); } }) });
  const list = h("div", { class: "admin-announcements" });
  const drawList = () => {
    list.replaceChildren(...(value.announcements.length ? value.announcements.map((item, index) => h(
      "div",
      { class: "admin-announcement" },
      h("div", { class: "admin-settings-row" },
        field({ label: copy.announcementTitle, control: (a) => createInput({ ...a, value: item.title || "", onInput: (next) => { item.title = next; markDirty(); } }) }).el,
        field({ label: copy.announcementDate, control: (a) => createInput({ ...a, type: "date", value: item.date || "", onInput: (next) => { item.date = next; markDirty(); } }) }).el),
      field({ label: copy.announcementBody, control: (a) => createTextarea({ ...a, value: item.body || "", rows: 2, onInput: (next) => { item.body = next; markDirty(); } }) }).el,
      h("div", { class: "admin-announcement__actions" }, button({ text: copy.removeAnnouncement, variant: "ghost", size: "sm", iconLeft: "trash", onClick: () => { value.announcements.splice(index, 1); markDirty(); drawList(); } })),
    )) : [h("p", { class: "c-muted" }, copy.noAnnouncements)]));
  };
  drawList();
  replace(
    main,
    h("div", { class: "admin-stack" },
      card({ title: copy.heroCard, children: h("div", { class: "admin-modal-form" }, titleField.el, intro.el) }),
      card({
        title: copy.announcements,
        actions: button({ text: copy.addAnnouncement, variant: "outline-primary", size: "sm", iconLeft: "plus", onClick: () => { value.announcements.push({ id: `a-${Date.now()}`, title: "", body: "", date: new Date().toISOString().slice(0, 10) }); markDirty(); drawList(); } }),
        children: list,
      })),
  );
}

async function save() {
  if (!value) return;
  if (!value.title?.trim()) { titleField.setError(copy.required); return; }
  updateButton(saveButton, { loading: true });
  try {
    value = await updateAdminHomeContent(value);
    dirty = false;
    toast.show({ type: "success", message: copy.saved });
  } catch (error) {
    toast.show({ type: "error", message: error.message });
  } finally {
    updateButton(saveButton, { loading: false });
  }
}
