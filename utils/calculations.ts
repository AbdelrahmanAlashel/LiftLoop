import { Goal, WeightUnit, WorkoutExercise, WorkoutSet } from '@/types';

export function calculateSetVolume(set: Pick<WorkoutSet, 'weight' | 'reps' | 'completed'>) {
  return set.completed ? Math.max(0, set.weight) * Math.max(0, set.reps) : 0;
}

export function calculateExerciseVolume(exercise: Pick<WorkoutExercise, 'sets'>) {
  return exercise.sets.reduce((total, set) => total + calculateSetVolume(set), 0);
}

export function calculateWorkoutVolume(exercises: Pick<WorkoutExercise, 'sets'>[]) {
  return exercises.reduce((total, exercise) => total + calculateExerciseVolume(exercise), 0);
}

export function estimateOneRepMax(weight: number, reps: number) {
  if (!weight || !reps) return 0;
  return weight * (1 + reps / 30);
}

export function countCompletedSets(exercises: Pick<WorkoutExercise, 'sets'>[]) {
  return exercises.reduce((total, exercise) => total + exercise.sets.filter((set) => set.completed).length, 0);
}

export function roundToIncrement(value: number, unit: WeightUnit, customIncrement?: number) {
  const increment = customIncrement ?? (unit === 'kg' ? 2.5 : 5);
  return Math.round(value / increment) * increment;
}

export function convertWeight(value: number, from: WeightUnit, to: WeightUnit) {
  if (from === to) return value;
  return from === 'kg' ? value * 2.2046226218 : value / 2.2046226218;
}

export function formatWeight(value: number, unit: WeightUnit) {
  const rounded = Number.isInteger(value) ? value.toFixed(0) : value.toFixed(1);
  return `${rounded} ${unit}`;
}

export function formatDuration(seconds: number) {
  const safeSeconds = Math.max(0, Math.round(seconds));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

export function calculatePlates(targetWeight: number, barWeight: number, unit: WeightUnit) {
  const plates = unit === 'kg' ? [25, 20, 15, 10, 5, 2.5, 1.25] : [45, 35, 25, 10, 5, 2.5];
  let perSide = Math.max(0, (targetWeight - barWeight) / 2);
  return plates
    .map((plate) => {
      const count = Math.floor((perSide + 0.0001) / plate);
      perSide -= count * plate;
      return { plate, count };
    })
    .filter((item) => item.count > 0);
}

export function calculateWarmupSets(workingWeight: number, unit: WeightUnit) {
  return [
    { percent: 40, reps: 8 },
    { percent: 60, reps: 5 },
    { percent: 75, reps: 3 },
    { percent: 90, reps: 1 },
  ].map((set) => ({
    ...set,
    weight: roundToIncrement((workingWeight * set.percent) / 100, unit),
  }));
}

export function calculateBmi(weightKg: number, heightCm?: number | null) {
  if (!heightCm || heightCm <= 0) return null;
  const meters = heightCm / 100;
  return weightKg / (meters * meters);
}

export function goalProgress(goal: Goal) {
  if (goal.completed) return 100;
  if (goal.targetValue <= 0) return 0;
  return Math.min(100, Math.max(0, (goal.currentValue / goal.targetValue) * 100));
}

export function nextProgression(weight: number, completedAll: boolean, unit: WeightUnit) {
  if (!weight) return 0;
  return completedAll ? weight + (unit === 'kg' ? 2.5 : 5) : weight;
}
