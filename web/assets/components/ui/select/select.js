/**
 * Dropdown เลือกค่าเดียว (ARIA combobox + listbox) หน้าตาและการทำงานเหมือน Select ของระบบเดิม
 * คีย์บอร์ด: ↑/↓ เลื่อน · Enter/Space เลือก · Esc ปิด · Home/End · พิมพ์ตัวอักษรเพื่อกระโดด
 * searchable = มีช่องค้นหา (เชื้อชาติ สัญชาติ ศาสนา จังหวัด)
 */
import { attr, cx, h, icon, replace, uid } from "../../../js/lib/dom.js";

export function createSelect({
  id = uid("select"),
  options = [],
  value = "",
  placeholder = "++เลือก++",
  searchable = false,
  disabled = false,
  invalid = false,
  describedBy,
  ariaLabel,
  ariaLabelledby,
  ariaRequired,
  onChange = () => {},
  onBlur = () => {},
} = {}) {
  const listId = `${id}-listbox`;
  const optionId = (i) => `${id}-opt-${i}`;
  const state = { options, value, open: false, query: "", active: -1, disabled, invalid };

  const text = h("span", { class: "select__text" });
  const chevron = icon("chevron-down", { className: "select__chevron" });
  const trigger = h(
    "button",
    {
      id,
      type: "button",
      role: "combobox",
      "aria-haspopup": "listbox",
      "aria-expanded": "false",
      "aria-controls": listId,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledby,
      "aria-required": ariaRequired ? "true" : undefined,
      class: "control select__trigger focus-ring",
    },
    h("span", { class: "select__value" }, text),
    chevron,
  );
  const root = h("div", { class: "select" }, trigger);
  let panel = null;
  let search = null;
  let list = null;

  const filtered = () => {
    const q = state.query.trim().toLowerCase();
    return searchable && q ? state.options.filter((o) => o.label.toLowerCase().includes(q)) : state.options;
  };
  const firstEnabled = (items) => items.findIndex((o) => !o.disabled);

  function renderTrigger() {
    const selected = state.options.find((o) => o.value === state.value);
    text.textContent = selected ? selected.label : placeholder;
    text.classList.toggle("select__text--placeholder", !selected);
    trigger.disabled = state.disabled;
    attr(trigger, "aria-invalid", state.invalid || undefined);
    attr(trigger, "aria-expanded", state.open ? "true" : "false");
    root.classList.toggle("select--open", state.open);
    const items = filtered();
    attr(
      trigger,
      "aria-activedescendant",
      !searchable && state.open && state.active >= 0 && items[state.active] ? optionId(state.active) : undefined,
    );
  }

  function renderList() {
    if (!list) return;
    const items = filtered();
    if (items.length === 0) {
      replace(list, h("li", { role: "presentation", class: "select__empty" }, "ไม่พบข้อมูล"));
    } else {
      replace(
        list,
        items.map((option, i) => {
          const selected = option.value === state.value;
          return h(
            "li",
            {
              id: optionId(i),
              "data-index": i,
              role: "option",
              "aria-selected": selected ? "true" : "false",
              "aria-disabled": option.disabled ? "true" : undefined,
              class: cx("select__option", i === state.active && "select__option--active"),
              onPointerdown: (e) => e.preventDefault(),
              onPointerenter: () => !option.disabled && setActive(i),
              onClick: () => commit(option),
            },
            h("span", {}, option.label),
            selected && icon("check", { size: "sm" }),
          );
        }),
      );
    }
    if (search) {
      const items2 = filtered();
      attr(search, "aria-activedescendant", state.active >= 0 && items2[state.active] ? optionId(state.active) : undefined);
    }
    list.querySelector(`[data-index="${state.active}"]`)?.scrollIntoView({ block: "nearest" });
  }

  function setActive(i) {
    state.active = i;
    list?.querySelectorAll(".select__option").forEach((li, index) => {
      li.classList.toggle("select__option--active", index === i);
    });
    renderTrigger();
    if (search) {
      const items = filtered();
      attr(search, "aria-activedescendant", i >= 0 && items[i] ? optionId(i) : undefined);
    }
    list?.querySelector(`[data-index="${i}"]`)?.scrollIntoView({ block: "nearest" });
  }

  function openList() {
    if (state.disabled || state.open) return;
    const selectedIndex = state.options.findIndex((o) => o.value === state.value);
    state.query = "";
    state.active = selectedIndex >= 0 ? selectedIndex : firstEnabled(state.options);
    state.open = true;
    list = h("ul", { id: listId, role: "listbox", "aria-labelledby": id, class: "select__list" });
    search = null;
    const children = [];
    if (searchable) {
      search = h("input", {
        type: "text",
        role: "combobox",
        "aria-label": "ค้นหาตัวเลือก",
        "aria-autocomplete": "list",
        "aria-expanded": "true",
        "aria-controls": listId,
        placeholder: "ค้นหา",
        class: "control focus-ring",
        onInput: () => {
          state.query = search.value;
          state.active = firstEnabled(filtered());
          renderList();
        },
        onKeydown: (e) => {
          if (e.key === "Tab") {
            closeList(false);
            return;
          }
          if (handleListKeys(e)) e.preventDefault();
        },
      });
      children.push(h("div", { class: "select__search" }, h("div", { class: "control-wrap" }, icon("search", { size: "sm" }), search)));
    }
    children.push(list);
    panel = h("div", { class: "select__panel" }, children);
    root.insertBefore(panel, trigger.nextSibling);
    renderTrigger();
    renderList();
    placePanel();
    if (search) search.focus();
    document.addEventListener("pointerdown", onOutside);
  }

  /**
   * เปิดรายการลงล่างตามปกติ · ถ้าที่ด้านล่างไม่พอและด้านบนมีมากกว่า ให้เปิดขึ้นบน
   * แล้วจำกัดความสูงของรายการให้พอดีที่ว่าง (เลื่อนในรายการได้) · ที่ว่างนับจากจอ หรือขอบป๊อปอัปถ้าอยู่ใน <dialog>
   */
  function placePanel() {
    if (!panel || !list) return;
    const gap = 8;
    const box = trigger.getBoundingClientRect();
    const clip = root.closest("dialog")?.getBoundingClientRect();
    const top = Math.max(0, clip?.top ?? 0);
    const bottom = Math.min(window.innerHeight, clip?.bottom ?? window.innerHeight);
    const below = bottom - box.bottom - gap;
    const above = box.top - top - gap;
    const extra = panel.offsetHeight - list.offsetHeight; // ช่องค้นหา + ขอบ
    const wanted = list.scrollHeight + extra;
    const up = wanted > below && above > below;
    panel.classList.toggle("select__panel--up", up);
    // เพดานปกติมาจาก CSS (18rem) · ตั้งค่าเองเฉพาะเมื่อที่ว่างน้อยกว่านั้น · เหลือที่น้อยมากก็ยังให้เห็นอย่างน้อย ~2 ตัวเลือก
    list.style.maxHeight = "";
    const cssMax = parseFloat(getComputedStyle(list).maxHeight) || Infinity;
    const room = Math.max((up ? above : below) - extra, 96);
    if (room < cssMax) list.style.maxHeight = `${room}px`;
  }

  function closeList(focusTrigger = true) {
    if (!state.open) return;
    state.open = false;
    panel?.remove();
    panel = search = list = null;
    document.removeEventListener("pointerdown", onOutside);
    renderTrigger();
    if (focusTrigger) trigger.focus();
  }

  function onOutside(e) {
    if (!root.contains(e.target)) closeList(false);
  }

  function commit(option) {
    if (!option || option.disabled) return;
    onChange(option.value);
    closeList();
  }

  /** เลื่อนไปตัวถัดไปที่ไม่ disabled */
  function move(from, step) {
    const items = filtered();
    const n = items.length;
    if (n === 0) return -1;
    let i = from;
    for (let k = 0; k < n; k++) {
      i = (i + step + n) % n;
      if (!items[i].disabled) return i;
    }
    return from;
  }

  function handleListKeys(e) {
    const items = filtered();
    switch (e.key) {
      case "ArrowDown":
        setActive(move(state.active, 1));
        return true;
      case "ArrowUp":
        setActive(move(state.active, -1));
        return true;
      case "Home":
        setActive(firstEnabled(items));
        return true;
      case "End": {
        const last = [...items].reverse().findIndex((o) => !o.disabled);
        setActive(last < 0 ? -1 : items.length - 1 - last);
        return true;
      }
      case "Enter":
        commit(items[state.active]);
        return true;
      case "Escape":
        closeList();
        return true;
      default:
        return false;
    }
  }

  trigger.addEventListener("click", () => (state.open ? closeList() : openList()));
  trigger.addEventListener("keydown", (e) => {
    if (state.disabled) return;
    if (!state.open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        openList();
      }
      return;
    }
    if (searchable) return;
    if (e.key === " ") {
      e.preventDefault();
      commit(filtered()[state.active]);
      return;
    }
    if (e.key === "Tab") {
      closeList(false);
      return;
    }
    if (handleListKeys(e)) {
      e.preventDefault();
      return;
    }
    // พิมพ์ตัวอักษร: กระโดดไปตัวเลือกแรกที่ขึ้นต้นด้วยตัวนั้น
    if (e.key.length === 1) {
      const items = filtered();
      const ch = e.key.toLowerCase();
      const start = state.active + 1;
      const order = [...items.slice(start), ...items.slice(0, start)];
      const hit = order.find((o) => !o.disabled && o.label.toLowerCase().startsWith(ch));
      if (hit) setActive(items.indexOf(hit));
    }
  });
  root.addEventListener("focusout", (e) => {
    if (root.contains(e.relatedTarget)) return;
    closeList(false);
    onBlur();
  });

  attr(trigger, "aria-describedby", describedBy);
  renderTrigger();

  return {
    el: root,
    focusEl: trigger,
    setValue(v) {
      if (state.value === v) return;
      state.value = v ?? "";
      renderTrigger();
      if (state.open) renderList();
    },
    setOptions(next) {
      if (state.options === next) return;
      state.options = next;
      renderTrigger();
      if (state.open) renderList();
    },
    setDisabled(v) {
      if (state.disabled === v) return;
      state.disabled = v;
      if (v) closeList(false);
      renderTrigger();
    },
    setInvalid(v) {
      if (state.invalid === v) return;
      state.invalid = v;
      renderTrigger();
    },
    setDescribedBy(ids) {
      attr(trigger, "aria-describedby", ids);
    },
  };
}
