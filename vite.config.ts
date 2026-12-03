import { fileURLToPath, URL } from "node:url";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import { normalizeBasePath } from "./lib/basePath.ts";

export default defineConfig({
  base: normalizeBasePath(process.env.BASE_PATH),
  plugins: [react(), tailwindcss()],
  server: {
    host: "127.0.0.1",
    port: 40333,
    strictPort: true,
  },
  preview: {
    port: 40334,
    strictPort: true,
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL(".", import.meta.url)),
    },
  },
});
