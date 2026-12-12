import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Alert, Modal, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Card, EmptyState, ErrorState, IconButton, LoadingState, PrimaryButton, ProgressBar, ScreenHeader } from "@/components/ui";
import { apiClient } from "@/services/api/client";
import { colors, radius, spacing } from "@/theme";
import { getApiErrorMessage } from "@/utils/errors";
import { formatMoney, parseNumber } from "@/utils/format";
import { invalidateBudgetData } from "@/utils/invalidate";

interface Category { id: number; name: string; color: string | null; icon: string | null }
interface Expense {
  id: number; category_id: number; category_name: string | null; category_color: string | null; name: string;
  quantity: number; unit_price: number; frequency: number; total_amount: number; paid: boolean;
  payment_date: string | null; notes: string | null;
}
interface ApiList<T> { success: boolean; data: T; message?: string }
interface ExpensePayload {
  category_id: number; name: string; quantity: number; unit_price: number; frequency: number;
  paid: boolean; payment_date: string | null; notes: string | null;
}
interface FormState { categoryId: number | null; name: string; quantity: string; unitPrice: string; frequency: string; notes: string }

const EMPTY_FORM: FormState = { categoryId: null, name: "", quantity: "1", unitPrice: "", frequency: "1", notes: "" };
type Filter = "all" | "unpaid" | "paid";
const FILTERS: { key: Filter; label: string }[] = [{ key: "all", label: "Tout" }, { key: "unpaid", label: "À payer" }, { key: "paid", label: "Payées" }];

async function loadExpenses(): Promise<Expense[]> {
  const { data } = await apiClient.get<ApiList<Expense[]>>("/expenses");
  if (!data.success || !Array.isArray(data.data)) throw new Error("Réponse des dépenses invalide.");
  return data.data;
}
async function loadCategories(): Promise<Category[]> {
  const { data } = await apiClient.get<ApiList<Category[]>>("/categories");
  if (!data.success || !Array.isArray(data.data)) throw new Error("Réponse des catégories invalide.");
  return data.data;
}
async function saveExpense(input: { id: number | null; payload: ExpensePayload }): Promise<void> {
  const { data } = input.id === null
    ? await apiClient.post<ApiList<unknown>>("/expenses", input.payload)
    : await apiClient.put<ApiList<unknown>>(`/expenses/${input.id}`, input.payload);
  if (!data.success) throw new Error(data.message || "Enregistrement impossible.");
}

export default function ExpensesScreen() {
  const queryClient = useQueryClient();
  const expensesQuery = useQuery({ queryKey: ["expenses"], queryFn: loadExpenses });
  const categoriesQuery = useQuery({ queryKey: ["categories"], queryFn: loadCategories });
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState<Expense | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);

  const categories = useMemo(() => categoriesQuery.data ?? [], [categoriesQuery.data]);
  const expenses = useMemo(() => expensesQuery.data ?? [], [expensesQuery.data]);

  const saveMutation = useMutation({
    mutationFn: saveExpense,
    onSuccess: async () => { await invalidateBudgetData(queryClient); setModalVisible(false); },
    onError: (error) => setFormError(getApiErrorMessage(error)),
  });
  const deleteMutation = useMutation({
    mutationFn: async (id: number) => { await apiClient.delete(`/expenses/${id}`); },
    onSuccess: () => invalidateBudgetData(queryClient),
    onError: (error) => Alert.alert("Suppression impossible", getApiErrorMessage(error)),
  });
  const toggleMutation = useMutation({
    mutationFn: async (id: number) => { await apiClient.patch(`/expenses/${id}/toggle-paid`); },
    onSuccess: () => invalidateBudgetData(queryClient),
    onError: (error) => Alert.alert("Mise à jour impossible", getApiErrorMessage(error)),
  });

  const visibleExpenses = useMemo(() => {
    const term = search.trim().toLowerCase();
    return expenses.filter((expense) => {
      if (filter === "paid" && !expense.paid) return false;
      if (filter === "unpaid" && expense.paid) return false;
      return term === "" || expense.name.toLowerCase().includes(term) || (expense.category_name ?? "").toLowerCase().includes(term);
    });
  }, [expenses, filter, search]);

  const total = expenses.reduce((sum, e) => sum + Number(e.total_amount || 0), 0);
  const paid = expenses.filter((e) => e.paid).reduce((sum, e) => sum + Number(e.total_amount || 0), 0);
  const paidPercent = total > 0 ? (paid / total) * 100 : 0;
  const estimated = (parseNumber(form.quantity) || 0) * (parseNumber(form.unitPrice) || 0) * (parseNumber(form.frequency) || 0);

  function openCreate() {
    setEditing(null);
    setForm({ ...EMPTY_FORM, categoryId: categories[0]?.id ?? null });
    setFormError(null);
    setModalVisible(true);
  }
  function openEdit(expense: Expense) {
    setEditing(expense);
    setForm({ categoryId: expense.category_id, name: expense.name, quantity: String(expense.quantity), unitPrice: String(expense.unit_price), frequency: String(expense.frequency), notes: expense.notes ?? "" });
    setFormError(null);
    setModalVisible(true);
  }
  function confirmDelete(expense: Expense) {
    Alert.alert("Supprimer cette dépense ?", `« ${expense.name} » sera supprimée de votre budget.`, [
      { text: "Annuler", style: "cancel" },
      { text: "Supprimer", style: "destructive", onPress: () => deleteMutation.mutate(expense.id) },
    ]);
  }
  function submit() {
    const quantity = parseNumber(form.quantity);
    const unitPrice = parseNumber(form.unitPrice);
    const frequency = parseNumber(form.frequency);
    if (!form.categoryId) return setFormError("Sélectionnez une catégorie.");
    if (!form.name.trim()) return setFormError("Saisissez le nom de la dépense.");
    if (!Number.isInteger(quantity) || quantity < 1) return setFormError("La quantité doit être un entier positif.");
    if (!Number.isFinite(unitPrice) || unitPrice < 0) return setFormError("Saisissez un prix unitaire valide.");
    if (!Number.isInteger(frequency) || frequency < 1) return setFormError("La fréquence doit être un entier positif.");
    setFormError(null);
    saveMutation.mutate({
      id: editing?.id ?? null,
      payload: {
        category_id: form.categoryId, name: form.name.trim(), quantity, unit_price: unitPrice, frequency,
        paid: editing?.paid ?? false, payment_date: editing?.payment_date ?? null, notes: form.notes.trim() || null,
      },
    });
  }
  function refetchAll() { void expensesQuery.refetch(); void categoriesQuery.refetch(); }

  const isLoading = expensesQuery.isLoading || categoriesQuery.isLoading;
  const isError = expensesQuery.isError || categoriesQuery.isError;

  return (
    <SafeAreaView edges={["top"]} style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={expensesQuery.isRefetching || categoriesQuery.isRefetching} onRefresh={refetchAll} tintColor={colors.primary} />}
      >
        <ScreenHeader kicker="GESTION DU BUDGET" title="Vos dépenses" subtitle="Suivez les postes et les règlements de votre mariage." />

        <Card style={styles.summary}>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}><Text style={styles.summaryLabel}>Montant total</Text><Text style={styles.summaryValue}>{formatMoney(total)}</Text></View>
            <View style={styles.summaryItem}><Text style={styles.summaryLabel}>Déjà réglé</Text><Text style={[styles.summaryValue, { color: colors.success }]}>{formatMoney(paid)}</Text></View>
          </View>
          <View style={{ marginTop: 14 }}><ProgressBar value={paidPercent} color={colors.success} /></View>
          <Text style={styles.summaryCaption}>{Math.round(paidPercent)} % réglé · reste {formatMoney(total - paid)}</Text>
        </Card>

        <View style={styles.searchBox}>
          <Ionicons name="search" size={18} color={colors.subtle} />
          <TextInput accessibilityLabel="Rechercher une dépense" value={search} onChangeText={setSearch} placeholder="Rechercher une dépense" placeholderTextColor={colors.subtle} style={styles.searchInput} returnKeyType="search" />
          {search ? <IconButton icon="close-circle" label="Effacer la recherche" color={colors.subtle} onPress={() => setSearch("")} /> : null}
        </View>

        <View style={styles.filters}>
          {FILTERS.map((item) => (
            <Pressable key={item.key} accessibilityRole="button" accessibilityState={{ selected: filter === item.key }} onPress={() => setFilter(item.key)} style={[styles.chip, filter === item.key && styles.chipActive]}>
              <Text style={[styles.chipText, filter === item.key && styles.chipTextActive]}>{item.label}</Text>
            </Pressable>
          ))}
        </View>

        {isLoading ? <LoadingState label="Chargement des dépenses…" /> : isError ? (
          <ErrorState message={getApiErrorMessage(expensesQuery.error ?? categoriesQuery.error)} onRetry={refetchAll} />
        ) : visibleExpenses.length === 0 ? (
          expenses.length === 0 ? (
            <EmptyState icon="wallet-outline" title="Aucune dépense enregistrée" message="Ajoutez votre premier poste pour commencer le suivi de votre budget." actionLabel="Ajouter une dépense" onAction={openCreate} />
          ) : (
            <EmptyState icon="search-outline" title="Aucun résultat" message="Aucune dépense ne correspond à votre recherche ou à ce filtre." />
          )
        ) : (
          <View style={styles.list}>
            {visibleExpenses.map((expense) => (
              <Card key={expense.id} style={styles.expenseCard}>
                <View style={styles.expenseTop}>
                  <View style={[styles.categoryBar, { backgroundColor: expense.category_color || colors.accent }]} />
                  <View style={styles.expenseTitleWrap}>
                    <Text style={styles.expenseName}>{expense.name}</Text>
                    <Text style={styles.expenseCategory}>{expense.category_name || "Sans catégorie"}</Text>
                  </View>
                  <Text style={styles.expenseAmount}>{formatMoney(Number(expense.total_amount))}</Text>
                </View>
                <Text style={styles.expenseMeta}>{expense.quantity} × {formatMoney(Number(expense.unit_price))}{expense.frequency > 1 ? ` · ${expense.frequency} fois` : ""}</Text>
                <View style={styles.expenseActions}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={expense.paid ? `Marquer ${expense.name} comme non payée` : `Marquer ${expense.name} comme payée`}
                    disabled={toggleMutation.isPending}
                    onPress={() => toggleMutation.mutate(expense.id)}
                    style={[styles.statusChip, expense.paid ? styles.statusPaid : styles.statusUnpaid]}
                  >
                    <Ionicons name={expense.paid ? "checkmark-circle" : "time-outline"} size={16} color={expense.paid ? colors.success : colors.warning} />
                    <Text style={[styles.statusText, { color: expense.paid ? colors.success : colors.warning }]}>{expense.paid ? "Payée" : "À payer"}</Text>
                  </Pressable>
                  <View style={styles.rowActions}>
                    <IconButton icon="create-outline" label={`Modifier ${expense.name}`} onPress={() => openEdit(expense)} />
                    <IconButton icon="trash-outline" label={`Supprimer ${expense.name}`} color={colors.danger} onPress={() => confirmDelete(expense)} />
                  </View>
                </View>
              </Card>
            ))}
          </View>
        )}
        <Text style={styles.syncNote}>Vos modifications sont enregistrées sur votre compte et visibles sur la version web.</Text>
      </ScrollView>

      {!isLoading && !isError ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Ajouter une dépense" onPress={openCreate} style={({ pressed }) => [styles.fab, pressed && { opacity: 0.88 }]}>
          <Ionicons name="add" size={28} color={colors.white} />
        </Pressable>
      ) : null}

      <Modal visible={modalVisible} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setModalVisible(false)}>
        <SafeAreaView style={styles.modalSafe}>
          <ScrollView contentContainerStyle={styles.modalContent} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
            <ScreenHeader kicker={editing ? "MODIFICATION" : "NOUVEAU POSTE"} title={editing ? "Modifier la dépense" : "Ajouter une dépense"} right={<IconButton icon="close" label="Fermer" color={colors.text} onPress={() => setModalVisible(false)} />} />

            <Text style={styles.fieldLabel}>Catégorie</Text>
            {categories.length === 0 ? <Text style={styles.muted}>Aucune catégorie disponible pour le moment.</Text> : (
              <View style={styles.categoryChoices}>
                {categories.map((category) => (
                  <Pressable key={category.id} accessibilityRole="button" accessibilityState={{ selected: form.categoryId === category.id }} onPress={() => setForm((f) => ({ ...f, categoryId: category.id }))} style={[styles.chip, form.categoryId === category.id && styles.chipSelected]}>
                    <Text style={[styles.chipText, form.categoryId === category.id && styles.chipTextSelected]}>{category.name}</Text>
                  </Pressable>
                ))}
              </View>
            )}

            <Text style={styles.fieldLabel}>Nom de la dépense</Text>
            <TextInput accessibilityLabel="Nom de la dépense" value={form.name} onChangeText={(name) => setForm((f) => ({ ...f, name }))} placeholder="Ex. Location de la salle" placeholderTextColor={colors.subtle} style={styles.input} maxLength={255} />

            <View style={styles.fieldsRow}>
              <View style={styles.fieldHalf}>
                <Text style={styles.fieldLabel}>Quantité</Text>
                <TextInput accessibilityLabel="Quantité" value={form.quantity} onChangeText={(quantity) => setForm((f) => ({ ...f, quantity }))} keyboardType="number-pad" style={styles.input} />
              </View>
              <View style={styles.fieldHalf}>
                <Text style={styles.fieldLabel}>Prix unitaire (FCFA)</Text>
                <TextInput accessibilityLabel="Prix unitaire en FCFA" value={form.unitPrice} onChangeText={(unitPrice) => setForm((f) => ({ ...f, unitPrice }))} keyboardType="decimal-pad" placeholder="0" placeholderTextColor={colors.subtle} style={styles.input} />
              </View>
            </View>

            <Text style={styles.fieldLabel}>Nombre de fois (fréquence)</Text>
            <TextInput accessibilityLabel="Fréquence" value={form.frequency} onChangeText={(frequency) => setForm((f) => ({ ...f, frequency }))} keyboardType="number-pad" style={styles.input} />
            <Text style={styles.fieldLabel}>Notes (facultatif)</Text>
            <TextInput accessibilityLabel="Notes" value={form.notes} onChangeText={(notes) => setForm((f) => ({ ...f, notes }))} placeholder="Précisions sur cette dépense" placeholderTextColor={colors.subtle} style={[styles.input, styles.notesInput]} multiline maxLength={500} />

            <View style={styles.estimate}><Text style={styles.estimateLabel}>Total estimé</Text><Text style={styles.estimateValue}>{formatMoney(estimated)}</Text></View>
            {formError ? <Text accessibilityRole="alert" style={styles.formError}>{formError}</Text> : null}
            <View style={{ marginTop: 18 }}>
              <PrimaryButton label={editing ? "Enregistrer les modifications" : "Enregistrer la dépense"} onPress={submit} loading={saveMutation.isPending} disabled={categories.length === 0} />
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: 110 },
  summary: { marginBottom: 18 },
  summaryRow: { flexDirection: "row", gap: 14 },
  summaryItem: { flex: 1, gap: 6 },
  summaryLabel: { color: colors.muted, fontSize: 12 },
  summaryValue: { color: colors.text, fontSize: 17, fontWeight: "800" },
  summaryCaption: { color: colors.muted, fontSize: 12, marginTop: 10 },
  searchBox: { flexDirection: "row", alignItems: "center", gap: 8, minHeight: 50, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, paddingLeft: 14, paddingRight: 4, marginBottom: 12 },
  searchInput: { flex: 1, color: colors.text, fontSize: 15, minHeight: 48 },
  filters: { flexDirection: "row", gap: 8, marginBottom: 16 },
  chip: { minHeight: 40, justifyContent: "center", paddingHorizontal: 16, borderRadius: radius.pill, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipSelected: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  chipText: { color: colors.muted, fontSize: 13, fontWeight: "600" },
  chipTextActive: { color: colors.white },
  chipTextSelected: { color: colors.primary, fontWeight: "800" },
  list: { gap: 12 },
  expenseCard: { padding: 15 },
  expenseTop: { flexDirection: "row", alignItems: "center" },
  categoryBar: { width: 6, height: 40, borderRadius: 3, marginRight: 12 },
  expenseTitleWrap: { flex: 1, gap: 3 },
  expenseName: { color: colors.text, fontSize: 15, fontWeight: "700" },
  expenseCategory: { color: colors.muted, fontSize: 12 },
  expenseAmount: { color: colors.text, fontSize: 14, fontWeight: "800", marginLeft: 8 },
  expenseMeta: { color: colors.subtle, fontSize: 12, marginTop: 10 },
  expenseActions: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 10, paddingTop: 8, borderTopWidth: 1, borderTopColor: colors.border },
  rowActions: { flexDirection: "row" },
  statusChip: { flexDirection: "row", alignItems: "center", gap: 6, minHeight: 40, borderRadius: radius.pill, paddingHorizontal: 14 },
  statusPaid: { backgroundColor: colors.successSoft },
  statusUnpaid: { backgroundColor: colors.warningSoft },
  statusText: { fontSize: 13, fontWeight: "700" },
  syncNote: { color: colors.subtle, fontSize: 12, lineHeight: 18, textAlign: "center", marginTop: 22 },
  fab: { position: "absolute", right: 20, bottom: 20, width: 58, height: 58, borderRadius: 29, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center", shadowColor: "#5D263D", shadowOpacity: 0.3, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 6 },
  muted: { color: colors.muted, fontSize: 13, lineHeight: 19 },
  modalSafe: { flex: 1, backgroundColor: colors.background },
  modalContent: { padding: spacing.lg, paddingBottom: 40 },
  fieldLabel: { color: colors.text, fontSize: 13, fontWeight: "700", marginBottom: 8, marginTop: 16 },
  categoryChoices: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  input: { minHeight: 52, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, paddingHorizontal: 14, color: colors.text, fontSize: 15 },
  fieldsRow: { flexDirection: "row", gap: 12 },
  fieldHalf: { flex: 1 },
  notesInput: { minHeight: 90, paddingTop: 14, textAlignVertical: "top" },
  estimate: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: colors.primarySoft, borderRadius: radius.md, padding: 14, marginTop: 18 },
  estimateLabel: { color: colors.primaryDark, fontSize: 13, fontWeight: "600" },
  estimateValue: { color: colors.primary, fontSize: 16, fontWeight: "800" },
  formError: { color: colors.danger, fontSize: 13, lineHeight: 19, marginTop: 14 },
});
