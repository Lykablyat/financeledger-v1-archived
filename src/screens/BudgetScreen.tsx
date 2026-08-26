import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useFinanceStore } from '../store/useFinanceStore';
import { THEME } from '../constants/theme';
import { TRANSLATIONS } from '../constants/translations';
import { Target, Clock } from 'lucide-react-native';

export const BudgetScreen: React.FC = () => {
  const { settings } = useFinanceStore();
  const theme = THEME[settings.theme];
  const t = TRANSLATIONS[settings.language || 'en'];

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
        <View style={[styles.iconCircle, { backgroundColor: theme.cardLight, borderColor: theme.cardBorder }]}>
          <Target size={36} color={theme.accent} />
        </View>

        <Text style={[styles.title, { color: theme.textPrimary }]}>
          {t.budgetTitle}
        </Text>

        <View style={[styles.badge, { backgroundColor: theme.expenseBg, borderColor: theme.expenseBorder }]}>
          <Clock size={12} color={theme.accent} />
          <Text style={[styles.badgeText, { color: theme.accent }]}>{t.budgetTbdBadge}</Text>
        </View>

        <Text style={[styles.description, { color: theme.textSecondary }]}>
          {t.budgetTbdDesc}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 16,
    borderWidth: 1,
    padding: 28,
    alignItems: 'center',
    gap: 12,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: -0.3,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  description: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
    marginTop: 4,
  },
});
