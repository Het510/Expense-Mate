import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  RefreshControl, ActivityIndicator, Dimensions, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BarChart } from 'react-native-chart-kit';
import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { dashboardService } from '../../services/apiService';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { COLORS, FONTS, SIZES, SHADOWS, CURRENCY, MONTHS } from '../../utils/theme';
import TransactionItem from '../../components/TransactionItem';

const { width } = Dimensions.get('window');

const StatCard = ({ title, amount, icon, color, background, colors }) => (
  <View style={[styles.statCard, { backgroundColor: background || (colors ? colors.card : COLORS.white), borderColor: colors?.border, borderWidth: 1 }]}>
    <View style={[styles.statIcon, { backgroundColor: color + '22' }]}>
      <MaterialIcons name={icon} size={22} color={color} />
    </View>
    <Text style={[styles.statAmount, { color: colors ? colors.text : COLORS.text }]}>
      {CURRENCY}{Math.abs(amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
    </Text>
    <Text style={[styles.statTitle, { color: colors ? colors.textSecondary : COLORS.textSecondary }]}>{title}</Text>
  </View>
);

const DashboardScreen = ({ navigation }) => {
  const { user } = useAuth();
  const { colors, isDark } = useTheme();
  const [summary, setSummary] = useState(null);
  const [monthlyExpenseData, setMonthlyExpenseData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showBalance, setShowBalance] = useState(true);
  const [error, setError] = useState(null);

  const now = new Date();
  const currentMonthName = MONTHS[now.getMonth()];

  const fetchSummary = async () => {
    try {
      setError(null);
      const [summaryRes, analyticsRes] = await Promise.all([
        dashboardService.getSummary(),
        dashboardService.getAnalytics(now.getFullYear()),
      ]);
      setSummary(summaryRes.summary);
      setMonthlyExpenseData(analyticsRes.analytics?.monthlyExpense || []);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchSummary();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchSummary();
  };

  const formatAmount = (amount) =>
    `${CURRENCY}${Math.abs(amount || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

  const balance = summary?.totalBalance || 0;
  const isPositive = balance >= 0;

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading dashboard...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <LinearGradient
        colors={['#172554', '#1E3A8A', '#0F172A']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.greeting}>Good {getGreeting()},</Text>
            <Text style={styles.userName}>{user?.name || 'User'} 👋</Text>
          </View>
          <TouchableOpacity
            style={styles.notifBtn}
            onPress={() => {
              if (summary?.budget?.isExceeded) {
                Alert.alert(
                  'Budget Alert ⚠️',
                  `You have exceeded your ${currentMonthName} budget by ${formatAmount(Math.abs(summary.budget.remaining))}.`
                );
              } else if (summary?.budget) {
                Alert.alert(
                  'Budget Status 💰',
                  `You have ${formatAmount(summary.budget.remaining)} remaining for ${currentMonthName}.`
                );
              } else {
                Alert.alert(
                  'ExpenseMate Tip 💡',
                  'Set a monthly budget in the Budget tab to track your spending limits!'
                );
              }
            }}
          >
            <MaterialIcons name="notifications-none" size={26} color={COLORS.white} />
          </TouchableOpacity>
        </View>

        {/* Balance Card */}
        <View style={styles.balanceCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
            <Text style={styles.balanceLabel}>Total Balance</Text>
            <TouchableOpacity onPress={() => setShowBalance(!showBalance)} style={{ marginLeft: 8, padding: 2 }}>
              <MaterialIcons name={showBalance ? "visibility" : "visibility-off"} size={18} color="rgba(255,255,255,0.85)" />
            </TouchableOpacity>
          </View>
          <Text style={[styles.balanceAmount, { color: isPositive ? COLORS.incomeLight : COLORS.expenseLight }]}>
            {showBalance ? `${isPositive ? '+' : '-'}${formatAmount(balance)}` : '₹ ••••••••'}
          </Text>
          <Text style={styles.balanceSubtitle}>All time • {currentMonthName} {now.getFullYear()}</Text>
        </View>
      </LinearGradient>

      {/* Stats Row */}
      <View style={styles.statsRow}>
        <StatCard
          title="Income"
          amount={summary?.totalIncome || 0}
          icon="arrow-downward"
          color={COLORS.income}
          colors={colors}
        />
        <StatCard
          title="Expenses"
          amount={summary?.totalExpense || 0}
          icon="arrow-upward"
          color={COLORS.expense}
          colors={colors}
        />
      </View>

      {/* Monthly Summary */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>📅 {currentMonthName} Summary</Text>
        <View style={[styles.monthlyCard, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }]}>
          <View style={styles.monthlyRow}>
            <View style={styles.monthlyItem}>
              <View style={[styles.monthlyDot, { backgroundColor: COLORS.income }]} />
              <View>
                <Text style={[styles.monthlyLabel, { color: colors.textSecondary }]}>Income</Text>
                <Text style={[styles.monthlyAmount, { color: COLORS.income }]}>
                  {formatAmount(summary?.monthly?.income || 0)}
                </Text>
              </View>
            </View>
            <View style={styles.monthlyItem}>
              <View style={[styles.monthlyDot, { backgroundColor: COLORS.expense }]} />
              <View>
                <Text style={[styles.monthlyLabel, { color: colors.textSecondary }]}>Expenses</Text>
                <Text style={[styles.monthlyAmount, { color: COLORS.expense }]}>
                  {formatAmount(summary?.monthly?.expense || 0)}
                </Text>
              </View>
            </View>
          </View>
          <View style={[styles.savingsRow, { borderTopColor: colors.border }]}>
            <Text style={[styles.savingsLabel, { color: colors.textSecondary }]}>Monthly Savings</Text>
            <Text style={[styles.savingsAmount, {
              color: (summary?.monthly?.savings || 0) >= 0 ? COLORS.income : COLORS.expense,
            }]}>
              {(summary?.monthly?.savings || 0) >= 0 ? '+' : ''}{formatAmount(summary?.monthly?.savings || 0)}
            </Text>
          </View>
        </View>
      </View>

      {/* Budget Widget */}
      {summary?.budget && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>💰 Budget Status</Text>
          <View style={[styles.budgetCard, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }, summary.budget.isExceeded && styles.budgetCardWarning]}>
            <View style={styles.budgetHeader}>
              <Text style={[styles.budgetMonth, { color: colors.text }]}>{currentMonthName} Budget</Text>
              {summary.budget.isExceeded && (
                <View style={styles.warningBadge}>
                  <MaterialIcons name="warning" size={14} color={COLORS.white} />
                  <Text style={styles.warningText}>Exceeded!</Text>
                </View>
              )}
            </View>
            <View style={styles.budgetAmounts}>
              <Text style={styles.budgetSpent}>{formatAmount(summary.budget.spent)} spent</Text>
              <Text style={styles.budgetTotal}>of {formatAmount(summary.budget.totalBudget)}</Text>
            </View>
            <View style={styles.progressBarBg}>
              <View
                style={[
                  styles.progressBarFill,
                  {
                    width: `${Math.min(summary.budget.percentage, 100)}%`,
                    backgroundColor: summary.budget.isExceeded ? COLORS.expense : COLORS.primary,
                  },
                ]}
              />
            </View>
            <Text style={[styles.budgetRemaining, {
              color: summary.budget.isExceeded ? COLORS.expense : COLORS.income,
            }]}>
              {summary.budget.isExceeded
                ? `Over by ${formatAmount(Math.abs(summary.budget.remaining))}`
                : `${formatAmount(summary.budget.remaining)} remaining`}
            </Text>
          </View>
        </View>
      )}

      {/* Monthly Expense Chart */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>📊 Monthly Expense Chart</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Analytics')}>
            <Text style={[styles.seeAll, { color: colors.primaryLight || colors.primary }]}>Details</Text>
          </TouchableOpacity>
        </View>
        <View style={[styles.chartCard, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }]}>
          {monthlyExpenseData.some((v) => v > 0) ? (
            <BarChart
              data={{
                labels: ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'],
                datasets: [{ data: monthlyExpenseData.map((v) => Math.round(v)) }],
              }}
              width={width - 64}
              height={180}
              fromZero
              flatColor
              showValuesOnTopOfBars={false}
              chartConfig={{
                backgroundGradientFrom: colors.card,
                backgroundGradientTo: colors.card,
                color: (opacity = 1) => isDark ? `rgba(129, 140, 248, ${opacity})` : `rgba(26, 35, 126, ${opacity})`,
                labelColor: () => colors.textSecondary,
                decimalPlaces: 0,
                propsForLabels: { fontSize: 10 },
              }}
              style={{ borderRadius: 12 }}
            />
          ) : (
            <View style={styles.emptyChart}>
              <MaterialIcons name="bar-chart" size={36} color={colors.textLight} />
              <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>Add expenses to see your monthly chart</Text>
            </View>
          )}
        </View>
      </View>

      {/* Recent Transactions */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>🕐 Recent Transactions</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Transactions')}>
            <Text style={[styles.seeAll, { color: colors.primaryLight || colors.primary }]}>See All</Text>
          </TouchableOpacity>
        </View>

        {error ? (
          <View style={styles.errorCard}>
            <MaterialIcons name="wifi-off" size={32} color={COLORS.error} />
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={styles.retryBtn} onPress={fetchSummary}>
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : summary?.recentTransactions?.length > 0 ? (
          summary.recentTransactions.map((tx) => (
            <TransactionItem
              key={tx._id}
              transaction={tx}
              onPress={() => navigation.navigate('Transactions')}
            />
          ))
        ) : (
          <View style={styles.emptyCard}>
            <MaterialIcons name="receipt" size={48} color={COLORS.grey300} />
            <Text style={styles.emptyText}>No transactions yet</Text>
            <Text style={styles.emptySubtext}>Add your first transaction below</Text>
          </View>
        )}
      </View>

      <View style={{ height: 100 }} />

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddTransaction')}
        activeOpacity={0.85}
      >
        <LinearGradient
          colors={[COLORS.primary, COLORS.primaryLight]}
          style={styles.fabGradient}
        >
          <MaterialIcons name="add" size={30} color={COLORS.white} />
        </LinearGradient>
      </TouchableOpacity>
    </ScrollView>
  );
};

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Morning';
  if (hour < 17) return 'Afternoon';
  return 'Evening';
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background },
  loadingText: { ...FONTS.body, color: COLORS.textSecondary, marginTop: 12 },
  header: {
    paddingTop: 54,
    paddingBottom: 30,
    paddingHorizontal: SIZES.paddingLarge,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  greeting: { fontSize: 14, color: 'rgba(255,255,255,0.75)', fontWeight: '400' },
  userName: { fontSize: 22, fontWeight: '700', color: COLORS.white },
  notifBtn: {
    width: 40, height: 40,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  balanceCard: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  balanceLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 13, fontWeight: '500' },
  balanceAmount: { fontSize: 38, fontWeight: '800', marginVertical: 6, color: COLORS.white },
  balanceSubtitle: { color: 'rgba(255,255,255,0.65)', fontSize: 12 },
  statsRow: { flexDirection: 'row', marginHorizontal: SIZES.padding, marginTop: -20, gap: 12 },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
    alignItems: 'flex-start',
    ...SHADOWS.medium,
  },
  statIcon: { width: 40, height: 40, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  statAmount: { ...FONTS.h4, fontSize: 17 },
  statTitle: { ...FONTS.label, marginTop: 2 },
  section: { paddingHorizontal: SIZES.padding, marginTop: 20 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { ...FONTS.h4, fontSize: 16 },
  seeAll: { color: COLORS.primary, fontWeight: '600', fontSize: 13 },
  monthlyCard: { backgroundColor: COLORS.white, borderRadius: 16, padding: 16, ...SHADOWS.small },
  monthlyRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 },
  monthlyItem: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  monthlyDot: { width: 10, height: 10, borderRadius: 5 },
  monthlyLabel: { ...FONTS.label },
  monthlyAmount: { ...FONTS.h4, fontSize: 16 },
  savingsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTopWidth: 1, borderTopColor: COLORS.border },
  savingsLabel: { ...FONTS.bodySmall },
  savingsAmount: { ...FONTS.h4, fontSize: 16 },
  budgetCard: { backgroundColor: COLORS.white, borderRadius: 16, padding: 16, ...SHADOWS.small },
  budgetCardWarning: { borderWidth: 1.5, borderColor: COLORS.expense + '55' },
  budgetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  budgetMonth: { ...FONTS.h4, fontSize: 15 },
  warningBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.expense, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3, gap: 4 },
  warningText: { color: COLORS.white, fontSize: 11, fontWeight: '600' },
  budgetAmounts: { flexDirection: 'row', alignItems: 'baseline', gap: 6, marginBottom: 10 },
  budgetSpent: { ...FONTS.h3, fontSize: 20 },
  budgetTotal: { ...FONTS.bodySmall },
  progressBarBg: { height: 8, backgroundColor: COLORS.grey200, borderRadius: 4, overflow: 'hidden' },
  progressBarFill: { height: '100%', borderRadius: 4 },
  budgetRemaining: { ...FONTS.bodySmall, marginTop: 6, fontWeight: '600' },
  errorCard: { backgroundColor: COLORS.white, borderRadius: 16, padding: 24, alignItems: 'center', ...SHADOWS.small },
  errorText: { color: COLORS.error, marginTop: 10, textAlign: 'center', ...FONTS.body },
  retryBtn: { marginTop: 12, backgroundColor: COLORS.primary, paddingHorizontal: 24, paddingVertical: 8, borderRadius: 10 },
  retryText: { color: COLORS.white, fontWeight: '600' },
  emptyCard: { backgroundColor: COLORS.white, borderRadius: 16, padding: 32, alignItems: 'center', ...SHADOWS.small },
  emptyText: { ...FONTS.h4, color: COLORS.textSecondary, marginTop: 12 },
  emptySubtext: { ...FONTS.bodySmall, marginTop: 4 },
  chartCard: { backgroundColor: COLORS.white, borderRadius: 16, padding: 14, ...SHADOWS.small, alignItems: 'center' },
  emptyChart: { height: 140, justifyContent: 'center', alignItems: 'center', gap: 8 },
  fab: {
    position: 'absolute',
    bottom: 90,
    right: 20,
    borderRadius: 28,
    ...SHADOWS.large,
    overflow: 'hidden',
  },
  fabGradient: { width: 56, height: 56, justifyContent: 'center', alignItems: 'center' },
});

export default DashboardScreen;
