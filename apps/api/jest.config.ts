import type { Config } from "jest";

const config: Config = {
  preset: "ts-jest",
  testEnvironment: "node",
  roots: ["<rootDir>/src"],
  collectCoverage: true,
  coverageDirectory: ".coverage",
  coverageReporters: ["text", "lcov"],
  coveragePathIgnorePatterns: ["generated"],
  coverageThreshold: {
    global: { branches: 10, functions: 15, lines: 20, statements: 20 },
  },
  extensionsToTreatAsEsm: [".ts"],
  transformIgnorePatterns: ["node_modules/(?!(packages/shared)/)", "generated"],
  moduleNameMapper: {
    "^(\\.{1,2}/.*)\\.js$": "$1",
  },
};

export default config;
