import { isAxiosError } from "axios";

/** Message lisible pour n'importe quelle erreur d'appel API. */
export function getApiErrorMessage(error: unknown): string {
  if (isAxiosError<{ message?: string }>(error)) {
    if (error.code === "ECONNABORTED" || !error.response) {
      return "Serveur injoignable. Il peut être en cours de démarrage : patientez quelques secondes puis réessayez.";
    }
    return error.response.data?.message || "Une erreur est survenue. Réessayez.";
  }
  return error instanceof Error ? error.message : "Une erreur inattendue est survenue.";
}
