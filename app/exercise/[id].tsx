import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Dumbbell, Play } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import AppButton from '@/components/AppButton';
import AppCard from '@/components/AppCard';
import EmptyState from '@/components/EmptyState';
import ProgressChart from '@/components/ProgressChart';
import Screen from '@/components/Screen';
import { colors, spacing } from '@/constants/theme';
import { getExerciseProgressPoints } from '@/services/analyticsService';
import { getExercise, getExerciseHistory, getExercisePerformance } from '@/services/exerciseService';
import { Exercise, ExercisePerformance, ProgressPoint } from '@/types';
import { formatShortDate } from '@/utils/dates';

export default function ExerciseDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [exercise, setExercise] = useState<Exercise | null>(null);
  const [performance, setPerformance] = useState<ExercisePerformance | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [chart, setChart] = useState<ProgressPoint[]>([]);

  const load = useCallback(async () => {
    const numericId = Number(id);
    setExercise(await getExercise(numericId));
    setPerformance(await getExercisePerformance(numericId));
    setHistory(await getExerciseHistory(numericId));
    const points = await getExerciseProgressPoints(numericId);
    setChart(points.oneRepMax);
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  if (!exercise) {
    return (
      <Screen>
        <EmptyState title="Exercise not found" icon={Dumbbell} />
      </Screen>
    );
  }

  return (
    <Screen>
      <AppCard style={styles.hero}>
        <Text style={styles.title}>{exercise.name}</Text>
        <Text style={styles.meta}>
          {exercise.primaryMuscle} • {exercise.equipment} • {exercise.category} • {exercise.difficulty}
        </Text>
        <View style={styles.tags}>
          {exercise.secondaryMuscles.map((muscle) => (
            <Text key={muscle} style={styles.tag}>
              {muscle}
            </Text>
          ))}
        </View>
        <AppButton
          title="Start Workout with This Exercise"
          icon={Play}
          onPress={() => router.push({ pathname: '/workout/active', params: { exerciseId: exercise.id } })}
        />
      </AppCard>

      <AppCard style={styles.card}>
        <Text style={styles.sectionTitle}>Form Tips</Text>
        {exercise.tips.map((item) => (
          <Text key={item} style={styles.bullet}>
            • {item}
          </Text>
        ))}
      </AppCard>

      <AppCard style={styles.card}>
        <Text style={styles.sectionTitle}>Common Mistakes</Text>
        {exercise.mistakes.map((item) => (
          <Text key={item} style={styles.bullet}>
            • {item}
          </Text>
        ))}
        {exercise.safetyNote ? <Text style={styles.safety}>{exercise.safetyNote}</Text> : null}
      </AppCard>

      <AppCard style={styles.card}>
        <Text style={styles.sectionTitle}>Best Performance</Text>
        <Text style={styles.metric}>Best set: {performance?.bestSetLabel ?? 'No sets logged yet'}</Text>
        <Text style={styles.metric}>
          Best estimated 1RM: {performance?.bestEstimatedOneRepMax ? performance.bestEstimatedOneRepMax.toFixed(1) : '—'}
        </Text>
        <Text style={styles.meta}>{performance?.progressionNote}</Text>
      </AppCard>

      <AppCard>
        <ProgressChart title="Estimated 1RM Progress" data={chart} emptyText="No progress yet. Log this exercise to see charts." />
      </AppCard>

      <AppCard style={styles.card}>
        <Text style={styles.sectionTitle}>Previous Workout History</Text>
        {history.length ? (
          history.slice(0, 12).map((row, index) => (
            <View key={`${row.workout_id}-${index}`} style={styles.historyRow}>
              <View style={styles.grow}>
                <Text style={styles.historyTitle}>{row.name}</Text>
                <Text style={styles.meta}>{formatShortDate(row.finished_at)}</Text>
              </View>
              <Text style={styles.historyValue}>
                {row.weight} x {row.reps}
              </Text>
            </View>
          ))
        ) : (
          <EmptyState title="No progress yet. Log this exercise to see charts." />
        )}
      </AppCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    gap: spacing.md,
  },
  title: {
    color: colors.text,
    fontSize: 26,
    fontWeight: '900',
  },
  meta: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19,
    textTransform: 'capitalize',
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tag: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: 8,
    color: colors.text,
    overflow: 'hidden',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  card: {
    gap: spacing.sm,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
  },
  bullet: {
    color: colors.text,
    fontSize: 14,
    lineHeight: 21,
  },
  safety: {
    color: colors.warning,
    fontSize: 14,
    fontWeight: '800',
    lineHeight: 20,
  },
  metric: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
  },
  historyRow: {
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
  historyTitle: {
    color: colors.text,
    fontWeight: '800',
  },
  historyValue: {
    color: colors.accent,
    fontWeight: '900',
  },
});
