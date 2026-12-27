import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";

import site from "@/lib/generated/site.json";
import docsPackage from "../../../package.json";

export async function GET() {
  const uptimeSeconds = Math.floor(process.uptime());

  let registryCount = 0;
  try {
    const registryDir = path.join(process.cwd(), "public/r");
    const indexPath = path.join(registryDir, "index.json");
    if (fs.existsSync(indexPath)) {
      const index = JSON.parse(fs.readFileSync(indexPath, "utf-8"));
      registryCount = Array.isArray(index) ? index.length : 0;
    }
  } catch {
    registryCount = 0;
  }

  return NextResponse.json(
    {
      status: "ok",
      timestamp: new Date().toISOString(),
      uptimeSeconds,
      version: docsPackage.version,
      contractsVersion: site.version,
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
