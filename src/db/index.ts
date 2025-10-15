import "dotenv/config";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "./schema.js";

// Create connection pool
const connection = mysql.createPool(process.env.DATABASE_URL!);

// Ensure DATABASE_URL is provided. Use non-null assertion because we expect
// the environment variable to be set in development/production via .env or env.
export const db = drizzle(connection, {
  schema,
  mode: "default",
});

// Close database connection
export async function closeDatabase() {
  await connection.end();
}
