/** ตัวเลือกของฟอร์มสมัคร (กลุ่มเลือด เชื้อชาติ สัญชาติ ศาสนา รายได้ สถานภาพบิดา-มารดา ระดับชั้น) */
import * as http from "./_http/options";
import * as mock from "./_mock/options";
import { USE_MOCK } from "./config";

const impl = USE_MOCK ? mock : http;

export const getFormOptions = () => impl.getFormOptions();
