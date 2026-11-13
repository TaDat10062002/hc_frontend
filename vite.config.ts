import { fileURLToPath, URL } from "node:url";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import { loadServerEnv } from "./config/env.ts";

export default defineConfig(({ mode }) => {
  const env = loadServerEnv(mode);

  return {
    plugins: [react(), tailwindcss()],
    server: { port: env.port, strictPort: true },
    resolve: {
      alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    },
  };
});

