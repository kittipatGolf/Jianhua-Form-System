# Jianhua Form System

| ส่วน | เทคโนโลยี | โฟลเดอร์ |
| --- | --- | --- |
| Frontend | Next.js (App Router) + TypeScript + Tailwind CSS | [`frontend/`](frontend/) |
| Backend | PHP (REST API, JSON) | [`backend/`](backend/) |

Frontend กับ Backend แยกกันอิสระ คุยกันผ่าน REST API (JSON) เท่านั้น

## เริ่มต้น (Frontend)

```bash
cd frontend
npm install
cp .env.example .env.local   # ครั้งแรกครั้งเดียว
npm run dev                  # http://localhost:3000
```

## ทำ UI ก่อน, Backend ทีหลัง

1. ช่วงนี้ตั้ง `NEXT_PUBLIC_USE_MOCK=true` ใน `frontend/.env.local`
2. เรียก API ผ่าน `apiFetch()` ใน [`frontend/src/lib/api.ts`](frontend/src/lib/api.ts) เสมอ พร้อมใส่ข้อมูล `mock`:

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
