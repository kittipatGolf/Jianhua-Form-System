# Jianhua Form System

Repo นี้เป็นส่วน **Frontend** เท่านั้น: HTML + CSS + JavaScript ธรรมดาในโฟลเดอร์ [`web/`](web/README.md) (ไม่มี framework ไม่ต้อง build)
มีทั้งเว็บสมัครเรียนฝั่งผู้ปกครองและหลังบ้าน (CMS ที่ `/admin/`)

Backend (PHP REST API) แยกอยู่ต่างหาก คุยกับ Frontend ผ่าน REST API (JSON) เท่านั้น

## เริ่มต้น

```bash
npm install     # ครั้งแรกครั้งเดียว (มีแค่ eslint สำหรับตรวจโค้ด)
npm run dev     # http://localhost:8000/  (หรือ php -S localhost:8000 -t web)
npm test        # ทดสอบฟังก์ชันใน web/tests
npm run lint
```

หลังบ้าน: http://localhost:8000/admin/ · บัญชีทดสอบโหมด mock `admin` / `1234`

## ทำ UI ก่อน, Backend ทีหลัง

1. ช่วงนี้ `USE_MOCK = true` ใน [`web/assets/js/config.js`](web/assets/js/config.js): ข้อมูลทั้งหมดเก็บใน localStorage ของ browser (ไฟล์แนบเก็บใน IndexedDB)
2. หน้าเว็บเรียกข้อมูลผ่าน [`web/assets/js/api/index.js`](web/assets/js/api/index.js) เสมอ:

   ```js
   import { getApplication } from "../api/index.js";
   const app = await getApplication(id);
   ```

   แต่ละฟังก์ชันสลับเองระหว่าง `api/mock.js` / `api/admin-mock.js` กับ `api/http.js` / `api/admin-http.js` ตาม `USE_MOCK`
   · error ทุกแบบเป็น `ApiError` ที่มีข้อความภาษาไทย

3. เมื่อ PHP พร้อม: ตั้ง `USE_MOCK = false` แล้วให้ web server เดียวกันส่ง `/api/*` ไปที่ PHP (โดเมนเดียวกัน จึงไม่ติด CORS)

## สัญญา API (Frontend ↔ PHP)

ทุก endpoint ตอบ JSON รูปแบบเดียวกัน:

```json
{ "success": true, "data": { }, "message": "optional" }
```

กรณี error ให้ส่ง HTTP status ที่เหมาะสม (400, 401, 404, 422, 500) พร้อม `"success": false` และ `message`

## สำหรับทีม backend

- ไฟล์ไหนคืออะไร (endpoint ทั้งหมด ตัวจำลอง backend ข้อมูลตัวอย่าง รหัส error) และสิ่งที่เปลี่ยนรอบล่าสุด: [web/README.md → สำหรับทีม backend](web/README.md#สำหรับทีม-backend-ไฟล์ไหนคืออะไร)
- โครงฟอร์มที่หลังบ้านสร้าง และสิ่งที่ server ต้องตรวจซ้ำ: [docs/form-schema.md](docs/form-schema.md)
- เรื่องที่ยังรอยืนยันก่อนเปิดใช้งานจริง: [docs/TODO-design.md](docs/TODO-design.md)
