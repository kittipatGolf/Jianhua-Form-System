import { CmsNotFound } from "../_components/CmsNotFound";

/** URL ที่ไม่มีใต้ /admin (notFound() ในหน้าของ CMS ก็มาที่นี่) */
export default function AdminNotFound() {
  return <CmsNotFound />;
}
