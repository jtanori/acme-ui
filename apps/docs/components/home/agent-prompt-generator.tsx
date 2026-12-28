"use client";

import * as React from "react";
import Link from "next/link";
import { Check, Copy, Download } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { AGENT_SCENARIOS, renderAgentPrompt } from "@/lib/agent-scenarios";

export function AgentPromptGenerator({
  registryBaseUrl,
  className,
}: {
  registryBaseUrl: string;
  className?: string;
}) {
  const scenarioId = React.useId();
  const pageNameId = React.useId();
  const notesId = React.useId();
  const [scenarioKey, setScenarioKey] = React.useState(AGENT_SCENARIOS[0].id);
  const [pageName, setPageName] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [copied, setCopied] = React.useState(false);

  const scenario = AGENT_SCENARIOS.find((item) => item.id === scenarioKey) ?? AGENT_SCENARIOS[0];
  const hasPageName = pageName.trim().length > 0;
  const prompt = renderAgentPrompt(scenario, {
    pageName: pageName.trim() || "[NOMBRE DE LA PÁGINA]",
    notes,
    registryUrl: registryBaseUrl,
  });

  React.useEffect(() => {
    setCopied(false);
  }, [scenarioKey, pageName, notes]);

  const copyPrompt = async () => {
    if (!hasPageName || typeof navigator === "undefined" || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const downloadPrompt = () => {
    if (!hasPageName || typeof window === "undefined") return;
    const blob = new Blob([prompt], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${scenario.id}-prompt.md`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Card className={className} data-slot="agent-prompt-generator">
      <CardHeader className="gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant="secondary" className="gap-2">
            Agentes
          </Badge>
          <span className="font-mono text-xs text-muted-foreground">prompt listo para copiar</span>
        </div>
        <CardTitle className="text-lg">Generador de prompts</CardTitle>
        <CardDescription>
          Elige un objetivo, describe tu página y copia un prompt preciso para tu agente.
          Determinista y sin llamadas a LLM.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor={scenarioId}>Escenario</Label>
          <Select value={scenarioKey} onValueChange={setScenarioKey}>
            <SelectTrigger id={scenarioId} className="w-full">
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
        </div>

        <div className="grid gap-2">
          <Label htmlFor={pageNameId}>Nombre de página o feature</Label>
          <Input
            id={pageNameId}
            value={pageName}
            onChange={(event) => setPageName(event.target.value)}
            placeholder="Landing de mi producto"
            aria-describedby={hasPageName ? undefined : `${pageNameId}-hint`}
          />
          {!hasPageName ? (
            <p id={`${pageNameId}-hint`} className="text-xs text-muted-foreground">
              Escribe un nombre para habilitar copiar y descargar.
            </p>
          ) : null}
        </div>

        <div className="grid gap-2">
          <Label htmlFor={notesId}>Notas adicionales (opcional)</Label>
          <Textarea
            id={notesId}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Ej.: incluye pricing y FAQ; usa mi router existente."
            rows={2}
          />
        </div>

        <Separator />

        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" size="sm" onClick={copyPrompt} disabled={!hasPageName}>
            {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
            Copiar prompt
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={downloadPrompt}
            disabled={!hasPageName}
          >
            <Download aria-hidden="true" />
            Descargar .md
          </Button>
          <Button asChild size="sm" variant="ghost">
            <Link href={`/docs/agents/guides/${scenario.id}`}>Ver guía</Link>
          </Button>
          <span role="status" aria-live="polite" className="text-xs text-muted-foreground">
            {copied ? "Prompt copiado" : ""}
          </span>
        </div>

        <div className="grid gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Vista previa
            </span>
            <span className="truncate text-xs text-muted-foreground">{scenario.title}</span>
          </div>
          <pre
            tabIndex={0}
            aria-label="Vista previa del prompt"
            data-agent-prompt-preview
            className="max-h-56 overflow-auto rounded-md border border-border bg-muted/30 p-3 font-mono text-xs leading-relaxed whitespace-pre-wrap break-words text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            {prompt}
          </pre>
        </div>
      </CardContent>
    </Card>
  );
}
