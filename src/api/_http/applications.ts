// TODO(backend): ยืนยัน endpoint และรูปแบบ multipart กับทีม PHP
import type { Application, ApplicationForm, FileRef } from "@/types/application";
import { toApplicationPayload } from "@/lib/application-payload";
import { request } from "./client";

export function uploadFile(file: File): Promise<FileRef> {
  const formData = new FormData();
  formData.append("file", file);
  return request<FileRef>("/files", { method: "POST", formData });
}

export const submitApplication = (form: ApplicationForm) =>
  request<{ id: string; no: string }>("/applications", {
    method: "POST",
    json: toApplicationPayload(form),
  });

export const getApplication = (id: string) =>
  request<Application>(`/applications/${encodeURIComponent(id)}`);
