# แผนโครงสร้างเว็บ HTML, CSS และ JavaScript

อัปเดต 16 ธันวาคม 2569: หน้าเว็บผู้สมัครและ CMS (A–J) อยู่ใน `web/` แล้ว (โหมด mock) · ฟอร์มผู้สมัครสร้างจาก schema ได้เมื่อเปิด `USE_FORM_SCHEMA` (ค่าตั้งต้นยังใช้โค้ดรายขั้น) · ลบ `src/` (Next.js) ออกแล้ว ทดสอบย้ายมาที่ `web/tests/` · สถานะละเอียดดู `docs/handoff/2026-12-16-cms.md`

## โครงสร้างเป้าหมาย

```text
web/                                # document root ของเว็บเซิร์ฟเวอร์
├─ index.html
├─ apply/
│  ├─ index.html                    # เริ่มสมัคร / เตรียมเอกสาร
│  ├─ form.html                     # ?step=<step-id> อ่านฟอร์มที่เผยแพร่
│  ├─ review.html
│  ├─ payment.html
│  ├─ agreement.html                # มอบตัวหลังผ่านขั้นชำระเงินตาม flow ปัจจุบัน
│  ├─ done.html
│  └─ print.html
├─ admin/
│  ├─ login.html
│  ├─ index.html                    # ภาพรวม ถ้ายังคงใช้งาน
│  ├─ applications.html
│  ├─ application.html              # ?id=<application-id>
│  ├─ rounds.html
│  ├─ round.html                    # ?year=<academic-year>
│  ├─ forms.html
│  ├─ form-edit.html                # ?id=<form-id> พร้อมแท็บขั้นตอน/เงื่อนไข
│  ├─ form-preview.html             # ?id=<form-id>&step=<step-id>
│  ├─ content.html
│  └─ users.html
└─ assets/
   ├─ components/               # UI กลางทั้งผู้สมัครและ CMS · 1 component = 1 โฟลเดอร์ (<ชื่อ>.js + <ชื่อ>.css)
   │  ├─ components.css         # รวม @import CSS ของทุก component (หน้า HTML ลิงก์ไฟล์นี้)
   │  ├─ ui/                    # button input select modal toast stepper … (+ table tabs ของ CMS)
   │  ├─ form/                  # field file-upload signature-field review-section …
   │  └─ layouts/               # public-layout (+ admin-layout ของ CMS)
   ├─ css/
   │  ├─ tokens.css                # สี ฟอนต์ ขนาด มุมโค้ง เงา
   │  ├─ fonts.css
   │  ├─ base.css
   │  ├─ public.css
   │  ├─ admin.css
   │  └─ print.css
   ├─ js/
   │  ├─ config.js                 # USE_MOCK, API_BASE เท่านั้น
   │  ├─ content.js                # ข้อความตามปีการศึกษา
   │  ├─ messages.js               # ข้อความแจ้งข้อผิดพลาด
   │  ├─ api/
   │  │  ├─ index.js               # ทางเข้าเดียวของทุกหน้า สลับ mock/http
   │  │  ├─ client.js              # fetch, session cookie, error กลาง
   │  │  ├─ public.js              # ใบสมัคร รอบ ตัวเลือก เนื้อหา ไฟล์
   │  │  ├─ admin.js               # login ใบสมัคร รอบ ฟอร์ม ผู้ใช้
   │  │  └─ mock/                  # adapter และข้อมูลจำลอง
   │  ├─ lib/                      # ฟังก์ชันล้วน: dom.js icons.js วัน ที่อยู่ เลขบัตร ไฟล์ CSV ร่าง
   │  ├─ form-engine/
   │  │  ├─ schema.js              # ตรวจ schema/version และชนิดช่อง
   │  │  ├─ render.js              # schema → DOM ใช้ร่วมกันทุกหน้า
   │  │  ├─ conditions.js          # แสดง/ซ่อน และ required ตามคำตอบ
   │  │  ├─ collect.js             # อ่านค่า ตรวจ และคืน error รายช่อง
   │  │  └─ store.js               # เก็บสถานะฟอร์มระหว่างการกรอก
   │  └─ pages/
   │     ├─ home.js
   │     ├─ apply/                  # 1 module ต่อ 1 หน้า HTML
   │     └─ admin/                  # guard, login และ 1 module ต่อ 1 หน้า HTML
   ├─ data/                        # provinces.json, prefixes.json ถ้า API ไม่จัดส่ง
   ├─ fonts/
   └─ img/
```

## ขอบเขตแต่ละชั้น

- HTML เป็นโครงหน้าและจุด mount; CSS อยู่ในไฟล์กลางตามหน้าที่; JavaScript ใช้ ES modules โดยไม่ต้อง build
- `pages/` คุมเหตุการณ์ของหน้าและเรียก `api/index.js`; `ui/` สร้างหน้าตาโดยไม่เรียก API; `lib/` ไม่แตะ DOM
- `form-engine/` ใช้ schema รุ่นเดียวกันในหน้า `apply/form.html`, ตัวแก้ไข และตัวอย่างของ CMS; schema ระบุ `id`, version, steps, sections, groups, fields, options, validation และ conditions
- ใช้รหัสช่อง (`field.id`) คงที่ตลอดอายุฟอร์ม เพื่อให้ใบสมัครเดิมเปิดย้อนหลังได้; เมื่อเผยแพร่แล้วให้เก็บ snapshot ของ schema ที่ใบสมัครนั้นใช้
- ฝั่ง PHP เป็นผู้ตรวจข้อมูลและสิทธิ์อีกครั้ง รวมถึงเก็บ session ใน cookie ที่ตั้งค่า `HttpOnly`; `admin/guard.js` ใช้พาไปหน้า login เพื่อประสบการณ์ใช้งานเท่านั้น
- เว็บเซิร์ฟเวอร์ต้องตั้ง `web/` เป็น document root และส่ง `/api/*` ไป PHP เมื่อ `USE_MOCK = false`; ไม่พึ่ง rewrite ของ Next.js
- ปัจจุบันทรัพยากรอยู่ที่ `web/images/` และ `web/mock/`; หากย้ายภาพไป `assets/img/` ต้องแก้ path ใน HTML, CSS, JS และข้อมูลจำลองพร้อมกัน

## สถานะปัจจุบันเทียบกับเป้าหมาย

| ส่วน | สถานะ |
| --- | --- |
| `index.html` และ `apply/*.html` 7 หน้า | มีไฟล์ครบ 8 หน้า รวมหน้าแรก |
| `admin/*.html` | หน้า CMS ครบตามสเปก v2 (login, ใบสมัคร, รอบ, ฟอร์ม, preview, เนื้อหา, ผู้ใช้) |
| CSS กลาง | มี `tokens.css`, `tokens-cms.css`, `fonts.css`, `base.css`, `pages.css`, `admin.css` และ CSS ราย component; ยังไม่ได้แยก `public.css`/`print.css` (CSS ตอนพิมพ์อยู่ใน `public-layout.css`) |
| API ผู้สมัคร | มี `api/index.js`, `http.js`, `mock.js`; ค่าเริ่มต้น `USE_MOCK = true`; endpoint PHP ยังต้องยืนยัน |
| รากฐาน CMS แบบ HTML | มีธีม `data-theme="cms"`, component พื้นฐาน, `admin-layout`, route/menu/content กลาง และ dev UI; API, guard และหน้าจริงยังไม่มี |
| ฟอร์มจาก schema กลาง | ยังไม่มี; `apply/step-views.js` เขียน 4 ขั้นไว้ในโค้ด |
| ชนิดช่อง 22 ชนิด | ครบใน `form-engine/` (ตัวแก้ฟอร์มและ renderer) |
| ข้อมูล `assets/data/*.json` | ยังไม่มี; ตัวเลือกบางส่วนอยู่ใน `api/mock-data.js` |
| ฟอนต์ | ทั้งฝั่ง user และ CMS ใช้ Kanit ชุดเดียวกันใน `web/assets/fonts/` ตามข้อกำหนดเจ้าของงาน (แม้ Figma CMS ใช้ Noto Sans Thai) |

## ลำดับทำงาน

1. **หน้าบ้าน:** กำหนดสัญญา schema และ API ร่วมกับ CMS; ย้าย 4 ขั้นจาก `step-views.js` เข้าฟอร์ม schema; ทำ renderer, conditions, validation และตัวอย่างชนิดช่องให้ครบ 22 ชนิด; รักษาเส้นทางและข้อมูลร่างเดิม
2. **หลังบ้าน:** ย้าย login, รายการและรายละเอียดใบสมัคร, รอบ, ฟอร์ม, preview, เนื้อหา, ผู้ใช้ ไป `web/admin/`; รวมงานตรวจสลิปและมอบตัวใน A03/A04 ตามสเปก CMS v2; ใช้ component และ form-engine กลาง
3. **เชื่อม PHP และตรวจรับ:** ยืนยัน endpoint, รูปแบบ JSON/multipart, session, การเผยแพร่และ version ของฟอร์ม; ทดสอบสมัครจริงตั้งแต่เริ่มจนจบ, เปิดใบสมัครเก่า, สิทธิ์ CMS, อัปโหลด, พิมพ์ และหน้าจอมือถือ

ลบ `src/` (Next.js) และ `public/` ออกแล้วเมื่อ 16 ธันวาคม 2569 · ชุดทดสอบย้ายมาที่ `web/tests/` · ถ้าต้องดูโค้ดเดิมให้ดูจากประวัติ git
