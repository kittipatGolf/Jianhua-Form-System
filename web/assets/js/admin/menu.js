import { adminContent } from "./content.js";
import { ADMIN_ROUTES } from "./routes.js";

export const SHOW_DASHBOARD = false;

export function getAdminMenu({ showDashboard = SHOW_DASHBOARD } = {}) {
  const { menu } = adminContent;
  return [
    { type: "header", label: menu.admissionsHeader },
    showDashboard && { type: "item", id: "dashboard", label: menu.dashboard, href: ADMIN_ROUTES.dashboard },
    { type: "item", id: "applications", label: menu.applications, href: ADMIN_ROUTES.applications },
    {
      type: "parent",
      id: "settings",
      label: menu.settings,
      children: [
        { id: "rounds", label: menu.rounds, href: ADMIN_ROUTES.rounds },
        { id: "forms", label: menu.forms, href: ADMIN_ROUTES.forms },
        { id: "content", label: menu.homeContent, href: ADMIN_ROUTES.content },
      ],
    },
  ].filter(Boolean);
}
