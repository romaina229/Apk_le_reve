import { useQuery } from "@tanstack/react-query";
import { Redirect, router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "@/contexts/AuthContext";
import { apiClient } from "@/services/api/client";
import { colors, radius, spacing } from "@/theme";

interface ExpenseStats {
  grand_total: number;
  paid_total: number;
  unpaid_total: number;
  payment_percentage: number;
  total_items: number;
  paid_items: number;
  unpaid_items: number;
}
interface WeddingInfo {
  fiance_nom_complet: string | null;
  fiancee_nom_complet: string | null;
  budget_total: number;
  wedding_date: string;
  days_until: number;
}
interface ApiResult<T> { success: boolean; data: T; }

async function loadDashboard() {
  const [statsResponse, weddingResponse] = await Promise.all([
    apiClient.get<ApiResult<ExpenseStats>>("/expenses/stats"),
    apiClient.get<ApiResult<WeddingInfo | null>>("/wedding"),
  ]);
  if (!statsResponse.data.success || !weddingResponse.data.success) {
    throw new Error("Les données du tableau de bord sont indisponibles.");
  }
  return { stats: statsResponse.data.data, wedding: weddingResponse.data.data };
}

function money(value: number): string {
  return `${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(value || 0)} FCFA`;
}

export default function DashboardScreen() {
  const { user, signOut, isLoading: isAuthLoading, isAuthenticated } = useAuth();
  const [signingOut, setSigningOut] = useState(false);
  const dashboard = useQuery({ queryKey: ["dashboard"], queryFn: loadDashboard, enabled: isAuthenticated });

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await signOut();
      router.replace("/welcome");
    } finally {
      setSigningOut(false);
    }
  }

  if (isAuthLoading) return <SafeAreaView style={styles.safe}><View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View></SafeAreaView>;
  if (!isAuthenticated) return <Redirect href="/welcome" />;

  const stats = dashboard.data?.stats;
  const wedding = dashboard.data?.wedding;
  const budget = wedding?.budget_total ?? 0;
  const spent = stats?.grand_total ?? 0;
  const budgetProgress = budget > 0 ? Math.min(100, (spent / budget) * 100) : 0;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={dashboard.isRefetching} onRefresh={() => void dashboard.refetch()} tintColor={colors.primary} />}
      >
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.kicker}>LE RÊVE</Text>
            <Text style={styles.greeting}>Bonjour{user?.full_name ? `, ${user.full_name.split(" ")[0]}` : ""}</Text>
            <Text style={styles.subheading}>Votre espace de préparation</Text>
          </View>
          <Pressable accessibilityRole="button" onPress={handleSignOut} disabled={signingOut} style={styles.logout}>
            {signingOut ? <ActivityIndicator size="small" color={colors.primary} /> : <Text style={styles.logoutText}>Quitter</Text>}
          </Pressable>
        </View>

        {dashboard.isLoading ? (
          <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /><Text style={styles.loadingText}>Chargement de votre espace…</Text></View>
        ) : dashboard.isError ? (
          <View style={styles.messageCard}>
            <Text style={styles.messageTitle}>Impossible de charger vos données</Text>
            <Text style={styles.messageText}>{dashboard.error instanceof Error ? dashboard.error.message : "Vérifiez votre connexion puis réessayez."}</Text>
            <Pressable onPress={() => void dashboard.refetch()} style={styles.retry}><Text style={styles.retryText}>Réessayer</Text></Pressable>
          </View>
        ) : (
          <>
            <View style={styles.hero}>
              <Text style={styles.heroLabel}>VOTRE MARIAGE</Text>
              <Text style={styles.heroTitle}>
                {wedding ? [wedding.fiance_nom_complet, wedding.fiancee_nom_complet].filter(Boolean).join(" & ") || "Votre grand jour" : "Votre histoire commence ici"}
              </Text>
              {wedding ? (
                <Text style={styles.heroDetail}>
                  {wedding.days_until > 0 ? `J-${wedding.days_until} avant le grand jour` : "Date de mariage enregistrée"}
                </Text>
              ) : (
                <Text style={styles.heroDetail}>Ajoutez les informations de votre mariage pour personnaliser votre espace.</Text>
              )}
            </View>

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Vue financière</Text>
              <Text style={styles.sectionHint}>Données synchronisées</Text>
            </View>
            <View style={styles.grid}>
              <Metric label="Budget prévu" value={money(budget)} detail={budget > 0 ? "Budget global" : "À définir"} />
              <Metric label="Dépenses" value={money(stats?.grand_total ?? 0)} detail={`${stats?.total_items ?? 0} poste(s)`} />
              <Metric label="Déjà payé" value={money(stats?.paid_total ?? 0)} detail={`${stats?.paid_items ?? 0} paiement(s)`} />
              <Metric label="À payer" value={money(stats?.unpaid_total ?? 0)} detail={`${stats?.unpaid_items ?? 0} en attente`} />
            </View>

            <Pressable accessibilityRole="button" onPress={() => router.push("/wedding")} style={styles.expensesAction}>
              <View style={styles.expensesActionText}>
                <Text style={styles.expensesActionTitle}>Informations du mariage</Text>
                <Text style={styles.expensesActionSubtitle}>Modifier les noms, la date et le budget</Text>
              </View>
              <Text style={styles.expensesArrow}>›</Text>
            </Pressable>

            <Pressable accessibilityRole="button" onPress={() => router.push("/expenses")} style={styles.expensesAction}>
              <View style={styles.expensesActionText}>
                <Text style={styles.expensesActionTitle}>Gérer mes dépenses</Text>
                <Text style={styles.expensesActionSubtitle}>Consulter, ajouter et suivre les règlements</Text>
              </View>
              <Text style={styles.expensesArrow}>›</Text>
            </Pressable>

            {budget > 0 ? (
              <View style={styles.progressCard}>
                <View style={styles.progressHeading}>
                  <Text style={styles.progressTitle}>Utilisation du budget</Text>
                  <Text style={styles.progressValue}>{budgetProgress.toFixed(0)} %</Text>
                </View>
                <View style={styles.track}><View style={[styles.fill, { width: `${budgetProgress}%` }]} /></View>
                <Text style={styles.progressCaption}>{money(Math.max(0, budget - spent))} de budget disponible</Text>
              </View>
            ) : null}

            <View style={styles.footerNote}>
              <Text style={styles.footerTitle}>Vos données, toujours à jour</Text>
              <Text style={styles.footerText}>L&apos;application mobile consulte les mêmes données que votre espace web Le Rêve.</Text>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Metric({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <View style={styles.metric}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text adjustsFontSizeToFit numberOfLines={1} style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricDetail}>{detail}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing["3xl"] },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 26 },
  headerText: { flex: 1 },
  kicker: { color: colors.primary, fontSize: 10, fontWeight: "800", letterSpacing: 2 },
  greeting: { color: colors.text, fontSize: 27, lineHeight: 34, fontWeight: "700", marginTop: 7 },
  subheading: { color: colors.muted, fontSize: 13, marginTop: 3 },
  logout: { minHeight: 42, paddingHorizontal: 14, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, justifyContent: "center", backgroundColor: colors.surface },
  logoutText: { color: colors.primary, fontWeight: "700", fontSize: 12 },
  center: { minHeight: 250, justifyContent: "center", alignItems: "center", gap: 14 },
  loadingText: { color: colors.muted, fontSize: 13 },
  hero: { backgroundColor: colors.primary, borderRadius: radius.xl, padding: spacing.xl, marginBottom: 28 },
  heroLabel: { color: "#F0D9E2", fontSize: 10, fontWeight: "800", letterSpacing: 1.6 },
  heroTitle: { color: colors.white, fontSize: 22, lineHeight: 29, fontWeight: "700", marginTop: 13 },
  heroDetail: { color: "#F3E6EC", fontSize: 13, lineHeight: 19, marginTop: 10 },
  sectionHeader: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", marginBottom: 13 },
  sectionTitle: { color: colors.text, fontSize: 18, fontWeight: "700" },
  sectionHint: { color: colors.subtle, fontSize: 10 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  metric: { width: "48%", flexGrow: 1, minHeight: 112, backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: 15, justifyContent: "space-between" },
  metricLabel: { color: colors.muted, fontSize: 11, fontWeight: "600" },
  metricValue: { color: colors.text, fontSize: 16, fontWeight: "700", marginTop: 10 },
  metricDetail: { color: colors.subtle, fontSize: 10, marginTop: 5 },
  expensesAction: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: 17, marginTop: 20 },
  expensesActionText: { flex: 1, gap: 5 },
  expensesActionTitle: { color: colors.text, fontSize: 14, fontWeight: "700" },
  expensesActionSubtitle: { color: colors.muted, fontSize: 11 },
  expensesArrow: { color: colors.primary, fontSize: 28, marginLeft: 12 },
  progressCard: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: 18, marginTop: 18 },
  progressHeading: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  progressTitle: { color: colors.text, fontSize: 13, fontWeight: "700" },
  progressValue: { color: colors.primary, fontSize: 14, fontWeight: "800" },
  track: { height: 8, backgroundColor: colors.border, borderRadius: radius.pill, overflow: "hidden", marginTop: 15 },
  fill: { height: "100%", backgroundColor: colors.accent, borderRadius: radius.pill },
  progressCaption: { color: colors.muted, fontSize: 11, marginTop: 10 },
  footerNote: { marginTop: 24, padding: 17, backgroundColor: "#F5EAEF", borderRadius: radius.lg },
  footerTitle: { color: colors.primaryDark, fontSize: 13, fontWeight: "700" },
  footerText: { color: colors.muted, fontSize: 11, lineHeight: 17, marginTop: 6 },
  messageCard: { padding: 20, backgroundColor: colors.surface, borderRadius: radius.lg, borderColor: colors.border, borderWidth: 1 },
  messageTitle: { color: colors.text, fontSize: 16, fontWeight: "700" },
  messageText: { color: colors.muted, fontSize: 13, lineHeight: 19, marginTop: 8 },
  retry: { alignSelf: "flex-start", paddingHorizontal: 18, paddingVertical: 11, borderRadius: radius.pill, backgroundColor: colors.primary, marginTop: 16 },
  retryText: { color: colors.white, fontWeight: "700", fontSize: 12 },
});
