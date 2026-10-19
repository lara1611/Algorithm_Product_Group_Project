import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";
import reactHooks, { rules } from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import prettier from "eslint-config-prettier";

export default tseslint.config(
    // Ignore distribution and prebuild modules
    {
        ignores: ["dist", "node_modules"],
    },

    // Rules for TypeScript
    {
        files: ["**/*.{ts,tsx}"],
        extends: [
            js.configs.recommended,
            ...tseslint.configs.recommended,
            reactHooks.configs.flat.recommended,
        ],
        languageOptions: {
            globals: globals.browser,
        },
        plugins: {
            "react-refresh": reactRefresh,
        },
        rules: {
            "react-refresh/only-export-components": [
                "warn",
                { allowConstantExport: true },
            ],
        },
    },
    prettier,
);
