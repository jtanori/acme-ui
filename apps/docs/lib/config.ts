export const DEFAULT_REGISTRY_URL = "https://ui.acme.dev";

function normalizeBaseUrl(value: string): string {
  return value.trim().replace(/\/+$/, "");
}

const configuredRegistryUrl = (process.env.NEXT_PUBLIC_REGISTRY_URL || "").trim();

export const SITE_CONFIG = {
  registryUrl: normalizeBaseUrl(configuredRegistryUrl || DEFAULT_REGISTRY_URL),
};

export function registryItemUrl(name: string): string {
  return `${SITE_CONFIG.registryUrl}/r/${name}.json`;
}

export function canonicalizeRegistryUrls(text: string): string {
  return text.replaceAll(DEFAULT_REGISTRY_URL, SITE_CONFIG.registryUrl);
}
