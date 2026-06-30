import { useFocusEffect } from 'expo-router';
import { Scale, Trash2 } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';

import AppButton from '@/components/AppButton';
import AppCard from '@/components/AppCard';
import { confirmDialog } from '@/components/ConfirmDialog';
import EmptyState from '@/components/EmptyState';
import ProgressChart from '@/components/ProgressChart';
import Screen from '@/components/Screen';
import { colors, radius, spacing } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { addBodyMetric, deleteBodyMetric, getBodyMetrics, latestHeight } from '@/services/bodyMetricService';
import { BodyMetric } from '@/types';
import { calculateBmi, formatWeight } from '@/utils/calculations';
import { formatShortDate } from '@/utils/dates';
import { parseNumber } from '@/utils/units';

export default function BodyMetricsScreen() {
  const { profile } = useApp();
  const [metrics, setMetrics] = useState<BodyMetric[]>([]);
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [notes, setNotes] = useState('');

  const load = useCallback(async () => {
    const rows = await getBodyMetrics();
    setMetrics(rows);
    const lastHeight = latestHeight(rows);
    if (lastHeight) setHeight(String(lastHeight));
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  async function save() {
    const parsedWeight = parseNumber(weight);
    if (!parsedWeight) {
      Alert.alert('Weight required', 'Enter your body weight before saving.');
      return;
    }
    await addBodyMetric({ bodyWeight: parsedWeight, height: parseNumber(height) || undefined, notes });
    setWeight('');
    setNotes('');
    load();
  }

  const unit = profile?.weightUnit ?? 'kg';
  const latest = metrics.at(-1);
  const bmi = calculateBmi(latest?.bodyWeight ?? 0, latest?.height);

  return (
    <Screen>
      <View>
        <Text style={styles.title}>Body Metrics</Text>
        <Text style={styles.subtitle}>Track body weight changes locally. BMI is shown only as a simple calculator output.</Text>
      </View>
      <AppCard style={styles.card}>
        <Text style={styles.sectionTitle}>Add Entry</Text>
        <View style={styles.inputRow}>
          <TextInput
            keyboardType="decimal-pad"
            value={weight}
            onChangeText={setWeight}
            placeholder={`Body weight (${unit})`}
            placeholderTextColor={colors.muted}
            style={[styles.input, styles.inputFlex]}
          />
          <TextInput
            keyboardType="decimal-pad"
            value={height}
            onChangeText={setHeight}
            placeholder="Height (cm)"
            placeholderTextColor={colors.muted}
            style={[styles.input, styles.inputFlex]}
          />
        </View>
        <TextInput value={notes} onChangeText={setNotes} placeholder="Notes" placeholderTextColor={colors.muted} style={styles.input} />
        <AppButton title="Save Metric" icon={Scale} onPress={save} />
      </AppCard>

      <AppCard style={styles.card}>
        <Text style={styles.sectionTitle}>Latest</Text>
        {latest ? (
          <>
            <Text style={styles.big}>{formatWeight(latest.bodyWeight, unit)}</Text>
            <Text style={styles.meta}>
              {formatShortDate(latest.date)}
              {bmi ? ` • BMI ${bmi.toFixed(1)}` : ''}. No medical advice is provided.
            </Text>
          </>
        ) : (
          <EmptyState title="No body metrics yet." icon={Scale} />
        )}
      </AppCard>

      <AppCard>
        <ProgressChart
          title="Body Weight Progress"
          data={metrics.map((metric) => ({ label: formatShortDate(metric.date), value: metric.bodyWeight }))}
          emptyText="No body metrics yet."
        />
      </AppCard>

      <AppCard style={styles.card}>
        <Text style={styles.sectionTitle}>Entries</Text>
        {metrics.length ? (
          [...metrics].reverse().map((metric) => (
            <View key={metric.id} style={styles.entryRow}>
              <View style={styles.grow}>
                <Text style={styles.entryTitle}>{formatWeight(metric.bodyWeight, unit)}</Text>
                <Text style={styles.meta}>{formatShortDate(metric.date)}</Text>
                {metric.notes ? <Text style={styles.meta}>{metric.notes}</Text> : null}
              </View>
              <AppButton
                title=""
                icon={Trash2}
                compact
                variant="ghost"
                style={styles.iconButton}
                onPress={() =>
                  confirmDialog('Delete entry?', 'This body metric entry will be removed.', async () => {
                    await deleteBodyMetric(metric.id);
                    load();
                  })
                }
              />
            </View>
          ))
        ) : (
          <EmptyState title="No body metrics yet." />
        )}
      </AppCard>
    </Screen>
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
  inputFlex: {
    flex: 1,
    minWidth: 130,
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
  big: {
    color: colors.accent,
    fontSize: 30,
    fontWeight: '900',
  },
  meta: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19,
  },
  entryRow: {
    alignItems: 'center',
    borderTopColor: colors.border,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: spacing.md,
    paddingTop: spacing.sm,
  },
  grow: {
    flex: 1,
  },
  entryTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
  },
  iconButton: {
    width: 42,
  },
});
