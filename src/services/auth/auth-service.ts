import { isAxiosError } from "axios";
import { apiClient } from "@/services/api/client";
import { tokenStorage } from "@/services/auth/token-storage";

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  full_name: string | null;
  display_name: string | null;
  role: string;
  is_admin: boolean;
  last_login: string | null;
  created_at: string | null;
}

interface LoginResponse { success: boolean; message: string; token: string; user: AuthUser; }
interface RegisterPayload { username: string; email: string; full_name: string | null; password: string; password_confirmation: string; }
interface MeResponse { success: boolean; user: AuthUser & { wedding_date?: unknown; unread_notifs?: number }; }

export function getAuthErrorMessage(error: unknown): string {
  if (isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? "Connexion impossible. Vérifiez vos identifiants et votre connexion.";
  }
  return error instanceof Error ? error.message : "Une erreur inattendue est survenue.";
}

export const authService = {
  async register(payload: RegisterPayload): Promise<AuthUser> {
    const { data } = await apiClient.post<LoginResponse>("/auth/register", payload);
    if (!data.success || !data.token || !data.user) throw new Error(data.message || "Réponse d'inscription invalide.");
    await tokenStorage.set(data.token);
    return data.user;
  },
  async login(identifier: string, password: string): Promise<AuthUser> {
    const { data } = await apiClient.post<LoginResponse>("/auth/login", {
      login: identifier.trim(), password,
    });
    if (!data.success || !data.token || !data.user) {
      throw new Error(data.message || "Réponse de connexion invalide.");
    }
    await tokenStorage.set(data.token);
    return data.user;
  },
  async me(): Promise<AuthUser> {
    const { data } = await apiClient.get<MeResponse>("/auth/me");
    if (!data.success || !data.user) throw new Error("Impossible de récupérer le profil.");
    return data.user;
  },
  async logout(): Promise<void> {
    await apiClient.post("/auth/logout");
  },
};
