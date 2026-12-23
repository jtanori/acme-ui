import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";

export async function GET() {
  const uptimeSeconds = Math.floor(process.uptime());

  let registryCount = 0;
  try {
    const registryDir = path.join(process.cwd(), "public/r");
    if (fs.existsSync(registryDir)) {
      registryCount = fs.readdirSync(registryDir).filter((f) => f.endsWith(".json")).length;
    }
  } catch {
    registryCount = 0;
  }

  return NextResponse.json(
    {
      status: "ok",
      timestamp: new Date().toISOString(),
      uptimeSeconds,
      version: process.env.npm_package_version || "1.0.0",
      contractsVersion: "1.0.0",
      registry: {
        itemsCount: registryCount,
        endpoint: "/r",
      },
      environment: process.env.NODE_ENV || "production",
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}
