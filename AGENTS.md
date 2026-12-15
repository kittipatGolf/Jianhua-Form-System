## โครงของ repo

- เว็บทั้งหมดอยู่ใน `web/` เป็น HTML + CSS + JavaScript (ES module) ธรรมดา ไม่มี framework ไม่มี build step (Next.js ใน `src/` ถูกลบแล้ว ดูประวัติได้ใน git)
- เปิดผ่าน web server ที่ตั้ง `web` เป็น root: `npm run dev` แล้วเปิด http://localhost:8000/ · รายละเอียดหน้าและโครงโฟลเดอร์อยู่ใน `web/README.md`
- `npm test` = ทดสอบฟังก์ชันล้วนใน `web/tests/` (node:test) · `npm run lint` = eslint ของ `web/`

## UI (ชุด component กลาง)

- ทุกหน้าใช้ component จาก `web/assets/components/ui`, `components/form`, `components/layouts` (1 component = 1 โฟลเดอร์ มี `.js` คู่ `.css`) ถ้ายังไม่มีตัวที่ต้องการ ให้เพิ่มเข้าโฟลเดอร์เหล่านี้ก่อน ห้ามสร้าง UI แยกในหน้า และเพิ่มตัวอย่างที่ `web/dev/ui.html`
- ห้าม hard-code สี ขนาดตัวอักษร มุมโค้ง หรือเงา ให้ใช้ token จาก `web/assets/css/tokens.css` (ธีม CMS override ใน `tokens-cms.css` ภายใต้ `data-theme="cms"`)
- ข้อความฝั่งผู้ปกครองอยู่ใน `web/assets/js/content.js` · ข้อความ error ใน `messages.js` · ข้อความ CMS ใน `js/admin/content.js`

## ชั้นของโค้ด

- หน้าเว็บเรียกข้อมูลผ่าน `web/assets/js/api/index.js` เท่านั้น ซึ่งสลับ mock (localStorage) / http (PHP `/api/*`) ด้วย `USE_MOCK` ใน `config.js` · ห้าม import `api/mock*.js`, `api/http.js`, `api/admin-*.js` โดยตรง (eslint ตรวจให้)
- `components/` = UI ล้วน ห้ามเรียก api · `js/lib/` = ฟังก์ชันล้วน · `js/apply/`, `js/admin/` = logic ของแต่ละฝั่ง · `js/pages/` = ตัวคุมแต่ละหน้า
