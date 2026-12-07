import { content } from "@/lib/content";
import { messages } from "@/lib/validation/messages";
import { homeContent } from "@/mock/data/content";
import type { HomeContent } from "@/types/content";
import type { AdmissionRound } from "@/types/round";
import { delay } from "@/mock/db";
import { readLocalRounds } from "../admin/rounds.local";
import { ApiError } from "../errors";

export async function getHomeContent(): Promise<HomeContent> {
  await delay();
  return structuredClone(homeContent);
}

export async function getCurrentRound(): Promise<AdmissionRound> {
  await delay();
  const round = readLocalRounds().find((r) => r.year === content.admission.academicYearBE);
  if (!round) throw new ApiError({ code: "NOT_FOUND", message: messages.apiNotFound });
  return { ...round };
}

/** รอบรับสมัครทุกปี (ใหม่ → เก่า) */
export async function getRounds(): Promise<AdmissionRound[]> {
  await delay(100, 200);
  return readLocalRounds();
}
