import "dotenv/config";
import { defineConfig } from "drizzle-kit";

// Prefer individual env fields for better secret/config management.
// Fall back to DATABASE_URL when available for convenience.
export default defineConfig({
  out: "./drizzle",
  schema: "./src/db/schema.ts",
  dialect: "mysql",
  dbCredentials: process.env.DATABASE_URL
    ? { url: process.env.DATABASE_URL }
    : undefined,
});
