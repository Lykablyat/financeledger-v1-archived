import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { Transaction } from '../types/finance';
import { useFinanceStore } from '../store/useFinanceStore';
import { THEME } from '../constants/theme';
import { TRANSLATIONS } from '../constants/translations';
import { TransactionCard } from '../components/TransactionCard';
import { EditTransactionModal } from '../components/EditTransactionModal';
import { formatCurrency } from '../utils/formatters';
import { getTodayString, formatDisplayDate } from '../utils/dateUtils';
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react-native';

export const CalendarScreen: React.FC = () => {
  const {
    financedExpenses,
    settings,
    payInstallment,
    unpayInstallment,
    deleteTransaction,
    getProjectedTransactionsForMonth,
  } = useFinanceStore();

  const theme = THEME[settings.theme];
  const t = TRANSLATIONS[settings.language || 'en'];
  const today = getTodayString();

  const [currentYear, setCurrentYear] = useState<number>(new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState<number>(new Date().getMonth()); // 0-indexed
  const [selectedDate, setSelectedDate] = useState<string>(today);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  // Month navigation
  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const monthDate = new Date(currentYear, currentMonth, 1);
  const locale = settings.language === 'tr' ? 'tr-TR' : 'en-US';
  const monthName = monthDate.toLocaleDateString(locale, { month: 'long', year: 'numeric' });

  // Compute days in month and starting day offset (Mon-Sun)
  const firstDayIndex = (new Date(currentYear, currentMonth, 1).getDay() + 6) % 7; // Monday = 0
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  const currentMonthYearStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}`;
  const monthTransactions = getProjectedTransactionsForMonth(currentMonthYearStr);

  // Create date lookup map for transactions
  const transactionsByDate: Record<string, typeof monthTransactions> = {};
  monthTransactions.forEach((tx) => {
    if (!transactionsByDate[tx.date]) {
      transactionsByDate[tx.date] = [];
    }
    transactionsByDate[tx.date].push(tx);
  });

  // Create date lookup map for installments
  interface DueInstallmentItem {
    financedTitle: string;
    financedExpenseId: string;
    installmentId: string;
    installmentNumber: number;
    totalInstallments: number;
    amount: number;
    dueDate: string;
    isPaid: boolean;
  }
  const installmentsByDate: Record<string, DueInstallmentItem[]> = {};

  financedExpenses.forEach((fe) => {
    fe.installments.forEach((inst) => {
      if (!installmentsByDate[inst.dueDate]) {
        installmentsByDate[inst.dueDate] = [];
      }
      installmentsByDate[inst.dueDate].push({
        financedTitle: fe.title,
        financedExpenseId: fe.id,
        installmentId: inst.id,
        installmentNumber: inst.installmentNumber,
        totalInstallments: inst.totalInstallments,
        amount: inst.amount,
        dueDate: inst.dueDate,
        isPaid: inst.isPaid,
      });
    });
  });

  // Safe delete confirmation
  const handleDeleteTransaction = (id: string) => {
    Alert.alert(
      t.deleteTxTitle,
      t.deleteTxMessage,
      [
        { text: t.cancelBtn, style: 'cancel' },
        {
          text: t.deleteConfirmBtn,
          style: 'destructive',
          onPress: () => deleteTransaction(id),
        },
      ],
      { cancelable: true }
    );
  };

  // Selected date data
  const selectedDayTransactions = transactionsByDate[selectedDate] || [];
  const selectedDayInstallments = installmentsByDate[selectedDate] || [];

  const dayTotalIncome = selectedDayTransactions
    .filter((tx) => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const dayTotalExpense = selectedDayTransactions
    .filter((tx) => tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const daysOfWeek = settings.language === 'tr'
    ? ['P', 'S', 'Ç', 'P', 'C', 'C', 'P']
    : ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.bg }]} showsVerticalScrollIndicator={false}>
      {/* Calendar Card */}
      <View style={[styles.calendarCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
        {/* Month Selector */}
        <View style={styles.headerRow}>
          <TouchableOpacity
            onPress={handlePrevMonth}
            style={[styles.arrowBtn, { backgroundColor: theme.cardLight, borderColor: theme.cardBorder }]}
          >
            <ChevronLeft size={16} color={theme.textPrimary} />
          </TouchableOpacity>

          <Text style={[styles.monthTitle, { color: theme.textPrimary }]}>
            {monthName}
          </Text>

          <TouchableOpacity
            onPress={handleNextMonth}
            style={[styles.arrowBtn, { backgroundColor: theme.cardLight, borderColor: theme.cardBorder }]}
          >
            <ChevronRight size={16} color={theme.textPrimary} />
          </TouchableOpacity>
        </View>

        {/* Days of week header */}
        <View style={styles.weekDaysRow}>
          {daysOfWeek.map((day, idx) => (
            <Text key={idx} style={[styles.weekDayText, { color: theme.textMuted }]}>
              {day}
            </Text>
          ))}
        </View>

        {/* Days Grid */}
        <View style={styles.daysGrid}>
          {/* Empty prefix slots */}
          {Array.from({ length: firstDayIndex }).map((_, idx) => (
            <View key={`empty-${idx}`} style={styles.dayCell} />
          ))}

          {/* Actual days */}
          {Array.from({ length: daysInMonth }).map((_, idx) => {
            const dayNum = idx + 1;
            const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
            const isToday = dateStr === today;
            const isSelected = dateStr === selectedDate;

            const dayTx = transactionsByDate[dateStr] || [];
            const hasIncome = dayTx.some((tx) => tx.type === 'income');
            const hasExpense = dayTx.some((tx) => tx.type === 'expense');
            const dayInst = installmentsByDate[dateStr] || [];
            const hasInstallment = dayInst.length > 0;

            return (
              <TouchableOpacity
                key={`day-${dayNum}`}
                style={[
                  styles.dayCell,
                  isSelected && { backgroundColor: theme.accent, borderRadius: 8 },
                  !isSelected && isToday && { borderWidth: 1.5, borderColor: theme.accent, borderRadius: 8 },
                ]}
                onPress={() => setSelectedDate(dateStr)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.dayNumberText,
                    {
                      color: isSelected
                        ? '#FFFFFF'
                        : isToday
                        ? theme.accent
                        : theme.textPrimary,
                      fontWeight: isSelected || isToday ? '800' : '500',
                    },
                  ]}
                >
                  {dayNum}
                </Text>

                {/* Event Dots */}
                <View style={styles.dotsRow}>
                  {hasIncome && (
                    <View
                      style={[
                        styles.dot,
                        { backgroundColor: isSelected ? '#FFFFFF' : theme.textPrimary },
                      ]}
                    />
                  )}
                  {(hasExpense || hasInstallment) && (
                    <View
                      style={[
                        styles.dot,
                        { backgroundColor: isSelected ? '#FFFFFF' : theme.expense },
                      ]}
                    />
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Legend */}
        <View style={[styles.legendRow, { borderTopColor: theme.cardBorder }]}>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: theme.textPrimary }]} />
            <Text style={[styles.legendText, { color: theme.textSecondary }]}>{t.income}</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: theme.expense }]} />
            <Text style={[styles.legendText, { color: theme.textSecondary }]}>{t.expenses} / {t.typeFinanced}</Text>
          </View>
        </View>
      </View>

      {/* Selected Day Details Section */}
      <View style={styles.detailsContainer}>
        <View style={styles.selectedDateHeader}>
          <Text style={[styles.selectedDateTitle, { color: theme.textPrimary }]}>
            {formatDisplayDate(selectedDate, settings.language)}
          </Text>
          <Text style={[styles.selectedDateSummary, { color: theme.textSecondary }]}>
            {dayTotalIncome > 0 && `+${formatCurrency(dayTotalIncome, settings.currency)}  `}
            {dayTotalExpense > 0 && `-${formatCurrency(dayTotalExpense, settings.currency)}  `}
            {dayTotalIncome === 0 && dayTotalExpense === 0 && (settings.language === 'tr' ? 'İşlem yok' : 'No activity')}
          </Text>
        </View>

        {/* Scheduled Financed Installments Due on this day */}
        {selectedDayInstallments.length > 0 && (
          <View style={styles.installmentsSection}>
            <Text style={[styles.sectionTitle, { color: theme.accent }]}>
              {t.installmentsDue}
            </Text>

            {selectedDayInstallments.map((inst) => (
              <View
                key={inst.installmentId}
                style={[
                  styles.installmentCard,
                  {
                    backgroundColor: theme.card,
                    borderColor: inst.isPaid ? theme.cardBorder : theme.expenseBorder,
                  },
                ]}
              >
                <View style={styles.instLeft}>
                  {inst.isPaid ? (
                    <CheckCircle2 size={18} color={theme.accent} />
                  ) : (
                    <AlertCircle size={18} color={theme.expense} />
                  )}
                  <View>
                    <Text style={[styles.instTitle, { color: theme.textPrimary }]}>
                      {inst.financedTitle}
                    </Text>
                    <Text style={[styles.instSub, { color: theme.textSecondary }]}>
                      {inst.installmentNumber}/{inst.totalInstallments} • {inst.dueDate}
                    </Text>
                  </View>
                </View>

                <View style={styles.instRight}>
                  <Text style={[styles.instAmount, { color: theme.textPrimary }]}>
                    {formatCurrency(inst.amount, settings.currency)}
                  </Text>
                  <TouchableOpacity
                    style={[
                      styles.payBtn,
                      inst.isPaid
                        ? { backgroundColor: theme.cardLight, borderColor: theme.cardBorder }
                        : { backgroundColor: theme.accent },
                    ]}
                    onPress={() => {
                      if (inst.isPaid) {
                        unpayInstallment(inst.installmentId);
                      } else {
                        payInstallment(inst.installmentId);
                      }
                    }}
                  >
                    <Text
                      style={[
                        styles.payBtnText,
                        { color: inst.isPaid ? theme.textSecondary : '#FFFFFF' },
                      ]}
                    >
                      {inst.isPaid ? t.paidBadge : t.payBtn}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Regular Transactions on this day */}
        {selectedDayTransactions.length > 0 ? (
          <View style={styles.transactionsSection}>
            <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
              {t.transactionsHeader} ({selectedDayTransactions.length})
            </Text>
            {selectedDayTransactions.map((tx) => (
              <TransactionCard
                key={tx.id}
                transaction={tx}
                onEdit={(t) => setEditingTransaction(t)}
                onDelete={handleDeleteTransaction}
              />
            ))}
          </View>
        ) : null}
      </View>

      {/* Edit Transaction Modal */}
      <EditTransactionModal
        visible={!!editingTransaction}
        transaction={editingTransaction}
        onClose={() => setEditingTransaction(null)}
      />

      <View style={{ height: 100 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  calendarCard: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 14,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  arrowBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  monthTitle: {
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  weekDaysRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 8,
  },
  weekDayText: {
    fontSize: 11,
    fontWeight: '700',
    width: 36,
    textAlign: 'center',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.28%',
    height: 42,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 2,
  },
  dayNumberText: {
    fontSize: 13,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 3,
    marginTop: 2,
    height: 4,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    paddingTop: 12,
    marginTop: 10,
    borderTopWidth: 1,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendText: {
    fontSize: 11,
  },
  detailsContainer: {
    gap: 12,
  },
  selectedDateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  selectedDateTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  selectedDateSummary: {
    fontSize: 12,
    fontWeight: '700',
  },
  installmentsSection: {
    gap: 8,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  installmentCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  instLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  instTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  instSub: {
    fontSize: 11,
    marginTop: 2,
  },
  instRight: {
    alignItems: 'flex-end',
    gap: 6,
  },
  instAmount: {
    fontSize: 13,
    fontWeight: '800',
  },
  payBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  payBtnText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  transactionsSection: {
    gap: 8,
    marginTop: 4,
  },
});
