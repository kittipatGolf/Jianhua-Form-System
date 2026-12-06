/** มอบตัว (S12) */
import type { Agreement } from "@/types/application";
import * as http from "./_http/agreement";
import * as mock from "./_mock/agreement";
import { USE_MOCK } from "./config";

const impl = USE_MOCK ? mock : http;

/** ส่งแบบฟอร์มมอบตัว { guardianName, signature, date } */
export const submitAgreement = (applicationId: string, agreement: Agreement) =>
  impl.submitAgreement(applicationId, agreement);
