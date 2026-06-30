import { ChevronRight } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import AppCard from '@/components/AppCard';
import { colors, radius, spacing } from '@/constants/theme';
import { Exercise } from '@/types';

interface ExerciseCardProps {
  exercise: Exercise;
  onPress?: () => void;
  action?: React.ReactNode;
}

export default function ExerciseCard({ exercise, onPress, action }: ExerciseCardProps) {
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={({ pressed }) => pressed && styles.pressed}>
      <AppCard style={styles.card}>
        <View style={styles.content}>
          <View style={styles.titleBlock}>
            <Text style={styles.name}>{exercise.name}</Text>
            <Text style={styles.meta}>
              {exercise.primaryMuscle} • {exercise.equipment}
            </Text>
            <View style={styles.tags}>
              <Text style={styles.tag}>{exercise.category}</Text>
              <Text style={styles.tag}>{exercise.difficulty}</Text>
              {exercise.isCustom ? <Text style={styles.customTag}>Custom</Text> : null}
            </View>
          </View>
          {action ?? (onPress ? <ChevronRight color={colors.muted} size={20} /> : null)}
        </View>
      </AppCard>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.75,
  },
  card: {
    padding: spacing.md,
  },
  content: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'space-between',
  },
  titleBlock: {
    flex: 1,
    gap: spacing.xs,
  },
  name: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
  },
  meta: {
    color: colors.muted,
    fontSize: 13,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  tag: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.sm,
    color: colors.muted,
    fontSize: 11,
    overflow: 'hidden',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    textTransform: 'capitalize',
  },
  customTag: {
    backgroundColor: colors.accentSoft,
    borderRadius: radius.sm,
    color: colors.accent,
    fontSize: 11,
    overflow: 'hidden',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
});
