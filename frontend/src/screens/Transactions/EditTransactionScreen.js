import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Alert, Platform, KeyboardAvoidingView, Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { transactionService } from '../../services/apiService';
import { useTheme } from '../../context/ThemeContext';
import { COLORS, FONTS, SIZES, SHADOWS, INCOME_CATEGORIES, EXPENSE_CATEGORIES } from '../../utils/theme';

const EditTransactionScreen = ({ navigation, route }) => {
  const { colors, isDark } = useTheme();
  const { transaction } = route.params;
  const [type, setType] = useState(transaction.type);
  const [amount, setAmount] = useState(String(transaction.amount));
  const [category, setCategory] = useState(transaction.category);
  const [description, setDescription] = useState(transaction.description || '');
  const [date, setDate] = useState(new Date(transaction.date).toISOString().split('T')[0]);
  const [note, setNote] = useState(transaction.note || '');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [showCategoryModal, setShowCategoryModal] = useState(false);

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const validate = () => {
    const newErrors = {};
    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0)
      newErrors.amount = 'Enter a valid amount';
    if (!category) newErrors.category = 'Please select a category';
    if (!date) newErrors.date = 'Please enter a date';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleUpdate = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await transactionService.update(transaction._id, {
        type,
        amount: parseFloat(amount),
        category,
        description: description.trim(),
        date: new Date(date).toISOString(),
        note: note.trim(),
      });
      Alert.alert('Success! ✅', 'Transaction updated successfully!', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to update transaction.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
      <LinearGradient colors={[COLORS.primary, COLORS.primaryLight]} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialIcons name="close" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Transaction</Text>
        <View style={{ width: 24 }} />
      </LinearGradient>

      <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {/* Type Toggle */}
        <View style={[styles.typeToggle, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }]}>
          {['expense', 'income'].map((t) => (
            <TouchableOpacity
              key={t}
              style={[
                styles.typeBtn,
                type === t && { backgroundColor: t === 'income' ? COLORS.income : COLORS.expense },
              ]}
              onPress={() => { setType(t); setCategory(''); }}
            >
              <MaterialIcons
                name={t === 'income' ? 'arrow-downward' : 'arrow-upward'}
                size={18}
                color={type === t ? COLORS.white : (t === 'income' ? COLORS.income : COLORS.expense)}
              />
              <Text style={[styles.typeBtnText, { color: type === t ? COLORS.white : colors.text }]}>
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Amount */}
        <View style={[styles.amountCard, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }]}>
          <Text style={[styles.amountLabel, { color: colors.textSecondary }]}>Amount (₹)</Text>
          <View style={styles.amountRow}>
            <Text style={[styles.currencySymbol, { color: colors.primaryLight || colors.primary }]}>₹</Text>
            <TextInput
              style={[styles.amountInput, { color: colors.text }, errors.amount && { borderBottomColor: COLORS.error }]}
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
                <Text style={[styles.selectedText, { color: colors.text }]}>{category}</Text>
              </View>
            ) : (
              <Text style={[styles.placeholder, { color: colors.textMuted || '#888' }]}>Select category</Text>
            )}
            <MaterialIcons name="keyboard-arrow-down" size={22} color={colors.textLight} />
          </TouchableOpacity>
          {errors.category ? <Text style={styles.errorText}>{errors.category}</Text> : null}
        </View>

        {/* Description */}
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Description</Text>
          <View style={[styles.inputWrapper, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <MaterialIcons name="notes" size={20} color={colors.textLight} style={styles.icon} />
            <TextInput
              style={[styles.textInput, { color: colors.text }]}
              value={description}
              onChangeText={setDescription}
              placeholder="Description (optional)"
              placeholderTextColor={colors.textMuted || '#888'}
            />
          </View>
        </View>

        {/* Date */}
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Date *</Text>
          <View style={[styles.inputWrapper, { backgroundColor: colors.card, borderColor: colors.border }, errors.date && styles.inputError]}>
            <MaterialIcons name="event" size={20} color={colors.textLight} style={styles.icon} />
            <TextInput
              style={[styles.textInput, { color: colors.text }]}
              value={date}
              onChangeText={(t) => { setDate(t); setErrors((e) => ({ ...e, date: '' })); }}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={colors.textMuted || '#888'}
              keyboardType="numeric"
            />
          </View>
          {errors.date ? <Text style={styles.errorText}>{errors.date}</Text> : null}
        </View>

        {/* Note */}
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Note (Optional)</Text>
          <View style={[styles.inputWrapper, { backgroundColor: colors.card, borderColor: colors.border, height: 80, alignItems: 'flex-start', paddingTop: 12 }]}>
            <MaterialIcons name="edit-note" size={20} color={colors.textLight} style={[styles.icon, { marginTop: 2 }]} />
            <TextInput
              style={[styles.textInput, { color: colors.text, textAlignVertical: 'top' }]}
              value={note}
              onChangeText={setNote}
              placeholder="Add a note..."
              placeholderTextColor={colors.textMuted || '#888'}
              multiline
            />
          </View>
        </View>

        {/* Update Button */}
        <TouchableOpacity
          style={[styles.updateBtn, loading && { opacity: 0.7 }]}
          onPress={handleUpdate}
          disabled={loading}
        >
          <LinearGradient
            colors={[COLORS.primary, COLORS.primaryLight]}
            style={styles.btnGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <MaterialIcons name="save" size={22} color={COLORS.white} />
            <Text style={styles.btnText}>{loading ? 'Updating...' : 'Update Transaction'}</Text>
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>

      {/* Category Modal */}
      <Modal visible={showCategoryModal} transparent animationType="slide">
        <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={() => setShowCategoryModal(false)} />
        <View style={[styles.modal, { backgroundColor: colors.card, borderTopColor: colors.border, borderWidth: 1 }]}>
          <View style={[styles.modalHandle, { backgroundColor: colors.border }]} />
          <Text style={[styles.modalTitle, { color: colors.text }]}>Select Category</Text>
          <ScrollView>
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat.label}
                style={[
                  styles.catOption,
                  { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 },
                  category === cat.label && { backgroundColor: (colors.primaryLight || colors.primary) + '22', borderColor: colors.primaryLight || colors.primary },
                ]}
                onPress={() => { setCategory(cat.label); setShowCategoryModal(false); }}
              >
                <View style={[styles.catIcon, { backgroundColor: cat.color + '22' }]}>
                  <MaterialIcons name={cat.icon} size={22} color={cat.color} />
                </View>
                <Text style={[styles.catLabel, { color: colors.text }, category === cat.label && { color: colors.primaryLight || colors.primary, fontWeight: '700' }]}>
                  {cat.label}
                </Text>
                {category === cat.label && <MaterialIcons name="check-circle" size={20} color={colors.primaryLight || colors.primary} />}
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
  typeBtnText: { fontSize: 15, fontWeight: '700' },
  amountCard: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.borderRadiusLarge,
    padding: 20,
    marginBottom: 16,
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  amountLabel: { ...FONTS.label, marginBottom: 8 },
  amountRow: { flexDirection: 'row', alignItems: 'center' },
  currencySymbol: { fontSize: 28, fontWeight: '700', color: COLORS.textSecondary, marginRight: 8 },
  amountInput: { fontSize: 40, fontWeight: '800', color: COLORS.text, minWidth: 120, textAlign: 'center' },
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
  icon: { marginRight: 10 },
  textInput: { flex: 1, ...FONTS.body, color: COLORS.text },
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
  selectedText: { ...FONTS.body, fontWeight: '600' },
  placeholder: { ...FONTS.body, color: COLORS.textMuted },
  errorText: { color: COLORS.error, fontSize: 12, marginTop: 4, marginLeft: 4 },
  updateBtn: { marginTop: 10, borderRadius: SIZES.borderRadius, overflow: 'hidden', ...SHADOWS.medium },
  btnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 54,
    gap: 8,
  },
  btnText: { ...FONTS.button, fontSize: 17 },
  overlay: { flex: 1, backgroundColor: COLORS.overlay },
  modal: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: SIZES.paddingLarge,
    maxHeight: '70%',
  },
  modalHandle: { width: 40, height: 4, backgroundColor: COLORS.grey300, borderRadius: 2, alignSelf: 'center', marginBottom: 16 },
  modalTitle: { ...FONTS.h3, marginBottom: 16 },
  catOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: SIZES.borderRadius,
    marginBottom: 8,
    backgroundColor: COLORS.background,
    gap: 12,
  },
  catSelected: { backgroundColor: COLORS.primary + '12', borderWidth: 1.5, borderColor: COLORS.primary + '44' },
  catIcon: { width: 42, height: 42, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  catLabel: { flex: 1, ...FONTS.body, fontWeight: '500' },
});

export default EditTransactionScreen;
