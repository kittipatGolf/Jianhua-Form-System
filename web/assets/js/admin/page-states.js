/**
 * สถานะของ "ข้อมูล" ในหน้า CMS · โครงหน้า (เมนู หัวหน้า ตัวกรอง หัวตาราง) วาดทันทีเสมอ
 * - loadInto(slot, load, { skeleton }): ใส่ skeleton ใน slot → รอข้อมูล → แทนด้วยผล · ผิดพลาด = error + ปุ่มลองใหม่ใน slot เดียวกัน
 * - tableSkeleton(columns): ตารางที่หัวตารางเป็นของจริง แถวข้อมูลเป็น skeleton
 */
import { errorMessage } from "../api/index.js";
import { h } from "../lib/dom.js";
import { alert } from "../../components/ui/alert/alert.js";
import { button } from "../../components/ui/button/button.js";
import { card } from "../../components/ui/card/card.js";
import { skeleton } from "../../components/ui/skeleton/skeleton.js";
import { adminContent } from "./content.js";

const busy = (children, className = "admin-state__loading") => h("div", { class: className, role: "status", "aria-live": "polite" }, children, h("span", { class: "sr-only" }, "กำลังโหลดข้อมูล"));

/** แถบ skeleton แทนข้อความหลายบรรทัด */
export const linesSkeleton = (count = 3) => busy(Array.from({ length: count }, (_, index) => skeleton(index === count - 1 ? "admin-state__bar admin-state__bar--short" : "admin-state__bar")));

/** skeleton ในการ์ด (ใช้แทนเนื้อหาการ์ดทั้งใบ) */
export const loadingState = (count = 3) => card({ className: "admin-state", children: linesSkeleton(count) });

/** ตารางระหว่างโหลด: หัวตารางจริง + แถว skeleton */
export function tableSkeleton(columns, rows = 5) {
  return h(
    "div",
    { class: "data-table-wrap" },
    h(
      "table",
      { class: "data-table", "aria-busy": "true" },
      h("thead", {}, h("tr", {}, columns.map((label) => h("th", { scope: "col" }, label)))),
      h("tbody", {}, Array.from({ length: rows }, () => h("tr", {}, columns.map(() => h("td", {}, skeleton("admin-state__bar")))))),
    ),
    h("span", { class: "sr-only", role: "status" }, "กำลังโหลดข้อมูล"),
  );
}

export const errorState = (error, onRetry) => alert({
  type: "danger",
  title: adminContent.states.loadError,
  text: errorMessage(error),
  action: onRetry && button({ text: adminContent.states.retry, variant: "light", size: "sm", onClick: onRetry }),
});

export const messageState = ({ title, text, action }) => card({
  className: "admin-state admin-state--message",
  children: [h("strong", { class: "t-h3" }, title), text && h("p", { class: "c-muted" }, text), action],
});

/**
 * โหลดข้อมูลเข้า slot: skeleton ระหว่างรอ · คำขอเก่าที่ตอบช้ากว่าคำขอใหม่ถูกทิ้ง
 * load() คืน node / รายการ node ที่จะใส่ใน slot
 */
export function loadInto(slot, load, { skeleton: placeholder = () => linesSkeleton() } = {}) {
  const token = (slot._loadToken || 0) + 1;
  slot._loadToken = token;
  slot.setAttribute("aria-busy", "true");
  slot.replaceChildren(placeholder());
  return Promise.resolve()
    .then(load)
    .then((result) => {
      if (slot._loadToken !== token) return;
      slot.replaceChildren(...[result].flat().filter(Boolean));
    }, (error) => {
      if (slot._loadToken !== token) return;
      slot.replaceChildren(errorState(error, () => loadInto(slot, load, { skeleton: placeholder })));
    })
    .finally(() => { if (slot._loadToken === token) slot.removeAttribute("aria-busy"); });
}
