import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "@/theme";
import type { LegalKey } from "@/content/legal";

const LINKS: { doc: LegalKey; label: string }[] = [
  { doc: "privacy", label: "Confidentialité" },
  { doc: "terms", label: "CGU" },
  { doc: "mentions", label: "Mentions légales" },
];

export function openLegal(doc: LegalKey): void {
  router.push({ pathname: "/legal", params: { doc } });
}

/** Rangée de liens vers les documents légaux (accueil, inscription). */
export function LegalLinks() {
  return (
    <View style={styles.row}>
      {LINKS.map((link) => (
        <Pressable key={link.doc} accessibilityRole="link" accessibilityLabel={link.label} hitSlop={6} onPress={() => openLegal(link.doc)} style={styles.link}>
          <Text style={styles.text}>{link.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", columnGap: 6 },
  link: { minHeight: 44, paddingHorizontal: 8, justifyContent: "center" },
  text: { color: colors.primary, fontSize: 12, fontWeight: "700", textDecorationLine: "underline" },
});
