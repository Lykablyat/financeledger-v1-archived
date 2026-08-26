import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
  TextInput,
  Platform,
  StatusBar,
} from 'react-native';
import { useFinanceStore } from '../store/useFinanceStore';
import { THEME } from '../constants/theme';
import { POPULAR_CURRENCIES } from '../constants/currencies';
import { TRANSLATIONS, Language } from '../constants/translations';
import {
  X,
  Globe,
  DollarSign,
  Moon,
  Users,
  Plus,
  Trash2,
  Download,
  Upload,
  RotateCcw,
  Check,
} from 'lucide-react-native';

interface SettingsModalProps {
  visible: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ visible, onClose }) => {
  const {
    settings,
    profiles,
    activeProfileId,
    updateSettings,
    switchProfile,
    createProfile,
    deleteProfile,
    exportDataSnapshot,
    importDataSnapshot,
    resetToDefaults,
  } = useFinanceStore();

  const theme = THEME[settings.theme];
  const t = TRANSLATIONS[settings.language || 'en'];

  const [newProfileName, setNewProfileName] = useState('');
  const [showAddProfileInput, setShowAddProfileInput] = useState(false);
  const [importJsonText, setImportJsonText] = useState('');
  const [showImportBox, setShowImportBox] = useState(false);

  const handleLanguageToggle = (lang: Language) => {
    updateSettings({ language: lang });
  };

  const handleThemeToggle = (value: boolean) => {
    updateSettings({ theme: value ? 'dark' : 'light' });
  };

  const handleCreateProfile = () => {
    if (!newProfileName.trim()) return;
    createProfile(newProfileName.trim());
    setNewProfileName('');
    setShowAddProfileInput(false);
  };

  const handleDeleteProfile = (profileId: string, name: string) => {
    if (profiles.length <= 1) {
      Alert.alert('Cannot Delete', 'You must have at least one profile.');
      return;
    }

    Alert.alert(
      'Delete Profile?',
      `Are you sure you want to delete "${name}"? All transactions in this profile will be erased.`,
      [
        { text: t.cancelBtn, style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteProfile(profileId),
        },
      ]
    );
  };

  const handleExportBackup = () => {
    const jsonStr = exportDataSnapshot();
    Alert.alert(
      t.backupExportSuccess,
      `Snapshot size: ${jsonStr.length} characters.\n\nAll profiles and settings are saved.`,
      [{ text: 'OK' }]
    );
  };

  const handleImportBackup = () => {
    if (!importJsonText.trim()) {
      Alert.alert('Error', t.backupImportError);
      return;
    }

    const result = importDataSnapshot(importJsonText.trim());
    if (result.success) {
      Alert.alert('Success', t.backupImportSuccess);
      setImportJsonText('');
      setShowImportBox(false);
    } else {
      Alert.alert('Error', result.message);
    }
  };

  const handleResetConfirm = () => {
    Alert.alert(
      t.resetDialogTitle,
      t.resetDialogMessage,
      [
        { text: t.cancelBtn, style: 'cancel' },
        {
          text: t.resetConfirmBtn,
          style: 'destructive',
          onPress: () => {
            resetToDefaults();
            onClose();
          },
        },
      ],
      { cancelable: true }
    );
  };

  const statusBarPadding = Platform.OS === 'android' ? (StatusBar.currentHeight || 0) + 12 : 24;

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={[styles.modalOverlay, { backgroundColor: 'rgba(0, 0, 0, 0.65)' }]}>
        <View
          style={[
            styles.modalContainer,
            { backgroundColor: theme.bg, borderColor: theme.cardBorder, paddingTop: statusBarPadding },
          ]}
        >
          {/* Top Bar */}
          <View style={[styles.modalHeader, { borderBottomColor: theme.cardBorder }]}>
            <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>
              {t.settingsTitle}
            </Text>
            <TouchableOpacity
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: theme.cardLight, borderColor: theme.cardBorder }]}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <X size={18} color={theme.textPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.modalContent}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* 1. Language Section */}
            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                <Globe size={16} color={theme.accent} />
                <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
                  {t.languageSection}
                </Text>
              </View>

              <View style={styles.buttonRow}>
                <TouchableOpacity
                  style={[
                    styles.choiceBtn,
                    {
                      backgroundColor: (settings.language || 'en') === 'en' ? theme.accent : theme.cardLight,
                      borderColor: (settings.language || 'en') === 'en' ? theme.accent : theme.cardBorder,
                    },
                  ]}
                  onPress={() => handleLanguageToggle('en')}
                >
                  <Text
                    style={[
                      styles.choiceBtnText,
                      { color: (settings.language || 'en') === 'en' ? '#FFFFFF' : theme.textPrimary },
                    ]}
                  >
                    🇬🇧 English
                  </Text>
                  {(settings.language || 'en') === 'en' && <Check size={14} color="#FFFFFF" />}
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.choiceBtn,
                    {
                      backgroundColor: settings.language === 'tr' ? theme.accent : theme.cardLight,
                      borderColor: settings.language === 'tr' ? theme.accent : theme.cardBorder,
                    },
                  ]}
                  onPress={() => handleLanguageToggle('tr')}
                >
                  <Text
                    style={[
                      styles.choiceBtnText,
                      { color: settings.language === 'tr' ? '#FFFFFF' : theme.textPrimary },
                    ]}
                  >
                    🇹🇷 Türkçe
                  </Text>
                  {settings.language === 'tr' && <Check size={14} color="#FFFFFF" />}
                </TouchableOpacity>
              </View>
            </View>

            {/* 2. Profiles Section */}
            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                <Users size={16} color={theme.accent} />
                <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
                  {t.profilesSection}
                </Text>
              </View>

              <View style={styles.profilesList}>
                {profiles.map((p) => {
                  const isSelected = p.id === activeProfileId;
                  return (
                    <View
                      key={p.id}
                      style={[
                        styles.profileCard,
                        {
                          backgroundColor: theme.card,
                          borderColor: isSelected ? theme.accent : theme.cardBorder,
                        },
                      ]}
                    >
                      <TouchableOpacity
                        style={styles.profileCardLeft}
                        onPress={() => switchProfile(p.id)}
                        activeOpacity={0.7}
                      >
                        <View
                          style={[
                            styles.profileDot,
                            { backgroundColor: isSelected ? theme.accent : theme.cardBorder },
                          ]}
                        />
                        <Text
                          style={[
                            styles.profileName,
                            {
                              color: isSelected ? theme.accent : theme.textPrimary,
                              fontWeight: isSelected ? '800' : '600',
                            },
                          ]}
                        >
                          {p.name}
                        </Text>
                        {isSelected && (
                          <View style={[styles.activeBadge, { backgroundColor: theme.expenseBg }]}>
                            <Text style={[styles.activeBadgeText, { color: theme.accent }]}>
                              Active
                            </Text>
                          </View>
                        )}
                      </TouchableOpacity>

                      {profiles.length > 1 && (
                        <TouchableOpacity
                          style={styles.deleteProfileBtn}
                          onPress={() => handleDeleteProfile(p.id, p.name)}
                          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        >
                          <Trash2 size={15} color={theme.textMuted} />
                        </TouchableOpacity>
                      )}
                    </View>
                  );
                })}

                {/* Add Profile Input / Button */}
                {showAddProfileInput ? (
                  <View style={styles.addProfileRow}>
                    <TextInput
                      style={[
                        styles.addProfileInput,
                        {
                          backgroundColor: theme.cardLight,
                          borderColor: theme.cardBorder,
                          color: theme.textPrimary,
                        },
                      ]}
                      value={newProfileName}
                      onChangeText={setNewProfileName}
                      placeholder={t.profileNamePlaceholder}
                      placeholderTextColor={theme.textMuted}
                      autoFocus
                    />
                    <TouchableOpacity
                      style={[styles.confirmAddBtn, { backgroundColor: theme.accent }]}
                      onPress={handleCreateProfile}
                    >
                      <Check size={16} color="#FFFFFF" />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.cancelAddBtn, { borderColor: theme.cardBorder }]}
                      onPress={() => {
                        setShowAddProfileInput(false);
                        setNewProfileName('');
                      }}
                    >
                      <X size={16} color={theme.textSecondary} />
                    </TouchableOpacity>
                  </View>
                ) : (
                  <TouchableOpacity
                    style={[styles.newProfileTrigger, { borderColor: theme.cardBorder }]}
                    onPress={() => setShowAddProfileInput(true)}
                  >
                    <Plus size={15} color={theme.accent} />
                    <Text style={[styles.newProfileTriggerText, { color: theme.accent }]}>
                      {t.addProfileBtn}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* 3. Currency Section */}
            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                <DollarSign size={16} color={theme.accent} />
                <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
                  {t.currencySection}
                </Text>
              </View>

              <View style={styles.currenciesGrid}>
                {POPULAR_CURRENCIES.map((curr) => {
                  const isSelected = settings.currency.code === curr.code;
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
                      onPress={() => updateSettings({ currency: curr })}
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

            {/* 4. Appearance Section */}
            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                <Moon size={16} color={theme.accent} />
                <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
                  {t.appearanceSection}
                </Text>
              </View>

              <View
                style={[
                  styles.switchRow,
                  { backgroundColor: theme.card, borderColor: theme.cardBorder },
                ]}
              >
                <View style={styles.switchLabelGroup}>
                  <Moon size={18} color={theme.textPrimary} />
                  <Text style={[styles.switchLabel, { color: theme.textPrimary }]}>
                    {t.darkModeLabel}
                  </Text>
                </View>

                <Switch
                  value={settings.theme === 'dark'}
                  onValueChange={handleThemeToggle}
                  trackColor={{ false: '#E5E7EB', true: theme.accent }}
                  thumbColor={settings.theme === 'dark' ? '#FFFFFF' : '#F9FAFB'}
                />
              </View>
            </View>

            {/* 5. Backup & Restore */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
                {t.backupSection}
              </Text>

              <View style={styles.buttonRow}>
                <TouchableOpacity
                  style={[
                    styles.actionBtn,
                    { backgroundColor: theme.cardLight, borderColor: theme.cardBorder },
                  ]}
                  onPress={handleExportBackup}
                >
                  <Download size={16} color={theme.textPrimary} />
                  <Text style={[styles.actionBtnText, { color: theme.textPrimary }]}>
                    {t.exportBackupBtn}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.actionBtn,
                    { backgroundColor: theme.cardLight, borderColor: theme.cardBorder },
                  ]}
                  onPress={() => setShowImportBox(!showImportBox)}
                >
                  <Upload size={16} color={theme.accent} />
                  <Text style={[styles.actionBtnText, { color: theme.accent }]}>
                    {t.importBackupBtn}
                  </Text>
                </TouchableOpacity>
              </View>

              {showImportBox && (
                <View style={[styles.importBox, { borderColor: theme.cardBorder }]}>
                  <TextInput
                    style={[
                      styles.importInput,
                      {
                        backgroundColor: theme.cardLight,
                        borderColor: theme.cardBorder,
                        color: theme.textPrimary,
                      },
                    ]}
                    multiline
                    numberOfLines={4}
                    placeholder="Paste JSON snapshot here..."
                    placeholderTextColor={theme.textMuted}
                    value={importJsonText}
                    onChangeText={setImportJsonText}
                  />
                  <TouchableOpacity
                    style={[styles.importConfirmBtn, { backgroundColor: theme.accent }]}
                    onPress={handleImportBackup}
                  >
                    <Text style={styles.importConfirmBtnText}>RESTORE SNAPSHOT</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {/* 6. Reset Section */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.accent }]}>
                {t.resetSection}
              </Text>

              <TouchableOpacity
                style={[
                  styles.resetBtn,
                  { backgroundColor: theme.expenseBg, borderColor: theme.expenseBorder },
                ]}
                onPress={handleResetConfirm}
              >
                <RotateCcw size={16} color={theme.accent} />
                <Text style={[styles.resetBtnText, { color: theme.accent }]}>
                  {t.resetAllDataBtn}
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalContainer: {
    maxHeight: '92%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 1,
    borderBottomWidth: 0,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: -0.3,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  modalContent: {
    paddingHorizontal: 20,
  },
  scrollContent: {
    paddingTop: 16,
    paddingBottom: 80,
    gap: 20,
  },
  section: {
    gap: 10,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
  },
  choiceBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
  },
  choiceBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  profilesList: {
    gap: 8,
  },
  profileCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  profileCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  profileDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  profileName: {
    fontSize: 14,
  },
  activeBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  activeBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  deleteProfileBtn: {
    padding: 6,
  },
  addProfileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  addProfileInput: {
    flex: 1,
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 10,
    fontSize: 13,
    fontWeight: '600',
  },
  confirmAddBtn: {
    width: 40,
    height: 40,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelAddBtn: {
    width: 40,
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  newProfileTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  newProfileTriggerText: {
    fontSize: 13,
    fontWeight: '800',
  },
  currenciesGrid: {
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
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  switchLabelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  switchLabel: {
    fontSize: 14,
    fontWeight: '700',
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  actionBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  importBox: {
    marginTop: 6,
    gap: 8,
  },
  importInput: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 10,
    fontSize: 12,
    textAlignVertical: 'top',
  },
  importConfirmBtn: {
    height: 40,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  importConfirmBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  resetBtnText: {
    fontSize: 13,
    fontWeight: '800',
  },
});
