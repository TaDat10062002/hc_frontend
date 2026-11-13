import { loadEnv } from "vite";
export function loadServerEnv(mode: string) {
  const env = loadEnv(mode, process.cwd(), "");
  const port = Number(env.PORT || 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid PORT");
  return { port };
}
