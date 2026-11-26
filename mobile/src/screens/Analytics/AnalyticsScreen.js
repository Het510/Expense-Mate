import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Dimensions,
  RefreshControl, ActivityIndicator, TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BarChart, PieChart } from 'react-native-chart-kit';
import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { dashboardService } from '../../services/apiService';
import { COLORS, FONTS, SIZES, SHADOWS, CURRENCY, MONTHS, EXPENSE_CATEGORIES } from '../../utils/theme';

const { width } = Dimensions.get('window');
const CHART_WIDTH = width - 40;

const AnalyticsScreen = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [year, setYear] = useState(new Date().getFullYear());

  const fetchAnalytics = async () => {
    try {
      const data = await dashboardService.getAnalytics(year);
      setAnalytics(data.analytics);
    } catch (err) {
      console.log('Analytics error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchAnalytics();
    }, [year])
  );

  const formatAmount = (n) =>
    `${CURRENCY}${(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

  const chartConfig = {
    backgroundGradientFrom: COLORS.white,
    backgroundGradientTo: COLORS.white,
    color: (opacity = 1) => `rgba(26, 35, 126, ${opacity})`,
    labelColor: () => COLORS.textSecondary,
    strokeWidth: 2,
    propsForLabels: { fontSize: 10 },
    decimalPlaces: 0,
  };

  const monthLabels = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];

  const barData = analytics ? {
    labels: monthLabels,
    datasets: [
      {
        data: analytics.monthlyExpense.map((v) => Math.round(v)),
        color: (opacity = 1) => `rgba(198, 40, 40, ${opacity})`,
      },
    ],
  } : null;

  const incomeBarData = analytics ? {
    labels: monthLabels,
    datasets: [
      {
        data: analytics.monthlyIncome.map((v) => Math.round(v)),
        color: (opacity = 1) => `rgba(46, 125, 50, ${opacity})`,
      },
    ],
  } : null;

  const pieColors = [
    '#1565C0', '#6A1B9A', '#00695C', '#E65100', '#C62828',
    '#37474F', '#AD1457', '#1B5E20', '#004D40', '#B71C1C',
  ];

  const pieData = analytics?.categoryExpense?.slice(0, 8).map((item, i) => ({
    name: item.category.length > 10 ? item.category.substring(0, 10) + '..' : item.category,
    amount: Math.round(item.amount),
    color: pieColors[i % pieColors.length],
    legendFontColor: COLORS.textSecondary,
    legendFontSize: 11,
  })) || [];

  const SummaryCard = ({ label, value, color, icon }) => (
    <View style={styles.summaryCard}>
      <View style={[styles.summaryIcon, { backgroundColor: color + '20' }]}>
        <MaterialIcons name={icon} size={24} color={color} />
      </View>
      <Text style={[styles.summaryValue, { color }]}>{formatAmount(value)}</Text>
      <Text style={styles.summaryLabel}>{label}</Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading analytics...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchAnalytics(); }} colors={[COLORS.primary]} />}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <LinearGradient colors={[COLORS.primary, COLORS.primaryLight]} style={styles.header}>
        <Text style={styles.headerTitle}>Analytics</Text>
        <View style={styles.yearSelector}>
          <TouchableOpacity onPress={() => setYear((y) => y - 1)}>
            <MaterialIcons name="chevron-left" size={24} color={COLORS.white} />
          </TouchableOpacity>
          <Text style={styles.yearText}>{year}</Text>
          <TouchableOpacity onPress={() => setYear((y) => Math.min(y + 1, new Date().getFullYear()))}>
            <MaterialIcons name="chevron-right" size={24} color={COLORS.white} />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <View style={styles.content}>
        {/* Summary Cards */}
        <View style={styles.summaryRow}>
          <SummaryCard label="Income" value={analytics?.totalIncome} color={COLORS.income} icon="trending-up" />
          <SummaryCard label="Expenses" value={analytics?.totalExpense} color={COLORS.expense} icon="trending-down" />
          <SummaryCard label="Savings" value={analytics?.totalSavings} color={COLORS.primary} icon="savings" />
        </View>

        {/* Monthly Expense Bar Chart */}
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Monthly Expenses</Text>
          {barData && analytics.monthlyExpense.some((v) => v > 0) ? (
            <BarChart
              data={barData}
              width={CHART_WIDTH - 32}
              height={200}
              chartConfig={{ ...chartConfig, color: (o = 1) => `rgba(198, 40, 40, ${o})` }}
              style={styles.chart}
              fromZero
              showValuesOnTopOfBars={false}
              flatColor
              withInnerLines={true}
            />
          ) : (
            <View style={styles.noData}>
              <MaterialIcons name="bar-chart" size={40} color={COLORS.grey300} />
              <Text style={styles.noDataText}>No expense data for {year}</Text>
            </View>
          )}
        </View>

        {/* Monthly Income Bar Chart */}
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Monthly Income</Text>
          {incomeBarData && analytics.monthlyIncome.some((v) => v > 0) ? (
            <BarChart
              data={incomeBarData}
              width={CHART_WIDTH - 32}
              height={200}
              chartConfig={{ ...chartConfig, color: (o = 1) => `rgba(46, 125, 50, ${o})` }}
              style={styles.chart}
              fromZero
              showValuesOnTopOfBars={false}
              flatColor
            />
          ) : (
            <View style={styles.noData}>
              <MaterialIcons name="bar-chart" size={40} color={COLORS.grey300} />
              <Text style={styles.noDataText}>No income data for {year}</Text>
            </View>
          )}
        </View>

        {/* Category Pie Chart */}
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Expense by Category</Text>
          {pieData.length > 0 ? (
            <>
              <PieChart
                data={pieData}
                width={CHART_WIDTH - 32}
                height={200}
                chartConfig={chartConfig}
                accessor="amount"
                backgroundColor="transparent"
                paddingLeft="10"
                absolute={false}
                hasLegend={true}
              />
              {/* Category breakdown */}
              <View style={styles.categoryList}>
                {analytics.categoryExpense.slice(0, 8).map((item, i) => (
                  <View key={item.category} style={styles.categoryRow}>
                    <View style={[styles.categoryDot, { backgroundColor: pieColors[i % pieColors.length] }]} />
                    <Text style={styles.categoryName}>{item.category}</Text>
                    <Text style={styles.categoryAmount}>{formatAmount(item.amount)}</Text>
                  </View>
                ))}
              </View>
            </>
          ) : (
            <View style={styles.noData}>
              <MaterialIcons name="pie-chart" size={40} color={COLORS.grey300} />
              <Text style={styles.noDataText}>No category data for {year}</Text>
            </View>
          )}
        </View>

        {/* Income vs Expense Comparison */}
        <View style={styles.comparisonCard}>
          <Text style={styles.chartTitle}>Income vs Expense</Text>
          <View style={styles.comparisonRow}>
            <View style={styles.comparisonItem}>
              <Text style={styles.comparisonLabel}>Total Income</Text>
              <Text style={[styles.comparisonValue, { color: COLORS.income }]}>
                {formatAmount(analytics?.totalIncome)}
              </Text>
            </View>
            <View style={styles.comparisonVs}>
              <Text style={styles.vsText}>vs</Text>
            </View>
            <View style={styles.comparisonItem}>
              <Text style={styles.comparisonLabel}>Total Expenses</Text>
              <Text style={[styles.comparisonValue, { color: COLORS.expense }]}>
                {formatAmount(analytics?.totalExpense)}
              </Text>
            </View>
          </View>

          {/* Visual bars */}
          {analytics && (analytics.totalIncome + analytics.totalExpense) > 0 && (
            <View style={styles.comparisonBars}>
              <View style={styles.barRow}>
                <View style={[styles.comparisonBar, {
                  flex: analytics.totalIncome / (analytics.totalIncome + analytics.totalExpense),
                  backgroundColor: COLORS.income,
                }]} />
                <View style={[styles.comparisonBar, {
                  flex: analytics.totalExpense / (analytics.totalIncome + analytics.totalExpense),
                  backgroundColor: COLORS.expense,
                }]} />
              </View>
              <View style={styles.barLabels}>
                <Text style={{ color: COLORS.income, fontSize: 11, fontWeight: '600' }}>
                  {analytics.totalIncome > 0 ? Math.round((analytics.totalIncome / (analytics.totalIncome + analytics.totalExpense)) * 100) : 0}%
                </Text>
                <Text style={{ color: COLORS.expense, fontSize: 11, fontWeight: '600' }}>
                  {analytics.totalExpense > 0 ? Math.round((analytics.totalExpense / (analytics.totalIncome + analytics.totalExpense)) * 100) : 0}%
                </Text>
              </View>
            </View>
          )}

          <View style={styles.savingsRow}>
            <Text style={styles.savingsLabel}>Net Savings ({year})</Text>
            <Text style={[styles.savingsValue, {
              color: (analytics?.totalSavings || 0) >= 0 ? COLORS.income : COLORS.expense,
            }]}>
              {(analytics?.totalSavings || 0) >= 0 ? '+' : ''}{formatAmount(analytics?.totalSavings)}
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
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
  yearSelector: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 },
  yearText: { color: COLORS.white, fontWeight: '700', fontSize: 16 },
  content: { padding: SIZES.padding },
  summaryRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  summaryCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: SIZES.borderRadius,
    padding: 14,
    alignItems: 'center',
    ...SHADOWS.small,
  },
  summaryIcon: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  summaryValue: { fontSize: 14, fontWeight: '700' },
  summaryLabel: { ...FONTS.caption, marginTop: 2 },
  chartCard: { backgroundColor: COLORS.white, borderRadius: 16, padding: 16, marginBottom: 16, ...SHADOWS.small },
  chartTitle: { ...FONTS.h4, fontSize: 16, marginBottom: 14 },
  chart: { borderRadius: 12 },
  noData: { height: 150, justifyContent: 'center', alignItems: 'center', gap: 10 },
  noDataText: { ...FONTS.bodySmall, color: COLORS.textLight },
  categoryList: { marginTop: 12, gap: 8 },
  categoryRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  categoryDot: { width: 10, height: 10, borderRadius: 5 },
  categoryName: { flex: 1, ...FONTS.body },
  categoryAmount: { ...FONTS.body, fontWeight: '600', color: COLORS.text },
  comparisonCard: { backgroundColor: COLORS.white, borderRadius: 16, padding: 16, marginBottom: 16, ...SHADOWS.small },
  comparisonRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  comparisonItem: { flex: 1 },
  comparisonLabel: { ...FONTS.caption },
  comparisonValue: { fontSize: 18, fontWeight: '700', marginTop: 4 },
  comparisonVs: { paddingHorizontal: 12 },
  vsText: { ...FONTS.label, fontSize: 14 },
  comparisonBars: { marginBottom: 14 },
  barRow: { flexDirection: 'row', height: 12, borderRadius: 6, overflow: 'hidden', marginBottom: 4 },
  comparisonBar: { height: '100%' },
  barLabels: { flexDirection: 'row', justifyContent: 'space-between' },
  savingsRow: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: 12, borderTopWidth: 1, borderTopColor: COLORS.border },
  savingsLabel: { ...FONTS.bodySmall },
  savingsValue: { fontSize: 16, fontWeight: '700' },
});

export default AnalyticsScreen;
