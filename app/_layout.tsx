import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { colors, radius, spacing } from "@/theme";

/**
 * Point unique de contrôle d'accès : Stack.Protected masque les écrans non autorisés
 * et redirige automatiquement dès que l'état de session change (connexion, expiration,
 * déconnexion). Plus besoin de gardes écran par écran.
 */
function RootNavigator() {
  const { isLoading, isAuthenticated, sessionError, retrySession } = useAuth();

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.hint}>Connexion au serveur…</Text>
      </View>
    );
  }

  if (sessionError) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Connexion impossible</Text>
        <Text style={styles.hint}>{sessionError}</Text>
        <Pressable accessibilityRole="button" onPress={() => void retrySession()} style={styles.button}>
          <Text style={styles.buttonText}>Réessayer</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background }, animation: "fade" }}>
      <Stack.Screen name="index" />
      <Stack.Protected guard={!isAuthenticated}>
        <Stack.Screen name="welcome" />
        <Stack.Screen name="login" />
        <Stack.Screen name="register" />
        <Stack.Screen name="forgot-password" />
      </Stack.Protected>
      <Stack.Protected guard={isAuthenticated}>
        <Stack.Screen name="dashboard" />
        <Stack.Screen name="expenses" />
        <Stack.Screen name="wedding" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: { queries: { retry: 1, staleTime: 30_000, refetchOnWindowFocus: false } },
  }));

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <StatusBar style="dark" />
          <RootNavigator />
        </AuthProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background, padding: spacing.xl, gap: 14 },
  title: { color: colors.text, fontSize: 20, fontWeight: "700" },
  hint: { color: colors.muted, fontSize: 14, lineHeight: 21, textAlign: "center" },
  button: { backgroundColor: colors.primary, borderRadius: radius.pill, paddingHorizontal: 24, paddingVertical: 13, marginTop: 6 },
  buttonText: { color: colors.white, fontWeight: "700", fontSize: 14 },
});