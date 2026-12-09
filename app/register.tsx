import axios from "axios";
import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { apiClient } from "@/services/api/client";
import { tokenStorage } from "@/services/auth/token-storage";
import { useAuth } from "@/contexts/AuthContext";
import { colors, radius, spacing } from "@/theme";

function errorMessage(error: unknown): string {
  if (axios.isAxiosError<{ message?: string }>(error)) return error.response?.data?.message || "Inscription impossible. Réessayez.";
  return error instanceof Error ? error.message : "Une erreur inattendue est survenue.";
}

export default function RegisterScreen() {
  const { signIn } = useAuth();
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    if (username.trim().length < 3) return setError("Le nom d'utilisateur doit contenir au moins 3 caractères.");
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError("Saisissez une adresse e-mail valide.");
    if (password.length < 6) return setError("Le mot de passe doit contenir au moins 6 caractères.");
    if (password !== confirmation) return setError("Les mots de passe ne correspondent pas.");
    setLoading(true);
    setError(null);
    try {
      const { data } = await apiClient.post("/auth/register", {
        username: username.trim(),
        email: email.trim(),
        full_name: fullName.trim() || null,
        password,
        password_confirmation: confirmation,
      });
      if (!data.success || !data.token) throw new Error(data.message || "Réponse d'inscription invalide.");
      await tokenStorage.set(data.token);
      await signIn(username.trim(), password);
      router.replace("/dashboard");
    } catch (err) {
      await tokenStorage.clear().catch(() => undefined);
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.back}>
            <Text style={styles.backText}>‹  Retour</Text>
          </Pressable>
          <Text style={styles.kicker}>BIENVENUE CHEZ LE RÊVE</Text>
          <Text style={styles.title}>Créez votre espace.</Text>
          <Text style={styles.subtitle}>Quelques informations suffisent pour commencer à organiser votre mariage.</Text>

          <Text style={styles.label}>Nom complet (facultatif)</Text>
          <TextInput value={fullName} onChangeText={setFullName} autoCapitalize="words" placeholder="Votre nom complet" placeholderTextColor={colors.subtle} style={styles.input} />
          <Text style={styles.label}>Nom d'utilisateur</Text>
          <TextInput value={username} onChangeText={setUsername} autoCapitalize="none" autoCorrect={false} placeholder="3 caractères minimum" placeholderTextColor={colors.subtle} style={styles.input} />
          <Text style={styles.label}>Adresse e-mail</Text>
          <TextInput value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" placeholder="nom@exemple.com" placeholderTextColor={colors.subtle} style={styles.input} />
          <Text style={styles.label}>Mot de passe</Text>
          <TextInput value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" placeholder="6 caractères minimum" placeholderTextColor={colors.subtle} style={styles.input} />
          <Text style={styles.label}>Confirmer le mot de passe</Text>
          <TextInput value={confirmation} onChangeText={setConfirmation} secureTextEntry autoCapitalize="none" placeholder="Saisissez à nouveau le mot de passe" placeholderTextColor={colors.subtle} style={styles.input} />

          {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
          <Pressable accessibilityRole="button" disabled={loading} onPress={submit} style={[styles.button, loading && styles.disabled]}>
            {loading ? <ActivityIndicator color={colors.white} /> : <Text style={styles.buttonText}>Créer mon compte</Text>}
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => router.replace("/login")} style={styles.loginLink}>
            <Text style={styles.loginText}>Vous avez déjà un compte ? Se connecter</Text>
          </Pressable>
          <Text style={styles.note}>Votre compte utilise la même base de données que la version web Le Rêve.</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { flexGrow: 1, padding: spacing.xl, paddingTop: spacing.lg, paddingBottom: 40 },
  back: { alignSelf: "flex-start", paddingVertical: 8, paddingRight: 16, marginBottom: 28 },
  backText: { color: colors.primary, fontSize: 14, fontWeight: "700" },
  kicker: { color: colors.primary, fontSize: 10, fontWeight: "800", letterSpacing: 1.5 },
  title: { color: colors.text, fontSize: 30, lineHeight: 38, fontWeight: "700", marginTop: 9 },
  subtitle: { color: colors.muted, fontSize: 13, lineHeight: 21, marginTop: 8, marginBottom: 15 },
  label: { color: colors.text, fontSize: 12, fontWeight: "700", marginTop: 14, marginBottom: 7 },
  input: { minHeight: 51, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: 14, color: colors.text, backgroundColor: colors.surface, fontSize: 14 },
  error: { color: colors.danger, fontSize: 12, lineHeight: 18, marginTop: 14 },
  button: { minHeight: 54, backgroundColor: colors.primary, borderRadius: radius.lg, alignItems: "center", justifyContent: "center", marginTop: 24 },
  buttonText: { color: colors.white, fontSize: 14, fontWeight: "800" },
  disabled: { opacity: 0.6 },
  loginLink: { alignSelf: "center", paddingVertical: 16 },
  loginText: { color: colors.primary, fontSize: 12, fontWeight: "700" },
  note: { color: colors.subtle, fontSize: 10, lineHeight: 16, textAlign: "center", marginTop: 5 },
});
