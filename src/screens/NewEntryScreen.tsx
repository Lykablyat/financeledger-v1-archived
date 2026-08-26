import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useFinanceStore } from '../store/useFinanceStore';
import { THEME } from '../constants/theme';
import { CategoryIcon } from '../components/CategoryIcon';
import { parseQuickExpenseInput } from '../services/quickParser';
import { formatCurrency } from '../utils/formatters';
import { getTodayString } from '../utils/dateUtils';
import {
  CheckCircle2,
  Calendar as CalendarIcon,
} from 'lucide-react-native';

type EntryMode = 'expense' | 'income' | 'financed' | 'quick';

export const NewEntryScreen: React.FC = () => {
  const {
    categories,
    paymentAccounts,
    settings,
    addTransaction,
    addFinancedExpense,
  } = useFinanceStore();

  const theme = THEME[settings.theme];

  const [mode, setMode] = useState<EntryMode>('expense');
  const [amount, setAmount] = useState<string>('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('exp-food');
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState<string | undefined>('sub-exp-food-coffee');
  const [selectedAccountId, setSelectedAccountId] = useState<string>(settings.defaultPaymentAccountId || 'acc-credit');
  const [date, setDate] = useState<string>(getTodayString());
  const [note, setNote] = useState<string>('');

  // Financing specific
  const [installmentsCount, setInstallmentsCount] = useState<number>(6);

  // Quick text specific
  const [quickText, setQuickText] = useState<string>('');

  // Success message state
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  const isIncome = mode === 'income';
  const isFinanced = mode === 'financed';
  const isQuick = mode === 'quick';

  // Handle Mode Change
  const handleModeChange = (newMode: EntryMode) => {
    setMode(newMode);
    setSuccessBanner(null);

    if (newMode === 'income') {
      const incCats = categories.filter((c) => c.type === 'income');
      if (incCats.length > 0) {
        setSelectedCategoryId(incCats[0].id);
        setSelectedSubcategoryId(incCats[0].subcategories?.[0]?.id);
      }
    } else if (newMode === 'expense' || newMode === 'financed') {
      const expCats = categories.filter((c) => c.type === 'expense');
      if (expCats.length > 0) {
        setSelectedCategoryId(expCats[0].id);
        setSelectedSubcategoryId(expCats[0].subcategories?.[0]?.id);
      }
    }
  };

  const handleCategorySelect = (catId: string) => {
    setSelectedCategoryId(catId);
    const cat = categories.find((c) => c.id === catId);
    setSelectedSubcategoryId(cat?.subcategories?.[0]?.id);
  };

  const availableCategories = categories.filter((c) =>
    mode === 'income' ? c.type === 'income' : c.type === 'expense'
  );

  const activeCategory = categories.find((c) => c.id === selectedCategoryId);

  const numAmount = parseFloat(amount) || 0;
  const monthlyInstallment = isFinanced && installmentsCount > 0 ? numAmount / installmentsCount : 0;

  // Quick parse
  const parsed = isQuick
    ? parseQuickExpenseInput(
        quickText,
        categories,
        paymentAccounts,
        settings.defaultPaymentAccountId
      )
    : null;

  const handleSave = async () => {
    if (isQuick) {
      if (!parsed || !parsed.amount || parsed.amount <= 0) return;

      if (parsed.installmentsCount && parsed.installmentsCount > 1 && parsed.type === 'expense') {
        await addFinancedExpense({
          title: parsed.note || 'Quick Financed Expense',
          totalAmount: parsed.amount,
          totalInstallments: parsed.installmentsCount,
          startDate: getTodayString(),
          categoryId: parsed.categoryId,
          subcategoryId: parsed.subcategoryId,
          paymentAccountId: parsed.paymentAccountId,
          notes: `Quick input: ${parsed.rawText}`,
        });
        setSuccessBanner(`Logged Financed: ${formatCurrency(parsed.amount, settings.currency)} (${parsed.installmentsCount}x)`);
      } else {
        await addTransaction({
          type: parsed.type,
          amount: parsed.amount,
          categoryId: parsed.categoryId,
          subcategoryId: parsed.subcategoryId,
          paymentAccountId: parsed.paymentAccountId,
          date: getTodayString(),
          note: parsed.note,
        });
        setSuccessBanner(`Logged ${parsed.type === 'income' ? '+' : '-'}${formatCurrency(parsed.amount, settings.currency)}`);
      }

      setQuickText('');
      setTimeout(() => setSuccessBanner(null), 3000);
      return;
    }

    if (numAmount <= 0) return;

    if (isFinanced) {
      await addFinancedExpense({
        title: note.trim() || activeCategory?.name || 'Financed Expense',
        totalAmount: numAmount,
        totalInstallments: installmentsCount,
        startDate: date,
        categoryId: selectedCategoryId,
        subcategoryId: selectedSubcategoryId,
        paymentAccountId: selectedAccountId,
        notes: note.trim() || undefined,
      });
      setSuccessBanner(`Financed Created: ${formatCurrency(numAmount, settings.currency)} (${installmentsCount} mo)`);
    } else {
      await addTransaction({
        type: isIncome ? 'income' : 'expense',
        amount: numAmount,
        categoryId: selectedCategoryId,
        subcategoryId: selectedSubcategoryId,
        paymentAccountId: selectedAccountId,
        date,
        note: note.trim() || undefined,
      });
      setSuccessBanner(`Saved ${isIncome ? '+' : '-'}${formatCurrency(numAmount, settings.currency)}`);
    }

    // Reset inputs for next entry
    setAmount('');
    setNote('');
    setTimeout(() => setSuccessBanner(null), 3000);
  };

  const presetAmounts = [50, 100, 200, 500, 1000, 5000];

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.bg }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.scrollBody}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Screen Title */}
        <View style={styles.titleSection}>
          <Text style={[styles.mainHeading, { color: theme.textPrimary }]}>
            New Entry
          </Text>
        </View>

        {/* Success Banner */}
        {successBanner && (
          <View style={[styles.successBox, { backgroundColor: theme.cardLight, borderColor: theme.accent }]}>
            <CheckCircle2 size={16} color={theme.accent} />
            <Text style={[styles.successText, { color: theme.textPrimary }]}>
              {successBanner}
            </Text>
          </View>
        )}

        {/* Segmented Mode Selector */}
        <View style={[styles.modeSelector, { backgroundColor: theme.cardLight, borderColor: theme.cardBorder }]}>
          <TouchableOpacity
            style={[
              styles.modeTab,
              mode === 'expense' && { backgroundColor: theme.card, borderColor: theme.accent, borderWidth: 1.5 },
            ]}
            onPress={() => handleModeChange('expense')}
          >
            <Text
              style={[
                styles.modeTabText,
                { color: mode === 'expense' ? theme.accent : theme.textSecondary, fontWeight: mode === 'expense' ? '800' : '600' },
              ]}
            >
              Expense
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.modeTab,
              mode === 'income' && { backgroundColor: theme.card, borderColor: theme.textPrimary, borderWidth: 1.5 },
            ]}
            onPress={() => handleModeChange('income')}
          >
            <Text
              style={[
                styles.modeTabText,
                { color: mode === 'income' ? theme.textPrimary : theme.textSecondary, fontWeight: mode === 'income' ? '800' : '600' },
              ]}
            >
              Income
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.modeTab,
              mode === 'financed' && { backgroundColor: theme.card, borderColor: theme.accent, borderWidth: 1.5 },
            ]}
            onPress={() => handleModeChange('financed')}
          >
            <Text
              style={[
                styles.modeTabText,
                { color: mode === 'financed' ? theme.accent : theme.textSecondary, fontWeight: mode === 'financed' ? '800' : '600' },
              ]}
            >
              Financed
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.modeTab,
              mode === 'quick' && { backgroundColor: theme.card, borderColor: theme.accent, borderWidth: 1.5 },
            ]}
            onPress={() => handleModeChange('quick')}
          >
            <Text
              style={[
                styles.modeTabText,
                { color: mode === 'quick' ? theme.accent : theme.textSecondary, fontWeight: mode === 'quick' ? '800' : '600' },
              ]}
            >
              ⚡ Quick
            </Text>
          </TouchableOpacity>
        </View>

        {/* --- QUICK TEXT MODE --- */}
        {isQuick ? (
          <View style={styles.quickModeContainer}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>
              Natural Language Input
            </Text>
            <View style={[styles.quickInputBox, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
              <TextInput
                style={[styles.quickTextInput, { color: theme.textPrimary }]}
                value={quickText}
                onChangeText={setQuickText}
                placeholder="e.g. coffee 150 or laptop 24000 6x"
                placeholderTextColor={theme.textMuted}
                autoFocus
              />
            </View>

            {/* Quick Parse Preview */}
            {parsed && parsed.amount && parsed.amount > 0 ? (
              <View style={[styles.parsedPreviewCard, { backgroundColor: theme.card, borderColor: theme.accent }]}>
                <View style={styles.parsedHeader}>
                  <Text style={[styles.parsedTitle, { color: theme.textSecondary }]}>
                    Parsed Entry:
                  </Text>
                  <Text style={[styles.parsedAmount, { color: theme.accent }]}>
                    {parsed.type === 'income' ? '+' : '-'}
                    {formatCurrency(parsed.amount, settings.currency)}
                  </Text>
                </View>

                <View style={styles.parsedDetails}>
                  <Text style={[styles.parsedDetailText, { color: theme.textPrimary }]}>
                    Category: {categories.find((c) => c.id === parsed.categoryId)?.name || 'Food'}
                  </Text>
                  {parsed.installmentsCount && (
                    <Text style={[styles.parsedDetailText, { color: theme.accent, fontWeight: '700' }]}>
                      Installments: {parsed.installmentsCount}x months
                    </Text>
                  )}
                </View>
              </View>
            ) : (
              <View style={[styles.quickExamplesBox, { backgroundColor: theme.cardLight, borderColor: theme.cardBorder }]}>
                <Text style={[styles.quickExTitle, { color: theme.textSecondary }]}>
                  Example shortcuts (tap to test):
                </Text>
                <View style={styles.exChipsRow}>
                  {['coffee 120', 'groceries 850 card', 'gas 1200 cash', 'salary 48000', 'phone 18000 6x'].map((ex) => (
                    <TouchableOpacity
                      key={ex}
                      style={[styles.exChip, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}
                      onPress={() => setQuickText(ex)}
                    >
                      <Text style={[styles.exChipText, { color: theme.textPrimary }]}>{ex}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}
          </View>
        ) : (
          /* --- MANUAL ENTRY MODE --- */
          <View>
            {/* Amount Box */}
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>
              {isFinanced ? 'Total Financed Amount' : 'Amount'}
            </Text>
            <View style={[styles.amountCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
              <Text style={[styles.currencyPrefix, { color: isIncome ? theme.textPrimary : theme.accent }]}>
                {settings.currency.symbol}
              </Text>
              <TextInput
                style={[
                  styles.amountInput,
                  { color: isIncome ? theme.textPrimary : theme.accent },
                ]}
                value={amount}
                onChangeText={setAmount}
                placeholder="0.00"
                placeholderTextColor={theme.textMuted}
                keyboardType="numeric"
              />
            </View>

            {/* Quick Add Chips */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.presetChipsRow}>
              {presetAmounts.map((p) => (
                <TouchableOpacity
                  key={p}
                  style={[styles.presetChip, { backgroundColor: theme.cardLight, borderColor: theme.cardBorder }]}
                  onPress={() => {
                    const curr = parseFloat(amount) || 0;
                    setAmount((curr + p).toString());
                  }}
                >
                  <Text style={[styles.presetChipText, { color: theme.textPrimary }]}>+{p}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Financed Installments Count */}
            {isFinanced && (
              <View style={styles.sectionMargin}>
                <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>
                  Number of Installments
                </Text>
                <View style={styles.installmentsRow}>
                  {[2, 3, 6, 9, 12, 18, 24].map((count) => (
                    <TouchableOpacity
                      key={count}
                      style={[
                        styles.instChip,
                        installmentsCount === count
                          ? { backgroundColor: theme.accent, borderColor: theme.accent }
                          : { backgroundColor: theme.card, borderColor: theme.cardBorder },
                      ]}
                      onPress={() => setInstallmentsCount(count)}
                    >
                      <Text
                        style={[
                          styles.instChipText,
                          { color: installmentsCount === count ? '#FFFFFF' : theme.textPrimary },
                        ]}
                      >
                        {count}x
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {numAmount > 0 && (
                  <View style={[styles.financedCalcCard, { backgroundColor: theme.cardLight, borderColor: theme.accent }]}>
                    <Text style={[styles.financedCalcText, { color: theme.textPrimary }]}>
                      Monthly: <Text style={{ color: theme.accent, fontWeight: '800' }}>{formatCurrency(monthlyInstallment, settings.currency)} / mo</Text> for {installmentsCount} months
                    </Text>
                  </View>
                )}
              </View>
            )}

            {/* Category Selector */}
            <Text style={[styles.fieldLabel, { color: theme.textSecondary, marginTop: 8 }]}>
              Category
            </Text>
            <View style={styles.categoryGrid}>
              {availableCategories.map((cat) => {
                const isSelected = cat.id === selectedCategoryId;
                return (
                  <TouchableOpacity
                    key={cat.id}
                    style={[
                      styles.categoryCard,
                      {
                        backgroundColor: isSelected ? theme.cardLight : theme.card,
                        borderColor: isSelected ? theme.accent : theme.cardBorder,
                        borderWidth: isSelected ? 2 : 1,
                      },
                    ]}
                    onPress={() => handleCategorySelect(cat.id)}
                  >
                    <CategoryIcon
                      name={cat.icon}
                      size={16}
                      color={isSelected ? theme.accent : theme.textSecondary}
                    />
                    <Text
                      style={[
                        styles.catNameText,
                        {
                          color: isSelected ? theme.textPrimary : theme.textSecondary,
                          fontWeight: isSelected ? '800' : '500',
                        },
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
              <View style={styles.sectionMargin}>
                <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>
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
                            backgroundColor: isSelected ? theme.accent : theme.card,
                            borderColor: isSelected ? theme.accent : theme.cardBorder,
                          },
                        ]}
                        onPress={() => setSelectedSubcategoryId(sub.id)}
                      >
                        <Text
                          style={[
                            styles.subcatChipText,
                            { color: isSelected ? '#FFFFFF' : theme.textPrimary, fontWeight: isSelected ? '700' : '500' },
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

            {/* Payment Account */}
            <Text style={[styles.fieldLabel, { color: theme.textSecondary, marginTop: 8 }]}>
              Account / Payment Method
            </Text>
            <View style={styles.accountsRow}>
              {paymentAccounts.map((acc) => {
                const isSelected = acc.id === selectedAccountId;
                return (
                  <TouchableOpacity
                    key={acc.id}
                    style={[
                      styles.accChip,
                      {
                        backgroundColor: isSelected ? theme.cardLight : theme.card,
                        borderColor: isSelected ? theme.accent : theme.cardBorder,
                        borderWidth: isSelected ? 2 : 1,
                      },
                    ]}
                    onPress={() => setSelectedAccountId(acc.id)}
                  >
                    <CategoryIcon name={acc.icon} size={15} color={isSelected ? theme.accent : theme.textSecondary} />
                    <Text
                      style={[
                        styles.accChipText,
                        { color: isSelected ? theme.textPrimary : theme.textSecondary, fontWeight: isSelected ? '800' : '500' },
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
              <View style={[styles.metaInputWrap, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
                <CalendarIcon size={15} color={theme.textMuted} />
                <TextInput
                  style={[styles.metaInput, { color: theme.textPrimary }]}
                  value={date}
                  onChangeText={setDate}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={theme.textMuted}
                />
              </View>

              <View style={[styles.metaInputWrap, { backgroundColor: theme.card, borderColor: theme.cardBorder, flex: 1.5 }]}>
                <TextInput
                  style={[styles.metaInput, { color: theme.textPrimary }]}
                  value={note}
                  onChangeText={setNote}
                  placeholder="Note (optional)"
                  placeholderTextColor={theme.textMuted}
                />
              </View>
            </View>
          </View>
        )}

        {/* Primary Save Button */}
        <TouchableOpacity
          style={[
            styles.saveButton,
            {
              backgroundColor:
                (isQuick && parsed && parsed.amount && parsed.amount > 0) || (!isQuick && numAmount > 0)
                  ? theme.accent
                  : theme.cardLight,
            },
          ]}
          onPress={handleSave}
          disabled={isQuick ? (!parsed || !parsed.amount || parsed.amount <= 0) : numAmount <= 0}
          activeOpacity={0.8}
        >
          <Text
            style={[
              styles.saveButtonText,
              {
                color:
                  (isQuick && parsed && parsed.amount && parsed.amount > 0) || (!isQuick && numAmount > 0)
                    ? '#FFFFFF'
                    : theme.textMuted,
              },
            ]}
          >
            {isQuick
              ? parsed && parsed.amount && parsed.amount > 0
                ? `Save Entry (${formatCurrency(parsed.amount, settings.currency)})`
                : 'Enter text to parse'
              : numAmount > 0
              ? isFinanced
                ? `Create Financed Plan (${formatCurrency(numAmount, settings.currency)})`
                : `Save ${isIncome ? 'Income' : 'Expense'} (${formatCurrency(numAmount, settings.currency)})`
              : 'Enter an amount'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollBody: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 60,
  },
  titleSection: {
    marginBottom: 10,
  },
  mainHeading: {
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  subHeading: {
    fontSize: 12,
    marginTop: 1,
  },
  successBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    gap: 8,
    marginBottom: 12,
  },
  successText: {
    fontSize: 12,
    fontWeight: '700',
  },
  modeSelector: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 12,
  },
  modeTab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  modeTabText: {
    fontSize: 12,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 5,
  },
  amountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 8,
  },
  currencyPrefix: {
    fontSize: 24,
    fontWeight: '800',
    marginRight: 6,
  },
  amountInput: {
    fontSize: 30,
    fontWeight: '900',
    minWidth: 120,
    textAlign: 'center',
  },
  presetChipsRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  presetChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
    marginRight: 5,
  },
  presetChipText: {
    fontSize: 11,
    fontWeight: '700',
  },
  sectionMargin: {
    marginBottom: 10,
  },
  installmentsRow: {
    flexDirection: 'row',
    gap: 5,
    marginBottom: 6,
  },
  instChip: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 6,
    alignItems: 'center',
    borderWidth: 1,
  },
  instChipText: {
    fontSize: 12,
    fontWeight: '800',
  },
  financedCalcCard: {
    padding: 8,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: 'center',
  },
  financedCalcText: {
    fontSize: 12,
    fontWeight: '600',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
    marginBottom: 10,
  },
  categoryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 6,
    gap: 5,
  },
  catNameText: {
    fontSize: 11,
  },
  subcatRow: {
    flexDirection: 'row',
  },
  subcatChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
    marginRight: 5,
  },
  subcatChipText: {
    fontSize: 11,
  },
  accountsRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 12,
  },
  accChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    gap: 4,
  },
  accChipText: {
    fontSize: 11,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 14,
  },
  metaInputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    height: 38,
    gap: 5,
  },
  metaInput: {
    flex: 1,
    fontSize: 12,
  },
  saveButton: {
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 20,
  },
  saveButtonText: {
    fontSize: 15,
    fontWeight: '900',
  },
  quickModeContainer: {
    marginBottom: 16,
  },
  quickInputBox: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    marginBottom: 10,
  },
  quickTextInput: {
    fontSize: 15,
    fontWeight: '700',
  },
  parsedPreviewCard: {
    padding: 12,
    borderRadius: 10,
    borderWidth: 1.5,
    marginBottom: 10,
  },
  parsedHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  parsedTitle: {
    fontSize: 11,
    fontWeight: '700',
  },
  parsedAmount: {
    fontSize: 18,
    fontWeight: '900',
  },
  parsedDetails: {
    gap: 3,
  },
  parsedDetailText: {
    fontSize: 11,
  },
  quickExamplesBox: {
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  quickExTitle: {
    fontSize: 10,
    fontWeight: '700',
    marginBottom: 6,
  },
  exChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
  },
  exChip: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
  },
  exChipText: {
    fontSize: 11,
    fontWeight: '600',
  },
});
