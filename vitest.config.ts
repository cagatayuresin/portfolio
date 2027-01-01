import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environmentOptions: { jsdom: { url: "https://cagatayuresin.com/" } },
    coverage: {
      provider: "v8",
      include: ["src/**/*.ts"],
      exclude: ["src/content.config.ts", "src/**/*.d.ts"],
      reporter: ["text", "lcov", "json-summary"],
      thresholds: { lines: 85, branches: 85, functions: 85, statements: 85 },
    },
  },
});
