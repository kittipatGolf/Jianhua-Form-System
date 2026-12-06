import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

/** ห้าม import กลุ่ม path ที่ระบุ (gitignore pattern) พร้อมข้อความอธิบาย */
const restrict = (files, group, message) => ({
  files,
  rules: { "no-restricted-imports": ["error", { patterns: [{ group, message }] }] },
});

const API = ["@/api", "@/api/*"];
const MOCK = ["@/mock", "@/mock/*"];
const APP = ["@/app", "@/app/*"];
const COMPONENTS = ["@/components", "@/components/*"];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // ชั้นของโค้ด: ชั้นล่างห้าม import ชั้นบน (ดู AGENTS.md)
  // types → lib → api (สลับ mock/http) → components/ui → components/form, layouts → app
  restrict(["src/types/**"], ["@/lib", "@/lib/*", ...API, ...MOCK, ...COMPONENTS, ...APP], "src/types มีแต่ type ห้าม import ชั้นอื่น"),
  restrict(["src/lib/**"], [...API, ...MOCK, ...COMPONENTS, ...APP], "src/lib ห้าม import api, mock, component หรือ app"),
  restrict(["src/mock/**"], [...API, ...COMPONENTS, ...APP], "src/mock ใช้ได้แค่ types และ lib"),
  restrict(["src/api/**"], [...COMPONENTS, ...APP], "src/api ห้าม import component หรือ app"),
  restrict(["src/api/_http/**"], [...MOCK, "../_mock", "../_mock/*", ...COMPONENTS, ...APP], "_http ห้ามใช้ข้อมูล mock"),
  restrict(
    ["src/components/ui/**"],
    ["@/components/form", "@/components/form/*", "@/components/layouts", "@/components/layouts/*", ...API, ...MOCK, ...APP],
    "ui ห้าม import form, layouts, api, mock หรือ app",
  ),
  restrict(
    ["src/components/form/**", "src/components/layouts/**"],
    [...API, ...MOCK, ...APP],
    "src/components เป็น UI ล้วน ห้ามเรียก api/mock หรือ import app",
  ),
  restrict(
    ["src/app/**"],
    [...MOCK, "@/api/_*", "@/api/_*/**"],
    "หน้าเว็บเรียกข้อมูลผ่าน \"@/api\" เท่านั้น ห้าม import src/mock หรือ _mock/_http โดยตรง",
  ),
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
