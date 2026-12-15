import { navigate } from "../../lib/dom.js";
import { requireAdmin } from "../../admin/guard.js";
import { ADMIN_ROUTES } from "../../admin/routes.js";

const session = await requireAdmin();
if (session) navigate(ADMIN_ROUTES.applications, { replace: true });
