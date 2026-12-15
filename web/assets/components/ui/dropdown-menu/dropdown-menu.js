import { attr, cx, h, icon, uid } from "../../../js/lib/dom.js";

/**
 * เมนูที่เปิดชิดใต้ trigger: ลูกศรเลื่อน, Esc ปิดและคืน focus
 * วางตำแหน่งเทียบกับหน้าจอ (position: fixed) จึงไม่ถูกตัดเมื่ออยู่ในกล่องที่เลื่อนได้ เช่น แถบขั้นของตัวแก้ฟอร์ม
 * ที่ด้านล่างไม่พอ = เปิดขึ้นด้านบน · เลื่อนหน้าหรือย่อขยายจอ = ตามตำแหน่ง trigger
 */
export function dropdownMenu({ trigger, label, items = [], align = "end", onSelect = () => {} } = {}) {
  const menuId = uid("menu");
  const menu = h("div", { id: menuId, role: "menu", "aria-label": label, hidden: true, class: cx("dropdown-menu", `dropdown-menu--${align}`) });
  const itemEls = [];
  items.forEach((item) => {
    if (item.type === "divider") {
      menu.append(h("div", { role: "separator", class: "dropdown-menu__divider" }));
      return;
    }
    const el = h(
      "button",
      {
        type: "button",
        role: "menuitem",
        tabIndex: -1,
        "aria-disabled": item.disabled ? "true" : undefined,
        class: cx("dropdown-menu__item", item.tone === "danger" && "dropdown-menu__item--danger", item.disabled && "dropdown-menu__item--disabled"),
      },
      item.icon && icon(item.icon, { size: "sm" }),
      h("span", { class: "dropdown-menu__copy" }, h("span", {}, item.label), item.description && h("span", { class: "dropdown-menu__description" }, item.description)),
    );
    el.addEventListener("click", () => {
      if (item.disabled) return;
      close(false);
      item.onSelect?.();
      onSelect(item.value);
    });
    itemEls.push(el);
    menu.append(el);
  });
  const root = h("div", { class: "dropdown" }, trigger, menu);
  attr(trigger, "aria-haspopup", "menu");
  attr(trigger, "aria-controls", menuId);
  attr(trigger, "aria-expanded", "false");

  const enabledOrDisabledItems = () => itemEls;
  const focusAt = (index) => enabledOrDisabledItems()[index]?.focus({ preventScroll: true });
  const currentIndex = () => enabledOrDisabledItems().indexOf(document.activeElement);
  const GAP = 4;
  const EDGE = 8;
  const place = () => {
    if (menu.hidden) return;
    const rect = trigger.getBoundingClientRect();
    // ซ่อน trigger ไปแล้ว (เช่น เลื่อนออกนอกกล่อง) = ปิดเมนู
    if (!rect.width && !rect.height) return close(false);
    const width = menu.offsetWidth;
    const height = menu.offsetHeight;
    const preferLeft = align === "start" ? rect.left : rect.right - width;
    const left = Math.min(Math.max(EDGE, preferLeft), window.innerWidth - width - EDGE);
    const below = rect.bottom + GAP;
    const above = rect.top - GAP - height;
    const top = below + height > window.innerHeight - EDGE && above >= EDGE ? above : below;
    Object.assign(menu.style, { position: "fixed", top: `${top}px`, left: `${left}px`, right: "auto" });
  };
  const open = () => {
    if (!menu.hidden) return;
    menu.hidden = false;
    place();
    attr(trigger, "aria-expanded", "true");
    document.addEventListener("pointerdown", onOutside);
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    focusAt(0);
  };
  const close = (restoreFocus = true) => {
    if (menu.hidden) return;
    menu.hidden = true;
    attr(trigger, "aria-expanded", "false");
    document.removeEventListener("pointerdown", onOutside);
    window.removeEventListener("scroll", place, true);
    window.removeEventListener("resize", place);
    if (restoreFocus) trigger.focus();
  };
  function onOutside(event) {
    if (!root.contains(event.target)) close(false);
  }
  trigger.addEventListener("click", () => (menu.hidden ? open() : close()));
  trigger.addEventListener("keydown", (event) => {
    if (["ArrowDown", "Enter", " "].includes(event.key)) {
      event.preventDefault();
      open();
    }
  });
  menu.addEventListener("keydown", (event) => {
    const count = enabledOrDisabledItems().length;
    if (!count) return;
    let next = currentIndex();
    if (event.key === "ArrowDown") next = (next + 1 + count) % count;
    else if (event.key === "ArrowUp") next = (next - 1 + count) % count;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = count - 1;
    else if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    } else if (event.key === "Tab") {
      close(false);
      return;
    } else return;
    event.preventDefault();
    focusAt(next);
  });
  return { el: root, trigger, menu, open, close };
}
