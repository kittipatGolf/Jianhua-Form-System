import { formOptions } from "@/mock/data/options";
import { delay } from "@/mock/db";
import type { FormOptions } from "@/types/content";

export async function getFormOptions(): Promise<FormOptions> {
  await delay();
  return structuredClone(formOptions);
}
