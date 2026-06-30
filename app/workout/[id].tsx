import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Copy, Repeat, Save, Trash2, Trophy } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import AppButton from '@/components/AppButton';
import AppCard from '@/components/AppCard';
import { confirmDialog } from '@/components/ConfirmDialog';
import EmptyState from '@/components/EmptyState';
import Screen from '@/components/Screen';
import { colors, spacing } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { createTemplateFromWorkout } from '@/services/templateService';
import { deleteWorkout, getWorkout } from '@/services/workoutService';
import { Workout } from '@/types';
import { formatDuration, formatWeight } from '@/utils/calculations';
import { formatLongDate } from '@/utils/dates';

export default function WorkoutDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profile } = useApp();
  const [workout, setWorkout] = useState<Workout | null>(null);

  const load = useCallback(async () => {
    if (id) setWorkout(await getWorkout(Number(id)));
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  async function remove() {
    if (!workout) return;
    await deleteWorkout(workout.id);
    router.replace('/(tabs)/workouts');
  }

  async function saveTemplate() {
    if (!workout) return;
    await createTemplateFromWorkout(workout);
    Alert.alert('Template saved', 'This workout is now available from Templates.');
  }

  if (!workout) {
    return (
      <Screen>
        <EmptyState title="Workout not found" />
      </Screen>
    );
  }

  return (
    <Screen>
      <AppCard style={styles.hero}>
        <Text style={styles.title}>{workout.name}</Text>
        <Text style={styles.meta}>{formatLongDate(workout.finishedAt)}</Text>
        <View style={styles.stats}>
          <Text style={styles.stat}>{formatDuration(workout.durationSeconds)}</Text>
          <Text style={styles.stat}>{workout.totalSets} sets</Text>
          <Text style={styles.stat}>{formatWeight(workout.totalVolume, profile?.weightUnit ?? 'kg')}</Text>
        </View>
        {workout.notes ? <Text style={styles.notes}>{workout.notes}</Text> : null}
        {workout.prCount ? (
          <View style={styles.prBanner}>
            <Trophy color={colors.warning} size={18} />
            <Text style={styles.prText}>{workout.prCount} PR signal{workout.prCount === 1 ? '' : 's'} achieved</Text>
          </View>
        ) : null}
      </AppCard>

      <View style={styles.actions}>
        <AppButton
          title="Repeat"
          icon={Repeat}
          onPress={() => router.push({ pathname: '/workout/active', params: { workoutId: workout.id } })}
          style={styles.action}
        />
        <AppButton title="Save Template" icon={Save} variant="secondary" onPress={saveTemplate} style={styles.action} />
      </View>
      <AppButton
        title="Delete Workout"
        icon={Trash2}
        variant="danger"
        onPress={() => confirmDialog('Delete workout?', 'This removes the workout and its logged sets.', remove, 'Delete')}
      />

      {workout.exercises.map((exercise) => (
        <AppCard key={exercise.id ?? exercise.exerciseName} style={styles.exercise}>
          <Text style={styles.exerciseName}>{exercise.exerciseName}</Text>
          <Text style={styles.meta}>{exercise.primaryMuscle}</Text>
          {exercise.sets.map((set) => (
            <View key={set.id ?? set.setNumber} style={styles.setRow}>
              <Text style={styles.setText}>Set {set.setNumber}</Text>
              <Text style={styles.setText}>
                {set.weight} x {set.reps}
              </Text>
              <Text style={styles.setText}>{set.completed ? 'Done' : 'Open'}</Text>
              {set.isPr ? <Text style={styles.prMini}>PR</Text> : null}
            </View>
          ))}
        </AppCard>
      ))}

      <AppButton
        title="Edit as Copy"
        icon={Copy}
        variant="secondary"
        onPress={() => router.push({ pathname: '/workout/active', params: { workoutId: workout.id } })}
      />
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
    lineHeight: 18,
  },
  stats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  stat: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: 8,
    color: colors.text,
    fontWeight: '800',
    overflow: 'hidden',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  notes: {
    color: colors.text,
    fontSize: 14,
    lineHeight: 20,
  },
  prBanner: {
    alignItems: 'center',
    backgroundColor: '#3a2f10',
    borderRadius: 8,
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.md,
  },
  prText: {
    color: colors.warning,
    fontWeight: '900',
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  action: {
    flex: 1,
    minWidth: 140,
  },
  exercise: {
    gap: spacing.sm,
  },
  exerciseName: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
  },
  setRow: {
    alignItems: 'center',
    borderTopColor: colors.border,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
  },
  setText: {
    color: colors.text,
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
  },
  prMini: {
    color: colors.warning,
    fontWeight: '900',
  },
});
