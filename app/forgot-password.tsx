import { isAxiosError } from "axios";
import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { apiClient } from "@/services/api/client";
import { colors, radius, spacing } from "@/theme";

type Step = "email" | "code" | "password";

function apiMessage(error: unknown): string {
  if (isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message || "Une erreur réseau est survenue. Réessayez.";
  }
  return error instanceof Error ? error.message : "Une erreur inattendue est survenue.";
}

export default function ForgotPasswordScreen() {
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function requestCode() {
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError("Saisissez une adresse e-mail valide.");
      return;
    }
    setLoading(true);
    setError(null);
    setNotice(null);
    try {
      const { data } = await apiClient.post("/auth/forgot-password", { email: email.trim() });
      if (!data.success) throw new Error(data.message || "Demande impossible.");
      setStep("code");
      setNotice("Si cette adresse est associée à un compte, un code de vérification a été envoyé.");
    } catch (err) {
      setError(apiMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function verifyCode() {
    if (!/^\d{6}$/.test(code)) {
      setError("Le code doit contenir exactement 6 chiffres.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const { data } = await apiClient.post("/auth/verify-reset-code", { email: email.trim(), code });
      if (!data.success) throw new Error(data.message || "Code invalide ou expiré.");
      setStep("password");
      setNotice("Code vérifié. Choisissez maintenant un nouveau mot de passe.");
    } catch (err) {
      setError(apiMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function resetPassword() {
    if (password.length < 8) {
      setError("Le nouveau mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    if (password !== confirmation) {
      setError("Les deux mots de passe ne correspondent pas.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const { data } = await apiClient.post("/auth/reset-password", {
        email: email.trim(),
        code,
        password,
        password_confirmation: confirmation,
      });
      if (!data.success) throw new Error(data.message || "Réinitialisation impossible.");
      setNotice("Votre mot de passe a été réinitialisé. Vous pouvez vous connecter.");
      setTimeout(() => router.replace("/login"), 900);
    } catch (err) {
      setError(apiMessage(err));
    } finally {
      setLoading(false);
    }
  }

  const action = step === "email" ? requestCode : step === "code" ? verifyCode : resetPassword;
  const actionLabel = step === "email" ? "Recevoir le code" : step === "code" ? "Vérifier le code" : "Réinitialiser le mot de passe";

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backText}>‹  Retour à la connexion</Text>
          </Pressable>
          <Text style={styles.kicker}>SÉCURITÉ DU COMPTE</Text>
          <Text style={styles.title}>Mot de passe oublié ?</Text>
          <Text style={styles.subtitle}>Suivez les étapes pour retrouver l&apos;accès à votre espace Le Rêve.</Text>

          <View style={styles.steps}>
            {(["email", "code", "password"] as const).map((item, index) => (
              <View key={item} style={styles.stepItem}>
                <View style={[styles.stepNumber, step === item && styles.stepActive]}>
                  <Text style={[styles.stepNumberText, step === item && styles.stepNumberActive]}>{index + 1}</Text>
                </View>
                <Text style={[styles.stepLabel, step === item && styles.stepLabelActive]}>{item === "email" ? "E-mail" : item === "code" ? "Code" : "Nouveau mot de passe"}</Text>
              </View>
            ))}
          </View>

          {step === "email" ? (
            <>
              <Text style={styles.label}>Adresse e-mail du compte</Text>
              <TextInput value={email} onChangeText={setEmail} autoCapitalize="none" autoComplete="email" keyboardType="email-address" placeholder="nom@exemple.com" placeholderTextColor={colors.subtle} style={styles.input} />
            </>
          ) : null}

          {step === "code" ? (
            <>
              <Text style={styles.label}>Code de vérification</Text>
              <TextInput value={code} onChangeText={(value) => setCode(value.replace(/\D/g, "").slice(0, 6))} keyboardType="number-pad" maxLength={6} placeholder="000000" placeholderTextColor={colors.subtle} style={[styles.input, styles.codeInput]} />
              <Text style={styles.helper}>Saisissez le code à 6 chiffres reçu par e-mail. Il est valable pendant 15 minutes.</Text>
              <Pressable accessibilityRole="button" onPress={requestCode} disabled={loading} style={styles.textAction}>
                <Text style={styles.textActionLabel}>Renvoyer un code</Text>
              </Pressable>
            </>
          ) : null}

          {step === "password" ? (
            <>
              <Text style={styles.label}>Nouveau mot de passe</Text>
              <TextInput value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" placeholder="8 caractères minimum" placeholderTextColor={colors.subtle} style={styles.input} />
              <Text style={styles.label}>Confirmer le mot de passe</Text>
              <TextInput value={confirmation} onChangeText={setConfirmation} secureTextEntry autoCapitalize="none" placeholder="Saisissez à nouveau le mot de passe" placeholderTextColor={colors.subtle} style={styles.input} />
            </>
          ) : null}

          {notice ? <Text style={styles.notice}>{notice}</Text> : null}
          {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}

          {!(step === "password" && notice?.startsWith("Votre mot de passe")) ? (
            <Pressable accessibilityRole="button" disabled={loading} onPress={action} style={[styles.button, loading && styles.disabled]}>
              {loading ? <ActivityIndicator color={colors.white} /> : <Text style={styles.buttonText}>{actionLabel}</Text>}
            </Pressable>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { flexGrow: 1, padding: spacing.xl, paddingTop: spacing.lg, justifyContent: "center" },
  backButton: { alignSelf: "flex-start", paddingVertical: 8, paddingRight: 16, marginBottom: 34 },
  backText: { color: colors.primary, fontSize: 13, fontWeight: "700" },
  kicker: { color: colors.primary, fontSize: 10, fontWeight: "800", letterSpacing: 1.5 },
  title: { color: colors.text, fontSize: 30, lineHeight: 38, fontWeight: "700", marginTop: 10 },
  subtitle: { color: colors.muted, fontSize: 14, lineHeight: 22, marginTop: 9 },
  steps: { flexDirection: "row", justifyContent: "space-between", marginTop: 30, marginBottom: 28 },
  stepItem: { alignItems: "center", gap: 7, flex: 1 },
  stepNumber: { width: 30, height: 30, borderRadius: radius.pill, backgroundColor: colors.border, alignItems: "center", justifyContent: "center" },
  stepActive: { backgroundColor: colors.primary },
  stepNumberText: { color: colors.muted, fontSize: 12, fontWeight: "800" },
  stepNumberActive: { color: colors.white },
  stepLabel: { color: colors.subtle, fontSize: 9, textAlign: "center" },
  stepLabelActive: { color: colors.primary, fontWeight: "800" },
  label: { color: colors.text, fontSize: 12, fontWeight: "700", marginTop: 18, marginBottom: 8 },
  input: { minHeight: 54, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: 15, color: colors.text, backgroundColor: colors.surface, fontSize: 14 },
  codeInput: { fontSize: 22, fontWeight: "800", letterSpacing: 8, textAlign: "center" },
  helper: { color: colors.subtle, fontSize: 11, lineHeight: 17, marginTop: 9 },
  textAction: { alignSelf: "flex-start", paddingVertical: 10 },
  textActionLabel: { color: colors.primary, fontSize: 12, fontWeight: "700" },
  notice: { color: colors.success, backgroundColor: "#E7F4EC", borderRadius: radius.md, padding: 12, fontSize: 12, lineHeight: 18, marginTop: 18 },
  error: { color: colors.danger, fontSize: 12, lineHeight: 18, marginTop: 15 },
  button: { minHeight: 54, backgroundColor: colors.primary, borderRadius: radius.lg, alignItems: "center", justifyContent: "center", marginTop: 24 },
  buttonText: { color: colors.white, fontSize: 14, fontWeight: "800" },
  disabled: { opacity: 0.6 },
});
