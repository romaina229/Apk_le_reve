const DEFAULT_API_URL = "https://wedplan-laravel-v2.onrender.com/api";
const configuredApiUrl = process.env.EXPO_PUBLIC_API_URL?.trim();

export const env = {
  apiUrl: (configuredApiUrl || DEFAULT_API_URL).replace(/\/$/, ""),
  isApiConfigured: true,
};

export function assertApiConfigured(): string {
  if (!env.apiUrl.startsWith("https://") && !__DEV__) {
    throw new Error("L'API doit utiliser HTTPS en production.");
  }
  return env.apiUrl;
}
