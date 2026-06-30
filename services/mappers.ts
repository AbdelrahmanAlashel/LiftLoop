import {
  BodyMetric,
  Exercise,
  ExerciseCategory,
  Goal,
  GoalType,
  PersonalRecord,
  PersonalRecordType,
  TemplateExercise,
  TemplateSet,
  UserProfile,
  Workout,
  WorkoutExercise,
  WorkoutSet,
  WorkoutTemplate,
} from '@/types';
import { calculateWorkoutVolume, countCompletedSets, estimateOneRepMax } from '@/utils/calculations';

export type Row = Record<string, any>;

function parseArray(value: string | null | undefined) {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function mapExercise(row: Row): Exercise {
  return {
    id: row.id,
    name: row.name,
    primaryMuscle: row.primary_muscle,
    secondaryMuscles: parseArray(row.secondary_muscles),
    equipment: row.equipment,
    category: row.category as ExerciseCategory,
    difficulty: row.difficulty,
    tips: parseArray(row.tips),
    mistakes: parseArray(row.mistakes),
    safetyNote: row.safety_note ?? undefined,
    isCustom: Boolean(row.is_custom),
    createdAt: row.created_at,
  };
}

export function mapProfile(row: Row): UserProfile {
  return {
    id: row.id,
    name: row.name,
    mainGoal: row.main_goal,
    experienceLevel: row.experience_level,
    weightUnit: row.weight_unit,
    themeMode: row.theme_mode,
    onboardingComplete: Boolean(row.onboarding_complete),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapSet(row: Row): WorkoutSet {
  return {
    id: row.id,
    workoutExerciseId: row.workout_exercise_id,
    setNumber: row.set_number,
    weight: Number(row.weight),
    reps: Number(row.reps),
    rpe: row.rpe ?? null,
    restSeconds: row.rest_seconds ?? null,
    notes: row.notes ?? '',
    completed: Boolean(row.completed),
    estimatedOneRepMax: Number(row.estimated_one_rm ?? estimateOneRepMax(Number(row.weight), Number(row.reps))),
    isPr: Boolean(row.is_pr),
  };
}

export function mapWorkoutExercise(row: Row, sets: WorkoutSet[] = []): WorkoutExercise {
  return {
    id: row.id,
    workoutId: row.workout_id,
    exerciseId: row.exercise_id,
    exerciseName: row.exercise_name,
    primaryMuscle: row.primary_muscle,
    sortOrder: row.sort_order,
    notes: row.notes ?? '',
    sets,
  };
}

export function mapWorkout(row: Row, exercises: WorkoutExercise[] = [], prCount = 0): Workout {
  return {
    id: row.id,
    name: row.name,
    startedAt: row.started_at,
    finishedAt: row.finished_at,
    durationSeconds: row.duration_seconds,
    notes: row.notes ?? '',
    exercises,
    totalVolume: calculateWorkoutVolume(exercises),
    totalSets: countCompletedSets(exercises),
    prCount,
  };
}

export function mapPersonalRecord(row: Row): PersonalRecord {
  return {
    id: row.id,
    exerciseId: row.exercise_id,
    exerciseName: row.exercise_name,
    type: row.type as PersonalRecordType,
    value: Number(row.value),
    weight: row.weight,
    reps: row.reps,
    workoutId: row.workout_id,
    setId: row.set_id,
    createdAt: row.created_at,
  };
}

export function mapTemplateSet(row: Row): TemplateSet {
  return {
    id: row.id,
    setNumber: row.set_number,
    weight: Number(row.weight),
    reps: Number(row.reps),
    restSeconds: row.rest_seconds ?? null,
  };
}

export function mapTemplateExercise(row: Row, sets: TemplateSet[] = []): TemplateExercise {
  return {
    id: row.id,
    templateId: row.template_id,
    exerciseId: row.exercise_id,
    exerciseName: row.exercise_name,
    sortOrder: row.sort_order,
    sets,
  };
}

export function mapTemplate(row: Row, exercises: TemplateExercise[] = []): WorkoutTemplate {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    isCustom: Boolean(row.is_custom),
    createdAt: row.created_at,
    exercises,
  };
}

export function mapGoal(row: Row): Goal {
  return {
    id: row.id,
    type: row.type as GoalType,
    title: row.title,
    exerciseId: row.exercise_id,
    targetValue: Number(row.target_value),
    currentValue: Number(row.current_value),
    unit: row.unit ?? undefined,
    deadline: row.deadline,
    completed: Boolean(row.completed),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapBodyMetric(row: Row): BodyMetric {
  return {
    id: row.id,
    date: row.date,
    bodyWeight: Number(row.body_weight),
    height: row.height,
    notes: row.notes ?? '',
  };
}
