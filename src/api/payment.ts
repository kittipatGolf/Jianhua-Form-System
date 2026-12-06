/** ชำระค่าสมัคร (S11) */
import type { FileRef } from "@/types/application";
import * as http from "./_http/payment";
import * as mock from "./_mock/payment";
import { USE_MOCK } from "./config";

const impl = USE_MOCK ? mock : http;

/** ส่งสลิปโอนเงิน (สถานะใบสมัครเป็น slip-pending) */
export const submitSlip = (applicationId: string, slip: FileRef) => impl.submitSlip(applicationId, slip);
