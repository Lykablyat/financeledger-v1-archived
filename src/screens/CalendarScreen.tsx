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
import { TransactionCard } from '../components/TransactionCard';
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
    transactions,
    financedExpenses,
    settings,
    payInstallment,
    unpayInstallment,
    deleteTransaction,
  } = useFinanceStore();

  const theme = THEME[settings.theme];
  const today = getTodayString();

  const [currentYear, setCurrentYear] = useState<number>(new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState<number>(new Date().getMonth()); // 0-indexed
  const [selectedDate, setSelectedDate] = useState<string>(today);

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
  const monthName = monthDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  // Compute days in month and starting day offset (Mon-Sun)
  const firstDayIndex = (new Date(currentYear, currentMonth, 1).getDay() + 6) % 7; // Monday = 0
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  // Create date lookup map for transactions
  const transactionsByDate: Record<string, typeof transactions> = {};
  transactions.forEach((tx) => {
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

  // Selected date data
  const selectedDayTransactions = transactionsByDate[selectedDate] || [];
  const selectedDayInstallments = installmentsByDate[selectedDate] || [];

  const dayTotalIncome = selectedDayTransactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const dayTotalExpense = selectedDayTransactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const daysOfWeek = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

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
            const hasIncome = dayTx.some((t) => t.type === 'income');
            const hasExpense = dayTx.some((t) => t.type === 'expense');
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
            <Text style={[styles.legendText, { color: theme.textSecondary }]}>Income</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: theme.expense }]} />
            <Text style={[styles.legendText, { color: theme.textSecondary }]}>Expense / Due</Text>
          </View>
        </View>
      </View>

      {/* Selected Day Details Section */}
      <View style={styles.detailsContainer}>
        <View style={styles.selectedDateHeader}>
          <Text style={[styles.selectedDateTitle, { color: theme.textPrimary }]}>
            {formatDisplayDate(selectedDate)}
          </Text>
          <Text style={[styles.selectedDateSummary, { color: theme.textSecondary }]}>
            {dayTotalIncome > 0 && `+${formatCurrency(dayTotalIncome, settings.currency)}  `}
            {dayTotalExpense > 0 && `-${formatCurrency(dayTotalExpense, settings.currency)}  `}
            {dayTotalIncome === 0 && dayTotalExpense === 0 && 'No activity recorded'}
          </Text>
        </View>

        {/* Scheduled Financed Installments Due on this day */}
        {selectedDayInstallments.length > 0 && (
          <View style={styles.installmentSection}>
            <Text style={[styles.installmentSectionTitle, { color: theme.accent }]}>
              Installments Due
            </Text>

            {selectedDayInstallments.map((item) => (
              <View
                key={item.installmentId}
                style={[
                  styles.installmentCard,
                  {
                    backgroundColor: theme.card,
                    borderColor: item.isPaid ? theme.cardBorder : theme.expenseBorder,
                  },
                ]}
              >
                <View style={styles.installmentCardLeft}>
                  {item.isPaid ? (
                    <CheckCircle2 size={16} color={theme.textSecondary} />
                  ) : (
                    <AlertCircle size={16} color={theme.accent} />
                  )}

                  <View>
                    <Text style={[styles.instTitle, { color: theme.textPrimary }]}>
                      {item.financedTitle}
                    </Text>
                    <Text style={[styles.instSubtitle, { color: theme.textMuted }]}>
                      Installment {item.installmentNumber}/{item.totalInstallments} • {item.isPaid ? 'Paid' : 'Pending'}
                    </Text>
                  </View>
                </View>

                <View style={styles.installmentCardRight}>
                  <Text style={[styles.instAmount, { color: theme.textPrimary }]}>
                    {formatCurrency(item.amount, settings.currency)}
                  </Text>

                  <TouchableOpacity
                    style={[
                      styles.payToggleBtn,
                      {
                        backgroundColor: item.isPaid ? theme.cardLight : theme.accent,
                        borderColor: item.isPaid ? theme.cardBorder : theme.accent,
                        borderWidth: 1,
                      },
                    ]}
                    onPress={() =>
                      item.isPaid
                        ? unpayInstallment(item.installmentId)
                        : payInstallment(item.installmentId)
                    }
                  >
                    <Text
                      style={[
                        styles.payToggleText,
                        { color: item.isPaid ? theme.textPrimary : '#FFFFFF' },
                      ]}
                    >
                      {item.isPaid ? 'Unpay' : 'Pay'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Transactions list */}
        {selectedDayTransactions.length > 0 ? (
          <View style={styles.txList}>
            {selectedDayTransactions.map((tx) => (
              <TransactionCard
                key={tx.id}
                transaction={tx}
                onDelete={deleteTransaction}
              />
            ))}
          </View>
        ) : (
          selectedDayInstallments.length === 0 && (
            <View style={[styles.emptyDayBox, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
              <Text style={[styles.emptyDayText, { color: theme.textMuted }]}>
                No transactions recorded on this date.
              </Text>
            </View>
          )
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  calendarCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 14,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  arrowBtn: {
    width: 32,
    height: 32,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  monthTitle: {
    fontSize: 15,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  weekDaysRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 8,
  },
  weekDayText: {
    width: 36,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '700',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
  },
  dayCell: {
    width: 40,
    height: 42,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
    position: 'relative',
  },
  dayNumberText: {
    fontSize: 13,
  },
  dotsRow: {
    flexDirection: 'row',
    position: 'absolute',
    bottom: 4,
    gap: 3,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingTop: 10,
    marginTop: 8,
    borderTopWidth: 1,
    gap: 16,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendText: {
    fontSize: 11,
    fontWeight: '600',
  },
  detailsContainer: {
    paddingBottom: 40,
  },
  selectedDateHeader: {
    marginBottom: 10,
  },
  selectedDateTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  selectedDateSummary: {
    fontSize: 12,
    marginTop: 2,
    fontWeight: '600',
  },
  installmentSection: {
    marginBottom: 12,
  },
  installmentSectionTitle: {
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  installmentCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 6,
  },
  installmentCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  instTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  instSubtitle: {
    fontSize: 11,
    marginTop: 1,
  },
  installmentCardRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  instAmount: {
    fontSize: 13,
    fontWeight: '800',
  },
  payToggleBtn: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  payToggleText: {
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  txList: {
    marginTop: 2,
  },
  emptyDayBox: {
    padding: 20,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  emptyDayText: {
    fontSize: 12,
  },
});
