import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Transaction } from '../types/finance';
import { useFinanceStore } from '../store/useFinanceStore';
import { THEME } from '../constants/theme';
import { TRANSLATIONS } from '../constants/translations';
import { CategoryIcon } from './CategoryIcon';
import { formatCurrency } from '../utils/formatters';
import { formatDisplayDate } from '../utils/dateUtils';
import { Trash2, Edit3, MapPin, Repeat } from 'lucide-react-native';

interface TransactionCardProps {
  transaction: Transaction;
  onEdit?: (transaction: Transaction) => void;
  onDelete?: (id: string) => void;
}

export const TransactionCard: React.FC<TransactionCardProps> = ({
  transaction,
  onEdit,
  onDelete,
}) => {
  const { categories, paymentAccounts, locations, settings } = useFinanceStore();
  const theme = THEME[settings.theme];
  const t = TRANSLATIONS[settings.language || 'en'];

  const category = categories.find((c) => c.id === transaction.categoryId) || {
    name: 'Unknown',
    icon: 'HelpCircle',
    color: '#111827',
    type: transaction.type,
    subcategories: [],
  };

  const subcategory = category.subcategories?.find(
    (s) => s.id === transaction.subcategoryId
  );

  const account = paymentAccounts.find(
    (a) => a.id === transaction.paymentAccountId
  ) || {
    name: 'Account',
    icon: 'CreditCard',
    color: '#111827',
  };

  const location = locations.find((l) => l.id === transaction.locationId);
  const locationName = transaction.locationName || location?.name;

  const isIncome = transaction.type === 'income';

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.card,
          borderColor: transaction.isFinanced ? theme.expenseBorder : theme.cardBorder,
        },
      ]}
    >
      {/* Icon */}
      <View
        style={[
          styles.iconWrapper,
          {
            backgroundColor: theme.cardLight,
            borderColor: theme.cardBorder,
          },
        ]}
      >
        <CategoryIcon
          name={category.icon}
          size={18}
          color={isIncome ? theme.textPrimary : theme.expense}
        />
      </View>

      {/* Info */}
      <View style={styles.content}>
        <View style={styles.topRow}>
          <Text style={[styles.title, { color: theme.textPrimary }]} numberOfLines={1}>
            {subcategory ? subcategory.name : category.name}
          </Text>
          <Text
            style={[
              styles.amount,
              { color: isIncome ? theme.textPrimary : theme.expense },
            ]}
          >
            {isIncome ? '+' : '-'}
            {formatCurrency(transaction.amount, settings.currency)}
          </Text>
        </View>

        <View style={styles.bottomRow}>
          <View style={styles.tagsContainer}>
            {/* Category / Subcategory Tag */}
            {subcategory && (
              <View style={[styles.tag, { backgroundColor: theme.cardLight }]}>
                <Text style={[styles.tagText, { color: theme.textSecondary }]}>
                  {category.name}
                </Text>
              </View>
            )}

            {/* Payment Account Tag */}
            <View style={[styles.tag, { backgroundColor: theme.cardLight }]}>
              <Text style={[styles.tagText, { color: theme.textSecondary }]}>
                {account.name}
              </Text>
            </View>

            {/* Location Tag */}
            {locationName ? (
              <View style={[styles.tag, { backgroundColor: theme.cardLight, flexDirection: 'row', alignItems: 'center', gap: 3 }]}>
                <MapPin size={9} color={theme.accent} />
                <Text style={[styles.tagText, { color: theme.textPrimary, fontWeight: '700' }]}>
                  {locationName}
                </Text>
              </View>
            ) : null}

            {/* Recurring Salary / Monthly Badge */}
            {transaction.isRecurring && (
              <View
                style={[
                  styles.tag,
                  {
                    backgroundColor: theme.cardLight,
                    borderColor: theme.accent,
                    borderWidth: 1,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 3,
                  },
                ]}
              >
                <Repeat size={9} color={theme.accent} />
                <Text style={[styles.tagText, { color: theme.accent, fontWeight: '800' }]}>
                  {t.recurringBadge}
                </Text>
              </View>
            )}

            {/* Financed Installment Badge */}
            {transaction.isFinanced && (
              <View
                style={[
                  styles.tag,
                  {
                    backgroundColor: theme.expenseBg,
                    borderColor: theme.expenseBorder,
                    borderWidth: 1,
                  },
                ]}
              >
                <Text style={[styles.tagText, { color: theme.expense, fontWeight: '700' }]}>
                  {transaction.installmentNumber && transaction.totalInstallments
                    ? `Installment ${transaction.installmentNumber}/${transaction.totalInstallments}`
                    : 'Financed'}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.dateAndActions}>
            <Text style={[styles.dateText, { color: theme.textMuted }]}>
              {formatDisplayDate(transaction.date, settings.language)}
            </Text>

            {/* Action Buttons: Edit and Delete */}
            <View style={styles.actionButtonsRow}>
              {onEdit && (
                <TouchableOpacity
                  onPress={() => onEdit(transaction)}
                  style={styles.actionBtn}
                  hitSlop={{ top: 10, bottom: 10, left: 6, right: 6 }}
                >
                  <Edit3 size={13} color={theme.textSecondary} />
                </TouchableOpacity>
              )}

              {onDelete && (
                <TouchableOpacity
                  onPress={() => onDelete(transaction.id)}
                  style={styles.actionBtn}
                  hitSlop={{ top: 10, bottom: 10, left: 6, right: 6 }}
                >
                  <Trash2 size={13} color={theme.textMuted} />
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>

        {/* Note if available */}
        {transaction.note && transaction.note.length > 0 && (
          <Text
            style={[styles.noteText, { color: theme.textSecondary }]}
            numberOfLines={1}
          >
            {transaction.note}
          </Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 8,
  },
  iconWrapper: {
    width: 38,
    height: 38,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    marginRight: 10,
  },
  content: {
    flex: 1,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 3,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    flex: 1,
    marginRight: 8,
  },
  amount: {
    fontSize: 14,
    fontWeight: '800',
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tagsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 4,
  },
  tag: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  tagText: {
    fontSize: 10,
    fontWeight: '600',
  },
  dateAndActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dateText: {
    fontSize: 10,
  },
  actionButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actionBtn: {
    padding: 3,
  },
  noteText: {
    fontSize: 11,
    marginTop: 3,
    fontStyle: 'italic',
  },
});
