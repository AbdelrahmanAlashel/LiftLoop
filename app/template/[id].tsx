import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Play, Trash2 } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import AppButton from '@/components/AppButton';
import AppCard from '@/components/AppCard';
import { confirmDialog } from '@/components/ConfirmDialog';
import EmptyState from '@/components/EmptyState';
import Screen from '@/components/Screen';
import { colors, spacing } from '@/constants/theme';
import { deleteTemplate, getTemplate } from '@/services/templateService';
import { WorkoutTemplate } from '@/types';

export default function TemplateDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [template, setTemplate] = useState<WorkoutTemplate | null>(null);

  const load = useCallback(async () => {
    setTemplate(await getTemplate(Number(id)));
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  async function remove() {
    if (!template) return;
    await deleteTemplate(template.id);
    router.replace('/templates');
  }

  if (!template) {
    return (
      <Screen>
        <EmptyState title="Template not found" />
      </Screen>
    );
  }

  return (
    <Screen>
      <AppCard style={styles.hero}>
        <Text style={styles.title}>{template.name}</Text>
        <Text style={styles.meta}>{template.description}</Text>
        <Text style={styles.meta}>{template.isCustom ? 'Custom template' : 'Built-in template'}</Text>
        <AppButton
          title="Start Workout"
          icon={Play}
          onPress={() => router.push({ pathname: '/workout/active', params: { templateId: template.id } })}
        />
        {template.isCustom ? (
          <AppButton
            title="Delete Template"
            icon={Trash2}
            variant="danger"
            onPress={() => confirmDialog('Delete template?', 'This removes only the custom template.', remove)}
          />
        ) : null}
      </AppCard>

      {template.exercises.map((exercise) => (
        <AppCard key={exercise.id} style={styles.exercise}>
          <Text style={styles.exerciseName}>{exercise.exerciseName}</Text>
          {exercise.sets.map((set) => (
            <View key={set.id ?? set.setNumber} style={styles.setRow}>
              <Text style={styles.setText}>Set {set.setNumber}</Text>
              <Text style={styles.setText}>
                {set.weight || '-'} x {set.reps}
              </Text>
              <Text style={styles.setText}>{set.restSeconds ?? 90}s rest</Text>
            </View>
          ))}
        </AppCard>
      ))}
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
    fontSize: 14,
    lineHeight: 20,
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
    fontWeight: '700',
  },
});
