import { connection } from "next/server";

import templates from "@/lib/generated/agent-templates.json";
import { getServerRegistryUrl } from "@/lib/config";

export const dynamic = "force-dynamic";

export async function GET() {
  await connection();
  const body = templates.buildPage.replaceAll("__REGISTRY_URL__", getServerRegistryUrl());
  return new Response(body, {
    status: 200,
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}
