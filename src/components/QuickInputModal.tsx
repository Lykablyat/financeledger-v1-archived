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
import { parseQuickExpenseInput } from '../services/quickParser';
import { THEME } from '../constants/theme';
import { CategoryIcon } from './CategoryIcon';
import { formatCurrency } from '../utils/formatters';
import { getTodayString } from '../utils/dateUtils';
import { X, Zap, ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react-native';

interface QuickInputModalProps {
  visible: boolean;
  onClose: () => void;
}

export const QuickInputModal: React.FC<QuickInputModalProps> = ({
  visible,
  onClose,
}) => {
  const {
    categories,
    paymentAccounts,
    settings,
    addTransaction,
    addFinancedExpense,
  } = useFinanceStore();

  const theme = THEME[settings.theme];
  const [inputText, setInputText] = useState<string>('');

  useEffect(() => {
    if (visible) {
      setInputText('');
    }
  }, [visible]);

  const parsed = parseQuickExpenseInput(
    inputText,
    categories,
    paymentAccounts,
    settings.defaultPaymentAccountId
  );

  const matchedCat = categories.find((c) => c.id === parsed?.categoryId);
  const matchedSub = matchedCat?.subcategories?.find((s) => s.id === parsed?.subcategoryId);
  const matchedAcc = paymentAccounts.find((a) => a.id === parsed?.paymentAccountId);

  const handleQuickSubmit = async () => {
    if (!parsed || !parsed.amount || parsed.amount <= 0) return;

    if (parsed.installmentsCount && parsed.installmentsCount > 1 && parsed.type === 'expense') {
      // Add as financed expense
      await addFinancedExpense({
        title: parsed.note || matchedSub?.name || matchedCat?.name || 'Quick Financed Expense',
        totalAmount: parsed.amount,
        totalInstallments: parsed.installmentsCount,
        startDate: getTodayString(),
        categoryId: parsed.categoryId,
        subcategoryId: parsed.subcategoryId,
        paymentAccountId: parsed.paymentAccountId,
        notes: `Quick input: ${parsed.rawText}`,
      });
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
    }

    onClose();
  };

  const sampleShortcuts = [
    'coffee 150',
    'groceries 850 card',
    'gas 1200 cash',
    'lunch 320',
    'salary 48000',
    'laptop 24000 6x',
  ];

  return (
    <Modal
      visible={visible}
      animationType="fade"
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
            <View style={styles.headerTitleRow}>
              <View style={[styles.lightningBadge, { backgroundColor: '#F59E0B20' }]}>
                <Zap size={18} color="#F59E0B" />
              </View>
              <View>
                <Text style={[styles.modalTitle, { color: theme.textPrimary }]}>
                  Quick Input Widget
                </Text>
                <Text style={[styles.modalSubtitle, { color: theme.textMuted }]}>
                  Type naturally: item + amount + card/split
                </Text>
              </View>
            </View>

            <TouchableOpacity
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: theme.card }]}
            >
              <X size={18} color={theme.textSecondary} />
            </TouchableOpacity>
          </View>

          <View style={styles.body}>
            {/* Natural Text Input */}
            <View style={[styles.inputBox, { backgroundColor: theme.card, borderColor: '#F59E0B60' }]}>
              <TextInput
                style={[styles.quickTextInput, { color: theme.textPrimary }]}
                value={inputText}
                onChangeText={setInputText}
                placeholder="e.g. coffee 200 or laptop 18000 6x"
                placeholderTextColor={theme.textMuted}
                autoFocus={true}
                onSubmitEditing={handleQuickSubmit}
                returnKeyType="done"
              />
              {inputText.length > 0 && (
                <TouchableOpacity
                  onPress={() => setInputText('')}
                  style={styles.clearBtn}
                >
                  <X size={16} color={theme.textMuted} />
                </TouchableOpacity>
              )}
            </View>

            {/* Live Parsing Preview Card */}
            {parsed && parsed.amount && parsed.amount > 0 ? (
              <View style={[styles.previewCard, { backgroundColor: theme.card, borderColor: theme.cardBorderActive }]}>
                <View style={styles.previewHeader}>
                  <View style={styles.previewTag}>
                    <CheckCircle2 size={14} color={theme.income} />
                    <Text style={[styles.previewTagText, { color: theme.income }]}>
                      Detected Entry
                    </Text>
                  </View>

                  <Text
                    style={[
                      styles.previewAmount,
                      { color: parsed.type === 'income' ? theme.income : theme.expense },
                    ]}
                  >
                    {parsed.type === 'income' ? '+' : '-'}
                    {formatCurrency(parsed.amount, settings.currency)}
                  </Text>
                </View>

                {/* Details Breakdown */}
                <View style={styles.previewDetailsRow}>
                  {/* Category */}
                  {matchedCat && (
                    <View style={[styles.previewChip, { backgroundColor: `${matchedCat.color}20` }]}>
                      <CategoryIcon name={matchedCat.icon} size={14} color={matchedCat.color} />
                      <Text style={[styles.previewChipText, { color: matchedCat.color }]}>
                        {matchedSub ? `${matchedCat.name} > ${matchedSub.name}` : matchedCat.name}
                      </Text>
                    </View>
                  )}

                  {/* Payment Account */}
                  {matchedAcc && (
                    <View style={[styles.previewChip, { backgroundColor: `${matchedAcc.color}20` }]}>
                      <Text style={[styles.previewChipText, { color: matchedAcc.color }]}>
                        {matchedAcc.name}
                      </Text>
                    </View>
                  )}

                  {/* Installments */}
                  {parsed.installmentsCount && (
                    <View style={[styles.previewChip, { backgroundColor: theme.financingBg }]}>
                      <Sparkles size={12} color={theme.financing} />
                      <Text style={[styles.previewChipText, { color: theme.financing, fontWeight: '700' }]}>
                        {parsed.installmentsCount}x Installments
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            ) : (
              <View style={[styles.emptyPreview, { backgroundColor: theme.card }]}>
                <Text style={[styles.emptyPreviewText, { color: theme.textMuted }]}>
                  Try examples below or type anything like "gas 1200 card":
                </Text>
              </View>
            )}

            {/* Quick Shortcuts Suggestions */}
            <Text style={[styles.shortcutsTitle, { color: theme.textSecondary }]}>
              Fast Example Presets
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.shortcutsRow}>
              {sampleShortcuts.map((sc) => (
                <TouchableOpacity
                  key={sc}
                  style={[styles.scChip, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}
                  onPress={() => setInputText(sc)}
                >
                  <Text style={[styles.scChipText, { color: theme.textSecondary }]}>
                    {sc}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Action Footer */}
          <View style={[styles.footer, { borderTopColor: theme.cardBorder }]}>
            <TouchableOpacity
              style={[
                styles.submitButton,
                {
                  backgroundColor: parsed && parsed.amount && parsed.amount > 0 ? '#F59E0B' : theme.cardLight,
                },
              ]}
              onPress={handleQuickSubmit}
              disabled={!parsed || !parsed.amount || parsed.amount <= 0}
              activeOpacity={0.8}
            >
              <Text style={styles.submitButtonText}>
                {parsed && parsed.amount && parsed.amount > 0 ? 'Log Transaction' : 'Type to parse'}
              </Text>
              {parsed && parsed.amount && parsed.amount > 0 && (
                <ArrowRight size={18} color="#FFFFFF" />
              )}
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
    justifyContent: 'center',
    padding: 16,
  },
  modalCard: {
    borderRadius: 24,
    borderWidth: 1,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  lightningBadge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  modalSubtitle: {
    fontSize: 11,
  },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  body: {
    padding: 18,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1.5,
    marginBottom: 14,
  },
  quickTextInput: {
    flex: 1,
    fontSize: 17,
    fontWeight: '700',
  },
  clearBtn: {
    padding: 4,
  },
  previewCard: {
    padding: 14,
    borderRadius: 16,
    borderWidth: 1.5,
    marginBottom: 16,
  },
  previewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  previewTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  previewTagText: {
    fontSize: 12,
    fontWeight: '700',
  },
  previewAmount: {
    fontSize: 20,
    fontWeight: '900',
  },
  previewDetailsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  previewChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 5,
  },
  previewChipText: {
    fontSize: 11,
    fontWeight: '600',
  },
  emptyPreview: {
    padding: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyPreviewText: {
    fontSize: 12,
    textAlign: 'center',
  },
  shortcutsTitle: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  shortcutsRow: {
    flexDirection: 'row',
  },
  scChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    marginRight: 8,
  },
  scChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
  },
  submitButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 16,
    gap: 8,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
});
