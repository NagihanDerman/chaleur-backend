import { existsSync } from "node:fs";
import path from "node:path";

function loadEnv() {
  let dir = process.cwd();
  for (let i = 0; i < 5; i++) {
    const file = path.join(dir, ".env");
    if (existsSync(file)) {
      process.loadEnvFile(file);
      return;
    }
    const parent = path.dirname(dir);
    if (parent === dir) return;
    dir = parent;
  }
}

export function apiBase() {
  const given = process.argv.find(
    (arg) => arg.startsWith("http://") || arg.startsWith("https://"),
  );
  if (given) return given.replace(/\/$/, "");
  loadEnv();
  const port = process.env.PORT || "8080";
  return `http://127.0.0.1:${port}`;
}
