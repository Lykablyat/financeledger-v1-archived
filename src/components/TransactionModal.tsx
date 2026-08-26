import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { useFinanceStore } from '../store/useFinanceStore';
import { THEME } from '../constants/theme';
import { CategoryIcon } from './CategoryIcon';
import { TransactionType } from '../types/finance';
import { getTodayString, addMonthsToDate } from '../utils/dateUtils';
import { formatCurrency } from '../utils/formatters';
import { X, Check, Sparkles, Calendar as CalendarIcon } from 'lucide-react-native';

interface TransactionModalProps {
  visible: boolean;
  onClose: () => void;
  initialType?: TransactionType;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  visible,
  onClose,
  initialType = 'expense',
}) => {
  const {
    categories,
    paymentAccounts,
    settings,
    addTransaction,
    addFinancedExpense,
  } = useFinanceStore();

  const theme = THEME[settings.theme];

  const [type, setType] = useState<TransactionType>(initialType);
  const [amount, setAmount] = useState<string>('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState<string | undefined>(undefined);
  const [selectedAccountId, setSelectedAccountId] = useState<string>(settings.defaultPaymentAccountId || 'acc-credit');
  const [date, setDate] = useState<string>(getTodayString());
  const [note, setNote] = useState<string>('');

  // Financing options
  const [isFinanced, setIsFinanced] = useState<boolean>(false);
  const [installmentsCount, setInstallmentsCount] = useState<number>(6);

  // Sync initial state on open
  useEffect(() => {
    if (visible) {
      setType(initialType);
      setAmount('');
      setDate(getTodayString());
      setNote('');
      setIsFinanced(false);
      setInstallmentsCount(6);

      const filteredCats = categories.filter((c) => c.type === initialType);
      if (filteredCats.length > 0) {
        setSelectedCategoryId(filteredCats[0].id);
        setSelectedSubcategoryId(filteredCats[0].subcategories?.[0]?.id);
      }
    }
  }, [visible, initialType]);

  // When type changes, update selected category to match
  const handleTypeChange = (newType: TransactionType) => {
    setType(newType);
    if (newType === 'income') {
      setIsFinanced(false);
    }
    const filteredCats = categories.filter((c) => c.type === newType);
    if (filteredCats.length > 0) {
      setSelectedCategoryId(filteredCats[0].id);
      setSelectedSubcategoryId(filteredCats[0].subcategories?.[0]?.id);
    }
  };

  const handleCategorySelect = (catId: string) => {
    setSelectedCategoryId(catId);
    const cat = categories.find((c) => c.id === catId);
    setSelectedSubcategoryId(cat?.subcategories?.[0]?.id);
  };

  const activeCategory = categories.find((c) => c.id === selectedCategoryId);
  const availableCategories = categories.filter((c) => c.type === type);

  const numAmount = parseFloat(amount) || 0;
  const monthlyInstallment = isFinanced && installmentsCount > 0 ? numAmount / installmentsCount : 0;

  const handleSave = async () => {
    if (numAmount <= 0) return;

    if (isFinanced && type === 'expense') {
      await addFinancedExpense({
        title: note || activeCategory?.name || 'Financed Expense',
        totalAmount: numAmount,
        totalInstallments: installmentsCount,
        startDate: date,
        categoryId: selectedCategoryId,
        subcategoryId: selectedSubcategoryId,
        paymentAccountId: selectedAccountId,
        notes: note,
      });
    } else {
      await addTransaction({
        type,
        amount: numAmount,
        categoryId: selectedCategoryId,
        subcategoryId: selectedSubcategoryId,
        paymentAccountId: selectedAccountId,
        date,
        note: note.trim() || undefined,
      });
    }

    onClose();
  };

  const presetAmounts = [100, 250, 500, 1000, 2500, 5000];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.modalBackdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={[styles.modalCard, { backgroundColor: theme.bg, borderColor: theme.cardBorder }]}>
          {/* Header */}
          <View style={[styles.modalHeader, { borderBottomColor: theme.cardBorder }]}>
            <Text style={[styles.modalTitle, { color: theme.textPrimary }]}>
              {type === 'income' ? 'Add Income' : isFinanced ? 'Add Financed Expense' : 'Add Expense'}
            </Text>
            <TouchableOpacity
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: theme.card }]}
            >
              <X size={18} color={theme.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.scrollBody} showsVerticalScrollIndicator={false}>
            {/* Income / Expense Switcher */}
            <View style={[styles.typeSwitcher, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
              <TouchableOpacity
                style={[
                  styles.typeTab,
                  type === 'expense' && { backgroundColor: theme.expenseBg, borderColor: theme.expenseBorder, borderWidth: 1 },
                ]}
                onPress={() => handleTypeChange('expense')}
              >
                <Text
                  style={[
                    styles.typeTabText,
                    { color: type === 'expense' ? theme.expense : theme.textSecondary },
                  ]}
                >
                  Expense
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.typeTab,
                  type === 'income' && { backgroundColor: theme.incomeBg, borderColor: theme.incomeBorder, borderWidth: 1 },
                ]}
                onPress={() => handleTypeChange('income')}
              >
                <Text
                  style={[
                    styles.typeTabText,
                    { color: type === 'income' ? theme.income : theme.textSecondary },
                  ]}
                >
                  Income
                </Text>
              </TouchableOpacity>
            </View>

            {/* Amount Input */}
            <View style={[styles.amountContainer, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
              <Text style={[styles.currencyLabel, { color: theme.textMuted }]}>
                {settings.currency.symbol}
              </Text>
              <TextInput
                style={[styles.amountInput, { color: type === 'income' ? theme.income : theme.expense }]}
                value={amount}
                onChangeText={setAmount}
                placeholder="0.00"
                placeholderTextColor={theme.textMuted}
                keyboardType="numeric"
                autoFocus={true}
              />
            </View>

            {/* Quick Amount Presets */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.presetsRow}>
              {presetAmounts.map((preset) => (
                <TouchableOpacity
                  key={preset}
                  style={[styles.presetChip, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}
                  onPress={() => {
                    const current = parseFloat(amount) || 0;
                    setAmount((current + preset).toString());
                  }}
                >
                  <Text style={[styles.presetChipText, { color: theme.textSecondary }]}>
                    +{preset}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Financing Option (Expense only) */}
            {type === 'expense' && (
              <View style={[styles.financingToggleCard, { backgroundColor: theme.card, borderColor: isFinanced ? theme.financingBorder : theme.cardBorder }]}>
                <TouchableOpacity
                  style={styles.financingToggleHeader}
                  onPress={() => setIsFinanced(!isFinanced)}
                  activeOpacity={0.8}
                >
                  <View style={styles.financingLeft}>
                    <View style={[styles.financingIcon, { backgroundColor: theme.financingBg }]}>
                      <Sparkles size={16} color={theme.financing} />
                    </View>
                    <View>
                      <Text style={[styles.financingTitle, { color: theme.textPrimary }]}>
                        Split / Finance Expense
                      </Text>
                      <Text style={[styles.financingSubtitle, { color: theme.textMuted }]}>
                        Track multi-month installments on calendar
                      </Text>
                    </View>
                  </View>

                  <View
                    style={[
                      styles.toggleCircle,
                      {
                        backgroundColor: isFinanced ? theme.financing : theme.inputBg,
                        borderColor: isFinanced ? theme.financing : theme.cardBorder,
                      },
                    ]}
                  >
                    {isFinanced && <Check size={12} color="#FFFFFF" />}
                  </View>
                </TouchableOpacity>

                {isFinanced && (
                  <View style={[styles.financingDetails, { borderTopColor: theme.cardBorder }]}>
                    <Text style={[styles.label, { color: theme.textSecondary }]}>
                      Select Installments:
                    </Text>
                    <View style={styles.installmentsRow}>
                      {[2, 3, 6, 9, 12, 24].map((count) => (
                        <TouchableOpacity
                          key={count}
                          style={[
                            styles.installmentChip,
                            installmentsCount === count
                              ? { backgroundColor: theme.financing, borderColor: theme.financing }
                              : { backgroundColor: theme.inputBg, borderColor: theme.inputBorder },
                          ]}
                          onPress={() => setInstallmentsCount(count)}
                        >
                          <Text
                            style={[
                              styles.installmentChipText,
                              { color: installmentsCount === count ? '#FFFFFF' : theme.textSecondary },
                            ]}
                          >
                            {count}x
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>

                    {numAmount > 0 && (
                      <View style={[styles.financingSchedulePreview, { backgroundColor: theme.financingBg }]}>
                        <Text style={[styles.schedulePreviewText, { color: theme.textPrimary }]}>
                          Monthly: <Text style={{ color: theme.financing, fontWeight: '800' }}>
                            {formatCurrency(monthlyInstallment, settings.currency)} / mo
                          </Text> for {installmentsCount} months
                        </Text>
                      </View>
                    )}
                  </View>
                )}
              </View>
            )}

            {/* Categories */}
            <Text style={[styles.sectionHeading, { color: theme.textSecondary }]}>
              Category
            </Text>
            <View style={styles.categoryGrid}>
              {availableCategories.map((cat) => {
                const isSelected = cat.id === selectedCategoryId;
                return (
                  <TouchableOpacity
                    key={cat.id}
                    style={[
                      styles.categoryItem,
                      {
                        backgroundColor: isSelected ? `${cat.color}25` : theme.card,
                        borderColor: isSelected ? cat.color : theme.cardBorder,
                      },
                    ]}
                    onPress={() => handleCategorySelect(cat.id)}
                  >
                    <View
                      style={[
                        styles.catIconWrap,
                        { backgroundColor: `${cat.color}20` },
                      ]}
                    >
                      <CategoryIcon name={cat.icon} size={18} color={cat.color} />
                    </View>
                    <Text
                      style={[
                        styles.catName,
                        { color: isSelected ? theme.textPrimary : theme.textSecondary, fontWeight: isSelected ? '700' : '500' },
                      ]}
                      numberOfLines={1}
                    >
                      {cat.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Subcategories */}
            {activeCategory && activeCategory.subcategories && activeCategory.subcategories.length > 0 && (
              <View style={styles.subcategoriesSection}>
                <Text style={[styles.sectionHeading, { color: theme.textSecondary }]}>
                  Subcategory
                </Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.subcatRow}>
                  {activeCategory.subcategories.map((sub) => {
                    const isSelected = sub.id === selectedSubcategoryId;
                    return (
                      <TouchableOpacity
                        key={sub.id}
                        style={[
                          styles.subcatChip,
                          {
                            backgroundColor: isSelected ? activeCategory.color : theme.card,
                            borderColor: isSelected ? activeCategory.color : theme.cardBorder,
                          },
                        ]}
                        onPress={() => setSelectedSubcategoryId(sub.id)}
                      >
                        <Text
                          style={[
                            styles.subcatChipText,
                            { color: isSelected ? '#FFFFFF' : theme.textSecondary, fontWeight: isSelected ? '700' : '500' },
                          ]}
                        >
                          {sub.name}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>
            )}

            {/* Payment Method */}
            <Text style={[styles.sectionHeading, { color: theme.textSecondary }]}>
              Account / Payment Method
            </Text>
            <View style={styles.accountsRow}>
              {paymentAccounts.map((acc) => {
                const isSelected = acc.id === selectedAccountId;
                return (
                  <TouchableOpacity
                    key={acc.id}
                    style={[
                      styles.accountChip,
                      {
                        backgroundColor: isSelected ? `${acc.color}25` : theme.card,
                        borderColor: isSelected ? acc.color : theme.cardBorder,
                      },
                    ]}
                    onPress={() => setSelectedAccountId(acc.id)}
                  >
                    <CategoryIcon name={acc.icon} size={15} color={acc.color} />
                    <Text
                      style={[
                        styles.accountChipText,
                        { color: isSelected ? theme.textPrimary : theme.textSecondary, fontWeight: isSelected ? '700' : '500' },
                      ]}
                    >
                      {acc.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Date & Note Inputs */}
            <View style={styles.metaRow}>
              <View style={[styles.dateInputWrap, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
                <CalendarIcon size={16} color={theme.textMuted} />
                <TextInput
                  style={[styles.textInput, { color: theme.textPrimary }]}
                  value={date}
                  onChangeText={setDate}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={theme.textMuted}
                />
              </View>

              <View style={[styles.noteInputWrap, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
                <TextInput
                  style={[styles.textInput, { color: theme.textPrimary }]}
                  value={note}
                  onChangeText={setNote}
                  placeholder="Note (optional)"
                  placeholderTextColor={theme.textMuted}
                />
              </View>
            </View>
          </ScrollView>

          {/* Save Button */}
          <View style={[styles.footer, { borderTopColor: theme.cardBorder }]}>
            <TouchableOpacity
              style={[
                styles.saveButton,
                {
                  backgroundColor: numAmount > 0 ? (type === 'income' ? theme.income : isFinanced ? theme.financing : theme.expense) : theme.cardLight,
                },
              ]}
              onPress={handleSave}
              disabled={numAmount <= 0}
              activeOpacity={0.8}
            >
              <Text style={styles.saveButtonText}>
                {numAmount > 0
                  ? `Save ${formatCurrency(numAmount, settings.currency)}`
                  : 'Enter an amount'}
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
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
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
  typeSwitcher: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 16,
  },
  typeTab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  typeTabText: {
    fontSize: 14,
    fontWeight: '700',
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 12,
  },
  currencyLabel: {
    fontSize: 28,
    fontWeight: '700',
    marginRight: 8,
  },
  amountInput: {
    fontSize: 36,
    fontWeight: '900',
    minWidth: 140,
    textAlign: 'center',
  },
  presetsRow: {
    marginBottom: 16,
  },
  presetChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    marginRight: 8,
  },
  presetChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  financingToggleCard: {
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  financingToggleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  financingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  financingIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  financingTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  financingSubtitle: {
    fontSize: 11,
  },
  toggleCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  financingDetails: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
  },
  installmentsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  installmentChip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
  },
  installmentChipText: {
    fontSize: 13,
    fontWeight: '700',
  },
  financingSchedulePreview: {
    padding: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  schedulePreviewText: {
    fontSize: 12,
    fontWeight: '600',
  },
  sectionHeading: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
    marginTop: 4,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  catIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  catName: {
    fontSize: 12,
  },
  subcategoriesSection: {
    marginBottom: 14,
  },
  subcatRow: {
    flexDirection: 'row',
  },
  subcatChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    marginRight: 8,
  },
  subcatChipText: {
    fontSize: 12,
  },
  accountsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  accountChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    gap: 6,
  },
  accountChipText: {
    fontSize: 12,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
  },
  dateInputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
    height: 44,
  },
  noteInputWrap: {
    flex: 1.5,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    height: 44,
  },
  textInput: {
    flex: 1,
    fontSize: 13,
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
  },
  saveButton: {
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
});
