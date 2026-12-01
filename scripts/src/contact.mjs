import { existsSync } from "node:fs";
import path from "node:path";
import { apiBase } from "./api-base.mjs";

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

loadEnv();

const to = process.env.MAIL_TO?.trim();
if (!to) {
  console.error("MAIL_TO est absent.");
  process.exit(1);
}

const words = process.argv
  .slice(2)
  .filter((arg) => arg !== "--" && !arg.startsWith("http://") && !arg.startsWith("https://"));

let nom = "Script";
let email = to;
let message = "Test depuis le script";

if (words.length === 1) {
  message = words[0];
} else if (words.length === 2) {
  nom = words[0];
  message = words[1];
} else if (words.length >= 3) {
  nom = words[0];
  email = words[1];
  message = words.slice(2).join(" ");
}

const base = apiBase();
const body = { nom, email, message };

try {
  const response = await fetch(`${base}/api/contact`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const text = await response.text();
  console.log(`${response.status} POST /api/contact ${text}`);
  if (response.status !== 201) process.exitCode = 1;
} catch {
  console.error(`POST /api/contact injoignable sur ${base}`);
  process.exitCode = 1;
}
