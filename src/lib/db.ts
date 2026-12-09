import pg from "pg";
const globalDb = globalThis as typeof globalThis & { salaryPool?: pg.Pool };
export const db = (globalDb.salaryPool ??= new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: 3,
  connectionTimeoutMillis: 10000,
  idleTimeoutMillis: 15000,
}));
