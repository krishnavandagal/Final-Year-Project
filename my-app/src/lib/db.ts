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
}

export { pool };
export default pool;
