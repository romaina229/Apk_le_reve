import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LegalLinks } from "@/components/LegalLinks";
import { colors, radius, spacing } from "@/theme";

export default function WelcomeScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.content}>
        <View style={styles.brandMark}><Text style={styles.brandInitial}>💍</Text></View>
        <Text style={styles.title}>Bienvenue</Text>
        <Text style={styles.description}>Connectez-vous pour accéder à votre espace mariage</Text>
        <View style={styles.bottom}>
          <Pressable accessibilityRole="button" onPress={() => router.push("/login")}
            style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}>
            <Text style={styles.buttonText}>Se connecter</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => router.push("/register")} style={styles.secondaryButton}>
            <Text style={styles.secondaryText}>Créer un compte</Text>
          </Pressable>         
          <View style={styles.legal}><LegalLinks /></View>
          <Text style={styles.footnote}>Le Rêve · Une solution Shalom Digital Solutions</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, padding: spacing.xl, justifyContent: "center" },
  brandMark: { width: 58, height: 58, borderRadius: 20,
    alignItems: "center", justifyContent: "center", marginBottom: 42 },
  brandInitial: { color: colors.white, alignContent: "center", alignItems: "center", fontSize: 40, fontWeight: "700" },
  eyebrow: { color: colors.primary, fontSize: 11, letterSpacing: 1.7, fontWeight: "700", marginBottom: 16 },
  title: { color: colors.text, alignItems: "center", fontSize: 28, lineHeight: 36, fontWeight: "700", letterSpacing: -1.1 },
  description: { color: colors.muted, fontSize: 16, lineHeight: 25, marginTop: 18, maxWidth: 340 },
  bottom: { marginTop: 56 },
  button: { minHeight: 56, backgroundColor: colors.primary, borderRadius: radius.lg,
    alignItems: "center", justifyContent: "center" },
  buttonPressed: { opacity: 0.86, transform: [{ scale: 0.99 }] },
  buttonText: { color: colors.white, fontSize: 16, fontWeight: "700" },
  secondaryButton: { minHeight: 52, borderWidth: 1, borderColor: colors.primary, borderRadius: radius.lg, alignItems: "center", justifyContent: "center", marginTop: 12 },
  secondaryText: { color: colors.primary, fontSize: 15, fontWeight: "700" },
  legal: { marginTop: 14 },
  footnote: { textAlign: "center", color: colors.subtle, fontSize: 11, marginTop: 20 },
});