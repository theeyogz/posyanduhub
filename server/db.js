import "dotenv/config";
import { neon, Pool } from "@neondatabase/serverless";

export function getDatabaseUrl() {
  const url = (process.env.DATABASE_URL || "").trim();
  if (!url || url.includes("PASSWORD@ep-xxxx")) {
    return "";
  }
  return url;
}

export function isDatabaseConfigured() {
  return Boolean(getDatabaseUrl());
}

export function getSql() {
  const url = getDatabaseUrl();
  if (!url) {
    const err = new Error("DATABASE_URL belum dikonfigurasi di file .env");
    err.code = "DATABASE_NOT_CONFIGURED";
    throw err;
  }
  return neon(url);
}

export function createPool() {
  const url = getDatabaseUrl();
  if (!url) {
    const err = new Error("DATABASE_URL belum dikonfigurasi di file .env");
    err.code = "DATABASE_NOT_CONFIGURED";
    throw err;
  }
  return new Pool({ connectionString: url });
}
