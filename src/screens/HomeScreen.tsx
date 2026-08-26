import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { useFinanceStore } from '../store/useFinanceStore';
import { THEME } from '../constants/theme';
import { StatCard } from '../components/StatCard';
import { TransactionCard } from '../components/TransactionCard';
import { CategoryIcon } from '../components/CategoryIcon';
import {
  Search,
  Receipt,
  X,
} from 'lucide-react-native';

interface HomeScreenProps {
  currentMonthYear: string;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  currentMonthYear,
}) => {
  const {
    transactions,
    financedExpenses,
    categories,
    settings,
    deleteTransaction,
  } = useFinanceStore();

  const theme = THEME[settings.theme];

  const [activeFilter, setActiveFilter] = useState<'all' | 'expense' | 'income' | 'financed'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string | null>(null);

  // Month calculations
  const monthTransactions = transactions.filter((t) =>
    t.date.startsWith(currentMonthYear)
  );

  const totalIncome = monthTransactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = monthTransactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const remainingFinancedDebt = financedExpenses.reduce((sum, fe) => {
    const unpaid = fe.installments
      .filter((i) => !i.isPaid)
      .reduce((s, i) => s + i.amount, 0);
    return sum + unpaid;
  }, 0);

  // Month name display
  const [year, month] = currentMonthYear.split('-').map(Number);
  const monthDate = new Date(year, month - 1, 1);
  const monthName = monthDate.toLocaleDateString('en-US', { month: 'long' });

  // Filtered transactions
  let filtered = [...transactions];

  if (activeFilter === 'expense') {
    filtered = filtered.filter((t) => t.type === 'expense' && !t.isFinanced);
  } else if (activeFilter === 'income') {
    filtered = filtered.filter((t) => t.type === 'income');
  } else if (activeFilter === 'financed') {
    filtered = filtered.filter((t) => t.isFinanced);
  }

  if (selectedCategoryFilter) {
    filtered = filtered.filter((t) => t.categoryId === selectedCategoryFilter);
  }

  if (searchQuery.trim().length > 0) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter((t) => {
      const cat = categories.find((c) => c.id === t.categoryId);
      const sub = cat?.subcategories?.find((s) => s.id === t.subcategoryId);
      const catMatch = cat?.name.toLowerCase().includes(q);
      const subMatch = sub?.name.toLowerCase().includes(q);
      const noteMatch = t.note?.toLowerCase().includes(q);
      const amountMatch = t.amount.toString().includes(q);
      return catMatch || subMatch || noteMatch || amountMatch;
    });
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.bg }]} showsVerticalScrollIndicator={false}>
      {/* Stat Card Overview */}
      <StatCard
        totalIncome={totalIncome}
        totalExpense={totalExpense}
        remainingFinancedDebt={remainingFinancedDebt}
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
            placeholder="Search transactions..."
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
            { id: 'all', label: 'All' },
            { id: 'expense', label: 'Expenses' },
            { id: 'income', label: 'Incomes' },
            { id: 'financed', label: 'Financed' },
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
                onPress={() => setActiveFilter(tab.id as any)}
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

        {/* Category Filter Pills */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryPillsRow}>
          {selectedCategoryFilter && (
            <TouchableOpacity
              style={[styles.catFilterChip, { backgroundColor: theme.cardLight, borderColor: theme.cardBorder }]}
              onPress={() => setSelectedCategoryFilter(null)}
            >
              <Text style={[styles.catFilterChipText, { color: theme.textPrimary, fontWeight: '700' }]}>✕ Clear</Text>
            </TouchableOpacity>
          )}

          {categories.map((cat) => {
            const isSelected = selectedCategoryFilter === cat.id;
            return (
              <TouchableOpacity
                key={cat.id}
                style={[
                  styles.catFilterChip,
                  isSelected
                    ? { backgroundColor: theme.card, borderColor: theme.accent, borderWidth: 1.5 }
                    : { backgroundColor: theme.card, borderColor: theme.cardBorder },
                ]}
                onPress={() => setSelectedCategoryFilter(isSelected ? null : cat.id)}
              >
                <CategoryIcon name={cat.icon} size={12} color={isSelected ? theme.accent : theme.textSecondary} />
                <Text
                  style={[
                    styles.catFilterChipText,
                    {
                      color: isSelected ? theme.accent : theme.textSecondary,
                      fontWeight: isSelected ? '800' : '500',
                    },
                  ]}
                >
                  {cat.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Transaction Feed Header */}
      <View style={styles.feedHeader}>
        <Text style={[styles.feedTitle, { color: theme.textPrimary }]}>
          Transactions ({filtered.length})
        </Text>
      </View>

      {/* Transaction List */}
      {filtered.length > 0 ? (
        <View style={styles.listContainer}>
          {filtered.map((tx) => (
            <TransactionCard
              key={tx.id}
              transaction={tx}
              onDelete={deleteTransaction}
            />
          ))}
        </View>
      ) : (
        <View style={[styles.emptyBox, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          <Receipt size={32} color={theme.textMuted} />
          <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>
            No Transactions Found
          </Text>
          <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
            Use 'New Entry' below to add transactions.
          </Text>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  filterSection: {
    marginBottom: 14,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    height: 42,
    gap: 8,
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
  },
  filterTabsRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 10,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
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
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    marginRight: 6,
    gap: 5,
  },
  catFilterChipText: {
    fontSize: 11,
  },
  feedHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  feedTitle: {
    fontSize: 14,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  listContainer: {
    paddingBottom: 40,
  },
  emptyBox: {
    padding: 32,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    marginBottom: 40,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginTop: 6,
  },
  emptySubtitle: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
});
