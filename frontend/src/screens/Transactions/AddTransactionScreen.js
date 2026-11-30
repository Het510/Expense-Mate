import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Alert, Platform, KeyboardAvoidingView, Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { transactionService } from '../../services/apiService';
import { useTheme } from '../../context/ThemeContext';
import { COLORS, FONTS, SIZES, SHADOWS, INCOME_CATEGORIES, EXPENSE_CATEGORIES } from '../../utils/theme';

const AddTransactionScreen = ({ navigation }) => {
  const { colors, isDark } = useTheme();
  const [type, setType] = useState('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [showCategoryModal, setShowCategoryModal] = useState(false);

  const paymentMethods = ['UPI', 'Credit Card', 'Debit Card', 'Cash', 'Net Banking'];

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const validate = () => {
    const newErrors = {};
    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0)
      newErrors.amount = 'Enter a valid amount greater than 0';
    if (!category) newErrors.category = 'Please select a category';
    if (!date) newErrors.date = 'Please select a date';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await transactionService.create({
        type,
        amount: parseFloat(amount),
        category,
        description: description.trim(),
        date: new Date(date).toISOString(),
        paymentMethod,
        note: note.trim(),
      });
      Alert.alert('Success! 🎉', 'Transaction added successfully!', [
        { text: 'Add Another', onPress: resetForm },
        { text: 'Go Back', onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to add transaction. Check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setAmount('');
    setCategory('');
    setDescription('');
    setDate(new Date().toISOString().split('T')[0]);
    setNote('');
    setErrors({});
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
    >
      {/* Header */}
      <LinearGradient
        colors={[COLORS.primary, COLORS.primaryLight]}
        style={styles.header}
      >
        <TouchableOpacity style={styles.closeBtn} onPress={() => navigation.goBack()}>
          <MaterialIcons name="close" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add Transaction</Text>
        <View style={{ width: 32 }} />
      </LinearGradient>

      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Type Toggle */}
        <View style={[styles.typeToggle, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }]}>
          <TouchableOpacity
            style={[styles.typeBtn, type === 'expense' && styles.typeBtnActive, type === 'expense' && { backgroundColor: COLORS.expense }]}
            onPress={() => { setType('expense'); setCategory(''); }}
          >
            <MaterialIcons name="arrow-upward" size={18} color={type === 'expense' ? COLORS.white : COLORS.expense} />
            <Text style={[styles.typeBtnText, { color: type === 'expense' ? COLORS.white : COLORS.expense }]}>Expense</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.typeBtn, type === 'income' && styles.typeBtnActive, type === 'income' && { backgroundColor: COLORS.income }]}
            onPress={() => { setType('income'); setCategory(''); }}
          >
            <MaterialIcons name="arrow-downward" size={18} color={type === 'income' ? COLORS.white : COLORS.income} />
            <Text style={[styles.typeBtnText, { color: type === 'income' ? COLORS.white : COLORS.income }]}>Income</Text>
          </TouchableOpacity>
        </View>

        {/* Amount */}
        <View style={[styles.amountCard, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }]}>
          <Text style={[styles.amountLabel, { color: colors.textSecondary }]}>Amount (₹)</Text>
          <View style={styles.amountRow}>
            <Text style={[styles.currencySymbol, { color: colors.primaryLight || colors.primary }]}>₹</Text>
            <TextInput
              style={[styles.amountInput, { color: colors.text }, errors.amount && styles.inputError]}
              value={amount}
              onChangeText={(t) => { setAmount(t); setErrors((e) => ({ ...e, amount: '' })); }}
              keyboardType="decimal-pad"
              placeholder="0.00"
              placeholderTextColor={colors.textMuted || '#888'}
            />
          </View>
          {errors.amount ? <Text style={styles.errorText}>{errors.amount}</Text> : null}
        </View>

        {/* Category */}
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Category *</Text>
          <TouchableOpacity
            style={[styles.selectBtn, { backgroundColor: colors.card, borderColor: colors.border }, errors.category && styles.inputError]}
            onPress={() => setShowCategoryModal(true)}
          >
            {category ? (
              <View style={styles.selectedCategory}>
                <MaterialIcons
                  name={categories.find((c) => c.label === category)?.icon || 'label'}
                  size={20}
                  color={categories.find((c) => c.label === category)?.color || (colors.primaryLight || colors.primary)}
                />
                <Text style={[styles.selectedCategoryText, { color: colors.text }]}>{category}</Text>
              </View>
            ) : (
              <Text style={[styles.placeholderText, { color: colors.textMuted || '#888' }]}>Select category</Text>
            )}
            <MaterialIcons name="keyboard-arrow-down" size={22} color={colors.textLight} />
          </TouchableOpacity>
          {errors.category ? <Text style={styles.errorText}>{errors.category}</Text> : null}
        </View>

        {/* Description */}
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Description</Text>
          <View style={[styles.inputWrapper, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <MaterialIcons name="notes" size={20} color={colors.textLight} style={styles.inputIcon} />
            <TextInput
              style={[styles.input, { color: colors.text }]}
              value={description}
              onChangeText={setDescription}
              placeholder="What was this for? (optional)"
              placeholderTextColor={colors.textMuted || '#888'}
              maxLength={200}
            />
          </View>
        </View>

        {/* Date */}
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Date *</Text>
          <View style={[styles.inputWrapper, { backgroundColor: colors.card, borderColor: colors.border }, errors.date && styles.inputError]}>
            <MaterialIcons name="event" size={20} color={colors.textLight} style={styles.inputIcon} />
            <TextInput
              style={[styles.input, { color: colors.text }]}
              value={date}
              onChangeText={(t) => { setDate(t); setErrors((e) => ({ ...e, date: '' })); }}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={colors.textMuted || '#888'}
              keyboardType="numeric"
            />
          </View>
          {errors.date ? <Text style={styles.errorText}>{errors.date}</Text> : null}
          <Text style={[styles.helperText, { color: colors.textLight }]}>Format: YYYY-MM-DD (e.g., {new Date().toISOString().split('T')[0]})</Text>
        </View>

        {/* Payment Method */}
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Payment Method</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
            {paymentMethods.map((method) => {
              const isSelected = paymentMethod === method;
              return (
                <TouchableOpacity
                  key={method}
                  style={[
                    styles.methodChip,
                    { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 },
                    isSelected && { backgroundColor: colors.primaryLight || colors.primary, borderColor: colors.primaryLight || colors.primary },
                  ]}
                  onPress={() => setPaymentMethod(method)}
                  activeOpacity={0.8}
                >
                  <MaterialIcons
                    name={
                      method === 'UPI' ? 'qr-code-2' :
                      method === 'Credit Card' || method === 'Debit Card' ? 'credit-card' :
                      method === 'Cash' ? 'payments' : 'account-balance'
                    }
                    size={16}
                    color={isSelected ? COLORS.white : colors.textSecondary}
                  />
                  <Text style={[styles.methodChipText, { color: colors.textSecondary }, isSelected && { color: COLORS.white, fontWeight: '700' }]}>
                    {method}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Note */}
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Note (Optional)</Text>
          <View style={[styles.inputWrapper, { backgroundColor: colors.card, borderColor: colors.border, height: 80, alignItems: 'flex-start', paddingTop: 12 }]}>
            <MaterialIcons name="edit-note" size={20} color={colors.textLight} style={[styles.inputIcon, { marginTop: 2 }]} />
            <TextInput
              style={[styles.input, { color: colors.text, textAlignVertical: 'top' }]}
              value={note}
              onChangeText={setNote}
              placeholder="Add a note..."
              placeholderTextColor={colors.textMuted || '#888'}
              multiline
              maxLength={500}
            />
          </View>
        </View>

        {/* Save Button */}
        <TouchableOpacity
          style={[styles.saveBtn, loading && styles.saveBtnDisabled]}
          onPress={handleSave}
          disabled={loading}
          activeOpacity={0.85}
        >
          <LinearGradient
            colors={type === 'income' ? [COLORS.income, '#43A047'] : [COLORS.expense, '#E53935']}
            style={styles.saveBtnGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <MaterialIcons name={loading ? 'hourglass-empty' : 'check-circle'} size={22} color={COLORS.white} />
            <Text style={styles.saveBtnText}>{loading ? 'Saving...' : `Save ${type === 'income' ? 'Income' : 'Expense'}`}</Text>
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>

      {/* Category Modal */}
      <Modal visible={showCategoryModal} transparent animationType="slide">
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowCategoryModal(false)}
        />
        <View style={[styles.modalContainer, { backgroundColor: colors.card, borderTopColor: colors.border, borderWidth: 1 }]}>
          <View style={[styles.modalHandle, { backgroundColor: colors.border }]} />
          <Text style={[styles.modalTitle, { color: colors.text }]}>Select Category</Text>
          <ScrollView showsVerticalScrollIndicator={false}>
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat.label}
                style={[
                  styles.categoryOption,
                  { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 },
                  category === cat.label && { backgroundColor: (colors.primaryLight || colors.primary) + '22', borderColor: colors.primaryLight || colors.primary },
                ]}
                onPress={() => { setCategory(cat.label); setErrors((e) => ({ ...e, category: '' })); setShowCategoryModal(false); }}
              >
                <View style={[styles.catIcon, { backgroundColor: cat.color + '22' }]}>
                  <MaterialIcons name={cat.icon} size={22} color={cat.color} />
                </View>
                <Text style={[styles.catLabel, { color: colors.text }, category === cat.label && { color: colors.primaryLight || colors.primary, fontWeight: '700' }]}>
                  {cat.label}
                </Text>
                {category === cat.label && (
                  <MaterialIcons name="check-circle" size={20} color={colors.primaryLight || colors.primary} />
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 54,
    paddingBottom: 16,
    paddingHorizontal: SIZES.paddingLarge,
  },
  closeBtn: { width: 32, height: 32, justifyContent: 'center' },
  headerTitle: { ...FONTS.h3, color: COLORS.white },
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SIZES.padding, paddingBottom: 40 },
  typeToggle: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: SIZES.borderRadius,
    padding: 4,
    marginBottom: 16,
    ...SHADOWS.small,
  },
  typeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: SIZES.borderRadius - 2,
    gap: 6,
  },
  typeBtnActive: {},
  typeBtnText: { fontSize: 15, fontWeight: '700' },
  amountCard: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.borderRadiusLarge,
    padding: 20,
    marginBottom: 16,
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  amountLabel: { ...FONTS.label, marginBottom: 10 },
  amountRow: { flexDirection: 'row', alignItems: 'center' },
  currencySymbol: { fontSize: 32, fontWeight: '700', color: COLORS.textSecondary, marginRight: 8 },
  amountInput: { fontSize: 44, fontWeight: '800', color: COLORS.text, minWidth: 150, textAlign: 'center' },
  inputGroup: { marginBottom: 14 },
  label: { ...FONTS.label, marginBottom: 6 },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: SIZES.borderRadius,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    height: 52,
    ...SHADOWS.small,
  },
  inputError: { borderColor: COLORS.error },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, ...FONTS.body, color: COLORS.text },
  selectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.white,
    borderRadius: SIZES.borderRadius,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    height: 52,
    ...SHADOWS.small,
  },
  selectedCategory: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  selectedCategoryText: { ...FONTS.body, color: COLORS.text, fontWeight: '600' },
  placeholderText: { ...FONTS.body, color: COLORS.textMuted },
  errorText: { color: COLORS.error, fontSize: 12, marginTop: 4, marginLeft: 4 },
  helperText: { ...FONTS.caption, marginTop: 4, marginLeft: 4, color: COLORS.textLight },
  saveBtn: { marginTop: 10, borderRadius: SIZES.borderRadius, overflow: 'hidden', ...SHADOWS.medium },
  saveBtnDisabled: { opacity: 0.7 },
  saveBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 54,
    gap: 8,
  },
  saveBtnText: { ...FONTS.button, fontSize: 17 },
  modalOverlay: { flex: 1, backgroundColor: COLORS.overlay },
  modalContainer: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: SIZES.paddingLarge,
    maxHeight: '70%',
  },
  modalHandle: { width: 40, height: 4, backgroundColor: COLORS.grey300, borderRadius: 2, alignSelf: 'center', marginBottom: 16 },
  modalTitle: { ...FONTS.h3, marginBottom: 16 },
  categoryOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: SIZES.borderRadius,
    marginBottom: 8,
    backgroundColor: COLORS.background,
    gap: 12,
  },
  categoryOptionSelected: { backgroundColor: COLORS.primary + '12', borderWidth: 1.5, borderColor: COLORS.primary + '44' },
  catIcon: { width: 42, height: 42, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  catLabel: { flex: 1, ...FONTS.body, fontWeight: '500' },
  methodChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  methodChipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  methodChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  methodChipTextSelected: {
    color: COLORS.white,
  },
});

export default AddTransactionScreen;
