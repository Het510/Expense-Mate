import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Alert, RefreshControl, ActivityIndicator, Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../../context/ThemeContext';
import { budgetService } from '../../services/apiService';
import { COLORS, FONTS, SIZES, SHADOWS, CURRENCY, MONTHS } from '../../utils/theme';

const BudgetScreen = () => {
  const { colors, isDark } = useTheme();
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);
  const [form, setForm] = useState({
    month: String(new Date().getMonth() + 1),
    year: String(new Date().getFullYear()),
    totalBudget: '',
    notes: '',
  });
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const now = new Date();

  const fetchBudgets = async () => {
    try {
      const data = await budgetService.getAll();
      setBudgets(data.budgets || []);
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to load budgets.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => { fetchBudgets(); }, []));

  const openAddModal = () => {
    setEditingBudget(null);
    setForm({
      month: String(now.getMonth() + 1),
      year: String(now.getFullYear()),
      totalBudget: '',
      notes: '',
    });
    setFormErrors({});
    setShowModal(true);
  };

  const openEditModal = (budget) => {
    setEditingBudget(budget);
    setForm({
      month: String(budget.month),
      year: String(budget.year),
      totalBudget: String(budget.totalBudget),
      notes: budget.notes || '',
    });
    setFormErrors({});
    setShowModal(true);
  };

  const validate = () => {
    const errors = {};
    if (!form.month || isNaN(parseInt(form.month)) || parseInt(form.month) < 1 || parseInt(form.month) > 12)
      errors.month = 'Enter a valid month (1-12)';
    if (!form.year || isNaN(parseInt(form.year)) || parseInt(form.year) < 2020)
      errors.year = 'Enter a valid year';
    if (!form.totalBudget || isNaN(parseFloat(form.totalBudget)) || parseFloat(form.totalBudget) < 0)
      errors.totalBudget = 'Enter a valid budget amount';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      if (editingBudget) {
        await budgetService.update(editingBudget._id, {
          totalBudget: parseFloat(form.totalBudget),
          notes: form.notes,
          categoryBudgets: editingBudget.categoryBudgets || [],
        });
        Alert.alert('Success ✅', 'Budget updated!');
      } else {
        await budgetService.create({
          month: parseInt(form.month),
          year: parseInt(form.year),
          totalBudget: parseFloat(form.totalBudget),
          notes: form.notes,
        });
        Alert.alert('Success 🎉', 'Budget created!');
      }
      setShowModal(false);
      fetchBudgets();
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to save budget.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (budget) => {
    Alert.alert('Delete Budget', `Delete budget for ${MONTHS[budget.month - 1]} ${budget.year}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await budgetService.delete(budget._id);
            setBudgets((prev) => prev.filter((b) => b._id !== budget._id));
          } catch (err) {
            Alert.alert('Error', 'Failed to delete budget.');
          }
        },
      },
    ]);
  };

  const BudgetCard = ({ budget }) => {
    const percentage = Math.min(budget.percentage || 0, 100);
    const isExceeded = budget.isExceeded;
    const statusColor = isExceeded ? COLORS.expense : percentage > 80 ? COLORS.warning : COLORS.income;
    const monthName = MONTHS[budget.month - 1];

    return (
      <View style={[styles.budgetCard, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }, isExceeded && styles.budgetCardExceeded]}>
        {/* Header */}
        <View style={styles.budgetCardHeader}>
          <View>
            <Text style={[styles.budgetMonth, { color: colors.text }]}>{monthName} {budget.year}</Text>
            {budget.notes ? <Text style={[styles.budgetNotes, { color: colors.textSecondary }]}>{budget.notes}</Text> : null}
          </View>
          <View style={styles.budgetActions}>
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: colors.surface }]}
              onPress={() => openEditModal(budget)}
            >
              <MaterialIcons name="edit" size={16} color={colors.primaryLight || colors.primary} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: COLORS.expense + '15' }]}
              onPress={() => handleDelete(budget)}
            >
              <MaterialIcons name="delete" size={16} color={COLORS.expense} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Amounts */}
        <View style={styles.amountsRow}>
          <View style={styles.amountBlock}>
            <Text style={[styles.amountLabel, { color: colors.textSecondary }]}>Budget</Text>
            <Text style={[styles.amountValue, { color: colors.text }]}>{CURRENCY}{budget.totalBudget.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</Text>
          </View>
          <View style={styles.amountBlock}>
            <Text style={[styles.amountLabel, { color: colors.textSecondary }]}>Spent</Text>
            <Text style={[styles.amountValue, { color: COLORS.expense }]}>
              {CURRENCY}{(budget.totalSpent || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
            </Text>
          </View>
          <View style={styles.amountBlock}>
            <Text style={[styles.amountLabel, { color: colors.textSecondary }]}>{isExceeded ? 'Over By' : 'Remaining'}</Text>
            <Text style={[styles.amountValue, { color: statusColor }]}>
              {CURRENCY}{Math.abs(budget.remaining || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
            </Text>
          </View>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressSection}>
          <View style={styles.progressBg}>
            <View
              style={[
                styles.progressFill,
                { width: `${percentage}%`, backgroundColor: statusColor },
              ]}
            />
          </View>
          <View style={styles.progressLabels}>
            <Text style={[styles.progressPct, { color: statusColor }]}>{Math.round(percentage)}% used</Text>
            {isExceeded ? (
              <View style={styles.warningBadge}>
                <MaterialIcons name="warning" size={12} color={COLORS.white} />
                <Text style={styles.warningText}>Exceeded!</Text>
              </View>
            ) : percentage >= 80 ? (
              <View style={[styles.warningBadge, { backgroundColor: COLORS.warning }]}>
                <MaterialIcons name="warning" size={12} color={COLORS.white} />
                <Text style={styles.warningText}>80% Limit Warning</Text>
              </View>
            ) : null}
          </View>
        </View>

        {/* Category-Level Budgets */}
        {budget.categoryBudgets && budget.categoryBudgets.length > 0 && (
          <View style={{ marginTop: 14, paddingTop: 10, borderTopWidth: 1, borderTopColor: colors.border }}>
            <Text style={{ fontSize: 13, fontWeight: '700', marginBottom: 8, color: colors.text }}>
              Category Budgets
            </Text>
            {budget.categoryBudgets.map((cb, i) => (
              <View key={i} style={{ marginBottom: 8 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                  <Text style={{ fontSize: 12, fontWeight: '600', color: colors.text }}>{cb.category}</Text>
                  <Text style={{ fontSize: 12, color: cb.isExceeded ? COLORS.expense : colors.textSecondary }}>
                    {CURRENCY}{cb.spent || 0} / {CURRENCY}{cb.amount}
                  </Text>
                </View>
                <View style={{ height: 6, backgroundColor: colors.surface, borderRadius: 3, overflow: 'hidden' }}>
                  <View
                    style={{
                      height: '100%',
                      width: `${Math.min(cb.percentage || 0, 100)}%`,
                      backgroundColor: cb.isExceeded ? COLORS.expense : (cb.percentage >= 80 ? COLORS.warning : COLORS.income),
                    }}
                  />
                </View>
              </View>
            ))}
          </View>
        )}
      </View>
    );
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Loading budgets...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient colors={['#172554', '#1E3A8A', '#0F172A']} style={styles.header}>
        <Text style={styles.headerTitle}>Budget Manager</Text>
        <TouchableOpacity style={styles.addBtn} onPress={openAddModal}>
          <MaterialIcons name="add" size={24} color={COLORS.white} />
        </TouchableOpacity>
      </LinearGradient>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchBudgets(); }} colors={[colors.primary]} />}
        showsVerticalScrollIndicator={false}
      >
        {budgets.length > 0 ? (
          budgets.map((budget) => <BudgetCard key={budget._id} budget={budget} />)
        ) : (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="account-balance-wallet" size={72} color={colors.textLight} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>No Budgets Set</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>Create a monthly budget to track your spending</Text>
            <TouchableOpacity style={styles.createBtn} onPress={openAddModal}>
              <LinearGradient colors={[COLORS.primary, COLORS.primaryLight]} style={styles.createBtnGradient}>
                <MaterialIcons name="add" size={20} color={COLORS.white} />
                <Text style={styles.createBtnText}>Set Budget</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Budget Modal */}
      <Modal visible={showModal} transparent animationType="slide">
        <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={() => setShowModal(false)} />
        <View style={[styles.modal, { backgroundColor: colors.card, borderTopColor: colors.border, borderWidth: 1 }]}>
          <View style={[styles.modalHandle, { backgroundColor: colors.border }]} />
          <Text style={[styles.modalTitle, { color: colors.text }]}>{editingBudget ? 'Edit Budget' : 'Create Budget'}</Text>

          {/* Month */}
          {!editingBudget && (
            <>
              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>Month (1-12)</Text>
                <View style={[styles.inputWrapper, { backgroundColor: colors.surface, borderColor: colors.border }, formErrors.month && styles.inputError]}>
                  <MaterialIcons name="event" size={20} color={colors.textSecondary} style={styles.inputIcon} />
                  <TextInput
                    style={[styles.textInput, { color: colors.text }]}
                    value={form.month}
                    onChangeText={(t) => setForm((f) => ({ ...f, month: t }))}
                    keyboardType="numeric"
                    placeholder="e.g. 11"
                    placeholderTextColor={colors.textMuted || '#888'}
                  />
                </View>
                {formErrors.month ? <Text style={styles.errorText}>{formErrors.month}</Text> : null}
              </View>
              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>Year</Text>
                <View style={[styles.inputWrapper, { backgroundColor: colors.surface, borderColor: colors.border }, formErrors.year && styles.inputError]}>
                  <MaterialIcons name="calendar-today" size={20} color={colors.textSecondary} style={styles.inputIcon} />
                  <TextInput
                    style={[styles.textInput, { color: colors.text }]}
                    value={form.year}
                    onChangeText={(t) => setForm((f) => ({ ...f, year: t }))}
                    keyboardType="numeric"
                    placeholder="e.g. 2026"
                    placeholderTextColor={colors.textMuted || '#888'}
                  />
                </View>
                {formErrors.year ? <Text style={styles.errorText}>{formErrors.year}</Text> : null}
              </View>
            </>
          )}

          {/* Total Budget */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>Monthly Budget (₹) *</Text>
            <View style={[styles.inputWrapper, { backgroundColor: colors.surface, borderColor: colors.border }, formErrors.totalBudget && styles.inputError]}>
              <Text style={[styles.currencyIcon, { color: colors.primaryLight || colors.primary }]}>₹</Text>
              <TextInput
                style={[styles.textInput, { color: colors.text }]}
                value={form.totalBudget}
                onChangeText={(t) => setForm((f) => ({ ...f, totalBudget: t }))}
                keyboardType="decimal-pad"
                placeholder="e.g. 20000"
                placeholderTextColor={colors.textMuted || '#888'}
              />
            </View>
            {formErrors.totalBudget ? <Text style={styles.errorText}>{formErrors.totalBudget}</Text> : null}
          </View>

          {/* Notes */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>Notes (Optional)</Text>
            <View style={[styles.inputWrapper, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <MaterialIcons name="notes" size={20} color={colors.textSecondary} style={styles.inputIcon} />
              <TextInput
                style={[styles.textInput, { color: colors.text }]}
                value={form.notes}
                onChangeText={(t) => setForm((f) => ({ ...f, notes: t }))}
                placeholder="Budget notes..."
                placeholderTextColor={colors.textMuted || '#888'}
              />
            </View>
          </View>

          <View style={styles.modalBtns}>
            <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowModal(false)}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.saveBtn, saving && { opacity: 0.7 }]}
              onPress={handleSave}
              disabled={saving}
            >
              <LinearGradient colors={[COLORS.primary, COLORS.primaryLight]} style={styles.saveBtnGradient}>
                <Text style={styles.saveBtnText}>{saving ? 'Saving...' : editingBudget ? 'Update' : 'Create'}</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background },
  loadingText: { ...FONTS.body, color: COLORS.textSecondary, marginTop: 12 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 54,
    paddingBottom: 16,
    paddingHorizontal: SIZES.paddingLarge,
  },
  headerTitle: { ...FONTS.h3, color: COLORS.white },
  addBtn: {
    width: 38,
    height: 38,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: { flex: 1 },
  content: { padding: SIZES.padding, paddingBottom: 30 },
  budgetCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    ...SHADOWS.medium,
  },
  budgetCardExceeded: { borderWidth: 1.5, borderColor: COLORS.expense + '55' },
  budgetCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 },
  budgetMonth: { ...FONTS.h4, fontSize: 17 },
  budgetNotes: { ...FONTS.bodySmall, marginTop: 2, fontStyle: 'italic' },
  budgetActions: { flexDirection: 'row', gap: 8 },
  actionBtn: { width: 32, height: 32, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  amountsRow: { flexDirection: 'row', marginBottom: 14 },
  amountBlock: { flex: 1, alignItems: 'center' },
  amountLabel: { ...FONTS.caption },
  amountValue: { ...FONTS.h4, fontSize: 15, marginTop: 2 },
  progressSection: { gap: 6 },
  progressBg: { height: 10, backgroundColor: COLORS.grey200, borderRadius: 5, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 5 },
  progressLabels: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressPct: { fontSize: 12, fontWeight: '600' },
  warningBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.expense, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3, gap: 4 },
  warningText: { color: COLORS.white, fontSize: 10, fontWeight: '700' },
  emptyContainer: { flex: 1, alignItems: 'center', paddingTop: 80 },
  emptyTitle: { ...FONTS.h3, color: COLORS.textSecondary, marginTop: 16 },
  emptySubtitle: { ...FONTS.bodySmall, textAlign: 'center', marginTop: 8, maxWidth: 220 },
  createBtn: { marginTop: 24, borderRadius: 14, overflow: 'hidden', ...SHADOWS.medium },
  createBtnGradient: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 24, paddingVertical: 14, gap: 8 },
  createBtnText: { ...FONTS.button },
  overlay: { flex: 1, backgroundColor: COLORS.overlay },
  modal: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: SIZES.paddingLarge,
    paddingBottom: 30,
  },
  modalHandle: { width: 40, height: 4, backgroundColor: COLORS.grey300, borderRadius: 2, alignSelf: 'center', marginBottom: 20 },
  modalTitle: { ...FONTS.h3, marginBottom: 20 },
  inputGroup: { marginBottom: 14 },
  label: { ...FONTS.label, marginBottom: 6 },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: SIZES.borderRadius,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    height: 50,
  },
  inputError: { borderColor: COLORS.error },
  inputIcon: { marginRight: 10 },
  currencyIcon: { fontSize: 18, fontWeight: '700', color: COLORS.textSecondary, marginRight: 8 },
  textInput: { flex: 1, ...FONTS.body, color: COLORS.text },
  errorText: { color: COLORS.error, fontSize: 12, marginTop: 4, marginLeft: 4 },
  modalBtns: { flexDirection: 'row', gap: 12, marginTop: 10 },
  cancelBtn: {
    flex: 1,
    height: 48,
    borderRadius: SIZES.borderRadius,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelBtnText: { ...FONTS.button, color: COLORS.textSecondary },
  saveBtn: { flex: 2, borderRadius: SIZES.borderRadius, overflow: 'hidden' },
  saveBtnGradient: { height: 48, justifyContent: 'center', alignItems: 'center' },
  saveBtnText: { ...FONTS.button },
});

export default BudgetScreen;
