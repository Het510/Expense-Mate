import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { COLORS, FONTS, SIZES, SHADOWS, CURRENCY, INCOME_CATEGORIES, EXPENSE_CATEGORIES } from '../utils/theme';

const getCategoryInfo = (category, type) => {
  const cats = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  return cats.find((c) => c.label === category) || { icon: 'attach-money', color: COLORS.textSecondary };
};

const TransactionItem = ({ transaction, onPress, onEdit, onDelete, showActions }) => {
  const { colors, isDark } = useTheme();
  const { type, amount, category, description, date } = transaction;
  const catInfo = getCategoryInfo(category, type);
  const isIncome = type === 'income';
  const formattedDate = new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const formattedAmount = `${CURRENCY}${Math.abs(amount).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

  return (
    <TouchableOpacity
      style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      {/* Category Icon */}
      <View style={[styles.iconContainer, { backgroundColor: catInfo.color + '18' }]}>
        <MaterialIcons name={catInfo.icon} size={22} color={catInfo.color} />
      </View>

      {/* Info */}
      <View style={styles.info}>
        <Text style={[styles.category, { color: colors.text }]} numberOfLines={1}>{category}</Text>
        {description ? (
          <Text style={[styles.description, { color: colors.textSecondary }]} numberOfLines={1}>{description}</Text>
        ) : null}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 }}>
          <Text style={[styles.date, { color: colors.textLight }]}>{formattedDate}</Text>
          {transaction.paymentMethod ? (
            <View style={{ backgroundColor: colors.surface, paddingHorizontal: 6, paddingVertical: 1, borderRadius: 6 }}>
              <Text style={{ fontSize: 9, color: isDark ? '#818CF8' : colors.primary, fontWeight: '700' }}>
                {transaction.paymentMethod}
              </Text>
            </View>
          ) : null}
        </View>
      </View>

      {/* Amount & Actions */}
      <View style={styles.right}>
        <Text style={[styles.amount, { color: isIncome ? COLORS.income : COLORS.expense }]}>
          {isIncome ? '+' : '-'}{formattedAmount}
        </Text>
        {showActions && (
          <View style={styles.actions}>
            <TouchableOpacity onPress={onEdit} style={[styles.actionBtn, { backgroundColor: colors.surface }]}>
              <MaterialIcons name="edit" size={16} color={colors.primaryLight || colors.primary} />
            </TouchableOpacity>
            <TouchableOpacity onPress={onDelete} style={[styles.actionBtn, styles.deleteBtn]}>
              <MaterialIcons name="delete" size={16} color={COLORS.expense} />
            </TouchableOpacity>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: SIZES.borderRadius,
    padding: 14,
    marginBottom: 10,
    ...SHADOWS.small,
  },
  iconContainer: {
    width: 46,
    height: 46,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  info: { flex: 1 },
  category: { ...FONTS.body, fontWeight: '600', color: COLORS.text },
  description: { ...FONTS.bodySmall, marginTop: 2, color: COLORS.textSecondary },
  date: { ...FONTS.caption, marginTop: 4, color: COLORS.textLight },
  right: { alignItems: 'flex-end' },
  amount: { fontSize: 15, fontWeight: '700' },
  actions: { flexDirection: 'row', marginTop: 6, gap: 6 },
  actionBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: COLORS.primary + '12',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteBtn: { backgroundColor: COLORS.expense + '12' },
});

export default TransactionItem;
