# Handoff: ย้ายเว็บฝั่งผู้สมัครเป็น HTML/CSS/JS ธรรมดา

วันที่ 15 ธันวาคม 2569 · branch `feature/cms-workflows` · งานรอบ 2–3 รวมใน commit `63b1ff9`

## เป้าหมายและข้อตกลงกับเจ้าของงาน

- ย้ายทั้งระบบจาก Next.js + Tailwind เป็น HTML + CSS + JavaScript ธรรมดา (ไม่ใช้ Next, Tailwind, Bootstrap, ไม่มี build step)
- ทำทีละส่วน: **รอบนี้ฝั่ง user เท่านั้น** ฝั่ง admin (CMS) ยังห้ามแตะ
- หน้าตาต้องเหมือนเว็บเดิมทุกจุด
- `src/` (Next เดิม) ไม่แก้ เก็บไว้รันเทียบ
- เดิมห้าม commit จนกว่าเจ้าของงานจะสั่ง · เจ้าของงานอนุมัติให้ commit แล้วเมื่อ 16 ธันวาคม 2569

## สถานะ

| ส่วน | สถานะ |
| --- | --- |
| `web/` ฝั่งผู้สมัคร ครบทุกหน้า (S01–S13 + หน้าพิมพ์) | เสร็จ ทดสอบเทียบกับเว็บเดิมแล้ว |
| `web/README.md` วิธีเปิด โครงสร้าง จุดแก้ | เสร็จ |
| `docs/design/cms-v2/` ถอดแบบ Figma ของ CMS v2 (งานก่อนหน้า) | เสร็จ |
| `docs/static-web-structure.md` แผนโครงสร้างเป้าหมาย รวม admin | มีแล้ว |
| Figma flow v2 รอบ 1: หน้าแรกปุ่มที่ 3 · ชำระเงิน QR + popup ชำระภายหลัง · หน้าเสร็จ S13/S13b | เสร็จ ทดสอบเดสก์ท็อปและมือถือแล้ว |
| Figma flow v2 รอบ 2: ค้นหาสถานะ S20 + รายการสถานะ S21a–f (mock) | เสร็จ |
| Figma flow v2 รอบ 3: ชำระจากหน้าสถานะ + ย้ายขั้นมอบตัวไปหลังสถานะ "ผ่าน รอมอบตัว" | เสร็จ ทดสอบเดสก์ท็อปและมือถือแล้ว |
| ฝั่ง admin | ยังไม่เริ่ม (ยังอยู่ใน `src/`) |

งานรอบ 2–3 commit แล้วใน `63b1ff9` · ไฟล์ prompt ของแต่ละรอบยังเป็นไฟล์ input ที่ไม่ได้รวมใน commit

## วิธีเปิด

ตั้งโฟลเดอร์ `web` เป็น root ของ web server (เปิด `file://` ไม่ได้ เพราะใช้ ES module และ path `/assets/...`)

```powershell
php -S localhost:8000 -t web
```

```powershell
npx --yes http-server web -p 8000 -c-1
```

เครื่องนี้ Windows Device Guard บล็อก `php.exe` ของ Herd (exit 199) ระหว่างพัฒนาจึงใช้ web server ของ Node แทน · **ยังไม่เคยทดสอบด้วย PHP จริง**

เว็บเดิมสำหรับเทียบ: `npm run dev` แล้วเปิด http://localhost:3000

## สถาปัตยกรรมที่ต้องรู้ก่อนแก้

รายละเอียดโฟลเดอร์อยู่ใน `web/README.md` จุดสำคัญ:

- **component อยู่โฟลเดอร์ละตัว**: `assets/components/<ui|form|layouts>/<ชื่อ>/` มี `<ชื่อ>.js` (สร้าง DOM) คู่กับ `<ชื่อ>.css` (หน้าตา) · CSS ทุกตัวรวมผ่าน `@import` ใน `assets/components/components.css` ซึ่งเป็นไฟล์เดียวที่หน้า HTML ลิงก์ **เพิ่ม component ใหม่ต้องเพิ่มบรรทัด `@import` ที่นั่นด้วย** · `dom.js` และ `icons.js` อยู่ใน `js/lib/`
- **หน้าละไฟล์ (MPA)**: HTML มีส่วนหัว/ส่วนท้าย/หัวเรื่องแบบ static เนื้อหาสร้างจาก `assets/js/pages/<หน้า>.js` · ขั้นฟอร์ม 4 ขั้นใช้ `apply/form.html?step=general|student|family|other`
- **ค่าฟอร์มข้ามหน้า**: ทุกหน้าโหลดจากร่างใน localStorage `jianhua:apply-draft:v1` (key เดียวกับเว็บเดิม) และ autosave กลับ (หน่วง 1 วินาที + flush ตอน `pagehide` และตอน `navigate()` ใน `js/lib/dom.js`)
- **`apply/session.js`** คุมทุกหน้าในขั้นสมัคร: `startApplyPage(page, {validate})` ทำ modal "มีใบสมัครที่ยังดำเนินการไม่ครบ" → modal "พบข้อมูลที่กรอกค้างไว้" → guard ไม่ให้ข้ามขั้น → แสดง error ที่ค้าง · สถานะข้ามหน้าเก็บใน sessionStorage `jianhua:apply-session` (หน้าแรกล้าง, reload ทำให้ถามเรื่องร่างใหม่ เลียนแบบการ remount ของ Next)
- **`form-engine/store.js`** แทน react-hook-form: เก็บ values/errors/touched · ตรวจแบบ onTouched (blur แล้วค่อยตรวจตอนเปลี่ยนค่า) · `when()` แสดง/ซ่อนส่วนตามเงื่อนไข · `bind.js`, `groups.js` ผูกช่องกับ store
- **`apply/validate.js`** แทน zod schema เดิม (ข้อความ error อยู่ใน `messages.js`)
- **ตัวเลือก dropdown** โหลดครั้งเดียวผ่าน `apply/options.js` แล้วเติมเข้า select/radio ภายหลังด้วย `setOptions`
- **API**: ทุกหน้าเรียกผ่าน `api/index.js` เท่านั้น สลับ mock/http ด้วย `USE_MOCK` ใน `config.js` · โหมด mock เก็บไฟล์แนบใน IndexedDB `jianhua-mock-files` (url `mockfile:<id>`, แปลงเป็น object URL ด้วย `resolveFileUrl`) เพราะ `blob:` URL หายเมื่อเปลี่ยนหน้า
- **CSS**: ใช้ `var(--token)` จาก `css/tokens.css` เท่านั้น · breakpoint md = `(width >= 48rem)`
- ลำดับ import: `lib → api → ui → form → form-engine → apply → pages` ห้ามย้อน

## วิธีที่ใช้ทดสอบ

เปิดเว็บเดิม (3000) กับเว็บใหม่ (8000) คู่กันใน browser pane ใส่ร่างตัวอย่างเดียวกัน แล้วเก็บตำแหน่ง ขนาด สี ฟอนต์ ของทุก element ทั้งสองฝั่งมาเทียบด้วยสคริปต์ (`probe-lib.js`, `collect.mjs`, `diff.mjs` ใน scratchpad ของ session นี้ ซึ่งอาจถูกล้างไปแล้ว ถ้าต้องใช้ต่อให้เขียนใหม่ตามหลักเดียวกัน)

ผล:

- จอ 1024px: หน้าแรก, เตรียมเอกสาร, 4 ขั้นฟอร์ม, ตรวจสอบ + modal ยืนยัน, ชำระเงิน (ก่อน/หลังแนบสลิป), มอบตัว, เสร็จ, พิมพ์ — ความสูงเท่ากันทุกหน้า ตำแหน่งและสีตรงกัน
- สถานะ error (กดถัดไปโดยไม่กรอก) และ dropdown ตอนเปิด ตรงกัน
- จอ 375px: หน้าแรก, เตรียมเอกสาร, ขั้นข้อมูลครอบครัว ตรงกัน
- flow เต็ม กรอก → บันทึก → แนบสลิป → เซ็น → เสร็จ → พิมพ์ ใช้งานได้
- รอบ 2: Playwright/Chrome ทดสอบ validation, S20b, seed แล้วค้นครบ S21a–f, ย้อนกลับแล้วยังเก็บค่า, ปุ่มไป payment/agreement/print และ responsive 1440/375 ผ่านโดยไม่มี console error
- รอบ 3: Playwright/Chrome ทดสอบ S21a→S23→S25→S21b, S21c→S23→S21b, S21e→S12→S26→S21f, PDF, guard ของทั้ง 4 หน้า, S11→S13/S13b, pending modal และ responsive 1440/375 ผ่าน

ข้อควรระวังตอนเทียบ: Next เก็บหน้าก่อนหน้าไว้ใน DOM แบบซ่อน (ต้องกรองเฉพาะ element ที่มองเห็น) และบางค่าในเว็บเดิมเปลี่ยนหลังโหลดเสร็จ (เช่น select ระดับชั้นเป็น disabled ชั่วคราว, ช่องที่อยู่ read-only) ต้องรอก่อนเก็บผล

## Figma flow v2 รอบ 2 (เปลี่ยนอะไรไปบ้าง)

- เพิ่ม `/status/`: S20 ค้นชื่อ-นามสกุล, S20b ไม่พบข้อมูล และ S21a–f ในหน้าเดียวกัน · ย้อนกลับแล้วค่าค้นหายังอยู่
- เพิ่ม `findApplications()` ทั้ง mock และ HTTP · HTTP ใช้ endpoint ชั่วคราว `/applications/search`
- เพิ่มตัวแปลงสถานะ `assets/js/apply/status.js` แบบฟังก์ชันล้วน และสถานะ mock ใหม่ `contact-school`
- เพิ่ม badge tone `success`, `warning`, `danger`, `neutral` และ component `status-steps`
- เพิ่ม `seedStatusApplications()` สำหรับสร้างตัวอย่างครบ 6 สถานะในโหมด mock (วิธีใช้ใน `web/README.md`)
- ดึงค่าระยะเดสก์ท็อปจาก Figma: การ์ดกว้าง 720px, padding 48px, gap 24px, ช่องกรอกห่าง 16px และเนื้อหาเริ่มต่ำจากหัวเรื่อง 48px
- ปุ่มจาก S21a/S21c ไปหน้าชำระเงิน, S21e ไปหน้ามอบตัว และ S21f ไปหน้าพิมพ์ โดยตั้ง current application id ก่อนเปลี่ยนหน้า

สิ่งที่ต่างจาก/ไม่มีใน Figma:

- Figma ไม่มีเฟรมมือถือของ S20/S21 จึงยึดรูปแบบมือถือของระบบ: การ์ดเต็มความกว้าง ช่องกรอกและปุ่มเรียงลง
- Prototype ของ S21f ใน Figma มี interaction เฉพาะปุ่มย้อนกลับ แต่ prompt รอบ 2 ระบุให้ปุ่ม `ดาวน์โหลดไฟล์ PDF` ไป `/apply/print.html` จึงทำตาม prompt
- ไม่ดาวน์โหลด asset ใหม่จาก Figma เพราะส่วนหัว โลโก้ ไอคอน และ component ที่เห็นมีของเดิมในโปรเจกต์ตรงกันอยู่แล้ว

คำถามถึงเจ้าของงาน / backend:

- endpoint ค้นหาจริงของ PHP จะใช้ `GET /applications/search?firstName=&lastName=` หรือรูปแบบอื่น
- หากชื่อ-นามสกุลตรงกันหลายใบ ต้องเลือกใบล่าสุดตาม `createdAt` แบบที่ทำไว้ หรือให้ผู้ใช้เลือก
- เงื่อนไขจริงที่ทำให้เป็น S21d `กรุณาติดต่อโรงเรียน` คือสถานะ/เหตุการณ์ใดบ้าง
- ต้องการออกแบบมือถือ S20/S21 เพิ่มใน Figma หรือยืนยันรูปแบบ responsive ที่ทำไว้

## Figma flow v2 รอบ 3 (เปลี่ยนอะไรไปบ้าง)

- เพิ่ม S23 `/status/payment.html`, S25 `/status/slip-sent.html` และ S26 `/status/handover-done.html` พร้อม guard ตามสถานะของใบสมัคร
- แยกเนื้อหาชำระเงินร่วมเป็น `assets/js/apply/payment-view.js`: S11 ยังมี popup ชำระภายหลังและไป S13/S13b ส่วน S23 ย้อนกลับหน้าสถานะและไป S25 หลังส่งสลิป
- S21a/S21c เปิด S23; การแนบสลิปใหม่ล้าง `slipReview` เดิมและเปลี่ยนเป็น `slip-pending`
- S21e เปิด S12 ได้เฉพาะสถานะ `slip-approved` ที่ยังไม่มี agreement; บันทึกแล้ว mock เปลี่ยนเป็น `handover-done` และไป S26
- เอาขั้นมอบตัวออกจาก pending flow ของการสมัคร: `getPendingStep()` คืนเฉพาะ `payment` สำหรับใบที่ยังไม่ชำระหรือสลิปไม่ผ่าน
- หน้า status ใหม่ไม่เรียก `startApplyPage()` จึงไม่เปิด modal เรื่องร่างหรือใบสมัครค้าง

สิ่งที่ต่างจาก/ไม่มีใน Figma และคำถาม:

- S12 คง breadcrumb `แบบฟอร์มสมัครเข้าเรียน` ตามเฟรม Figma แม้เข้าจากหน้าสถานะ ต้องการเปลี่ยนเป็น `ตรวจสอบสถานะการสมัคร` หรือไม่
- CMS v2 มีสถานะ `ไม่ผ่าน · คุณสมบัติไม่ครบ` แต่ flow ผู้สมัครไม่มีเฟรมเฉพาะ ควร map เป็น S21d `กรุณาติดต่อโรงเรียน` หรือไม่
- ไม่มีเฟรมมือถือของ S23/S25/S26 จึงทำ responsive ตาม component มือถือเดิมและตรวจที่ 375px
- Prototype ของ S26 ระบุ interaction เฉพาะปุ่มกลับสถานะ แต่ prompt กำหนดปุ่ม PDF เพิ่ม จึงให้เปิด `/apply/print.html`

## สิ่งที่ต่างจากเว็บเดิม (ตั้งใจ)

- modal "พบข้อมูลที่กรอกค้างไว้" ถามใหม่ทุกครั้งที่ reload หรือกลับไปหน้าแรก
- โหมด mock: ไฟล์แนบยังอยู่หลังปิดแท็บแล้ว "กรอกต่อ" (เว็บเดิมต้องแนบใหม่)
- `form.html?step=<ชื่อผิด>` พากลับหน้าเตรียมเอกสาร (เว็บเดิมขึ้น 404)
- ถ้าเบราว์เซอร์ปิด localStorage ค่าที่กรอกจะหายเมื่อเปลี่ยนขั้น
- หน้า `/dev/ui` (ตัวอย่าง component) ยังไม่ได้ย้าย

## Figma flow v2 รอบ 1 (เปลี่ยนอะไรไปบ้าง)

- หน้าแรก: ปุ่มที่ 3 "ตรวจสอบสถานะการสมัคร" (secondary + ไอคอน search) ไป `/status/`
- หน้าชำระเงิน: แจ้งเตือน → ขั้น 1 QR โรงเรียน (`components/form/qr-payment-card`) → ขั้น 2 แนบหลักฐาน (`components/form/step-head` + FileUpload `variant: "drop"`)
  ปุ่ม "ส่งหลักฐานการชำระเงิน" กดได้เมื่อแนบแล้ว แล้วไปหน้าเสร็จ (เดิมไปหน้ามอบตัว) · ปุ่ม "ชำระภายหลัง" เปิด popup ยืนยัน (modal `accent`)
- หน้าเสร็จ: แจ้งเตือน info (ชำระแล้ว) หรือ warning (ยังไม่ชำระ) ตาม `app.slip` + กล่อง 3 ขั้นตอน (`components/ui/numbered-steps`) + ปุ่ม PDF / ไปหน้าตรวจสอบสถานะ
- token: เพิ่ม `--color-required` · เปลี่ยน `--color-info`/`--color-info-bg` เป็นเทาเข้ม/เทาอ่อนตาม Figma (มีผลกับ Alert info ทุกที่ รวมหน้าแรกตอนปิดรับสมัคร)
- `result-state` หัวข้อ 32px บนเดสก์ท็อป ไอคอน 64 · `footer-action-bar` เลือกไม่ใส่ไอคอนได้ (`backIcon`/`nextIcon: null`)

ยังค้าง / ต้องถามเจ้าของงาน
- รูป QR จริงและเลข Ref ใน `js/content.js` (`payment.qrSrc`, `qrRef`) ตอนนี้เป็นภาพตัวอย่าง `images/qr-sample.svg`
- หัวเรื่องหน้า (PageHeader) ใน Figma เป็น H1 32px แต่เว็บใช้ 24px ทุกหน้า (เหมือนเว็บเดิม) ยังไม่ได้แก้
- ไม่มีแบบมือถือของ S23/S25/S26; รูปแบบ responsive ที่ทำทดสอบการล้นที่ 375px แล้ว

## ยังไม่ได้ทดสอบ / ยังไม่แน่ใจ

- เปิดด้วย PHP (`php -S` หรือ Herd)
- หน้าต่างพิมพ์จริง (ทดสอบใน iframe ที่ปิด `window.print()` ไว้)
- ลายเซ็น: เทียบด้วยตาเท่านั้น ไม่ได้เทียบพิกเซล
- `api/http.js` กับ backend PHP จริง (`USE_MOCK = false`) ยังไม่ได้ลอง

## งานถัดไป (เรียงตามที่แนะนำ)

1. ให้เจ้าของงานลองเปิด `web/` เองและตรวจ commit `63b1ff9`
2. ทดสอบที่ยังค้าง: PHP และหน้าต่างพิมพ์จริง
3. ต่อ backend จริง: ตั้ง `USE_MOCK = false` แล้วไล่ทุก endpoint ใน `api/http.js`
4. ฝั่ง admin: เริ่มเมื่อเจ้าของงานสั่ง โดยอ้าง `docs/static-web-structure.md` (โครงเป้าหมาย `web/admin/*.html`) และ `docs/design/cms-v2/` (theme + screens) · ใช้ `assets/components/` และ `css/` ชุดเดียวกับฝั่ง user
5. เมื่อทั้งสองฝั่งย้ายครบ ค่อยตัดสินใจลบ Next ใน `src/`
