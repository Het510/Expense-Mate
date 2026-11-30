import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Alert, RefreshControl, ActivityIndicator, Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { recurringService } from '../../services/apiService';
import { useTheme } from '../../context/ThemeContext';
import { FONTS, SIZES, SHADOWS, CURRENCY } from '../../utils/theme';

const RecurringTransactionsScreen = ({ navigation }) => {
  const { colors } = useTheme();
  const [recurringList, setRecurringList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);

  // Form State
  const [type, setType] = useState('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [frequency, setFrequency] = useState('monthly');
  const [saving, setSaving] = useState(false);

  const fetchRecurring = async () => {
    try {
      const data = await recurringService.getAll();
      setRecurringList(data.recurring || []);
    } catch (err) {
      console.log('Error fetching recurring:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchRecurring();
    }, [])
  );

  const handleSave = async () => {
    if (!amount || isNaN(amount) || parseFloat(amount) <= 0)
      return Alert.alert('Error', 'Enter a valid amount');
    if (!category.trim()) return Alert.alert('Error', 'Enter a category');

    setSaving(true);
    try {
      await recurringService.create({
        type,
        amount: parseFloat(amount),
        category: category.trim(),
        description: description.trim(),
        frequency,
      });
      Alert.alert('Success', 'Recurring transaction created!');
      setModalVisible(false);
      setAmount('');
      setCategory('');
      setDescription('');
      fetchRecurring();
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (item) => {
    try {
      await recurringService.update(item._id, { isActive: !item.isActive });
      fetchRecurring();
    } catch (err) {
      Alert.alert('Error', 'Could not update status');
    }
  };

  const handleDelete = (item) => {
    Alert.alert('Delete Schedule', `Delete recurring ${item.category}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await recurringService.delete(item._id);
            setRecurringList((prev) => prev.filter((r) => r._id !== item._id));
          } catch (err) {
            Alert.alert('Error', 'Could not delete recurring schedule');
          }
        },
      },
    ]);
  };

  const handleProcessNow = async () => {
    try {
      setLoading(true);
      const res = await recurringService.process();
      Alert.alert('Processed ✅', res.message || 'Executed pending recurring transactions.');
      fetchRecurring();
    } catch (err) {
      Alert.alert('Error', 'Failed to process recurring transactions');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient colors={[colors.primary, colors.primaryLight]} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={24} color={colors.white} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.white }]}>Recurring Bills & Income</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => setModalVisible(true)}>
          <MaterialIcons name="add" size={24} color={colors.white} />
        </TouchableOpacity>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchRecurring(); }} colors={[colors.primary]} />
        }
      >
        <TouchableOpacity style={[styles.processBtn, { backgroundColor: colors.surface, borderColor: colors.border }]} onPress={handleProcessNow}>
          <MaterialIcons name="sync" size={20} color={colors.primary} />
          <Text style={[styles.processText, { color: colors.primary }]}>Run / Sync Due Transactions Now</Text>
        </TouchableOpacity>

        {loading ? (
          <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 40 }} />
        ) : recurringList.length === 0 ? (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="repeat" size={64} color={colors.grey300} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>No Recurring Transactions</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
              Schedule rent, salaries, subscriptions or bills to generate automatically!
            </Text>
          </View>
        ) : (
          recurringList.map((item) => (
            <View key={item._id} style={[styles.card, { backgroundColor: colors.card }]}>
              <View style={styles.cardHeader}>
                <View style={[styles.iconWrap, { backgroundColor: item.type === 'income' ? colors.income + '18' : colors.expense + '18' }]}>
                  <MaterialIcons
                    name={item.type === 'income' ? 'arrow-downward' : 'arrow-upward'}
                    size={20}
                    color={item.type === 'income' ? colors.income : colors.expense}
                  />
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={[styles.itemCategory, { color: colors.text }]}>{item.category}</Text>
                  <Text style={[styles.itemDesc, { color: colors.textSecondary }]}>
                    {item.description || 'No description'} • <Text style={{ textTransform: 'capitalize', fontWeight: '700' }}>{item.frequency}</Text>
                  </Text>
                </View>
                <Text style={[styles.itemAmount, { color: item.type === 'income' ? colors.income : colors.expense }]}>
                  {item.type === 'income' ? '+' : '-'}{CURRENCY}{item.amount.toLocaleString('en-IN')}
                </Text>
              </View>

              <View style={[styles.cardFooter, { borderTopColor: colors.border }]}>
                <TouchableOpacity
                  style={[styles.statusBadge, { backgroundColor: item.isActive ? colors.income + '15' : colors.grey300 }]}
                  onPress={() => handleToggleActive(item)}
                >
                  <MaterialIcons name={item.isActive ? 'pause-circle-filled' : 'play-circle-filled'} size={14} color={item.isActive ? colors.income : colors.textSecondary} />
                  <Text style={[styles.statusText, { color: item.isActive ? colors.income : colors.textSecondary }]}>
                    {item.isActive ? 'Active (Tap to pause)' : 'Paused (Tap to resume)'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => handleDelete(item)} style={styles.deleteBtn}>
                  <MaterialIcons name="delete-outline" size={20} color={colors.error} />
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setModalVisible(false)} />
        <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
          <Text style={[styles.modalTitle, { color: colors.text }]}>Schedule Recurring Transaction</Text>

          <View style={styles.typeRow}>
            {['expense', 'income'].map((t) => (
              <TouchableOpacity
                key={t}
                style={[
                  styles.typeBtn,
                  type === t && { backgroundColor: t === 'income' ? colors.income : colors.expense },
                ]}
                onPress={() => setType(t)}
              >
                <Text style={[styles.typeBtnText, { color: type === t ? '#FFF' : colors.textSecondary }]}>
                  {t.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TextInput
            style={[styles.input, { color: colors.text, borderColor: colors.border }]}
            placeholder="Amount (₹)"
            placeholderTextColor={colors.textMuted}
            keyboardType="numeric"
            value={amount}
            onChangeText={setAmount}
          />
          <TextInput
            style={[styles.input, { color: colors.text, borderColor: colors.border }]}
            placeholder="Category (e.g. Rent, Salary, Netflix, Gym)"
            placeholderTextColor={colors.textMuted}
            value={category}
            onChangeText={setCategory}
          />
          <TextInput
            style={[styles.input, { color: colors.text, borderColor: colors.border }]}
            placeholder="Description (Optional)"
            placeholderTextColor={colors.textMuted}
            value={description}
            onChangeText={setDescription}
          />

          <Text style={[styles.label, { color: colors.textSecondary }]}>Frequency</Text>
          <View style={styles.freqRow}>
            {['daily', 'weekly', 'monthly'].map((f) => (
              <TouchableOpacity
                key={f}
                style={[styles.freqBtn, frequency === f && { backgroundColor: colors.primary }]}
                onPress={() => setFrequency(f)}
              >
                <Text style={[styles.freqBtnText, { color: frequency === f ? '#FFF' : colors.text }]}>
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={[styles.saveBtn, { backgroundColor: colors.primary }]}
            onPress={handleSave}
            disabled={saving}
          >
            <Text style={styles.saveBtnText}>{saving ? 'Scheduling...' : 'Set Schedule'}</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: { ...FONTS.h3, fontWeight: '700' },
  backBtn: { padding: 4 },
  addBtn: { padding: 4 },
  content: { padding: 16, paddingBottom: 40 },
  processBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
    marginBottom: 16,
  },
  processText: { fontWeight: '700', fontSize: 13 },
  emptyContainer: { alignItems: 'center', marginTop: 80, gap: 10 },
  emptyTitle: { ...FONTS.h3, marginTop: 10 },
  emptySubtitle: { ...FONTS.bodySmall, textAlign: 'center' },
  card: { borderRadius: 16, padding: 16, marginBottom: 12, ...SHADOWS.small },
  cardHeader: { flexDirection: 'row', alignItems: 'center' },
  iconWrap: { width: 38, height: 38, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  itemCategory: { ...FONTS.body, fontWeight: '700' },
  itemDesc: { ...FONTS.caption, marginTop: 2 },
  itemAmount: { fontSize: 16, fontWeight: '700' },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, paddingTop: 10, borderTopWidth: 1 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, gap: 4 },
  statusText: { fontSize: 11, fontWeight: '600' },
  deleteBtn: { padding: 4 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' },
  modalContent: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, gap: 12 },
  modalTitle: { ...FONTS.h3, marginBottom: 8 },
  typeRow: { flexDirection: 'row', gap: 10 },
  typeBtn: { flex: 1, paddingVertical: 10, borderRadius: 8, alignItems: 'center', backgroundColor: '#EEE' },
  typeBtnText: { fontWeight: '700', fontSize: 13 },
  input: { height: 48, borderWidth: 1.5, borderRadius: 10, paddingHorizontal: 14, fontSize: 14 },
  label: { fontSize: 12, fontWeight: '600', marginTop: 4 },
  freqRow: { flexDirection: 'row', gap: 8 },
  freqBtn: { flex: 1, paddingVertical: 8, borderRadius: 8, alignItems: 'center', backgroundColor: '#EEE' },
  freqBtnText: { fontWeight: '600', fontSize: 12 },
  saveBtn: { height: 48, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginTop: 8 },
  saveBtnText: { color: '#FFF', fontWeight: '700', fontSize: 16 },
});

export default RecurringTransactionsScreen;
