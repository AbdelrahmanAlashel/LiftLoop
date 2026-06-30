import { router, useFocusEffect } from 'expo-router';
import { Plus, X } from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
import { Alert, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import AppButton from '@/components/AppButton';
import AppCard from '@/components/AppCard';
import EmptyState from '@/components/EmptyState';
import ExerciseCard from '@/components/ExerciseCard';
import Screen from '@/components/Screen';
import SearchBar from '@/components/SearchBar';
import { colors, radius, spacing } from '@/constants/theme';
import { addCustomExercise, getExercises } from '@/services/exerciseService';
import { Exercise } from '@/types';

export default function LibraryScreen() {
  const [query, setQuery] = useState('');
  const [muscle, setMuscle] = useState('All');
  const [equipment, setEquipment] = useState('All');
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customMuscle, setCustomMuscle] = useState('');
  const [customEquipment, setCustomEquipment] = useState('');

  const load = useCallback(async () => {
    setExercises(await getExercises({ query, muscle, equipment }));
  }, [query, muscle, equipment]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const muscles = useMemo(() => ['All', ...Array.from(new Set(exercises.map((exercise) => exercise.primaryMuscle)))], [exercises]);
  const equipmentOptions = useMemo(() => ['All', ...Array.from(new Set(exercises.map((exercise) => exercise.equipment)))], [exercises]);

  async function saveCustomExercise() {
    if (!customName.trim()) {
      Alert.alert('Name required', 'Give your custom exercise a name.');
      return;
    }
    try {
      await addCustomExercise({
        name: customName,
        primaryMuscle: customMuscle || 'Custom',
        equipment: customEquipment || 'Custom',
      });
      setCustomName('');
      setCustomMuscle('');
      setCustomEquipment('');
      setModalVisible(false);
      load();
    } catch {
      Alert.alert('Could not save', 'An exercise with that name may already exist.');
    }
  }

  return (
    <Screen>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Exercise Library</Text>
          <Text style={styles.subtitle}>Search, filter, learn form cues, and add custom movements.</Text>
        </View>
        <AppButton title="Add" icon={Plus} compact onPress={() => setModalVisible(true)} />
      </View>
      <SearchBar value={query} onChangeText={setQuery} placeholder="Search exercises" />
      <FilterRow label="Muscle" options={muscles} value={muscle} onChange={setMuscle} />
      <FilterRow label="Equipment" options={equipmentOptions} value={equipment} onChange={setEquipment} />
      <AppButton title="Apply Filters" variant="secondary" compact onPress={load} />

      {exercises.length ? (
        exercises.map((exercise) => (
          <ExerciseCard
            key={exercise.id}
            exercise={exercise}
            onPress={() => router.push({ pathname: '/exercise/[id]', params: { id: exercise.id } })}
            action={
              <AppButton
                title="Start"
                compact
                onPress={() => router.push({ pathname: '/workout/active', params: { exerciseId: exercise.id } })}
              />
            }
          />
        ))
      ) : (
        <EmptyState title="No exercises found" message="Try a different search or add a custom exercise." icon={Plus} />
      )}

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <AppCard style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Custom Exercise</Text>
              <AppButton title="" icon={X} variant="ghost" compact style={styles.closeButton} onPress={() => setModalVisible(false)} />
            </View>
            <TextInput
              value={customName}
              onChangeText={setCustomName}
              placeholder="Exercise name"
              placeholderTextColor={colors.muted}
              style={styles.input}
            />
            <TextInput
              value={customMuscle}
              onChangeText={setCustomMuscle}
              placeholder="Primary muscle"
              placeholderTextColor={colors.muted}
              style={styles.input}
            />
            <TextInput
              value={customEquipment}
              onChangeText={setCustomEquipment}
              placeholder="Equipment"
              placeholderTextColor={colors.muted}
              style={styles.input}
            />
            <AppButton title="Save Exercise" icon={Plus} onPress={saveCustomExercise} />
          </AppCard>
        </View>
      </Modal>
    </Screen>
  );
}

function FilterRow({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <View style={styles.filterBlock}>
      <Text style={styles.filterLabel}>{label}</Text>
      <View style={styles.chips}>
        {options.slice(0, 10).map((option) => (
          <Pressable key={option} onPress={() => onChange(option)} style={[styles.chip, value === option && styles.activeChip]}>
            <Text style={[styles.chipText, value === option && styles.activeChipText]}>{option}</Text>
          </Pressable>
        ))}
      </View>
    </View>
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
  filterBlock: {
    gap: spacing.sm,
  },
  filterLabel: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '800',
    textTransform: 'uppercase',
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
    fontWeight: '700',
  },
  activeChipText: {
    color: colors.black,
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
  modalHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '900',
  },
  closeButton: {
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
});
