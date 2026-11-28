import { defineConfig } from "vitest/config";
import path from "path";

/**
 * Unit tests run against pure logic (validation, formatting, tokens, CSV).
 * `server-only` is aliased to an empty stub so server modules can be imported
 * under Node without Next's bundler guard.
 */
export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(process.cwd(), "src"),
      "server-only": path.resolve(process.cwd(), "src/test/server-only-stub.ts"),
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
