import { z } from "zod";
import type { AdminInvitation, AdminUser } from "@/types/admin";
import { storageGet, storageSet } from "@/lib/storage/safe-storage";
import { messages } from "@/lib/validation/messages";
import { USE_MOCK } from "../config";
import { ApiError } from "../errors";

const KEY = "jianhua:local:admin-invitations";

function requireLocalAdmin(user: AdminUser) {
  if (!USE_MOCK || user.role !== "admin") {
    throw new ApiError({ code: "UNAUTHORIZED", message: messages.usersInviteUnavailable });
  }
}

function read(): AdminInvitation[] {
  try {
    const items: unknown = JSON.parse(storageGet("local", KEY) ?? "[]");
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

export async function listAdminInvitations(user: AdminUser): Promise<AdminInvitation[]> {
  requireLocalAdmin(user);
  return read();
}

export async function saveAdminInvitation(user: AdminUser, input: Omit<AdminInvitation, "id">, id?: string): Promise<AdminInvitation> {
  requireLocalAdmin(user);
  const items = read();
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  if (!name) throw new ApiError({ code: "VALIDATION", message: messages.required });
  if (!z.email().safeParse(email).success) throw new ApiError({ code: "VALIDATION", message: messages.email });
  if (input.role !== "admin" && input.role !== "staff") throw new ApiError({ code: "VALIDATION", message: messages.requiredSelect });
  if (email === user.email.toLowerCase() || items.some((item) => item.id !== id && item.email === email)) {
    throw new ApiError({ code: "VALIDATION", message: messages.userEmailDuplicate });
  }
  if (id && !items.some((item) => item.id === id)) throw new ApiError({ code: "NOT_FOUND", message: messages.apiNotFound });
  const invite: AdminInvitation = {
    id: id ?? (crypto.randomUUID?.() ?? `invite-${Date.now()}-${Math.random().toString(36).slice(2)}`),
    name, email, role: input.role,
  };
  const next = id ? items.map((item) => item.id === id ? invite : item) : [...items, invite];
  if (!storageSet("local", KEY, JSON.stringify(next))) {
    throw new ApiError({ code: "STORAGE", message: messages.apiStorageUnavailable });
  }
  return invite;
}
