/** เนื้อหาหน้าแรกและรอบรับสมัคร */
import * as http from "./_http/content";
import * as mock from "./_mock/content";
import { USE_MOCK } from "./config";

const impl = USE_MOCK ? mock : http;

/** เนื้อหาหน้าแรก (S01) */
export const getHomeContent = () => impl.getHomeContent();
/** รอบรับสมัครปีปัจจุบัน (ตาม content.admission.academicYearBE) */
export const getCurrentRound = () => impl.getCurrentRound();
/** รอบรับสมัครทุกปี (ใหม่ → เก่า) ใช้กับตัวเลือกปีการศึกษาของหลังบ้าน */
export const getRounds = () => impl.getRounds();
