import { connection } from "next/server";

import llms from "@/lib/generated/llms.json";
import { getServerRegistryUrl } from "@/lib/config";

export const dynamic = "force-dynamic";

export async function GET() {
  await connection();
  const body = llms.template.replaceAll("__REGISTRY_URL__", getServerRegistryUrl());
  return new Response(body, {
    status: 200,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}
