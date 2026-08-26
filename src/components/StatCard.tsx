import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { THEME } from '../constants/theme';
import { useFinanceStore } from '../store/useFinanceStore';
import { TRANSLATIONS } from '../constants/translations';
import { formatCurrency } from '../utils/formatters';
import { TrendingUp, TrendingDown, Layers, CreditCard } from 'lucide-react-native';

interface StatCardProps {
  totalIncome: number;
  totalExpense: number;
  remainingFinancedDebt: number;
  creditCardDebt: number;
  monthName: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  totalIncome,
  totalExpense,
  remainingFinancedDebt,
  creditCardDebt,
  monthName,
}) => {
  const { settings } = useFinanceStore();
  const theme = THEME[settings.theme];
  const t = TRANSLATIONS[settings.language || 'en'];
  const netBalance = totalIncome - totalExpense;

  return (
    <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
      {/* Month & Net Balance */}
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.periodLabel, { color: theme.textSecondary }]}>
            {monthName}
          </Text>
          <Text style={[styles.balanceLabel, { color: theme.textMuted }]}>{t.netBalance}</Text>
        </View>
        <View
          style={[
            styles.badge,
            {
              backgroundColor: netBalance >= 0 ? theme.cardLight : theme.expenseBg,
              borderColor: netBalance >= 0 ? theme.cardBorder : theme.expenseBorder,
            },
          ]}
        >
          <Text
            style={[
              styles.badgeText,
              { color: netBalance >= 0 ? theme.textPrimary : theme.expense },
            ]}
          >
            {netBalance >= 0 ? t.surplus : t.deficit}
          </Text>
        </View>
      </View>

      <Text
        style={[
          styles.balanceAmount,
          { color: netBalance >= 0 ? theme.textPrimary : theme.expense },
        ]}
      >
        {netBalance >= 0 ? '+' : ''}
        {formatCurrency(netBalance, settings.currency)}
      </Text>

      {/* Income & Expense Breakdown Grid (4 cols / 2x2 responsive) */}
      <View style={[styles.grid, { borderTopColor: theme.cardBorder }]}>
        {/* Income */}
        <View style={styles.statCol}>
          <View style={styles.statHeader}>
            <TrendingUp size={13} color={theme.textPrimary} />
            <Text style={[styles.statTitle, { color: theme.textSecondary }]}>{t.income}</Text>
          </View>
          <Text style={[styles.statValue, { color: theme.textPrimary }]}>
            +{formatCurrency(totalIncome, settings.currency, false)}
          </Text>
        </View>

        {/* Expense */}
        <View style={styles.statCol}>
          <View style={styles.statHeader}>
            <TrendingDown size={13} color={theme.expense} />
            <Text style={[styles.statTitle, { color: theme.textSecondary }]}>{t.expenses}</Text>
          </View>
          <Text style={[styles.statValue, { color: theme.expense }]}>
            -{formatCurrency(totalExpense, settings.currency, false)}
          </Text>
        </View>

        {/* Financed Remaining */}
        <View style={styles.statCol}>
          <View style={styles.statHeader}>
            <Layers size={13} color={theme.textSecondary} />
            <Text style={[styles.statTitle, { color: theme.textSecondary }]} numberOfLines={1}>
              {t.financed}
            </Text>
          </View>
          <Text style={[styles.statValue, { color: theme.accent }]}>
            {formatCurrency(remainingFinancedDebt, settings.currency, false)}
          </Text>
        </View>

        {/* Credit Card Debt */}
        <View style={styles.statCol}>
          <View style={styles.statHeader}>
            <CreditCard size={13} color={theme.textSecondary} />
            <Text style={[styles.statTitle, { color: theme.textSecondary }]} numberOfLines={1}>
              {t.creditCardDebt}
            </Text>
          </View>
          <Text style={[styles.statValue, { color: theme.textPrimary }]}>
            {formatCurrency(creditCardDebt, settings.currency, false)}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 14,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  periodLabel: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  balanceLabel: {
    fontSize: 11,
    marginTop: 1,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  balanceAmount: {
    fontSize: 26,
    fontWeight: '900',
    marginTop: 4,
    marginBottom: 14,
    letterSpacing: -0.5,
  },
  grid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    gap: 8,
  },
  statCol: {
    flex: 1,
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 3,
    gap: 3,
  },
  statTitle: {
    fontSize: 10,
    fontWeight: '700',
  },
  statValue: {
    fontSize: 12,
    fontWeight: '800',
  },
});
