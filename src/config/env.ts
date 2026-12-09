const apiUrl = process.env.EXPO_PUBLIC_API_URL?.trim();

export const env = {
  apiUrl: apiUrl?.replace(/\\/$/, "") ?? "",
  isApiConfigured: Boolean(apiUrl),
};

export function assertApiConfigured(): string {
  if (!env.apiUrl) {
    throw new Error("API non configurée. Définissez EXPO_PUBLIC_API_URL dans votre fichier .env local.");
  }
  return env.apiUrl;
}
