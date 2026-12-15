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
    { type: "header", label: menu.schoolHeader },
    { type: "parent", id: "school-info", label: menu.schoolInfo, href: ADMIN_ROUTES.schoolInfo, children: [] },
    { type: "parent", id: "organization", label: menu.organization, href: ADMIN_ROUTES.organization, children: [] },
    { type: "item", id: "student-stats", label: menu.studentStats, href: ADMIN_ROUTES.studentStats },
    { type: "header", label: menu.newsHeader },
    { type: "item", id: "news", label: menu.news, href: ADMIN_ROUTES.news },
    { type: "item", id: "achievements", label: menu.achievements, href: ADMIN_ROUTES.achievements },
    { type: "header", label: menu.adminHeader },
    { type: "item", id: "users", label: menu.users, href: ADMIN_ROUTES.users },
  ].filter(Boolean);
}
