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
import { TRANSLATIONS } from '../constants/translations';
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
  const t = TRANSLATIONS[settings.language || 'en'];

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

  const handleSave = () => {
    if (isQuick) {
      if (!parsed || !parsed.amount || parsed.amount <= 0) return;

      if (parsed.installmentsCount && parsed.installmentsCount > 1 && parsed.type === 'expense') {
        addFinancedExpense({
          title: parsed.note || 'Quick Financed Expense',
          totalAmount: parsed.amount,
          totalInstallments: parsed.installmentsCount,
          startDate: getTodayString(),
          categoryId: parsed.categoryId,
          subcategoryId: parsed.subcategoryId,
          paymentAccountId: parsed.paymentAccountId,
          notes: `Quick: ${parsed.rawText}`,
        });
        setSuccessBanner(`${t.financingSavedBanner} (${formatCurrency(parsed.amount, settings.currency)})`);
      } else {
        addTransaction({
          type: parsed.type,
          amount: parsed.amount,
          categoryId: parsed.categoryId,
          subcategoryId: parsed.subcategoryId,
          paymentAccountId: parsed.paymentAccountId,
          date: getTodayString(),
          note: parsed.note,
        });
        setSuccessBanner(`${t.txSavedBanner} (${formatCurrency(parsed.amount, settings.currency)})`);
      }

      setQuickText('');
      setTimeout(() => setSuccessBanner(null), 3000);
      return;
    }

    if (numAmount <= 0) return;

    if (isFinanced) {
      addFinancedExpense({
        title: note.trim() || activeCategory?.name || 'Financed Expense',
        totalAmount: numAmount,
        totalInstallments: installmentsCount,
        startDate: date,
        categoryId: selectedCategoryId,
        subcategoryId: selectedSubcategoryId,
        paymentAccountId: selectedAccountId,
        notes: note.trim() || undefined,
      });
      setSuccessBanner(`${t.financingSavedBanner} (${formatCurrency(numAmount, settings.currency)})`);
    } else {
      addTransaction({
        type: isIncome ? 'income' : 'expense',
        amount: numAmount,
        categoryId: selectedCategoryId,
        subcategoryId: selectedSubcategoryId,
        paymentAccountId: selectedAccountId,
        date,
        note: note.trim() || undefined,
      });
      setSuccessBanner(`${t.txSavedBanner} (${formatCurrency(numAmount, settings.currency)})`);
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
            {t.newEntryTitle}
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
              {t.typeExpense}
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
              {t.typeIncome}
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
              {t.typeFinanced}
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
              ⚡ {t.typeQuick}
            </Text>
          </TouchableOpacity>
        </View>

        {/* --- QUICK TEXT MODE --- */}
        {isQuick ? (
          <View style={styles.quickModeContainer}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>
              {t.quickTitle}
            </Text>
            <View style={[styles.quickInputBox, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
              <TextInput
                style={[styles.quickTextInput, { color: theme.textPrimary }]}
                value={quickText}
                onChangeText={setQuickText}
                placeholder={t.quickPlaceholder}
                placeholderTextColor={theme.textMuted}
                autoFocus
              />
            </View>

            {/* Quick Parse Preview */}
            {parsed && parsed.amount && parsed.amount > 0 ? (
              <View style={[styles.parsedPreviewCard, { backgroundColor: theme.card, borderColor: theme.accent }]}>
                <View style={styles.parsedHeader}>
                  <Text style={[styles.parsedTitle, { color: theme.textSecondary }]}>
                    {t.quickParsedSuccess}
                  </Text>
                  <Text style={[styles.parsedAmount, { color: theme.accent }]}>
                    {parsed.type === 'income' ? '+' : '-'}
                    {formatCurrency(parsed.amount, settings.currency)}
                  </Text>
                </View>

                <View style={styles.parsedDetails}>
                  <Text style={[styles.parsedDetailText, { color: theme.textPrimary }]}>
                    {t.categoryLabel}: {categories.find((c) => c.id === parsed.categoryId)?.name || 'Food'}
                  </Text>
                  {parsed.installmentsCount && (
                    <Text style={[styles.parsedDetailText, { color: theme.accent, fontWeight: '700' }]}>
                      {t.installmentsLabel}: {parsed.installmentsCount}x
                    </Text>
                  )}
                </View>
              </View>
            ) : (
              <View style={[styles.quickExamplesBox, { backgroundColor: theme.cardLight, borderColor: theme.cardBorder }]}>
                <Text style={[styles.quickExTitle, { color: theme.textSecondary }]}>
                  {settings.language === 'tr' ? 'Örnek kısayollar (dokunarak deneyin):' : 'Example shortcuts (tap to test):'}
                </Text>
                <View style={styles.exChipsRow}>
                  {(settings.language === 'tr'
                    ? ['kahve 120 kart', 'market 850 nakit', 'benzin 1500', 'maaş 55000', 'telefon 24000 6x']
                    : ['coffee 120', 'groceries 850 card', 'gas 1200 cash', 'salary 48000', 'phone 18000 6x']
                  ).map((ex) => (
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
              {isFinanced ? t.totalAmountLabel : t.amountLabel}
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
                placeholder={t.amountPlaceholder}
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
                  {t.installmentsLabel}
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
                      {t.monthlyAmountLabel}: <Text style={{ color: theme.accent, fontWeight: '800' }}>{formatCurrency(monthlyInstallment, settings.currency)}</Text> ({installmentsCount} {t.installmentCountSuffix})
                    </Text>
                  </View>
                )}
              </View>
            )}

            {/* Category Selector */}
            <Text style={[styles.fieldLabel, { color: theme.textSecondary, marginTop: 8 }]}>
              {t.categoryLabel}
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
                  {t.subcategoryLabel}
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
              {t.paymentMethodLabel}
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
                  placeholder={t.notePlaceholder}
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
                ? `${t.saveTransactionBtn} (${formatCurrency(parsed.amount, settings.currency)})`
                : t.parseAndFillBtn
              : numAmount > 0
              ? isFinanced
                ? `${t.saveFinancingBtn} (${formatCurrency(numAmount, settings.currency)})`
                : `${t.saveTransactionBtn} (${formatCurrency(numAmount, settings.currency)})`
              : t.saveTransactionBtn}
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
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 4,
  },
  financedCalcText: {
    fontSize: 12,
    textAlign: 'center',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  categoryCard: {
    width: '31.8%',
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 8,
    alignItems: 'center',
    gap: 4,
  },
  catNameText: {
    fontSize: 11,
    textAlign: 'center',
  },
  subcatRow: {
    flexDirection: 'row',
  },
  subcatChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    marginRight: 6,
  },
  subcatChipText: {
    fontSize: 11,
  },
  accountsRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 10,
  },
  accChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 8,
    borderRadius: 8,
  },
  accChipText: {
    fontSize: 11,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  metaInputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 10,
  },
  metaInput: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
  },
  saveButton: {
    height: 48,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
  },
  saveButtonText: {
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  quickModeContainer: {
    gap: 10,
  },
  quickInputBox: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 12,
  },
  quickTextInput: {
    fontSize: 14,
    minHeight: 50,
  },
  parsedPreviewCard: {
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    gap: 6,
  },
  parsedHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  parsedTitle: {
    fontSize: 12,
    fontWeight: '700',
  },
  parsedAmount: {
    fontSize: 18,
    fontWeight: '900',
  },
  parsedDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  parsedDetailText: {
    fontSize: 12,
  },
  quickExamplesBox: {
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    gap: 8,
  },
  quickExTitle: {
    fontSize: 11,
    fontWeight: '700',
  },
  exChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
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
