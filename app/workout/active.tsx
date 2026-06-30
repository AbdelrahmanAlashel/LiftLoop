import { router, useLocalSearchParams } from 'expo-router';
import { Plus, Save, Search, Trash2, X } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { Alert, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import AppButton from '@/components/AppButton';
import AppCard from '@/components/AppCard';
import EmptyState from '@/components/EmptyState';
import ExerciseCard from '@/components/ExerciseCard';
import Screen from '@/components/Screen';
import SearchBar from '@/components/SearchBar';
import SetRow from '@/components/SetRow';
import Timer from '@/components/Timer';
import { colors, radius, spacing } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { getExercise, getExercisePerformance, getExercises, wouldSetBeatRecord } from '@/services/exerciseService';
import { getTemplate, templateToDraft } from '@/services/templateService';
import { draftHasCompletedSets, getWorkout, saveWorkout, workoutToDraft } from '@/services/workoutService';
import { Exercise, ExercisePerformance, WorkoutDraft, WorkoutExercise, WorkoutSet } from '@/types';
import { nowIso } from '@/utils/dates';

const workoutNames = ['Push Day', 'Pull Day', 'Leg Day', 'Upper Body', 'Lower Body', 'Workout'];

function emptyDraft(): WorkoutDraft {
  return {
    name: 'Workout',
    startedAt: nowIso(),
    exercises: [],
  };
}

export default function ActiveWorkoutScreen() {
  const { exerciseId, workoutId, templateId } = useLocalSearchParams<{
    exerciseId?: string;
    workoutId?: string;
    templateId?: string;
  }>();
  const { profile } = useApp();
  const [draft, setDraft] = useState<WorkoutDraft>(emptyDraft());
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [query, setQuery] = useState('');
  const [performance, setPerformance] = useState<Record<number, ExercisePerformance>>({});
  const [saving, setSaving] = useState(false);
  const [customVisible, setCustomVisible] = useState(false);
  const [customName, setCustomName] = useState('');

  useEffect(() => {
    getExercises().then(setExercises);
  }, []);

  useEffect(() => {
    async function hydrate() {
      if (workoutId) {
        const workout = await getWorkout(Number(workoutId));
        if (workout) {
          const nextDraft = workoutToDraft(workout);
          setDraft(nextDraft);
          preloadPerformance(nextDraft.exercises);
        }
      } else if (templateId) {
        const template = await getTemplate(Number(templateId));
        if (template) {
          const nextDraft = templateToDraft(template);
          setDraft(nextDraft);
          preloadPerformance(nextDraft.exercises);
        }
      } else if (exerciseId) {
        const exercise = await getExercise(Number(exerciseId));
        if (exercise) addExercise(exercise);
      }
    }
    hydrate();
  }, [exerciseId, templateId, workoutId]);

  const filteredExercises = useMemo(() => {
    if (!query.trim()) return exercises.slice(0, 8);
    return exercises
      .filter((exercise) => exercise.name.toLowerCase().includes(query.toLowerCase()))
      .slice(0, 12);
  }, [exercises, query]);

  async function preloadPerformance(items: WorkoutExercise[]) {
    const entries = await Promise.all(
      items
        .filter((exercise) => exercise.exerciseId)
        .map(async (exercise) => [exercise.exerciseId as number, await getExercisePerformance(exercise.exerciseId as number)] as const),
    );
    setPerformance(Object.fromEntries(entries));
  }

  async function addExercise(exercise: Exercise) {
    const perf = await getExercisePerformance(exercise.id);
    setPerformance((current) => ({ ...current, [exercise.id]: perf }));
    setDraft((current) => ({
      ...current,
      exercises: [
        ...current.exercises,
        {
          exerciseId: exercise.id,
          exerciseName: exercise.name,
          primaryMuscle: exercise.primaryMuscle,
          sortOrder: current.exercises.length,
          notes: '',
          sets: [createSet(1, perf)],
        },
      ],
    }));
    setQuery('');
  }

  function addCustomExercise() {
    if (!customName.trim()) return;
    setDraft((current) => ({
      ...current,
      exercises: [
        ...current.exercises,
        {
          exerciseId: null,
          exerciseName: customName.trim(),
          primaryMuscle: 'Custom',
          sortOrder: current.exercises.length,
          notes: '',
          sets: [createSet(1)],
        },
      ],
    }));
    setCustomName('');
    setCustomVisible(false);
  }

  function createSet(setNumber: number, perf?: ExercisePerformance): WorkoutSet {
    return {
      setNumber,
      weight: perf?.lastWeight ?? 0,
      reps: perf?.lastReps ?? 8,
      rpe: null,
      restSeconds: 90,
      notes: '',
      completed: false,
    };
  }

  function updateExercise(index: number, exercise: WorkoutExercise) {
    setDraft((current) => ({
      ...current,
      exercises: current.exercises.map((item, itemIndex) => (itemIndex === index ? exercise : item)),
    }));
  }

  function removeExercise(index: number) {
    setDraft((current) => ({
      ...current,
      exercises: current.exercises.filter((_, itemIndex) => itemIndex !== index).map((item, sortOrder) => ({ ...item, sortOrder })),
    }));
  }

  function updateSet(exerciseIndex: number, setIndex: number, set: WorkoutSet) {
    const exercise = draft.exercises[exerciseIndex];
    updateExercise(exerciseIndex, {
      ...exercise,
      sets: exercise.sets.map((item, itemIndex) => (itemIndex === setIndex ? { ...set, setNumber: setIndex + 1 } : item)),
    });
  }

  function addSet(exerciseIndex: number) {
    const exercise = draft.exercises[exerciseIndex];
    const lastSet = exercise.sets.at(-1);
    const perf = exercise.exerciseId ? performance[exercise.exerciseId] : undefined;
    const nextSet = lastSet
      ? { ...lastSet, setNumber: exercise.sets.length + 1, completed: false, notes: '' }
      : createSet(1, perf);
    updateExercise(exerciseIndex, { ...exercise, sets: [...exercise.sets, nextSet] });
  }

  function duplicateSet(exerciseIndex: number, setIndex: number) {
    const exercise = draft.exercises[exerciseIndex];
    const source = exercise.sets[setIndex];
    const sets = [...exercise.sets];
    sets.splice(setIndex + 1, 0, { ...source, completed: false, notes: '', setNumber: setIndex + 2 });
    updateExercise(exerciseIndex, { ...exercise, sets: sets.map((set, index) => ({ ...set, setNumber: index + 1 })) });
  }

  function removeSet(exerciseIndex: number, setIndex: number) {
    const exercise = draft.exercises[exerciseIndex];
    const sets = exercise.sets.filter((_, index) => index !== setIndex).map((set, index) => ({ ...set, setNumber: index + 1 }));
    updateExercise(exerciseIndex, { ...exercise, sets });
  }

  async function finishWorkout() {
    if (!draft.exercises.length) {
      Alert.alert('Add exercises', 'Add at least one exercise before finishing.');
      return;
    }
    if (!draftHasCompletedSets(draft)) {
      Alert.alert('Complete a set', 'Mark at least one set complete before saving the workout.');
      return;
    }
    setSaving(true);
    try {
      const result = await saveWorkout(draft);
      Alert.alert('Workout saved', result.prCount ? `${result.prCount} new PR signal${result.prCount === 1 ? '' : 's'} detected.` : 'Nice loop.');
      router.replace({ pathname: '/workout/[id]', params: { id: result.workoutId } });
    } catch (error) {
      Alert.alert('Save failed', error instanceof Error ? error.message : 'LiftLoop could not save this workout.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Screen>
      <AppCard style={styles.headerCard}>
        <Text style={styles.label}>Workout name</Text>
        <TextInput
          value={draft.name}
          onChangeText={(value) => setDraft((current) => ({ ...current, name: value }))}
          placeholder="Workout"
          placeholderTextColor={colors.muted}
          style={styles.nameInput}
        />
        <View style={styles.nameChips}>
          {workoutNames.map((name) => (
            <Pressable
              key={name}
              style={[styles.nameChip, draft.name === name && styles.nameChipActive]}
              onPress={() => setDraft((current) => ({ ...current, name }))}
            >
              <Text style={[styles.nameChipText, draft.name === name && styles.nameChipTextActive]}>{name}</Text>
            </Pressable>
          ))}
        </View>
        <TextInput
          value={draft.notes ?? ''}
          onChangeText={(value) => setDraft((current) => ({ ...current, notes: value }))}
          placeholder="Workout notes"
          placeholderTextColor={colors.muted}
          style={styles.notes}
          multiline
        />
      </AppCard>

      <Timer compact />

      <AppCard style={styles.addCard}>
        <Text style={styles.sectionTitle}>Add Exercise</Text>
        <SearchBar value={query} onChangeText={setQuery} placeholder="Search exercise library" />
        <View style={styles.exerciseResults}>
          {filteredExercises.map((exercise) => (
            <ExerciseCard
              key={exercise.id}
              exercise={exercise}
              action={<AppButton title="Add" icon={Plus} compact onPress={() => addExercise(exercise)} />}
            />
          ))}
        </View>
        <AppButton title="Add Custom Exercise" icon={Plus} variant="secondary" compact onPress={() => setCustomVisible(true)} />
      </AppCard>

      {draft.exercises.length ? (
        draft.exercises.map((exercise, exerciseIndex) => {
          const perf = exercise.exerciseId ? performance[exercise.exerciseId] : undefined;
          return (
            <AppCard key={`${exercise.exerciseName}-${exerciseIndex}`} style={styles.exerciseCard}>
              <View style={styles.exerciseHeader}>
                <View style={styles.grow}>
                  <Text style={styles.exerciseName}>{exercise.exerciseName}</Text>
                  <Text style={styles.meta}>{exercise.primaryMuscle}</Text>
                </View>
                <AppButton title="" icon={Trash2} variant="ghost" compact style={styles.iconButton} onPress={() => removeExercise(exerciseIndex)} />
              </View>
              <AppCard muted style={styles.previousCard}>
                <Text style={styles.previousTitle}>Previous performance</Text>
                <Text style={styles.meta}>
                  {perf?.lastWeight ? `Last: ${perf.lastWeight} x ${perf.lastReps}` : 'No previous sets logged.'}
                </Text>
                <Text style={styles.meta}>
                  {perf?.bestSetLabel ? `Best set: ${perf.bestSetLabel} • e1RM ${perf.bestEstimatedOneRepMax?.toFixed(1)}` : perf?.progressionNote}
                </Text>
              </AppCard>
              <View style={styles.sets}>
                {exercise.sets.map((set, setIndex) => (
                  <SetRow
                    key={`${exerciseIndex}-${setIndex}`}
                    set={set}
                    unit={profile?.weightUnit ?? 'kg'}
                    onChange={(nextSet) => updateSet(exerciseIndex, setIndex, nextSet)}
                    onDuplicate={() => duplicateSet(exerciseIndex, setIndex)}
                    onRemove={() => removeSet(exerciseIndex, setIndex)}
                    showPr={set.completed && wouldSetBeatRecord(set, perf)}
                  />
                ))}
              </View>
              <AppButton title="Add Set" icon={Plus} variant="secondary" compact onPress={() => addSet(exerciseIndex)} />
            </AppCard>
          );
        })
      ) : (
        <EmptyState
          title="No exercises yet"
          message="Add a movement from the library or create a custom exercise to begin logging."
          icon={Search}
        />
      )}

      <AppButton title="Finish Workout" icon={Save} loading={saving} onPress={finishWorkout} />

      <Modal visible={customVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <AppCard style={styles.modalCard}>
            <View style={styles.exerciseHeader}>
              <Text style={styles.sectionTitle}>Custom Exercise</Text>
              <AppButton title="" icon={X} variant="ghost" compact style={styles.iconButton} onPress={() => setCustomVisible(false)} />
            </View>
            <TextInput
              value={customName}
              onChangeText={setCustomName}
              placeholder="Exercise name"
              placeholderTextColor={colors.muted}
              style={styles.nameInput}
            />
            <AppButton title="Add to Workout" icon={Plus} onPress={addCustomExercise} />
          </AppCard>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerCard: {
    gap: spacing.md,
  },
  label: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  nameInput: {
    backgroundColor: colors.surfaceAlt,
    borderColor: colors.border,
    borderRadius: radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
    minHeight: 52,
    paddingHorizontal: spacing.md,
  },
  nameChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  nameChip: {
    backgroundColor: colors.surfaceAlt,
    borderColor: colors.border,
    borderRadius: radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  nameChipActive: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  nameChipText: {
    color: colors.text,
    fontWeight: '700',
  },
  nameChipTextActive: {
    color: colors.black,
  },
  notes: {
    backgroundColor: colors.surfaceAlt,
    borderColor: colors.border,
    borderRadius: radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
    color: colors.text,
    minHeight: 72,
    padding: spacing.md,
    textAlignVertical: 'top',
  },
  addCard: {
    gap: spacing.md,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
  },
  exerciseResults: {
    gap: spacing.sm,
  },
  exerciseCard: {
    gap: spacing.md,
  },
  exerciseHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'space-between',
  },
  grow: {
    flex: 1,
  },
  exerciseName: {
    color: colors.text,
    fontSize: 19,
    fontWeight: '900',
  },
  meta: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 18,
  },
  previousCard: {
    gap: spacing.xs,
    padding: spacing.md,
  },
  previousTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '900',
  },
  sets: {
    gap: spacing.sm,
  },
  iconButton: {
    width: 42,
  },
  modalOverlay: {
    backgroundColor: 'rgba(0,0,0,0.68)',
    flex: 1,
    justifyContent: 'flex-end',
    padding: spacing.lg,
  },
  modalCard: {
    gap: spacing.md,
  },
});
