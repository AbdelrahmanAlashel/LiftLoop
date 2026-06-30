import { router, useFocusEffect } from 'expo-router';
import { Activity, BarChart3, Dumbbell, Trophy } from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import AppCard from '@/components/AppCard';
import EmptyState from '@/components/EmptyState';
import ProgressChart from '@/components/ProgressChart';
import Screen from '@/components/Screen';
import SearchBar from '@/components/SearchBar';
import { colors, radius, spacing } from '@/constants/theme';
import {
  getExerciseProgressPoints,
  getMuscleFrequency,
  getPersonalRecordHistory,
  getWeeklyVolume,
  getWeeklyWorkoutCounts,
} from '@/services/analyticsService';
import { getExercises } from '@/services/exerciseService';
import { Exercise, ProgressPoint } from '@/types';
import { formatShortDate } from '@/utils/dates';

export default function ProgressScreen() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [query, setQuery] = useState('');
  const [charts, setCharts] = useState<{
    bestWeight: ProgressPoint[];
    volume: ProgressPoint[];
    oneRepMax: ProgressPoint[];
    reps: ProgressPoint[];
  }>({ bestWeight: [], volume: [], oneRepMax: [], reps: [] });
  const [weeklyCounts, setWeeklyCounts] = useState<ProgressPoint[]>([]);
  const [weeklyVolume, setWeeklyVolume] = useState<ProgressPoint[]>([]);
  const [muscles, setMuscles] = useState<ProgressPoint[]>([]);
  const [records, setRecords] = useState<any[]>([]);

  const filteredExercises = useMemo(
    () => exercises.filter((exercise) => exercise.name.toLowerCase().includes(query.toLowerCase())),
    [exercises, query],
  );

  const load = useCallback(async () => {
    const loadedExercises = await getExercises();
    setExercises(loadedExercises);
    const activeId = selectedId ?? loadedExercises[0]?.id ?? null;
    setSelectedId(activeId);
    if (activeId) setCharts(await getExerciseProgressPoints(activeId));
    setWeeklyCounts(await getWeeklyWorkoutCounts());
    setWeeklyVolume(await getWeeklyVolume());
    setMuscles(await getMuscleFrequency());
    setRecords(await getPersonalRecordHistory());
  }, [selectedId]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  async function selectExercise(id: number) {
    setSelectedId(id);
    setCharts(await getExerciseProgressPoints(id));
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.title}>Progress</Text>
        <Text style={styles.subtitle}>Track volume, load, reps, records, and muscle frequency.</Text>
      </View>
      <AppCard style={styles.selector}>
        <SearchBar value={query} onChangeText={setQuery} placeholder="Find exercise" />
        <View style={styles.chips}>
          {filteredExercises.slice(0, 12).map((exercise) => (
            <Pressable
              key={exercise.id}
              onPress={() => selectExercise(exercise.id)}
              style={[styles.chip, selectedId === exercise.id && styles.activeChip]}
            >
              <Text style={[styles.chipText, selectedId === exercise.id && styles.activeChipText]}>{exercise.name}</Text>
            </Pressable>
          ))}
        </View>
      </AppCard>

      <AppCard>
        <ProgressChart title="Best Weight Over Time" data={charts.bestWeight} emptyText="No progress yet. Log this exercise to see charts." />
      </AppCard>
      <AppCard>
        <ProgressChart title="Total Volume Over Time" data={charts.volume} />
      </AppCard>
      <AppCard>
        <ProgressChart title="Estimated 1RM Over Time" data={charts.oneRepMax} />
      </AppCard>
      <AppCard>
        <ProgressChart title="Best Reps Over Time" data={charts.reps} />
      </AppCard>

      <View style={styles.twoCol}>
        <AppCard style={styles.chartCard}>
          <ProgressChart title="Weekly Workout Count" data={weeklyCounts} type="bar" />
        </AppCard>
        <AppCard style={styles.chartCard}>
          <ProgressChart title="Weekly Volume" data={weeklyVolume} type="bar" />
        </AppCard>
      </View>

      <AppCard>
        <ProgressChart title="Muscle Group Frequency" data={muscles} type="bar" />
      </AppCard>

      <AppCard style={styles.records}>
        <Text style={styles.sectionTitle}>Personal Record History</Text>
        {records.length ? (
          records.map((record) => (
            <Pressable
              key={record.id}
              style={styles.record}
              onPress={() => record.exercise_id && router.push({ pathname: '/exercise/[id]', params: { id: record.exercise_id } })}
            >
              <Trophy color={colors.warning} size={18} />
              <View style={styles.grow}>
                <Text style={styles.recordTitle}>{record.exercise_name}</Text>
                <Text style={styles.meta}>
                  {String(record.type).replaceAll('_', ' ')} • {Number(record.value).toFixed(1)} •{' '}
                  {formatShortDate(record.created_at)}
                </Text>
              </View>
            </Pressable>
          ))
        ) : (
          <EmptyState title="No progress yet. Log this exercise to see charts." icon={BarChart3} />
        )}
      </AppCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.xs,
  },
  title: {
    color: colors.text,
    fontSize: 25,
    fontWeight: '900',
  },
  subtitle: {
    color: colors.muted,
    fontSize: 14,
  },
  selector: {
    gap: spacing.md,
  },
  chips: {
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
  activeChip: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  chipText: {
    color: colors.text,
    fontWeight: '700',
  },
  activeChipText: {
    color: colors.black,
  },
  twoCol: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  chartCard: {
    flex: 1,
    minWidth: 280,
  },
  records: {
    gap: spacing.md,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
  },
  record: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
  },
  grow: {
    flex: 1,
  },
  recordTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
  },
  meta: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 18,
    textTransform: 'capitalize',
  },
});
