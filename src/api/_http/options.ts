// TODO(backend): ยืนยัน endpoint กับทีม PHP
import type { FormOptions } from "@/types/content";
import { request } from "./client";

export const getFormOptions = () => request<FormOptions>("/options");
