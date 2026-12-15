# Prompt สำหรับ Codex: CMS รอบ 1 (รากฐาน: ธีม, โครงหน้า admin, component)

คัดลอกตั้งแต่เส้นคั่นด้านล่างไปวางให้ Codex · แผนรวมทุกรอบอยู่ที่ `docs/handoff/cms-plan.md`

---

## งาน

เริ่มย้าย CMS (ฝั่ง admin) จาก Next.js ใน `src/app/(cms)/admin/` มาเป็นเว็บ HTML/CSS/JS ธรรมดาใน `web/` ตามดีไซน์ใหม่ CMS v2

รอบนี้ทำ**รากฐานอย่างเดียว ยังไม่ทำหน้าจริง**:

1. token ธีม CMS
2. ใช้ฟอนต์ Kanit ชุดเดิมของฝั่ง user
3. โครงหน้า admin (navbar, sidebar, page header, breadcrumb)
4. component ชุดพื้นฐานของ CMS
5. หน้าแสดงตัวอย่าง component

รอบถัดไปจะใช้ของพวกนี้ทำหน้า login, ใบสมัคร, รอบ และตัวแก้ฟอร์ม

## อ่านก่อนเริ่ม

1. `AGENTS.md`, `web/README.md` และ `docs/static-web-structure.md`
2. `docs/handoff/cms-plan.md` โดยเฉพาะหัวข้อ "สิ่งที่ตัดสินใจไว้ในแผนนี้"
3. **`docs/design/cms-v2/theme.md`** เป็นแหล่งค่าหลักของรอบนี้ ทุกค่าอ่านจาก Properties ใน Figma แล้ว (หัวข้อ 1–11 และ 11b)
4. `docs/design/cms-v2/screens.md` หัวข้อ "Layout หลัก" (เมนู sidebar ครบชุด, page header, breadcrumb)
5. `docs/design/cms-v2/handoff-09d.md` หัวข้อ "Components และ tokens" และ "Accessibility" (เมนู ⋯, popup, toast)
6. ภาพ `docs/design/cms-v2/img/A03.png`, `N01.png`, `A07.png` เพื่อดูภาพรวมของ layout และ component เมื่อประกอบเป็นหน้าจริง
7. โค้ดฝั่ง user ที่ใช้เป็นแบบอย่าง: `web/assets/js/lib/dom.js` (`h`, `cx`, `icon`), `lib/icons.js`, `components/ui/modal/modal.js` (ใช้ `<dialog>`), `components/ui/toast/`, `components/components.css`

## หลักที่ต้องยึด (เจ้าของงานกำหนด)

- **โครงเดิมทั้งหมด:** HTML/CSS/JS แบบเดียวกับฝั่ง user, ฟอนต์ Kanit ชุดเดิม, 1 component = 1 โฟลเดอร์ใน `components/ui`, `components/form`, `components/layouts`
- **component ที่ใช้ได้แค่เปลี่ยนสีหรือขนาด → ใช้ตัวเดิม:** component ฝั่ง user อ้างค่าจาก token ทั้งหมดอยู่แล้ว ให้หน้า admin ใส่ `data-theme="cms"` ที่ `<html>` แล้วกำหนดค่า token ชื่อเดิมใหม่ใน `css/tokens-cms.css` ปุ่ม ช่องกรอก modal และตัวอื่นจะเปลี่ยนสีและขนาดตามเอง
- **ถ้าต้องมีหน้าตาหรือพฤติกรรมที่ตัวเดิมไม่มี → เพิ่ม variant ในตัวเดิมได้:** ต้องเป็นการเพิ่มเท่านั้น ค่าเริ่มต้นและ variant เดิมต้องทำงานเหมือนเดิมทุกอย่าง (ฝั่ง user ทดสอบผ่านแล้ว)
- **ถ้าใช้ไม่ได้ → สร้าง component ใหม่:** วางในโฟลเดอร์กลุ่มเดิม (`ui/`, `form/`, `layouts/`) และเพิ่ม `@import` ใน `components/components.css`
- **ไม่ใช้ Bootstrap จริง ไม่มี framework ไม่มีขั้นตอน build:** ตัวแปร SCSS ท้าย `theme.md` ใช้เป็นแหล่งค่าอย่างเดียว
- **ห้าม hard-code สี ขนาดตัวอักษร มุมโค้ง หรือเงา:** ใช้ `var(--…)` เสมอ · token ใหม่ที่มีเฉพาะ CMS (เช่น สี navbar, sidebar) ให้ประกาศค่าเริ่มต้นใน `tokens.css` และค่า CMS ใน `tokens-cms.css`
- **ห้ามแก้หรือลบ `src/`**

## สิ่งที่ต้องทำ

### 1. Token ธีม CMS

- สร้าง `web/assets/css/tokens-cms.css` เป็น `:root[data-theme="cms"] { … }` แล้วกำหนดค่า token ชื่อเดิมของ `tokens.css` ใหม่ตาม `theme.md`:
  - **สี:** `--color-primary` `#2196F3`, `--color-primary-hover`, `--color-primary-text`, `--color-primary-subtle` `#E3F2FD`, `--color-text` `#333333`, `--color-text-muted` `#777777`, `--color-bg` `#F5F5F5`, `--color-border` `#DDDDDD`, `--color-border-field` `#DDDDDD`, `--color-danger` `#F44336`, `--color-success` `#4CAF50`, `--color-info` `#00BCD4`, `--color-warning-*` (`#FF7043` / `#FBE9E7`) และพื้นอ่อนของแต่ละสี ตามหัวข้อ 1
  - **ตัวอักษร:** `--font-size-body` 13, `--font-size-input` 13, `--font-size-button` 13 (weight 400 ตาม §3), `--font-size-label` 13 Medium, `--font-size-caption` 12, `--font-size-secondary` 12, `--font-size-h2` / `h3` ให้ตรงกับ page title 19 และ card title 15 · line-height 20/13 ตาม §2
  - **ขนาด:** `--size-control-height` 36, `--size-alert-accent` 3, `--size-page-button` 34, `--size-cms-sidebar` 270, `--size-cms-topbar` 56 (token ชื่อ `--size-cms-*` มีอยู่แล้วจาก CMS เดิม ให้ใช้ชื่อเดิม)
  - **มุมและเงา:** `--radius-button` 2, `--radius-input` 3, `--radius-card` 3, `--shadow-overlay` เป็นเงา modal ของ CMS, `--shadow-focus` เป็นวงโฟกัสสีน้ำเงินที่ยังเห็นได้จากคีย์บอร์ด (Figma ไม่มี focus ring แต่ต้องมีเพื่อ a11y)
- token ที่มีเฉพาะ CMS เพิ่มใหม่ เช่น `--color-navbar` `#324148`, `--color-sidebar` `#263238`, `--color-sidebar-sub` `#1F292E`, `--color-sidebar-active` `#26A69A`, `--color-th-border` `#B7B7B7`, `--color-stripe` `#FAFAFA`, `--shadow-card`, `--shadow-dropdown`, `--radius-chip` 6, `--size-modal-md/lg/xl` 500/560/600, `--size-menu` 220
- ค่าของหน้า login (`#384850`, ขอบ `#CED4DA`, ปุ่ม `#DC3545`, สูง 40 มุม 4) ใส่ token ไว้ แต่ยังไม่ต้องทำหน้า login
- **ฟอนต์ใช้ Kanit ชุดเดิม** ไม่ใช้ Noto Sans Thai ตาม Figma · Kanit ตัวกว้างกว่า ถ้าข้อความในปุ่ม แท็บ หรือตารางล้นให้จดไว้ อย่าแก้ขนาดเอง
- หน้า admin ลิงก์ CSS ตามลำดับ `tokens.css` → `tokens-cms.css` → `fonts.css` → `base.css` → `components/components.css` → `css/admin.css` (CSS เฉพาะหน้า admin)
- ตรวจ `base.css` ว่ามีส่วนที่ผูกกับหน้าฝั่ง user (เช่น padding ของ action bar มือถือ) แล้วไปโผล่ในหน้า admin หรือไม่ ถ้ามีให้จำกัดขอบเขต โดยไม่เปลี่ยนผลในหน้า user

### 2. แยก component: ใช้ตัวเดิม / เพิ่ม variant / สร้างใหม่

ให้ทำตามตารางนี้ ถ้าลองแล้วพบว่าตัวไหนต้องแก้ CSS เดิมมากจนเสี่ยงกระทบฝั่ง user ให้สร้างใหม่แทน และจดเหตุผลไว้ใน handoff

| component | ทำอย่างไร | ข้อกำหนด (ดู theme.md ตามหัวข้อ) |
| --- | --- | --- |
| `ui/button` | ใช้ตัวเดิม + เพิ่ม variant | เพิ่ม `success` `danger` `light` `outline-primary` และ size `sm` (33) · ใช้ `primary` / `link` เดิม · ไอคอนนำหน้า 14/12 ห่าง 6 · disabled 60% · loading: ปิดปุ่ม + spinner ในปุ่ม · ปุ่มไอคอนอย่างเดียวต้องมี `aria-label` (§3) |
| `ui/input`, `ui/select`, `ui/date-picker`, textarea | ใช้ตัวเดิม (เปลี่ยนแค่ token) | สูง 36 มุม 3 ขอบ `#DDD` focus ขอบ primary · disabled · ถ้าตัวเดิมไม่มีไอคอนนำหน้าในช่อง (ช่องค้นหา, หน้า login) ให้เพิ่มเป็น option (§4) |
| `form/field` | ใช้ตัวเดิม | label 13 Medium + `*` หรือ "(ไม่บังคับ)" → ช่อง → help 12 · error · ระยะ 6 (§4) |
| `ui/checkbox`, `ui/radio` | ใช้ตัวเดิม + เพิ่ม option | กล่อง 18 · checkbox ต้องรองรับ indeterminate (การ์ดระดับชั้น A08) |
| `ui/alert` | ใช้ตัวเดิม + เพิ่ม tone | เพิ่ม tone `primary` (handoff ใช้กับข้อความช่องสำเร็จรูป) · เส้นซ้าย 3 · มีหรือไม่มีหัวข้อ · ปิดได้หรือไม่ได้ (§8) |
| `ui/badge` | ใช้ตัวเดิม + เพิ่ม variant | เพิ่มแบบ solid (พื้นสีเต็ม ตัวขาว) และ tone `info` `secondary` · แบบ outline เทา ("ปิดรับแล้ว", "ล็อกแล้ว (มีผู้สมัคร)") · size `lg` สูง 26 สำหรับสถานะรอบ · ไม่มีจุดนำหน้าใน CMS (§7, screens.md A03/A07/N00) |
| `ui/modal`, `ui/confirm-modal` | ใช้ตัวเดิม + เพิ่ม option | กว้าง 500 / 560 / 600 · ปุ่มยกเลิกแบบ `link` หรือ `light` อยู่ซ้ายของปุ่มหลัก · tone danger = ปุ่มหลักสีแดงและโฟกัสแรกที่ปุ่มยกเลิก · ปิดได้ 3 ทาง (× ยกเลิก Esc) · ปิดแล้วโฟกัสกลับปุ่มที่เปิด · ขอฟังก์ชัน `confirm…() → Promise<boolean>` สำหรับ popup ยืนยัน/ลบที่ใช้ซ้ำหลายสิบจุด (§9, handoff) |
| `ui/toast` | ใช้ตัวเดิม + เพิ่ม option | มุมขวาบน · หายเองใน 2 วินาทีหรือกดปิด · แบบ error ไม่หายเอง + ปุ่ม "ลองอีกครั้ง" · `aria-live="polite"` |
| `ui/skeleton`, `ui/panel` | ใช้ตัวเดิม | ใช้ตอนโหลดข้อมูล |
| `ui/switch` | **สร้างใหม่** | 44×24 (token `--size-switch-*` มีแล้ว) · `role="switch"` · disabled พร้อมข้อความเหตุผล |
| `ui/radio-card` | **สร้างใหม่** ถ้า `ui/radio` ทำแบบการ์ดไม่ได้ | การ์ดตัวเลือกมีหัว คำอธิบาย และช่องที่ซ่อนอยู่ข้างใน (A07c) |
| `ui/card` | **สร้างใหม่** (หรือใช้ `form/section-card` ถ้าโครงตรงกัน) | หัวการ์ด (ชื่อ + ส่วนขวา) · body padding 20 · มุม 3 · เงา card (§5) |
| `ui/dropdown-menu` | **สร้างใหม่** | เปิดจากปุ่ม (เมนูผู้ใช้, เมนู ⋯) ขึ้นชิดใต้ปุ่มชิดขวา · item ปกติ / ลบ (แดง) / กดไม่ได้ (เทา + บรรทัดอธิบาย) / ตัวคั่น · `role="menu"` ลูกศรขึ้นลง · Esc ปิดแล้วโฟกัสกลับปุ่ม · item กดไม่ได้ใช้ `aria-disabled` (§9, handoff Accessibility) |
| `ui/tabs` | **สร้างใหม่** | สูง 44 · active เส้นล่าง 2 primary · `role="tablist"` ลูกศรซ้ายขวา · มีแบบลิงก์ด้วย (แท็บ "ขั้นตอนและช่อง" / "เงื่อนไข" เป็นคนละหน้า) (§5) |
| `ui/table` | **สร้างใหม่** | striped · หัวตาราง Medium เส้นล่าง `#B7B7B7` · padding 12/20 · เซลล์ text, two-line, badge, link, ปุ่มท้ายแถวห่าง 4 · ข้อความเมื่อไม่มีข้อมูล · เลื่อนแนวนอนในการ์ดเมื่อกว้างเกิน (§6) |
| `ui/pagination` | **สร้างใหม่** | 34×34 ติดกันเป็นแถบ · active / disabled · ‹ › · `aria-current="page"` (§6) |
| `layouts/page-header` | **สร้างใหม่** | หัวเรื่อง 19 + บรรทัดรอง (รับ node ได้ เช่น ข้อความสีส้ม "มีการแก้ไขที่ยังไม่บันทึก") + ปุ่มขวา · breadcrumb line สูง 40 พื้น `#FAFAFA` ไอคอน home หน้าปัจจุบันสีเทา (§5) |
| `layouts/admin-layout` | **สร้างใหม่** | ดูข้อ 3 |

- ยึดค่า component จริงตาม `theme.md` ในจุดที่ไม่ตรงกับคำอธิบายใน Figma (เช่น ปุ่ม sm สูง 33 มุม 2)
- component ทุกตัวห้ามเรียก `js/api`

### 3. โครงหน้า admin (`components/layouts/admin-layout/`)

- **โครง:** navbar สูง 56 เต็มความกว้าง → ใต้ลงมาเป็น sidebar 270 + พื้นที่เนื้อหา (พื้น `#F5F5F5`, padding 20)
- **Navbar:**
  - ซ้าย: ตราโรงเรียน 24 (`/images/logo.png`) + "Jianhua School" + ปุ่มย่อ/ขยาย sidebar (ไอคอน menu)
  - ขวา: เมนูผู้ใช้เป็น avatar 34 + ชื่อ + chevron ซึ่งเปิด `dropdown-menu` ที่มี "โปรไฟล์", "เปลี่ยนรหัสผ่าน", เส้นคั่น, "ออกจากระบบ"
  - รอบนี้ปุ่มในเมนูผู้ใช้ยังไม่ต้องทำงาน แต่ให้ layout รับ callback ไว้
- **Sidebar:**
  - เมนูครบตามตาราง "Layout หลัก" ใน `screens.md` เรียงตามนั้น
  - ชนิดแถว: header, item, item-parent ที่มี chevron กางและหุบได้, sub
  - active: item เป็นพื้น `#26A69A` และ sub เป็นพื้น `#1F292E` ซ้อนขาว 8%
  - กลุ่มที่มีเมนูย่อย active ให้กางไว้
  - ซ่อนเมนู "ภาพรวม" ไว้ก่อน (ใน Figma ซ่อนอยู่ และรอเจ้าของงานยืนยัน) แต่ให้เปิดได้ด้วยค่าตั้งค่าตัวเดียว
- **ที่เก็บเมนูและ route:** เก็บรายการเมนูและ route ไว้ที่เดียว เช่น `web/assets/js/admin/routes.js` (`ADMIN_ROUTES` ตามรายชื่อหน้าใน `docs/static-web-structure.md`) และ `admin/menu.js`
  - หน้าใดยังไม่มีไฟล์ HTML ให้ลิงก์ไว้ตามแผน (คลิกแล้ว 404 ได้ในรอบนี้)
  - ข้อความเมนูและข้อความอื่นของ CMS เก็บใน `web/assets/js/admin/content.js` ห้ามกระจายในไฟล์หน้า
- **ฟังก์ชันประกอบหน้า:** ให้ `mountAdminLayout({ active, title, description, actions, breadcrumb })` สร้างทั้งโครงแล้วคืนพื้นที่เนื้อหา เพื่อให้หน้า HTML ของรอบหลังเหลือแค่ `<body>` ว่างกับ script เดียว
- **ลำดับโฟกัส:** skip link → navbar → sidebar → page header → เนื้อหา
- **จอเล็ก:** ดีไซน์มีเฉพาะ 1440 ไม่ต้องทำมือถือเต็มรูปแบบ แต่ที่ความกว้างต่ำกว่า 1024 ให้ sidebar หุบได้และเนื้อหาไม่ล้นแนวนอน

### 4. หน้าแสดงตัวอย่าง

- สร้าง `web/admin/dev-ui.html` ที่ใช้ `admin-layout` จริง (sidebar active เป็น "ฟอร์มสมัคร")
- แสดงทุก component ทุก variant และทุกสถานะ (default, disabled, error, loading, เปิดเมนู, เปิด modal, toast ทั้ง 2 แบบ)
- ประกอบตัวอย่าง 2 ชิ้นจากหน้าจริง:
  - การ์ดตารางของ A03 (ตัวกรอง 4 ช่อง + ปุ่มค้นหา + ตาราง 3 แถวที่มี badge สถานะครบ 7 แบบ + pagination) ดูข้อความใน `screens.md`
  - page header ของ N01 (บรรทัดรองมีข้อความสีส้ม + ปุ่ม 3 ปุ่ม + แท็บ "ขั้นตอนและช่อง" / "เงื่อนไข")
- ทำเพื่อให้เทียบกับภาพใน `docs/design/cms-v2/img/` ได้
- เขียนไว้ในหน้าว่าเป็นหน้าสำหรับนักพัฒนา และจดใน README ว่าไม่ต้อง deploy

### 5. ลำดับ import

`lib → api → components (ui / form / layouts) → form-engine → apply / admin → pages` · ใส่ `.js` ทุกครั้ง · component ห้าม import จาก `js/admin` หรือ `js/api`

## ข้อห้าม

- ห้ามแก้ `src/` · ห้ามแก้หน้าเว็บฝั่ง user (`web/index.html`, `web/apply/`, `web/status/`, `js/pages/` เดิม) · แก้ component กลางได้แบบเพิ่ม variant / option เท่านั้น
- ห้ามใช้ framework, Bootstrap, Tailwind หรือขั้นตอน build
- ห้าม hard-code สี ขนาดตัวอักษร มุมโค้ง หรือเงานอก `tokens.css` / `tokens-cms.css`
- ห้าม commit จนกว่าผู้ใช้จะสั่ง

## วิธีทดสอบ

```powershell
npx --yes http-server web -p 8000 -c-1
```

1. เปิด `http://localhost:8000/admin/dev-ui.html` ที่จอ 1440 แล้วเทียบกับ `img/A03.png` และ `img/N01.png`:
   - ฟอนต์ Kanit โหลดถูก
   - ขนาดตัวอักษร 13 / 19
   - สี navbar / sidebar / active
   - ความสูงปุ่ม 36 / 33 และช่อง 36
   - ตาราง striped
   - badge
2. **คีย์บอร์ด:**
   - Tab ไล่ได้ตามลำดับ
   - เมนูผู้ใช้และเมนู ⋯ เปิดด้วย Enter, เลื่อนด้วยลูกศร, Esc แล้วโฟกัสกลับไปที่ปุ่ม
   - modal กักโฟกัสได้ และแบบ danger โฟกัสแรกอยู่ที่ปุ่มยกเลิก
   - แท็บเลื่อนด้วยลูกศร
3. **toast:** แบบปกติหายเองใน 2 วินาที แบบ error ไม่หายเอง
4. **sidebar:** กางและหุบกลุ่มได้ ปุ่มย่อ sidebar ทำงาน ที่จอกว้าง 1024 / 768 ไม่มีการล้นแนวนอน
5. **ฝั่ง user ไม่เปลี่ยน:**
   - เปิด `/`, `/apply/` และ `/status/` หน้าตาต้องเหมือนเดิม
   - ถ่ายภาพหน้า `/`, `/apply/` (ขั้นกรอกฟอร์ม), `/apply/payment.html` และ `/status/` ที่ 1440 และ 375 **ก่อนเริ่มงาน** แล้วเทียบกับหลังทำเสร็จ ต้องเหมือนเดิม
   - ทุกจุดที่แก้ component กลางต้องเป็นการเพิ่ม variant / option ค่าเริ่มต้นไม่เปลี่ยน
6. console ไม่มี error

## เมื่อเสร็จ

- อัปเดต `web/README.md`: โครงไฟล์ CMS (`data-theme="cms"` + `tokens-cms.css`, component ใหม่, variant ที่เพิ่มในตัวเดิม, `admin-layout`, `js/admin/`) และหลักการ "ใช้ตัวเดิม / เพิ่ม variant / สร้างใหม่"
- เขียน handoff ใหม่ `docs/handoff/<วันที่>-cms.md` (ใช้ต่อทุกรอบของ CMS) บันทึก:
  - รอบ 1 เสร็จแล้ว ทำอะไรไป
  - ค่าที่ต่างจาก Figma หรือยังไม่แน่ใจ
  - สิ่งที่ยังไม่ได้ทดสอบ
- อัปเดตตาราง "สถานะปัจจุบันเทียบกับเป้าหมาย" ใน `docs/static-web-structure.md`
- สรุปให้ผู้ใช้: ไฟล์ที่เพิ่มหรือแก้ ทดสอบอะไรผ่าน และอะไรยังไม่ได้ทดสอบ
