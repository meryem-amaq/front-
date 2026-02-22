import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": {
        target: "https://fablab.ids.org.ma/backoffice",
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
