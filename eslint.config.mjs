import { FlatCompat } from "@eslint/eslintrc";
import js from "@eslint/js";
import path from "path";
import { fileURLToPath } from "url";
import globals from "globals";
import tsParser from "@typescript-eslint/parser";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const compat = new FlatCompat({
  basePath: __dirname,
  recommendedConfig: js.configs.recommended,
});

export default [
  {
    ignores: ["node_modules/", "dist/", ".parcel-cache/"],
  },
  ...compat.extends(
    "eslint-config-airbnb",
    "eslint-config-airbnb-typescript",
    "eslint-config-airbnb/hooks"
  ).map(config => ({
    ...config,
    files: ["**/*.ts", "**/*.tsx"],
  })),
  {
    files: ["**/*.ts", "**/*.tsx"],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        project: "./tsconfig.json",
        tsconfigRootDir: __dirname,
      },
      globals: {
        ...globals.browser,
        ...globals.jest,
        ...globals.node,
      },
    },
    rules: {
      "react/react-in-jsx-scope": "off",
      "react/prop-types": "off",
      "import/prefer-default-export": "off",
      "indent": "off",
      "@typescript-eslint/indent": ["error", "tab"],
      "react/jsx-indent": ["error", "tab"],
      "react/jsx-indent-props": ["error", "tab"],
      "no-tabs": "off",
      "react/function-component-definition": "off",
      "react/require-default-props": "off",
      "react/jsx-props-no-spreading": "off",
      "no-param-reassign": ["error", { "props": false }],
    },
  },
];
