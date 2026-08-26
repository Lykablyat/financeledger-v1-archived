import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, StatusBar } from 'react-native';
import { THEME } from '../constants/theme';
import { useFinanceStore } from '../store/useFinanceStore';
import { Settings, ChevronLeft, ChevronRight } from 'lucide-react-native';

interface HeaderProps {
  currentMonthYear: string;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onOpenSettings: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentMonthYear,
  onPrevMonth,
  onNextMonth,
  onOpenSettings,
}) => {
  const { settings } = useFinanceStore();
  const theme = THEME[settings.theme];

  // Parse YYYY-MM
  const [year, month] = currentMonthYear.split('-').map(Number);
  const dateObj = new Date(year, month - 1, 1);
  const monthName = dateObj.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

  const statusBarPadding = Platform.OS === 'android' ? (StatusBar.currentHeight || 0) + 6 : 12;

  return (
    <View style={[styles.container, { backgroundColor: theme.bg, paddingTop: statusBarPadding }]}>
      {/* Top row: Brand & Settings Button */}
      <View style={styles.topRow}>
        <Text style={[styles.appName, { color: theme.textPrimary }]}>
          Finance <Text style={{ color: theme.accent }}>Ledger</Text>
        </Text>

        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: theme.cardLight, borderColor: theme.cardBorder }]}
          onPress={onOpenSettings}
          activeOpacity={0.7}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Settings size={18} color={theme.textPrimary} />
        </TouchableOpacity>
      </View>

      {/* Month Navigator Bar */}
      <View style={[styles.monthBar, { backgroundColor: theme.cardLight, borderColor: theme.cardBorder }]}>
        <TouchableOpacity
          onPress={onPrevMonth}
          style={styles.arrowBtn}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <ChevronLeft size={18} color={theme.textPrimary} />
        </TouchableOpacity>

        <Text style={[styles.monthText, { color: theme.textPrimary }]}>
          {monthName}
        </Text>

        <TouchableOpacity
          onPress={onNextMonth}
          style={styles.arrowBtn}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <ChevronRight size={18} color={theme.textPrimary} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  appName: {
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  actionBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  monthBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 1,
  },
  arrowBtn: {
    padding: 3,
  },
  monthText: {
    fontSize: 13,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});
