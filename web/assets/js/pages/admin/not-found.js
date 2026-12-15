/** ไม่พบหน้าใน CMS (/admin/404.html) */
import { adminContent } from "../../admin/content.js";
import { mountMessagePage } from "../../admin/message-page.js";

await mountMessagePage(adminContent.notFound);
