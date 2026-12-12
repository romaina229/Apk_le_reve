import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import type { ComponentProps } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { Card, EmptyState, ErrorState, LoadingState, PrimaryButton, ScreenHeader } from "@/components/ui";
import { NOTIFICATIONS_KEY, countUnread, useNotifications } from "@/hooks/useNotifications";
import type { AppNotification, NotificationType } from "@/hooks/useNotifications";
import { apiClient } from "@/services/api/client";
import { colors, radius, spacing } from "@/theme";
import { getApiErrorMessage } from "@/utils/errors";
import { formatRelativeDate } from "@/utils/format";

type IconName = ComponentProps<typeof Ionicons>["name"];
type Filter = "all" | "unread" | "read";

const TYPE_STYLE: Record<NotificationType, { icon: IconName; color: string; bg: string }> = {
  info: { icon: "information-circle", color: "#2F6FB5", bg: "#E8F1FB" },
  success: { icon: "checkmark-circle", color: colors.success, bg: colors.successSoft },
  warning: { icon: "alert-circle", color: colors.warning, bg: colors.warningSoft },
  danger: { icon: "warning", color: colors.danger, bg: colors.dangerSoft },
};

const EMPTY_MESSAGE: Record<Filter, string> = {
  all: "Aucune notification pour le moment.",
  unread: "Aucune notification non lue : vous êtes à jour !",
  read: "Aucune notification lue.",
};

export default function NotificationsScreen() {
  const queryClient = useQueryClient();
  const query = useNotifications();
  const [filter, setFilter] = useState<Filter>("all");

  const notifications = query.data ?? [];
  const unread = countUnread(notifications);
  const visible = notifications.filter((n) => (filter === "unread" ? !n.is_read : filter === "read" ? n.is_read : true));

  const markRead = useMutation({
    mutationFn: async (id: number) => { await apiClient.patch(`/notifications/${id}/read`); },
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: NOTIFICATIONS_KEY });
      const previous = queryClient.getQueryData<AppNotification[]>(NOTIFICATIONS_KEY);
      queryClient.setQueryData<AppNotification[]>(NOTIFICATIONS_KEY, (old) => old?.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
      return { previous };
    },
    onError: (error, _id, context) => {
      if (context?.previous) queryClient.setQueryData(NOTIFICATIONS_KEY, context.previous);
      Alert.alert("Mise à jour impossible", getApiErrorMessage(error));
    },
  });

  const markAllRead = useMutation({
    mutationFn: async () => { await apiClient.post("/notifications/mark-all-read"); },
    onSuccess: () => { queryClient.setQueryData<AppNotification[]>(NOTIFICATIONS_KEY, (old) => old?.map((n) => ({ ...n, is_read: true }))); },
    onError: (error) => Alert.alert("Mise à jour impossible", getApiErrorMessage(error)),
  });

  const filters: { key: Filter; label: string }[] = [
    { key: "all", label: `Toutes (${notifications.length})` },
    { key: "unread", label: `Non lues (${unread})` },
    { key: "read", label: `Lues (${notifications.length - unread})` },
  ];

  return (
    <SafeAreaView edges={["top"]} style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={query.isRefetching} onRefresh={() => void query.refetch()} tintColor={colors.primary} />}>
        <ScreenHeader kicker="CENTRE D'ALERTES" title="Notifications" subtitle={unread > 0 ? `${unread} non lue${unread > 1 ? "s" : ""}` : "Vous êtes à jour"} />

        {unread > 0 ? <View style={styles.markAll}><PrimaryButton label="Tout marquer comme lu" variant="outline" icon="checkmark-done" onPress={() => markAllRead.mutate()} loading={markAllRead.isPending} /></View> : null}

        <View style={styles.filters}>
          {filters.map((item) => (
            <Pressable key={item.key} accessibilityRole="button" accessibilityState={{ selected: filter === item.key }} onPress={() => setFilter(item.key)} style={[styles.chip, filter === item.key && styles.chipActive]}>
              <Text style={[styles.chipText, filter === item.key && styles.chipTextActive]}>{item.label}</Text>
            </Pressable>
          ))}
        </View>

        {query.isLoading ? <LoadingState label="Chargement des notifications…" /> : query.isError && !query.data ? (
          <ErrorState message={getApiErrorMessage(query.error)} onRetry={() => void query.refetch()} />
        ) : visible.length === 0 ? (
          <EmptyState icon="notifications-outline" title="Rien à signaler" message={EMPTY_MESSAGE[filter]} />
        ) : (
          <View style={styles.list}>
            {visible.map((notification) => {
              const look = TYPE_STYLE[notification.type] ?? TYPE_STYLE.info;
              return (
                <Pressable
                  key={notification.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${notification.is_read ? "" : "Non lue. "}${notification.title}. ${notification.message}`}
                  accessibilityHint={notification.is_read ? undefined : "Appuyez pour marquer comme lue"}
                  onPress={() => { if (!notification.is_read) markRead.mutate(notification.id); }}
                >
                  <Card style={[styles.item, !notification.is_read && styles.itemUnread]}>
                    <View style={[styles.iconWrap, { backgroundColor: look.bg }]}><Ionicons name={look.icon} size={22} color={look.color} /></View>
                    <View style={styles.itemBody}>
                      <View style={styles.itemTop}>
                        <Text style={[styles.itemTitle, !notification.is_read && styles.itemTitleUnread]}>{notification.title}</Text>
                        {!notification.is_read ? <View style={styles.dot} /> : null}
                      </View>
                      <Text style={styles.itemMessage}>{notification.message}</Text>
                      <Text style={styles.itemDate}>{formatRelativeDate(notification.created_at)}</Text>
                    </View>
                  </Card>
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: 40 },
  markAll: { marginBottom: 14 },
  filters: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 },
  chip: { minHeight: 40, justifyContent: "center", paddingHorizontal: 14, borderRadius: radius.pill, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.muted, fontSize: 13, fontWeight: "600" },
  chipTextActive: { color: colors.white },
  list: { gap: 10 },
  item: { flexDirection: "row", gap: 12, padding: 14 },
  itemUnread: { borderColor: colors.primary, backgroundColor: "#FFFDFB" },
  iconWrap: { width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center" },
  itemBody: { flex: 1, gap: 4 },
  itemTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  itemTitle: { flex: 1, color: colors.text, fontSize: 15, fontWeight: "600" },
  itemTitleUnread: { fontWeight: "800" },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary },
  itemMessage: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  itemDate: { color: colors.subtle, fontSize: 12, marginTop: 2 },
});
