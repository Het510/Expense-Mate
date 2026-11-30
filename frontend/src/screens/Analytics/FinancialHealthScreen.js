import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Animated, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { COLORS, FONTS, SIZES, SHADOWS } from '../../utils/theme';
import { dashboardService } from '../../services/apiService';

const FinancialHealthScreen = ({ navigation }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const scoreAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      // Try to get real data from backend analytics
      const summary = await dashboardService.getSummary();
      const score = calculateScore(summary);
      setData(score);
      Animated.timing(scoreAnim, {
        toValue: score.total,
        duration: 1500,
        useNativeDriver: false,
      }).start();
    } catch (err) {
      // Fallback to basic score if backend unavailable
      const fallback = { total: 50, label: 'Fair', factors: [], insights: [] };
      setData(fallback);
    } finally {
      setLoading(false);
    }
  };

  const calculateScore = (summary) => {
    if (!summary) return { total: 50, label: 'Fair', factors: [], insights: [] };

    const income = parseFloat(summary.monthlyIncome || summary.totalIncome || 0);
    const expenses = parseFloat(summary.monthlyExpenses || summary.totalExpenses || 0);
    const savings = parseFloat(summary.monthlySavings || 0);

    let score = 0;
    const factors = [];
    const insights = [];

    // Savings Rate (0-30 points)
    const savingsRate = income > 0 ? (savings / income) * 100 : 0;
    const savingsScore = Math.min(30, Math.round((savingsRate / 30) * 30));
    score += savingsScore;
    factors.push({
      name: 'Savings Rate',
      score: savingsScore,
      max: 30,
      icon: 'savings',
      desc: `${savingsRate.toFixed(1)}% of income saved`,
      color: savingsRate >= 20 ? COLORS.income : savingsRate >= 10 ? COLORS.warning : COLORS.expense,
    });

    // Expense Control (0-30 points)
    const expenseRatio = income > 0 ? (expenses / income) * 100 : 100;
    const expenseScore = Math.min(30, Math.round(((100 - expenseRatio) / 100) * 30));
    score += Math.max(0, expenseScore);
    factors.push({
      name: 'Expense Control',
      score: Math.max(0, expenseScore),
      max: 30,
      icon: 'account-balance-wallet',
      desc: `Spending ${expenseRatio.toFixed(1)}% of income`,
      color: expenseRatio <= 70 ? COLORS.income : expenseRatio <= 90 ? COLORS.warning : COLORS.expense,
    });

    // Data Usage (0-20 points) - tracks if user has transactions
    const hasData = income > 0 || expenses > 0;
    const dataScore = hasData ? 20 : 0;
    score += dataScore;
    factors.push({
      name: 'Financial Tracking',
      score: dataScore,
      max: 20,
      icon: 'track-changes',
      desc: hasData ? 'Actively tracking finances' : 'Start adding transactions',
      color: hasData ? COLORS.income : COLORS.expense,
    });

    // Consistency Bonus (0-20 points)
    const consistencyScore = hasData ? Math.min(20, Math.round(savingsRate / 2)) : 0;
    score += consistencyScore;
    factors.push({
      name: 'Monthly Consistency',
      score: consistencyScore,
      max: 20,
      icon: 'repeat',
      desc: 'Based on regular saving habits',
      color: consistencyScore >= 15 ? COLORS.income : COLORS.warning,
    });

    const total = Math.min(100, Math.max(0, score));
    const label = total >= 80 ? 'Excellent' : total >= 60 ? 'Good' : total >= 40 ? 'Fair' : 'Needs Work';

    if (savingsRate < 10) insights.push('💡 Try to save at least 20% of your income each month');
    if (expenseRatio > 80) insights.push('⚠️ Your expenses are high relative to income. Review subscriptions and non-essentials.');
    if (savingsRate >= 20) insights.push('🌟 Great savings rate! Keep building your emergency fund.');
    if (!hasData) insights.push('📊 Add your income and expenses to get a detailed score.');
    if (total >= 80) insights.push('🏆 You have excellent financial health! Consider investing your surplus.');

    return { total, label, factors, insights };
  };

  const getScoreColor = (score) => {
    if (score >= 80) return ['#2E7D32', '#4CAF50'];
    if (score >= 60) return ['#1565C0', '#42A5F5'];
    if (score >= 40) return ['#E65100', '#FF9800'];
    return ['#C62828', '#EF5350'];
  };

  const getScoreEmoji = (score) => {
    if (score >= 80) return '🏆';
    if (score >= 60) return '👍';
    if (score >= 40) return '📊';
    return '⚠️';
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Calculating your score...</Text>
      </View>
    );
  }

  const scoreColors = getScoreColor(data?.total || 0);
  const circumference = 2 * Math.PI * 60;
  const strokeDash = data ? circumference - (circumference * data.total) / 100 : circumference;

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <LinearGradient
        colors={[COLORS.primary, COLORS.primaryLight]}
        style={styles.header}
      >
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <MaterialIcons name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Financial Health Score</Text>
        <Text style={styles.headerSubtitle}>How healthy are your finances?</Text>
      </LinearGradient>

      <View style={styles.content}>
        {/* Score Card */}
        <View style={styles.scoreCard}>
          <LinearGradient
            colors={scoreColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.scoreGradient}
          >
            <Text style={styles.scoreEmoji}>{getScoreEmoji(data?.total)}</Text>
            <Text style={styles.scoreNumber}>{data?.total || 0}</Text>
            <Text style={styles.scoreMax}>/100</Text>
            <Text style={styles.scoreLabel}>{data?.label || 'Calculating...'}</Text>
            <View style={styles.scoreBar}>
              <View style={[styles.scoreBarFill, { width: `${data?.total || 0}%` }]} />
            </View>
          </LinearGradient>
        </View>

        {/* Disclaimer */}
        <View style={styles.disclaimer}>
          <MaterialIcons name="info-outline" size={16} color={COLORS.info} />
          <Text style={styles.disclaimerText}>
            This is an app-generated indicator based on your transaction data. It is not professional financial advice.
          </Text>
        </View>

        {/* Score Factors */}
        <Text style={styles.sectionTitle}>Score Breakdown</Text>
        {data?.factors?.map((factor, index) => (
          <View key={index} style={styles.factorCard}>
            <View style={styles.factorHeader}>
              <View style={[styles.factorIcon, { backgroundColor: factor.color + '20' }]}>
                <MaterialIcons name={factor.icon} size={20} color={factor.color} />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.factorName}>{factor.name}</Text>
                <Text style={styles.factorDesc}>{factor.desc}</Text>
              </View>
              <Text style={[styles.factorScore, { color: factor.color }]}>
                {factor.score}/{factor.max}
              </Text>
            </View>
            <View style={styles.factorBarBg}>
              <Animated.View
                style={[
                  styles.factorBarFill,
                  {
                    backgroundColor: factor.color,
                    width: `${(factor.score / factor.max) * 100}%`,
                  },
                ]}
              />
            </View>
          </View>
        ))}

        {/* Insights */}
        {data?.insights?.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Personalized Insights</Text>
            {data.insights.map((insight, index) => (
              <View key={index} style={styles.insightCard}>
                <Text style={styles.insightText}>{insight}</Text>
              </View>
            ))}
          </>
        )}

        {/* Score Guide */}
        <Text style={styles.sectionTitle}>Score Guide</Text>
        {[
          { range: '80-100', label: 'Excellent 🏆', desc: 'Exceptional financial health', color: COLORS.income },
          { range: '60-79', label: 'Good 👍', desc: 'Solid financial habits', color: COLORS.info },
          { range: '40-59', label: 'Fair 📊', desc: 'Room for improvement', color: COLORS.warning },
          { range: '0-39', label: 'Needs Work ⚠️', desc: 'Take action now', color: COLORS.expense },
        ].map((item, index) => (
          <View key={index} style={styles.guideRow}>
            <View style={[styles.guideColor, { backgroundColor: item.color }]} />
            <Text style={styles.guideRange}>{item.range}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.guideLabel}>{item.label}</Text>
              <Text style={styles.guideDesc}>{item.desc}</Text>
            </View>
          </View>
        ))}

        <TouchableOpacity style={styles.refreshBtn} onPress={loadData}>
          <MaterialIcons name="refresh" size={18} color={COLORS.primary} />
          <Text style={styles.refreshText}>Refresh Score</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background },
  loadingText: { ...FONTS.body, color: COLORS.textSecondary, marginTop: 12 },
  header: { paddingTop: 50, paddingBottom: 30, paddingHorizontal: SIZES.padding },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center', alignItems: 'center', marginBottom: 16,
  },
  headerTitle: { ...FONTS.h2, color: COLORS.white, marginBottom: 4 },
  headerSubtitle: { fontSize: 14, color: 'rgba(255,255,255,0.8)' },
  content: { padding: SIZES.padding, paddingBottom: 40 },
  scoreCard: { borderRadius: 24, overflow: 'hidden', ...SHADOWS.large, marginBottom: 16 },
  scoreGradient: { padding: 32, alignItems: 'center' },
  scoreEmoji: { fontSize: 40, marginBottom: 8 },
  scoreNumber: { fontSize: 72, fontWeight: '800', color: COLORS.white },
  scoreMax: { fontSize: 20, color: 'rgba(255,255,255,0.7)', marginBottom: 8 },
  scoreLabel: { fontSize: 22, fontWeight: '700', color: COLORS.white, marginBottom: 20 },
  scoreBar: { width: '80%', height: 8, backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: 4 },
  scoreBarFill: { height: 8, backgroundColor: COLORS.white, borderRadius: 4 },
  disclaimer: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 8,
    backgroundColor: '#E3F2FD', borderRadius: 12, padding: 12, marginBottom: 20,
  },
  disclaimerText: { flex: 1, fontSize: 12, color: COLORS.info, lineHeight: 18 },
  sectionTitle: { ...FONTS.h4, marginTop: 8, marginBottom: 12 },
  factorCard: {
    backgroundColor: COLORS.white, borderRadius: 16, padding: 16,
    marginBottom: 10, ...SHADOWS.small,
  },
  factorHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  factorIcon: { width: 42, height: 42, borderRadius: 21, justifyContent: 'center', alignItems: 'center' },
  factorName: { ...FONTS.body, fontWeight: '600' },
  factorDesc: { ...FONTS.caption, marginTop: 2 },
  factorScore: { fontSize: 16, fontWeight: '700' },
  factorBarBg: { height: 6, backgroundColor: COLORS.grey200, borderRadius: 3 },
  factorBarFill: { height: 6, borderRadius: 3 },
  insightCard: {
    backgroundColor: COLORS.white, borderRadius: 12, padding: 14,
    marginBottom: 8, borderLeftWidth: 3, borderLeftColor: COLORS.primary, ...SHADOWS.small,
  },
  insightText: { ...FONTS.body, lineHeight: 22 },
  guideRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, gap: 12 },
  guideColor: { width: 12, height: 36, borderRadius: 6 },
  guideRange: { fontSize: 14, fontWeight: '600', color: COLORS.text, width: 60 },
  guideLabel: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  guideDesc: { fontSize: 12, color: COLORS.textSecondary },
  refreshBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, marginTop: 20, paddingVertical: 14,
    backgroundColor: COLORS.white, borderRadius: 14, ...SHADOWS.small,
  },
  refreshText: { color: COLORS.primary, fontWeight: '600', fontSize: 15 },
});

export default FinancialHealthScreen;
