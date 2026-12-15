/**
 * ช่องลงลายมือชื่อ: วาดด้วยเมาส์ นิ้ว หรือปากกา (pointer events) ปรับความคมตาม devicePixelRatio
 * value = { mode: "draw", dataUrl } (PNG) · null = ยังไม่ได้ลงชื่อ · มีปุ่ม "ล้าง"
 */
import { button, updateButton } from "../../ui/button/button.js";
import { attr, h, uid } from "../../../js/lib/dom.js";

/** ความหนาเส้นลายเซ็น (px ก่อนคูณ devicePixelRatio) */
const STROKE_WIDTH = 2.5;

export function createSignature({ id = uid("signature"), ariaLabelledby, ariaRequired, describedBy, onChange = () => {}, onBlur = () => {} } = {}) {
  const state = { value: null, drawing: false, invalid: false, describedBy };
  const canvas = h("canvas", {
    id,
    tabIndex: 0,
    "aria-label": "ช่องลงลายมือชื่อ ใช้เมาส์ นิ้ว หรือปากกาวาด",
    "aria-labelledby": ariaLabelledby ? `${ariaLabelledby} ${id}` : undefined,
    "aria-required": ariaRequired ? "true" : undefined,
    class: "signature__canvas focus-ring",
  });
  const placeholder = h("span", { class: "signature__placeholder" }, h("span", {}, "เซ็นชื่อในกรอบนี้"));
  const clearButton = button({ text: "ล้าง", variant: "ghost", iconLeft: "x", disabled: true, onClick: clear });
  const errorSlot = h("span");
  const root = h(
    "div",
    { class: "signature" },
    h("div", { class: "signature__box" }, canvas, placeholder, h("span", { "aria-hidden": "true", class: "signature__baseline" })),
    h("div", { class: "signature__foot" }, errorSlot, clearButton),
  );
  const ctx = canvas.getContext("2d");

  function setup() {
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = STROKE_WIDTH;
    // สีเส้นมาจาก token ผ่าน CSS color ของ canvas
    ctx.strokeStyle = getComputedStyle(canvas).color;
    if (state.value?.dataUrl) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0, rect.width, rect.height);
      img.src = state.value.dataUrl;
    }
  }
  new ResizeObserver(setup).observe(canvas);

  const point = (e) => {
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  canvas.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    state.drawing = true;
    render();
    const { x, y } = point(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    // แตะครั้งเดียวก็เป็นจุด
    ctx.lineTo(x + 0.01, y);
    ctx.stroke();
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!state.drawing) return;
    const rect = canvas.getBoundingClientRect();
    for (const ev of e.getCoalescedEvents?.() ?? [e]) ctx.lineTo(ev.clientX - rect.left, ev.clientY - rect.top);
    ctx.stroke();
  });
  const end = () => {
    if (!state.drawing) return;
    state.drawing = false;
    onChange({ mode: "draw", dataUrl: canvas.toDataURL("image/png") });
  };
  canvas.addEventListener("pointerup", end);
  canvas.addEventListener("pointercancel", end);
  canvas.addEventListener("blur", () => onBlur());

  function clear() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    onChange(null);
    canvas.focus();
  }

  function render() {
    placeholder.hidden = Boolean(state.value) || state.drawing;
    updateButton(clearButton, { disabled: !state.value });
    root.classList.toggle("signature--invalid", state.invalid);
    attr(canvas, "aria-invalid", state.invalid || undefined);
    attr(canvas, "aria-describedby", state.describedBy);
  }
  render();

  return {
    el: root,
    focusEl: canvas,
    setValue(value) {
      if (state.value === value) return;
      state.value = value;
      if (!value) ctx.clearRect(0, 0, canvas.width, canvas.height);
      render();
    },
    setInvalid(v) {
      state.invalid = v;
      render();
    },
    setDescribedBy(ids) {
      state.describedBy = ids;
      render();
    },
  };
}
