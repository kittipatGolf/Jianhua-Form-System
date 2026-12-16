/**
 * เตรียมโครงหน้าที่เขียนไว้ใน HTML: เติมข้อความจาก content.js ทับ (data-content) · ตัดคำหัวเรื่องเฉพาะช่องว่าง
 * และแสดง toast ที่หน้าก่อนฝากไว้
 */
import { content } from "../../../js/content.js";
import { getPath } from "../../../js/lib/object.js";
import { keepWords } from "../../../js/lib/dom.js";
import { toast } from "../../ui/toast/toast.js";

export function initLayout() {
  for (const el of document.querySelectorAll("[data-content]")) {
    const value = getPath(content, el.dataset.content);
    if (typeof value === "string" && el.textContent !== value) el.textContent = value;
  }
  for (const el of document.querySelectorAll("[data-content-src]")) {
    const value = getPath(content, el.dataset.contentSrc);
    if (typeof value === "string" && el.getAttribute("src") !== value) el.setAttribute("src", value);
  }
  for (const el of document.querySelectorAll("[data-keep-words]")) el.replaceChildren(keepWords(el.textContent));
  toast.showFlash();
}

/**
 * เปลี่ยนหัวเรื่องหน้า (h1) ข้อความแถบบน และ <title> หลังโหลดข้อมูล
 * ใช้เมื่อหัวเรื่องไม่ได้มาจาก content.js ตรงๆ เช่น หน้าดูตัวอย่างฟอร์มที่ปีการศึกษามาจากรอบที่ผูกกับฟอร์ม
 */
export function setPageHeading({ title, tagline }) {
  const heading = document.querySelector("h1");
  if (title && heading) heading.replaceChildren(heading.hasAttribute("data-keep-words") ? keepWords(title) : title);
  if (title) document.title = title;
  const bar = document.querySelector('[data-content="site.headerTagline"]');
  if (tagline && bar) bar.textContent = tagline;
}
