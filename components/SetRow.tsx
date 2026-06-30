import { Check, Copy, Minus, Plus, Trash2 } from 'lucide-react-native';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import AppButton from '@/components/AppButton';
import { colors, radius, spacing } from '@/constants/theme';
import { WorkoutSet } from '@/types';
import { parseNumber } from '@/utils/units';

interface SetRowProps {
  set: WorkoutSet;
  unit: string;
  onChange: (set: WorkoutSet) => void;
  onDuplicate: () => void;
  onRemove: () => void;
  showPr?: boolean;
}

export default function SetRow({ set, unit, onChange, onDuplicate, onRemove, showPr }: SetRowProps) {
  const update = (patch: Partial<WorkoutSet>) => onChange({ ...set, ...patch });
  return (
    <View style={[styles.row, set.completed && styles.completed]}>
      <View style={styles.number}>
        <Text style={styles.numberText}>{set.setNumber}</Text>
      </View>
      <View style={styles.field}>
        <Text style={styles.label}>{unit}</Text>
        <TextInput
          keyboardType="decimal-pad"
          value={set.weight ? String(set.weight) : ''}
          onChangeText={(value) => update({ weight: parseNumber(value) })}
          placeholder="0"
          placeholderTextColor={colors.muted}
          style={styles.input}
        />
      </View>
      <View style={styles.field}>
        <Text style={styles.label}>Reps</Text>
        <TextInput
          keyboardType="number-pad"
          value={set.reps ? String(set.reps) : ''}
          onChangeText={(value) => update({ reps: Math.round(parseNumber(value)) })}
          placeholder="0"
          placeholderTextColor={colors.muted}
          style={styles.input}
        />
      </View>
      <View style={styles.fieldSmall}>
        <Text style={styles.label}>RPE</Text>
        <TextInput
          keyboardType="decimal-pad"
          value={set.rpe ? String(set.rpe) : ''}
          onChangeText={(value) => update({ rpe: parseNumber(value) || null })}
          placeholder="-"
          placeholderTextColor={colors.muted}
          style={styles.input}
        />
      </View>
      <View style={styles.fieldSmall}>
        <Text style={styles.label}>Rest</Text>
        <TextInput
          keyboardType="number-pad"
          value={set.restSeconds ? String(set.restSeconds) : ''}
          onChangeText={(value) => update({ restSeconds: Math.round(parseNumber(value)) || null })}
          placeholder="s"
          placeholderTextColor={colors.muted}
          style={styles.input}
        />
      </View>
      <AppButton
        accessibilityLabel={set.completed ? 'Mark incomplete' : 'Mark complete'}
        title=""
        icon={Check}
        compact
        variant={set.completed ? 'primary' : 'secondary'}
        style={styles.iconButton}
        onPress={() => update({ completed: !set.completed })}
      />
      <AppButton title="" icon={Copy} compact variant="ghost" style={styles.miniButton} onPress={onDuplicate} />
      <AppButton title="" icon={Trash2} compact variant="ghost" style={styles.miniButton} onPress={onRemove} />
      <TextInput
        value={set.notes ?? ''}
        onChangeText={(value) => update({ notes: value })}
        placeholder="Set notes"
        placeholderTextColor={colors.muted}
        style={styles.notes}
      />
      {showPr ? <Text style={styles.pr}>New PR!</Text> : null}
    </View>
  );
}

export function Stepper({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  return (
    <View style={styles.stepper}>
      <AppButton title="" icon={Minus} variant="secondary" compact style={styles.stepButton} onPress={() => onChange(value - 1)} />
      <Text style={styles.stepValue}>{value}</Text>
      <AppButton title="" icon={Plus} variant="secondary" compact style={styles.stepButton} onPress={() => onChange(value + 1)} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    backgroundColor: colors.surfaceAlt,
    borderColor: colors.border,
    borderRadius: radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    minHeight: 64,
    padding: spacing.sm,
  },
  completed: {
    borderColor: colors.accent,
  },
  number: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 8,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  numberText: {
    color: colors.text,
    fontWeight: '800',
  },
  field: {
    flex: 1,
    minWidth: 72,
  },
  fieldSmall: {
    width: 58,
  },
  label: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  input: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
    paddingVertical: 2,
  },
  notes: {
    backgroundColor: colors.card,
    borderRadius: radius.sm,
    color: colors.text,
    flexBasis: '100%',
    fontSize: 13,
    minHeight: 38,
    paddingHorizontal: spacing.sm,
  },
  iconButton: {
    height: 38,
    minHeight: 38,
    width: 42,
  },
  miniButton: {
    height: 36,
    minHeight: 36,
    paddingHorizontal: 4,
    width: 34,
  },
  pr: {
    color: colors.warning,
    fontSize: 12,
    fontWeight: '900',
    width: '100%',
  },
  stepper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  stepButton: {
    width: 38,
  },
  stepValue: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
    minWidth: 32,
    textAlign: 'center',
  },
});
