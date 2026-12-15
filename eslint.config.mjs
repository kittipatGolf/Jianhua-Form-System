import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";

export default defineConfig([
  js.configs.recommended,
  {
    files: ["web/**/*.js"],
    languageOptions: { ecmaVersion: "latest", sourceType: "module", globals: globals.browser },
    rules: {
      "no-unused-vars": ["warn", { argsIgnorePattern: "^_", varsIgnorePattern: "^_", destructuredArrayIgnorePattern: "^_", caughtErrors: "none" }],
    },
  },
  // หน้าเว็บเรียกข้อมูลผ่าน api/index.js เท่านั้น (สลับ mock / http ด้วย USE_MOCK ใน config.js)
  {
    files: ["web/assets/js/pages/**/*.js", "web/assets/js/apply/**/*.js", "web/assets/js/admin/**/*.js", "web/assets/components/**/*.js"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["**/api/mock*", "**/api/http*", "**/api/admin-mock*", "**/api/admin-http*", "**/api/mock-files*"],
              message: "เรียกข้อมูลผ่าน api/index.js เท่านั้น",
            },
          ],
        },
      ],
    },
  },
  // ชุด component เป็น UI ล้วน ห้ามเรียก api
  {
    files: ["web/assets/components/**/*.js"],
    rules: {
      "no-restricted-imports": ["error", { patterns: [{ group: ["**/js/api/*", "**/js/pages/*"], message: "component เป็น UI ล้วน ห้ามเรียก api หรือ import หน้า" }] }],
    },
  },
  { files: ["web/tests/**/*.js"], languageOptions: { globals: globals.node } },
  globalIgnores(["node_modules/**", ".dist/**", "test-results/**"]),
]);
