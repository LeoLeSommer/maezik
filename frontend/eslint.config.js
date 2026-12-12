const { defineConfig, globalIgnores } = require("eslint/config");
const nextVitals = require("eslint-config-next/core-web-vitals");
const nextTypescript = require("eslint-config-next/typescript");
const boundaries = require("eslint-plugin-boundaries");
const checkFile = require("eslint-plugin-check-file");
const react = require("eslint-plugin-react");
const globals = require("globals");

const BOUNDARIES_ELEMENTS = [
  { type: "app", pattern: "src/app" },
  { type: "feature", pattern: "src/features/*", capture: ["name"] },
  { type: "shared", pattern: "src/shared" },
  { type: "themes", pattern: "src/themes" },
  { type: "lib", pattern: "src/lib" },
  { type: "i18n", pattern: "src/i18n" },
  { type: "constants", pattern: "src/constants" },
];

const BOUNDARIES_POLICIES = [
  {
    from: { element: { type: "app" } },
    allow: {
      to: {
        element: {
          types: [
            "app",
            "feature",
            "shared",
            "themes",
            "lib",
            "i18n",
            "constants",
          ],
        },
      },
    },
  },
  {
    from: { element: { type: "feature" } },
    allow: {
      to: {
        element: {
          types: ["shared", "themes", "lib", "i18n", "constants"],
        },
      },
    },
  },
  {
    from: { element: { type: "feature" } },
    allow: {
      to: {
        element: {
          type: "feature",
          captured: { name: "{{ from.element.captured.name }}" },
        },
      },
    },
  },
  {
    from: { element: { type: "shared" } },
    allow: {
      to: {
        element: { types: ["shared", "themes", "lib", "i18n", "constants"] },
      },
    },
  },
  {
    from: { element: { type: "themes" } },
    allow: {
      to: { element: { types: ["themes", "lib", "constants"] } },
    },
  },
  {
    from: { element: { type: "lib" } },
    allow: {
      to: { element: { types: ["lib", "i18n", "constants"] } },
    },
  },
];

module.exports = defineConfig([
  ...nextVitals,
  ...nextTypescript,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "dist/**",
    "coverage/**",
    "next-env.d.ts",
  ]),
  {
    files: ["*.config.js", "eslint.config.js", "jest.config.js"],
    rules: {
      "@typescript-eslint/no-require-imports": "off",
    },
  },
  {
    files: ["src/**/*.tsx"],
    ignores: ["src/shared/components/ui/**"],
    plugins: { react },
    rules: {
      "react/no-multi-comp": "error",
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/app/**", "src/shared/components/ui/**", "src/**/*.types.ts"],
    plugins: { "check-file": checkFile },
    rules: {
      "check-file/filename-naming-convention": [
        "error",
        {
          "**/*.{jsx,tsx}": "PASCAL_CASE",
          "**/*.{js,ts}": "CAMEL_CASE",
        },
        { ignoreMiddleExtensions: true },
      ],
    },
  },
  {
    files: [
      "src/**/__tests__/**/*.{ts,tsx}",
      "__tests__/**/*.{ts,tsx}",
      "test/**/*.{ts,tsx}",
    ],
    languageOptions: { globals: globals.jest },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    plugins: { boundaries },
    settings: {
      "boundaries/elements": BOUNDARIES_ELEMENTS,
    },
    rules: {
      "boundaries/dependencies": [
        "error",
        { default: "disallow", policies: BOUNDARIES_POLICIES },
      ],
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "@next/next/no-img-element": "off",
    },
  },
]);
