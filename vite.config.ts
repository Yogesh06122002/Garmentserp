import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: "\\\\10.10.19.5\\GarmentsERP\\APP",
    emptyOutDir: true,
  },
});
