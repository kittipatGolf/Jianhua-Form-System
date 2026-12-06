// TODO(backend): ยืนยัน endpoint กับทีม PHP
import type { Agreement } from "@/types/application";
import { request } from "./client";

export const submitAgreement = (applicationId: string, agreement: Agreement) =>
  request<void>(`/applications/${encodeURIComponent(applicationId)}/agreement`, {
    method: "POST",
    json: agreement,
  });
