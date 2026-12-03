import eslint from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";
import noNestedJsxConditionals from "./eslint-rules/no-nested-jsx-conditionals.js";

export default defineConfig([
  globalIgnores(["dist/**", "node_modules/**", "src/components/ui/**"]),
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  reactHooks.configs.flat.recommended,
  {
    files: ["**/*.{js,ts,tsx}"],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
  },
  {
    files: ["src/**/*.tsx"],
    plugins: {
      local: {
        rules: { "no-nested-jsx-conditionals": noNestedJsxConditionals },
      },
    },
    rules: {
      "local/no-nested-jsx-conditionals": "error",
      "max-depth": ["error", 2],
    },
  },
]);
