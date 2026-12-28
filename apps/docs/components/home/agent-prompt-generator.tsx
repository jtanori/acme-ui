"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { AGENT_SCENARIOS, renderAgentPrompt } from "@/lib/agent-scenarios";
import { cn } from "@/lib/utils";

const INLINE_TOKEN_CLASS =
  "inline-block h-auto min-w-0 w-auto rounded-sm border-0 bg-transparent px-0 py-0 text-inherit font-mono text-xs shadow-none placeholder:text-muted-foreground hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background";

export function AgentPromptGenerator({
  registryBaseUrl,
  className,
}: {
  registryBaseUrl: string;
  className?: string;
}) {
  const [scenarioKey, setScenarioKey] = React.useState(AGENT_SCENARIOS[0].id);
  const [pageName, setPageName] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [copied, setCopied] = React.useState(false);

  const scenario = AGENT_SCENARIOS.find((item) => item.id === scenarioKey) ?? AGENT_SCENARIOS[0];
  const registryUrl = registryBaseUrl.replace(/\/+$/, "");
  const prompt = renderAgentPrompt(scenario, {
    pageName,
    notes,
    registryUrl: registryBaseUrl,
  });
  const segments = scenario.promptTemplate.split(/(\{pageName\}|\{notes\}|\{registryUrl\})/g);

  React.useEffect(() => {
    setCopied(false);
  }, [scenarioKey, pageName, notes]);

  const copyPrompt = async () => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Card className={cn("w-full", className)} data-slot="agent-prompt-generator">
      <CardContent className="grid gap-3 p-4">
        <div
          data-agent-prompt-surface
          className="max-h-72 overflow-auto whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-foreground"
        >
          {"# Escenario\n"}
          <Select value={scenarioKey} onValueChange={setScenarioKey}>
            <SelectTrigger
              aria-label="Escenario"
              data-inline-scenario
              className={cn(INLINE_TOKEN_CLASS, "inline-flex items-center gap-1")}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {AGENT_SCENARIOS.map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  {item.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {"\n\n"}
          {segments.map((segment, index) => {
            if (segment === "{pageName}") {
              return (
                <Input
                  key={index}
                  data-inline-page-name
                  value={pageName}
                  onChange={(event) => setPageName(event.target.value)}
                  placeholder="[NOMBRE DE LA PÁGINA]"
                  aria-label="Nombre de página o feature"
                  style={{
                    width: `${Math.max(20, (pageName || "[NOMBRE DE LA PÁGINA]").length)}ch`,
                  }}
                  className={INLINE_TOKEN_CLASS}
                />
              );
            }
            if (segment === "{notes}") {
              return (
                <Textarea
                  key={index}
                  data-inline-notes
                  rows={1}
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="[NOTAS OPCIONALES]"
                  aria-label="Notas adicionales (opcional)"
                  className={cn(INLINE_TOKEN_CLASS, "w-full resize-none align-top")}
                />
              );
            }
            if (segment === "{registryUrl}") {
              return <React.Fragment key={index}>{registryUrl}</React.Fragment>;
            }
            return <React.Fragment key={index}>{segment}</React.Fragment>;
          })}
        </div>

        <div className="flex items-center justify-end gap-2">
          <Button type="button" size="sm" onClick={copyPrompt}>
            {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
            {copied ? "Copiado" : "Copiar"}
          </Button>
          <span role="status" aria-live="polite" className="sr-only">
            {copied ? "Prompt copiado" : ""}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
