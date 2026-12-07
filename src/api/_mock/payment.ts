import { delay } from "@/mock/db";
import type { FileRef } from "@/types/application";
import { updateApplication } from "./applications";

export async function submitSlip(applicationId: string, slip: FileRef): Promise<void> {
  await delay();
  updateApplication(applicationId, (a) => ({ ...a, slip, slipAt: new Date().toISOString(), status: "slip-pending" }));
}
