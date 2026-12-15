/**
 * เลือกวันที่ด้วย 3 dropdown: วัน / เดือน / ปี พ.ศ. · เก็บค่าเป็น ค.ศ. (ISO "YYYY-MM-DD") แสดงปีเป็น พ.ศ.
 * onChange ได้ ISO เมื่อเลือกครบ 3 ช่อง · "" ถ้ายังไม่ครบ
 */
import { content } from "../../../js/content.js";
import { daysInMonth, isoToParts, partsToISO, THAI_MONTHS, toBE, toCE } from "../../../js/lib/date.js";
import { h, uid } from "../../../js/lib/dom.js";
import { createSelect } from "../select/select.js";

const DEFAULT_MAX_YEAR = toCE(content.admission.academicYearBE);
const MONTH_OPTIONS = THAI_MONTHS.map((label, i) => ({ value: String(i + 1), label }));

export function createDatePicker({
  id = uid("date"),
  value = "",
  maxYear = DEFAULT_MAX_YEAR,
  minYear,
  ariaLabelledby,
  ariaRequired,
  describedBy,
  onChange = () => {},
  onBlur = () => {},
} = {}) {
  const min = minYear ?? maxYear - 100;
  const yearOptions = [];
  for (let y = maxYear; y >= min; y--) yearOptions.push({ value: String(y), label: String(toBE(y)) });

  let parts = { ...(isoToParts(value) ?? {}) };
  let lastExternal = value;

  const dayOptions = () => {
    const maxDay = parts.m ? daysInMonth(parts.m, parts.y ?? 2000) : 31;
    return Array.from({ length: maxDay }, (_, i) => ({ value: String(i + 1), label: String(i + 1) }));
  };

  const update = (patch) => {
    const next = { ...parts, ...patch };
    // วันเกินจำนวนวันของเดือนใหม่ = ล้างวัน ให้เลือกใหม่
    if (next.d && next.m && next.d > daysInMonth(next.m, next.y ?? 2000)) next.d = undefined;
    parts = next;
    render();
    const iso = next.d && next.m && next.y ? partsToISO(next) : "";
    lastExternal = iso;
    onChange(iso);
  };

  const common = { ariaRequired, describedBy };
  const day = createSelect({ ...common, id, ariaLabel: "วัน", placeholder: "วัน", onChange: (v) => update({ d: Number(v) }) });
  const month = createSelect({
    ...common,
    id: `${id}-month`,
    ariaLabel: "เดือน",
    placeholder: "เดือน",
    options: MONTH_OPTIONS,
    onChange: (v) => update({ m: Number(v) }),
  });
  const year = createSelect({
    ...common,
    id: `${id}-year`,
    ariaLabel: "ปี พ.ศ.",
    placeholder: "ปี พ.ศ.",
    options: yearOptions,
    onChange: (v) => update({ y: Number(v) }),
  });

  let dayOpts = null;
  function render() {
    const nextDays = dayOptions();
    if (!dayOpts || dayOpts.length !== nextDays.length) {
      dayOpts = nextDays;
      day.setOptions(dayOpts);
    }
    day.setValue(parts.d ? String(parts.d) : "");
    month.setValue(parts.m ? String(parts.m) : "");
    year.setValue(parts.y ? String(parts.y) : "");
  }
  render();

  const el = h(
    "div",
    { role: "group", "aria-labelledby": ariaLabelledby, class: "date-picker" },
    h("div", { class: "date-picker__grid" }, h("div", {}, day.el), h("div", {}, month.el), h("div", {}, year.el)),
  );
  el.addEventListener("focusout", (e) => {
    if (!el.contains(e.relatedTarget)) onBlur();
  });

  return {
    el,
    focusEl: day.focusEl,
    /** รับค่าใหม่จากภายนอก (เช่น เริ่มใหม่) · ค่าว่างระหว่างที่ผู้ใช้ยังเลือกไม่ครบ = ไม่ล้างค่าที่เลือกอยู่ */
    setValue(v) {
      if (v === lastExternal) return;
      lastExternal = v;
      const external = isoToParts(v) ?? {};
      const complete = Boolean(parts.d && parts.m && parts.y);
      if (!v && !complete) return;
      parts = { ...external };
      render();
    },
    setInvalid(v) {
      day.setInvalid(v);
      month.setInvalid(v);
      year.setInvalid(v);
    },
    setDescribedBy(ids) {
      day.setDescribedBy(ids);
      month.setDescribedBy(ids);
      year.setDescribedBy(ids);
    },
  };
}
