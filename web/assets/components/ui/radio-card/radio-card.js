import { attr, cx, h, uid } from "../../../js/lib/dom.js";

/** กลุ่มตัวเลือกแบบการ์ด รองรับเนื้อหาที่แสดงเฉพาะใบที่เลือก */
export function createRadioCardGroup({ id = uid("radio-card"), name = id, value = "", options = [], ariaLabel, onChange = () => {} } = {}) {
  const root = h("div", { id, role: "radiogroup", "aria-label": ariaLabel, class: "radio-cards" });
  const inputs = [];
  const renderState = () => {
    inputs.forEach(({ input, card, content }) => {
      const selected = input.checked;
      card.classList.toggle("radio-card--selected", selected);
      if (content) content.hidden = !selected;
    });
  };
  options.forEach((option, index) => {
    const inputId = `${id}-${index}`;
    const input = h("input", { id: inputId, type: "radio", name, value: option.value, disabled: option.disabled, class: "radio-card__input focus-ring" });
    input.checked = option.value === value;
    const content = option.content ? h("div", { class: "radio-card__content" }, option.content) : null;
    const card = h(
      "label",
      { for: inputId, class: cx("radio-card", option.disabled && "radio-card--disabled") },
      h("span", { class: "radio-card__mark" }, input, h("span", { class: "radio-card__dot", "aria-hidden": "true" })),
      h("span", { class: "radio-card__copy" }, h("span", { class: "radio-card__title" }, option.title), option.description && h("span", { class: "radio-card__description" }, option.description), content),
    );
    input.addEventListener("change", () => {
      if (!input.checked) return;
      renderState();
      onChange(option.value);
    });
    inputs.push({ input, card, content });
    root.append(card);
  });
  renderState();
  return {
    el: root,
    get focusEl() {
      return inputs.find(({ input }) => input.checked)?.input ?? inputs[0]?.input;
    },
    setValue(next) {
      inputs.forEach(({ input }) => { input.checked = input.value === next; });
      renderState();
    },
    setInvalid(invalid) {
      attr(root, "aria-invalid", invalid || undefined);
    },
  };
}
