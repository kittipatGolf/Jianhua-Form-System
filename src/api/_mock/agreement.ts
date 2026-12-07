import { delay } from "@/mock/db";
import type { Agreement } from "@/types/application";
import { updateApplication } from "./applications";

export async function submitAgreement(applicationId: string, agreement: Agreement): Promise<void> {
  await delay();
  updateApplication(applicationId, (a) => ({ ...a, agreement, agreementAt: new Date().toISOString() }));
}
