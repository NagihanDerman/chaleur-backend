import { existsSync } from "node:fs";
import path from "node:path";

export function loadEnv() {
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
