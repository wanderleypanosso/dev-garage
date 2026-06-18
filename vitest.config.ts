import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./vitest.setup.ts"],
    include: ["{components,lib}/**/*.test.{ts,tsx}"],
    coverage: {
      provider: "v8",
      reporter: ["text", "text-summary"],
      // Scope coverage to the application's own components (the issue's target),
      // leaving out the shadcn/ui primitives and the thin theme wrapper.
      include: ["components/*.tsx", "lib/format.ts"],
      exclude: ["components/theme-provider.tsx"],
      // The issue's "~80% em components/" goal, enforced with a small margin so
      // CI fails if the suite regresses below it. Branch coverage is left a bit
      // lower on purpose (defensive fallbacks aren't all worth exercising).
      thresholds: {
        statements: 80,
        lines: 80,
        functions: 80,
        branches: 70,
      },
    },
  },
});
