import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // Business data lives in the database, never in the browser.
      "no-restricted-globals": ["error", "localStorage", "sessionStorage"],
      "react/no-danger": "error",
    },
  },
  globalIgnores([".next/**", "node_modules/**", "drizzle/**", ".data/**", "next-env.d.ts", "playwright-report/**"]),
]);
