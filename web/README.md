# เว็บฝั่งผู้ปกครอง (HTML + CSS + JavaScript ธรรมดา)

ย้ายจาก Next.js ใน `src/` มาเป็นไฟล์ธรรมดา ไม่ต้อง build ไม่ต้องใช้ npm
หน้าตาและการทำงานเหมือนเดิมทุกหน้า (S01–S13 และหน้าพิมพ์) · ฝั่ง CMS มีรากฐานธีม/component ใน `web/` แล้ว แต่หน้าทำงานจริงยังอยู่ใน `src/`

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
| `/apply/payment.html` | S11 ชำระค่าสมัครใน flow สมัคร (QR โรงเรียน + แนบหลักฐาน · popup ชำระภายหลัง) |
| `/apply/agreement.html` | S12 มอบตัว สำหรับใบสถานะ "ผ่าน รอมอบตัว" |
| `/apply/done.html` | S13 ส่งใบสมัครแล้ว (ชำระแล้ว) · S13b (ยังไม่ชำระ) |
| `/apply/print.html` | พิมพ์ใบสมัคร / บันทึกเป็น PDF |
| `/status/` | S20 ค้นหาใบสมัคร · S20b ไม่พบข้อมูล · S21a–f ผลสถานะการสมัคร |
| `/status/payment.html` | S23 ชำระเงิน/แนบหลักฐานจากหน้าสถานะ |
| `/status/slip-sent.html` | S25 ส่งหลักฐานการชำระเงินแล้ว |
| `/status/handover-done.html` | S26 มอบตัวเรียบร้อย |
| `/admin/dev-ui.html` | หน้าแสดง component และโครง CMS สำหรับนักพัฒนาเท่านั้น **ไม่ต้อง deploy** |

ลำดับตาม Figma flow v2:

- สมัครใหม่: review → S11 payment → S13/S13b done
- สถานะยังไม่ชำระ/หลักฐานไม่ถูกต้อง: S21a/S21c → S23 payment → S25 slip sent
- สถานะผ่าน รอมอบตัว: S21e → S12 agreement → S26 handover done

## โครงสร้าง

```
web/
├─ index.html, apply/*.html   ส่วนหัว/ส่วนท้าย/หัวเรื่องเขียนใน HTML · เนื้อหาสร้างจาก JS ของหน้า
├─ admin/dev-ui.html          ตัวอย่างรากฐาน CMS (development only)
├─ images/  mock/  favicon.ico
└─ assets/
   ├─ fonts/   Kanit (ไฟล์เดียวกับที่ next/font ใช้)
   ├─ css/
   │  ├─ tokens.css      token ค่าเริ่มต้นของฝั่ง user + ชื่อ token กลาง
   │  ├─ tokens-cms.css  override ธีม CMS ภายใต้ :root[data-theme="cms"]
   │  ├─ fonts.css, base.css   ฟอนต์ · reset · class ตัวอักษร (.t-h2, .t-body …) · ตัวช่วย
   │  └─ pages.css, admin.css   ระยะเฉพาะหน้าฝั่ง user / CMS
   ├─ components/     1 component = 1 โฟลเดอร์ มี <ชื่อ>.js (สร้าง DOM) คู่กับ <ชื่อ>.css (หน้าตา)
   │  ├─ components.css   รวม @import CSS ของทุก component (หน้า HTML ลิงก์ไฟล์นี้ไฟล์เดียว)
   │  ├─ ui/         ชิ้นพื้นฐาน ไม่เรียก api (เทียบ src/components/ui)
   │  │              button input select date-picker radio checkbox alert badge panel skeleton
   │  │              modal confirm-modal toast stepper copy-button result-state numbered-steps status-steps
   │  │              switch radio-card card dropdown-menu tabs table pagination
   │  ├─ form/       ชิ้นของฟอร์ม (เทียบ src/components/form)
   │  │              field field-groups form-sheet section-card footer-action-bar doc-checklist-item
   │  │              file-upload photo-upload signature-field bank-account-card review-section
   │  │              step-head qr-payment-card
   │  └─ layouts/    public-layout · page-header และ admin-layout ของ CMS
   └─ js/
      ├─ content.js, messages.js, config.js   ข้อความตามปีการศึกษา · ข้อความ error · สลับ mock/API
      ├─ lib/          ฟังก์ชันล้วน (dom.js = ตัวช่วยสร้าง DOM · icons.js · วันที่ mask ไฟล์ ที่อยู่ storage)
      ├─ api/          index.js = ทางเข้าเดียว (mock.js ↔ http.js ตาม config.js)
      ├─ form-engine/  store ค่าฟอร์ม + ตัวผูกช่องกับ store (แทน react-hook-form)
      ├─ apply/        logic ของฟอร์มสมัคร (ขั้น ตัวตรวจ สรุป ตัวคุมหน้า)
      ├─ admin/        route, menu และข้อความ CMS อยู่ส่วนกลาง
      └─ pages/        สคริปต์ของแต่ละหน้า (รวม pages/admin/)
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

### หลักการใช้ component ใน CMS

หน้า admin ต้องใส่ `data-theme="cms"` ที่ `<html>` และลิงก์ CSS ตามลำดับ `tokens.css` → `tokens-cms.css` → `fonts.css` → `base.css` → `components.css` → `admin.css`

- ใช้ตัวเดิม เมื่อโครงและพฤติกรรมตรงกัน โดยให้ `tokens-cms.css` เปลี่ยนสี/ขนาด เช่น input, select, date-picker, field, radio, panel และ skeleton
- เพิ่ม variant/option แบบไม่เปลี่ยนค่าเริ่มต้น เมื่อขาดเฉพาะสถานะ เช่น button `success|danger|light|outline-primary`/`sm`, badge solid/outline, alert primary/dismissible, checkbox indeterminate, modal 560/600 และ toast error พร้อม retry
- สร้าง component ใหม่เฉพาะโครงหรือ interaction ที่ไม่มีของเดิม: switch, radio-card, card, dropdown-menu, tabs, table, pagination, page-header และ admin-layout
- ข้อความ CMS อยู่ใน `assets/js/admin/content.js`; route อยู่ใน `admin/routes.js`; เมนูอยู่ใน `admin/menu.js`

## แก้อะไรที่ไหน

- ข้อความตามปีการศึกษา ค่าสมัคร เลขบัญชี: `assets/js/content.js`
- ข้อความ error: `assets/js/messages.js`
- สี ขนาดตัวอักษร มุมโค้ง: `assets/css/tokens.css` (ห้าม hard-code ใน CSS อื่น ใช้ `var(--…)`)
- หน้าตาของ component ตัวใดตัวหนึ่ง: `assets/components/<กลุ่ม>/<ชื่อ>/<ชื่อ>.css`
- ต่อ backend จริง: ตั้ง `USE_MOCK = false` ใน `assets/js/config.js` (เรียก `/api/*` ที่โดเมนเดียวกัน)

## API หน้าตรวจสอบสถานะ

- หน้าเว็บเรียก `findApplications({ firstName, lastName })` ผ่าน `assets/js/api/index.js`
- mock ค้นใน `jianhua:mock:applications` จาก `application.form.student.name` โดยตัดช่องว่างหัวท้ายและไม่สนตัวพิมพ์
- HTTP ใช้ endpoint ชั่วคราว `GET /applications/search?firstName=&lastName=` ซึ่งยังต้องยืนยันกับทีม PHP
- ถ้าพบชื่อเดียวกันหลายใบ หน้าเว็บแสดงใบที่ `createdAt` ล่าสุด

## Seed สถานะ S21a–f (โหมด mock)

เปิด `/status/` แล้วเรียกใน DevTools Console:

```js
await seedStatusApplications()
```

ฟังก์ชันจะเขียนทับเฉพาะ seed ชุดเดิมและแสดงตารางชื่อที่ใช้ค้นหา:

| เฟรม | ชื่อ | นามสกุล |
| --- | --- | --- |
| S21a | สมชาย | ยังไม่ชำระ |
| S21b | สมหญิง | รอตรวจ |
| S21c | สมปอง | แนบใหม่ |
| S21d | สมพร | ติดต่อโรงเรียน |
| S21e | สมหวัง | รอมอบตัว |
| S21f | สมบูรณ์ | มอบตัวแล้ว |

ฟังก์ชันนี้ถูกเปิดบน `window` เฉพาะเมื่อ `USE_MOCK = true` เท่านั้น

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
