import { router, useFocusEffect } from 'expo-router';
import { Copy, Dumbbell, Search, Trash2, Trophy } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import AppButton from '@/components/AppButton';
import AppCard from '@/components/AppCard';
import { confirmDialog } from '@/components/ConfirmDialog';
import EmptyState from '@/components/EmptyState';
import Screen from '@/components/Screen';
import SearchBar from '@/components/SearchBar';
import { colors, spacing } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { deleteWorkout, getWorkouts } from '@/services/workoutService';
import { formatDuration, formatWeight } from '@/utils/calculations';
import { formatLongDate } from '@/utils/dates';

interface WorkoutSummary {
  id: number;
  name: string;
  finishedAt: string;
  durationSeconds: number;
  exerciseCount: number;
  totalSets: number;
  totalVolume: number;
  prCount: number;
}

export default function WorkoutsScreen() {
  const { profile } = useApp();
  const [query, setQuery] = useState('');
  const [workouts, setWorkouts] = useState<WorkoutSummary[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setRefreshing(true);
    setWorkouts((await getWorkouts(query)) as WorkoutSummary[]);
    setRefreshing(false);
  }, [query]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  async function remove(id: number) {
    await deleteWorkout(id);
    load();
  }

  return (
    <Screen refreshing={refreshing} onRefresh={load}>
      <View style={styles.header}>
        <Text style={styles.title}>Workout History</Text>
        <AppButton title="Start" icon={Dumbbell} compact onPress={() => router.push('/workout/active')} />
      </View>
      <SearchBar value={query} onChangeText={setQuery} placeholder="Search workouts" />
      <AppButton title="Search History" icon={Search} variant="secondary" compact onPress={load} />

      {workouts.length ? (
        workouts.map((workout) => (
          <Pressable key={workout.id} onPress={() => router.push({ pathname: '/workout/[id]', params: { id: workout.id } })}>
            {({ pressed }) => (
              <AppCard style={[styles.workoutCard, pressed && styles.pressed]}>
                <View style={styles.row}>
                  <View style={styles.grow}>
                    <View style={styles.titleLine}>
                      <Text style={styles.workoutName}>{workout.name}</Text>
                      {workout.prCount ? (
                        <View style={styles.prBadge}>
                          <Trophy color={colors.warning} size={13} />
                          <Text style={styles.prText}>{workout.prCount}</Text>
                        </View>
                      ) : null}
                    </View>
                    <Text style={styles.meta}>{formatLongDate(workout.finishedAt)}</Text>
                    <Text style={styles.meta}>
                      {formatDuration(workout.durationSeconds)} • {workout.exerciseCount} exercises • {workout.totalSets} sets
                    </Text>
                    <Text style={styles.volume}>{formatWeight(workout.totalVolume, profile?.weightUnit ?? 'kg')} volume</Text>
                  </View>
                </View>
                <View style={styles.actions}>
                  <AppButton
                    title="Repeat"
                    icon={Copy}
                    variant="secondary"
                    compact
                    onPress={() => router.push({ pathname: '/workout/active', params: { workoutId: workout.id } })}
                  />
                  <AppButton
                    title="Delete"
                    icon={Trash2}
                    variant="ghost"
                    compact
                    onPress={() =>
                      confirmDialog('Delete workout?', 'This workout and its sets will be removed from LiftLoop.', () =>
                        remove(workout.id),
                      )
                    }
                  />
                </View>
              </AppCard>
            )}
          </Pressable>
        ))
      ) : (
        <EmptyState
          title="No workouts yet. Start your first workout."
          message="Your finished sessions will appear here with volume, sets, duration, and PR badges."
          icon={Dumbbell}
          actionLabel="Start Workout"
          onAction={() => router.push('/workout/active')}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  title: {
    color: colors.text,
    fontSize: 25,
    fontWeight: '900',
  },
  workoutCard: {
    gap: spacing.md,
  },
  pressed: {
    opacity: 0.72,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  grow: {
    flex: 1,
    gap: spacing.xs,
  },
  titleLine: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  workoutName: {
    color: colors.text,
    flex: 1,
    fontSize: 18,
    fontWeight: '900',
  },
  meta: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 18,
  },
  volume: {
    color: colors.accent,
    fontSize: 14,
    fontWeight: '800',
  },
  prBadge: {
    alignItems: 'center',
    backgroundColor: '#3a2f10',
    borderRadius: 8,
    flexDirection: 'row',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  prText: {
    color: colors.warning,
    fontSize: 12,
    fontWeight: '900',
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
