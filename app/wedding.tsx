import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { apiClient } from "@/services/api/client";
import { colors, radius, spacing } from "@/theme";

interface Wedding {
  id: number;
  fiance_nom_complet: string | null;
  fiancee_nom_complet: string | null;
  budget_total: number;
  wedding_date: string;
  days_until: number;
  days_since: number;
  is_past: boolean;
}
interface ApiResult<T> { success: boolean; data: T; message?: string; }
interface WeddingPayload {
  fiance_nom_complet: string;
  fiancee_nom_complet: string;
  budget_total: number;
  wedding_date: string;
}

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

export default function WeddingScreen() {
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ["wedding"], queryFn: getWedding });
  const [partnerOne, setPartnerOne] = useState("");
  const [partnerTwo, setPartnerTwo] = useState("");
  const [date, setDate] = useState("");
  const [budget, setBudget] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!query.data) return;
    setPartnerOne(query.data.fiance_nom_complet || "");
    setPartnerTwo(query.data.fiancee_nom_complet || "");
    setDate(query.data.wedding_date || "");
    setBudget(String(query.data.budget_total || 0));
  }, [query.data]);

  const mutation = useMutation({
    mutationFn: saveWedding,
    onSuccess: async (wedding) => {
      await queryClient.invalidateQueries({ queryKey: ["wedding"] });
      await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      setNotice("Les informations du mariage ont été enregistrées.");
      setError(null);
      setPartnerOne(wedding.fiance_nom_complet || "");
      setPartnerTwo(wedding.fiancee_nom_complet || "");
      setDate(wedding.wedding_date);
      setBudget(String(wedding.budget_total));
    },
    onError: (err: Error) => { setError(err.message); setNotice(null); },
  });

  function submit() {
    const cleanDate = date.trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(cleanDate) || Number.isNaN(Date.parse(cleanDate))) {
      setError("Saisissez une date valide au format AAAA-MM-JJ.");
      return;
    }
    const parsedBudget = Number(budget.replace(",", "."));
    if (!Number.isFinite(parsedBudget) || parsedBudget < 0) {
      setError("Le budget doit être un montant positif ou nul.");
      return;
    }
    setError(null);
    setNotice(null);
    mutation.mutate({
      fiance_nom_complet: partnerOne.trim(),
      fiancee_nom_complet: partnerTwo.trim(),
      wedding_date: cleanDate,
      budget_total: parsedBudget,
    });
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.back}>
          <Text style={styles.backText}>‹  Retour au tableau de bord</Text>
        </Pressable>
        <Text style={styles.kicker}>VOTRE HISTOIRE</Text>
        <Text style={styles.title}>Informations du mariage</Text>
        <Text style={styles.subtitle}>Renseignez les informations principales. Elles seront accessibles depuis votre espace web et mobile.</Text>

        {query.isLoading ? (
          <View style={styles.loading}><ActivityIndicator size="large" color={colors.primary} /><Text style={styles.helper}>Chargement…</Text></View>
        ) : query.isError ? (
          <View style={styles.card}>
            <Text style={styles.error}>{query.error instanceof Error ? query.error.message : "Erreur de chargement."}</Text>
            <Pressable onPress={() => void query.refetch()} style={styles.retry}><Text style={styles.buttonText}>Réessayer</Text></Pressable>
          </View>
        ) : (
          <>
            {query.data ? (
              <View style={styles.countdown}>
                <Text style={styles.countdownLabel}>{query.data.is_past ? "DATE DU MARIAGE PASSÉE" : "COMPTE À REBOURS"}</Text>
                <Text style={styles.countdownValue}>{query.data.is_past ? `J+${query.data.days_since}` : `J-${query.data.days_until}`}</Text>
                <Text style={styles.countdownDate}>{query.data.wedding_date}</Text>
              </View>
            ) : (
              <View style={styles.infoCard}><Text style={styles.infoText}>Votre date n'est pas encore enregistrée. Complétez les champs ci-dessous pour créer votre espace mariage.</Text></View>
            )}

            <View style={styles.card}>
              <Text style={styles.label}>Nom complet du futur marié</Text>
              <TextInput value={partnerOne} onChangeText={setPartnerOne} autoCapitalize="words" placeholder="Nom et prénoms" placeholderTextColor={colors.subtle} style={styles.input} />
              <Text style={styles.label}>Nom complet de la future mariée</Text>
              <TextInput value={partnerTwo} onChangeText={setPartnerTwo} autoCapitalize="words" placeholder="Nom et prénoms" placeholderTextColor={colors.subtle} style={styles.input} />
              <Text style={styles.label}>Date du mariage</Text>
              <TextInput value={date} onChangeText={setDate} placeholder="AAAA-MM-JJ" placeholderTextColor={colors.subtle} style={styles.input} autoCapitalize="none" />
              <Text style={styles.helper}>Format attendu : 2027-08-21</Text>
              <Text style={styles.label}>Budget global prévu (FCFA)</Text>
              <TextInput value={budget} onChangeText={setBudget} keyboardType="decimal-pad" placeholder="0" placeholderTextColor={colors.subtle} style={styles.input} />
              {notice ? <Text style={styles.notice}>{notice}</Text> : null}
              {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
              <Pressable accessibilityRole="button" disabled={mutation.isPending} onPress={submit} style={[styles.submit, mutation.isPending && styles.disabled]}>
                {mutation.isPending ? <ActivityIndicator color={colors.white} /> : <Text style={styles.buttonText}>Enregistrer les informations</Text>}
              </Pressable>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: 48 },
  back: { alignSelf: "flex-start", paddingVertical: 8, paddingRight: 16, marginBottom: 25 },
  backText: { color: colors.primary, fontSize: 13, fontWeight: "700" },
  kicker: { color: colors.primary, fontSize: 10, fontWeight: "800", letterSpacing: 1.6 },
  title: { color: colors.text, fontSize: 28, fontWeight: "700", marginTop: 8 },
  subtitle: { color: colors.muted, fontSize: 13, lineHeight: 20, marginTop: 8, marginBottom: 20 },
  countdown: { backgroundColor: colors.primary, borderRadius: radius.xl, padding: 22, marginBottom: 18 },
  countdownLabel: { color: "#F0D9E2", fontSize: 10, fontWeight: "800", letterSpacing: 1.4 },
  countdownValue: { color: colors.white, fontSize: 39, fontWeight: "800", marginTop: 8 },
  countdownDate: { color: "#F3E6EC", fontSize: 12, marginTop: 4 },
  infoCard: { backgroundColor: "#F5EAEF", padding: 16, borderRadius: radius.lg, marginBottom: 18 },
  infoText: { color: colors.primaryDark, fontSize: 12, lineHeight: 18 },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: 18 },
  label: { color: colors.text, fontSize: 12, fontWeight: "700", marginBottom: 8, marginTop: 17 },
  input: { minHeight: 52, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: 14, color: colors.text, backgroundColor: colors.surface, fontSize: 14 },
  helper: { color: colors.subtle, fontSize: 10, marginTop: 7 },
  submit: { minHeight: 54, backgroundColor: colors.primary, borderRadius: radius.lg, alignItems: "center", justifyContent: "center", marginTop: 24 },
  buttonText: { color: colors.white, fontSize: 13, fontWeight: "800" },
  disabled: { opacity: 0.6 },
  notice: { color: colors.success, fontSize: 12, marginTop: 15 },
  error: { color: colors.danger, fontSize: 12, lineHeight: 18, marginTop: 15 },
  retry: { alignSelf: "flex-start", paddingHorizontal: 16, paddingVertical: 10, borderRadius: radius.pill, backgroundColor: colors.primary, marginTop: 15 },
  loading: { minHeight: 220, alignItems: "center", justifyContent: "center", gap: 12 },
});
