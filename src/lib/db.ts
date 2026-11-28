import mysql from 'mysql2/promise';

const g = globalThis as unknown as { __pool?: mysql.Pool };

export const pool: mysql.Pool =
  g.__pool ??
  mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'shopwave',
    waitForConnections: true,
    connectionLimit: 10,
    decimalNumbers: true, // DECIMAL columns come back as numbers
    dateStrings: true, // dates come back as strings (safe to pass to client components)
  });

if (process.env.NODE_ENV !== 'production') g.__pool = pool;

export async function query<T = any>(sql: string, params: any[] = []): Promise<T[]> {
  const [rows] = await pool.query(sql, params);
  return rows as T[];
}

export async function exec(sql: string, params: any[] = []) {
  const [res] = await pool.query(sql, params);
  return res as mysql.ResultSetHeader;
}
