import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  TextInput, Alert, RefreshControl, ActivityIndicator, Modal, ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../../context/ThemeContext';
import { transactionService } from '../../services/apiService';
import TransactionItem from '../../components/TransactionItem';
import { COLORS, FONTS, SIZES, SHADOWS, INCOME_CATEGORIES, EXPENSE_CATEGORIES } from '../../utils/theme';

const ALL_CATEGORIES = [
  ...INCOME_CATEGORIES.map((c) => ({ ...c, type: 'income' })),
  ...EXPENSE_CATEGORIES.map((c) => ({ ...c, type: 'expense' })),
];

const TransactionListScreen = ({ navigation }) => {
  const { colors, isDark } = useTheme();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterDatePreset, setFilterDatePreset] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [sortBy, setSortBy] = useState('newest');
  const [deleting, setDeleting] = useState(null);

  const applyDatePreset = (preset) => {
    setFilterDatePreset(preset);
    const now = new Date();
    const toYMD = (d) => d.toISOString().split('T')[0];
    if (preset === 'today') {
      const today = toYMD(now);
      setStartDate(today);
      setEndDate(today);
    } else if (preset === 'week') {
      const weekAgo = new Date(now);
      weekAgo.setDate(now.getDate() - 7);
      setStartDate(toYMD(weekAgo));
      setEndDate(toYMD(now));
    } else if (preset === 'month') {
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
      setStartDate(toYMD(firstDay));
      setEndDate(toYMD(now));
    } else {
      setStartDate('');
      setEndDate('');
    }
  };

  const fetchTransactions = async () => {
    try {
      const params = {};
      if (filterType) params.type = filterType;
      if (filterCategory) params.category = filterCategory;
      if (search.trim()) params.search = search.trim();
      if (startDate.trim()) params.startDate = startDate.trim();
      if (endDate.trim()) params.endDate = endDate.trim();
      if (sortBy) params.sortBy = sortBy;
      const data = await transactionService.getAll(params);
      setTransactions(data.transactions || []);
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to load transactions.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchTransactions();
    }, [filterType, filterCategory, search, startDate, endDate, sortBy])
  );

  const handleDelete = (id) => {
    Alert.alert(
      'Delete Transaction',
      'Are you sure you want to delete this transaction?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setDeleting(id);
            try {
              await transactionService.delete(id);
              setTransactions((prev) => prev.filter((t) => t._id !== id));
            } catch (err) {
              Alert.alert('Error', 'Failed to delete transaction.');
            } finally {
              setDeleting(null);
            }
          },
        },
      ]
    );
  };

  const handleEdit = (transaction) => {
    navigation.navigate('EditTransaction', { transaction });
  };

  const clearFilters = () => {
    setFilterType('');
    setFilterCategory('');
    setFilterDatePreset('');
    setStartDate('');
    setEndDate('');
    setSearch('');
    setShowFilterModal(false);
  };

  const totalIncome = transactions.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalExpense = transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const hasFilters = filterType || filterCategory || startDate || endDate;

  const renderItem = ({ item }) => (
    <TransactionItem
      transaction={item}
      showActions
      onEdit={() => handleEdit(item)}
      onDelete={() => handleDelete(item._id)}
      onPress={() => handleEdit(item)}
    />
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <LinearGradient colors={['#172554', '#1E3A8A', '#0F172A']} style={styles.header}>
        <Text style={styles.headerTitle}>Transaction History</Text>
        <TouchableOpacity
          style={[styles.filterBtn, hasFilters && styles.filterBtnActive]}
          onPress={() => setShowFilterModal(true)}
        >
          <MaterialIcons name="filter-list" size={22} color={COLORS.white} />
        </TouchableOpacity>
      </LinearGradient>

      {/* Search Bar */}
      <View style={[styles.searchContainer, { backgroundColor: colors.background }]}>
        <View style={[styles.searchBar, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }]}>
          <MaterialIcons name="search" size={20} color={colors.textLight} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search transactions..."
            placeholderTextColor={colors.textLight}
            value={search}
            onChangeText={setSearch}
            returnKeyType="search"
          />
          {search ? (
            <TouchableOpacity onPress={() => setSearch('')}>
              <MaterialIcons name="close" size={20} color={colors.textLight} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* Summary */}
      {transactions.length > 0 && (
        <View style={[styles.summaryRow, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }]}>
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Income</Text>
            <Text style={[styles.summaryAmount, { color: COLORS.income }]}>
              +₹{totalIncome.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
            </Text>
          </View>
          <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Expenses</Text>
            <Text style={[styles.summaryAmount, { color: COLORS.expense }]}>
              -₹{totalExpense.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
            </Text>
          </View>
          <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Count</Text>
            <Text style={[styles.summaryAmount, { color: colors.text }]}>{transactions.length}</Text>
          </View>
        </View>
      )}

      {/* Filter Tags */}
      {hasFilters && (
        <View style={styles.filterTags}>
          {filterType ? (
            <View style={[styles.filterTag, { backgroundColor: colors.surface }]}>
              <Text style={[styles.filterTagText, { color: isDark ? '#818CF8' : colors.primary }]}>{filterType}</Text>
              <TouchableOpacity onPress={() => setFilterType('')}>
                <MaterialIcons name="close" size={14} color={isDark ? '#818CF8' : colors.primary} />
              </TouchableOpacity>
            </View>
          ) : null}
          {filterCategory ? (
            <View style={[styles.filterTag, { backgroundColor: colors.surface }]}>
              <Text style={[styles.filterTagText, { color: isDark ? '#818CF8' : colors.primary }]}>{filterCategory}</Text>
              <TouchableOpacity onPress={() => setFilterCategory('')}>
                <MaterialIcons name="close" size={14} color={isDark ? '#818CF8' : colors.primary} />
              </TouchableOpacity>
            </View>
          ) : null}
          {(startDate || endDate) ? (
            <View style={[styles.filterTag, { backgroundColor: colors.surface }]}>
              <Text style={[styles.filterTagText, { color: isDark ? '#818CF8' : colors.primary }]}>{startDate || '...'} to {endDate || '...'}</Text>
              <TouchableOpacity onPress={() => applyDatePreset('')}>
                <MaterialIcons name="close" size={14} color={isDark ? '#818CF8' : colors.primary} />
              </TouchableOpacity>
            </View>
          ) : null}
        </View>
      )}

      {/* Sort Bar */}
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: SIZES.padding, paddingVertical: 6, gap: 8 }}>
        <MaterialIcons name="sort" size={18} color={colors.textSecondary} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
          {[
            { id: 'newest', label: 'Newest' },
            { id: 'oldest', label: 'Oldest' },
            { id: 'highest', label: 'Highest ₹' },
            { id: 'lowest', label: 'Lowest ₹' },
          ].map((item) => {
            const isSelected = sortBy === item.id;
            return (
              <TouchableOpacity
                key={item.id}
                onPress={() => setSortBy(item.id)}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  borderRadius: 14,
                  backgroundColor: isSelected ? (colors.primaryLight || colors.primary) : colors.card,
                  borderWidth: 1,
                  borderColor: isSelected ? (colors.primaryLight || colors.primary) : colors.border,
                }}
              >
                <Text style={{ fontSize: 11, fontWeight: '700', color: isSelected ? '#FFFFFF' : colors.textSecondary }}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Transaction List */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading transactions...</Text>
        </View>
      ) : (
        <FlatList
          data={transactions}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => { setRefreshing(true); fetchTransactions(); }}
              colors={[COLORS.primary]}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <MaterialIcons name="receipt-long" size={64} color={COLORS.grey300} />
              <Text style={styles.emptyTitle}>No transactions found</Text>
              <Text style={styles.emptySubtitle}>
                {hasFilters || search ? 'Try adjusting your filters' : 'Add your first transaction!'}
              </Text>
              {(hasFilters || search) && (
                <TouchableOpacity style={styles.clearBtn} onPress={clearFilters}>
                  <Text style={styles.clearBtnText}>Clear Filters</Text>
                </TouchableOpacity>
              )}
            </View>
          }
        />
      )}

      {/* Add FAB */}
      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('AddTransaction')}>
        <LinearGradient colors={[COLORS.primary, COLORS.primaryLight]} style={styles.fabGradient}>
          <MaterialIcons name="add" size={30} color={COLORS.white} />
        </LinearGradient>
      </TouchableOpacity>

      {/* Filter Modal */}
      <Modal visible={showFilterModal} transparent animationType="slide">
        <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={() => setShowFilterModal(false)} />
        <View style={[styles.filterModal, { backgroundColor: colors.card, borderTopColor: colors.border, borderWidth: 1 }]}>
          <View style={[styles.modalHandle, { backgroundColor: colors.border }]} />
          <View style={styles.filterModalHeader}>
            <Text style={[styles.filterModalTitle, { color: colors.text }]}>Filter Transactions</Text>
            <TouchableOpacity onPress={clearFilters}>
              <Text style={styles.clearText}>Clear All</Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Type Filter */}
            <Text style={[styles.filterSection, { color: colors.textSecondary }]}>Type</Text>
            <View style={styles.filterOptions}>
              {['', 'income', 'expense'].map((t) => (
                <TouchableOpacity
                  key={t || 'all'}
                  style={[
                    styles.filterOption,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                    filterType === t && { backgroundColor: (colors.primaryLight || colors.primary) + '22', borderColor: colors.primaryLight || colors.primary },
                  ]}
                  onPress={() => setFilterType(t)}
                >
                  <Text style={[
                    styles.filterOptionText,
                    { color: colors.textSecondary },
                    filterType === t && { color: colors.primaryLight || colors.primary, fontWeight: '700' },
                  ]}>
                    {t === '' ? 'All' : t.charAt(0).toUpperCase() + t.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Date Filter */}
            <Text style={[styles.filterSection, { color: colors.textSecondary, marginTop: 16 }]}>Date Range</Text>
            <View style={styles.filterOptions}>
              {[
                { key: '', label: 'All Time' },
                { key: 'today', label: 'Today' },
                { key: 'week', label: 'Last 7 Days' },
                { key: 'month', label: 'This Month' },
              ].map((preset) => (
                <TouchableOpacity
                  key={preset.key || 'all-dates'}
                  style={[
                    styles.filterOption,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                    filterDatePreset === preset.key && { backgroundColor: (colors.primaryLight || colors.primary) + '22', borderColor: colors.primaryLight || colors.primary },
                  ]}
                  onPress={() => applyDatePreset(preset.key)}
                >
                  <Text style={[
                    styles.filterOptionText,
                    { color: colors.textSecondary },
                    filterDatePreset === preset.key && { color: colors.primaryLight || colors.primary, fontWeight: '700' },
                  ]}>
                    {preset.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.dateInputsRow}>
              <TextInput
                style={[styles.dateInput, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
                placeholder="Start (YYYY-MM-DD)"
                placeholderTextColor={colors.textMuted || '#888'}
                value={startDate}
                onChangeText={(t) => { setFilterDatePreset('custom'); setStartDate(t); }}
              />
              <TextInput
                style={[styles.dateInput, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
                placeholder="End (YYYY-MM-DD)"
                placeholderTextColor={colors.textMuted || '#888'}
                value={endDate}
                onChangeText={(t) => { setFilterDatePreset('custom'); setEndDate(t); }}
              />
            </View>

            {/* Category Filter */}
            <Text style={[styles.filterSection, { color: colors.textSecondary, marginTop: 16 }]}>Category</Text>
            <View style={styles.filterOptions}>
              <TouchableOpacity
                style={[
                  styles.filterOption,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                  filterCategory === '' && { backgroundColor: (colors.primaryLight || colors.primary) + '22', borderColor: colors.primaryLight || colors.primary },
                ]}
                onPress={() => setFilterCategory('')}
              >
                <Text style={[
                  styles.filterOptionText,
                  { color: colors.textSecondary },
                  filterCategory === '' && { color: colors.primaryLight || colors.primary, fontWeight: '700' },
                ]}>All</Text>
              </TouchableOpacity>
              {ALL_CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat.label}
                  style={[
                    styles.filterOption,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                    filterCategory === cat.label && { backgroundColor: (colors.primaryLight || colors.primary) + '22', borderColor: colors.primaryLight || colors.primary },
                  ]}
                  onPress={() => setFilterCategory(cat.label)}
                >
                  <Text style={[
                    styles.filterOptionText,
                    { color: colors.textSecondary },
                    filterCategory === cat.label && { color: colors.primaryLight || colors.primary, fontWeight: '700' },
                  ]}>
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          <TouchableOpacity
            style={styles.applyBtn}
            onPress={() => setShowFilterModal(false)}
          >
            <LinearGradient colors={[COLORS.primary, COLORS.primaryLight]} style={styles.applyBtnGradient}>
              <Text style={styles.applyBtnText}>Apply Filters</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 54,
    paddingBottom: 16,
    paddingHorizontal: SIZES.paddingLarge,
  },
  headerTitle: { ...FONTS.h3, color: COLORS.white },
  filterBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterBtnActive: { backgroundColor: COLORS.accent },
  searchContainer: { paddingHorizontal: SIZES.padding, paddingVertical: 10 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: SIZES.borderRadius,
    paddingHorizontal: 14,
    height: 46,
    gap: 10,
    ...SHADOWS.small,
  },
  searchInput: { flex: 1, ...FONTS.body, color: COLORS.text },
  summaryRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    marginHorizontal: SIZES.padding,
    borderRadius: SIZES.borderRadius,
    padding: 12,
    marginBottom: 10,
    ...SHADOWS.small,
  },
  summaryItem: { flex: 1, alignItems: 'center' },
  summaryLabel: { ...FONTS.caption },
  summaryAmount: { ...FONTS.body, fontWeight: '700', marginTop: 2 },
  summaryDivider: { width: 1, backgroundColor: COLORS.border },
  filterTags: { flexDirection: 'row', paddingHorizontal: SIZES.padding, gap: 8, marginBottom: 6 },
  filterTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary + '18',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
    gap: 4,
  },
  filterTagText: { color: COLORS.primary, fontSize: 12, fontWeight: '600', textTransform: 'capitalize' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { ...FONTS.body, color: COLORS.textSecondary, marginTop: 10 },
  list: { paddingHorizontal: SIZES.padding, paddingTop: 4, paddingBottom: 90 },
  emptyContainer: { alignItems: 'center', paddingTop: 60 },
  emptyTitle: { ...FONTS.h4, color: COLORS.textSecondary, marginTop: 16 },
  emptySubtitle: { ...FONTS.bodySmall, marginTop: 6, textAlign: 'center' },
  clearBtn: { marginTop: 16, backgroundColor: COLORS.primary, paddingHorizontal: 24, paddingVertical: 10, borderRadius: 10 },
  clearBtnText: { color: COLORS.white, fontWeight: '600' },
  fab: { position: 'absolute', bottom: 20, right: 20, borderRadius: 28, ...SHADOWS.large, overflow: 'hidden' },
  fabGradient: { width: 56, height: 56, justifyContent: 'center', alignItems: 'center' },
  overlay: { flex: 1, backgroundColor: COLORS.overlay },
  filterModal: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: SIZES.paddingLarge,
    maxHeight: '75%',
  },
  modalHandle: { width: 40, height: 4, backgroundColor: COLORS.grey300, borderRadius: 2, alignSelf: 'center', marginBottom: 16 },
  filterModalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  filterModalTitle: { ...FONTS.h3 },
  clearText: { color: COLORS.expense, fontWeight: '600' },
  filterSection: { ...FONTS.label, marginBottom: 10 },
  filterOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  filterOption: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  filterOptionActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primary + '12' },
  filterOptionText: { fontSize: 13, fontWeight: '500', color: COLORS.textSecondary },
  filterOptionTextActive: { color: COLORS.primary, fontWeight: '700' },
  dateInputsRow: { flexDirection: 'row', gap: 10, marginTop: 10 },
  dateInput: {
    flex: 1,
    height: 42,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 10,
    fontSize: 13,
    color: COLORS.text,
    backgroundColor: COLORS.background,
  },
  applyBtn: { marginTop: 20, borderRadius: SIZES.borderRadius, overflow: 'hidden' },
  applyBtnGradient: { height: 48, justifyContent: 'center', alignItems: 'center' },
  applyBtnText: { ...FONTS.button },
});

export default TransactionListScreen;
