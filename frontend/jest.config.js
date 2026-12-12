const nextJest = require("next/jest");

const createJestConfig = nextJest({ dir: "./" });

const customJestConfig = {
  setupFilesAfterEnv: ["<rootDir>/test/setup.ts"],
  testMatch: [
    "<rootDir>/src/**/__tests__/**/*.test.{ts,tsx}",
    "<rootDir>/__tests__/**/*.test.{ts,tsx}",
  ],
  testEnvironment: "node",
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
  },
  collectCoverageFrom: [
    "src/lib/**/*.ts",
    "src/features/**/helpers/**/*.ts",
    "src/features/**/widgets/**/*.ts",
    "src/features/**/services/**/*.ts",
    "src/features/**/schema.ts",
    "src/shared/services/**/*.ts",
    "src/themes/**/*.ts",
    "!src/**/*.types.ts",
    "!src/**/__tests__/**",
  ],
  coveragePathIgnorePatterns: ["/node_modules/", "/__tests__/", "/test/"],
  clearMocks: true,
  restoreMocks: true,
};

module.exports = createJestConfig(customJestConfig);
