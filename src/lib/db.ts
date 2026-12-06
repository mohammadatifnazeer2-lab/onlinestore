import { Pool, PoolClient, types } from 'pg';

/* ---- Type parsers: keep the same shapes the app used with MySQL ---------------------------- */
types.setTypeParser(1700, (v) => parseFloat(v)); // NUMERIC (money, ratings, SUM/AVG) -> number
types.setTypeParser(20, (v) => parseInt(v, 10)); // BIGINT (COUNT, SUM of ints) -> number
types.setTypeParser(1082, (v) => v); // DATE -> 'YYYY-MM-DD'
const parseTimestamptz = types.getTypeParser(1184, 'text');
types.setTypeParser(1184, (v) => {
  const d: any = parseTimestamptz(v);
  return d instanceof Date ? d.toISOString() : d; // TIMESTAMPTZ -> ISO string (safe for client components)
});

/* ---- Connection pool ------------------------------------------------------------------------ */
const ssl = process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined;

function createPool() {
  const pool = process.env.DATABASE_URL
    ? new Pool({ connectionString: process.env.DATABASE_URL, ssl, max: 10 })
    : new Pool({
        host: process.env.DB_HOST || 'localhost',
        port: Number(process.env.DB_PORT || 5432),
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'shopwave',
        ssl,
        max: 10,
      });
  // An idle client erroring (e.g. the server restarted) must not crash the Node process.
  pool.on('error', (e) => console.error('[pg pool]', e.message));
  return pool;
}

const g = globalThis as unknown as { __pgPool?: Pool };
export const pool: Pool = g.__pgPool ?? (g.__pgPool = createPool());

/* ---- Small query helpers ---------------------------------------------------------------------
 * SQL is written with `?` placeholders and converted to PostgreSQL's $1, $2, ... here.
 * (No query in this app uses a literal `?` character or the JSONB `?` operator.)
 */
export const toPg = (sql: string) => {
  let i = 0;
  return sql.replace(/\?/g, () => `$${++i}`);
};

export type ExecResult = { affectedRows: number; insertId: number; rows: any[] };
export type Db = {
  query<T = any>(sql: string, params?: any[]): Promise<T[]>;
  /** For INSERT / UPDATE / DELETE. INSERTs automatically `RETURNING id` and expose it as `insertId`. */
  exec(sql: string, params?: any[]): Promise<ExecResult>;
};

const make = (c: Pool | PoolClient): Db => ({
  async query(sql, params = []) {
    const r = await c.query(toPg(sql), params);
    return r.rows;
  },
  async exec(sql, params = []) {
    const text = /^\s*insert/i.test(sql) && !/\breturning\b/i.test(sql) ? `${sql} RETURNING id` : sql;
    const r = await c.query(toPg(text), params);
    return { affectedRows: r.rowCount ?? 0, insertId: r.rows[0]?.id as number, rows: r.rows };
  },
});

const poolDb = make(pool);
export const query: Db['query'] = poolDb.query;
export const exec: Db['exec'] = poolDb.exec;
export const db: Db = poolDb;

/** Runs `fn` inside a transaction; commits on success and rolls back if it throws. */
export async function withTransaction<T>(fn: (tx: Db) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(make(client));
    await client.query('COMMIT');
    return result;
  } catch (e) {
    try { await client.query('ROLLBACK'); } catch {}
    throw e;
  } finally {
    client.release();
  }
}
