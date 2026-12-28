import { connection } from "next/server";

import { getAgentScenario, renderAgentPrompt } from "@/lib/agent-scenarios";
import { getServerRegistryUrl } from "@/lib/config";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ scenario: string }> }
) {
  await connection();
  const { scenario: rawScenario } = await params;
  const id = rawScenario.replace(/\.md$/, "");
  const scenario = getAgentScenario(id);
  if (!scenario) {
    return new Response("Prompt no encontrado", {
      status: 404,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }
  const body = renderAgentPrompt(scenario, {
    registryUrl: getServerRegistryUrl(),
  });
  return new Response(body, {
    status: 200,
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}
