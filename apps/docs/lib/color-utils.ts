// Pure OKLCH → sRGB → WCAG relative luminance utilities (no dependencies).

export interface OklchColor {
  l: number;
  c: number;
  h: number;
  alpha: number;
}

/** Parse `oklch(L C H)` or `oklch(L C H / alpha)` strings. */
export function parseOklch(input: string): OklchColor | null {
  const normalized = input.trim();
  const match = normalized.match(
    /^oklch\(\s*([\d.]+%?)\s+([\d.]+)\s+([\d.]+)(?:deg)?(?:\s*\/\s*([\d.]+%?))?\s*\)$/
  );
  if (!match) return null;
  const l = match[1].endsWith("%") ? parseFloat(match[1]) / 100 : parseFloat(match[1]);
  const c = parseFloat(match[2]);
  const h = parseFloat(match[3]);
  let alpha = 1;
  if (match[4]) {
    alpha = match[4].endsWith("%") ? parseFloat(match[4]) / 100 : parseFloat(match[4]);
  }
  return { l, c, h, alpha };
}

function oklchToOklab({ l, c, h }: OklchColor): [number, number, number] {
  const hr = (h * Math.PI) / 180;
  return [l, c * Math.cos(hr), c * Math.sin(hr)];
}

function oklabToLinearRgb([l, a, b]: [number, number, number]): [number, number, number] {
  const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = l - 0.0894841775 * a - 1.291485548 * b;

  const l3 = l_ ** 3;
  const m3 = m_ ** 3;
  const s3 = s_ ** 3;

  return [
    4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3,
    -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3,
    -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3,
  ];
}

function linearToSrgb(value: number): number {
  const clamped = Math.min(1, Math.max(0, value));
  return clamped <= 0.0031308 ? clamped * 12.92 : 1.055 * clamped ** (1 / 2.4) - 0.055;
}

/** Convert an OKLCH color to standard sRGB in 0..1 range. */
export function oklchToSrgb(color: OklchColor): [number, number, number] {
  const linear = oklabToLinearRgb(oklchToOklab(color));
  return linear.map(linearToSrgb) as [number, number, number];
}

function srgbChannelToLinear(channel: number): number {
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

/** WCAG 2.1 relative luminance from an OKLCH color (alpha ignored). */
export function relativeLuminance(color: OklchColor): number {
  const [r, g, b] = oklchToSrgb(color).map(srgbChannelToLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio between two OKLCH color strings, or null if unparseable. */
export function contrastRatio(foreground: string, background: string): number | null {
  const fg = parseOklch(foreground);
  const bg = parseOklch(background);
  if (!fg || !bg) return null;
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export type WcagLevel = "AAA" | "AA" | "AA Large" | "Fail";

export function wcagLevel(ratio: number): WcagLevel {
  if (ratio >= 7) return "AAA";
  if (ratio >= 4.5) return "AA";
  if (ratio >= 3) return "AA Large";
  return "Fail";
}

export function formatRatio(ratio: number | null): string {
  if (ratio === null) return "—";
  return `${ratio.toFixed(2)}:1`;
}
