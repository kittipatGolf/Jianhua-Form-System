/**
 * Admin API สำหรับ PHP backend
 * TODO(backend): endpoint และ payload ทั้งหมดต้องยืนยันกับทีม PHP ก่อนเปิด USE_MOCK=false
 */
import { request } from "./http.js";

const enc = encodeURIComponent;

export const adminLogin = (credentials) => request("/admin/session", { method: "POST", json: credentials });
export const adminLogout = () => request("/admin/session", { method: "DELETE" });
export const getAdminSession = () => request("/admin/session");
export const updateAdminProfile = (profile) => request("/admin/profile", { method: "PATCH", json: profile });
export const changeAdminPassword = (payload) => request("/admin/password", { method: "POST", json: payload });
export const listAdminApplications = (filters = {}) => request(`/admin/applications?${new URLSearchParams(filters)}`);
export const getAdminApplication = (id) => request(`/admin/applications/${enc(id)}`);
export const reviewAdminApplication = (id, review) => request(`/admin/applications/${enc(id)}/review`, { method: "POST", json: review });
export const listAdminRounds = () => request("/admin/rounds");
export const getAdminRound = (year) => request(`/admin/rounds/${enc(year)}`);
export const createAdminRound = (round) => request("/admin/rounds", { method: "POST", json: round });
export const updateAdminRound = (year, round) => request(`/admin/rounds/${enc(year)}`, { method: "PUT", json: round });
export const listAdminForms = () => request("/admin/forms");
export const getAdminForm = (id) => request(`/admin/forms/${enc(id)}`);
export const createAdminForm = (form) => request("/admin/forms", { method: "POST", json: form });
export const updateAdminForm = (id, form) => request(`/admin/forms/${enc(id)}`, { method: "PUT", json: form });
export const publishAdminForm = (id) => request(`/admin/forms/${enc(id)}/publish`, { method: "POST" });
export const copyAdminForm = (id, payload) => request(`/admin/forms/${enc(id)}/copy`, { method: "POST", json: payload });
export const deleteAdminForm = (id) => request(`/admin/forms/${enc(id)}`, { method: "DELETE" });
export const getAdminHomeContent = () => request("/admin/content/home");
export const updateAdminHomeContent = (content) => request("/admin/content/home", { method: "PUT", json: content });
export const listAdminUsers = () => request("/admin/users");
export const createAdminUser = (user) => request("/admin/users", { method: "POST", json: user });
export const updateAdminUser = (id, user) => request(`/admin/users/${enc(id)}`, { method: "PUT", json: user });
export const deleteAdminUser = (id) => request(`/admin/users/${enc(id)}`, { method: "DELETE" });

export const seedCmsData = () => Promise.reject(new Error("seedCmsData ใช้ได้เฉพาะโหมด mock"));
