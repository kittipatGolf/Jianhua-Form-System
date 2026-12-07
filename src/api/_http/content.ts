// TODO(backend): ยืนยัน endpoint กับทีม PHP
import type { HomeContent } from "@/types/content";
import type { AdmissionRound } from "@/types/round";
import { request } from "./client";

export const getHomeContent = () => request<HomeContent>("/content/home");
export const getCurrentRound = () => request<AdmissionRound>("/rounds/current");
export const getRounds = () => request<AdmissionRound[]>("/rounds");
