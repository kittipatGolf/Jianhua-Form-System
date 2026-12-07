import { toApplicationPayload } from "@/lib/application-payload";
import { content } from "@/lib/content";
import { messages } from "@/lib/validation/messages";
import { delay, newId, nextApplicationNo, readApplications, writeApplications } from "@/mock/db";
import type { Application, ApplicationForm, FileRef } from "@/types/application";
import { readLocalRounds } from "../admin/rounds.local";
import { ApiError } from "../errors";

/** mock: ไม่ได้อัปโหลดจริง ใช้ blob: URL ซึ่งใช้ได้เฉพาะแท็บนี้ */
export async function uploadFile(file: File): Promise<FileRef> {
  await delay();
  return {
    id: newId(),
    name: file.name,
    size: file.size,
    mime: file.type,
    url: URL.createObjectURL(file),
  };
}

export async function submitApplication(form: ApplicationForm): Promise<{ id: string; no: string }> {
  await delay();
  const year = content.admission.academicYearBE;
  if (!readLocalRounds().find((r) => r.year === year)?.isOpen) {
    throw new ApiError({ code: "ROUND_CLOSED", message: messages.apiRoundClosed });
  }
  const list = readApplications();
  const application: Application = {
    id: newId(),
    no: nextApplicationNo(list, year),
    status: "submitted",
    createdAt: new Date().toISOString(),
    form: toApplicationPayload(structuredClone(form)),
  };
  if (!writeApplications([...list, application])) {
    throw new ApiError({ code: "STORAGE", message: messages.apiStorageUnavailable });
  }
  return { id: application.id, no: application.no };
}

export async function getApplication(id: string): Promise<Application> {
  await delay();
  const found = readApplications().find((a) => a.id === id);
  if (!found) throw new ApiError({ code: "NOT_FOUND", message: messages.apiApplicationNotFound });
  return found;
}

/** แก้ใบสมัครใน mock DB (ใช้ร่วมกับ payment / agreement) */
export function updateApplication(id: string, patch: (a: Application) => Application): void {
  const list = readApplications();
  const index = list.findIndex((a) => a.id === id);
  if (index < 0) throw new ApiError({ code: "NOT_FOUND", message: messages.apiApplicationNotFound });
  list[index] = patch(list[index]);
  if (!writeApplications(list)) {
    throw new ApiError({ code: "STORAGE", message: messages.apiStorageUnavailable });
  }
}
