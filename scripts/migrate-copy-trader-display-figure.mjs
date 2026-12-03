import dotenv from "dotenv";
import pg from "pg";
import { readFile } from "node:fs/promises";

dotenv.config({ path: ".env.local" });
dotenv.config();

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is required in .env.local or .env");
  process.exit(1);
}

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
try {
  const sql = await readFile(new URL("../migrations/20261203_copy_trader_display_figure.sql", import.meta.url), "utf8");
  await pool.query(sql);
  console.log("Copy trader display figure migration applied successfully.");
} catch (error) {
  console.error("Migration failed:", error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
