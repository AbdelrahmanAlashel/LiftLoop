import { useFocusEffect } from 'expo-router';
import { Check, Edit3, Plus, Target, Trash2, X } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { Alert, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import AppButton from '@/components/AppButton';
import AppCard from '@/components/AppCard';
import { confirmDialog } from '@/components/ConfirmDialog';
import EmptyState from '@/components/EmptyState';
import Screen from '@/components/Screen';
import { colors, radius, spacing } from '@/constants/theme';
import { getExercises } from '@/services/exerciseService';
import { createGoal, deleteGoal, getGoals, markGoalComplete, updateGoal } from '@/services/goalService';
import { Exercise, Goal, GoalType } from '@/types';
import { goalProgress } from '@/utils/calculations';
import { parseNumber } from '@/utils/units';

const goalTypes: GoalType[] = ['exercise', 'body_weight', 'weekly_workouts', 'volume', 'custom'];

export default function GoalsScreen() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState<Goal | null>(null);
  const [title, setTitle] = useState('');
  const [type, setType] = useState<GoalType>('exercise');
  const [target, setTarget] = useState('');
  const [unit, setUnit] = useState('');
  const [deadline, setDeadline] = useState('');
  const [exerciseId, setExerciseId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setGoals(await getGoals());
    const loadedExercises = await getExercises();
    setExercises(loadedExercises);
    setExerciseId((current) => current ?? loadedExercises[0]?.id ?? null);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  function openCreate() {
    setEditing(null);
    setTitle('');
    setType('exercise');
    setTarget('');
    setUnit('');
    setDeadline('');
    setExerciseId(exercises[0]?.id ?? null);
    setModalVisible(true);
  }

  function openEdit(goal: Goal) {
    setEditing(goal);
    setTitle(goal.title);
    setType(goal.type);
    setTarget(String(goal.targetValue));
    setUnit(goal.unit ?? '');
    setDeadline(goal.deadline ?? '');
    setExerciseId(goal.exerciseId ?? exercises[0]?.id ?? null);
    setModalVisible(true);
  }

  async function saveGoal() {
    const targetValue = parseNumber(target);
    if (!title.trim() || !targetValue) {
      Alert.alert('Goal needs details', 'Add a title and target value.');
      return;
    }
    if (editing) {
      await updateGoal(editing.id, {
        ...editing,
        title,
        type,
        targetValue,
        unit,
        deadline: deadline || null,
        exerciseId: type === 'exercise' ? exerciseId : null,
      });
    } else {
      await createGoal({
        title,
        type,
        targetValue,
        unit,
        deadline: deadline || null,
        exerciseId: type === 'exercise' ? exerciseId : null,
      });
    }
    setModalVisible(false);
    load();
  }

  async function toggleComplete(goal: Goal) {
    await markGoalComplete(goal.id, !goal.completed);
    load();
  }

  return (
    <Screen>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Goals</Text>
          <Text style={styles.subtitle}>Create targets for lifts, body weight, weekly consistency, volume, or anything custom.</Text>
        </View>
        <AppButton title="Create" icon={Plus} compact onPress={openCreate} />
      </View>

      {goals.length ? (
        goals.map((goal) => {
          const progress = goalProgress(goal);
          return (
            <AppCard key={goal.id} style={styles.goalCard}>
              <View style={styles.goalHeader}>
                <View style={styles.grow}>
                  <Text style={styles.goalTitle}>{goal.title}</Text>
                  <Text style={styles.meta}>
                    {goal.type.replaceAll('_', ' ')} • {goal.currentValue.toFixed(1)} / {goal.targetValue.toFixed(1)} {goal.unit}
                  </Text>
                  {goal.deadline ? <Text style={styles.meta}>Deadline: {goal.deadline}</Text> : null}
                </View>
                <Text style={[styles.percent, goal.completed && styles.completed]}>{Math.round(progress)}%</Text>
              </View>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${progress}%` }]} />
              </View>
              <View style={styles.actions}>
                <AppButton
                  title={goal.completed ? 'Reopen' : 'Complete'}
                  icon={Check}
                  compact
                  variant={goal.completed ? 'secondary' : 'primary'}
                  onPress={() => toggleComplete(goal)}
                />
                <AppButton title="Edit" icon={Edit3} compact variant="secondary" onPress={() => openEdit(goal)} />
                <AppButton
                  title="Delete"
                  icon={Trash2}
                  compact
                  variant="ghost"
                  onPress={() =>
                    confirmDialog('Delete goal?', 'This goal will be removed.', async () => {
                      await deleteGoal(goal.id);
                      load();
                    })
                  }
                />
              </View>
            </AppCard>
          );
        })
      ) : (
        <EmptyState
          title="No goals yet. Create your first goal."
          message="Goals can follow an exercise, body weight, weekly workouts, volume, or a custom target."
          icon={Target}
          actionLabel="Create Goal"
          onAction={openCreate}
        />
      )}

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <AppCard style={styles.modalCard}>
            <View style={styles.goalHeader}>
              <Text style={styles.modalTitle}>{editing ? 'Edit Goal' : 'Create Goal'}</Text>
              <AppButton title="" icon={X} compact variant="ghost" style={styles.iconButton} onPress={() => setModalVisible(false)} />
            </View>
            <TextInput value={title} onChangeText={setTitle} placeholder="Goal title" placeholderTextColor={colors.muted} style={styles.input} />
            <View style={styles.chips}>
              {goalTypes.map((item) => (
                <Pressable key={item} onPress={() => setType(item)} style={[styles.chip, type === item && styles.activeChip]}>
                  <Text style={[styles.chipText, type === item && styles.activeChipText]}>{item.replaceAll('_', ' ')}</Text>
                </Pressable>
              ))}
            </View>
            {type === 'exercise' ? (
              <View style={styles.chips}>
                {exercises.slice(0, 12).map((exercise) => (
                  <Pressable
                    key={exercise.id}
                    onPress={() => setExerciseId(exercise.id)}
                    style={[styles.chip, exerciseId === exercise.id && styles.activeChip]}
                  >
                    <Text style={[styles.chipText, exerciseId === exercise.id && styles.activeChipText]}>{exercise.name}</Text>
                  </Pressable>
                ))}
              </View>
            ) : null}
            <View style={styles.inputRow}>
              <TextInput
                keyboardType="decimal-pad"
                value={target}
                onChangeText={setTarget}
                placeholder="Target value"
                placeholderTextColor={colors.muted}
                style={[styles.input, styles.inputFlex]}
              />
              <TextInput
                value={unit}
                onChangeText={setUnit}
                placeholder="Unit"
                placeholderTextColor={colors.muted}
                style={[styles.input, styles.inputFlex]}
              />
            </View>
            <TextInput
              value={deadline}
              onChangeText={setDeadline}
              placeholder="Deadline optional"
              placeholderTextColor={colors.muted}
              style={styles.input}
            />
            <AppButton title={editing ? 'Save Goal' : 'Create Goal'} icon={Target} onPress={saveGoal} />
          </AppCard>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'space-between',
  },
  title: {
    color: colors.text,
    fontSize: 25,
    fontWeight: '900',
  },
  subtitle: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
    maxWidth: 280,
  },
  goalCard: {
    gap: spacing.md,
  },
  goalHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'space-between',
  },
  grow: {
    flex: 1,
  },
  goalTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
  },
  meta: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19,
    textTransform: 'capitalize',
  },
  percent: {
    color: colors.accent,
    fontSize: 20,
    fontWeight: '900',
  },
  completed: {
    color: colors.success,
  },
  progressTrack: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: 8,
    height: 10,
    overflow: 'hidden',
  },
  progressFill: {
    backgroundColor: colors.accent,
    height: '100%',
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  modalOverlay: {
    backgroundColor: 'rgba(0,0,0,0.68)',
    flex: 1,
    justifyContent: 'flex-end',
    padding: spacing.lg,
  },
  modalCard: {
    gap: spacing.md,
    maxHeight: '90%',
  },
  modalTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '900',
  },
  iconButton: {
    width: 42,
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
  inputRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  inputFlex: {
    flex: 1,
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
    fontSize: 13,
    fontWeight: '800',
    textTransform: 'capitalize',
  },
  activeChipText: {
    color: colors.black,
  },
});
