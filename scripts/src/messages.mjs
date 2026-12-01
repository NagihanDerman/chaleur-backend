import { existsSync } from "node:fs";
import path from "node:path";
import pg from "pg";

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

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL est absent.");
  process.exit(1);
}

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });

try {
  await client.connect();
  const result = await client.query(
    "select id, name, email, content, created_at from messages order by id asc",
  );
  const messages = result.rows.map((row) => ({
    id: row.id,
    nom: row.name,
    email: row.email,
    message: row.content,
    createdAt: row.created_at,
  }));

  if (messages.length === 0) {
    console.log("Aucun message.");
  } else {
    console.log(`${messages.length} message(s)\n`);
    for (const message of messages) {
      printMessage(message);
    }
  }
} catch {
  console.error("Lecture de la base impossible.");
  process.exitCode = 1;
} finally {
  await client.end();
}
