import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Platform,
  StatusBar,
  KeyboardAvoidingView,
} from 'react-native';
import { Transaction } from '../types/finance';
import { useFinanceStore } from '../store/useFinanceStore';
import { THEME } from '../constants/theme';
import { TRANSLATIONS } from '../constants/translations';
import { CategoryIcon } from './CategoryIcon';
import {
  X,
  Calendar as CalendarIcon,
  MapPin,
  Check,
} from 'lucide-react-native';

interface EditTransactionModalProps {
  visible: boolean;
  transaction: Transaction | null;
  onClose: () => void;
  onSaved?: () => void;
}

export const EditTransactionModal: React.FC<EditTransactionModalProps> = ({
  visible,
  transaction,
  onClose,
  onSaved,
}) => {
  const {
    categories,
    paymentAccounts,
    locations,
    settings,
    updateTransaction,
  } = useFinanceStore();

  const theme = THEME[settings.theme];
  const t = TRANSLATIONS[settings.language || 'en'];

  const [amount, setAmount] = useState<string>('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState<string | undefined>(undefined);
  const [selectedAccountId, setSelectedAccountId] = useState<string>('');
  const [selectedLocationId, setSelectedLocationId] = useState<string | undefined>(undefined);
  const [date, setDate] = useState<string>('');
  const [note, setNote] = useState<string>('');

  useEffect(() => {
    if (transaction) {
      setAmount(transaction.amount.toString());
      setSelectedCategoryId(transaction.categoryId);
      setSelectedSubcategoryId(transaction.subcategoryId);
      setSelectedAccountId(transaction.paymentAccountId);
      setSelectedLocationId(transaction.locationId);
      setDate(transaction.date);
      setNote(transaction.note || '');
    }
  }, [transaction]);

  if (!transaction) return null;

  const isIncome = transaction.type === 'income';

  // Available categories based on transaction type
  const availableCategories = categories.filter((c) =>
    isIncome ? c.type === 'income' : c.type === 'expense'
  );

  const activeCategory = categories.find((c) => c.id === selectedCategoryId);

  // Available payment accounts (exclude credit card if income)
  const availableAccounts = paymentAccounts.filter((acc) => {
    if (isIncome) {
      return acc.type !== 'credit';
    }
    return true;
  });

  const handleCategorySelect = (catId: string) => {
    setSelectedCategoryId(catId);
    const cat = categories.find((c) => c.id === catId);
    setSelectedSubcategoryId(cat?.subcategories?.[0]?.id);
  };

  const handleSave = () => {
    const numAmount = parseFloat(amount);
    if (!numAmount || numAmount <= 0) return;

    const selectedLoc = locations.find((l) => l.id === selectedLocationId);

    updateTransaction({
      ...transaction,
      amount: numAmount,
      categoryId: selectedCategoryId,
      subcategoryId: selectedSubcategoryId,
      paymentAccountId: selectedAccountId,
      locationId: selectedLocationId,
      locationName: selectedLoc?.name,
      date: date.trim() || transaction.date,
      note: note.trim() || undefined,
    });

    onClose();
    if (onSaved) onSaved();
  };

  const statusBarPadding = Platform.OS === 'android' ? (StatusBar.currentHeight || 0) + 12 : 24;

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <KeyboardAvoidingView
        style={[styles.modalOverlay, { backgroundColor: 'rgba(0, 0, 0, 0.65)' }]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View
          style={[
            styles.modalContainer,
            { backgroundColor: theme.bg, borderColor: theme.cardBorder, paddingTop: statusBarPadding },
          ]}
        >
          {/* Top Bar */}
          <View style={[styles.modalHeader, { borderBottomColor: theme.cardBorder }]}>
            <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>
              {t.editTxTitle}
            </Text>
            <TouchableOpacity
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: theme.cardLight, borderColor: theme.cardBorder }]}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <X size={18} color={theme.textPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.modalContent}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Amount Field */}
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>
              {t.amountLabel}
            </Text>
            <View style={[styles.amountCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
              <Text style={[styles.amountCurrencyPrefix, { color: isIncome ? theme.textPrimary : theme.accent }]}>
                {settings.currency.symbol}
              </Text>
              <TextInput
                style={[styles.amountInput, { color: isIncome ? theme.textPrimary : theme.accent }]}
                value={amount}
                onChangeText={setAmount}
                placeholder="0.00"
                placeholderTextColor={theme.textMuted}
                keyboardType="decimal-pad"
              />
            </View>

            {/* Category Selector */}
            <Text style={[styles.fieldLabel, { color: theme.textSecondary, marginTop: 6 }]}>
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
                      size={15}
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
            <Text style={[styles.fieldLabel, { color: theme.textSecondary, marginTop: 6 }]}>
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
                    <CategoryIcon name={acc.icon} size={14} color={isSelected ? theme.accent : theme.textSecondary} />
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

            {/* Location Tag */}
            <Text style={[styles.fieldLabel, { color: theme.textSecondary, marginTop: 6 }]}>
              {t.locationLabel}
            </Text>
            <View style={styles.locationsRow}>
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
                    <MapPin size={11} color={isSelected ? theme.accent : theme.textSecondary} />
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

            {/* Save Changes Button */}
            <TouchableOpacity
              style={[styles.saveBtn, { backgroundColor: theme.accent }]}
              onPress={handleSave}
              activeOpacity={0.85}
            >
              <Check size={16} color="#FFFFFF" />
              <Text style={styles.saveBtnText}>{t.saveChangesBtn}</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalContainer: {
    maxHeight: '92%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 1,
    borderBottomWidth: 0,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: -0.3,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  modalContent: {
    paddingHorizontal: 20,
  },
  scrollContent: {
    paddingTop: 14,
    paddingBottom: 120,
    gap: 10,
  },
  fieldLabel: {
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  amountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  amountCurrencyPrefix: {
    fontSize: 22,
    fontWeight: '900',
    marginRight: 8,
  },
  amountInput: {
    flex: 1,
    fontSize: 26,
    fontWeight: '900',
    padding: 0,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  categoryCard: {
    width: '31%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 9,
    paddingHorizontal: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  catNameText: {
    fontSize: 11,
    flex: 1,
  },
  sectionMargin: {
    gap: 6,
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
    flexWrap: 'wrap',
    gap: 6,
  },
  accChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  accChipText: {
    fontSize: 11,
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
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
  },
  locChipText: {
    fontSize: 11,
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
  saveBtn: {
    flexDirection: 'row',
    height: 48,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
});
