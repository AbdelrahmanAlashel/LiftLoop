import { router, useFocusEffect } from 'expo-router';
import { Plus, Trash2, X } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { Alert, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import AppButton from '@/components/AppButton';
import AppCard from '@/components/AppCard';
import { confirmDialog } from '@/components/ConfirmDialog';
import EmptyState from '@/components/EmptyState';
import Screen from '@/components/Screen';
import SearchBar from '@/components/SearchBar';
import { colors, radius, spacing } from '@/constants/theme';
import { getExercises } from '@/services/exerciseService';
import { createTemplate, deleteTemplate, getTemplates } from '@/services/templateService';
import { Exercise, WorkoutTemplate } from '@/types';

export default function TemplatesScreen() {
  const [templates, setTemplates] = useState<WorkoutTemplate[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Exercise[]>([]);

  const load = useCallback(async () => {
    setTemplates(await getTemplates());
    setExercises(await getExercises());
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  async function saveCustomTemplate() {
    if (!name.trim() || !selected.length) {
      Alert.alert('Template needs details', 'Add a name and at least one exercise.');
      return;
    }
    await createTemplate({
      name,
      description,
      exercises: selected.map((exercise, index) => ({
        exerciseId: exercise.id,
        exerciseName: exercise.name,
        primaryMuscle: exercise.primaryMuscle,
        sortOrder: index,
        sets: [1, 2, 3].map((setNumber) => ({
          setNumber,
          weight: 0,
          reps: 10,
          restSeconds: 90,
          completed: false,
        })),
      })),
    });
    setModalVisible(false);
    setName('');
    setDescription('');
    setSelected([]);
    load();
  }

  const filteredExercises = exercises
    .filter((exercise) => exercise.name.toLowerCase().includes(query.toLowerCase()))
    .slice(0, 10);

  return (
    <Screen>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Templates</Text>
          <Text style={styles.subtitle}>Start from proven sessions or save your own repeatable loop.</Text>
        </View>
        <AppButton title="Create" icon={Plus} compact onPress={() => setModalVisible(true)} />
      </View>

      {templates.length ? (
        templates.map((template) => (
          <Pressable key={template.id} onPress={() => router.push({ pathname: '/template/[id]', params: { id: template.id } })}>
            {({ pressed }) => (
              <AppCard style={[styles.templateCard, pressed && styles.pressed]}>
                <View style={styles.templateHeader}>
                  <View style={styles.grow}>
                    <Text style={styles.templateName}>{template.name}</Text>
                    <Text style={styles.meta}>{template.description}</Text>
                    <Text style={styles.meta}>
                      {template.exercises.length} exercises • {template.isCustom ? 'Custom' : 'Built-in'}
                    </Text>
                  </View>
                  {template.isCustom ? (
                    <AppButton
                      title=""
                      icon={Trash2}
                      variant="ghost"
                      compact
                      style={styles.iconButton}
                      onPress={() =>
                        confirmDialog('Delete template?', 'This only removes the custom template.', async () => {
                          await deleteTemplate(template.id);
                          load();
                        })
                      }
                    />
                  ) : null}
                </View>
                <AppButton
                  title="Start Workout"
                  compact
                  onPress={() => router.push({ pathname: '/workout/active', params: { templateId: template.id } })}
                />
              </AppCard>
            )}
          </Pressable>
        ))
      ) : (
        <EmptyState title="No templates yet" message="Built-in templates seed on first launch." />
      )}

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <AppCard style={styles.modalCard}>
            <View style={styles.templateHeader}>
              <Text style={styles.modalTitle}>Custom Template</Text>
              <AppButton title="" icon={X} compact variant="ghost" style={styles.iconButton} onPress={() => setModalVisible(false)} />
            </View>
            <TextInput value={name} onChangeText={setName} placeholder="Template name" placeholderTextColor={colors.muted} style={styles.input} />
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Description"
              placeholderTextColor={colors.muted}
              style={styles.input}
            />
            <SearchBar value={query} onChangeText={setQuery} placeholder="Add exercises" />
            <View style={styles.exerciseChoices}>
              {filteredExercises.map((exercise) => {
                const active = selected.some((item) => item.id === exercise.id);
                return (
                  <Pressable
                    key={exercise.id}
                    onPress={() =>
                      setSelected((current) =>
                        active ? current.filter((item) => item.id !== exercise.id) : [...current, exercise],
                      )
                    }
                    style={[styles.choice, active && styles.choiceActive]}
                  >
                    <Text style={[styles.choiceText, active && styles.choiceTextActive]}>{exercise.name}</Text>
                  </Pressable>
                );
              })}
            </View>
            <AppButton title="Save Template" icon={Plus} onPress={saveCustomTemplate} />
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
  templateCard: {
    gap: spacing.md,
  },
  pressed: {
    opacity: 0.72,
  },
  templateHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'space-between',
  },
  grow: {
    flex: 1,
  },
  templateName: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
  },
  meta: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19,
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
    maxHeight: '88%',
  },
  modalTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '900',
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
  exerciseChoices: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  choice: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  choiceActive: {
    backgroundColor: colors.accent,
  },
  choiceText: {
    color: colors.text,
    fontWeight: '700',
  },
  choiceTextActive: {
    color: colors.black,
  },
});
