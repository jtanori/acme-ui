export const DEFAULT_REGISTRY_URL = "https://ui.acme.dev";

function normalizeBaseUrl(value: string): string {
  return value.trim().replace(/\/+$/, "");
}

const configuredRegistryUrl = (process.env.NEXT_PUBLIC_REGISTRY_URL || "").trim();

export const SITE_CONFIG = {
  registryUrl: normalizeBaseUrl(configuredRegistryUrl || DEFAULT_REGISTRY_URL),
};

/**
 * Server-side registry base URL. Precedence: `REGISTRY_URL` env secret
 * (server-only, read in RSC/layouts) > `NEXT_PUBLIC_REGISTRY_URL` >
 * `DEFAULT_REGISTRY_URL`. When no env var is set (local dev, CI, sandbox
 * previews) the public default applies. Call only from server components
 * and pass the result down to client components as a prop. Callers on
 * statically rendered routes must `await connection()` (next/server) first,
 * otherwise the value is baked at build time instead of request time.
 */
export function getServerRegistryUrl(): string {
  const secret =
    (typeof process !== "undefined" ? process.env.REGISTRY_URL : undefined) ?? "";
  const trimmed = secret.trim();
  return trimmed ? normalizeBaseUrl(trimmed) : SITE_CONFIG.registryUrl;
}

export function registryItemUrl(
  name: string,
  baseUrl: string = SITE_CONFIG.registryUrl
): string {
  return `${normalizeBaseUrl(baseUrl)}/r/${name}.json`;
}

export function canonicalizeRegistryUrls(
  text: string,
  baseUrl: string = SITE_CONFIG.registryUrl
): string {
  return text.replaceAll(DEFAULT_REGISTRY_URL, normalizeBaseUrl(baseUrl));
}
