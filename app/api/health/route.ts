import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { ensurePgSchema, getPgPool, isPostgresConfigured } from "@/lib/db";
import { getStorageMode } from "@/lib/round-store";
import { CONFIG_VERSION, ENGINE_VERSION } from "@/lib/test-params";

export async function GET() {
  await headers();
  const mode = getStorageMode();
  let dbConnected = false;
  let dbError: string | undefined;

  if (isPostgresConfigured()) {
    try {
      await ensurePgSchema();
      await getPgPool().query("SELECT 1");
      dbConnected = true;
    } catch (err) {
      dbConnected = false;
      dbError = err instanceof Error ? err.name : "PgConnectionError";
    }
  }

  return NextResponse.json({
    ok: mode === "postgres" ? dbConnected : mode === "dev_memory",
    service: "crossveil-web-app",
    engineVersion: ENGINE_VERSION,
    configVersion: CONFIG_VERSION,
    storageMode: mode,
    postgresConfigured: isPostgresConfigured(),
    postgresConnected: dbConnected,
    ...(dbError ? { dbError } : {}),
  });
}
