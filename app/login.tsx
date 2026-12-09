import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, spacing } from "@/theme";

export default function LoginScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Pressable accessibilityRole="button" onPress={() => router.back()}>
          <Text style={styles.back}>‹  Retour</Text>
        </Pressable>
        <Text style={styles.kicker}>ESPACE PERSONNEL</Text>
        <Text style={styles.title}>Connexion</Text>
        <Text style={styles.subtitle}>
          Le formulaire de connexion sera activé après vérification des routes d'authentification
          et du format des réponses du serveur Laravel.
        </Text>
        <View style={styles.notice}>
          <Text style={styles.noticeTitle}>Connexion sécurisée en préparation</Text>
          <Text style={styles.noticeText}>
            Le jeton de session sera conservé dans le stockage sécurisé Android. Aucun mot de passe
            ne sera stocké sur l'appareil.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, padding: spacing.xl, paddingTop: spacing.lg },
  back: { color: colors.primary, fontSize: 15, fontWeight: "600", marginBottom: 42 },
  kicker: { color: colors.primary, fontSize: 11, fontWeight: "700", letterSpacing: 1.5 },
  title: { color: colors.text, fontSize: 32, fontWeight: "700", marginTop: 12 },
  subtitle: { color: colors.muted, fontSize: 15, lineHeight: 24, marginTop: 12 },
  notice: { marginTop: 32, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    borderRadius: 18, padding: 20 },
  noticeTitle: { color: colors.text, fontSize: 15, fontWeight: "700" },
  noticeText: { color: colors.muted, fontSize: 13, lineHeight: 20, marginTop: 8 },
});
