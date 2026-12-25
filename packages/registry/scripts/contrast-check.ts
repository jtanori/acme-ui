import { readFileSync } from "fs";
import { join } from "path";

// Proper OKLCH → relative luminance conversion for WCAG contrast
// Based on the OKLAB color space specification

function parseOklch(oklchStr: string): { l: number; c: number; h: number; alpha: number } | null {
  const match = oklchStr.match(
    /oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?\s*\)/
  );
  if (!match) return null;
  return {
    l: parseFloat(match[1]),
    c: parseFloat(match[2]),
    h: parseFloat(match[3]),
    alpha: match[4] ? parseFloat(match[4]) : 1,
  };
}

// OKLCH → OKLab
function oklchToOklab({ l, c, h }: { l: number; c: number; h: number }): [number, number, number] {
  const hr = (h * Math.PI) / 180;
  return [l, c * Math.cos(hr), c * Math.sin(hr)];
}

// OKLab → linear RGB (using the OKLAB to sRGB conversion matrix)
function oklabToLinearRgb([l, a, b]: [number, number, number]): [number, number, number] {
  const l_ = l + 0.396337 * a + 0.215803 * b;
  const m_ = l - 0.105561 * a - 0.063889 * b;
  const s_ = l - 0.089484 * a - 1.291485 * b;

  const l3 = l_ ** 3;
  const m3 = m_ ** 3;
  const s3 = s_ ** 3;

  const r = 4.076741 * l3 - 3.307711 * m3 + 0.230969 * s3;
  const g = -1.268438 * l3 + 2.609757 * m3 - 0.341391 * s3;
  const bb = -0.004196 * l3 - 0.703418 * m3 + 1.707614 * s3;

  return [r, g, bb];
}

// Relative luminance from linear RGB (WCAG definition)
function linearRgbToLuminance([r, g, b]: [number, number, number]): number {
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function oklchToLuminance(oklchStr: string): number | null {
  const oklch = parseOklch(oklchStr);
  if (!oklch) return null;
  // Alpha must be fully opaque for an exact WCAG pair ratio.
  if (oklch.alpha !== 1) return null;
  const oklab = oklchToOklab(oklch);
  const rgb = oklabToLinearRgb(oklab);
  return linearRgbToLuminance(rgb);
}

function contrastRatio(l1: number, l2: number): number {
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function checkContrast() {
  const tokensPath = join(import.meta.dirname, "../../tokens/globals.css");
  const baseThemePath = join(import.meta.dirname, "../themes/base.css");
  const css = readFileSync(tokensPath, "utf-8");
  const baseCss = readFileSync(baseThemePath, "utf-8");

  const errors: string[] = [];
  const warnings: string[] = [];

  const normalizedTokens = css
    .replace(/^\s*@import\s+"tailwindcss";\s*$/m, "")
    .replace(/^\s*\/\*\s*Dark mode por clase[^*]*\*\/\s*$/m, "")
    .replace(/^\s*@custom-variant\s+dark\s*\(&:is\(\.dark \*\)\);\s*$/m, "")
    .trimStart();
  if (normalizedTokens !== baseCss.trimStart()) {
    errors.push("themes/base.css drifted from packages/tokens/globals.css");
  }
  if (!css.includes("--color-primary-hover: var(--primary-hover);")) {
    errors.push("globals.css missing @theme inline mapping --color-primary-hover");
  }
  if (!baseCss.includes("--color-primary-hover: var(--primary-hover);")) {
    errors.push("themes/base.css missing @theme inline mapping --color-primary-hover");
  }

  // Extract all :root and .dark blocks and merge their variables
  const rootMatches = css.matchAll(/:root\s*\{([^}]+)\}/gs);
  const darkMatches = css.matchAll(/\.dark\s*\{([^}]+)\}/gs);

  const rootVars: Record<string, string> = {};
  const darkVars: Record<string, string> = {};

  for (const m of rootMatches) {
    Object.assign(rootVars, parseVars(m[1]));
  }
  // Dark theme inherits root variables, then overrides with dark-specific values
  Object.assign(darkVars, rootVars);
  for (const m of darkMatches) {
    Object.assign(darkVars, parseVars(m[1]));
  }

  if (Object.keys(rootVars).length === 0 || Object.keys(darkVars).length === 0) {
    console.error("Could not parse :root or .dark blocks");
    process.exit(1);
  }

  // Check critical pairs for both themes
  const pairs = [
    ["background", "foreground", 15],
    ["muted", "muted-foreground", 4.5],
    ["primary", "primary-foreground", 4.5],
    ["primary-hover", "primary-foreground", 4.5],
    ["secondary", "secondary-foreground", 4.5],
    ["accent", "accent-foreground", 4.5],
    ["sidebar-accent", "sidebar-accent-foreground", 4.5],
    ["destructive", "destructive-foreground", 4.5],
    ["success", "success-foreground", 4.5],
    ["warning", "warning-foreground", 4.5],
    ["info", "info-foreground", 4.5],
  ];

  for (const [bg, fg, minRatio] of pairs) {
    for (const [theme, vars] of [["light", rootVars], ["dark", darkVars]] as const) {
      const bgVal = resolveVar(vars[bg], vars);
      const fgVal = resolveVar(vars[fg], vars);

      if (!bgVal || !fgVal) {
        errors.push(`${theme}: could not resolve ${bg} or ${fg}`);
        continue;
      }

      const bgLum = extractLuminance(bgVal);
      const fgLum = extractLuminance(fgVal);

      if (bgLum === null || fgLum === null) {
        errors.push(`${theme}: could not evaluate contrast for ${bg} or ${fg}`);
        continue;
      }

      const ratio = contrastRatio(bgLum, fgLum);

      if (ratio < minRatio) {
        errors.push(
          `${theme}: ${bg}/${fg} contrast ${ratio.toFixed(2)} < ${minRatio}:1`
        );
      } else {
        console.log(`✓ ${theme}: ${bg}/${fg} = ${ratio.toFixed(2)}:1`);
      }
    }
  }

  if (warnings.length > 0) {
    console.warn("\nWarnings:");
    for (const w of warnings) console.warn(`  ⚠ ${w}`);
  }

  if (errors.length > 0) {
    console.error("\nContrast check failed:\n");
    for (const e of errors) console.error(`  ✗ ${e}`);
    process.exit(1);
  }

  console.log("\n✓ All contrast checks passed");
}

function parseVars(block: string): Record<string, string> {
  const vars: Record<string, string> = {};
  const matches = block.matchAll(/--([\w-]+):\s*([^;]+);/g);
  for (const m of matches) {
    vars[m[1]] = m[2].trim();
  }
  return vars;
}

function resolveVar(value: string | undefined, vars: Record<string, string>): string | null {
  if (!value) return null;
  const varMatch = value.match(/var\(--([\w-]+)\)/);
  if (varMatch) {
    return resolveVar(vars[varMatch[1]], vars);
  }
  return value;
}

function extractLuminance(value: string): number | null {
  return oklchToLuminance(value);
}

checkContrast();
