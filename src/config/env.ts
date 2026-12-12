const DEFAULT_API_URL = "https://wedplan-laravel-v2.onrender.com/api";
const configuredApiUrl = process.env.EXPO_PUBLIC_API_URL?.trim();

function normalizeApiUrl(value: string): string {
  const withoutTrailingSlash = value.replace(/\/$/, "");
  // Corrige une variable EAS éventuellement renseignée avec /pai au lieu de /api.
  return withoutTrailingSlash.replace(/\/pai$/i, "/api");
}

export const env = {
  apiUrl: normalizeApiUrl(configuredApiUrl || DEFAULT_API_URL),
  isApiConfigured: true,
};

export function assertApiConfigured(): string {
  if (!env.apiUrl.startsWith("https://") && !__DEV__) {
    throw new Error("L'API doit utiliser HTTPS en production.");
  }
  return env.apiUrl;
}
