import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { apiClient } from "@/services/api/client";
import { colors, radius, spacing } from "@/theme";

interface Category {
  id: number;
  name: string;
  color: string | null;
  icon: string | null;
}
interface Expense {
  id: number;
  category_id: number;
  category_name: string | null;
  category_color: string | null;
  name: string;
  quantity: number;
  unit_price: number;
  frequency: number;
  total_amount: number;
  paid: boolean;
  payment_date: string | null;
  notes: string | null;
}
interface ApiList<T> { success: boolean; data: T; }
interface CreateExpenseInput {
  category_id: number;
  name: string;
  quantity: number;
  unit_price: number;
  frequency: number;
  paid: boolean;
  payment_date?: string | null;
  notes?: string | null;
}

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

async function createExpense(payload: CreateExpenseInput): Promise<void> {
  const { data } = await apiClient.post("/expenses", payload);
  if (!data.success) throw new Error(data.message || "Création impossible.");
}

async function updateExpense(input: { id: number; payload: CreateExpenseInput }): Promise<void> {
  const { data } = await apiClient.put(`/expenses/${input.id}`, input.payload);
  if (!data.success) throw new Error(data.message || "Modification impossible.");
}

async function deleteExpense(id: number): Promise<void> {
  const { data } = await apiClient.delete(`/expenses/${id}`);
  if (!data.success) throw new Error(data.message || "Suppression impossible.");
}

async function toggleExpense(id: number): Promise<void> {
  const { data } = await apiClient.patch(`/expenses/${id}/toggle-paid`);
  if (!data.success) throw new Error(data.message || "Mise à jour impossible.");
}

function formatMoney(amount: number): string {
  return `${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(amount || 0)} FCFA`;
}

export default function ExpensesScreen() {
  const queryClient = useQueryClient();
  const expensesQuery = useQuery({ queryKey: ["expenses"], queryFn: loadExpenses });
  const categoriesQuery = useQuery({ queryKey: ["categories"], queryFn: loadCategories });
  const [filter, setFilter] = useState<"all" | "paid" | "unpaid">("all");
  const [modalVisible, setModalVisible] = useState(false);
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
  const [notes, setNotes] = useState("");
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [unitPrice, setUnitPrice] = useState("");
  const [frequency, setFrequency] = useState("1");
  const [formError, setFormError] = useState<string | null>(null);

  const createMutation = useMutation({
    mutationFn: createExpense,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["expenses"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
      ]);
      setModalVisible(false);
      setSelectedExpense(null);
      setName("");
      setNotes("");
      setQuantity("1");
      setUnitPrice("");
      setFrequency("1");
      setFormError(null);
    },
    onError: (error: Error) => setFormError(error.message),
  });

  const updateMutation = useMutation({
    mutationFn: updateExpense,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["expenses"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
      ]);
      setModalVisible(false);
      setSelectedExpense(null);
      setName("");
      setNotes("");
      setQuantity("1");
      setUnitPrice("");
      setFrequency("1");
      setFormError(null);
    },
    onError: (error: Error) => setFormError(error.message),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteExpense,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["expenses"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
      ]);
    },
    onError: (error: Error) => Alert.alert("Suppression impossible", error.message),
  });

  const toggleMutation = useMutation({
    mutationFn: toggleExpense,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["expenses"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
      ]);
    },
    onError: (error: Error) => Alert.alert("Mise à jour impossible", error.message),
  });

  const categories = categoriesQuery.data ?? [];
  const expenses = useMemo(() => expensesQuery.data ?? [], [expensesQuery.data]);
  const visibleExpenses = useMemo(
    () => expenses.filter((expense) => filter === "all" || (filter === "paid" ? expense.paid : !expense.paid)),
    [expenses, filter],
  );
  const total = expenses.reduce((sum, expense) => sum + Number(expense.total_amount || 0), 0);
  const paid = expenses.filter((expense) => expense.paid).reduce((sum, expense) => sum + Number(expense.total_amount || 0), 0);

  function openCreateModal() {
    setSelectedExpense(null);
    setCategoryId(categories[0]?.id ?? null);
    setName("");
    setNotes("");
    setQuantity("1");
    setUnitPrice("");
    setFrequency("1");
    setFormError(null);
    setModalVisible(true);
  }

  function openEditModal(expense: Expense) {
    setSelectedExpense(expense);
    setCategoryId(expense.category_id);
    setName(expense.name);
    setNotes(expense.notes || "");
    setQuantity(String(expense.quantity));
    setUnitPrice(String(expense.unit_price));
    setFrequency(String(expense.frequency));
    setFormError(null);
    setModalVisible(true);
  }

  function confirmDelete(expense: Expense) {
    Alert.alert("Supprimer cette dépense ?", `« ${expense.name} » sera supprimée de votre budget.`, [
      { text: "Annuler", style: "cancel" },
      { text: "Supprimer", style: "destructive", onPress: () => deleteMutation.mutate(expense.id) },
    ]);
  }

  function submitExpense() {
    const parsedQuantity = Number(quantity);
    const parsedPrice = Number(unitPrice.replace(",", "."));
    const parsedFrequency = Number(frequency);
    if (!categoryId) return setFormError("Sélectionnez une catégorie.");
    if (!name.trim()) return setFormError("Saisissez le nom de la dépense.");
    if (!Number.isInteger(parsedQuantity) || parsedQuantity < 1) return setFormError("La quantité doit être un entier positif.");
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) return setFormError("Saisissez un prix unitaire valide.");
    if (!Number.isInteger(parsedFrequency) || parsedFrequency < 1) return setFormError("La fréquence doit être un entier positif.");
    setFormError(null);
    const payload = {
      category_id: categoryId,
      name: name.trim(),
      quantity: parsedQuantity,
      unit_price: parsedPrice,
      frequency: parsedFrequency,
      paid: selectedExpense?.paid ?? false,
      payment_date: selectedExpense?.payment_date ?? null,
      notes: notes.trim() || null,
    };
    if (selectedExpense) updateMutation.mutate({ id: selectedExpense.id, payload });
    else createMutation.mutate(payload);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={expensesQuery.isRefetching || categoriesQuery.isRefetching}
            onRefresh={() => {
              void expensesQuery.refetch();
              void categoriesQuery.refetch();
            }}
            tintColor={colors.primary}
          />
        }
      >
        <View style={styles.header}>
          <Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backText}>‹  Retour</Text>
          </Pressable>
          <Text style={styles.kicker}>GESTION DU BUDGET</Text>
          <Text style={styles.title}>Vos dépenses</Text>
          <Text style={styles.subtitle}>Suivez les postes de dépenses et les règlements de votre mariage.</Text>
        </View>

        <View style={styles.summary}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Montant total</Text>
            <Text style={styles.summaryValue}>{formatMoney(total)}</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Déjà réglé</Text>
            <Text style={[styles.summaryValue, styles.paidValue]}>{formatMoney(paid)}</Text>
          </View>
        </View>

        <View style={styles.listHeader}>
          <Text style={styles.sectionTitle}>Liste des postes</Text>
          <Pressable accessibilityRole="button" onPress={openCreateModal} style={styles.addButton}>
            <Text style={styles.addButtonText}>＋ Ajouter</Text>
          </Pressable>
        </View>

        <View style={styles.filters}>
          {(["all", "unpaid", "paid"] as const).map((item) => (
            <Pressable key={item} onPress={() => setFilter(item)} style={[styles.filterChip, filter === item && styles.filterActive]}>
              <Text style={[styles.filterText, filter === item && styles.filterTextActive]}>
                {item === "all" ? "Tout" : item === "paid" ? "Payées" : "À payer"}
              </Text>
            </Pressable>
          ))}
        </View>

        {expensesQuery.isLoading || categoriesQuery.isLoading ? (
          <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /><Text style={styles.muted}>Chargement des dépenses…</Text></View>
        ) : expensesQuery.isError || categoriesQuery.isError ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Données indisponibles</Text>
            <Text style={styles.muted}>Vérifiez votre connexion puis réessayez.</Text>
            <Pressable onPress={() => { void expensesQuery.refetch(); void categoriesQuery.refetch(); }} style={styles.retryButton}>
              <Text style={styles.retryText}>Réessayer</Text>
            </Pressable>
          </View>
        ) : visibleExpenses.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>{filter === "all" ? "Aucune dépense enregistrée" : "Aucun résultat"}</Text>
            <Text style={styles.muted}>Ajoutez votre premier poste pour commencer le suivi du budget.</Text>
          </View>
        ) : (
          <View style={styles.expenseList}>
            {visibleExpenses.map((expense) => (
              <View key={expense.id} style={styles.expenseCard}>
                <View style={styles.expenseTop}>
                  <View style={[styles.categoryDot, { backgroundColor: expense.category_color || colors.accent }]} />
                  <View style={styles.expenseTitleWrap}>
                    <Text style={styles.expenseName}>{expense.name}</Text>
                    <Text style={styles.expenseCategory}>{expense.category_name || "Sans catégorie"}</Text>
                  </View>
                  <Text style={styles.expenseAmount}>{formatMoney(Number(expense.total_amount))}</Text>
                </View>
                <View style={styles.expenseBottom}>
                  <Text style={styles.expenseMeta}>{expense.quantity} × {formatMoney(Number(expense.unit_price))}{expense.frequency > 1 ? ` · ${expense.frequency} fois` : ""}</Text>
                  <View style={styles.expenseActions}>
                  <Pressable accessibilityRole="button" onPress={() => openEditModal(expense)} style={styles.editButton}>
                    <Text style={styles.editButtonText}>Modifier</Text>
                  </Pressable>
                  <Pressable accessibilityRole="button" onPress={() => confirmDelete(expense)} style={styles.deleteButton}>
                    <Text style={styles.deleteButtonText}>Supprimer</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={expense.paid ? `Marquer ${expense.name} comme non payée` : `Marquer ${expense.name} comme payée`}
                    disabled={toggleMutation.isPending}
                    onPress={() => toggleMutation.mutate(expense.id)}
                    style={[styles.statusChip, expense.paid ? styles.statusPaid : styles.statusUnpaid]}
                  >
                    <Text style={[styles.statusText, expense.paid ? styles.statusPaidText : styles.statusUnpaidText]}>
                      {expense.paid ? "Payée ✓" : "À payer"}
                    </Text>
                  </Pressable>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}
        <Text style={styles.syncNote}>Les modifications sont enregistrées sur votre compte et visibles depuis la version web.</Text>
      </ScrollView>

      <Modal visible={modalVisible} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setModalVisible(false)}>
        <SafeAreaView style={styles.modalSafe}>
          <ScrollView contentContainerStyle={styles.modalContent} keyboardShouldPersistTaps="handled">
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.kicker}>NOUVEAU POSTE</Text>
                <Text style={styles.modalTitle}>{selectedExpense ? "Modifier la dépense" : "Ajouter une dépense"}</Text>
              </View>
              <Pressable accessibilityRole="button" onPress={() => setModalVisible(false)} style={styles.closeButton}>
                <Text style={styles.closeText}>×</Text>
              </Pressable>
            </View>

            <Text style={styles.fieldLabel}>Catégorie</Text>
            {categories.length === 0 ? (
              <Text style={styles.muted}>Aucune catégorie n&apos;est disponible. Contactez l&apos;administration de Le Rêve.</Text>
            ) : (
              <View style={styles.categoryChoices}>
                {categories.map((category) => (
                  <Pressable key={category.id} onPress={() => setCategoryId(category.id)} style={[styles.categoryChoice, categoryId === category.id && styles.categoryChoiceActive]}>
                    <Text style={[styles.categoryChoiceText, categoryId === category.id && styles.categoryChoiceTextActive]}>{category.name}</Text>
                  </Pressable>
                ))}
              </View>
            )}

            <Text style={styles.fieldLabel}>Nom de la dépense</Text>
            <TextInput value={name} onChangeText={setName} placeholder="Ex. Location de la salle" placeholderTextColor={colors.subtle} style={styles.input} maxLength={255} />

            <View style={styles.fieldsRow}>
              <View style={styles.fieldHalf}>
                <Text style={styles.fieldLabel}>Quantité</Text>
                <TextInput value={quantity} onChangeText={setQuantity} keyboardType="number-pad" style={styles.input} />
              </View>
              <View style={styles.fieldHalf}>
                <Text style={styles.fieldLabel}>Prix unitaire (FCFA)</Text>
                <TextInput value={unitPrice} onChangeText={setUnitPrice} keyboardType="decimal-pad" placeholder="0" placeholderTextColor={colors.subtle} style={styles.input} />
              </View>
            </View>

            <Text style={styles.fieldLabel}>Nombre de fois (fréquence)</Text>
            <TextInput value={frequency} onChangeText={setFrequency} keyboardType="number-pad" style={styles.input} />
            <Text style={styles.fieldLabel}>Notes (facultatif)</Text>
            <TextInput value={notes} onChangeText={setNotes} placeholder="Précisions sur cette dépense" placeholderTextColor={colors.subtle} style={[styles.input, styles.notesInput]} multiline maxLength={500} />
            <Text style={styles.calculation}>Total estimé : {formatMoney((Number(quantity) || 0) * (Number(unitPrice.replace(",", ".")) || 0) * (Number(frequency) || 0))}</Text>

            {formError ? <Text accessibilityRole="alert" style={styles.formError}>{formError}</Text> : null}
            <Pressable accessibilityRole="button" disabled={createMutation.isPending || updateMutation.isPending || categories.length === 0} onPress={submitExpense} style={[styles.submitButton, createMutation.isPending && styles.disabled]}>
              {createMutation.isPending || updateMutation.isPending ? <ActivityIndicator color={colors.white} /> : <Text style={styles.submitText}>{selectedExpense ? "Enregistrer les modifications" : "Enregistrer la dépense"}</Text>}
            </Pressable>
            <Text style={styles.modalNote}>Les catégories sont communes à tous les utilisateurs et gérées par l&apos;administration. Vous pouvez sélectionner une catégorie, mais pas en créer une.</Text>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: 48 },
  header: { marginBottom: 22 },
  backButton: { alignSelf: "flex-start", paddingVertical: 8, paddingRight: 16, marginBottom: 20 },
  backText: { color: colors.primary, fontSize: 14, fontWeight: "700" },
  kicker: { color: colors.primary, fontSize: 10, fontWeight: "800", letterSpacing: 1.6 },
  title: { color: colors.text, fontSize: 29, fontWeight: "700", marginTop: 8 },
  subtitle: { color: colors.muted, fontSize: 13, lineHeight: 20, marginTop: 7 },
  summary: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: 17, flexDirection: "row", marginBottom: 26 },
  summaryItem: { flex: 1, gap: 8 },
  summaryDivider: { width: 1, backgroundColor: colors.border, marginHorizontal: 14 },
  summaryLabel: { color: colors.muted, fontSize: 11 },
  summaryValue: { color: colors.text, fontSize: 16, fontWeight: "800" },
  paidValue: { color: colors.success },
  listHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 14 },
  sectionTitle: { color: colors.text, fontSize: 18, fontWeight: "700" },
  addButton: { backgroundColor: colors.primary, borderRadius: radius.pill, paddingHorizontal: 15, paddingVertical: 10 },
  addButtonText: { color: colors.white, fontSize: 12, fontWeight: "700" },
  filters: { flexDirection: "row", gap: 8, marginBottom: 15 },
  filterChip: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: radius.pill, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  filterActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  filterText: { color: colors.muted, fontSize: 11, fontWeight: "600" },
  filterTextActive: { color: colors.white },
  center: { minHeight: 190, alignItems: "center", justifyContent: "center", gap: 12 },
  muted: { color: colors.muted, fontSize: 12, lineHeight: 18 },
  emptyCard: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: 22, borderWidth: 1, borderColor: colors.border, alignItems: "flex-start", gap: 9 },
  emptyTitle: { color: colors.text, fontSize: 15, fontWeight: "700" },
  retryButton: { backgroundColor: colors.primary, paddingHorizontal: 16, paddingVertical: 10, borderRadius: radius.pill, marginTop: 6 },
  retryText: { color: colors.white, fontWeight: "700", fontSize: 12 },
  expenseList: { gap: 11 },
  expenseCard: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: 15 },
  expenseTop: { flexDirection: "row", alignItems: "center" },
  categoryDot: { width: 9, height: 36, borderRadius: 5, marginRight: 11 },
  expenseTitleWrap: { flex: 1, gap: 4 },
  expenseName: { color: colors.text, fontSize: 13, fontWeight: "700" },
  expenseCategory: { color: colors.muted, fontSize: 10 },
  expenseAmount: { color: colors.text, fontSize: 12, fontWeight: "800", marginLeft: 8 },
  expenseBottom: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 13, paddingTop: 11, borderTopWidth: 1, borderTopColor: colors.border },
  expenseMeta: { color: colors.subtle, fontSize: 10, flex: 1 },
  expenseActions: { flexDirection: "row", alignItems: "center", gap: 6 },
  editButton: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.pill, paddingVertical: 7, paddingHorizontal: 9 },
  editButtonText: { color: colors.primary, fontSize: 9, fontWeight: "700" },
  deleteButton: { borderWidth: 1, borderColor: "#F0D5D5", borderRadius: radius.pill, paddingVertical: 7, paddingHorizontal: 9 },
  deleteButtonText: { color: colors.danger, fontSize: 9, fontWeight: "700" },
  statusChip: { borderRadius: radius.pill, paddingVertical: 7, paddingHorizontal: 11 },
  statusPaid: { backgroundColor: "#E7F4EC" },
  statusUnpaid: { backgroundColor: "#FFF1DF" },
  statusText: { fontSize: 10, fontWeight: "700" },
  statusPaidText: { color: colors.success },
  statusUnpaidText: { color: colors.warning },
  syncNote: { color: colors.subtle, fontSize: 10, lineHeight: 16, textAlign: "center", marginTop: 22 },
  modalSafe: { flex: 1, backgroundColor: colors.background },
  modalContent: { padding: spacing.lg, paddingBottom: 38 },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 25 },
  modalTitle: { color: colors.text, fontSize: 23, fontWeight: "700", marginTop: 7 },
  closeButton: { width: 38, height: 38, borderRadius: radius.pill, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center" },
  closeText: { color: colors.text, fontSize: 25, lineHeight: 28 },
  fieldLabel: { color: colors.text, fontSize: 12, fontWeight: "700", marginBottom: 8, marginTop: 16 },
  categoryChoices: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  categoryChoice: { borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, paddingHorizontal: 13, paddingVertical: 9 },
  categoryChoiceActive: { borderColor: colors.primary, backgroundColor: "#F5EAEF" },
  categoryChoiceText: { color: colors.muted, fontSize: 11, fontWeight: "600" },
  categoryChoiceTextActive: { color: colors.primary, fontWeight: "800" },
  input: { minHeight: 50, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, paddingHorizontal: 14, color: colors.text, fontSize: 14 },
  fieldsRow: { flexDirection: "row", gap: 12 },
  fieldHalf: { flex: 1 },
  notesInput: { minHeight: 84, paddingTop: 12, textAlignVertical: "top" },
  calculation: { color: colors.primary, fontSize: 13, fontWeight: "800", marginTop: 18 },
  formError: { color: colors.danger, fontSize: 12, marginTop: 14 },
  submitButton: { minHeight: 54, backgroundColor: colors.primary, borderRadius: radius.lg, alignItems: "center", justifyContent: "center", marginTop: 22 },
  submitText: { color: colors.white, fontSize: 14, fontWeight: "800" },
  disabled: { opacity: 0.6 },
  modalNote: { color: colors.subtle, fontSize: 10, lineHeight: 16, marginTop: 15, textAlign: "center" },
});
