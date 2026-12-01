import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import { loadEnv } from "./load-env";
import * as schema from "./schema";

loadEnv();

const { Pool } = pg;

let pool: pg.Pool | undefined;
let database: ReturnType<typeof createDatabase> | undefined;

function connectionString() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL must be set. Did you forget to provision a database?",
    );
  }
  return url;
}

export function getPool() {
  if (!pool) {
    pool = new Pool({ connectionString: connectionString() });
  }
  return pool;
}

function createDatabase() {
  return drizzle(getPool(), { schema });
}

export function getDb() {
  if (!database) {
    database = createDatabase();
  }
  return database;
}

export * from "./schema";
