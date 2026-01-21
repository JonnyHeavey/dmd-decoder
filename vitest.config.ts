import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true, // Enable globals like describe, it, expect
    alias: {
      "@": path.resolve(__dirname, "./"),
    },
    setupFiles: ["./vitest.setup.ts"],
  },
});
