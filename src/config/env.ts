const rawApiUrl = process.env.EXPO_PUBLIC_API_URL?.trim();

export const env = {
  apiUrl: rawApiUrl ? rawApiUrl.replace(/\/$/, "") : "",
  isApiConfigured: Boolean(rawApiUrl),
};

export function assertApiConfigured(): string {
  if (!env.apiUrl) {
    throw new Error("API non configurée. Définissez EXPO_PUBLIC_API_URL dans votre fichier .env local.");
  }
  if (!env.apiUrl.startsWith("https://") && !__DEV__) {
    throw new Error("L'API doit utiliser HTTPS en production.");
  }
  return env.apiUrl;
}
