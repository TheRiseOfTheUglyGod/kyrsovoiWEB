import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

export default defineConfig({
  plugins: [react()],
  // Учебный образ берёт официальные библиотеки из локальной сборки без npm install.
  resolve: {
    alias: {
      "@reduxjs/toolkit": fileURLToPath(new URL("./src/vendor/redux-lab/redux-toolkit.mjs", import.meta.url)),
      "react-redux": fileURLToPath(new URL("./src/vendor/redux-lab/react-redux.mjs", import.meta.url)),
    },
  },
  server: {
    host: "0.0.0.0",
    port: 5173,
    strictPort: true,
    watch: {
      usePolling: true,
      interval: 300,
    },
    proxy: {
      "/news-data": {
        target: "http://json-server:3001",
        rewrite: (path) => path.replace(/^\/news-data/, ""),
      },
      "/api": {
        target: "http://127.0.0.1",
        changeOrigin: true,
      },
    },
  },
});
