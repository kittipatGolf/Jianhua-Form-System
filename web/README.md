# เว็บฝั่งผู้ปกครอง (HTML + CSS + JavaScript ธรรมดา)

ย้ายจาก Next.js ใน `src/` มาเป็นไฟล์ธรรมดา ไม่ต้อง build ไม่ต้องใช้ npm
หน้าตาและการทำงานเหมือนเดิมทุกหน้า (S01–S13 และหน้าพิมพ์) · ฝั่ง CMS (admin) ยังอยู่ใน `src/` เหมือนเดิม

## วิธีเปิด

ต้องเปิดผ่าน web server ที่ตั้ง **โฟลเดอร์ `web` เป็น root** (ทุกไฟล์อ้าง path แบบ `/assets/...`)
เปิดไฟล์ตรง ๆ (`file://`) ไม่ได้ เพราะ ES module ใช้ไม่ได้บน `file://`

เลือกวิธีใดวิธีหนึ่ง:

```powershell
php -S localhost:8000 -t web
```

```powershell
npx --yes http-server web -p 8000 -c-1
```

- Laravel Herd: `herd link` ที่โฟลเดอร์ `web`
- VS Code Live Server: ตั้ง `"liveServer.settings.root": "/web"`

แล้วเปิด http://localhost:8000/

## หน้า

| URL | หน้า |
| --- | --- |
| `/` | S01 หน้าแรก |
| `/apply/` | S02 เตรียมเอกสาร |
| `/apply/form.html?step=general` · `student` · `family` · `other` | S03 · S04 · S05 · S09 ขั้นฟอร์ม |
| `/apply/review.html` | S10 ตรวจสอบก่อนบันทึก |
| `/apply/payment.html` | S11 ชำระค่าสมัคร (QR โรงเรียน + แนบหลักฐาน · popup ชำระภายหลัง) |
| `/apply/agreement.html` | S12 มอบตัว |
| `/apply/done.html` | S13 ส่งใบสมัครแล้ว (ชำระแล้ว) · S13b (ยังไม่ชำระ) |
| `/apply/print.html` | พิมพ์ใบสมัคร / บันทึกเป็น PDF |
| `/status/` | S20–S21 ตรวจสอบสถานะ (ยังไม่ได้ทำ รอรอบ 2 · ตอนนี้ลิงก์จะขึ้น 404) |

ลำดับตาม Figma flow v2: review → payment → done (ชำระแล้ว หรือกด "ชำระภายหลัง")
ขั้นมอบตัว (agreement) ยังอยู่ แต่จะย้ายไปหลังสถานะ "ผ่าน รอมอบตัว" ในรอบ 3

## โครงสร้าง

```
web/
├─ index.html, apply/*.html   ส่วนหัว/ส่วนท้าย/หัวเรื่องเขียนใน HTML · เนื้อหาสร้างจาก JS ของหน้า
├─ images/  mock/  favicon.ico
└─ assets/
   ├─ fonts/   Kanit (ไฟล์เดียวกับที่ next/font ใช้)
   ├─ css/
   │  ├─ tokens.css      token สี ตัวอักษร มุมโค้ง เงา (คัดลอกจาก src/styles/tokens.css) ← แก้ธีมที่นี่
   │  ├─ fonts.css, base.css   ฟอนต์ · reset · class ตัวอักษร (.t-h2, .t-body …) · ตัวช่วย
   │  └─ pages.css       ระยะห่างเฉพาะหน้า + ส่วนของหน้าแรก (hero ปุ่ม กล่องรายละเอียด)
   ├─ components/     1 component = 1 โฟลเดอร์ มี <ชื่อ>.js (สร้าง DOM) คู่กับ <ชื่อ>.css (หน้าตา)
   │  ├─ components.css   รวม @import CSS ของทุก component (หน้า HTML ลิงก์ไฟล์นี้ไฟล์เดียว)
   │  ├─ ui/         ชิ้นพื้นฐาน ไม่เรียก api (เทียบ src/components/ui)
   │  │              button input select date-picker radio checkbox alert badge panel skeleton
   │  │              modal confirm-modal toast stepper copy-button result-state numbered-steps
   │  ├─ form/       ชิ้นของฟอร์ม (เทียบ src/components/form)
   │  │              field field-groups form-sheet section-card footer-action-bar doc-checklist-item
   │  │              file-upload photo-upload signature-field bank-account-card review-section
   │  │              step-head qr-payment-card
   │  └─ layouts/    public-layout = ส่วนหัว ส่วนท้าย หัวเรื่อง (เทียบ src/components/layouts)
   └─ js/
      ├─ content.js, messages.js, config.js   ข้อความตามปีการศึกษา · ข้อความ error · สลับ mock/API
      ├─ lib/          ฟังก์ชันล้วน (dom.js = ตัวช่วยสร้าง DOM · icons.js · วันที่ mask ไฟล์ ที่อยู่ storage)
      ├─ api/          index.js = ทางเข้าเดียว (mock.js ↔ http.js ตาม config.js)
      ├─ form-engine/  store ค่าฟอร์ม + ตัวผูกช่องกับ store (แทน react-hook-form)
      ├─ apply/        logic ของฟอร์มสมัคร (ขั้น ตัวตรวจ สรุป ตัวคุมหน้า)
      └─ pages/        สคริปต์ของแต่ละหน้า (1 ไฟล์ต่อ 1 HTML)
```

ลำดับการ import: `js/lib` → `js/api` → `components/ui` → `components/form`, `components/layouts` → `form-engine` → `apply` → `pages` (ห้าม import ย้อนขึ้น เช่น `ui` ห้าม import จาก `form`)
· component ไม่มีอันไหนเรียก `js/api` · ไม่มี build จึง import ด้วย path สัมพัทธ์และใส่ `.js` ทุกครั้ง

### แก้หรือเพิ่ม component

- แก้หน้าตา (สี ขนาด ระยะ): `components/<กลุ่ม>/<ชื่อ>/<ชื่อ>.css` · แก้โครง/พฤติกรรม: `<ชื่อ>.js` ในโฟลเดอร์เดียวกัน
- แก้ทั้งระบบ (เช่น สีหลักของทุกปุ่ม): แก้ token ใน `css/tokens.css` ไม่ต้องแตะ component
- เพิ่มตัวใหม่: สร้างโฟลเดอร์ `components/<ui|form|layouts>/<ชื่อ>/` ใส่ `<ชื่อ>.js` + `<ชื่อ>.css`
  แล้ว**เพิ่มบรรทัด `@import` ใน `components/components.css`** (CSS import จาก JS ไม่ได้เพราะไม่มี build ถ้าลืม component จะไม่มีหน้าตา)
- ลำดับ `@import` ใน `components.css` มีผลกับ CSS ที่ทับกัน ให้เพิ่มตัวใหม่ต่อท้าย เว้นแต่ตั้งใจให้ถูกตัวอื่นทับ
- บางโฟลเดอร์มีไฟล์เดียว: `confirm-modal`, `copy-button` มีแต่ JS (ใช้ CSS ของ modal / button) · `field-groups` มีแต่ CSS (กลุ่มช่องที่ `form-engine` สร้าง)

## แก้อะไรที่ไหน

- ข้อความตามปีการศึกษา ค่าสมัคร เลขบัญชี: `assets/js/content.js`
- ข้อความ error: `assets/js/messages.js`
- สี ขนาดตัวอักษร มุมโค้ง: `assets/css/tokens.css` (ห้าม hard-code ใน CSS อื่น ใช้ `var(--…)`)
- หน้าตาของ component ตัวใดตัวหนึ่ง: `assets/components/<กลุ่ม>/<ชื่อ>/<ชื่อ>.css`
- ต่อ backend จริง: ตั้ง `USE_MOCK = false` ใน `assets/js/config.js` (เรียก `/api/*` ที่โดเมนเดียวกัน)

## ข้อมูลที่เก็บในเบราว์เซอร์

| key | ที่เก็บ | ใช้ทำอะไร |
| --- | --- | --- |
| `jianhua:apply-draft:v1` | localStorage | ร่างฟอร์ม (key เดิม อายุ 7 วัน) · ทุกหน้าโหลดค่าจากร่างและบันทึกกลับ |
| `jianhua:current-application` | sessionStorage | ใบสมัครที่เพิ่งบันทึก (key เดิม) |
| `jianhua:apply-session` | sessionStorage | **ใหม่** จำข้ามหน้า: ตอบเรื่องร่างแล้วหรือยัง · สถานะร่าง · ส่งแล้ว |
| `jianhua:flash-toast` | sessionStorage | **ใหม่** toast ที่ต้องแสดงหลังเปลี่ยนหน้า |
| `jianhua:mock:applications` | localStorage | ใบสมัครของ mock (key เดิม) |
| IndexedDB `jianhua-mock-files` | IndexedDB | **ใหม่** ไฟล์ที่แนบในโหมด mock |

## สิ่งที่ต่างจากเว็บเดิม (ตั้งใจ)

- เว็บเดิมเป็นหน้าเดียว (SPA) เว็บนี้เปลี่ยนหน้าจริงทุกครั้ง ค่าฟอร์มจึงเดินทางข้ามหน้าผ่านร่างใน localStorage
  ถ้าเบราว์เซอร์ปิด storage (เช่น โหมดส่วนตัวบางตัว) ค่าที่กรอกจะหายเมื่อเปลี่ยนหน้า
- โหมด mock: ไฟล์แนบเก็บใน IndexedDB (url `mockfile:<id>`) แทน `blob:` URL เพราะ `blob:` หายทุกครั้งที่เปลี่ยนหน้า
  ผลข้างเคียง: เปิดแท็บใหม่แล้วกด "กรอกต่อ" ไฟล์ยังอยู่ (เว็บเดิมต้องแนบใหม่)
- ขั้นที่ไม่มีอยู่จริง (`form.html?step=xxx`) พาไปหน้าเตรียมเอกสาร (เว็บเดิมแสดง 404)
- หน้า `/dev/ui` (ตัวอย่าง component) ยังไม่ได้ย้ายมา
