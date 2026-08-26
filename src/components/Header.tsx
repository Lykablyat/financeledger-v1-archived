import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
  Platform,
  StatusBar,
  ScrollView,
} from 'react-native';
import { THEME } from '../constants/theme';
import { useFinanceStore } from '../store/useFinanceStore';
import { TRANSLATIONS } from '../constants/translations';
import { Settings, User, ChevronDown, Check, Plus } from 'lucide-react-native';

interface HeaderProps {
  onOpenSettings: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenSettings }) => {
  const { profiles, activeProfileId, switchProfile, settings } = useFinanceStore();
  const theme = THEME[settings.theme];
  const t = TRANSLATIONS[settings.language || 'en'];

  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const activeProfile = profiles.find((p) => p.id === activeProfileId) || profiles[0];

  const statusBarPadding = Platform.OS === 'android' ? (StatusBar.currentHeight || 0) + 6 : 12;

  return (
    <View style={[styles.container, { backgroundColor: theme.bg, paddingTop: statusBarPadding }]}>
      <View style={styles.topRow}>
        {/* Brand */}
        <Text style={[styles.appName, { color: theme.textPrimary }]}>
          Finance <Text style={{ color: theme.accent }}>Ledger</Text>
        </Text>

        {/* Right Actions: Profile Toggle & Settings */}
        <View style={styles.actionsGroup}>
          {/* Profile Switcher Pill */}
          <TouchableOpacity
            style={[
              styles.profilePill,
              { backgroundColor: theme.cardLight, borderColor: theme.cardBorder },
            ]}
            onPress={() => setProfileDropdownOpen((prev) => !prev)}
            activeOpacity={0.7}
          >
            <User size={14} color={theme.accent} />
            <Text
              style={[styles.profilePillText, { color: theme.textPrimary }]}
              numberOfLines={1}
            >
              {activeProfile?.name || 'Ledger'}
            </Text>
            <ChevronDown size={13} color={theme.textSecondary} />
          </TouchableOpacity>

          {/* Settings Button */}
          <TouchableOpacity
            style={[
              styles.actionBtn,
              { backgroundColor: theme.cardLight, borderColor: theme.cardBorder },
            ]}
            onPress={() => {
              setProfileDropdownOpen(false);
              onOpenSettings();
            }}
            activeOpacity={0.7}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Settings size={17} color={theme.textPrimary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Synchronous Absolute Profile Dropdown */}
      {profileDropdownOpen && (
        <>
          <Pressable
            style={styles.backdrop}
            onPress={() => setProfileDropdownOpen(false)}
          />
          <View
            style={[
              styles.profileDropdownCard,
              { backgroundColor: theme.card, borderColor: theme.cardBorder },
            ]}
          >
            <Text style={[styles.dropdownHeader, { color: theme.textSecondary }]}>
              {t.profilesSection}
            </Text>

            <ScrollView style={styles.profilesList} bounces={false}>
              {profiles.map((item) => {
                const isSelected = item.id === activeProfileId;
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={[
                      styles.profileItemRow,
                      isSelected && {
                        backgroundColor: theme.cardLight,
                        borderColor: theme.accent,
                      },
                    ]}
                    onPress={() => {
                      switchProfile(item.id);
                      setProfileDropdownOpen(false);
                    }}
                    activeOpacity={0.7}
                  >
                    <View style={styles.profileItemLeft}>
                      <User
                        size={15}
                        color={isSelected ? theme.accent : theme.textSecondary}
                      />
                      <Text
                        style={[
                          styles.profileItemText,
                          {
                            color: isSelected ? theme.accent : theme.textPrimary,
                            fontWeight: isSelected ? '800' : '600',
                          },
                        ]}
                      >
                        {item.name}
                      </Text>
                    </View>

                    {isSelected && <Check size={15} color={theme.accent} />}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Manage in Settings shortcut */}
            <TouchableOpacity
              style={[
                styles.manageProfilesBtn,
                { borderTopColor: theme.cardBorder },
              ]}
              onPress={() => {
                setProfileDropdownOpen(false);
                onOpenSettings();
              }}
              activeOpacity={0.7}
            >
              <Plus size={14} color={theme.accent} />
              <Text style={[styles.manageProfilesBtnText, { color: theme.accent }]}>
                {t.addProfileBtn}
              </Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingBottom: 4,
    zIndex: 100,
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
  actionsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  profilePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    maxWidth: 160,
  },
  profilePillText: {
    fontSize: 12,
    fontWeight: '800',
  },
  actionBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: -500,
    right: -500,
    bottom: -2000,
    zIndex: 998,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  profileDropdownCard: {
    position: 'absolute',
    top: 60,
    right: 16,
    width: 220,
    maxHeight: 280,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    zIndex: 999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 10,
  },
  dropdownHeader: {
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  profilesList: {
    maxHeight: 180,
  },
  profileItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderRadius: 8,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  profileItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  profileItemText: {
    fontSize: 13,
  },
  manageProfilesBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingTop: 8,
    marginTop: 4,
    borderTopWidth: 1,
  },
  manageProfilesBtnText: {
    fontSize: 12,
    fontWeight: '800',
  },
});
