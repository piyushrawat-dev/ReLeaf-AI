/**
 * Vitest configuration for unit tests.
 *
 * Tests live under tests/ and run in a plain Node environment, since the
 * calculation engine, validation schema, and AI provider layer are framework
 * independent (architecture.md §1, §3). The '@' alias mirrors tsconfig paths.
 */

import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL(".", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
});
