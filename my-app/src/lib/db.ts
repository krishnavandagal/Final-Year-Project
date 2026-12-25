<<<<<<< HEAD
import fs from "node:fs";
import path from "node:path";
import { Pool } from "pg";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error(
    "Missing DATABASE_URL environment variable. Configure your Supabase PostgreSQL connection string in my-app/.env.local."
  );
}

const isLocalHost =
  databaseUrl.includes("localhost") || databaseUrl.includes("127.0.0.1");

function loadSslConfig() {
  if (isLocalHost) {
    return undefined;
  }

  const inlineCa = process.env.DATABASE_CA_CERT;
  if (inlineCa && inlineCa.trim().length > 0) {
    return {
      rejectUnauthorized: true,
      ca: inlineCa.replace(/\\n/g, "\n"),
    };
  }

  const caPath = process.env.DATABASE_CA_CERT_PATH || process.env.PGSSLROOTCERT;
  if (caPath && caPath.trim().length > 0) {
    const resolvedPath = path.isAbsolute(caPath)
      ? caPath
      : path.resolve(process.cwd(), caPath);
    return {
      rejectUnauthorized: true,
      ca: fs.readFileSync(resolvedPath, "utf8"),
    };
  }

  return {
    rejectUnauthorized: true,
  };
}

const globalForPg = globalThis as typeof globalThis & {
  __mediedgePgPool?: Pool;
};

const pool =
  globalForPg.__mediedgePgPool ??
  new Pool({
    connectionString: databaseUrl,
    ssl: loadSslConfig(),
  });

if (process.env.NODE_ENV !== "production") {
  globalForPg.__mediedgePgPool = pool;
=======
import { Pool } from "pg";

declare global {
  var __mediEdgePgPool: Pool | undefined;
}

function createPool(): Pool {
  return new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: Number(process.env.DB_PORT),
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
  });
}

const pool = globalThis.__mediEdgePgPool ?? createPool();

if (process.env.NODE_ENV !== "production") {
  globalThis.__mediEdgePgPool = pool;
>>>>>>> 8944206231452003709e8168a0a56cdb1b3f60af
}

export { pool };
export default pool;
