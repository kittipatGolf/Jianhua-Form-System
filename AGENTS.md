<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## UI ของระบบรับสมัคร (ชุด component กลาง)

- ทุกหน้าใช้ component จาก `src/components/ui`, `src/components/form` และ `src/components/layouts` เท่านั้น ถ้ายังไม่มีตัวที่ต้องการ ให้เพิ่มเข้าโฟลเดอร์เหล่านี้ก่อน ห้ามสร้าง UI แยกในหน้า ดูตัวอย่างการใช้ทุกตัวได้ที่ `/dev/ui` (เปิดได้เฉพาะ development) และเพิ่มตัวอย่างที่นั่นทุกครั้งที่เพิ่ม component
- ห้าม hard-code สี ขนาดตัวอักษร มุมโค้ง หรือเงา ให้ใช้ token จาก `src/styles/tokens.css` ผ่าน class ของ Tailwind เช่น `bg-primary`, `text-body`, `rounded-card` (สีตั้งต้นของ Tailwind ถูกปิดไว้แล้ว)
- ข้อความที่เปลี่ยนตามปีการศึกษาอยู่ใน `src/lib/content.ts` และข้อความ error อยู่ใน `src/lib/validation/messages.ts`

## โครงโฟลเดอร์และชั้นของโค้ด

- `src/components/` = UI ล้วน ห้ามมี logic ธุรกิจ ห้ามเรียก `src/api`
- `src/app/_components/` = ชิ้นที่รู้เรื่องธุรกิจและใช้มากกว่า 1 ฟีเจอร์ · `src/app/<feature>/_components/` = ใช้เฉพาะในฟีเจอร์นั้น
- `src/api/` = ฟังก์ชันที่หน้าเว็บเรียก (สลับ `_mock/` / `_http/` ด้วย `NEXT_PUBLIC_USE_MOCK`) · `src/app/api/` = route handler (ตอนนี้มี `/api/admin/session` เก็บ session ของ CMS ใน cookie httpOnly · ฝั่ง server เรียก backend ผ่าน `@/api/server`)
- `src/api/_http` ทุกตัวเรียกผ่าน `request()` ใน `_http/client.ts`: ใน browser เรียก `/api/*` ซึ่ง next.config rewrite ไป `PHP_API_URL` จึงไม่ติด CORS (ฝั่ง server เรียก `PHP_API_URL` ตรง เพราะ fetch ฝั่ง server ใช้ path แบบ `/api` ไม่ได้และไม่มีเรื่อง CORS) · ถ้าในอนาคตเพิ่ม route handler ใน `src/app/api/` (เช่น session ของ CMS) Next จะใช้ route handler ก่อน rewrite ให้ตั้งชื่อ path ไม่ให้ชนกับ endpoint ของ PHP
- หน้าเว็บห้าม import จาก `src/mock` หรือ `src/api/_mock`, `src/api/_http` โดยตรง ต้องผ่าน `@/api` เท่านั้น
- ลำดับการ import: types → lib → api / mock → components/ui → components/form, layouts → app ห้าม import ย้อนขึ้นไปชั้นบน (ESLint `no-restricted-imports` ตรวจให้)
