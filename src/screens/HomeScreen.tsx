import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { Transaction } from '../types/finance';
import { useFinanceStore } from '../store/useFinanceStore';
import { THEME } from '../constants/theme';
import { TRANSLATIONS } from '../constants/translations';
import { StatCard } from '../components/StatCard';
import { TransactionCard } from '../components/TransactionCard';
import { CategoryIcon } from '../components/CategoryIcon';
import { EditTransactionModal } from '../components/EditTransactionModal';
import {
  Search,
  Receipt,
  X,
  MapPin,
} from 'lucide-react-native';

interface HomeScreenProps {
  currentMonthYear: string;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  currentMonthYear,
}) => {
  const {
    categories,
    locations,
    financedExpenses,
    settings,
    deleteTransaction,
    getProjectedTransactionsForMonth,
    getCreditCardDebt,
  } = useFinanceStore();

  const theme = THEME[settings.theme];
  const t = TRANSLATIONS[settings.language || 'en'];

  const [activeFilter, setActiveFilter] = useState<'all' | 'expense' | 'income' | 'financed'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string | null>(null);
  const [selectedSubcategoryFilter, setSelectedSubcategoryFilter] = useState<string | null>(null);
  const [selectedLocationFilter, setSelectedLocationFilter] = useState<string | null>(null);

  // Edit transaction modal state
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  // Month transactions including recurring salary projections
  const monthTransactions = getProjectedTransactionsForMonth(currentMonthYear);

  const totalIncome = monthTransactions
    .filter((tx) => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalExpense = monthTransactions
    .filter((tx) => tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const remainingFinancedDebt = financedExpenses.reduce((sum, fe) => {
    const unpaid = fe.installments
      .filter((i) => !i.isPaid)
      .reduce((s, i) => s + i.amount, 0);
    return sum + unpaid;
  }, 0);

  const creditCardDebt = getCreditCardDebt(currentMonthYear);

  // Month name display in selected language
  const [year, month] = currentMonthYear.split('-').map(Number);
  const monthDate = new Date(year, month - 1, 1);
  const locale = settings.language === 'tr' ? 'tr-TR' : 'en-US';
  const monthName = monthDate.toLocaleDateString(locale, { month: 'long', year: 'numeric' });

  // 1. Available categories for the active filter tab
  const relevantCategories = categories.filter((c) => {
    if (activeFilter === 'expense' || activeFilter === 'financed') {
      return c.type === 'expense';
    }
    if (activeFilter === 'income') {
      return c.type === 'income';
    }
    return true; // 'all'
  });

  const activeSelectedCategory = categories.find((c) => c.id === selectedCategoryFilter);

  // Reset category filters if active tab changes
  const handleTabChange = (tab: 'all' | 'expense' | 'income' | 'financed') => {
    setActiveFilter(tab);
    setSelectedCategoryFilter(null);
    setSelectedSubcategoryFilter(null);
  };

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

  // Filtered transactions for the current month
  let filtered = [...monthTransactions];

  if (activeFilter === 'expense') {
    filtered = filtered.filter((tx) => tx.type === 'expense' && !tx.isFinanced);
  } else if (activeFilter === 'income') {
    filtered = filtered.filter((tx) => tx.type === 'income');
  } else if (activeFilter === 'financed') {
    filtered = filtered.filter((tx) => tx.isFinanced);
  }

  if (selectedCategoryFilter) {
    filtered = filtered.filter((tx) => tx.categoryId === selectedCategoryFilter);
  }

  if (selectedSubcategoryFilter) {
    filtered = filtered.filter((tx) => tx.subcategoryId === selectedSubcategoryFilter);
  }

  if (selectedLocationFilter) {
    filtered = filtered.filter((tx) => tx.locationId === selectedLocationFilter);
  }

  if (searchQuery.trim().length > 0) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter((tx) => {
      const cat = categories.find((c) => c.id === tx.categoryId);
      const sub = cat?.subcategories?.find((s) => s.id === tx.subcategoryId);
      const loc = locations.find((l) => l.id === tx.locationId);
      const catMatch = cat?.name.toLowerCase().includes(q);
      const subMatch = sub?.name.toLowerCase().includes(q);
      const locMatch = (loc?.name || tx.locationName || '').toLowerCase().includes(q);
      const noteMatch = tx.note?.toLowerCase().includes(q);
      const amountMatch = tx.amount.toString().includes(q);
      return catMatch || subMatch || locMatch || noteMatch || amountMatch;
    });
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.bg }]} showsVerticalScrollIndicator={false}>
      {/* Stat Card Overview */}
      <StatCard
        totalIncome={totalIncome}
        totalExpense={totalExpense}
        remainingFinancedDebt={remainingFinancedDebt}
        creditCardDebt={creditCardDebt}
        monthName={monthName}
      />

      {/* Search & Filter Section */}
      <View style={styles.filterSection}>
        {/* Search Bar */}
        <View style={[styles.searchBar, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          <Search size={16} color={theme.textMuted} />
          <TextInput
            style={[styles.searchInput, { color: theme.textPrimary }]}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder={t.searchPlaceholder}
            placeholderTextColor={theme.textMuted}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <X size={16} color={theme.textMuted} />
            </TouchableOpacity>
          )}
        </View>

        {/* Filter Tabs */}
        <View style={styles.filterTabsRow}>
          {[
            { id: 'all', label: t.all },
            { id: 'expense', label: t.expenses },
            { id: 'income', label: t.income },
            { id: 'financed', label: t.financed },
          ].map((tab) => {
            const isSelected = activeFilter === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                style={[
                  styles.filterTab,
                  isSelected
                    ? { backgroundColor: theme.accent, borderColor: theme.accent }
                    : { backgroundColor: theme.card, borderColor: theme.cardBorder },
                ]}
                onPress={() => handleTabChange(tab.id as any)}
              >
                <Text
                  style={[
                    styles.filterTabText,
                    {
                      color: isSelected ? '#FFFFFF' : theme.textSecondary,
                      fontWeight: isSelected ? '800' : '600',
                    },
                  ]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Dynamic Category & Subcategory Sliding Deck */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryPillsRow}>
          {/* If a category is selected, show category clear chip + its subcategories */}
          {selectedCategoryFilter ? (
            <>
              <TouchableOpacity
                style={[styles.catFilterChip, { backgroundColor: theme.accent, borderColor: theme.accent }]}
                onPress={() => {
                  setSelectedCategoryFilter(null);
                  setSelectedSubcategoryFilter(null);
                }}
              >
                <Text style={[styles.catFilterChipText, { color: '#FFFFFF', fontWeight: '800' }]}>
                  ✕ {activeSelectedCategory?.name || t.clearFilter}
                </Text>
              </TouchableOpacity>

              {/* Subcategories of the selected category */}
              {activeSelectedCategory?.subcategories && activeSelectedCategory.subcategories.length > 0 ? (
                activeSelectedCategory.subcategories.map((sub) => {
                  const isSubSelected = selectedSubcategoryFilter === sub.id;
                  return (
                    <TouchableOpacity
                      key={sub.id}
                      style={[
                        styles.catFilterChip,
                        isSubSelected
                          ? { backgroundColor: theme.textPrimary, borderColor: theme.textPrimary }
                          : { backgroundColor: theme.card, borderColor: theme.cardBorder },
                      ]}
                      onPress={() =>
                        setSelectedSubcategoryFilter(isSubSelected ? null : sub.id)
                      }
                    >
                      <Text
                        style={[
                          styles.catFilterChipText,
                          {
                            color: isSubSelected ? '#FFFFFF' : theme.textSecondary,
                            fontWeight: isSubSelected ? '800' : '500',
                          },
                        ]}
                      >
                        {sub.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })
              ) : null}
            </>
          ) : (
            /* Otherwise, show relevant categories for the active filter tab */
            relevantCategories.map((cat) => {
              return (
                <TouchableOpacity
                  key={cat.id}
                  style={[
                    styles.catFilterChip,
                    { backgroundColor: theme.card, borderColor: theme.cardBorder },
                  ]}
                  onPress={() => {
                    setSelectedCategoryFilter(cat.id);
                    setSelectedSubcategoryFilter(null);
                  }}
                >
                  <CategoryIcon name={cat.icon} size={13} color={theme.textSecondary} />
                  <Text
                    style={[
                      styles.catFilterChipText,
                      { color: theme.textSecondary, fontWeight: '600' },
                    ]}
                  >
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              );
            })
          )}
        </ScrollView>

        {/* Location Filter Row (if locations exist) */}
        {locations.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.locationFilterRow}>
            {selectedLocationFilter && (
              <TouchableOpacity
                style={[styles.locFilterChip, { backgroundColor: theme.accent, borderColor: theme.accent }]}
                onPress={() => setSelectedLocationFilter(null)}
              >
                <Text style={[styles.locFilterChipText, { color: '#FFFFFF', fontWeight: '800' }]}>
                  ✕ {locations.find((l) => l.id === selectedLocationFilter)?.name || t.clearFilter}
                </Text>
              </TouchableOpacity>
            )}

            {locations.map((loc) => {
              const isSelected = selectedLocationFilter === loc.id;
              if (isSelected) return null; // already shown in clear chip
              return (
                <TouchableOpacity
                  key={loc.id}
                  style={[
                    styles.locFilterChip,
                    { backgroundColor: theme.card, borderColor: theme.cardBorder },
                  ]}
                  onPress={() => setSelectedLocationFilter(loc.id)}
                >
                  <MapPin size={11} color={theme.accent} />
                  <Text style={[styles.locFilterChipText, { color: theme.textSecondary }]}>
                    {loc.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        )}
      </View>

      {/* Transactions List Header */}
      <View style={styles.listHeaderRow}>
        <Text style={[styles.listHeaderTitle, { color: theme.textSecondary }]}>
          {t.transactionsHeader} ({filtered.length})
        </Text>
      </View>

      {/* Transactions List */}
      {filtered.length === 0 ? (
        <View style={[styles.emptyCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          <Receipt size={32} color={theme.textMuted} />
          <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>
            {t.noTransactions}
          </Text>
          <Text style={[styles.emptySub, { color: theme.textSecondary }]}>
            {t.noTransactionsSub}
          </Text>
        </View>
      ) : (
        <View style={styles.transactionsList}>
          {filtered.map((tx) => (
            <TransactionCard
              key={tx.id}
              transaction={tx}
              onEdit={(t) => setEditingTransaction(t)}
              onDelete={handleDeleteTransaction}
            />
          ))}
        </View>
      )}

      {/* Edit Transaction Modal */}
      <EditTransactionModal
        visible={!!editingTransaction}
        transaction={editingTransaction}
        onClose={() => setEditingTransaction(null)}
      />

      {/* Bottom Padding */}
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
  filterSection: {
    gap: 8,
    marginBottom: 12,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    padding: 0,
  },
  filterTabsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterTabText: {
    fontSize: 12,
  },
  categoryPillsRow: {
    flexDirection: 'row',
  },
  catFilterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    marginRight: 6,
  },
  catFilterChipText: {
    fontSize: 12,
  },
  locationFilterRow: {
    flexDirection: 'row',
  },
  locFilterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
    marginRight: 6,
  },
  locFilterChipText: {
    fontSize: 11,
    fontWeight: '600',
  },
  listHeaderRow: {
    marginBottom: 8,
  },
  listHeaderTitle: {
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  emptyCard: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
    marginVertical: 12,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '800',
    marginTop: 4,
  },
  emptySub: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 16,
  },
  transactionsList: {
    gap: 2,
  },
});
