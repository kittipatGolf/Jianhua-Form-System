# Form schema สำหรับระบบรับสมัคร

ไฟล์อ้างอิงจริงอยู่ที่ `web/assets/js/form-engine/schema.js` และใช้ร่วมกันระหว่าง CMS, preview และฟอร์มผู้ปกครองเมื่อเปิด `USE_FORM_SCHEMA`.

## โครงสร้าง

```text
form { id, name, status, version, updatedAt, steps[], conditions[] }
step { id, title, fixed?, sections[] }
section { id, title, description, items[] }
item = field | group            (เรียงตามที่ผู้ปกครองเห็น ช่องกับ Group ปนกันได้)
group { kind: "group", id, title, fields[] }
field { id, type, label, help, required, core?, settings{} }
condition { id, sourceFieldId, value, action, targets[] }
```

- `status`: `draft`, `published` หรือ `locked`
- `action`: `show` หรือ `optional`
- id ทุกระดับต้องไม่ซ้ำในฟอร์ม และ `field.id` ต้องคงเดิมตลอดอายุฟอร์มเพื่อให้ข้อมูลใบสมัคร/ร่างเก่าเปิดต่อได้
- `core: true` หมายถึงช่องหลักของระบบ ลบไม่ได้และแก้ชนิดไม่ได้
- `fixed: true` ใช้กับขั้นชำระเงินและมอบตัว ซึ่งย้ายหรือลบไม่ได้
- `section.items` เป็นรายการเดียว หลังบ้านและฝั่งผู้ปกครองวาดตามลำดับนี้เหมือนกัน · Group แยกจากช่องด้วย `kind: "group"` · Group ซ้อน Group ไม่ได้
- ข้อมูลรุ่นเก่าที่เก็บ `fields[]` กับ `groups[]` แยกกัน ถูกแปลงเป็น `items` ตอนอ่าน (`normalizeFormSchema()` เรียกใน `api/index.js`: ช่องก่อน แล้วตามด้วย Group ตามที่ผู้ปกครองเคยเห็น) · backend จะได้รูปแบบ `items` เมื่อบันทึกครั้งถัดไป
- ช่องอัปโหลดไฟล์ที่แอดมินเพิ่มเองและ `settings.maxFiles > 1` เก็บค่าเป็น array ของ FileRef · ช่องหลัก (`core`) เก็บ FileRef เดียวเสมอ
- ช่องอัปโหลดรูป (`image`) แนบได้ทีละ 1 รูปเสมอ เก็บ FileRef เดียว (ไม่มี `maxFiles` · ฟอร์มเก่าที่มีค่านี้ไม่ถูกนำมาใช้)
- ช่องใน `targets` ต้องอยู่หลัง `sourceFieldId` ตามลำดับการแสดงผล

## ชนิดช่อง

มี 22 ชนิดตาม `FIELD_TYPES`: ข้อความสั้น/ยาว, ตัวเลข, วันที่, เวลา, dropdown, เลือกหนึ่ง/หลายข้อ, ใช่–ไม่ใช่, โทรศัพท์, อีเมล, ไฟล์, รูป, ลายเซ็น, ยอมรับเงื่อนไข, หัวข้อ/คำอธิบาย และชุดสำเร็จรูป 6 ชุด (ชื่อ, วันเกิด, เลขบัตร, ที่อยู่, เชื้อชาติฯ, ระดับชั้น)

ค่าเริ่มต้นรวมไว้ใน `FIELD_DEFAULTS`: 100/500 ตัวอักษร, ไฟล์ 5 MB สูงสุด 3 ไฟล์, รูปทีละ 1 รูป (ตั้งจำนวนไม่ได้) และเวลา 08:00–17:00. Backend ควรตรวจซ้ำทุกค่า ไม่เชื่อ validation จาก browser.

## Contract ที่ทีม PHP ต้องรองรับ

- รับ/คืน JSON schema โดยไม่เปลี่ยน id หรือลำดับ array
- ตรวจ schema ด้วยกฎเดียวกับ `validateFormSchema()` และคืน validation error ที่ระบุ path
- ใช้ version หรือ ETag ป้องกันการเขียนทับเมื่อพร้อมทำ concurrent editing; mock ปัจจุบันใช้ last write wins ตามค่าเริ่มต้นของโครงการ
- เก็บ schema snapshot หรือ `formId`+`version` ไว้กับใบสมัคร เพื่อเปิดข้อมูลเก่าได้แม้มีการเผยแพร่เวอร์ชันใหม่
