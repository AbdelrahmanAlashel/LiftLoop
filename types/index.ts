export type WeightUnit = 'kg' | 'lb';
export type MainGoal = 'strength' | 'muscle gain' | 'fat loss' | 'general fitness';
export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';
export type ThemeMode = 'dark' | 'light';
export type ExerciseCategory = 'push' | 'pull' | 'legs' | 'core' | 'cardio' | 'full body';
export type Difficulty = 'beginner' | 'intermediate' | 'advanced';
export type GoalType = 'exercise' | 'body_weight' | 'weekly_workouts' | 'volume' | 'custom';
export type PersonalRecordType = 'weight' | 'reps_at_weight' | 'estimated_1rm' | 'volume';

export interface UserProfile {
  id: number;
  name: string;
  mainGoal: MainGoal;
  experienceLevel: ExperienceLevel;
  weightUnit: WeightUnit;
  themeMode: ThemeMode;
  onboardingComplete: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Exercise {
  id: number;
  name: string;
  primaryMuscle: string;
  secondaryMuscles: string[];
  equipment: string;
  category: ExerciseCategory;
  difficulty: Difficulty;
  tips: string[];
  mistakes: string[];
  safetyNote?: string;
  isCustom: boolean;
  createdAt: string;
}

export type ExerciseSeed = Omit<Exercise, 'id' | 'createdAt' | 'isCustom'> & {
  isCustom?: boolean;
};

export interface WorkoutSet {
  id?: number;
  workoutExerciseId?: number;
  setNumber: number;
  weight: number;
  reps: number;
  rpe?: number | null;
  restSeconds?: number | null;
  notes?: string;
  completed: boolean;
  estimatedOneRepMax?: number;
  isPr?: boolean;
}

export interface WorkoutExercise {
  id?: number;
  workoutId?: number;
  exerciseId?: number | null;
  exerciseName: string;
  primaryMuscle: string;
  notes?: string;
  sortOrder: number;
  exercise?: Exercise;
  sets: WorkoutSet[];
}

export interface Workout {
  id: number;
  name: string;
  startedAt: string;
  finishedAt: string;
  durationSeconds: number;
  notes?: string;
  exercises: WorkoutExercise[];
  totalVolume: number;
  totalSets: number;
  prCount: number;
}

export interface WorkoutDraft {
  name: string;
  startedAt: string;
  durationSeconds?: number;
  notes?: string;
  exercises: WorkoutExercise[];
}

export interface PersonalRecord {
  id: number;
  exerciseId?: number | null;
  exerciseName: string;
  type: PersonalRecordType;
  value: number;
  weight?: number | null;
  reps?: number | null;
  workoutId?: number | null;
  setId?: number | null;
  createdAt: string;
}

export interface TemplateSet {
  id?: number;
  setNumber: number;
  weight: number;
  reps: number;
  restSeconds?: number | null;
}

export interface TemplateExercise {
  id?: number;
  templateId?: number;
  exerciseId?: number | null;
  exerciseName: string;
  sortOrder: number;
  sets: TemplateSet[];
}

export interface WorkoutTemplate {
  id: number;
  name: string;
  description: string;
  isCustom: boolean;
  createdAt: string;
  exercises: TemplateExercise[];
}

export interface TemplateSeed {
  name: string;
  description: string;
  exercises: Array<{
    exerciseName: string;
    sets: Array<Pick<TemplateSet, 'reps' | 'weight' | 'restSeconds'>>;
  }>;
}

export interface Goal {
  id: number;
  type: GoalType;
  title: string;
  exerciseId?: number | null;
  targetValue: number;
  currentValue: number;
  unit?: string;
  deadline?: string | null;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BodyMetric {
  id: number;
  date: string;
  bodyWeight: number;
  height?: number | null;
  notes?: string;
}

export interface ExercisePerformance {
  lastWeight?: number;
  lastReps?: number;
  bestWeight?: number;
  bestReps?: number;
  bestEstimatedOneRepMax?: number;
  bestSetLabel?: string;
  suggestedWeight?: number;
  suggestedReps?: number;
  progressionNote?: string;
  history: Array<{
    date: string;
    weight: number;
    reps: number;
    volume: number;
    estimatedOneRepMax: number;
  }>;
}

export interface DashboardStats {
  weeklyWorkoutCount: number;
  workoutStreak: number;
  weeklyVolume: number;
  latestRecords: PersonalRecord[];
  recentMuscles: string[];
  insight: string;
  lastWorkoutId?: number;
}

export interface ProgressPoint {
  label: string;
  value: number;
}

export interface ExportPayload {
  version: number;
  exportedAt: string;
  tables: Record<string, unknown[]>;
}
