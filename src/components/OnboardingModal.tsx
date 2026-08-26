import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Platform,
  StatusBar,
  KeyboardAvoidingView,
} from 'react-native';
import { useFinanceStore } from '../store/useFinanceStore';
import { THEME } from '../constants/theme';
import { POPULAR_CURRENCIES } from '../constants/currencies';
import { TRANSLATIONS, Language } from '../constants/translations';
import { CurrencyConfig } from '../types/finance';
import { Check, Globe, DollarSign, UserCheck } from 'lucide-react-native';

interface OnboardingModalProps {
  visible: boolean;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ visible }) => {
  const { updateSettings, renameProfile, activeProfileId } = useFinanceStore();
  const theme = THEME.light; // Always start clean light mode

  const [selectedLang, setSelectedLang] = useState<Language>('tr'); // Default to TR
  const [selectedCurrency, setSelectedCurrency] = useState<CurrencyConfig>(POPULAR_CURRENCIES[0]); // TRY default
  const [profileName, setProfileName] = useState<string>('Kişisel');

  const t = TRANSLATIONS[selectedLang];

  const handleLanguageChange = (lang: Language) => {
    setSelectedLang(lang);
    if (lang === 'tr') {
      if (profileName === 'Personal') setProfileName('Kişisel');
    } else {
      if (profileName === 'Kişisel') setProfileName('Personal');
    }
  };

  const handleComplete = () => {
    // 1. Rename initial profile if customized
    if (profileName.trim()) {
      renameProfile(activeProfileId, profileName.trim());
    }

    // 2. Persist settings and mark onboarding complete
    updateSettings({
      language: selectedLang,
      currency: selectedCurrency,
      theme: 'light',
      hasCompletedOnboarding: true,
    });
  };

  const statusBarPadding = Platform.OS === 'android' ? (StatusBar.currentHeight || 0) + 12 : 24;

  return (
    <Modal visible={visible} animationType="fade" transparent={false}>
      <KeyboardAvoidingView
        style={{ flex: 1, backgroundColor: theme.bg }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={[styles.container, { backgroundColor: theme.bg, paddingTop: statusBarPadding }]}>
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Header */}
            <View style={styles.header}>
              <Text style={[styles.brandTitle, { color: theme.textPrimary }]}>
                Finance <Text style={{ color: theme.accent }}>Ledger</Text>
              </Text>
              <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
                {t.onboardingSubtitle}
              </Text>
            </View>

            {/* Step 1: Language */}
            <View style={[styles.sectionCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
              <View style={styles.sectionHeader}>
                <Globe size={18} color={theme.accent} />
                <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
                  {t.onboardingStepLanguage}
                </Text>
              </View>

              <View style={styles.optionRow}>
                {/* Turkish Option */}
                <TouchableOpacity
                  style={[
                    styles.optionBtn,
                    selectedLang === 'tr' && {
                      backgroundColor: theme.accent,
                      borderColor: theme.accent,
                    },
                  ]}
                  onPress={() => handleLanguageChange('tr')}
                  activeOpacity={0.7}
                >
                  <Text style={styles.flagEmoji}>🇹🇷</Text>
                  <Text
                    style={[
                      styles.optionBtnText,
                      { color: selectedLang === 'tr' ? '#FFFFFF' : theme.textPrimary },
                    ]}
                  >
                    Türkçe
                  </Text>
                  {selectedLang === 'tr' && <Check size={16} color="#FFFFFF" />}
                </TouchableOpacity>

                {/* English Option */}
                <TouchableOpacity
                  style={[
                    styles.optionBtn,
                    selectedLang === 'en' && {
                      backgroundColor: theme.accent,
                      borderColor: theme.accent,
                    },
                  ]}
                  onPress={() => handleLanguageChange('en')}
                  activeOpacity={0.7}
                >
                  <Text style={styles.flagEmoji}>🇬🇧</Text>
                  <Text
                    style={[
                      styles.optionBtnText,
                      { color: selectedLang === 'en' ? '#FFFFFF' : theme.textPrimary },
                    ]}
                  >
                    English
                  </Text>
                  {selectedLang === 'en' && <Check size={16} color="#FFFFFF" />}
                </TouchableOpacity>
              </View>
            </View>

            {/* Step 2: Currency */}
            <View style={[styles.sectionCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
              <View style={styles.sectionHeader}>
                <DollarSign size={18} color={theme.accent} />
                <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
                  {t.onboardingStepCurrency}
                </Text>
              </View>

              <View style={styles.currencyGrid}>
                {POPULAR_CURRENCIES.map((curr) => {
                  const isSelected = selectedCurrency.code === curr.code;
                  return (
                    <TouchableOpacity
                      key={curr.code}
                      style={[
                        styles.currencyChip,
                        {
                          backgroundColor: isSelected ? theme.accent : theme.cardLight,
                          borderColor: isSelected ? theme.accent : theme.cardBorder,
                        },
                      ]}
                      onPress={() => setSelectedCurrency(curr)}
                      activeOpacity={0.7}
                    >
                      <Text
                        style={[
                          styles.currencyChipText,
                          { color: isSelected ? '#FFFFFF' : theme.textPrimary },
                        ]}
                      >
                        {curr.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Step 3: Initial Profile Name */}
            <View style={[styles.sectionCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
              <View style={styles.sectionHeader}>
                <UserCheck size={18} color={theme.accent} />
                <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
                  {t.onboardingStepProfile}
                </Text>
              </View>

              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: theme.cardLight,
                    borderColor: theme.cardBorder,
                    color: theme.textPrimary,
                  },
                ]}
                value={profileName}
                onChangeText={setProfileName}
                placeholder={t.profilePersonal}
                placeholderTextColor={theme.textMuted}
              />
            </View>

            {/* Complete Button */}
            <TouchableOpacity
              style={[styles.startBtn, { backgroundColor: theme.accent }]}
              onPress={handleComplete}
              activeOpacity={0.85}
            >
              <Text style={styles.startBtnText}>{t.onboardingGetStartedBtn}</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  scrollContent: {
    paddingBottom: 80,
    gap: 18,
  },
  header: {
    alignItems: 'center',
    marginVertical: 16,
    gap: 6,
  },
  brandTitle: {
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
    maxWidth: 320,
  },
  sectionCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  optionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  optionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
  },
  flagEmoji: {
    fontSize: 18,
  },
  optionBtnText: {
    fontSize: 14,
    fontWeight: '700',
    flexShrink: 0,
  },
  currencyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  currencyChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  currencyChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  input: {
    height: 44,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 14,
    fontWeight: '600',
  },
  startBtn: {
    height: 52,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#DC2626',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  startBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
});
