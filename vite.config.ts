import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const base = process.env.SITE_BASE ?? "/";

export default defineConfig({
  base,
  plugins: [react()],
  resolve: {
    dedupe: ["motion", "react"],
  },
  server: { port: 1430 },
  preview: { port: 4330, strictPort: true, host: "127.0.0.1" },
  build: { target: "es2023" },
  ssr: { noExternal: ["motion"] },
});
