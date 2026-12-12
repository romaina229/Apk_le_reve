import { Ionicons } from "@expo/vector-icons";
import type { ComponentProps, PropsWithChildren, ReactNode } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";
import { colors, radius, shadows, spacing } from "@/theme";

type IconName = ComponentProps<typeof Ionicons>["name"];

export function Card({ children, style }: PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function ScreenHeader({ kicker, title, subtitle, right }: { kicker?: string; title: string; subtitle?: string; right?: ReactNode }) {
  return (
    <View style={styles.header}>
      <View style={styles.headerText}>
        {kicker ? <Text style={styles.kicker}>{kicker}</Text> : null}
        <Text accessibilityRole="header" style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );
}

export function PrimaryButton({ label, onPress, loading, disabled, variant = "primary", icon }: {
  label: string; onPress: () => void; loading?: boolean; disabled?: boolean; variant?: "primary" | "outline" | "danger"; icon?: IconName;
}) {
  const isDisabled = disabled || loading;
  const textColor = variant === "primary" ? colors.white : variant === "danger" ? colors.danger : colors.primary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: Boolean(isDisabled), busy: Boolean(loading) }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, variant === "primary" ? styles.buttonPrimary : variant === "danger" ? styles.buttonDanger : styles.buttonOutline, pressed && { opacity: 0.85 }, isDisabled && { opacity: 0.55 }]}
    >
      {loading ? <ActivityIndicator color={textColor} /> : (
        <View style={styles.buttonRow}>
          {icon ? <Ionicons name={icon} size={18} color={textColor} /> : null}
          <Text style={[styles.buttonText, { color: textColor }]}>{label}</Text>
        </View>
      )}
    </Pressable>
  );
}

export function IconButton({ icon, label, onPress, color = colors.primary, disabled }: { icon: IconName; label: string; onPress: () => void; color?: string; disabled?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled} hitSlop={4} onPress={onPress} style={({ pressed }) => [styles.iconButton, pressed && { backgroundColor: colors.primarySoft }, disabled && { opacity: 0.5 }]}>
      <Ionicons name={icon} size={21} color={color} />
    </Pressable>
  );
}

export function LoadingState({ label = "Chargement…" }: { label?: string }) {
  return (
    <View style={styles.state}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={styles.stateText}>{label}</Text>
    </View>
  );
}

export function EmptyState({ icon, title, message, actionLabel, onAction }: { icon: IconName; title: string; message: string; actionLabel?: string; onAction?: () => void }) {
  return (
    <View style={styles.state}>
      <View style={styles.stateIcon}><Ionicons name={icon} size={30} color={colors.primary} /></View>
      <Text style={styles.stateTitle}>{title}</Text>
      <Text style={styles.stateText}>{message}</Text>
      {actionLabel && onAction ? <View style={styles.stateAction}><PrimaryButton label={actionLabel} onPress={onAction} /></View> : null}
    </View>
  );
}

export function ErrorState({ message, onRetry }: { message?: string; onRetry: () => void }) {
  return (
    <View style={styles.state}>
      <View style={[styles.stateIcon, { backgroundColor: colors.dangerSoft }]}><Ionicons name="cloud-offline-outline" size={30} color={colors.danger} /></View>
      <Text style={styles.stateTitle}>Données indisponibles</Text>
      <Text style={styles.stateText}>{message || "Vérifiez votre connexion puis réessayez."}</Text>
      <View style={styles.stateAction}><PrimaryButton label="Réessayer" onPress={onRetry} /></View>
    </View>
  );
}

export function ProgressBar({ value, color = colors.accent }: { value: number; color?: string }) {
  const percent = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0));
  return (
    <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(percent) }} style={styles.track}>
      <View style={[styles.fill, { width: `${percent}%`, backgroundColor: color }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: spacing.lg - 4, ...shadows.card },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 22 },
  headerText: { flex: 1 },
  kicker: { color: colors.primary, fontSize: 12, fontWeight: "800", letterSpacing: 1.6 },
  title: { color: colors.text, fontSize: 28, lineHeight: 34, fontWeight: "700", marginTop: 4 },
  subtitle: { color: colors.muted, fontSize: 14, lineHeight: 21, marginTop: 4 },
  button: { minHeight: 52, borderRadius: radius.lg, alignItems: "center", justifyContent: "center", paddingHorizontal: 20 },
  buttonPrimary: { backgroundColor: colors.primary },
  buttonOutline: { borderWidth: 1, borderColor: colors.primary, backgroundColor: colors.surface },
  buttonDanger: { borderWidth: 1, borderColor: colors.danger, backgroundColor: colors.surface },
  buttonRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  buttonText: { fontSize: 15, fontWeight: "700" },
  iconButton: { width: 44, height: 44, borderRadius: radius.pill, alignItems: "center", justifyContent: "center" },
  state: { alignItems: "center", justifyContent: "center", paddingVertical: 36, paddingHorizontal: spacing.lg, gap: 10 },
  stateIcon: { width: 64, height: 64, borderRadius: 32, backgroundColor: colors.primarySoft, alignItems: "center", justifyContent: "center", marginBottom: 4 },
  stateTitle: { color: colors.text, fontSize: 17, fontWeight: "700", textAlign: "center" },
  stateText: { color: colors.muted, fontSize: 14, lineHeight: 21, textAlign: "center" },
  stateAction: { marginTop: 8, alignSelf: "stretch" },
  track: { height: 9, backgroundColor: colors.border, borderRadius: radius.pill, overflow: "hidden" },
  fill: { height: "100%", borderRadius: radius.pill },
});
