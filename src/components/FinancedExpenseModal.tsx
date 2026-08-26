import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useFinanceStore } from '../store/useFinanceStore';
import { THEME } from '../constants/theme';
import { CategoryIcon } from './CategoryIcon';
import { getTodayString } from '../utils/dateUtils';
import { formatCurrency } from '../utils/formatters';
import { X, Sparkles, Calendar } from 'lucide-react-native';

interface FinancedExpenseModalProps {
  visible: boolean;
  onClose: () => void;
}

export const FinancedExpenseModal: React.FC<FinancedExpenseModalProps> = ({
  visible,
  onClose,
}) => {
  const {
    categories,
    paymentAccounts,
    settings,
    addFinancedExpense,
  } = useFinanceStore();

  const theme = THEME[settings.theme];

  const [title, setTitle] = useState('');
  const [totalAmount, setTotalAmount] = useState('');
  const [installmentsCount, setInstallmentsCount] = useState(6);
  const [selectedCatId, setSelectedCatId] = useState('exp-electronics');
  const [selectedSubId, setSelectedSubId] = useState<string | undefined>('sub-exp-elec-pc');
  const [selectedAccountId, setSelectedAccountId] = useState(settings.defaultPaymentAccountId || 'acc-credit');
  const [startDate, setStartDate] = useState(getTodayString());
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (visible) {
      setTitle('');
      setTotalAmount('');
      setInstallmentsCount(6);
      setStartDate(getTodayString());
      setNotes('');
    }
  }, [visible]);

  const expenseCats = categories.filter((c) => c.type === 'expense');
  const activeCat = categories.find((c) => c.id === selectedCatId);

  const numTotal = parseFloat(totalAmount) || 0;
  const monthlyAmount = installmentsCount > 0 ? numTotal / installmentsCount : 0;

  const handleSave = async () => {
    if (numTotal <= 0 || !title.trim()) return;

    await addFinancedExpense({
      title: title.trim(),
      totalAmount: numTotal,
      totalInstallments: installmentsCount,
      startDate,
      categoryId: selectedCatId,
      subcategoryId: selectedSubId,
      paymentAccountId: selectedAccountId,
      notes: notes.trim() || undefined,
    });

    onClose();
  };

  const installmentOptions = [2, 3, 4, 6, 9, 12, 18, 24, 36];

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.modalBackdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={[styles.modalCard, { backgroundColor: theme.bg, borderColor: theme.cardBorder }]}>
          {/* Header */}
          <View style={[styles.modalHeader, { borderBottomColor: theme.cardBorder }]}>
            <View style={styles.headerLeft}>
              <View style={[styles.sparkleWrap, { backgroundColor: theme.financingBg }]}>
                <Sparkles size={18} color={theme.financing} />
              </View>
              <View>
                <Text style={[styles.modalTitle, { color: theme.textPrimary }]}>
                  New Financed Expense
                </Text>
                <Text style={[styles.modalSubtitle, { color: theme.textMuted }]}>
                  Auto-schedules monthly installment dates
                </Text>
              </View>
            </View>

            <TouchableOpacity onPress={onClose} style={[styles.closeBtn, { backgroundColor: theme.card }]}>
              <X size={18} color={theme.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.scrollBody} showsVerticalScrollIndicator={false}>
            {/* Title Input */}
            <Text style={[styles.label, { color: theme.textSecondary }]}>Title / Item Name</Text>
            <View style={[styles.inputBox, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
              <TextInput
                style={[styles.textInput, { color: theme.textPrimary }]}
                value={title}
                onChangeText={setTitle}
                placeholder="e.g. MacBook Pro, iPhone, Car Loan"
                placeholderTextColor={theme.textMuted}
                autoFocus
              />
            </View>

            {/* Total Amount Input */}
            <Text style={[styles.label, { color: theme.textSecondary, marginTop: 12 }]}>
              Total Purchase Amount ({settings.currency.symbol})
            </Text>
            <View style={[styles.inputBox, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
              <TextInput
                style={[styles.textInput, { color: theme.financing, fontSize: 22, fontWeight: '800' }]}
                value={totalAmount}
                onChangeText={setTotalAmount}
                placeholder="0.00"
                placeholderTextColor={theme.textMuted}
                keyboardType="numeric"
              />
            </View>

            {/* Installments Count Selector */}
            <Text style={[styles.label, { color: theme.textSecondary, marginTop: 12 }]}>
              Number of Installments / Months
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.instChipsRow}>
              {installmentOptions.map((count) => (
                <TouchableOpacity
                  key={count}
                  style={[
                    styles.instChip,
                    installmentsCount === count
                      ? { backgroundColor: theme.financing, borderColor: theme.financing }
                      : { backgroundColor: theme.card, borderColor: theme.cardBorder },
                  ]}
                  onPress={() => setInstallmentsCount(count)}
                >
                  <Text
                    style={[
                      styles.instChipText,
                      { color: installmentsCount === count ? '#FFFFFF' : theme.textSecondary },
                    ]}
                  >
                    {count}x
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Monthly Calculation Banner */}
            {numTotal > 0 && (
              <View style={[styles.calculationCard, { backgroundColor: theme.financingBg, borderColor: theme.financingBorder }]}>
                <Text style={[styles.calcLabel, { color: theme.textSecondary }]}>Monthly Payment:</Text>
                <Text style={[styles.calcAmount, { color: theme.financing }]}>
                  {formatCurrency(monthlyAmount, settings.currency)} / mo
                </Text>
                <Text style={[styles.calcSubtext, { color: theme.textMuted }]}>
                  {installmentsCount} monthly payments
                </Text>
              </View>
            )}

            {/* Category Selector */}
            <Text style={[styles.label, { color: theme.textSecondary, marginTop: 14 }]}>
              Category
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catRow}>
              {expenseCats.map((cat) => {
                const isSelected = selectedCatId === cat.id;
                return (
                  <TouchableOpacity
                    key={cat.id}
                    style={[
                      styles.catChip,
                      isSelected
                        ? { backgroundColor: cat.color, borderColor: cat.color }
                        : { backgroundColor: theme.card, borderColor: theme.cardBorder },
                    ]}
                    onPress={() => {
                      setSelectedCatId(cat.id);
                      setSelectedSubId(cat.subcategories?.[0]?.id);
                    }}
                  >
                    <CategoryIcon name={cat.icon} size={14} color={isSelected ? '#FFFFFF' : cat.color} />
                    <Text
                      style={[
                        styles.catChipText,
                        { color: isSelected ? '#FFFFFF' : theme.textSecondary },
                      ]}
                    >
                      {cat.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Payment Method */}
            <Text style={[styles.label, { color: theme.textSecondary, marginTop: 12 }]}>
              Payment Account
            </Text>
            <View style={styles.accountsRow}>
              {paymentAccounts.map((acc) => {
                const isSelected = selectedAccountId === acc.id;
                return (
                  <TouchableOpacity
                    key={acc.id}
                    style={[
                      styles.accChip,
                      isSelected
                        ? { backgroundColor: `${acc.color}25`, borderColor: acc.color }
                        : { backgroundColor: theme.card, borderColor: theme.cardBorder },
                    ]}
                    onPress={() => setSelectedAccountId(acc.id)}
                  >
                    <CategoryIcon name={acc.icon} size={14} color={acc.color} />
                    <Text
                      style={[
                        styles.accChipText,
                        { color: isSelected ? theme.textPrimary : theme.textSecondary },
                      ]}
                    >
                      {acc.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Start Date */}
            <Text style={[styles.label, { color: theme.textSecondary, marginTop: 12 }]}>
              First Payment Date
            </Text>
            <View style={[styles.inputBox, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
              <Calendar size={16} color={theme.textMuted} />
              <TextInput
                style={[styles.textInput, { color: theme.textPrimary, marginLeft: 8 }]}
                value={startDate}
                onChangeText={setStartDate}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={theme.textMuted}
              />
            </View>
          </ScrollView>

          {/* Footer Save */}
          <View style={[styles.footer, { borderTopColor: theme.cardBorder }]}>
            <TouchableOpacity
              style={[
                styles.saveBtn,
                {
                  backgroundColor: numTotal > 0 && title.trim().length > 0 ? theme.financing : theme.cardLight,
                },
              ]}
              onPress={handleSave}
              disabled={numTotal <= 0 || !title.trim()}
            >
              <Text style={styles.saveBtnText}>
                Create Financed Plan ({formatCurrency(numTotal, settings.currency)})
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    borderWidth: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sparkleWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  modalSubtitle: {
    fontSize: 11,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollBody: {
    padding: 16,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  textInput: {
    flex: 1,
    fontSize: 14,
  },
  instChipsRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  instChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    marginRight: 8,
  },
  instChipText: {
    fontSize: 13,
    fontWeight: '700',
  },
  calculationCard: {
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    marginBottom: 10,
  },
  calcLabel: {
    fontSize: 12,
  },
  calcAmount: {
    fontSize: 22,
    fontWeight: '900',
    marginTop: 2,
  },
  calcSubtext: {
    fontSize: 11,
    marginTop: 2,
  },
  catRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
    borderWidth: 1,
    marginRight: 8,
    gap: 6,
  },
  catChipText: {
    fontSize: 12,
  },
  accountsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  accChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    gap: 6,
  },
  accChipText: {
    fontSize: 12,
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
  },
  saveBtn: {
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
});
