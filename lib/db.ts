import "server-only";
import { Pool, types } from "pg";

types.setTypeParser(1082, (v) => v); // date como texto AAAA-MM-DD, sin corrimiento de zona

const g = globalThis as unknown as { pool?: Pool };

function pool() {
  if (!g.pool) {
    const raw = process.env.DATABASE_URL || process.env.POSTGRES_URL;
    if (!raw) throw new Error("Falta DATABASE_URL o POSTGRES_URL");
    const url = new URL(raw);
    const local = ["localhost", "127.0.0.1"].includes(url.hostname);
    url.searchParams.delete("sslmode");
    g.pool = new Pool({ connectionString: url.toString(), max: 5, ssl: local ? false : { rejectUnauthorized: false } });
  }
  return g.pool;
}

export async function q<T = Record<string, unknown>>(sql: string, params: unknown[] = []) {
  return (await pool().query(sql, params)).rows as T[];
}
