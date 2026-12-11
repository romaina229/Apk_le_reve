import { create, isAxiosError } from "axios";
import { assertApiConfigured } from "@/config/env";
import { notifyUnauthorized } from "@/services/auth/session-events";
import { tokenStorage } from "@/services/auth/token-storage";

/**
 * Le backend est hébergé sur Render (plan gratuit) : après inactivité, le premier
 * appel peut prendre 30 à 60 s (démarrage à froid). Un délai de 15 s provoquait
 * des échecs, et donc des déconnexions injustifiées.
 */
const REQUEST_TIMEOUT_MS = 60_000;

/** Routes pour lesquelles un 401 signifie « identifiants incorrects », pas « session expirée ». */
const PUBLIC_AUTH_PATHS = ["/auth/login", "/auth/register", "/auth/forgot-password", "/auth/verify-reset-code", "/auth/reset-password"];

export const apiClient = create({
  baseURL: assertApiConfigured(),
  timeout: REQUEST_TIMEOUT_MS,
  headers: { Accept: "application/json", "Content-Type": "application/json" },
});

apiClient.interceptors.request.use(async (config) => {
  const token = await tokenStorage.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (isAxiosError(error) && error.response?.status === 401) {
      const url = error.config?.url ?? "";
      const isPublicAuthCall = PUBLIC_AUTH_PATHS.some((path) => url.includes(path));
      // Un mauvais mot de passe ne doit pas effacer une session ni déclencher de redirection.
      if (!isPublicAuthCall) {
        void tokenStorage.clear().catch(() => undefined);
        notifyUnauthorized();
      }
    }
    return Promise.reject(error);
  },
);

/** Vrai uniquement si le serveur a explicitement refusé le jeton (session expirée). */
export function isUnauthorizedError(error: unknown): boolean {
  return isAxiosError(error) && error.response?.status === 401;
}