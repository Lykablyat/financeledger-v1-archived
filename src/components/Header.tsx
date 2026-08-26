import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, StatusBar } from 'react-native';
import { THEME } from '../constants/theme';
import { useFinanceStore } from '../store/useFinanceStore';
import { Settings } from 'lucide-react-native';

interface HeaderProps {
  onOpenSettings: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenSettings }) => {
  const { settings } = useFinanceStore();
  const theme = THEME[settings.theme];

  const statusBarPadding = Platform.OS === 'android' ? (StatusBar.currentHeight || 0) + 6 : 12;

  return (
    <View style={[styles.container, { backgroundColor: theme.bg, paddingTop: statusBarPadding }]}>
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
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingBottom: 4,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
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
});
