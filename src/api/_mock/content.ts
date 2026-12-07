import { content } from "@/lib/content";
import { messages } from "@/lib/validation/messages";
import { homeContent } from "@/mock/data/content";
import type { HomeContent } from "@/types/content";
import type { AdmissionRound } from "@/types/round";
import { delay } from "@/mock/db";
import { rounds } from "@/mock/data/rounds";
import { ApiError } from "../errors";

export async function getHomeContent(): Promise<HomeContent> {
  await delay();
  return structuredClone(homeContent);
}

export async function getCurrentRound(): Promise<AdmissionRound> {
  await delay();
  const round = rounds.find((r) => r.year === content.admission.academicYearBE);
  if (!round) throw new ApiError({ code: "NOT_FOUND", message: messages.apiNotFound });
  return { ...round };
}

/** รอบรับสมัครทุกปี (ใหม่ → เก่า) */
export async function getRounds(): Promise<AdmissionRound[]> {
  await delay(100, 200);
  return rounds.map((round) => ({ ...round })).sort((a, b) => b.year - a.year);
}
