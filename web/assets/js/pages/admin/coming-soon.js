/** เมนูที่ยังไม่มีแบบหน้าจอ (/admin/coming-soon.html?menu=<id>) */
import { adminContent } from "../../admin/content.js";
import { mountMessagePage } from "../../admin/message-page.js";

await mountMessagePage(adminContent.comingSoon);
