import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Card, ErrorState, LoadingState, PrimaryButton, ScreenHeader } from "@/components/ui";
import { apiClient } from "@/services/api/client";
import { colors, radius, shadows, spacing } from "@/theme";
import { getApiErrorMessage } from "@/utils/errors";
import { formatLongDate, parseNumber } from "@/utils/format";
import { invalidateBudgetData } from "@/utils/invalidate";

interface Wedding {
  id: number; fiance_nom_complet: string | null; fiancee_nom_complet: string | null; budget_total: number;
  wedding_date: string; days_until: number; days_since: number; is_past: boolean;
}
interface ApiResult<T> { success: boolean; data: T; message?: string }
interface WeddingPayload { fiance_nom_complet: string; fiancee_nom_complet: string; budget_total: number; wedding_date: string }

async function getWedding(): Promise<Wedding | null> {
  const { data } = await apiClient.get<ApiResult<Wedding | null>>("/wedding");
  if (!data.success) throw new Error("Impossible de récupérer les informations du mariage.");
  return data.data;
}
async function saveWedding(payload: WeddingPayload): Promise<Wedding> {
  const { data } = await apiClient.post<ApiResult<Wedding>>("/wedding", payload);
  if (!data.success || !data.data) throw new Error(data.message || "Enregistrement impossible.");
  return data.data;
}

/** Construit « AAAA-MM-JJ » à partir de trois champs, ou renvoie null si la date n'existe pas. */
function buildIsoDate(day: string, month: string, year: string): string | null {
  const d = Number(day), m = Number(month), y = Number(year);
  if (!Number.isInteger(d) || !Number.isInteger(m) || !Number.isInteger(y) || year.length !== 4) return null;
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return null;
  return `${year}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

export default function WeddingScreen() {
  const query = useQuery({ queryKey: ["wedding"], queryFn: getWedding });
  return (
    <SafeAreaView edges={["top"]} style={styles.safe}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" refreshControl={<RefreshControl refreshing={query.isRefetching} onRefresh={() => void query.refetch()} tintColor={colors.primary} />}>
          <ScreenHeader kicker="VOTRE HISTOIRE" title="Informations du mariage" subtitle="Elles sont partagées entre votre espace web et mobile." />
          {query.isLoading ? <LoadingState /> : query.isError ? (
            <ErrorState message={getApiErrorMessage(query.error)} onRetry={() => void query.refetch()} />
          ) : (
            <WeddingForm key={query.data?.id ?? "new-wedding"} wedding={query.data ?? null} />
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function WeddingForm({ wedding }: { wedding: Wedding | null }) {
  const queryClient = useQueryClient();
  const [year = "", month = "", day = ""] = (wedding?.wedding_date ?? "").split("-");
  const [partnerOne, setPartnerOne] = useState(wedding?.fiance_nom_complet ?? "");
  const [partnerTwo, setPartnerTwo] = useState(wedding?.fiancee_nom_complet ?? "");
  const [dd, setDd] = useState(day);
  const [mm, setMm] = useState(month);
  const [yyyy, setYyyy] = useState(year);
  const [budget, setBudget] = useState(wedding ? String(wedding.budget_total) : "");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: saveWedding,
    onSuccess: async () => { await invalidateBudgetData(queryClient); setNotice("Les informations du mariage ont été enregistrées."); setError(null); },
    onError: (err) => { setError(getApiErrorMessage(err)); setNotice(null); },
  });

  function submit() {
    const isoDate = buildIsoDate(dd, mm, yyyy);
    if (!isoDate) { setError("Saisissez une date valide (jour, mois et année sur 4 chiffres)."); setNotice(null); return; }
    const parsedBudget = budget.trim() === "" ? 0 : parseNumber(budget);
    if (!Number.isFinite(parsedBudget) || parsedBudget < 0) { setError("Le budget doit être un montant positif ou nul."); setNotice(null); return; }
    setError(null); setNotice(null);
    mutation.mutate({ fiance_nom_complet: partnerOne.trim(), fiancee_nom_complet: partnerTwo.trim(), wedding_date: isoDate, budget_total: parsedBudget });
  }

  return (
    <>
      {wedding ? (
        <View style={styles.countdown}>
          <Text style={styles.countdownLabel}>{wedding.is_past ? "DATE DU MARIAGE PASSÉE" : "COMPTE À REBOURS"}</Text>
          <Text style={styles.countdownValue}>{wedding.is_past ? `J+${wedding.days_since}` : wedding.days_until === 0 ? "Aujourd'hui" : `J-${wedding.days_until}`}</Text>
          <Text style={styles.countdownDate}>{formatLongDate(wedding.wedding_date)}</Text>
        </View>
      ) : (
        <View style={styles.infoCard}><Text style={styles.infoText}>Votre date n&apos;est pas encore enregistrée. Complétez les champs pour créer votre espace mariage.</Text></View>
      )}

      <Card>
        <Text style={styles.label}>Nom complet du futur marié</Text>
        <TextInput accessibilityLabel="Nom complet du futur marié" value={partnerOne} onChangeText={setPartnerOne} autoCapitalize="words" placeholder="Nom et prénoms" placeholderTextColor={colors.subtle} style={styles.input} />
        <Text style={styles.label}>Nom complet de la future mariée</Text>
        <TextInput accessibilityLabel="Nom complet de la future mariée" value={partnerTwo} onChangeText={setPartnerTwo} autoCapitalize="words" placeholder="Nom et prénoms" placeholderTextColor={colors.subtle} style={styles.input} />

        <Text style={styles.label}>Date du mariage</Text>
        <View style={styles.dateRow}>
          <TextInput accessibilityLabel="Jour" value={dd} onChangeText={(v) => setDd(v.replace(/\D/g, "").slice(0, 2))} keyboardType="number-pad" placeholder="JJ" placeholderTextColor={colors.subtle} maxLength={2} style={[styles.input, styles.dateSmall]} />
          <TextInput accessibilityLabel="Mois" value={mm} onChangeText={(v) => setMm(v.replace(/\D/g, "").slice(0, 2))} keyboardType="number-pad" placeholder="MM" placeholderTextColor={colors.subtle} maxLength={2} style={[styles.input, styles.dateSmall]} />
          <TextInput accessibilityLabel="Année" value={yyyy} onChangeText={(v) => setYyyy(v.replace(/\D/g, "").slice(0, 4))} keyboardType="number-pad" placeholder="AAAA" placeholderTextColor={colors.subtle} maxLength={4} style={[styles.input, styles.dateYear]} />
        </View>

        <Text style={styles.label}>Budget global prévu (FCFA)</Text>
        <TextInput accessibilityLabel="Budget global prévu en FCFA" value={budget} onChangeText={setBudget} keyboardType="decimal-pad" placeholder="0" placeholderTextColor={colors.subtle} style={styles.input} />

        {notice ? <Text style={styles.notice}>{notice}</Text> : null}
        {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
        <View style={{ marginTop: 22 }}><PrimaryButton label="Enregistrer les informations" onPress={submit} loading={mutation.isPending} /></View>
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: 40 },
  countdown: { backgroundColor: colors.primary, borderRadius: radius.xl, padding: 22, marginBottom: 18, ...shadows.hero },
  countdownLabel: { color: "#F0D9E2", fontSize: 12, fontWeight: "800", letterSpacing: 1.4 },
  countdownValue: { color: colors.white, fontSize: 42, fontWeight: "800", marginTop: 8 },
  countdownDate: { color: "#F3E6EC", fontSize: 14, marginTop: 4 },
  infoCard: { backgroundColor: colors.primarySoft, padding: 16, borderRadius: radius.lg, marginBottom: 18 },
  infoText: { color: colors.primaryDark, fontSize: 13, lineHeight: 19 },
  label: { color: colors.text, fontSize: 13, fontWeight: "700", marginBottom: 8, marginTop: 16 },
  input: { minHeight: 52, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: 14, color: colors.text, backgroundColor: colors.surface, fontSize: 15 },
  dateRow: { flexDirection: "row", gap: 10 },
  dateSmall: { flex: 1, textAlign: "center" },
  dateYear: { flex: 1.6, textAlign: "center" },
  notice: { color: colors.success, backgroundColor: colors.successSoft, borderRadius: radius.md, padding: 12, fontSize: 13, marginTop: 16, overflow: "hidden" },
  error: { color: colors.danger, fontSize: 13, lineHeight: 19, marginTop: 14 },
});
