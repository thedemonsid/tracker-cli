import "dotenv/config";
import { drizzle } from "drizzle-orm/mysql2";
import * as schema from "./schema.js";

// Ensure DATABASE_URL is provided. Use non-null assertion because we expect
// the environment variable to be set in development/production via .env or env.
export const db = drizzle(process.env.DATABASE_URL!, {
  schema,
  mode: "default",
});
