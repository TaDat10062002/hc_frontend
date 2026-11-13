import { loadEnv } from "vite";

export function loadServerEnv(mode: string) {
  const env = loadEnv(mode, process.cwd(), "PORT");
  const port = Number(env.PORT || 3000);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT phải là số nguyên từ 1 đến 65535.");
  }

  return { port };
}
