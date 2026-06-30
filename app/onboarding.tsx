import { router } from 'expo-router';
import { Dumbbell } from 'lucide-react-native';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import AppButton from '@/components/AppButton';
import AppCard from '@/components/AppCard';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { saveProfile } from '@/services/profileService';
import { ExperienceLevel, MainGoal, WeightUnit } from '@/types';

const goals: MainGoal[] = ['strength', 'muscle gain', 'fat loss', 'general fitness'];
const levels: ExperienceLevel[] = ['beginner', 'intermediate', 'advanced'];
const units: WeightUnit[] = ['kg', 'lb'];

export default function OnboardingScreen() {
  const { reloadProfile } = useApp();
  const [name, setName] = useState('');
  const [mainGoal, setMainGoal] = useState<MainGoal>('strength');
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>('beginner');
  const [weightUnit, setWeightUnit] = useState<WeightUnit>('kg');
  const [saving, setSaving] = useState(false);

  async function finish() {
    setSaving(true);
    await saveProfile({ name, mainGoal, experienceLevel, weightUnit });
    await reloadProfile();
    setSaving(false);
    router.replace('/(tabs)/home');
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.heroIcon}>
            <Dumbbell color={colors.black} size={34} />
          </View>
          <Text style={styles.title}>LiftLoop</Text>
          <Text style={styles.tagline}>Lift. Log. Loop. Progress.</Text>
          <Text style={styles.copy}>
            Track workouts, personal records, goals, body metrics, and training tools in a clean offline gym log.
          </Text>
          <AppCard style={styles.form}>
            <Text style={styles.label}>Name</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Your name"
              placeholderTextColor={colors.muted}
              style={styles.input}
              returnKeyType="done"
            />
            <OptionGroup label="Main goal" options={goals} value={mainGoal} onChange={setMainGoal} />
            <OptionGroup label="Experience" options={levels} value={experienceLevel} onChange={setExperienceLevel} />
            <OptionGroup label="Weight unit" options={units} value={weightUnit} onChange={setWeightUnit} />
            <AppButton title="Start LiftLoop" icon={Dumbbell} loading={saving} onPress={finish} />
          </AppCard>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function OptionGroup<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: T[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <View style={styles.optionGroup}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.options}>
        {options.map((option) => (
          <Pressable
            key={option}
            onPress={() => onChange(option)}
            style={[styles.chip, value === option && styles.chipActive]}
          >
            <Text style={[styles.chipText, value === option && styles.chipTextActive]}>{option}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.background,
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  container: {
    gap: spacing.lg,
    padding: spacing.xl,
  },
  heroIcon: {
    alignItems: 'center',
    backgroundColor: colors.accent,
    borderRadius: 8,
    height: 62,
    justifyContent: 'center',
    marginTop: spacing.xl,
    width: 62,
  },
  title: {
    color: colors.text,
    fontSize: typography.h1,
    fontWeight: '900',
  },
  tagline: {
    color: colors.accent,
    fontSize: 19,
    fontWeight: '800',
  },
  copy: {
    color: colors.muted,
    fontSize: 16,
    lineHeight: 24,
  },
  form: {
    gap: spacing.md,
  },
  label: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '800',
    textTransform: 'uppercase',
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
  optionGroup: {
    gap: spacing.sm,
  },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    backgroundColor: colors.surfaceAlt,
    borderColor: colors.border,
    borderRadius: radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  chipActive: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  chipText: {
    color: colors.text,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  chipTextActive: {
    color: colors.black,
  },
});
