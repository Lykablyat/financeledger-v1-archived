import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Switch,
  Alert,
} from 'react-native';
import { useFinanceStore } from '../store/useFinanceStore';
import { THEME } from '../constants/theme';
import { POPULAR_CURRENCIES } from '../constants/currencies';
import {
  X,
  Moon,
  Download,
  Upload,
} from 'lucide-react-native';

interface SettingsModalProps {
  visible: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  visible,
  onClose,
}) => {
  const {
    settings,
    updateSettings,
    exportDataSnapshot,
    importDataSnapshot,
    resetToDefaults,
  } = useFinanceStore();

  const theme = THEME[settings.theme];

  const [jsonInput, setJsonInput] = useState<string>('');
  const [showImportBox, setShowImportBox] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>('');

  const handleExport = () => {
    const data = exportDataSnapshot();
    setJsonInput(data);
    setStatusMessage('Backup generated below. Copy and store it safely.');
    setShowImportBox(true);
  };

  const handleImport = async () => {
    if (!jsonInput.trim()) {
      setStatusMessage('Please paste valid backup data.');
      return;
    }
    const res = await importDataSnapshot(jsonInput.trim());
    setStatusMessage(res.message);
    if (res.success) {
      setTimeout(() => {
        setShowImportBox(false);
        setJsonInput('');
      }, 1200);
    }
  };

  const handleToggleDarkMode = (value: boolean) => {
    updateSettings({ theme: value ? 'dark' : 'light' });
  };

  const handleResetPress = () => {
    Alert.alert(
      'Reset All Data?',
      'This action is permanent and UNRECOVERABLE.\n\nAll recorded transactions, financing commitments, and custom budgets will be permanently erased.\n\nWe strongly advise making an Export Backup first before resetting.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset Everything',
          style: 'destructive',
          onPress: async () => {
            await resetToDefaults();
            setStatusMessage('Data reset to defaults.');
            setTimeout(() => {
              onClose();
            }, 800);
          },
        },
      ],
      { cancelable: true }
    );
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={[styles.modalCard, { backgroundColor: theme.bg, borderColor: theme.cardBorder }]}>
          {/* Header */}
          <View style={[styles.modalHeader, { borderBottomColor: theme.cardBorder }]}>
            <Text style={[styles.modalTitle, { color: theme.textPrimary }]}>
              Settings
            </Text>

            <TouchableOpacity
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: theme.cardLight }]}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <X size={16} color={theme.textPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
            {/* Status Message */}
            {statusMessage.length > 0 && (
              <View style={[styles.statusBanner, { backgroundColor: theme.cardLight, borderColor: theme.cardBorder }]}>
                <Text style={[styles.statusText, { color: theme.accent }]}>{statusMessage}</Text>
              </View>
            )}

            {/* Currency Selector */}
            <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
              Currency
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.currencyRow}>
              {POPULAR_CURRENCIES.map((curr) => {
                const isSelected = settings.currency.code === curr.code;
                return (
                  <TouchableOpacity
                    key={curr.code}
                    style={[
                      styles.currChip,
                      {
                        backgroundColor: isSelected ? theme.accent : theme.card,
                        borderColor: isSelected ? theme.accent : theme.cardBorder,
                      },
                    ]}
                    onPress={() => updateSettings({ currency: curr })}
                  >
                    <Text
                      style={[
                        styles.currChipText,
                        { color: isSelected ? '#FFFFFF' : theme.textPrimary, fontWeight: isSelected ? '700' : '500' },
                      ]}
                    >
                      {curr.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Dark Mode Switch Row */}
            <Text style={[styles.sectionTitle, { color: theme.textSecondary, marginTop: 14 }]}>
              Appearance
            </Text>
            <TouchableOpacity
              style={[styles.toggleRow, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}
              onPress={() => handleToggleDarkMode(settings.theme !== 'dark')}
              activeOpacity={0.8}
            >
              <View style={styles.toggleLeft}>
                <Moon size={18} color={theme.textPrimary} />
                <Text style={[styles.toggleLabel, { color: theme.textPrimary }]}>
                  Dark Mode
                </Text>
              </View>
              <Switch
                value={settings.theme === 'dark'}
                onValueChange={handleToggleDarkMode}
                trackColor={{ false: theme.cardLight, true: theme.accent }}
                thumbColor="#FFFFFF"
              />
            </TouchableOpacity>

            {/* Data Backup & Restore */}
            <Text style={[styles.sectionTitle, { color: theme.textSecondary, marginTop: 16 }]}>
              Backup & Restore
            </Text>

            <View style={styles.backupActionsRow}>
              <TouchableOpacity
                style={[styles.backupActionBtn, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}
                onPress={handleExport}
              >
                <Download size={16} color={theme.textPrimary} />
                <Text style={[styles.backupActionText, { color: theme.textPrimary }]}>
                  Export Backup
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.backupActionBtn, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}
                onPress={() => {
                  setShowImportBox(!showImportBox);
                  setJsonInput('');
                }}
              >
                <Upload size={16} color={theme.accent} />
                <Text style={[styles.backupActionText, { color: theme.textPrimary }]}>
                  Import Backup
                </Text>
              </TouchableOpacity>
            </View>

            {/* Box for export/import */}
            {showImportBox && (
              <View style={[styles.jsonBoxWrap, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
                <TextInput
                  style={[styles.jsonInput, { color: theme.textPrimary, backgroundColor: theme.inputBg, borderColor: theme.inputBorder }]}
                  value={jsonInput}
                  onChangeText={setJsonInput}
                  placeholder="Paste backup data here..."
                  placeholderTextColor={theme.textMuted}
                  multiline
                  numberOfLines={5}
                />
                <TouchableOpacity
                  style={[styles.restoreBtn, { backgroundColor: theme.accent }]}
                  onPress={handleImport}
                >
                  <Text style={styles.restoreBtnText}>Restore Backup</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Reset Section */}
            <Text style={[styles.sectionTitle, { color: theme.expense, marginTop: 20 }]}>
              Reset
            </Text>
            <TouchableOpacity
              style={[styles.resetBtn, { backgroundColor: theme.expenseBg, borderColor: theme.expenseBorder }]}
              onPress={handleResetPress}
            >
              <Text style={[styles.resetBtnText, { color: theme.expense }]}>
                Reset All Data
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    height: '78%',
    borderWidth: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '900',
  },
  closeBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  body: {
    padding: 16,
    flex: 1,
  },
  statusBanner: {
    padding: 8,
    borderRadius: 6,
    borderWidth: 1,
    marginBottom: 10,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  currencyRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  currChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    marginRight: 6,
  },
  currChipText: {
    fontSize: 11,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  toggleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  toggleLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
  backupActionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  backupActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    gap: 6,
  },
  backupActionText: {
    fontSize: 12,
    fontWeight: '700',
  },
  jsonBoxWrap: {
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 4,
    marginBottom: 6,
  },
  jsonInput: {
    height: 70,
    borderRadius: 6,
    borderWidth: 1,
    padding: 6,
    fontSize: 11,
    textAlignVertical: 'top',
  },
  restoreBtn: {
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 6,
  },
  restoreBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  resetBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 11,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 30,
  },
  resetBtnText: {
    fontSize: 13,
    fontWeight: '800',
  },
});
