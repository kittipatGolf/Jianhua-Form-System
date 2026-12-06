# Jianhua Form System

Repo นี้เป็นส่วน **Frontend** เท่านั้น: Next.js (App Router) + TypeScript + Tailwind CSS

Backend (PHP REST API) แยกอยู่ต่างหาก คุยกับ Frontend ผ่าน REST API (JSON) เท่านั้น

## เริ่มต้น

```bash
npm install
cp .env.example .env.local   # ครั้งแรกครั้งเดียว
npm run dev                  # http://localhost:3000
```

## ทำ UI ก่อน, Backend ทีหลัง

1. ช่วงนี้ตั้ง `NEXT_PUBLIC_USE_MOCK=true` ใน `.env.local`
2. เรียก API ผ่าน `apiFetch()` ใน [`src/lib/api.ts`](src/lib/api.ts) เสมอ พร้อมใส่ข้อมูล `mock`:

   ```ts
   const forms = await apiFetch<Form[]>("/forms", { mock: mockForms });
   ```

3. เมื่อ PHP พร้อม: ตั้ง `NEXT_PUBLIC_USE_MOCK=false` และ `PHP_API_URL=http://localhost:8000`
   แล้ว restart `npm run dev`. Next.js จะ proxy `/api/*` ไปที่ PHP ให้ (ไม่ติด CORS)

## สัญญา API (Frontend ↔ PHP)

ทุก endpoint ตอบ JSON รูปแบบเดียวกัน:

```json
{ "success": true, "data": { }, "message": "optional" }
```

กรณี error ให้ส่ง HTTP status ที่เหมาะสม (400, 401, 404, 422, 500) พร้อม `"success": false` และ `message`
