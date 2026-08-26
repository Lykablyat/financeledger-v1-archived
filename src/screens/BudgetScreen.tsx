import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Modal,
} from 'react-native';
import { useFinanceStore } from '../store/useFinanceStore';
import { THEME } from '../constants/theme';
import { CategoryIcon } from '../components/CategoryIcon';
import { formatCurrency, formatPercent } from '../utils/formatters';
import {
  Plus,
  Target,
  AlertTriangle,
  Trash2,
  X,
  PieChart,
} from 'lucide-react-native';

interface BudgetScreenProps {
  currentMonthYear: string;
}

export const BudgetScreen: React.FC<BudgetScreenProps> = ({
  currentMonthYear,
}) => {
  const {
    transactions,
    categories,
    budgets,
    settings,
    setBudget,
    deleteBudget,
  } = useFinanceStore();

  const theme = THEME[settings.theme];
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedCatId, setSelectedCatId] = useState<string>('all');
  const [budgetLimit, setBudgetLimit] = useState<string>('');

  // Filter transactions for current month
  const monthTransactions = transactions.filter((t) =>
    t.date.startsWith(currentMonthYear)
  );

  const monthExpenses = monthTransactions.filter((t) => t.type === 'expense');
  const monthIncome = monthTransactions.filter((t) => t.type === 'income');

  const totalExpenseAmount = monthExpenses.reduce((sum, t) => sum + t.amount, 0);
  const totalIncomeAmount = monthIncome.reduce((sum, t) => sum + t.amount, 0);

  // Group expenses by category
  const expenseByCategory: Record<string, number> = {};
  monthExpenses.forEach((t) => {
    expenseByCategory[t.categoryId] = (expenseByCategory[t.categoryId] || 0) + t.amount;
  });

  // Current month's budgets
  const activeBudgets = budgets.filter((b) => b.monthYear === currentMonthYear);
  const expenseCategories = categories.filter((c) => c.type === 'expense');

  const handleSaveBudget = async () => {
    const limit = parseFloat(budgetLimit);
    if (!limit || limit <= 0) return;

    await setBudget({
      categoryId: selectedCatId,
      limitAmount: limit,
      monthYear: currentMonthYear,
      period: 'monthly',
    });

    setModalVisible(false);
    setBudgetLimit('');
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.bg }]} showsVerticalScrollIndicator={false}>
      {/* Overview Card */}
      <View style={[styles.summaryCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
        <View style={styles.summaryHeader}>
          <Target size={18} color={theme.accent} />
          <Text style={[styles.summaryTitle, { color: theme.textPrimary }]}>
            Monthly Budgets
          </Text>
        </View>

        {/* Income vs Expense Ratio */}
        <View style={[styles.ratioContainer, { borderTopColor: theme.cardBorder }]}>
          <View style={styles.ratioLabels}>
            <Text style={[styles.ratioLabelText, { color: theme.textPrimary }]}>
              Earned: {formatCurrency(totalIncomeAmount, settings.currency, false)}
            </Text>
            <Text style={[styles.ratioLabelText, { color: theme.expense }]}>
              Spent: {formatCurrency(totalExpenseAmount, settings.currency, false)}
            </Text>
          </View>

          {totalIncomeAmount + totalExpenseAmount > 0 && (
            <View style={[styles.ratioBarBg, { backgroundColor: theme.cardLight, borderColor: theme.cardBorder, borderWidth: 1 }]}>
              <View
                style={[
                  styles.ratioBarFill,
                  {
                    backgroundColor: theme.textPrimary,
                    width: `${Math.min(100, (totalIncomeAmount / (totalIncomeAmount + totalExpenseAmount)) * 100)}%`,
                  },
                ]}
              />
            </View>
          )}
        </View>
      </View>

      {/* Budgets List */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
          Active Budgets ({activeBudgets.length})
        </Text>
        <TouchableOpacity
          style={[styles.addBudgetBtn, { backgroundColor: theme.accent }]}
          onPress={() => {
            setSelectedCatId('all');
            setBudgetLimit('');
            setModalVisible(true);
          }}
        >
          <Plus size={14} color="#FFFFFF" />
          <Text style={styles.addBudgetText}>Set Budget</Text>
        </TouchableOpacity>
      </View>

      {activeBudgets.length > 0 ? (
        activeBudgets.map((bgt) => {
          const isTotal = bgt.categoryId === 'all';
          const cat = !isTotal ? categories.find((c) => c.id === bgt.categoryId) : null;
          const spent = isTotal ? totalExpenseAmount : (expenseByCategory[bgt.categoryId] || 0);
          const percent = (spent / bgt.limitAmount) * 100;
          const isOver = spent > bgt.limitAmount;

          const barColor = isOver ? theme.expense : theme.textPrimary;

          return (
            <View
              key={bgt.id}
              style={[
                styles.budgetCard,
                {
                  backgroundColor: theme.card,
                  borderColor: isOver ? theme.expenseBorder : theme.cardBorder,
                },
              ]}
            >
              <View style={styles.budgetTop}>
                <View style={styles.budgetLeft}>
                  <View style={[styles.bgtIconWrap, { backgroundColor: theme.cardLight, borderColor: theme.cardBorder }]}>
                    <CategoryIcon
                      name={isTotal ? 'Target' : cat?.icon || 'HelpCircle'}
                      size={16}
                      color={theme.textPrimary}
                    />
                  </View>
                  <View>
                    <Text style={[styles.bgtName, { color: theme.textPrimary }]}>
                      {isTotal ? 'Total Monthly Budget' : cat?.name || 'Category'}
                    </Text>
                    <Text style={[styles.bgtSpentText, { color: theme.textSecondary }]}>
                      {formatCurrency(spent, settings.currency)} of {formatCurrency(bgt.limitAmount, settings.currency)}
                    </Text>
                  </View>
                </View>

                <View style={styles.budgetRight}>
                  <Text style={[styles.percentText, { color: isOver ? theme.expense : theme.textPrimary }]}>
                    {formatPercent(percent)}
                  </Text>
                  <TouchableOpacity
                    onPress={() => deleteBudget(bgt.id)}
                    style={styles.deleteBgtBtn}
                  >
                    <Trash2 size={13} color={theme.textMuted} />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Progress Bar */}
              <View style={[styles.bgtProgressBg, { backgroundColor: theme.cardLight, borderColor: theme.cardBorder, borderWidth: 1 }]}>
                <View
                  style={[
                    styles.bgtProgressFill,
                    {
                      backgroundColor: barColor,
                      width: `${Math.min(100, percent)}%`,
                    },
                  ]}
                />
              </View>

              {/* Status Alert text */}
              {isOver && (
                <View style={[styles.alertStrip, { backgroundColor: theme.expenseBg, borderColor: theme.expenseBorder }]}>
                  <AlertTriangle size={12} color={theme.expense} />
                  <Text style={[styles.alertStripText, { color: theme.expense }]}>
                    Over budget by {formatCurrency(spent - bgt.limitAmount, settings.currency)}
                  </Text>
                </View>
              )}
            </View>
          );
        })
      ) : (
        <View style={[styles.emptyBudgetBox, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          <Target size={28} color={theme.textMuted} />
          <Text style={[styles.emptyBgtTitle, { color: theme.textPrimary }]}>
            No Budgets Set
          </Text>
          <Text style={[styles.emptyBgtSubtitle, { color: theme.textSecondary }]}>
            Tap 'Set Budget' to define monthly spending targets.
          </Text>
        </View>
      )}

      {/* Category Spending Breakdown */}
      <View style={[styles.breakdownCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
        <View style={styles.breakdownHeader}>
          <PieChart size={16} color={theme.textPrimary} />
          <Text style={[styles.breakdownTitle, { color: theme.textPrimary }]}>
            Spending Distribution
          </Text>
        </View>

        {Object.keys(expenseByCategory).length > 0 ? (
          Object.entries(expenseByCategory)
            .sort((a, b) => b[1] - a[1])
            .map(([catId, amount]) => {
              const cat = categories.find((c) => c.id === catId) || {
                name: 'Other',
                icon: 'HelpCircle',
              };
              const share = totalExpenseAmount > 0 ? (amount / totalExpenseAmount) * 100 : 0;

              return (
                <View key={catId} style={styles.catBreakdownRow}>
                  <View style={styles.catBreakdownTop}>
                    <View style={styles.catBreakdownLeft}>
                      <Text style={[styles.catBreakdownName, { color: theme.textPrimary }]}>
                        {cat.name}
                      </Text>
                    </View>

                    <View style={styles.catBreakdownRight}>
                      <Text style={[styles.catAmountText, { color: theme.textPrimary }]}>
                        {formatCurrency(amount, settings.currency)}
                      </Text>
                      <Text style={[styles.catShareText, { color: theme.textMuted }]}>
                        ({formatPercent(share)})
                      </Text>
                    </View>
                  </View>

                  <View style={[styles.catBarBg, { backgroundColor: theme.cardLight, borderColor: theme.cardBorder, borderWidth: 1 }]}>
                    <View
                      style={[
                        styles.catBarFill,
                        {
                          backgroundColor: theme.accent,
                          width: `${Math.min(100, share)}%`,
                        },
                      ]}
                    />
                  </View>
                </View>
              );
            })
        ) : (
          <Text style={[styles.noExpensesText, { color: theme.textMuted }]}>
            No expenses logged this month.
          </Text>
        )}
      </View>

      {/* Set Budget Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: theme.bg, borderColor: theme.cardBorder }]}>
            <View style={[styles.modalHeader, { borderBottomColor: theme.cardBorder }]}>
              <Text style={[styles.modalTitle, { color: theme.textPrimary }]}>Set Monthly Limit</Text>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                style={[styles.closeModalBtn, { backgroundColor: theme.cardLight }]}
              >
                <X size={16} color={theme.textPrimary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <Text style={[styles.modalLabel, { color: theme.textSecondary }]}>Target Category</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catSelectRow}>
                <TouchableOpacity
                  style={[
                    styles.catChip,
                    selectedCatId === 'all'
                      ? { backgroundColor: theme.accent, borderColor: theme.accent }
                      : { backgroundColor: theme.card, borderColor: theme.cardBorder },
                  ]}
                  onPress={() => setSelectedCatId('all')}
                >
                  <Text
                    style={[
                      styles.catChipText,
                      { color: selectedCatId === 'all' ? '#FFFFFF' : theme.textPrimary, fontWeight: '700' },
                    ]}
                  >
                    Overall Total
                  </Text>
                </TouchableOpacity>

                {expenseCategories.map((c) => (
                  <TouchableOpacity
                    key={c.id}
                    style={[
                      styles.catChip,
                      selectedCatId === c.id
                        ? { backgroundColor: theme.accent, borderColor: theme.accent }
                        : { backgroundColor: theme.card, borderColor: theme.cardBorder },
                    ]}
                    onPress={() => setSelectedCatId(c.id)}
                  >
                    <Text
                      style={[
                        styles.catChipText,
                        { color: selectedCatId === c.id ? '#FFFFFF' : theme.textPrimary },
                      ]}
                    >
                      {c.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={[styles.modalLabel, { color: theme.textSecondary, marginTop: 14 }]}>
                Monthly Limit ({settings.currency.symbol})
              </Text>
              <View style={[styles.limitInputWrap, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
                <TextInput
                  style={[styles.limitInput, { color: theme.textPrimary }]}
                  value={budgetLimit}
                  onChangeText={setBudgetLimit}
                  placeholder="e.g. 5000"
                  placeholderTextColor={theme.textMuted}
                  keyboardType="numeric"
                  autoFocus
                />
              </View>
            </ScrollView>

            <View style={[styles.modalFooter, { borderTopColor: theme.cardBorder }]}>
              <TouchableOpacity
                style={[styles.saveBgtBtn, { backgroundColor: theme.accent }]}
                onPress={handleSaveBudget}
              >
                <Text style={styles.saveBgtBtnText}>Save Budget Limit</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  summaryCard: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 14,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  summaryTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  ratioContainer: {
    paddingTop: 10,
    borderTopWidth: 1,
  },
  ratioLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  ratioLabelText: {
    fontSize: 12,
    fontWeight: '700',
  },
  ratioBarBg: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  ratioBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  addBudgetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    gap: 4,
  },
  addBudgetText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  budgetCard: {
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 8,
  },
  budgetTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  budgetLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  bgtIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  bgtName: {
    fontSize: 13,
    fontWeight: '700',
  },
  bgtSpentText: {
    fontSize: 11,
  },
  budgetRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  percentText: {
    fontSize: 14,
    fontWeight: '900',
  },
  deleteBgtBtn: {
    padding: 2,
  },
  bgtProgressBg: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  bgtProgressFill: {
    height: '100%',
    borderRadius: 3,
  },
  alertStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 5,
    borderRadius: 4,
    borderWidth: 1,
    marginTop: 6,
    gap: 4,
  },
  alertStripText: {
    fontSize: 10,
    fontWeight: '700',
  },
  emptyBudgetBox: {
    padding: 20,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    marginBottom: 14,
    gap: 4,
  },
  emptyBgtTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  emptyBgtSubtitle: {
    fontSize: 11,
  },
  breakdownCard: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 40,
  },
  breakdownHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  breakdownTitle: {
    fontSize: 14,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  catBreakdownRow: {
    marginBottom: 10,
  },
  catBreakdownTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 3,
  },
  catBreakdownLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  catBreakdownName: {
    fontSize: 12,
    fontWeight: '600',
  },
  catBreakdownRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  catAmountText: {
    fontSize: 12,
    fontWeight: '800',
  },
  catShareText: {
    fontSize: 11,
  },
  catBarBg: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  catBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  noExpensesText: {
    fontSize: 11,
    fontStyle: 'italic',
    paddingVertical: 4,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    padding: 16,
    borderWidth: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 10,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  closeModalBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBody: {
    paddingVertical: 12,
  },
  modalLabel: {
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 6,
  },
  catSelectRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  catChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    marginRight: 6,
  },
  catChipText: {
    fontSize: 11,
  },
  limitInputWrap: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  limitInput: {
    fontSize: 18,
    fontWeight: '800',
  },
  modalFooter: {
    paddingTop: 10,
    borderTopWidth: 1,
  },
  saveBgtBtn: {
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  saveBgtBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
});
