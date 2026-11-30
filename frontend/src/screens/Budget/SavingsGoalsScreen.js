import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Alert, RefreshControl, ActivityIndicator, Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { goalService } from '../../services/apiService';
import { useTheme } from '../../context/ThemeContext';
import { FONTS, SIZES, SHADOWS, CURRENCY } from '../../utils/theme';

const SavingsGoalsScreen = ({ navigation }) => {
  const { colors } = useTheme();
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [contributeModalVisible, setContributeModalVisible] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState(null);
  const [contributionAmount, setContributionAmount] = useState('');

  // Form State
  const [title, setTitle] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchGoals = async () => {
    try {
      const data = await goalService.getAll();
      setGoals(data.goals || []);
    } catch (err) {
      console.log('Error fetching goals:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchGoals();
    }, [])
  );

  const handleSaveGoal = async () => {
    if (!title.trim()) return Alert.alert('Error', 'Please enter a goal title');
    if (!targetAmount || isNaN(targetAmount) || parseFloat(targetAmount) <= 0)
      return Alert.alert('Error', 'Please enter a valid target amount');
    if (!targetDate) return Alert.alert('Error', 'Please enter a target date (YYYY-MM-DD)');

    setSaving(true);
    try {
      if (selectedGoal && !contributeModalVisible) {
        await goalService.update(selectedGoal._id, {
          title,
          targetAmount: parseFloat(targetAmount),
          currentAmount: parseFloat(currentAmount || 0),
          targetDate,
          description,
        });
        Alert.alert('Success', 'Goal updated successfully!');
      } else {
        await goalService.create({
          title,
          targetAmount: parseFloat(targetAmount),
          currentAmount: parseFloat(currentAmount || 0),
          targetDate,
          description,
        });
        Alert.alert('Success', 'Savings goal created!');
      }
      setModalVisible(false);
      resetForm();
      fetchGoals();
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to save goal');
    } finally {
      setSaving(false);
    }
  };

  const handleContribute = async () => {
    if (!contributionAmount || isNaN(contributionAmount) || parseFloat(contributionAmount) <= 0) {
      return Alert.alert('Error', 'Enter a valid amount to contribute');
    }
    setSaving(true);
    try {
      await goalService.contribute(selectedGoal._id, parseFloat(contributionAmount));
      Alert.alert('Success 🎉', `Added ${CURRENCY}${contributionAmount} to ${selectedGoal.title}!`);
      setContributeModalVisible(false);
      setContributionAmount('');
      fetchGoals();
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to contribute');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteGoal = (goal) => {
    Alert.alert('Delete Goal', `Are you sure you want to delete "${goal.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await goalService.delete(goal._id);
            setGoals((prev) => prev.filter((g) => g._id !== goal._id));
          } catch (err) {
            Alert.alert('Error', 'Failed to delete goal');
          }
        },
      },
    ]);
  };

  const resetForm = () => {
    setSelectedGoal(null);
    setTitle('');
    setTargetAmount('');
    setCurrentAmount('');
    setDateDefault();
    setDescription('');
  };

  const setDateDefault = () => {
    const nextYear = new Date();
    nextYear.setMonth(nextYear.getMonth() + 6);
    setTargetDate(nextYear.toISOString().split('T')[0]);
  };

  const openEdit = (goal) => {
    setSelectedGoal(goal);
    setTitle(goal.title);
    setTargetAmount(String(goal.targetAmount));
    setCurrentAmount(String(goal.currentAmount));
    setTargetDate(new Date(goal.targetDate).toISOString().split('T')[0]);
    setDescription(goal.description || '');
    setModalVisible(true);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient colors={[colors.primary, colors.primaryLight]} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={24} color={colors.white} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.white }]}>Savings Goals</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => {
            resetForm();
            setDateDefault();
            setModalVisible(true);
          }}
        >
          <MaterialIcons name="add" size={24} color={colors.white} />
        </TouchableOpacity>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchGoals(); }} colors={[colors.primary]} />
        }
      >
        {loading ? (
          <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 40 }} />
        ) : goals.length === 0 ? (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="savings" size={64} color={colors.grey300} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>No Goals Yet</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
              Create a savings target to track your milestones!
            </Text>
          </View>
        ) : (
          goals.map((g) => (
            <View key={g._id} style={[styles.goalCard, { backgroundColor: colors.card }]}>
              <View style={styles.goalHeader}>
                <View>
                  <Text style={[styles.goalTitle, { color: colors.text }]}>{g.title}</Text>
                  <Text style={[styles.goalDate, { color: colors.textSecondary }]}>
                    Target: {new Date(g.targetDate).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
                  </Text>
                </View>
                <View style={styles.cardActions}>
                  <TouchableOpacity onPress={() => openEdit(g)} style={styles.iconBtn}>
                    <MaterialIcons name="edit" size={18} color={colors.primary} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDeleteGoal(g)} style={styles.iconBtn}>
                    <MaterialIcons name="delete" size={18} color={colors.error} />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.amountRow}>
                <Text style={[styles.savedAmount, { color: colors.income }]}>
                  {CURRENCY}{g.currentAmount.toLocaleString('en-IN')}
                </Text>
                <Text style={[styles.targetAmount, { color: colors.textSecondary }]}>
                  of {CURRENCY}{g.targetAmount.toLocaleString('en-IN')}
                </Text>
              </View>

              <View style={styles.progressBarBg}>
                <View
                  style={[
                    styles.progressBarFill,
                    {
                      width: `${Math.min(g.percentage, 100)}%`,
                      backgroundColor: g.isCompleted ? colors.income : colors.primary,
                    },
                  ]}
                />
              </View>

              <View style={styles.progressFooter}>
                <Text style={[styles.pctText, { color: colors.textSecondary }]}>
                  {Math.round(g.percentage)}% completed
                </Text>
                <TouchableOpacity
                  style={[styles.contributeBtn, { backgroundColor: colors.primary }]}
                  onPress={() => {
                    setSelectedGoal(g);
                    setContributeModalVisible(true);
                  }}
                >
                  <MaterialIcons name="add" size={16} color={colors.white} />
                  <Text style={[styles.contributeBtnText, { color: colors.white }]}>Add Funds</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* Create / Edit Goal Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setModalVisible(false)} />
        <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
          <Text style={[styles.modalTitle, { color: colors.text }]}>{selectedGoal ? 'Edit Goal' : 'New Savings Goal'}</Text>
          <TextInput
            style={[styles.input, { color: colors.text, borderColor: colors.border }]}
            placeholder="Goal Title (e.g., MacBook Air, Trip to Goa)"
            placeholderTextColor={colors.textMuted}
            value={title}
            onChangeText={setTitle}
          />
          <TextInput
            style={[styles.input, { color: colors.text, borderColor: colors.border }]}
            placeholder="Target Amount (₹)"
            placeholderTextColor={colors.textMuted}
            keyboardType="numeric"
            value={targetAmount}
            onChangeText={setTargetAmount}
          />
          <TextInput
            style={[styles.input, { color: colors.text, borderColor: colors.border }]}
            placeholder="Initial Savings Amount (Optional)"
            placeholderTextColor={colors.textMuted}
            keyboardType="numeric"
            value={currentAmount}
            onChangeText={setCurrentAmount}
          />
          <TextInput
            style={[styles.input, { color: colors.text, borderColor: colors.border }]}
            placeholder="Target Date (YYYY-MM-DD)"
            placeholderTextColor={colors.textMuted}
            value={targetDate}
            onChangeText={setTargetDate}
          />
          <TouchableOpacity
            style={[styles.saveBtn, { backgroundColor: colors.primary }]}
            onPress={handleSaveGoal}
            disabled={saving}
          >
            <Text style={styles.saveBtnText}>{saving ? 'Saving...' : 'Save Goal'}</Text>
          </TouchableOpacity>
        </View>
      </Modal>

      {/* Add Contribution Modal */}
      <Modal visible={contributeModalVisible} transparent animationType="slide">
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setContributeModalVisible(false)} />
        <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
          <Text style={[styles.modalTitle, { color: colors.text }]}>Add Funds to {selectedGoal?.title}</Text>
          <TextInput
            style={[styles.input, { color: colors.text, borderColor: colors.border }]}
            placeholder="Amount to deposit (₹)"
            placeholderTextColor={colors.textMuted}
            keyboardType="numeric"
            value={contributionAmount}
            onChangeText={setContributionAmount}
            autoFocus
          />
          <TouchableOpacity
            style={[styles.saveBtn, { backgroundColor: colors.income }]}
            onPress={handleContribute}
            disabled={saving}
          >
            <Text style={styles.saveBtnText}>{saving ? 'Adding...' : 'Confirm Deposit'}</Text>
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
  emptyContainer: { alignItems: 'center', marginTop: 80, gap: 10 },
  emptyTitle: { ...FONTS.h3, marginTop: 10 },
  emptySubtitle: { ...FONTS.bodySmall, textAlign: 'center' },
  goalCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    ...SHADOWS.small,
  },
  goalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  goalTitle: { ...FONTS.h4, fontWeight: '700' },
  goalDate: { ...FONTS.caption, marginTop: 2 },
  cardActions: { flexDirection: 'row', gap: 10 },
  iconBtn: { padding: 4 },
  amountRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6, marginVertical: 12 },
  savedAmount: { fontSize: 22, fontWeight: '800' },
  targetAmount: { ...FONTS.bodySmall },
  progressBarBg: { height: 8, backgroundColor: '#E0E0E0', borderRadius: 4, overflow: 'hidden' },
  progressBarFill: { height: '100%', borderRadius: 4 },
  progressFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 },
  pctText: { fontSize: 12, fontWeight: '600' },
  contributeBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, gap: 4 },
  contributeBtnText: { fontSize: 12, fontWeight: '700' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    gap: 12,
  },
  modalTitle: { ...FONTS.h3, marginBottom: 8 },
  input: {
    height: 48,
    borderWidth: 1.5,
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 14,
  },
  saveBtn: {
    height: 48,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  saveBtnText: { color: '#FFF', fontWeight: '700', fontSize: 16 },
});

export default SavingsGoalsScreen;
