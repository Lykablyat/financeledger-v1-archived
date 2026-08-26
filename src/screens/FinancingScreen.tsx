import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useFinanceStore } from '../store/useFinanceStore';
import { THEME } from '../constants/theme';
import { CategoryIcon } from '../components/CategoryIcon';
import { formatCurrency, formatPercent } from '../utils/formatters';
import { formatDisplayDate } from '../utils/dateUtils';
import {
  Sparkles,
  Plus,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertCircle,
  Trash2,
  CreditCard,
  Layers,
} from 'lucide-react-native';

interface FinancingScreenProps {
  onOpenNewFinanced: () => void;
}

export const FinancingScreen: React.FC<FinancingScreenProps> = ({
  onOpenNewFinanced,
}) => {
  const {
    financedExpenses,
    categories,
    paymentAccounts,
    settings,
    payInstallment,
    unpayInstallment,
    deleteFinancedExpense,
  } = useFinanceStore();

  const theme = THEME[settings.theme];
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Compute total financed liability and monthly burden
  const totalDebtRemaining = financedExpenses.reduce((sum, fe) => {
    const unpaidSum = fe.installments
      .filter((i) => !i.isPaid)
      .reduce((s, i) => s + i.amount, 0);
    return sum + unpaidSum;
  }, 0);

  const totalMonthlyBurden = financedExpenses.reduce((sum, fe) => {
    // If has remaining installments, add monthly amount
    return fe.remainingInstallments > 0 ? sum + fe.monthlyAmount : sum;
  }, 0);

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.bg }]} showsVerticalScrollIndicator={false}>
      {/* Overview Stat Banner */}
      <View style={[styles.statBanner, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
        <View style={styles.bannerHeader}>
          <View style={[styles.sparkleIconWrap, { backgroundColor: theme.financingBg }]}>
            <Sparkles size={18} color={theme.financing} />
          </View>
          <View>
            <Text style={[styles.bannerTitle, { color: theme.textPrimary }]}>
              Financing & Loans Hub
            </Text>
            <Text style={[styles.bannerSubtitle, { color: theme.textMuted }]}>
              {financedExpenses.length} Active Financed Purchases
            </Text>
          </View>
        </View>

        <View style={[styles.bannerGrid, { borderTopColor: theme.cardBorder }]}>
          <View style={styles.bannerCol}>
            <Text style={[styles.colLabel, { color: theme.textMuted }]}>Total Remaining Debt</Text>
            <Text style={[styles.colValue, { color: theme.financing }]}>
              {formatCurrency(totalDebtRemaining, settings.currency)}
            </Text>
          </View>

          <View style={styles.bannerCol}>
            <Text style={[styles.colLabel, { color: theme.textMuted }]}>Monthly Payment</Text>
            <Text style={[styles.colValue, { color: theme.textPrimary }]}>
              {formatCurrency(totalMonthlyBurden, settings.currency)} / mo
            </Text>
          </View>
        </View>
      </View>

      {/* Header & Add Button */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
          Active Commitments
        </Text>
        <TouchableOpacity
          style={[styles.addBtn, { backgroundColor: theme.financing }]}
          onPress={onOpenNewFinanced}
        >
          <Plus size={14} color="#FFFFFF" />
          <Text style={styles.addBtnText}>New Financing</Text>
        </TouchableOpacity>
      </View>

      {/* List of Financed Expenses */}
      {financedExpenses.length > 0 ? (
        financedExpenses.map((fe) => {
          const category = categories.find((c) => c.id === fe.categoryId) || {
            name: 'Financing',
            icon: 'CreditCard',
            color: '#A855F7',
          };
          const account = paymentAccounts.find((a) => a.id === fe.paymentAccountId);
          const isExpanded = expandedId === fe.id;

          const paidCount = fe.installments.filter((i) => i.isPaid).length;
          const progressPercent = (paidCount / fe.totalInstallments) * 100;
          const nextUnpaid = fe.installments.find((i) => !i.isPaid);

          return (
            <View
              key={fe.id}
              style={[
                styles.feCard,
                {
                  backgroundColor: theme.card,
                  borderColor: isExpanded ? theme.financingBorder : theme.cardBorder,
                },
              ]}
            >
              {/* Main Card Header */}
              <TouchableOpacity
                style={styles.feHeader}
                onPress={() => toggleExpand(fe.id)}
                activeOpacity={0.8}
              >
                <View style={[styles.feIcon, { backgroundColor: `${category.color}20` }]}>
                  <CategoryIcon name={category.icon} size={20} color={category.color} />
                </View>

                <View style={styles.feInfo}>
                  <View style={styles.feTitleRow}>
                    <Text style={[styles.feTitle, { color: theme.textPrimary }]} numberOfLines={1}>
                      {fe.title}
                    </Text>
                    <Text style={[styles.feTotalAmount, { color: theme.textPrimary }]}>
                      {formatCurrency(fe.totalAmount, settings.currency)}
                    </Text>
                  </View>

                  <Text style={[styles.feSubtext, { color: theme.textMuted }]}>
                    {paidCount}/{fe.totalInstallments} paid • {formatCurrency(fe.monthlyAmount, settings.currency)}/mo • {account?.name || 'Card'}
                  </Text>

                  {/* Progress Bar */}
                  <View style={[styles.progressBarBg, { backgroundColor: theme.inputBg }]}>
                    <View
                      style={[
                        styles.progressBarFill,
                        {
                          backgroundColor: progressPercent === 100 ? theme.income : theme.financing,
                          width: `${progressPercent}%`,
                        },
                      ]}
                    />
                  </View>
                </View>

                <View style={styles.expandIconWrap}>
                  {isExpanded ? (
                    <ChevronUp size={20} color={theme.textMuted} />
                  ) : (
                    <ChevronDown size={20} color={theme.textMuted} />
                  )}
                </View>
              </TouchableOpacity>

              {/* Next Due Alert */}
              {nextUnpaid && !isExpanded && (
                <View style={[styles.nextDueStrip, { backgroundColor: theme.financingBg }]}>
                  <Text style={[styles.nextDueText, { color: theme.textSecondary }]}>
                    Next due: <Text style={{ color: theme.textPrimary, fontWeight: '700' }}>{formatDisplayDate(nextUnpaid.dueDate)}</Text> ({formatCurrency(nextUnpaid.amount, settings.currency)})
                  </Text>
                  <TouchableOpacity
                    style={[styles.quickPayBtn, { backgroundColor: theme.financing }]}
                    onPress={() => payInstallment(nextUnpaid.id)}
                  >
                    <Text style={styles.quickPayText}>Pay</Text>
                  </TouchableOpacity>
                </View>
              )}

              {/* Expanded Schedule Details */}
              {isExpanded && (
                <View style={[styles.scheduleContainer, { borderTopColor: theme.cardBorder }]}>
                  <View style={styles.scheduleHeader}>
                    <Text style={[styles.scheduleTitle, { color: theme.textSecondary }]}>
                      Payment Schedule ({fe.totalInstallments} Installments)
                    </Text>
                    <TouchableOpacity
                      onPress={() => deleteFinancedExpense(fe.id)}
                      style={styles.deleteFeBtn}
                    >
                      <Trash2 size={14} color={theme.expense} />
                      <Text style={[styles.deleteFeText, { color: theme.expense }]}>Delete</Text>
                    </TouchableOpacity>
                  </View>

                  {fe.installments.map((inst) => (
                    <View
                      key={inst.id}
                      style={[
                        styles.instRow,
                        {
                          backgroundColor: inst.isPaid ? theme.incomeBg : theme.inputBg,
                          borderColor: inst.isPaid ? theme.incomeBorder : theme.inputBorder,
                        },
                      ]}
                    >
                      <View style={styles.instLeft}>
                        {inst.isPaid ? (
                          <CheckCircle2 size={16} color={theme.income} />
                        ) : (
                          <AlertCircle size={16} color={theme.textMuted} />
                        )}
                        <View>
                          <Text
                            style={[
                              styles.instNumberText,
                              { color: inst.isPaid ? theme.income : theme.textPrimary },
                            ]}
                          >
                            Installment {inst.installmentNumber} of {inst.totalInstallments}
                          </Text>
                          <Text style={[styles.instDueDate, { color: theme.textMuted }]}>
                            Due: {formatDisplayDate(inst.dueDate)}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.instRight}>
                        <Text style={[styles.instRowAmount, { color: theme.textPrimary }]}>
                          {formatCurrency(inst.amount, settings.currency)}
                        </Text>

                        <TouchableOpacity
                          style={[
                            styles.instToggleBtn,
                            {
                              backgroundColor: inst.isPaid ? theme.card : theme.financing,
                            },
                          ]}
                          onPress={() =>
                            inst.isPaid
                              ? unpayInstallment(inst.id)
                              : payInstallment(inst.id)
                          }
                        >
                          <Text
                            style={[
                              styles.instToggleText,
                              { color: inst.isPaid ? theme.textSecondary : '#FFFFFF' },
                            ]}
                          >
                            {inst.isPaid ? 'Unpay' : 'Pay Now'}
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </View>
          );
        })
      ) : (
        <View style={[styles.emptyBox, { backgroundColor: theme.card }]}>
          <Layers size={36} color={theme.textMuted} />
          <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>
            No Financed Expenses
          </Text>
          <Text style={[styles.emptySubtitle, { color: theme.textMuted }]}>
            Easily split large purchases like laptops, phones, furniture, or loans into monthly installments.
          </Text>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  statBanner: {
    padding: 18,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 20,
  },
  bannerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  sparkleIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bannerTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  bannerSubtitle: {
    fontSize: 12,
  },
  bannerGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
  },
  bannerCol: {
    flex: 1,
  },
  colLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 2,
  },
  colValue: {
    fontSize: 16,
    fontWeight: '900',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    gap: 5,
  },
  addBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  feCard: {
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 12,
    overflow: 'hidden',
  },
  feHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
  },
  feIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  feInfo: {
    flex: 1,
  },
  feTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  feTitle: {
    fontSize: 15,
    fontWeight: '700',
    flex: 1,
    marginRight: 8,
  },
  feTotalAmount: {
    fontSize: 15,
    fontWeight: '800',
  },
  feSubtext: {
    fontSize: 11,
    marginBottom: 6,
  },
  progressBarBg: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  expandIconWrap: {
    marginLeft: 8,
  },
  nextDueStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  nextDueText: {
    fontSize: 11,
  },
  quickPayBtn: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 6,
  },
  quickPayText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  scheduleContainer: {
    padding: 14,
    borderTopWidth: 1,
  },
  scheduleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  scheduleTitle: {
    fontSize: 12,
    fontWeight: '700',
  },
  deleteFeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  deleteFeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  instRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 6,
  },
  instLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  instNumberText: {
    fontSize: 12,
    fontWeight: '700',
  },
  instDueDate: {
    fontSize: 10,
  },
  instRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  instRowAmount: {
    fontSize: 12,
    fontWeight: '800',
  },
  instToggleBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  instToggleText: {
    fontSize: 10,
    fontWeight: '700',
  },
  emptyBox: {
    padding: 32,
    borderRadius: 20,
    alignItems: 'center',
    marginTop: 20,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginTop: 8,
  },
  emptySubtitle: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
});
