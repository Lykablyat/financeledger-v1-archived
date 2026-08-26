import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { THEME } from '../constants/theme';
import { useFinanceStore } from '../store/useFinanceStore';
import { LayoutDashboard, PlusCircle, Calendar, Target } from 'lucide-react-native';

export type TabType = 'overview' | 'new_entry' | 'calendar' | 'budget';

interface BottomNavProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onTabChange,
}) => {
  const { settings } = useFinanceStore();
  const theme = THEME[settings.theme];

  const tabs: { id: TabType; label: string; icon: any }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'new_entry', label: 'New Entry', icon: PlusCircle },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'budget', label: 'Budget', icon: Target },
  ];

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.navBg,
          borderTopColor: theme.navBorder,
        },
      ]}
    >
      {tabs.map((tab) => {
        const IconComponent = tab.icon;
        const isActive = activeTab === tab.id;

        return (
          <TouchableOpacity
            key={tab.id}
            style={styles.tabItem}
            onPress={() => onTabChange(tab.id)}
            activeOpacity={0.7}
          >
            <View
              style={[
                styles.iconWrap,
                isActive && {
                  backgroundColor: theme.expenseBg,
                },
              ]}
            >
              <IconComponent
                size={22}
                color={isActive ? theme.accent : theme.textMuted}
              />
            </View>
            <Text
              style={[
                styles.tabLabel,
                {
                  color: isActive ? theme.accent : theme.textMuted,
                  fontWeight: isActive ? '700' : '500',
                },
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 8,
    borderTopWidth: 1,
  },
  tabItem: {
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  iconWrap: {
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 2,
  },
  tabLabel: {
    fontSize: 11,
  },
});
