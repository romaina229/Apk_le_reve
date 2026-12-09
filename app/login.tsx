import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "@/contexts/AuthContext";
import { getAuthErrorMessage } from "@/services/auth/auth-service";
import { colors, radius, spacing } from "@/theme";

export default function LoginScreen() {
  const { signIn } = useAuth();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    if (!identifier.trim() || !password) {
      setError("Renseignez votre identifiant et votre mot de passe.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await signIn(identifier, password);
      router.replace("/dashboard");
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.backHit}>
            <Text style={styles.back}>‹  Retour</Text>
          </Pressable>
          <Text style={styles.kicker}>VOTRE ESPACE PERSONNEL</Text>
          <Text style={styles.title}>Heureux de vous retrouver.</Text>
          <Text style={styles.subtitle}>Connectez-vous pour retrouver l&apos;organisation de votre mariage.</Text>

          <Text style={styles.label}>Identifiant ou adresse e-mail</Text>
          <TextInput
            accessibilityLabel="Identifiant ou adresse e-mail"
            autoCapitalize="none"
            autoComplete="username"
            autoCorrect={false}
            onChangeText={setIdentifier}
            placeholder="Votre identifiant ou e-mail"
            placeholderTextColor={colors.subtle}
            returnKeyType="next"
            style={styles.input}
            value={identifier}
          />

          <Text style={styles.label}>Mot de passe</Text>
          <TextInput
            accessibilityLabel="Mot de passe"
            autoCapitalize="none"
            autoComplete="current-password"
            onChangeText={setPassword}
            onSubmitEditing={handleSubmit}
            placeholder="Votre mot de passe"
            placeholderTextColor={colors.subtle}
            returnKeyType="go"
            secureTextEntry
            style={styles.input}
            value={password}
          />

          <Pressable accessibilityRole="button" onPress={() => router.push("/forgot-password")} style={styles.forgotButton}>
            <Text style={styles.forgotText}>Mot de passe oublié ?</Text>
          </Pressable>

          {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}

          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: loading }}
            disabled={loading}
            onPress={handleSubmit}
            style={({ pressed }) => [styles.button, pressed && styles.pressed, loading && styles.disabled]}
          >
            {loading ? <ActivityIndicator color={colors.white} /> : <Text style={styles.buttonText}>Se connecter</Text>}
          </Pressable>

          <Text style={styles.footnote}>
            Vos identifiants sont transmis à l&apos;API sécurisée. Le jeton de session est conservé dans le stockage sécurisé de l&apos;appareil.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  container: { flexGrow: 1, padding: spacing.xl, paddingTop: spacing.lg, justifyContent: "center" },
  backHit: { alignSelf: "flex-start", paddingVertical: 8, paddingRight: 16, marginBottom: 38 },
  back: { color: colors.primary, fontSize: 15, fontWeight: "600" },
  kicker: { color: colors.primary, fontSize: 11, fontWeight: "700", letterSpacing: 1.5 },
  title: { color: colors.text, fontSize: 32, lineHeight: 39, fontWeight: "700", marginTop: 12 },
  subtitle: { color: colors.muted, fontSize: 15, lineHeight: 23, marginTop: 10, marginBottom: 28 },
  label: { color: colors.text, fontSize: 13, fontWeight: "600", marginBottom: 9, marginTop: 18 },
  input: { minHeight: 56, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: 16, color: colors.text, backgroundColor: colors.surface, fontSize: 15 },
  button: { minHeight: 56, backgroundColor: colors.primary, borderRadius: radius.lg, alignItems: "center", justifyContent: "center", marginTop: 30 },
  pressed: { opacity: 0.88 },
  disabled: { opacity: 0.65 },
  buttonText: { color: colors.white, fontSize: 16, fontWeight: "700" },
  forgotButton: { alignSelf: "flex-end", paddingVertical: 12, marginTop: 5 },
  forgotText: { color: colors.primary, fontSize: 12, fontWeight: "700" },
  error: { color: colors.danger, fontSize: 13, lineHeight: 19, marginTop: 14 },
  footnote: { color: colors.subtle, fontSize: 11, lineHeight: 17, textAlign: "center", marginTop: 24 },
});
