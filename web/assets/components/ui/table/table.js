import { cx, h } from "../../../js/lib/dom.js";

/** ตาราง semantic ที่รองรับ cell renderer และเลื่อนแนวนอนเมื่อพื้นที่ไม่พอ */
export function table({ columns = [], rows = [], caption, emptyText = "ไม่มีข้อมูล", className } = {}) {
  const head = h("thead", {}, h("tr", {}, columns.map((column) => h("th", { scope: "col", class: column.className }, column.label))));
  const body = h("tbody");
  if (!rows.length) {
    body.append(h("tr", {}, h("td", { colspan: columns.length, class: "data-table__empty" }, emptyText)));
  } else {
    rows.forEach((row) => {
      body.append(h("tr", {}, columns.map((column) => h("td", { class: column.className }, column.render ? column.render(row) : row[column.key]))));
    });
  }
  const element = h("table", { class: cx("data-table", className) }, caption && h("caption", { class: "sr-only" }, caption), head, body);
  return { el: h("div", { class: "data-table-wrap", tabIndex: 0 }, element), table: element };
}
