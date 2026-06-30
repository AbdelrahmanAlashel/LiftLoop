import * as Clipboard from 'expo-clipboard';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import { router } from 'expo-router';
import { Download, Info, Moon, RefreshCw, Trash2, Upload, User } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import AppButton from '@/components/AppButton';
import AppCard from '@/components/AppCard';
import { confirmDialog } from '@/components/ConfirmDialog';
import Screen from '@/components/Screen';
import { colors, radius, spacing } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { clearUserData, exportAllData, importAllData } from '@/db/database';
import { resetOnboarding, updateProfile } from '@/services/profileService';
import { ThemeMode, WeightUnit } from '@/types';

export default function SettingsScreen() {
  const { profile, reloadProfile } = useApp();
  const [name, setName] = useState(profile?.name ?? '');
  const [unit, setUnit] = useState<WeightUnit>(profile?.weightUnit ?? 'kg');
  const [themeMode, setThemeMode] = useState<ThemeMode>(profile?.themeMode ?? 'dark');

  useEffect(() => {
    setName(profile?.name ?? '');
    setUnit(profile?.weightUnit ?? 'kg');
    setThemeMode(profile?.themeMode ?? 'dark');
  }, [profile]);

  async function saveSettings() {
    await updateProfile({ name, weightUnit: unit, themeMode });
    await reloadProfile();
    Alert.alert('Saved', 'Your LiftLoop settings were updated.');
  }

  async function exportData() {
    const payload = await exportAllData();
    const json = JSON.stringify(payload, null, 2);
    const uri = `${FileSystem.documentDirectory}liftloop-export.json`;
    await FileSystem.writeAsStringAsync(uri, json, { encoding: FileSystem.EncodingType.UTF8 });
    const canShare = await import('expo-sharing').then((Sharing) => Sharing.isAvailableAsync());
    if (canShare) {
      const Sharing = await import('expo-sharing');
      await Sharing.shareAsync(uri);
    } else {
      await Clipboard.setStringAsync(json);
      Alert.alert('Copied', 'Export JSON was copied to the clipboard.');
    }
  }

  async function importData() {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: 'application/json', copyToCacheDirectory: true });
      if (result.canceled || !result.assets?.[0]?.uri) return;
      const content = await FileSystem.readAsStringAsync(result.assets[0].uri, { encoding: FileSystem.EncodingType.UTF8 });
      const payload = JSON.parse(content);
      confirmDialog('Overwrite local data?', 'Importing replaces current LiftLoop data on this device.', async () => {
        try {
          await importAllData(payload);
          await reloadProfile();
          Alert.alert('Imported', 'Your LiftLoop data was restored.');
        } catch (error) {
          Alert.alert('Invalid file', error instanceof Error ? error.message : 'Could not import this JSON file.');
        }
      });
    } catch {
      Alert.alert('Import failed', 'LiftLoop could not read that JSON file.');
    }
  }

  async function clearData() {
    await clearUserData();
    await reloadProfile();
    router.replace('/onboarding');
  }

  async function resetIntro() {
    await resetOnboarding();
    await reloadProfile();
    router.replace('/onboarding');
  }

  return (
    <Screen>
      <View>
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.subtitle}>Local-only controls for profile, storage, and LiftLoop data.</Text>
      </View>

      <AppCard style={styles.card}>
        <View style={styles.sectionHeader}>
          <User color={colors.accent} size={22} />
          <Text style={styles.sectionTitle}>Profile</Text>
        </View>
        <TextInput value={name} onChangeText={setName} placeholder="Name" placeholderTextColor={colors.muted} style={styles.input} />
        <ChoiceRow label="Weight unit" options={['kg', 'lb']} value={unit} onChange={(value) => setUnit(value as WeightUnit)} />
        <ChoiceRow
          label="Theme"
          options={['dark', 'light']}
          value={themeMode}
          onChange={(value) => setThemeMode(value as ThemeMode)}
        />
        <AppButton title="Save Settings" icon={Moon} onPress={saveSettings} />
      </AppCard>

      <AppCard style={styles.card}>
        <View style={styles.sectionHeader}>
          <Download color={colors.accentBlue} size={22} />
          <Text style={styles.sectionTitle}>Data</Text>
        </View>
        <AppButton title="Export Data as JSON" icon={Download} variant="secondary" onPress={exportData} />
        <AppButton title="Import Data from JSON" icon={Upload} variant="secondary" onPress={importData} />
        <AppButton title="Reset Onboarding" icon={RefreshCw} variant="secondary" onPress={resetIntro} />
        <AppButton
          title="Clear All Data"
          icon={Trash2}
          variant="danger"
          onPress={() => confirmDialog('Clear all data?', 'This removes workouts, goals, body metrics, and profile data.', clearData, 'Clear')}
        />
      </AppCard>

      <AppCard style={styles.card}>
        <View style={styles.sectionHeader}>
          <Info color={colors.warning} size={22} />
          <Text style={styles.sectionTitle}>About LiftLoop</Text>
        </View>
        <Text style={styles.meta}>
          LiftLoop is an offline-first gym performance tracker for logging workouts, personal records, goals, body metrics,
          and progress charts on Android and iOS.
        </Text>
        <Text style={styles.meta}>All first-version data is stored locally in SQLite on this device.</Text>
      </AppCard>
    </Screen>
  );
}

function ChoiceRow({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <View style={styles.choiceBlock}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.choices}>
        {options.map((option) => (
          <Pressable key={option} onPress={() => onChange(option)} style={[styles.choice, value === option && styles.choiceActive]}>
            <Text style={[styles.choiceText, value === option && styles.choiceTextActive]}>{option}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.text,
    fontSize: 25,
    fontWeight: '900',
  },
  subtitle: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
  },
  card: {
    gap: spacing.md,
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
  },
  input: {
    backgroundColor: colors.surfaceAlt,
    borderColor: colors.border,
    borderRadius: radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
    color: colors.text,
    fontSize: 16,
    minHeight: 50,
    paddingHorizontal: spacing.md,
  },
  choiceBlock: {
    gap: spacing.sm,
  },
  label: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  choices: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  choice: {
    backgroundColor: colors.surfaceAlt,
    borderColor: colors.border,
    borderRadius: radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  choiceActive: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  choiceText: {
    color: colors.text,
    fontWeight: '800',
    textTransform: 'capitalize',
  },
  choiceTextActive: {
    color: colors.black,
  },
  meta: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
  },
});
