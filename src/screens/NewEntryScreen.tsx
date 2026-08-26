import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Switch,
} from 'react-native';
import { useFinanceStore } from '../store/useFinanceStore';
import { THEME } from '../constants/theme';
import { TRANSLATIONS } from '../constants/translations';
import { CategoryIcon } from '../components/CategoryIcon';
import { parseQuickExpenseInput } from '../services/quickParser';
import { formatCurrency } from '../utils/formatters';
import { getTodayString, getMonthYearString } from '../utils/dateUtils';
import {
  CheckCircle2,
  Calendar as CalendarIcon,
  MapPin,
  Plus,
  Repeat,
  X,
  Check,
} from 'lucide-react-native';

type EntryMode = 'expense' | 'income' | 'financed' | 'quick';

export const NewEntryScreen: React.FC = () => {
  const {
    categories,
    paymentAccounts,
    locations,
    settings,
    addTransaction,
    addFinancedExpense,
    addRecurringIncome,
    addLocation,
  } = useFinanceStore();

  const theme = THEME[settings.theme];
  const t = TRANSLATIONS[settings.language || 'en'];

  const [mode, setMode] = useState<EntryMode>('expense');
  const [amount, setAmount] = useState<string>('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('exp-food');
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState<string | undefined>('sub-exp-food-coffee');
  const [selectedAccountId, setSelectedAccountId] = useState<string>(settings.defaultPaymentAccountId || 'acc-credit');
  const [selectedLocationId, setSelectedLocationId] = useState<string | undefined>(undefined);
  const [date, setDate] = useState<string>(getTodayString());
  const [note, setNote] = useState<string>('');

  // Salary / Recurring specific
  const [paymentDay, setPaymentDay] = useState<string>('15');
  const [startMonth, setStartMonth] = useState<string>(getMonthYearString());
  const [endMonth, setEndMonth] = useState<string>('');
  const [isIndefinite, setIsIndefinite] = useState<boolean>(true);

  // New location inline input
  const [showAddLocation, setShowAddLocation] = useState<boolean>(false);
  const [newLocationName, setNewLocationName] = useState<string>('');

  // Financing specific
  const [installmentsCount, setInstallmentsCount] = useState<number>(6);

  // Quick text specific
  const [quickText, setQuickText] = useState<string>('');

  // Success message state
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  const isIncome = mode === 'income';
  const isFinanced = mode === 'financed';
  const isQuick = mode === 'quick';
  const isSalary = isIncome && selectedCategoryId === 'inc-salary';

  // Ensure payment account validity when mode changes
  useEffect(() => {
    if (isIncome) {
      const currentAcc = paymentAccounts.find((a) => a.id === selectedAccountId);
      if (currentAcc?.type === 'credit') {
        const nonCredit = paymentAccounts.find((a) => a.type !== 'credit');
        if (nonCredit) {
          setSelectedAccountId(nonCredit.id);
        }
      }
    }
  }, [mode, isIncome, selectedAccountId, paymentAccounts]);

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
      const nonCredit = paymentAccounts.find((a) => a.type !== 'credit');
      if (nonCredit) {
        setSelectedAccountId(nonCredit.id);
      }
    } else if (newMode === 'expense' || newMode === 'financed') {
      const expCats = categories.filter((c) => c.type === 'expense');
      if (expCats.length > 0) {
        setSelectedCategoryId(expCats[0].id);
        setSelectedSubcategoryId(expCats[0].subcategories?.[0]?.id);
      }
      setSelectedAccountId(settings.defaultPaymentAccountId || 'acc-credit');
    }
  };

  const handleCategorySelect = (catId: string) => {
    setSelectedCategoryId(catId);
    const cat = categories.find((c) => c.id === catId);
    setSelectedSubcategoryId(cat?.subcategories?.[0]?.id);
  };

  const handleCreateLocation = () => {
    if (!newLocationName.trim()) return;
    const loc = addLocation(newLocationName.trim());
    setSelectedLocationId(loc.id);
    setNewLocationName('');
    setShowAddLocation(false);
  };

  // Available categories based on mode
  const availableCategories = categories.filter((c) =>
    mode === 'income' ? c.type === 'income' : c.type === 'expense'
  );

  const activeCategory = categories.find((c) => c.id === selectedCategoryId);

  // Available payment accounts (exclude credit card on income)
  const availableAccounts = paymentAccounts.filter((acc) => {
    if (isIncome) {
      return acc.type !== 'credit';
    }
    return true;
  });

  const numAmount = parseFloat(amount) || 0;
  const monthlyInstallment = isFinanced && installmentsCount > 0 ? numAmount / installmentsCount : 0;

  const selectedLoc = locations.find((l) => l.id === selectedLocationId);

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
          locationId: selectedLocationId,
          locationName: selectedLoc?.name,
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
          locationId: selectedLocationId,
          locationName: selectedLoc?.name,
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

    if (isSalary) {
      // Save monthly recurring salary
      const parsedDay = Math.min(31, Math.max(1, parseInt(paymentDay, 10) || 15));
      addRecurringIncome({
        title: note.trim() || activeCategory?.name || 'Salary',
        amount: numAmount,
        categoryId: selectedCategoryId,
        subcategoryId: selectedSubcategoryId,
        paymentAccountId: selectedAccountId,
        paymentDay: parsedDay,
        startMonth: startMonth.trim() || getMonthYearString(),
        endMonth: isIndefinite ? undefined : endMonth.trim() || undefined,
        isIndefinite,
        locationId: selectedLocationId,
        locationName: selectedLoc?.name,
        note: note.trim() || undefined,
      });

      setSuccessBanner(`${t.salaryRecurringNote} ${parsedDay} (${formatCurrency(numAmount, settings.currency)})`);
    } else if (isFinanced) {
      addFinancedExpense({
        title: note.trim() || activeCategory?.name || 'Financed Expense',
        totalAmount: numAmount,
        totalInstallments: installmentsCount,
        startDate: date,
        categoryId: selectedCategoryId,
        subcategoryId: selectedSubcategoryId,
        paymentAccountId: selectedAccountId,
        locationId: selectedLocationId,
        locationName: selectedLoc?.name,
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
        locationId: selectedLocationId,
        locationName: selectedLoc?.name,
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
      style={{ flex: 1, backgroundColor: theme.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.scrollBody}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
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

                <View style={styles.parsedDetailsGrid}>
                  <View style={styles.parsedItem}>
                    <Text style={[styles.parsedItemLabel, { color: theme.textMuted }]}>{t.categoryLabel}</Text>
                    <Text style={[styles.parsedItemValue, { color: theme.textPrimary }]}>
                      {categories.find((c) => c.id === parsed.categoryId)?.name || 'Category'}
                    </Text>
                  </View>

                  <View style={styles.parsedItem}>
                    <Text style={[styles.parsedItemLabel, { color: theme.textMuted }]}>{t.paymentMethodLabel}</Text>
                    <Text style={[styles.parsedItemValue, { color: theme.textPrimary }]}>
                      {paymentAccounts.find((a) => a.id === parsed.paymentAccountId)?.name || 'Account'}
                    </Text>
                  </View>
                </View>
              </View>
            ) : null}

            {/* Quick Preset Buttons */}
            <View style={styles.presetChipsSection}>
              <Text style={[styles.presetChipsTitle, { color: theme.textMuted }]}>
                {settings.language === 'tr' ? 'Hızlı Örnekler (Dokunarak Deneyin)' : 'Quick Presets (Tap to Try)'}:
              </Text>
              <View style={styles.presetChipsRow}>
                {(settings.language === 'tr'
                  ? [
                      'kahve 120 kart',
                      'market 850 nakit',
                      'benzin 1500',
                      'kira 18000 havale',
                      'maaş 55000',
                    ]
                  : [
                      'coffee 5.50 card',
                      'groceries 45 cash',
                      'gas 60',
                      'salary 4500',
                    ]
                ).map((phrase) => (
                  <TouchableOpacity
                    key={phrase}
                    style={[styles.presetChip, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}
                    onPress={() => setQuickText(phrase)}
                  >
                    <Text style={[styles.presetChipText, { color: theme.textPrimary }]}>{phrase}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <TouchableOpacity
              style={[
                styles.primarySubmitBtn,
                { backgroundColor: parsed && parsed.amount && parsed.amount > 0 ? theme.accent : theme.cardLight },
              ]}
              onPress={handleSave}
              disabled={!parsed || !parsed.amount || parsed.amount <= 0}
            >
              <Text
                style={[
                  styles.primarySubmitText,
                  { color: parsed && parsed.amount && parsed.amount > 0 ? '#FFFFFF' : theme.textMuted },
                ]}
              >
                {t.saveTransactionBtn}
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          /* --- STANDARD / FINANCED FORM --- */
          <View style={styles.standardForm}>
            {/* Amount Card */}
            <View style={[styles.amountCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
              <Text style={[styles.amountCurrencyPrefix, { color: isIncome ? theme.textPrimary : theme.accent }]}>
                {settings.currency.symbol}
              </Text>
              <TextInput
                style={[styles.amountInput, { color: isIncome ? theme.textPrimary : theme.accent }]}
                value={amount}
                onChangeText={setAmount}
                placeholder={t.amountPlaceholder}
                placeholderTextColor={theme.textMuted}
                keyboardType="decimal-pad"
              />
            </View>

            {/* Quick Amount Chips */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.amountChipsRow}>
              {presetAmounts.map((val) => (
                <TouchableOpacity
                  key={val}
                  style={[styles.amountChip, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}
                  onPress={() => setAmount(val.toString())}
                >
                  <Text style={[styles.amountChipText, { color: theme.textPrimary }]}>
                    +{val}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Financing Installments Selector */}
            {isFinanced && (
              <View style={styles.sectionMargin}>
                <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>
                  {t.installmentsLabel}
                </Text>
                <View style={styles.installmentsRow}>
                  {[3, 6, 9, 12, 18, 24].map((count) => (
                    <TouchableOpacity
                      key={count}
                      style={[
                        styles.installmentBtn,
                        {
                          backgroundColor: installmentsCount === count ? theme.accent : theme.card,
                          borderColor: installmentsCount === count ? theme.accent : theme.cardBorder,
                        },
                      ]}
                      onPress={() => setInstallmentsCount(count)}
                    >
                      <Text
                        style={[
                          styles.installmentBtnText,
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

            {/* Subcategories (if not Salary) */}
            {!isSalary && activeCategory && activeCategory.subcategories && activeCategory.subcategories.length > 0 && (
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

            {/* SALARY RECURRING SCHEDULE SPECIFIC FIELDS */}
            {isSalary ? (
              <View style={[styles.salaryScheduleCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
                <View style={styles.salaryHeaderRow}>
                  <Repeat size={16} color={theme.accent} />
                  <Text style={[styles.salaryHeaderTitle, { color: theme.textPrimary }]}>
                    {t.salaryPaymentDay}
                  </Text>
                </View>

                {/* Payment Day (1-31) */}
                <View style={styles.paymentDayRow}>
                  <TextInput
                    style={[styles.paymentDayInput, { color: theme.textPrimary, backgroundColor: theme.cardLight, borderColor: theme.cardBorder }]}
                    value={paymentDay}
                    onChangeText={setPaymentDay}
                    placeholder={t.salaryPaymentDayPlaceholder}
                    placeholderTextColor={theme.textMuted}
                    keyboardType="number-pad"
                    maxLength={2}
                  />
                  <Text style={[styles.paymentDayHint, { color: theme.textSecondary }]}>
                    {settings.language === 'tr' ? 'Her ayın bu gününde maaş işlenir' : 'Paid monthly on this anchor day'}
                  </Text>
                </View>

                {/* Start Month */}
                <View style={styles.monthRangeRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.miniFieldLabel, { color: theme.textMuted }]}>
                      {t.salaryStartMonth}
                    </Text>
                    <TextInput
                      style={[styles.monthInput, { color: theme.textPrimary, backgroundColor: theme.cardLight, borderColor: theme.cardBorder }]}
                      value={startMonth}
                      onChangeText={setStartMonth}
                      placeholder="YYYY-MM"
                      placeholderTextColor={theme.textMuted}
                    />
                  </View>

                  {!isIndefinite && (
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.miniFieldLabel, { color: theme.textMuted }]}>
                        {t.salaryEndMonth}
                      </Text>
                      <TextInput
                        style={[styles.monthInput, { color: theme.textPrimary, backgroundColor: theme.cardLight, borderColor: theme.cardBorder }]}
                        value={endMonth}
                        onChangeText={setEndMonth}
                        placeholder="YYYY-MM"
                        placeholderTextColor={theme.textMuted}
                      />
                    </View>
                  )}
                </View>

                {/* Indefinite Toggle Switch */}
                <View style={styles.indefiniteRow}>
                  <Text style={[styles.indefiniteText, { color: theme.textPrimary }]}>
                    {t.salaryIndefinite}
                  </Text>
                  <Switch
                    value={isIndefinite}
                    onValueChange={setIsIndefinite}
                    trackColor={{ false: '#E5E7EB', true: theme.accent }}
                    thumbColor={isIndefinite ? '#FFFFFF' : '#F9FAFB'}
                  />
                </View>
              </View>
            ) : null}

            {/* Payment Account (Excluded credit card if income) */}
            <Text style={[styles.fieldLabel, { color: theme.textSecondary, marginTop: 8 }]}>
              {t.paymentMethodLabel}
            </Text>
            <View style={styles.accountsRow}>
              {availableAccounts.map((acc) => {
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

            {/* Location Tagging Section */}
            <Text style={[styles.fieldLabel, { color: theme.textSecondary, marginTop: 8 }]}>
              {t.locationLabel}
            </Text>
            <View style={styles.locationsRow}>
              {/* No Location / Clear */}
              <TouchableOpacity
                style={[
                  styles.locChip,
                  {
                    backgroundColor: !selectedLocationId ? theme.accent : theme.card,
                    borderColor: !selectedLocationId ? theme.accent : theme.cardBorder,
                  },
                ]}
                onPress={() => setSelectedLocationId(undefined)}
              >
                <Text
                  style={[
                    styles.locChipText,
                    { color: !selectedLocationId ? '#FFFFFF' : theme.textSecondary, fontWeight: '700' },
                  ]}
                >
                  {t.noLocation}
                </Text>
              </TouchableOpacity>

              {/* User Created Locations */}
              {locations.map((loc) => {
                const isSelected = loc.id === selectedLocationId;
                return (
                  <TouchableOpacity
                    key={loc.id}
                    style={[
                      styles.locChip,
                      {
                        backgroundColor: isSelected ? theme.cardLight : theme.card,
                        borderColor: isSelected ? theme.accent : theme.cardBorder,
                        borderWidth: isSelected ? 2 : 1,
                      },
                    ]}
                    onPress={() => setSelectedLocationId(loc.id)}
                  >
                    <MapPin size={12} color={isSelected ? theme.accent : theme.textSecondary} />
                    <Text
                      style={[
                        styles.locChipText,
                        { color: isSelected ? theme.textPrimary : theme.textSecondary, fontWeight: isSelected ? '800' : '600' },
                      ]}
                    >
                      {loc.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}

              {/* Add New Location Button */}
              {showAddLocation ? (
                <View style={[styles.inlineAddLocRow, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
                  <TextInput
                    style={[styles.inlineLocInput, { color: theme.textPrimary, backgroundColor: theme.cardLight }]}
                    value={newLocationName}
                    onChangeText={setNewLocationName}
                    placeholder={t.locationNamePlaceholder}
                    placeholderTextColor={theme.textMuted}
                    autoFocus
                  />
                  <TouchableOpacity style={[styles.inlineLocBtn, { backgroundColor: theme.accent }]} onPress={handleCreateLocation}>
                    <Check size={14} color="#FFFFFF" />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.inlineLocBtn} onPress={() => setShowAddLocation(false)}>
                    <X size={14} color={theme.textSecondary} />
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity
                  style={[styles.addLocBtn, { borderColor: theme.cardBorder }]}
                  onPress={() => setShowAddLocation(true)}
                >
                  <Plus size={13} color={theme.accent} />
                  <Text style={[styles.addLocBtnText, { color: theme.accent }]}>{t.addLocationBtn}</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Date & Note Inputs (If not recurring salary) */}
            {!isSalary && (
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
            )}

            {isSalary && (
              <View style={[styles.metaInputWrap, { backgroundColor: theme.card, borderColor: theme.cardBorder, marginTop: 10 }]}>
                <TextInput
                  style={[styles.metaInput, { color: theme.textPrimary }]}
                  value={note}
                  onChangeText={setNote}
                  placeholder={t.notePlaceholder}
                  placeholderTextColor={theme.textMuted}
                />
              </View>
            )}

            {/* Submit Button */}
            <TouchableOpacity
              style={[
                styles.primarySubmitBtn,
                { backgroundColor: numAmount > 0 ? (isIncome ? theme.textPrimary : theme.accent) : theme.cardLight },
              ]}
              onPress={handleSave}
              disabled={numAmount <= 0}
            >
              <Text
                style={[
                  styles.primarySubmitText,
                  { color: numAmount > 0 ? '#FFFFFF' : theme.textMuted },
                ]}
              >
                {t.saveTransactionBtn}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  scrollBody: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 220, // Ample room for soft keyboard
    gap: 12,
  },
  titleSection: {
    marginBottom: 4,
  },
  mainHeading: {
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  successBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  successText: {
    fontSize: 13,
    fontWeight: '700',
  },
  modeSelector: {
    flexDirection: 'row',
    borderRadius: 10,
    borderWidth: 1,
    padding: 3,
  },
  modeTab: {
    flex: 1,
    paddingVertical: 9,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  modeTabText: {
    fontSize: 12,
  },
  standardForm: {
    gap: 10,
  },
  amountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  amountCurrencyPrefix: {
    fontSize: 24,
    fontWeight: '900',
    marginRight: 8,
  },
  amountInput: {
    flex: 1,
    fontSize: 32,
    fontWeight: '900',
    padding: 0,
  },
  amountChipsRow: {
    flexDirection: 'row',
  },
  amountChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    marginRight: 6,
  },
  amountChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  fieldLabel: {
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  sectionMargin: {
    gap: 8,
  },
  installmentsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  installmentBtn: {
    flex: 1,
    paddingVertical: 9,
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
  },
  installmentBtnText: {
    fontSize: 13,
    fontWeight: '800',
  },
  financedCalcCard: {
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
  },
  financedCalcText: {
    fontSize: 12,
    fontWeight: '600',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryCard: {
    width: '31%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  catNameText: {
    fontSize: 11,
    flex: 1,
  },
  subcatRow: {
    flexDirection: 'row',
  },
  subcatChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    marginRight: 6,
  },
  subcatChipText: {
    fontSize: 12,
  },
  salaryScheduleCard: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
  },
  salaryHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  salaryHeaderTitle: {
    fontSize: 12,
    fontWeight: '800',
  },
  paymentDayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  paymentDayInput: {
    width: 60,
    height: 42,
    borderRadius: 8,
    borderWidth: 1,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '800',
  },
  paymentDayHint: {
    fontSize: 12,
    flex: 1,
  },
  monthRangeRow: {
    flexDirection: 'row',
    gap: 10,
  },
  miniFieldLabel: {
    fontSize: 10,
    fontWeight: '700',
    marginBottom: 4,
  },
  monthInput: {
    height: 38,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 10,
    fontSize: 13,
    fontWeight: '600',
  },
  indefiniteRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  indefiniteText: {
    fontSize: 13,
    fontWeight: '700',
  },
  accountsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  accChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 8,
    borderWidth: 1,
  },
  accChipText: {
    fontSize: 12,
  },
  locationsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    alignItems: 'center',
  },
  locChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
  },
  locChipText: {
    fontSize: 11,
  },
  addLocBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  addLocBtnText: {
    fontSize: 11,
    fontWeight: '700',
  },
  inlineAddLocRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    padding: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  inlineLocInput: {
    width: 110,
    height: 30,
    paddingHorizontal: 6,
    fontSize: 11,
    borderRadius: 4,
  },
  inlineLocBtn: {
    padding: 5,
    borderRadius: 4,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  metaInputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 10,
    height: 42,
    gap: 6,
  },
  metaInput: {
    flex: 1,
    fontSize: 13,
    padding: 0,
  },
  primarySubmitBtn: {
    height: 50,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  primarySubmitText: {
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  quickModeContainer: {
    gap: 12,
  },
  quickInputBox: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
  },
  quickTextInput: {
    fontSize: 15,
    lineHeight: 22,
    minHeight: 60,
    textAlignVertical: 'top',
  },
  parsedPreviewCard: {
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    gap: 8,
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
    fontSize: 16,
    fontWeight: '900',
  },
  parsedDetailsGrid: {
    flexDirection: 'row',
    gap: 16,
  },
  parsedItem: {
    gap: 2,
  },
  parsedItemLabel: {
    fontSize: 10,
    fontWeight: '600',
  },
  parsedItemValue: {
    fontSize: 12,
    fontWeight: '800',
  },
  presetChipsSection: {
    gap: 6,
  },
  presetChipsTitle: {
    fontSize: 11,
    fontWeight: '700',
  },
  presetChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  presetChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
  },
  presetChipText: {
    fontSize: 11,
    fontWeight: '600',
  },
});
