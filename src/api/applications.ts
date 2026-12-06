/** ใบสมัคร: อัปโหลดไฟล์ ส่งใบสมัคร และอ่านใบสมัคร */
import type { ApplicationForm } from "@/types/application";
import * as http from "./_http/applications";
import * as mock from "./_mock/applications";
import { USE_MOCK } from "./config";

const impl = USE_MOCK ? mock : http;

/** อัปโหลดไฟล์ 1 ไฟล์ คืน FileRef (ฟอร์มเก็บ FileRef ไม่เก็บ File) */
export const uploadFile = (file: File) => impl.uploadFile(file);
/** ส่งใบสมัคร คืน id และเลขใบสมัคร เช่น "JH2570-000123" */
export const submitApplication = (form: ApplicationForm) => impl.submitApplication(form);
export const getApplication = (id: string) => impl.getApplication(id);
