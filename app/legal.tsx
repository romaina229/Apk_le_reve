import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { openLegal } from "@/components/LegalLinks";
import { RichText } from "@/components/RichText";
import { EmptyState } from "@/components/ui";
import { LEGAL_DOCUMENTS, isLegalKey } from "@/content/legal";
import type { LegalBlock, LegalKey } from "@/content/legal";
import { colors, radius, spacing } from "@/theme";

const OTHERS: Record<LegalKey, { doc: LegalKey; label: string }[]> = {
  privacy: [{ doc: "terms", label: "Conditions d'utilisation" }, { doc: "mentions", label: "Mentions légales" }],
  terms: [{ doc: "privacy", label: "Politique de confidentialité" }, { doc: "mentions", label: "Mentions légales" }],
  mentions: [{ doc: "privacy", label: "Politique de confidentialité" }, { doc: "terms", label: "Conditions d'utilisation" }],
};

function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace("/");
}

function Block({ block }: { block: LegalBlock }) {
  switch (block.t) {
    case "h2":
      return <Text accessibilityRole="header" style={styles.h2}>{block.x}</Text>;
    case "h3":
      return <Text accessibilityRole="header" style={styles.h3}>{block.x}</Text>;
    case "p":
      return <RichText text={block.x} style={styles.p} />;
    case "note":
      return <View style={styles.note}><RichText text={block.x} style={styles.noteText} /></View>;
    case "ul":
      return (
        <View style={styles.list}>
          {block.items.map((item, index) => (
            <View key={index} style={styles.listItem}>
              <Text style={styles.bullet}>•</Text>
              <RichText text={item} style={styles.listText} />
            </View>
          ))}
        </View>
      );
    case "card":
      return (
        <View style={styles.card}>
          {block.items.map((item, index) => <RichText key={index} text={item} style={styles.cardText} />)}
        </View>
      );
  }
}

export default function LegalScreen() {
  const { doc } = useLocalSearchParams<{ doc?: string }>();
  const key = isLegalKey(doc) ? doc : null;
  const document = key ? LEGAL_DOCUMENTS[key] : null;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topBar}>
        <Pressable accessibilityRole="button" accessibilityLabel="Retour" onPress={goBack} style={styles.back} hitSlop={6}>
          <Ionicons name="chevron-back" size={22} color={colors.primary} />
          <Text style={styles.backText}>Retour</Text>
        </Pressable>
      </View>
      {document && key ? (
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.kicker}>INFORMATIONS LÉGALES</Text>
          <Text accessibilityRole="header" style={styles.title}>{document.title}</Text>
          <Text style={styles.subtitle}>{document.subtitle}</Text>
          <View style={styles.body}>{document.blocks.map((block, index) => <Block key={index} block={block} />)}</View>
          <View style={styles.others}>
            {OTHERS[key].map((other) => (
              <Pressable key={other.doc} accessibilityRole="button" onPress={() => router.replace({ pathname: "/legal", params: { doc: other.doc } })} style={styles.otherButton}>
                <Text style={styles.otherText}>{other.label}</Text>
                <Ionicons name="chevron-forward" size={18} color={colors.primary} />
              </Pressable>
            ))}
          </View>
        </ScrollView>
      ) : (
        <EmptyState icon="document-text-outline" title="Document introuvable" message="Choisissez un document légal à consulter." actionLabel="Politique de confidentialité" onAction={() => openLegal("privacy")} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  topBar: { paddingHorizontal: spacing.md, paddingTop: 4 },
  back: { flexDirection: "row", alignItems: "center", minHeight: 44, alignSelf: "flex-start", paddingRight: 12 },
  backText: { color: colors.primary, fontSize: 15, fontWeight: "600" },
  content: { padding: spacing.lg, paddingBottom: 48 },
  kicker: { color: colors.primary, fontSize: 12, fontWeight: "800", letterSpacing: 1.6 },
  title: { color: colors.text, fontSize: 26, lineHeight: 32, fontWeight: "700", marginTop: 6 },
  subtitle: { color: colors.muted, fontSize: 13, marginTop: 6 },
  body: { marginTop: 18 },
  h2: { color: colors.primary, fontSize: 18, fontWeight: "700", marginTop: 26, marginBottom: 10, paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: colors.border },
  h3: { color: colors.primaryDark, fontSize: 15, fontWeight: "700", marginTop: 14, marginBottom: 6 },
  p: { color: colors.text, fontSize: 15, lineHeight: 24, marginBottom: 10 },
  note: { backgroundColor: colors.primarySoft, borderRadius: radius.md, padding: 14, marginVertical: 10 },
  noteText: { color: colors.primaryDark, fontSize: 14, lineHeight: 21 },
  list: { gap: 6, marginBottom: 6 },
  listItem: { flexDirection: "row", gap: 8, paddingRight: 8 },
  bullet: { color: colors.primary, fontSize: 15, lineHeight: 23 },
  listText: { flex: 1, color: colors.text, fontSize: 15, lineHeight: 23 },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 16, gap: 8, marginTop: 6, marginBottom: 10 },
  cardText: { color: colors.text, fontSize: 14, lineHeight: 21 },
  others: { marginTop: 32, gap: 10 },
  otherButton: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: 52, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, paddingHorizontal: 16 },
  otherText: { color: colors.primary, fontSize: 14, fontWeight: "700" },
});
