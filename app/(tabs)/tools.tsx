import { router, useFocusEffect } from 'expo-router';
import { Activity, Calculator, Ruler, Scale, TimerReset } from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';

import AppButton from '@/components/AppButton';
import AppCard from '@/components/AppCard';
import ProgressChart from '@/components/ProgressChart';
import Screen from '@/components/Screen';
import Timer from '@/components/Timer';
import { colors, radius, spacing } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { addBodyMetric, getBodyMetrics } from '@/services/bodyMetricService';
import { BodyMetric } from '@/types';
import { calculateBmi, calculatePlates, calculateWarmupSets, estimateOneRepMax, formatWeight } from '@/utils/calculations';
import { formatShortDate } from '@/utils/dates';
import { parseNumber } from '@/utils/units';

export default function ToolsScreen() {
  const { profile } = useApp();
  const unit = profile?.weightUnit ?? 'kg';
  const [targetWeight, setTargetWeight] = useState('100');
  const [barWeight, setBarWeight] = useState(unit === 'kg' ? '20' : '45');
  const [workingWeight, setWorkingWeight] = useState('100');
  const [oneRmWeight, setOneRmWeight] = useState('80');
  const [oneRmReps, setOneRmReps] = useState('8');
  const [bodyWeight, setBodyWeight] = useState('');
  const [height, setHeight] = useState('');
  const [metrics, setMetrics] = useState<BodyMetric[]>([]);

  const loadMetrics = useCallback(async () => {
    setMetrics(await getBodyMetrics());
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadMetrics();
    }, [loadMetrics]),
  );

  const plates = useMemo(
    () => calculatePlates(parseNumber(targetWeight), parseNumber(barWeight), unit),
    [barWeight, targetWeight, unit],
  );
  const warmups = useMemo(() => calculateWarmupSets(parseNumber(workingWeight), unit), [unit, workingWeight]);
  const oneRm = estimateOneRepMax(parseNumber(oneRmWeight), parseNumber(oneRmReps));
  const latestMetric = metrics.at(-1);
  const bmi = calculateBmi(latestMetric?.bodyWeight ?? 0, latestMetric?.height);

  async function saveMetric() {
    const parsedWeight = parseNumber(bodyWeight);
    if (!parsedWeight) {
      Alert.alert('Body weight required', 'Enter a body weight before saving.');
      return;
    }
    await addBodyMetric({ bodyWeight: parsedWeight, height: parseNumber(height) || undefined });
    setBodyWeight('');
    setHeight('');
    loadMetrics();
  }

  return (
    <Screen>
      <View>
        <Text style={styles.title}>Gym Tools</Text>
        <Text style={styles.subtitle}>Fast calculators and trackers for the session you are in right now.</Text>
      </View>

      <Timer />

      <AppCard style={styles.tool}>
        <View style={styles.toolHeader}>
          <Calculator color={colors.accent} size={22} />
          <Text style={styles.sectionTitle}>Plate Calculator</Text>
        </View>
        <View style={styles.inputRow}>
          <Input label={`Target (${unit})`} value={targetWeight} onChangeText={setTargetWeight} />
          <Input label={`Bar (${unit})`} value={barWeight} onChangeText={setBarWeight} />
        </View>
        <Text style={styles.resultTitle}>Per side</Text>
        {plates.length ? (
          plates.map((plate) => (
            <Text key={plate.plate} style={styles.resultText}>
              {plate.count} x {plate.plate}
              {unit}
            </Text>
          ))
        ) : (
          <Text style={styles.meta}>No plates needed or target is below the bar weight.</Text>
        )}
      </AppCard>

      <AppCard style={styles.tool}>
        <View style={styles.toolHeader}>
          <Activity color={colors.accentBlue} size={22} />
          <Text style={styles.sectionTitle}>Warm-Up Set Calculator</Text>
        </View>
        <Input label={`Working weight (${unit})`} value={workingWeight} onChangeText={setWorkingWeight} />
        {warmups.map((set) => (
          <View key={set.percent} style={styles.resultRow}>
            <Text style={styles.resultText}>{set.percent}%</Text>
            <Text style={styles.resultText}>
              {formatWeight(set.weight, unit)} x {set.reps}
            </Text>
          </View>
        ))}
      </AppCard>

      <AppCard style={styles.tool}>
        <View style={styles.toolHeader}>
          <Ruler color={colors.purple} size={22} />
          <Text style={styles.sectionTitle}>Estimated 1RM</Text>
        </View>
        <View style={styles.inputRow}>
          <Input label={`Weight (${unit})`} value={oneRmWeight} onChangeText={setOneRmWeight} />
          <Input label="Reps" value={oneRmReps} onChangeText={setOneRmReps} />
        </View>
        <Text style={styles.bigResult}>{formatWeight(oneRm, unit)}</Text>
        <Text style={styles.meta}>Uses the Epley formula: weight * (1 + reps / 30).</Text>
      </AppCard>

      <AppCard style={styles.tool}>
        <View style={styles.toolHeader}>
          <Scale color={colors.warning} size={22} />
          <Text style={styles.sectionTitle}>Body Metrics Tracker</Text>
        </View>
        <View style={styles.inputRow}>
          <Input label={`Body weight (${unit})`} value={bodyWeight} onChangeText={setBodyWeight} />
          <Input label="Height (cm)" value={height} onChangeText={setHeight} />
        </View>
        <AppButton title="Save Body Metric" icon={Scale} compact onPress={saveMetric} />
        {latestMetric ? (
          <Text style={styles.meta}>
            Latest: {formatWeight(latestMetric.bodyWeight, unit)}
            {bmi ? ` • BMI ${bmi.toFixed(1)}` : ''}. LiftLoop does not provide medical advice.
          </Text>
        ) : null}
        <ProgressChart
          title="Body Weight Progress"
          data={metrics.map((metric) => ({ label: formatShortDate(metric.date), value: metric.bodyWeight }))}
          emptyText="No body metrics yet."
        />
        <AppButton title="Open Body Metrics" icon={TimerReset} variant="secondary" compact onPress={() => router.push('/body-metrics')} />
      </AppCard>
    </Screen>
  );
}

function Input({
  label,
  value,
  onChangeText,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
}) {
  return (
    <View style={styles.inputBlock}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        keyboardType="decimal-pad"
        value={value}
        onChangeText={onChangeText}
        placeholder="0"
        placeholderTextColor={colors.muted}
        style={styles.input}
      />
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
  tool: {
    gap: spacing.md,
  },
  toolHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
  },
  inputRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  inputBlock: {
    flex: 1,
    minWidth: 130,
    gap: spacing.xs,
  },
  label: {
    color: colors.muted,
    fontSize: 12,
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
    minHeight: 48,
    paddingHorizontal: spacing.md,
  },
  resultTitle: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  resultText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
    textTransform: 'capitalize',
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  bigResult: {
    color: colors.accent,
    fontSize: 30,
    fontWeight: '900',
  },
  meta: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19,
  },
});
