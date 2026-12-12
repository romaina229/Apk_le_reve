import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/services/api/client";

export type NotificationType = "info" | "success" | "warning" | "danger";

export interface AppNotification {
  id: number;
  title: string;
  message: string;
  type: NotificationType;
  is_read: boolean;
  created_at: string;
}

interface ApiList<T> { success: boolean; data: T }

export const NOTIFICATIONS_KEY = ["notifications"] as const;

export async function loadNotifications(): Promise<AppNotification[]> {
  const { data } = await apiClient.get<ApiList<AppNotification[]>>("/notifications");
  if (!data.success || !Array.isArray(data.data)) throw new Error("Réponse des notifications invalide.");
  return data.data;
}

/** Liste des notifications, actualisée toutes les 2 minutes (comme sur le web). */
export function useNotifications() {
  return useQuery({ queryKey: NOTIFICATIONS_KEY, queryFn: loadNotifications, refetchInterval: 120_000 });
}

export function countUnread(notifications: AppNotification[] | undefined): number {
  return (notifications ?? []).filter((n) => !n.is_read).length;
}
