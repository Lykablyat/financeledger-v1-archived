import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  StatusBar,
  SafeAreaView,
  ActivityIndicator,
  Text,
  LogBox,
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
import { OnboardingModal } from './src/components/OnboardingModal';
import { getTodayString } from './src/utils/dateUtils';

// Silence warning box popups in debug builds
LogBox.ignoreAllLogs(true);

export default function App() {
  const { init, isLoading, settings } = useFinanceStore();
  const theme = THEME[settings.theme || 'light'];

  const today = getTodayString();
  const currentMonthYear = today.substring(0, 7);
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [settingsModalVisible, setSettingsModalVisible] = useState(false);

  useEffect(() => {
    init();
  }, []);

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
        {/* Top Header - Brand, Profile Toggle & Settings */}
        <Header onOpenSettings={() => setSettingsModalVisible(true)} />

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
            <BudgetScreen />
          )}
        </View>

        {/* Bottom Navigation */}
        <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
      </View>

      {/* First-Time Launch Onboarding Setup */}
      <OnboardingModal visible={!settings.hasCompletedOnboarding} />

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
