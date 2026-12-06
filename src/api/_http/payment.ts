// TODO(backend): ยืนยัน endpoint กับทีม PHP
import type { FileRef } from "@/types/application";
import { request } from "./client";

export const submitSlip = (applicationId: string, slip: FileRef) =>
  request<void>(`/applications/${encodeURIComponent(applicationId)}/slip`, {
    method: "POST",
    json: { fileId: slip.id },
  });
