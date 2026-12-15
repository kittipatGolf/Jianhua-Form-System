# CMS v2 · ธีม (Bootstrap)

> **ที่มา:** Figma `ydXW5zemx8xO7CGPpBbmHE` · page "09/0 CMS · UI Components (Bootstrap 4)" · node `478-18144`
> **วิธีอ่าน:** คลิกเลือกแต่ละ layer ในแผง Layers แล้วอ่านแผง Properties ด้านขวา (ค่าจริงจาก Figma ไม่ได้กะจากภาพ) · ถอดเมื่อ 2026-12-15
> **หมายเหตุสำคัญ:** หน้า component ตั้งชื่อว่า **Bootstrap 4 (ธีม Limitless)** แต่โปรเจกต์จะใช้ Bootstrap 5 · ตัวแปร SCSS ท้ายไฟล์แปลงเป็นชื่อของ BS5 แล้ว
>
> ค่าที่ไม่ได้อ่านจาก Properties โดยตรงจะเขียนว่า **ประมาณ** กำกับไว้

---

## 1. สี (Figma variables ชุด `color/lt/*`)

ทุกค่าอ่านจากชื่อ variable + hex ใน Properties

| Variable | Hex | ใช้ที่ |
|---|---|---|
| `primary` | `#2196F3` | ปุ่ม primary, ขอบ input ตอน focus, page item active, เส้นใต้แท็บ active, checkbox/radio ที่เลือก |
| `primary-dark` | `#1E88E5` | ตัวอักษร badge primary แบบ subtle |
| `primary-subtle` | `#E3F2FD` | พื้น alert primary, พื้น badge primary subtle |
| `secondary` | `#777777` | (variable มีอยู่ ไม่พบว่าปุ่ม/badge ตัวไหนใช้) |
| `secondary-subtle` | `#F5F5F5` | พื้นปุ่ม light, พื้น input ตอน disabled |
| `success` | `#4CAF50` | ปุ่ม success (ปุ่ม "เพิ่มใหม่", "แก้ไข"), badge success |
| `success-dark` | `#43A047` | ตัวอักษร badge success subtle |
| `success-subtle` | `#E8F5E9` | พื้น alert / badge success subtle |
| `danger` | `#F44336` | ปุ่ม danger ("ลบ"), ขอบ input error, ข้อความ help ตอน error |
| `danger-dark` | `#E53935` | ตัวอักษร badge danger subtle |
| `danger-subtle` | `#FFEBEE` | พื้น alert / badge danger subtle |
| `warning` | `#FF7043` | แถบซ้าย alert warning (สีส้มอมแดง ไม่ใช่เหลืองแบบ Bootstrap) |
| `warning-subtle` | `#FBE9E7` | พื้น alert warning |
| `info` | `#00BCD4` | แถบซ้าย alert info |
| `info-subtle` | `#E0F7FA` | พื้น alert info |
| `white` | `#FFFFFF` | พื้นการ์ด, page header, input, modal, dropdown |
| `bg` | `#F5F5F5` | **พื้นหลังหน้า** (content area) |
| `text` | `#333333` | **ตัวอักษรหลัก** |
| `text-dark-muted` | `#777777` | **ตัวอักษรรอง** (คำอธิบาย, help text, แท็บที่ไม่ได้เลือก) |
| `muted` | `#999999` | placeholder, วันที่บรรทัดที่สองในตาราง, breadcrumb หน้าปัจจุบัน, ตัวเลข pagination, ขอบ checkbox/radio |
| `border` | `#DDDDDD` | **เส้นขอบ** input, การ์ด, เส้นบนแถวตาราง, เส้นใต้ page header, ตัวคั่น dropdown, ตัวอักษร pagination disabled |
| `th-border` | `#B7B7B7` | เส้นล่างหัวตาราง |
| `stripe` | `#FAFAFA` | แถวคู่ของตาราง (striped), พื้น breadcrumb line |
| `pagination-border` | `#EEEEEE` | ขอบ page item |
| `navbar` | `#324148` | **พื้น navbar** |
| `sidebar` | `#263238` | **พื้น sidebar** |
| `sidebar-sub` | `#1F292E` | พื้นเมนูย่อยใน sidebar (เมนูย่อย active ซ้อนชั้นขาว 8%) |
| `active` | `#26A69A` | **พื้นเมนู sidebar ที่เลือก** |

**สีที่ Figma ไม่ได้กำหนดไว้ตรง ๆ** (ไฟล์ไม่มี variable ชื่อ light / dark):
- `light` → ประมาณ `#F5F5F5` (ปุ่ม type `light` ใช้ `secondary-subtle` = `#F5F5F5` + ขอบ `#DDDDDD` + ตัวอักษร `#333333`)
- `dark` → **ไม่มีในดีไซน์** · ถ้าต้องตั้ง ให้ใช้ `#324148` (สี navbar) เป็นค่าประมาณ

**สีตัวอักษรบนพื้นเข้ม:** sidebar / navbar ใช้ `white` ทั้งหมด (หัวกลุ่มเมนู sidebar ก็ใช้ white แต่เป็น Small 12 Regular)

---

## 2. ตัวอักษร

ฟอนต์ทุกตัวคือ **Noto Sans Thai** (อ่านจาก Properties ของ text layer)

Text style ชุด `CMS/*`:

| Style | Size / Line height | Weight | ใช้ที่ |
|---|---|---|---|
| `CMS/Page title · 19 Regular` | 19 / 29 | 400 | หัวเรื่องหน้า (page header) |
| `CMS/Card title · 15 Medium` | 15 / 22 | 500 | หัวการ์ด, หัว modal |
| `CMS/Body · 13 Regular` | 13 / 20 | 400 | **body**, ช่องในฟอร์ม, เซลล์ตาราง, ปุ่มขนาดปกติ, breadcrumb, dropdown |
| `CMS/Body · 13 Medium` | 13 / 20 | 500 | หัวตาราง (th), เมนู sidebar ระดับแรก, แท็บที่เลือก |
| `CMS/Small · 12 Regular` | 12 / 20 | 400 | ปุ่ม sm, help text ใต้ช่อง, หัวกลุ่มเมนู sidebar |
| `CMS/Small · 12 Medium` | 12 / 20 | 500 | (มีใน style ไม่พบว่าใช้ที่ไหนในหน้า component) |
| `CMS/Brand · 18 SemiBold` | 18 / 24 | 600 | ชื่อ "Jianhua School" ใน navbar |
| `CMS/Doc · 32 SemiBold` | 32 / 40 | 600 | หัวข้อในหน้าเอกสาร component เท่านั้น (ไม่ใช่ UI จริง) |

ค่าเพิ่มเติม:
- **Badge**: 11px / line-height 12 · Medium 500 (ไม่ได้ผูก text style)
- **ปุ่ม**: ขนาดปกติใช้ Body 13 Regular · ขนาด sm ใช้ Small 12 Regular (ปุ่มไม่ใช้ตัวหนา)
- Letter spacing 0% ทุก style
- มี text style ชุด `Control/Input 16/150`, `Control/Button 16/150` และ `แบบ A/B/C`, `Heading`, `Body`, `Meta` ในไฟล์ด้วย แต่เป็นของหน้าบ้าน (Tailwind) ไม่ใช่ CMS

---

## 3. ปุ่ม (`CMS/Button`)

คำอธิบายในดีไซน์: "ปุ่มตาม Bootstrap 4 (ธีม Limitless) · สูง 36 / sm 32 · มุมโค้ง 3"

| | default | sm |
|---|---|---|
| ความสูง | **36px** | **33px** (คำอธิบายเขียนว่า 32 แต่ component จริงตั้ง Fixed 33px) |
| padding ซ้าย/ขวา | 14px | 12px |
| padding บน/ล่าง | 0 (ความสูง fixed, จัดกลางแนวตั้ง) | 0 |
| ไอคอน | 14×14 | 12×12 |
| ช่องไฟไอคอน–ข้อความ | 6px | 6px |
| ฟอนต์ | 13/20 Regular | 12/20 Regular |
| radius | **2px** (คำอธิบายเขียน 3 แต่ component จริงตั้ง 2px) | 2px |

Type ที่มี: `primary`, `success`, `danger`, `light`, `outline-primary`, `link` (ไม่มี secondary / warning / info / dark)

| type | พื้น | ขอบ | ตัวอักษร |
|---|---|---|---|
| primary | `#2196F3` | – | white |
| success | `#4CAF50` | – | white |
| danger | `#F44336` | – | white |
| light | `#F5F5F5` | 1px `#DDDDDD` | `#333333` |
| outline-primary | โปร่งใส | 1px `#2196F3` | `#2196F3` |
| link | โปร่งใส | – | `#2196F3` |

- **disabled** = opacity **60%** (ทุก type)
- hover / active / focus: **ไม่มีในดีไซน์**
- ปุ่มในตาราง: "แก้ไข" = success sm + ไอคอน, "ลบ" = danger sm + ไอคอน, ห่างกัน 4px

---

## 4. ช่องกรอก (`CMS/Input`, `CMS/Select`, `CMS/Datepicker`, `CMS/Textarea`)

คำอธิบายในดีไซน์: "ช่องกรอกตาม Bootstrap 4 · สูง 36 · ขอบ #ddd มุม 3 · โฟกัสขอบน้ำเงิน · ผิดพลาดขอบแดง"

| ค่า | |
|---|---|
| ความสูง | **36px** (textarea ตัวอย่างสูง 96px) |
| radius | **3px** |
| ขอบ | 1px `#DDDDDD` |
| padding | ซ้าย/ขวา 14px (textarea บน/ล่าง 8px) |
| ฟอนต์ | 13/20 Regular · ค่าที่กรอก `#333333` · placeholder `#999999` |
| focus | ขอบ 1px `#2196F3` (**ไม่มี** focus shadow/ring ในดีไซน์) |
| error | ขอบ 1px `#F44336` · help text ใต้ช่องเปลี่ยนเป็น `#F44336` |
| disabled | พื้น `#F5F5F5` ขอบ `#DDDDDD` ตัวอักษร `#999999` |
| select | ไอคอน chevron 16×16 ชิดขวา · datepicker ไอคอน calendar 16×16 |

**Form group** (`CMS/Form group`): label → ช่อง → help · ห่างกัน 6px · label มีเครื่องหมาย required · help ใช้ Small 12 `#777777`

**Checkbox / Radio**: กล่อง 18×18 · checkbox radius 2px · radio radius 9px (วงกลม) · ขอบ 1px `#999999` · ที่เลือก: checkbox พื้นและขอบ `#2196F3`, radio ขอบ `#2196F3` พื้นขาว · ช่องไฟกล่อง–ข้อความ 8px · disabled = opacity 50%

---

## 5. การ์ด / Page header / แท็บ

คำอธิบายในดีไซน์: "โครงหน้า CMS · page-header ขาวเส้นล่าง · breadcrumb-line พื้น #fafafa · การ์ดขาวขอบ #ddd มุม 3 เงาบาง"

**Card** (`CMS/Card`)
- พื้นขาว · ขอบ 1px `#DDDDDD` · radius **3px**
- เงา: `0 1px 2px 0 rgba(0,0,0,.05)`
- card header: padding 16px บน/ล่าง · 20px ซ้าย/ขวา · หัวการ์ด Card title 15 Medium
- card body: padding **20px** · ช่องไฟระหว่างลูก 12px
- เส้นคั่น header/body: ไม่ได้อ่านค่า (ประมาณ 1px `#DDDDDD`)

**Page header** (`CMS/Page header`)
- พื้นขาว · เส้นล่าง 1px `#DDDDDD`
- แถวหัวเรื่อง: สูง 93px (ประมาณ, เป็นค่า hug) · padding ซ้าย/ขวา 20px · หัวเรื่อง Page title 19 Regular · ปุ่มหลัก (เช่น "เพิ่มใหม่" success) ชิดขวา
- breadcrumb line: สูง **40px** · พื้น `#FAFAFA` · เส้นบน 1px `#DDDDDD` · padding ซ้าย/ขวา 20px · ไอคอน home 14px · "หน้าแรก" `#333333` · "/" และหน้าปัจจุบัน `#999999`

**Tabs** (`CMS/Tab item`)
- สูง **44px** · padding ซ้าย/ขวา 16px
- active: เส้นล่าง **2px** `#2196F3` · ตัวอักษร 13 Medium `#333333`
- ไม่ได้เลือก: 13 Regular `#777777` ไม่มีเส้น

---

## 6. ตาราง / Pagination

คำอธิบายในดีไซน์: "ตาราง table-striped · หัวตาราง Medium เส้นล่าง #b7b7b7 · แถวเส้นบน #ddd · padding 12/20"

- เซลล์: padding **12px บน/ล่าง · 20px ซ้าย/ขวา** · ฟอนต์ 13/20
- หัวตาราง: พื้นขาว · 13 **Medium** `#333333` · เส้นล่าง 1px `#B7B7B7`
- แถว: เส้นบน 1px `#DDDDDD` · แถวคู่พื้น `#FAFAFA`
- ชนิดเซลล์: text · two-line (บรรทัดสอง `#999999` เช่น "6 ธ.ค. 2569 เวลา 15:15 น.") · badge · visibility (ไอคอนตา + วันที่) · actions (แก้ไข/ลบ)

**Pagination** (`CMS/Pagination`)
- page item: **34×34** (ปุ่มลูกศร ‹ › กว้าง 31) · padding ซ้าย/ขวา 12px · ขอบ 1px `#EEEEEE` · radius 0 (ติดกันเป็นแถบ)
- ปกติ: พื้นขาว ตัวเลข `#999999`
- active: พื้นและขอบ `#2196F3` ตัวเลขขาว
- disabled: พื้นขาว ตัวอักษร `#DDDDDD`

---

## 7. Badge (`CMS/Badge`)

คำอธิบายในดีไซน์: "สถานะในตาราง · solid ใช้กับสถานะหลัก, subtle ใช้กับสถานะรอง"

- สูง **20px** · padding 4px บน/ล่าง · 6px ซ้าย/ขวา · radius **2px**
- ฟอนต์ 11px / 12 · Medium 500
- type: primary, success, danger, warning, (และอื่นตามสีหลัก) × style solid / subtle
- solid: พื้นสีหลัก ตัวอักษรขาว · subtle: พื้น `*-subtle` ตัวอักษร `*-dark` (เช่น success subtle = พื้น `#E8F5E9` ตัวอักษร `#43A047`)

---

## 8. Alert (`CMS/Alert`)

คำอธิบายในดีไซน์: "แจ้งเตือนในหน้า · แถบซ้าย 3px + พื้นอ่อน · ปิดได้"

- radius **3px** · padding 12px บน/ล่าง · 16px ซ้าย/ขวา · ช่องไฟ 12px
- **เส้นซ้ายอย่างเดียว 3px** สีหลักของ type · พื้นสี `*-subtle`
- โครง: ไอคอน 18×18 → เนื้อหา (หัวข้อ + ข้อความ ห่างกัน 2px) → ปุ่มปิด × 16×16
- props: `Show title`, `Dismissible`
- type: info, success, warning, danger, primary

---

## 9. Modal / Dropdown

คำอธิบายในดีไซน์: "ป๊อปอัปยืนยันและเมนูผู้ใช้ · modal กว้าง 500 มุม 3 · ปุ่มยกเลิกเป็น link ปุ่มหลักอยู่ขวา"

**Modal** (`CMS/Modal`)
- กว้าง **500px** · radius **3px** · พื้นขาว · ไม่มีขอบ
- เงา: `0 4px 16px 0 rgba(0,0,0,.20)`
- header: padding 16px บน/ล่าง · 20px ซ้าย/ขวา (หัว modal ประมาณ Card title 15 Medium)
- body: padding 4px บน/ล่าง · 20px ซ้าย/ขวา
- footer: padding 16px บน/ล่าง · 20px ซ้าย/ขวา · ช่องไฟปุ่ม 8px · **ปุ่มยกเลิก = link · ปุ่มหลักอยู่ขวา**
- type: `default` (ปุ่มหลัก primary) / `danger` (ปุ่มหลัก danger)
- เส้นคั่น header/footer: ไม่มีในดีไซน์
- สีพื้นหลังทึบ (backdrop): ไม่มีในดีไซน์

**Dropdown** (`CMS/Dropdown menu`)
- กว้าง 200px · radius 3px · ขอบ 1px `#DDDDDD` · padding 8px บน/ล่าง
- เงา: `0 2px 8px 0 rgba(0,0,0,.10)`
- item: สูง **36px** · padding ซ้าย/ขวา 16px · ไอคอน 16px ห่างข้อความ 10px · ตัวอักษร 13 Regular `#333333`
- ตัวคั่น: เส้น 1px `#DDDDDD` (item สูงรวม 9px)
- เมนูผู้ใช้: โปรไฟล์ · เปลี่ยนรหัสผ่าน · — · ออกจากระบบ

---

## 10. Navbar / Sidebar / โครงหน้า

คำอธิบายในดีไซน์: "โครงหลังบ้านแบบ Limitless · navbar #324148 สูง 56 · sidebar #263238 กว้าง 270 · เมนูที่เลือกพื้น #26A69A"

**Navbar** (`CMS/Navbar`)
- สูง **56px** · พื้น `#324148` · padding ซ้าย/ขวา 20px
- brand: กว้าง 250px · โลโก้โรงเรียน 24×24 + "Jianhua School" (Brand 18 SemiBold ขาว) ห่างกัน 10px
- ปุ่มย่อ/ขยาย sidebar: ไอคอน menu 20px (ถัดจาก brand)
- ขวา: เมนูผู้ใช้ = avatar วงกลม 34×34 พื้นขาว + ชื่อ (13 Regular ขาว) + chevron-down 14px · ห่างกัน 10px

**Sidebar** (`CMS/Sidebar`)
- กว้าง **270px** · พื้น `#263238` · padding บน 8px
- ทุกแถวสูง **44px** · padding 12px บน/ล่าง · 20px ซ้าย/ขวา
- ชนิดแถว:
  - `header` (หัวกลุ่ม): Small 12 Regular ขาว · ไม่มีไอคอน
  - `item`: bullet/ไอคอน 16px + ข้อความ 13 **Medium** ขาว · ห่าง 8px
  - `item-parent`: เหมือน item + chevron 14px ชิดขวา
  - `sub` (เมนูย่อย): พื้น `#1F292E` · padding ซ้าย **48px** · 13 Regular ขาว · ไม่มีไอคอน
- active: item พื้น `#26A69A` · sub active พื้น `#1F292E` ซ้อนขาว 8%
- เมนูทั้งหมดดูที่ `screens.md` ส่วน Layout

**โครงหน้า** (กรอบตัวอย่าง "หน้ารายการข่าว กว้าง 1748")
- navbar เต็มความกว้างด้านบน → ใต้ลงมาเป็น sidebar 270 ซ้าย + content wrapper ขวา
- พื้น content: `#F5F5F5`
- padding ของ content: ดูจากหน้าจอจริงใน screens.md (ประมาณ 20px)

---

## 11. เงา (Effect styles)

| Style | ค่า |
|---|---|
| Card (ไม่ได้ผูก style) | `0 1px 2px 0 rgba(0,0,0,.05)` |
| Dropdown | `0 2px 8px 0 rgba(0,0,0,.10)` |
| Modal | `0 4px 16px 0 rgba(0,0,0,.20)` |
| `Elevation/1 · Raised`, `Elevation/2 · Overlay`, `Focus/Ring` | effect style ของหน้าบ้าน ไม่ได้ใช้ใน component CMS · ไม่ได้อ่านค่า |

---

## 11b. ค่าที่หน้าจอจริงใช้นอกชุด `color/lt/*`

หน้าจอใน page 09d ไม่ได้ใช้แต่ component CMS อย่างเดียว · มีบางจุดที่ใช้ variable ชุดอื่น (บางตัวมาจากชุดหน้าบ้าน) · ตอนทำจริงควรรวบให้เหลือชุดเดียว ส่วนนี้จดไว้ให้รู้ว่าค่าจริงในดีไซน์เป็นอย่างไร

| ค่า | ใช้ที่ | variable / ที่มา |
|---|---|---|
| `#384850` | พื้นทั้งจอของหน้า login (A01) | `login-bg` |
| `#CED4DA` | ขอบ input ของหน้า login | `input-border` (ค่า Bootstrap ตั้งต้น) |
| `#DC3545` | ปุ่ม "เข้าสู่ระบบ" | `bs-danger` (แดง Bootstrap · ไม่ใช่ danger ของ CMS `#F44336`) |
| input/ปุ่ม สูง 40 radius 4 | หน้า login | ต่างจาก component CMS (36 / radius 2–3) |
| `#FFFFFF` | พื้นการ์ดบางใบใน A07c / A08 | `surface` (ชุดหน้าบ้าน) |
| `#F1F3F5` | พื้นกรอบตัวอย่างใน N60 | `surface-muted` (ชุดหน้าบ้าน) |
| `#5C636A` | ข้อความรองบางจุดใน A07c / A08 | `text-muted` (ชุดหน้าบ้าน · ต่างจาก `#777777`) |
| `#DDDDDD` | ขอบช่องกรอกบางตัว | `border-field` (ค่าเท่ากับ border ของ CMS) |
| `#B7B7B7` / `#FAFAFA` | เส้นใต้หัวตาราง / แถว striped | `table/th-border` / `table/stripe` (ค่าเท่ากับชุด CMS แต่ชื่อ variable ต่างกัน) |
| `#007AFF` / `#CFD4D9` | ขอบการ์ดตัวเลือกแบบ radio ที่เลือกอยู่ / ไม่ได้เลือก (A07c) | ไม่ใช่ primary `#2196F3` ของ CMS |
| `#DEE3E5` | เส้นคั่นใน C02 และกล่องเงื่อนไขใน N70 | ไม่ได้อยู่ในชุด CMS |
| radius 6 / 8 | กล่องเงื่อนไขและ chip (6) · modal C02 (8) | ต่างจาก modal CMS (3) |
| modal กว้าง 560 / 600 | A04b, A07c (560) · C02 (600) | component CMS/Modal กว้าง 500 |
| ปุ่ม `ghost` | ปุ่ม "เปลี่ยน" / "ลบ" ของ QR Code ใน A08 | component ของหน้าบ้าน |

---

## 12. ตัวแปร SCSS (Bootstrap 5)

```scss
// ===== CMS v2 · Bootstrap 5 overrides =====
// ที่มา: Figma 09/0 CMS · UI Components (ธีม Limitless) · ดู docs/design/cms-v2/theme.md

// --- สีหลัก ---
$primary:   #2196F3;
$secondary: #777777;
$success:   #4CAF50;
$danger:    #F44336;
$warning:   #FF7043;
$info:      #00BCD4;
$light:     #F5F5F5;  // ประมาณ: จากปุ่ม type light
$dark:      #324148;  // ประมาณ: ไม่มีในดีไซน์ ใช้สี navbar

// --- สีเฉพาะของ CMS (ใช้ใน component ที่เขียนเอง) ---
$cms-bg:                #F5F5F5;
$cms-navbar-bg:         #324148;
$cms-sidebar-bg:        #263238;
$cms-sidebar-sub-bg:    #1F292E;
$cms-sidebar-active-bg: #26A69A;
$cms-text-muted:        #777777;  // text-dark-muted
$cms-placeholder:       #999999;  // muted
$cms-th-border:         #B7B7B7;
$cms-stripe:            #FAFAFA;
$cms-pagination-border: #EEEEEE;
$cms-primary-subtle:    #E3F2FD;
$cms-success-subtle:    #E8F5E9;
$cms-danger-subtle:     #FFEBEE;
$cms-warning-subtle:    #FBE9E7;
$cms-info-subtle:       #E0F7FA;
$cms-primary-dark:      #1E88E5;
$cms-success-dark:      #43A047;
$cms-danger-dark:       #E53935;

// --- พื้นและตัวอักษร ---
$body-bg:             $cms-bg;
$body-color:          #333333;
$body-secondary-color: $cms-text-muted;
$border-color:        #DDDDDD;
$link-color:          $primary;

// --- ตัวอักษร ---
$font-family-sans-serif: "Noto Sans Thai", system-ui, -apple-system, "Segoe UI", sans-serif;
$font-family-base:    $font-family-sans-serif;
$font-size-root:      null;
$font-size-base:      0.8125rem;  // 13px (ถ้า html = 16px)
$font-size-sm:        0.75rem;    // 12px
$font-size-lg:        0.9375rem;  // 15px (card title)
$line-height-base:    1.5385;     // 20/13
$font-weight-normal:  400;
$font-weight-medium:  500;
$font-weight-semibold: 600;
$headings-font-weight: 400;
$h1-font-size:        1.1875rem;  // 19px page title
$h5-font-size:        0.9375rem;  // 15px card title

// --- มุมโค้ง ---
$border-radius:       3px;   // input, card, modal, dropdown, alert
$border-radius-sm:    2px;   // ปุ่ม, badge, checkbox
$border-radius-lg:    3px;
$border-width:        1px;

// --- ปุ่ม ---
$btn-font-size:       $font-size-base;   // 13px
$btn-font-size-sm:    $font-size-sm;     // 12px
$btn-font-weight:     400;
$btn-padding-x:       14px;
$btn-padding-y:       7px;    // (36 - 20 - 2) / 2 = 7 → สูง 36
$btn-padding-x-sm:    12px;
$btn-padding-y-sm:    5.5px;  // ประมาณ: ให้สูง 33 ตาม component (คำอธิบายเขียน 32)
$btn-line-height:     $line-height-base;
$btn-border-radius:   $border-radius-sm;
$btn-border-radius-sm: $border-radius-sm;
$btn-disabled-opacity: .6;
$btn-box-shadow:      none;
$btn-focus-box-shadow: none;  // ไม่มีในดีไซน์

// --- ช่องกรอก ---
$input-height:            36px;
$input-padding-x:         14px;
$input-padding-y:         7px;    // (36 - 20 - 2) / 2
$input-font-size:         $font-size-base;
$input-line-height:       $line-height-base;
$input-color:             #333333;
$input-bg:                #FFFFFF;
$input-border-color:      #DDDDDD;
$input-border-width:      1px;
$input-border-radius:     3px;
$input-placeholder-color: #999999;
$input-disabled-bg:       #F5F5F5;
$input-disabled-color:    #999999;
$input-focus-border-color: $primary;
$input-focus-box-shadow:  none;    // ดีไซน์มีแค่เปลี่ยนสีขอบ
$input-btn-focus-width:   0;
$form-label-margin-bottom: 6px;
$form-text-margin-top:    6px;
$form-text-font-size:     $font-size-sm;
$form-text-color:         $cms-text-muted;
$form-feedback-invalid-color: $danger;
$form-check-input-width:  18px;    // 18px / 13px ≈ 1.385em
$form-check-input-border: 1px solid #999999;
$form-check-input-border-radius: 2px;
$form-check-input-checked-bg-color: $primary;
$form-check-input-checked-border-color: $primary;
$form-check-input-disabled-opacity: .5;
$form-check-label-disabled-opacity: .5;
$form-select-indicator-padding: 2.25rem; // ประมาณ: chevron 16px + padding 14px

// --- การ์ด ---
$card-border-color:   #DDDDDD;
$card-border-radius:  3px;
$card-box-shadow:     0 1px 2px 0 rgba(0, 0, 0, .05);
$card-cap-bg:         #FFFFFF;
$card-cap-padding-y:  16px;
$card-cap-padding-x:  20px;
$card-spacer-y:       20px;
$card-spacer-x:       20px;
$card-title-spacer-y: 0;

// --- Modal ---
$modal-md:                500px;
$modal-content-border-width: 0;
$modal-content-border-radius: 3px;
$modal-content-box-shadow-xs: 0 4px 16px 0 rgba(0, 0, 0, .20);
$modal-content-box-shadow-sm-up: 0 4px 16px 0 rgba(0, 0, 0, .20);
$modal-header-padding-y:  16px;
$modal-header-padding-x:  20px;
$modal-inner-padding:     20px;   // body: ดีไซน์ใช้ 4px บน/ล่าง 20px ซ้าย/ขวา
$modal-footer-margin-between: 8px;
$modal-header-border-width: 0;
$modal-footer-border-width: 0;

// --- Dropdown ---
$dropdown-min-width:      200px;
$dropdown-padding-y:      8px;
$dropdown-border-color:   #DDDDDD;
$dropdown-border-radius:  3px;
$dropdown-box-shadow:     0 2px 8px 0 rgba(0, 0, 0, .10);
$dropdown-item-padding-x: 16px;
$dropdown-item-padding-y: 8px;    // สูง 36 = 20 + 8 + 8
$dropdown-divider-margin-y: 4px;  // ตัวคั่นสูงรวม 9px
$dropdown-link-color:     #333333;

// --- Badge ---
$badge-font-size:     11px;
$badge-font-weight:   500;
$badge-padding-y:     4px;
$badge-padding-x:     6px;
$badge-border-radius: 2px;

// --- Alert ---
$alert-padding-y:     12px;
$alert-padding-x:     16px;
$alert-border-radius: 3px;
$alert-border-width:  0;    // ใช้เส้นซ้าย 3px เขียนเอง: border-left: 3px solid var(--bs-<type>)

// --- ตาราง ---
$table-cell-padding-y:    12px;
$table-cell-padding-x:    20px;
$table-color:             #333333;
$table-border-color:      #DDDDDD;
$table-striped-bg:        #FAFAFA;
$table-striped-order:     even;
$table-th-font-weight:    500;
$table-group-separator-color: #B7B7B7;  // เส้นล่างหัวตาราง

// --- Pagination ---
$pagination-padding-x:    12px;
$pagination-padding-y:    7px;   // สูง 34
$pagination-color:        #999999;
$pagination-border-color: #EEEEEE;
$pagination-border-radius: 0;
$pagination-active-bg:    $primary;
$pagination-active-border-color: $primary;
$pagination-disabled-color: #DDDDDD;
$pagination-disabled-border-color: #EEEEEE;

// --- Tabs ---
$nav-link-padding-x:      16px;
$nav-link-padding-y:      12px;  // สูง 44
$nav-link-color:          $cms-text-muted;
$nav-tabs-border-width:   0;
$nav-underline-border-width: 2px;  // ใช้ .nav-underline ของ BS5.3
$nav-underline-link-active-color: #333333;

// --- Breadcrumb ---
$breadcrumb-bg:           $cms-stripe;
$breadcrumb-divider-color: #999999;
$breadcrumb-active-color: #999999;
$breadcrumb-margin-bottom: 0;

// --- Layout (ค่าเฉพาะ CMS) ---
$cms-navbar-height:       56px;
$cms-sidebar-width:       270px;
$cms-sidebar-item-height: 44px;
$cms-sidebar-item-padding-x: 20px;
$cms-sidebar-sub-padding-left: 48px;
$cms-page-header-padding-x: 20px;
$cms-breadcrumb-height:   40px;
```
