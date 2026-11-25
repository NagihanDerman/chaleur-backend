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

function formatWhen(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toISOString().replace("T", " ").slice(0, 16);
}

function printMessage(message) {
  console.log(`#${message.id}  ${message.nom}`);
  console.log(`    ${message.email}`);
  console.log(`    ${formatWhen(message.createdAt)}`);
  console.log(`    ${message.message}`);
  console.log("");
}

loadEnv();

const port = process.env.PORT ?? "5055";
const url = `http://127.0.0.1:${port}/api/contact`;

let response;
try {
  response = await fetch(url);
} catch {
  console.error(`Serveur injoignable sur le port ${port}.`);
  console.error(
    "Démarre d'abord : pnpm --filter @workspace/api-server run dev",
  );
  process.exit(1);
}

if (!response.ok) {
  const body = await response.text();
  console.error(`GET /api/contact a répondu ${response.status}.`);
  console.error(body);
  process.exit(1);
}

const messages = await response.json();

if (messages.length === 0) {
  console.log("Aucun message.");
  process.exit(0);
}

console.log(`${messages.length} message(s)\n`);
for (const message of messages) {
  printMessage(message);
}
