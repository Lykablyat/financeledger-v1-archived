import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  StatusBar,
  SafeAreaView,
  ActivityIndicator,
  Text,
} from 'react-native';
import { useFinanceStore } from './src/store/useFinanceStore';
import { THEME } from './src/constants/theme';
import { Header } from './src/components/Header';
import { BottomNav, TabType } from './src/components/BottomNav';
import { HomeScreen } from './src/screens/HomeScreen';
import { NewEntryScreen } from './src/screens/NewEntryScreen';
import { CalendarScreen } from './src/screens/CalendarScreen';
import { BudgetScreen } from './src/screens/BudgetScreen';
import { SettingsModal } from './src/components/SettingsModal';
import { getTodayString } from './src/utils/dateUtils';

export default function App() {
  const { init, isLoading, settings } = useFinanceStore();
  const theme = THEME[settings.theme];

  const today = getTodayString();
  const [currentMonthYear, setCurrentMonthYear] = useState<string>(today.substring(0, 7));
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [settingsModalVisible, setSettingsModalVisible] = useState(false);

  useEffect(() => {
    init();
  }, []);

  // Month navigation
  const handlePrevMonth = () => {
    const [y, m] = currentMonthYear.split('-').map(Number);
    const prevDate = new Date(y, m - 2, 1);
    const year = prevDate.getFullYear();
    const month = String(prevDate.getMonth() + 1).padStart(2, '0');
    setCurrentMonthYear(`${year}-${month}`);
  };

  const handleNextMonth = () => {
    const [y, m] = currentMonthYear.split('-').map(Number);
    const nextDate = new Date(y, m, 1);
    const year = nextDate.getFullYear();
    const month = String(nextDate.getMonth() + 1).padStart(2, '0');
    setCurrentMonthYear(`${year}-${month}`);
  };

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.bg }]}>
        <ActivityIndicator size="large" color={theme.accent} />
        <Text style={[styles.loadingText, { color: theme.textSecondary }]}>
          Loading Ledger...
        </Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.bg }]}>
      <StatusBar
        barStyle={settings.theme === 'dark' ? 'light-content' : 'dark-content'}
        backgroundColor={theme.bg}
      />

      <View style={styles.mobileShell}>
        {/* Top Header */}
        <Header
          currentMonthYear={currentMonthYear}
          onPrevMonth={handlePrevMonth}
          onNextMonth={handleNextMonth}
          onOpenSettings={() => setSettingsModalVisible(true)}
        />

        {/* Tab Screens */}
        <View style={styles.screenContainer}>
          {activeTab === 'overview' && (
            <HomeScreen currentMonthYear={currentMonthYear} />
          )}

          {activeTab === 'new_entry' && (
            <NewEntryScreen />
          )}

          {activeTab === 'calendar' && (
            <CalendarScreen />
          )}

          {activeTab === 'budget' && (
            <BudgetScreen currentMonthYear={currentMonthYear} />
          )}
        </View>

        {/* Bottom Navigation */}
        <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
      </View>

      {/* Settings Modal */}
      <SettingsModal
        visible={settingsModalVisible}
        onClose={() => setSettingsModalVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    alignItems: 'center',
  },
  mobileShell: {
    flex: 1,
    width: '100%',
    maxWidth: 500,
  },
  screenContainer: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
