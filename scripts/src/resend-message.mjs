import { existsSync } from "node:fs";
import path from "node:path";
import pg from "pg";
import { Resend } from "resend";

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

const id = Number(process.argv[2]);
if (!Number.isInteger(id) || id <= 0) {
  console.error("Usage: pnpm resend-message <id>");
  process.exit(1);
}

const apiKey = process.env.RESEND_API_KEY?.trim();
const from = process.env.MAIL_FROM?.trim();
const to = process.env.MAIL_TO?.trim();
if (!process.env.DATABASE_URL || !apiKey || !from || !to) {
  console.error("DATABASE_URL, RESEND_API_KEY, MAIL_FROM ou MAIL_TO est absent.");
  process.exit(1);
}

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });

try {
  await client.connect();
  const result = await client.query(
    "select id, name, email, content from messages where id = $1",
    [id],
  );
  const row = result.rows[0];
  if (!row) {
    console.error(`Message #${id} introuvable.`);
    process.exitCode = 1;
  } else {
    const resend = new Resend(apiKey);
    const sends = await Promise.all([
      resend.emails.send({
        to,
        from,
        replyTo: row.email,
        subject: "Nouveau message de contact",
        text: `Nom: ${row.name}\nE-mail: ${row.email}\n\n${row.content}`,
      }),
      resend.emails.send({
        to: row.email,
        from,
        subject: "Nous avons bien reçu votre message",
        text: `Bonjour ${row.name},\n\nNous avons bien reçu votre message et nous vous répondrons bientôt.\n\n— Chaleur`,
      }),
    ]);
    const failed = sends.filter((item) => item.error).length;
    if (failed > 0) {
      console.error(`Échec du renvoi pour le message #${id}.`);
      process.exitCode = 1;
    } else {
      console.log(`Notification renvoyée pour le message #${id}.`);
    }
  }
} catch {
  console.error(`Échec du renvoi pour le message #${id}.`);
  process.exitCode = 1;
} finally {
  await client.end();
}
