import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Card, ErrorState, LoadingState, ProgressBar } from "@/components/ui";
import { useAuth } from "@/contexts/AuthContext";
import { apiClient } from "@/services/api/client";
import { colors, radius, shadows, spacing } from "@/theme";
import { getApiErrorMessage } from "@/utils/errors";
import { formatLongDate, formatMoney } from "@/utils/format";

interface ExpenseStats {
  grand_total: number; paid_total: number; unpaid_total: number; payment_percentage: number;
  total_items: number; paid_items: number; unpaid_items: number;
}
interface WeddingInfo {
  fiance_nom_complet: string | null; fiancee_nom_complet: string | null; budget_total: number;
  wedding_date: string; days_until: number; days_since: number; is_past: boolean;
}
interface CategoryStat { id: number; name: string; color: string | null; total: number; paid: number; expense_count: number }
interface ApiResult<T> { success: boolean; data: T }

async function loadDashboard() {
  const [statsResponse, weddingResponse] = await Promise.all([
    apiClient.get<ApiResult<ExpenseStats>>("/expenses/stats"),
    apiClient.get<ApiResult<WeddingInfo | null>>("/wedding"),
  ]);
  if (!statsResponse.data.success || !weddingResponse.data.success) throw new Error("Les données du tableau de bord sont indisponibles.");
  return { stats: statsResponse.data.data, wedding: weddingResponse.data.data };
}

async function loadCategoryStats(): Promise<CategoryStat[]> {
  const { data } = await apiClient.get<ApiResult<CategoryStat[]>>("/expenses/category-stats");
  if (!data.success || !Array.isArray(data.data)) throw new Error("Statistiques par catégorie indisponibles.");
  return data.data;
}

export default function DashboardScreen() {
  const { user } = useAuth();
  const dashboard = useQuery({ queryKey: ["dashboard"], queryFn: loadDashboard });
  const categories = useQuery({ queryKey: ["category-stats"], queryFn: loadCategoryStats });

  const stats = dashboard.data?.stats;
  const wedding = dashboard.data?.wedding;
  const budget = wedding?.budget_total ?? 0;
  const spent = stats?.grand_total ?? 0;
  const budgetPercent = budget > 0 ? (spent / budget) * 100 : 0;
  const overBudget = budget > 0 && spent > budget;
  const firstName = user?.full_name?.split(" ")[0] ?? user?.username ?? "";
  const topCategories = (categories.data ?? []).filter((c) => Number(c.total) > 0).sort((a, b) => Number(b.total) - Number(a.total)).slice(0, 5);
  const maxCategory = Number(topCategories[0]?.total ?? 0);

  return (
    <SafeAreaView edges={["top"]} style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={dashboard.isRefetching} onRefresh={() => { void dashboard.refetch(); void categories.refetch(); }} tintColor={colors.primary} />}
      >
        <View style={styles.greetingBlock}>
          <Text style={styles.kicker}>LE RÊVE</Text>
          <Text style={styles.greeting}>Bonjour{firstName ? `, ${firstName}` : ""} 👋</Text>
          <Text style={styles.subheading}>Votre espace de préparation</Text>
        </View>

        {dashboard.isLoading ? <LoadingState label="Chargement de votre espace…" /> : dashboard.isError ? (
          <ErrorState message={getApiErrorMessage(dashboard.error)} onRetry={() => void dashboard.refetch()} />
        ) : (
          <>
            <View style={styles.hero}>
              <Text style={styles.heroLabel}>VOTRE MARIAGE</Text>
              <Text style={styles.heroTitle}>
                {wedding ? [wedding.fiance_nom_complet, wedding.fiancee_nom_complet].filter(Boolean).join(" & ") || "Votre grand jour" : "Votre histoire commence ici"}
              </Text>
              {wedding ? (
                <>
                  <Text style={styles.heroCount}>{wedding.is_past ? `J+${wedding.days_since}` : wedding.days_until === 0 ? "Aujourd'hui !" : `J-${wedding.days_until}`}</Text>
                  <Text style={styles.heroDetail}>{formatLongDate(wedding.wedding_date)}</Text>
                </>
              ) : (
                <Text style={styles.heroDetail}>Renseignez la date et le budget de votre mariage pour personnaliser votre espace.</Text>
              )}
              <Text onPress={() => router.push("/wedding")} accessibilityRole="link" style={styles.heroLink}>
                {wedding ? "Modifier les informations ›" : "Renseigner mon mariage ›"}
              </Text>
            </View>

            <Text style={styles.sectionTitle}>Vue financière</Text>
            <View style={styles.grid}>
              <Metric label="Budget prévu" value={budget > 0 ? formatMoney(budget) : "À définir"} />
              <Metric label="Dépenses" value={formatMoney(stats?.grand_total)} detail={`${stats?.total_items ?? 0} poste(s)`} />
              <Metric label="Déjà payé" value={formatMoney(stats?.paid_total)} detail={`${stats?.paid_items ?? 0} règlement(s)`} tone="success" />
              <Metric label="Reste à payer" value={formatMoney(stats?.unpaid_total)} detail={`${stats?.unpaid_items ?? 0} en attente`} tone="warning" />
            </View>

            {budget > 0 ? (
              <Card style={styles.block}>
                <View style={styles.rowBetween}>
                  <Text style={styles.cardTitle}>Utilisation du budget</Text>
                  <Text style={[styles.percent, overBudget && { color: colors.danger }]}>{Math.round(budgetPercent)} %</Text>
                </View>
                <View style={styles.barSpacing}><ProgressBar value={budgetPercent} color={overBudget ? colors.danger : colors.accent} /></View>
                <Text style={[styles.caption, overBudget && { color: colors.danger }]}>
                  {overBudget ? `Dépassement de ${formatMoney(spent - budget)}` : `${formatMoney(budget - spent)} de budget disponible`}
                </Text>
              </Card>
            ) : null}

            {topCategories.length > 0 ? (
              <Card style={styles.block}>
                <Text style={styles.cardTitle}>Principaux postes de dépense</Text>
                {topCategories.map((category) => (
                  <View key={category.id} style={styles.categoryRow}>
                    <View style={styles.rowBetween}>
                      <Text numberOfLines={1} style={styles.categoryName}>{category.name}</Text>
                      <Text style={styles.categoryAmount}>{formatMoney(Number(category.total))}</Text>
                    </View>
                    <View style={styles.barSpacingSmall}><ProgressBar value={maxCategory > 0 ? (Number(category.total) / maxCategory) * 100 : 0} color={category.color || colors.accent} /></View>
                  </View>
                ))}
              </Card>
            ) : (stats?.total_items ?? 0) === 0 ? (
              <Card style={styles.block}>
                <Text style={styles.cardTitle}>Commencez votre suivi</Text>
                <Text style={styles.caption}>Ajoutez votre première dépense depuis l&apos;onglet « Dépenses » pour voir apparaître votre budget ici.</Text>
              </Card>
            ) : null}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Metric({ label, value, detail, tone }: { label: string; value: string; detail?: string; tone?: "success" | "warning" }) {
  const accent = tone === "success" ? colors.success : tone === "warning" ? colors.warning : colors.text;
  return (
    <View style={styles.metric}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text adjustsFontSizeToFit numberOfLines={1} style={[styles.metricValue, { color: accent }]}>{value}</Text>
      {detail ? <Text style={styles.metricDetail}>{detail}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing["2xl"] },
  greetingBlock: { marginBottom: 22 },
  kicker: { color: colors.primary, fontSize: 12, fontWeight: "800", letterSpacing: 2 },
  greeting: { color: colors.text, fontSize: 28, lineHeight: 35, fontWeight: "700", marginTop: 6 },
  subheading: { color: colors.muted, fontSize: 14, marginTop: 3 },
  hero: { backgroundColor: colors.primary, borderRadius: radius.xl, padding: spacing.xl - 4, marginBottom: 26, ...shadows.hero },
  heroLabel: { color: "#F0D9E2", fontSize: 12, fontWeight: "800", letterSpacing: 1.6 },
  heroTitle: { color: colors.white, fontSize: 22, lineHeight: 29, fontWeight: "700", marginTop: 10 },
  heroCount: { color: colors.white, fontSize: 44, fontWeight: "800", marginTop: 14 },
  heroDetail: { color: "#F3E6EC", fontSize: 14, lineHeight: 20, marginTop: 4 },
  heroLink: { color: colors.white, fontSize: 14, fontWeight: "700", marginTop: 16, paddingVertical: 8, alignSelf: "flex-start" },
  sectionTitle: { color: colors.text, fontSize: 19, fontWeight: "700", marginBottom: 12 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  metric: { width: "48%", flexGrow: 1, minHeight: 102, backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: 15, justifyContent: "space-between", ...shadows.card },
  metricLabel: { color: colors.muted, fontSize: 12, fontWeight: "600" },
  metricValue: { fontSize: 18, fontWeight: "800", marginTop: 8 },
  metricDetail: { color: colors.subtle, fontSize: 12, marginTop: 4 },
  block: { marginTop: 16 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 10 },
  cardTitle: { color: colors.text, fontSize: 15, fontWeight: "700" },
  percent: { color: colors.primary, fontSize: 16, fontWeight: "800" },
  barSpacing: { marginTop: 14 },
  barSpacingSmall: { marginTop: 7 },
  caption: { color: colors.muted, fontSize: 13, lineHeight: 19, marginTop: 10 },
  categoryRow: { marginTop: 16 },
  categoryName: { color: colors.text, fontSize: 14, fontWeight: "600", flex: 1 },
  categoryAmount: { color: colors.muted, fontSize: 13, fontWeight: "700" },
});
