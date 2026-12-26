import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettierConfig from "eslint-config-prettier";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  prettierConfig,
  globalIgnores([
    ".next/**",
    ".test-dist/**",
    "out/**",
    "build/**",
    "playwright-report/**",
    "test-results/**",
    "e2e-artifacts/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
