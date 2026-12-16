# เว็บสมัครเรียนและหลังบ้าน (HTML + CSS + JavaScript ธรรมดา)

ย้ายจาก Next.js มาเป็นไฟล์ธรรมดาครบแล้ว ไม่ต้อง build (โค้ด Next.js เดิมใน `src/` ถูกลบแล้ว ดูย้อนหลังได้ใน git)
ฝั่งผู้ปกครอง (S01–S13 และหน้าพิมพ์) และหลังบ้าน `/admin/` อยู่ในโฟลเดอร์นี้ทั้งหมด · ทดสอบด้วย `npm test` (ไฟล์ใน `web/tests/`)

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
| `/dev/ui.html` | หน้าแสดง component และโครง CMS สำหรับนักพัฒนาเท่านั้น **ไม่ต้อง deploy** |

ลำดับตาม Figma flow v2:

- สมัครใหม่: review → S11 payment → S13/S13b done
- สถานะยังไม่ชำระ/หลักฐานไม่ถูกต้อง: S21a/S21c → S23 payment → S25 slip sent
- สถานะผ่าน รอมอบตัว: S21e → S12 agreement → S26 handover done

## โครงสร้าง

```
web/
├─ index.html, apply/*.html   ส่วนหัว/ส่วนท้าย/หัวเรื่องเขียนใน HTML · เนื้อหาสร้างจาก JS ของหน้า
├─ dev/ui.html                ตัวอย่าง component/CMS (development only · ตัดโฟลเดอร์ dev ออกตอน deploy)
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
   │  ├─ ui/         ชิ้นพื้นฐาน ไม่เรียก api
   │  │              button input select date-picker radio checkbox alert badge panel skeleton
   │  │              modal confirm-modal toast stepper copy-button result-state numbered-steps status-steps
   │  │              switch radio-card card dropdown-menu tabs table pagination
   │  ├─ form/       ชิ้นของฟอร์ม
   │  │              field field-groups form-sheet section-card footer-action-bar doc-checklist-item
   │  │              file-upload multi-file-upload photo-upload signature-field bank-account-card review-section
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
- โหมด mock อ่าน/เขียน localStorage ตรง ๆ ไม่มีการหน่วงเวลา · หน้า CMS วาดโครงหน้า (เมนู หัวหน้า ตัวกรอง หัวตาราง) ทันที แล้วแสดง skeleton เฉพาะส่วนข้อมูลด้วย `loadInto()` ใน `assets/js/admin/page-states.js`

## สำหรับทีม backend (ไฟล์ไหนคืออะไร)

หน้าเว็บทุกหน้าเรียกข้อมูลผ่าน `assets/js/api/index.js` ที่เดียว ทีม backend ไม่ต้องแตะไฟล์อื่นในฝั่งหน้าเว็บ ดูแค่ไฟล์ในตารางนี้

| ไฟล์ | คืออะไร |
| --- | --- |
| `assets/js/config.js` | สวิตช์ `USE_MOCK` (true = ข้อมูลจำลองในเบราว์เซอร์ · false = เรียก PHP) และ `API_BASE` ที่อยู่ของ API |
| `assets/js/api/index.js` | รายชื่อฟังก์ชันทั้งหมดที่หน้าเว็บใช้ และตัวสลับ mock ↔ http |
| `assets/js/api/http.js` | endpoint ที่ฝั่งผู้ปกครองเรียก (path, method, body ที่ส่ง) และรูปแบบตอบกลับ `{ success, data, message }` |
| `assets/js/api/admin-http.js` | endpoint ที่หลังบ้าน `/admin/*` เรียก |
| `assets/js/api/mock.js` | ตัวจำลอง backend ฝั่งผู้ปกครอง: ดูได้ว่าแต่ละ endpoint ต้องทำอะไรและตอบข้อมูลหน้าตาแบบไหน |
| `assets/js/api/admin-mock.js` | ตัวจำลอง backend ฝั่งหลังบ้าน (ตัวกรองใบสมัคร ตรวจผล เผยแพร่/คัดลอก/ลบฟอร์ม ฯลฯ) |
| `assets/js/api/mock-data.js` | ข้อมูลตั้งต้น: ตัวเลือกของฟอร์ม รอบรับสมัคร เนื้อหาหน้าแรก บัญชีทดสอบ |
| `assets/js/api/mock-files.js` | ที่เก็บไฟล์แนบของ mock (IndexedDB) · backend จริงใช้ `POST /files` แทน |
| `assets/js/api/errors.js` | รหัส error ที่หน้าเว็บแยกได้ (HTTP 401 / 404 / 400–422 / อื่น ๆ แปลงเป็น code ใน `http.js`) |
| `assets/js/lib/file.js` | รูปแบบไฟล์แนบ `FileRef` (`name`, `size`, `url`) |
| `../docs/form-schema.md` | โครงฟอร์มที่หลังบ้านสร้าง และสิ่งที่ server ต้องตรวจซ้ำ |

ข้อมูลตัวอย่างดูได้จริงโดยเปิดเว็บโหมด mock แล้ว seed (หัวข้อ Seed ด้านล่าง) จากนั้นดูใน DevTools → Application → Local Storage

เปลี่ยนในรอบล่าสุด (backend ต้องรองรับ):

- ฟอร์ม: แต่ละ Section เก็บช่องกับ Group ปนกันใน `items` รายการเดียว ตามลำดับที่ผู้ปกครองเห็น (ไม่ใช่ `fields` + `groups` แยกกัน) · ข้อมูลรุ่นเก่าหน้าเว็บแปลงให้เอง
- ช่องแนบไฟล์ที่แอดมินเพิ่มเอง ถ้าตั้งจำนวนไฟล์มากกว่า 1 คำตอบเป็น array ของ `FileRef` · ช่องอัปโหลดรูปและช่องหลักของระบบเป็น `FileRef` เดียวเสมอ
- ระดับชั้นของใบสมัครอาจมาเป็น `grade` หรือ `gradeLevel` ตัวกรองหลังบ้านต้องอ่านได้ทั้งสองแบบ

## API หน้าตรวจสอบสถานะ

- หน้าเว็บเรียก `findApplications({ firstName, lastName })` ผ่าน `assets/js/api/index.js`
- mock ค้นใน `jianhua:mock:applications` จาก `application.form.student.name` โดยตัดช่องว่างหัวท้ายและไม่สนตัวพิมพ์
- HTTP ใช้ endpoint ชั่วคราว `GET /applications/search?firstName=&lastName=` ซึ่งยังต้องยืนยันกับทีม PHP
- ถ้าพบชื่อเดียวกันหลายใบ หน้าเว็บแสดงใบที่ `createdAt` ล่าสุด

## หน้า CMS (`/admin/`)

| หน้า | ไฟล์ | ใช้ทำอะไร |
| --- | --- | --- |
| `/admin/login.html` | `pages/admin/login.js` | เข้าสู่ระบบ (ทุกหน้าอื่นพาไปที่นี่ถ้ายังไม่ login) |
| `/admin/` | `pages/admin/index.js` | ภาพรวม (ซ่อนในเมนูตาม `SHOW_DASHBOARD`) |
| `/admin/applications.html` · `application.html?id=` | `applications.js` · `application.js` | รายการใบสมัคร, Export, ตรวจใบสมัครและหลักฐาน |
| `/admin/rounds.html` · `round.html?year=` | `rounds.js` · `round.js` | รอบรับสมัคร และตั้งค่ารอบ |
| `/admin/forms.html` | `forms.js` | รายการฟอร์ม สร้าง คัดลอก ลบ |
| `/admin/form-edit.html?id=` (`&tab=conditions`) | `form-edit.js` + `admin/form-editor/` | ตัวแก้ฟอร์ม: ขั้น Section Group ช่อง 22 ชนิด และเงื่อนไข |
| `/admin/form-preview.html?id=&step=` | `form-preview.js` | ดูตัวอย่างฟอร์ม (iframe ของ `/apply/form.html?preview=`) สลับคอม/มือถือ |
| `/admin/content.html` | `content.js` | เนื้อหาหน้าแรก |
| `/admin/users.html` | `users.js` | ผู้ใช้หลังบ้าน (ไม่มีเมนูลิงก์ไปแล้ว เข้าได้ทาง URL เท่านั้น) |
| `/admin/coming-soon.html?menu=` · `404.html` | `coming-soon.js` · `not-found.js` | เมนูที่ยังไม่มีแบบ (ตอนนี้ไม่มีเมนูไหนลิงก์ไป) · ไม่พบหน้า |

โปรไฟล์และเปลี่ยนรหัสผ่านเป็น popup จากเมนูผู้ใช้มุมขวาบนทุกหน้า (`admin/account.js`)

### ฟอร์มสมัครจาก schema (`USE_FORM_SCHEMA`)

- ค่าตั้งต้น `false` ใน `assets/js/config.js`: ฟอร์มผู้สมัครใช้ขั้นเดิมใน `apply/step-views.js`
- `true`: `/apply/form.html?step=` โหลดฟอร์มที่เผยแพร่ผ่าน `getApplicationForm()` แล้วแสดงด้วย `form-engine/render.js` (ขั้นที่ id ตรงกับ general/student/family/other) · ยังไม่ได้ทดสอบจนส่งใบสมัคร
- หน้าตัวอย่างของ CMS ใช้ renderer เดียวกันเสมอ ไม่ขึ้นกับสวิตช์นี้

## Seed ข้อมูล CMS (โหมด mock)

เปิด `/dev/ui.html` แล้วกด “สร้างข้อมูลตัวอย่าง CMS” หรือเรียกใน DevTools Console:

```js
await seedCmsData()
```

ได้ใบสมัคร 28 ใบครบทุกสถานะ, รอบ 3 ปี และฟอร์ม 4 ฟอร์ม โดยลบเฉพาะ seed ชุดเดิม ไม่ลบใบสมัครที่ผู้ใช้สร้างเอง

บัญชีทดสอบ CMS ในโหมด mock (เก็บต้นทางไว้ใน `assets/js/api/mock-data.js`):

- ชื่อเข้าใช้งาน `admin`
- รหัสผ่าน `1234` (ผู้ใช้ที่เพิ่มใน `/admin/users.html` ใช้รหัสตั้งต้นเดียวกัน)
- ถ้าเคย seed หรือเปลี่ยนรหัสไว้ก่อนหน้า ให้กด seed อีกครั้ง บัญชีตั้งต้นจะกลับเป็นค่านี้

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
| `jianhua:mock:admin:forms` / `jianhua:mock:admin:users` / `jianhua:mock:home-content` | localStorage | ฟอร์ม ผู้ใช้หลังบ้าน และเนื้อหาหน้าแรกของ CMS (mock) |
| `jianhua:preview:<formId>` | sessionStorage | คำตอบในหน้าดูตัวอย่างฟอร์ม (ไม่ส่งจริง) |
| IndexedDB `jianhua-mock-files` | IndexedDB | **ใหม่** ไฟล์ที่แนบในโหมด mock |

## สิ่งที่ต่างจากเว็บเดิม (ตั้งใจ)

- เว็บเดิมเป็นหน้าเดียว (SPA) เว็บนี้เปลี่ยนหน้าจริงทุกครั้ง ค่าฟอร์มจึงเดินทางข้ามหน้าผ่านร่างใน localStorage
  ถ้าเบราว์เซอร์ปิด storage (เช่น โหมดส่วนตัวบางตัว) ค่าที่กรอกจะหายเมื่อเปลี่ยนหน้า
- โหมด mock: ไฟล์แนบเก็บใน IndexedDB (url `mockfile:<id>`) แทน `blob:` URL เพราะ `blob:` หายทุกครั้งที่เปลี่ยนหน้า
  ผลข้างเคียง: เปิดแท็บใหม่แล้วกด "กรอกต่อ" ไฟล์ยังอยู่ (เว็บเดิมต้องแนบใหม่)
- ขั้นที่ไม่มีอยู่จริง (`form.html?step=xxx`) พาไปหน้าเตรียมเอกสาร (เว็บเดิมแสดง 404)
- ตอน deploy ให้ตัดโฟลเดอร์ `web/dev/` ออกทั้งโฟลเดอร์
