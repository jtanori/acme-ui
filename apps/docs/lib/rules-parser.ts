import rulesData from "@/lib/generated/rules.json";

export type RuleCategory =
  | "Tokens"
  | "Componentes"
  | "Superficies"
  | "Estados"
  | "Arquetipos"
  | "Distribución"
  | "General";

export interface Rule {
  id: string;
  number: number;
  title: string;
  category: RuleCategory;
  description: string;
  level: "Inviolable" | "Contrato" | "Arquitectura";
  text: string;
}

const CATEGORY_BY_RANGE: Array<{ from: number; to: number; category: RuleCategory; level: Rule["level"] }> = [
  { from: 1, to: 6, category: "Tokens", level: "Inviolable" },
  { from: 7, to: 12, category: "Componentes", level: "Contrato" },
  { from: 13, to: 18, category: "Superficies", level: "Contrato" },
  { from: 19, to: 25, category: "Estados", level: "Inviolable" },
  { from: 26, to: 30, category: "Arquetipos", level: "Arquitectura" },
  { from: 31, to: 35, category: "Distribución", level: "Arquitectura" },
];

function categoryFor(n: number) {
  return CATEGORY_BY_RANGE.find((c) => n >= c.from && n <= c.to) ?? {
    category: "General" as RuleCategory,
    level: "Contrato" as const,
  };
}

function cleanDescription(raw: string): string {
  // Descripciones de rules.json: "**R3:** theming = ..." (reglas individuales)
  // o "R7 cn() al final, consumidor gana ·" (índice maestro de SPEC.md)
  return raw
    .replace(/^\*\*R\d+(?:\s*·[^*]*)?:\*\*\s*/, "")
    .replace(/^R\d+\s+/, "")
    .replace(/\s*·\s*$/, "")
    .trim();
}

/** First sentence separator (`.`/`:`) that is not inside a backtick code span. */
function extractTitle(description: string, n: number): string {
  let inCode = false;
  for (let i = 0; i < description.length; i += 1) {
    const ch = description[i];
    if (ch === "`") {
      inCode = !inCode;
    } else if (!inCode && (ch === "." || ch === ":")) {
      const candidate = description.slice(0, i).trim();
      if (candidate) return candidate;
    }
  }
  return description.trim() || `Regla R${n}`;
}

export function getRules(): Rule[] {
  const rawRules = (rulesData as { rules?: Array<{ id: string; description: string }> }).rules ?? [];
  const map = new Map<number, Rule>();

  for (const r of rawRules) {
    const n = parseInt(r.id.replace("R", ""), 10);
    if (Number.isNaN(n) || n < 1 || n > 35) continue;
    const { category, level } = categoryFor(n);
    const description = cleanDescription(r.description);
    map.set(n, {
      id: `R${n}`,
      number: n,
      title: extractTitle(description, n),
      category,
      description,
      level,
      text: description,
    });
  }

  // Rellena huecos (si el parser no los extrajo) para no romper el catálogo.
  for (let n = 1; n <= 35; n++) {
    if (!map.has(n)) {
      const { category, level } = categoryFor(n);
      map.set(n, {
        id: `R${n}`,
        number: n,
        title: `Regla R${n}`,
        category,
        description: "Ver SPEC.md para el detalle de esta regla.",
        level,
        text: "Ver SPEC.md para el detalle de esta regla.",
      });
    }
  }

  return Array.from(map.values()).sort((a, b) => a.number - b.number);
}

export const RULE_CATEGORIES: RuleCategory[] = [
  "Tokens",
  "Componentes",
  "Superficies",
  "Estados",
  "Arquetipos",
  "Distribución",
];
