import tokensData from "@/lib/generated/tokens.json";
import { contrastRatio, parseOklch, type WcagLevel, wcagLevel } from "./color-utils";

export interface TokenDefinition {
  name: string;
  light: string;
  dark: string;
}

export interface TokenGroup {
  id: string;
  label: string;
  description: string;
  tokens: TokenDefinition[];
}

export interface SemanticTokenPair {
  name: string;
  foreground: string;
  lightBackground: string;
  lightForeground: string;
  darkBackground: string;
  darkForeground: string;
  lightRatio: number | null;
  darkRatio: number | null;
  lightLevel: WcagLevel;
  darkLevel: WcagLevel;
}

const lightMap = tokensData.light as Record<string, string>;
const darkMap = tokensData.dark as Record<string, string>;

/** Recursively resolve `var(--x)` references inside a theme variable map. */
export function resolveToken(name: string, dark = false): string | null {
  const map = dark ? darkMap : lightMap;
  let value: string | undefined = map[name];
  const seen = new Set<string>();
  while (value && value.includes("var(") && !seen.has(value)) {
    seen.add(value);
    const match: RegExpMatchArray | null = value.match(/var\(--([\w-]+)\)/);
    if (!match) break;
    value = map[match[1]];
  }
  return value ?? null;
}

export function getTokenGroups(): TokenGroup[] {
  const all = Array.from(new Set([...Object.keys(lightMap)])).sort();
  const pick = (filter: (name: string) => boolean) =>
    all
      .filter(filter)
      .map((name) => ({
        name,
        light: lightMap[name] ?? "",
        dark: darkMap[name] ?? "",
      }));

  return [
    {
      id: "neutral",
      label: "Primitivas neutras",
      description: "Escala neutra OKLCH (croma 0). Prohibido usarla en componentes (R1).",
      tokens: pick((n) => n.startsWith("neutral-")),
    },
    {
      id: "accent",
      label: "Primitivas de acento",
      description: "Acentos cromáticos OKLCH: red, amber, green, blue, indigo.",
      tokens: pick((n) => /^(red|amber|green|blue|indigo)-/.test(n)),
    },
    {
      id: "surface",
      label: "Superficies semánticas",
      description: "Tokens de superficie con su par -foreground obligatorio (R2).",
      tokens: pick(
        (n) =>
          n.startsWith("background") ||
          n.startsWith("foreground") ||
          n.startsWith("card") ||
          n.startsWith("popover")
      ),
    },
    {
      id: "action",
      label: "Acciones y feedback",
      description: "primary, secondary, muted, accent, destructive, success, warning, info.",
      tokens: pick(
        (n) =>
          /^(primary|secondary|muted|accent|destructive|success|warning|info)(-|$)/.test(n)
      ),
    },
    {
      id: "structure",
      label: "Límites y foco",
      description: "border, input, ring. En dark usan alpha para adaptarse a la superficie.",
      tokens: pick((n) => /^(border|input|ring)$/.test(n)),
    },
    {
      id: "sidebar",
      label: "Shell / Sidebar",
      description: "Tokens dedicados al shell y la navegación lateral.",
      tokens: pick((n) => n.startsWith("sidebar")),
    },
    {
      id: "chart",
      label: "Gráficas",
      description: "5 categóricos separados en la rueda de tono.",
      tokens: pick((n) => n.startsWith("chart-")),
    },
    {
      id: "other",
      label: "Otros",
      description: "Radios y tokens auxiliares.",
      tokens: pick((n) => n === "radius"),
    },
  ].filter((g) => g.tokens.length > 0);
}

const SEMANTIC_PAIRS = [
  ["background", "foreground"],
  ["card", "card-foreground"],
  ["popover", "popover-foreground"],
  ["primary", "primary-foreground"],
  ["secondary", "secondary-foreground"],
  ["muted", "muted-foreground"],
  ["accent", "accent-foreground"],
  ["destructive", "destructive-foreground"],
  ["success", "success-foreground"],
  ["warning", "warning-foreground"],
  ["info", "info-foreground"],
  ["sidebar", "sidebar-foreground"],
] as const;

export function getSemanticPairs(): SemanticTokenPair[] {
  return SEMANTIC_PAIRS.map(([bg, fg]) => {
    const lightBackground = resolveToken(bg, false) ?? "";
    const lightForeground = resolveToken(fg, false) ?? "";
    const darkBackground = resolveToken(bg, true) ?? "";
    const darkForeground = resolveToken(fg, true) ?? "";

    const lightRatio = contrastRatio(lightForeground, lightBackground);
    const darkRatio = contrastRatio(darkForeground, darkBackground);

    return {
      name: bg,
      foreground: fg,
      lightBackground,
      lightForeground,
      darkBackground,
      darkForeground,
      lightRatio,
      darkRatio,
      lightLevel: lightRatio !== null ? wcagLevel(lightRatio) : "Fail",
      darkLevel: darkRatio !== null ? wcagLevel(darkRatio) : "Fail",
    };
  });
}

export function getZIndexTiers() {
  return [
    { name: "sticky", token: "--z-sticky", value: "10", components: "Sidebar desktop" },
    { name: "header", token: "--z-header", value: "20", components: "SiteHeader sticky" },
    { name: "overlay", token: "--z-overlay", value: "40", components: "DialogOverlay, SheetOverlay" },
    { name: "modal", token: "--z-modal", value: "50", components: "DialogContent, SheetContent, AlertDialog" },
    { name: "popover", token: "--z-popover", value: "60", components: "Popover, DropdownMenu, Select" },
    { name: "toast", token: "--z-toast", value: "70", components: "Sonner Toaster" },
    { name: "tooltip", token: "--z-tooltip", value: "80", components: "TooltipContent" },
  ];
}

export { parseOklch };
