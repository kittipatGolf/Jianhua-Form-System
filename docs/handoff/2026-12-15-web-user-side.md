# Handoff: ย้ายเว็บฝั่งผู้สมัครเป็น HTML/CSS/JS ธรรมดา

วันที่ 15 ธันวาคม 2569 · branch `feature/cms-workflows` · **ยังไม่ได้ commit**

## เป้าหมายและข้อตกลงกับเจ้าของงาน

- ย้ายทั้งระบบจาก Next.js + Tailwind เป็น HTML + CSS + JavaScript ธรรมดา (ไม่ใช้ Next, Tailwind, Bootstrap, ไม่มี build step)
- ทำทีละส่วน: **รอบนี้ฝั่ง user เท่านั้น** ฝั่ง admin (CMS) ยังห้ามแตะ
- หน้าตาต้องเหมือนเว็บเดิมทุกจุด
- `src/` (Next เดิม) ไม่แก้ เก็บไว้รันเทียบ
- ห้าม commit จนกว่าเจ้าของงานจะสั่ง

## สถานะ

| ส่วน | สถานะ |
| --- | --- |
| `web/` ฝั่งผู้สมัคร ครบทุกหน้า (S01–S13 + หน้าพิมพ์) | เสร็จ ทดสอบเทียบกับเว็บเดิมแล้ว |
| `web/README.md` วิธีเปิด โครงสร้าง จุดแก้ | เสร็จ |
| `docs/design/cms-v2/` ถอดแบบ Figma ของ CMS v2 (งานก่อนหน้า) | เสร็จ |
| `docs/static-web-structure.md` แผนโครงสร้างเป้าหมาย รวม admin | มีแล้ว |
| Figma flow v2 รอบ 1: หน้าแรกปุ่มที่ 3 · ชำระเงิน QR + popup ชำระภายหลัง · หน้าเสร็จ S13/S13b | เสร็จ ทดสอบเดสก์ท็อปและมือถือแล้ว |
| Figma flow v2 รอบ 2: ค้นหาสถานะ S20 + ไทม์ไลน์ S21a–f (mock) | ยังไม่เริ่ม |
| Figma flow v2 รอบ 3: ย้ายขั้นมอบตัวไปหลังสถานะ "ผ่าน รอมอบตัว" | ยังไม่เริ่ม |
| ฝั่ง admin | ยังไม่เริ่ม (ยังอยู่ใน `src/`) |

ไฟล์ที่ยังไม่ได้ commit: `web/`, `docs/design/cms-v2/`, `docs/static-web-structure.md`, `docs/handoff/`
`package-lock.json` ถูกแก้อยู่แล้วก่อนเริ่มงานนี้ (ไม่ใช่จากงานนี้) ควรถามเจ้าของงานก่อนรวมเข้า commit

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

ข้อควรระวังตอนเทียบ: Next เก็บหน้าก่อนหน้าไว้ใน DOM แบบซ่อน (ต้องกรองเฉพาะ element ที่มองเห็น) และบางค่าในเว็บเดิมเปลี่ยนหลังโหลดเสร็จ (เช่น select ระดับชั้นเป็น disabled ชั่วคราว, ช่องที่อยู่ read-only) ต้องรอก่อนเก็บผล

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
- `/status/` ยังไม่มี (รอบ 2) · `getPendingStep` ใน `js/apply/steps.js` ยังส่งไปหน้ามอบตัวถ้ายังไม่มี agreement (แก้รอบ 3)
- หัวเรื่องหน้า (PageHeader) ใน Figma เป็น H1 32px แต่เว็บใช้ 24px ทุกหน้า (เหมือนเว็บเดิม) ยังไม่ได้แก้
- มือถือของหน้าใหม่ยังไม่ได้เทียบกับ Figma หน้า "06 Screens · Mobile" ระยะบนมือถือเป็นค่าประมาณ · ปุ่ม "ส่งหลักฐานการชำระเงิน" ขึ้น 2 บรรทัดบนจอ 375

## ยังไม่ได้ทดสอบ / ยังไม่แน่ใจ

- เปิดด้วย PHP (`php -S` หรือ Herd)
- จอมือถือของหน้าตรวจสอบ มอบตัว (ชำระเงินและหน้าเสร็จทดสอบแล้วในรอบ 1)
- หน้าต่างพิมพ์จริง (ทดสอบใน iframe ที่ปิด `window.print()` ไว้)
- ลายเซ็น: เทียบด้วยตาเท่านั้น ไม่ได้เทียบพิกเซล
- `api/http.js` กับ backend PHP จริง (`USE_MOCK = false`) ยังไม่ได้ลอง

## งานถัดไป (เรียงตามที่แนะนำ)

1. ให้เจ้าของงานลองเปิด `web/` เอง แล้วตัดสินใจเรื่อง commit (และ `package-lock.json`)
2. ทดสอบที่ยังค้าง: PHP, มือถือของหน้าหลังบันทึก, หน้าต่างพิมพ์
3. ต่อ backend จริง: ตั้ง `USE_MOCK = false` แล้วไล่ทุก endpoint ใน `api/http.js`
4. ฝั่ง admin: เริ่มเมื่อเจ้าของงานสั่ง โดยอ้าง `docs/static-web-structure.md` (โครงเป้าหมาย `web/admin/*.html`) และ `docs/design/cms-v2/` (theme + screens) · ใช้ `assets/components/` และ `css/` ชุดเดียวกับฝั่ง user
5. เมื่อทั้งสองฝั่งย้ายครบ ค่อยตัดสินใจลบ Next ใน `src/`
