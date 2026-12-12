import { Ionicons } from "@expo/vector-icons";
import { useMutation } from "@tanstack/react-query";
import Constants from "expo-constants";
import { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { openLegal } from "@/components/LegalLinks";
import { Card, PrimaryButton, ScreenHeader } from "@/components/ui";
import { useAuth } from "@/contexts/AuthContext";
import { apiClient } from "@/services/api/client";
import { tokenStorage } from "@/services/auth/token-storage";
import { colors, radius, spacing } from "@/theme";
import { getApiErrorMessage } from "@/utils/errors";

interface ChangePasswordResponse { success: boolean; message?: string; token?: string }
interface ChangePasswordInput { current: string; next: string; confirmation: string }

async function changePassword(input: ChangePasswordInput): Promise<void> {
  const { data } = await apiClient.put<ChangePasswordResponse>("/auth/change-password", {
    current_password: input.current,
    password: input.next,
    password_confirmation: input.confirmation,
    device_name: "mobile",
  });
  if (!data.success) throw new Error(data.message || "Changement impossible.");
  // Le serveur révoque tous les jetons : on conserve immédiatement le nouveau pour ne pas être déconnecté.
  if (data.token) await tokenStorage.set(data.token);
}

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  const [signingOut, setSigningOut] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: changePassword,
    onSuccess: () => { setNotice("Votre mot de passe a été modifié."); setError(null); setCurrent(""); setNext(""); setConfirmation(""); setShowPassword(false); },
    onError: (err) => { setError(getApiErrorMessage(err)); setNotice(null); },
  });

  function submitPassword() {
    if (!current) return setError("Saisissez votre mot de passe actuel.");
    if (next.length < 6) return setError("Le nouveau mot de passe doit contenir au moins 6 caractères.");
    if (next !== confirmation) return setError("Les deux mots de passe ne correspondent pas.");
    setError(null); setNotice(null);
    mutation.mutate({ current, next, confirmation });
  }

  function confirmSignOut() {
    Alert.alert("Se déconnecter ?", "Vous devrez saisir à nouveau vos identifiants.", [
      { text: "Annuler", style: "cancel" },
      { text: "Se déconnecter", style: "destructive", onPress: () => { setSigningOut(true); void signOut().finally(() => setSigningOut(false)); } },
    ]);
  }

  const displayName = user?.full_name || user?.username || "Mon compte";
  const initial = displayName.trim().charAt(0).toUpperCase() || "R";

  return (
    <SafeAreaView edges={["top"]} style={styles.safe}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <ScreenHeader kicker="MON COMPTE" title="Profil" />

          <Card style={styles.identity}>
            <View style={styles.avatar}><Text style={styles.avatarText}>{initial}</Text></View>
            <View style={styles.identityText}>
              <Text style={styles.name}>{displayName}</Text>
              <Text style={styles.email}>{user?.email}</Text>
              <Text style={styles.username}>@{user?.username}</Text>
            </View>
          </Card>

          <Card style={styles.block}>
            <Text accessibilityRole="button" onPress={() => { setShowPassword((v) => !v); setError(null); setNotice(null); }} style={styles.rowTitle}>
              Modifier mon mot de passe
            </Text>
            <Ionicons name={showPassword ? "chevron-up" : "chevron-down"} size={20} color={colors.primary} style={styles.chevron} />
            {showPassword ? (
              <View>
                <Text style={styles.label}>Mot de passe actuel</Text>
                <TextInput accessibilityLabel="Mot de passe actuel" value={current} onChangeText={setCurrent} secureTextEntry autoCapitalize="none" autoComplete="current-password" style={styles.input} />
                <Text style={styles.label}>Nouveau mot de passe</Text>
                <TextInput accessibilityLabel="Nouveau mot de passe" value={next} onChangeText={setNext} secureTextEntry autoCapitalize="none" autoComplete="new-password" placeholder="6 caractères minimum" placeholderTextColor={colors.subtle} style={styles.input} />
                <Text style={styles.label}>Confirmer le nouveau mot de passe</Text>
                <TextInput accessibilityLabel="Confirmer le nouveau mot de passe" value={confirmation} onChangeText={setConfirmation} secureTextEntry autoCapitalize="none" style={styles.input} />
                {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
                <View style={{ marginTop: 18 }}><PrimaryButton label="Enregistrer le mot de passe" onPress={submitPassword} loading={mutation.isPending} /></View>
              </View>
            ) : null}
          </Card>
          {notice ? <Text style={styles.notice}>{notice}</Text> : null}

          <Text style={styles.sectionTitle}>Informations légales</Text>
          <Card style={styles.legalCard}>
            {([["privacy", "Politique de confidentialité"], ["terms", "Conditions d'utilisation"], ["mentions", "Mentions légales"]] as const).map(([doc, label], index) => (
              <Pressable key={doc} accessibilityRole="button" accessibilityLabel={label} onPress={() => openLegal(doc)} style={[styles.legalRow, index > 0 && styles.legalRowBorder]}>
                <Text style={styles.legalLabel}>{label}</Text>
                <Ionicons name="chevron-forward" size={18} color={colors.subtle} />
              </Pressable>
            ))}
          </Card>

          <View style={styles.signOut}><PrimaryButton label="Se déconnecter" variant="danger" icon="log-out-outline" onPress={confirmSignOut} loading={signingOut} /></View>

          <Text style={styles.version}>Le Rêve · version {Constants.expoConfig?.version ?? "1.0.0"}</Text>
          <Text style={styles.version}>Une solution Shalom Digital Solutions</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: 40 },
  identity: { flexDirection: "row", alignItems: "center", gap: 16 },
  avatar: { width: 62, height: 62, borderRadius: 31, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center" },
  avatarText: { color: colors.white, fontSize: 26, fontWeight: "700" },
  identityText: { flex: 1, gap: 2 },
  name: { color: colors.text, fontSize: 18, fontWeight: "700" },
  email: { color: colors.muted, fontSize: 14 },
  username: { color: colors.subtle, fontSize: 13 },
  block: { marginTop: 16 },
  rowTitle: { color: colors.text, fontSize: 15, fontWeight: "700", paddingVertical: 8, paddingRight: 36 },
  chevron: { position: "absolute", right: 16, top: 20 },
  label: { color: colors.text, fontSize: 13, fontWeight: "700", marginBottom: 8, marginTop: 14 },
  input: { minHeight: 52, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: 14, color: colors.text, backgroundColor: colors.surface, fontSize: 15 },
  error: { color: colors.danger, fontSize: 13, lineHeight: 19, marginTop: 14 },
  notice: { color: colors.success, backgroundColor: colors.successSoft, borderRadius: radius.md, padding: 12, fontSize: 13, marginTop: 14, overflow: "hidden" },
  sectionTitle: { color: colors.text, fontSize: 15, fontWeight: "700", marginTop: 24, marginBottom: 10 },
  legalCard: { padding: 0, overflow: "hidden" },
  legalRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: 54, paddingHorizontal: 16 },
  legalRowBorder: { borderTopWidth: 1, borderTopColor: colors.border },
  legalLabel: { color: colors.text, fontSize: 15 },
  signOut: { marginTop: 26 },
  version: { color: colors.subtle, fontSize: 12, textAlign: "center", marginTop: 14 },
});
