import { getDatabase } from '@/db/database';
import { SQLiteBindValue } from 'expo-sqlite';

import { PersonalRecord, PersonalRecordType, Workout, WorkoutDraft, WorkoutExercise } from '@/types';
import {
  calculateExerciseVolume,
  calculateWorkoutVolume,
  countCompletedSets,
  estimateOneRepMax,
} from '@/utils/calculations';
import { nowIso } from '@/utils/dates';
import { mapPersonalRecord, mapSet, mapWorkout, mapWorkoutExercise, Row } from '@/services/mappers';

async function insertRecord(input: {
  exerciseId?: number | null;
  exerciseName: string;
  type: PersonalRecordType;
  value: number;
  weight?: number | null;
  reps?: number | null;
  workoutId: number;
  setId?: number | null;
}) {
  const db = await getDatabase();
  await db.runAsync(
    `INSERT INTO personal_records
     (exercise_id, exercise_name, type, value, weight, reps, workout_id, set_id, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      input.exerciseId ?? null,
      input.exerciseName,
      input.type,
      input.value,
      input.weight ?? null,
      input.reps ?? null,
      input.workoutId,
      input.setId ?? null,
      nowIso(),
    ],
  );
}

async function maxRecord(
  exerciseId: number | null | undefined,
  type: PersonalRecordType,
  extra?: string,
  params: SQLiteBindValue[] = [],
) {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ value: number }>(
    `SELECT MAX(value) as value FROM personal_records WHERE exercise_id ${exerciseId ? '= ?' : 'IS NULL'} AND type = ? ${
      extra ?? ''
    }`,
    exerciseId ? [exerciseId, type, ...params] : [type, ...params],
  );
  return Number(row?.value ?? 0);
}

async function detectSetRecords(input: {
  exerciseId?: number | null;
  exerciseName: string;
  weight: number;
  reps: number;
  workoutId: number;
  setId: number;
}) {
  const oneRepMax = estimateOneRepMax(input.weight, input.reps);
  let isPr = false;
  const highestWeight = await maxRecord(input.exerciseId, 'weight');
  if (input.weight > highestWeight) {
    isPr = true;
    await insertRecord({ ...input, type: 'weight', value: input.weight });
  }
  const highestOneRepMax = await maxRecord(input.exerciseId, 'estimated_1rm');
  if (oneRepMax > highestOneRepMax) {
    isPr = true;
    await insertRecord({ ...input, type: 'estimated_1rm', value: oneRepMax });
  }
  const db = await getDatabase();
  const repsRow = await db.getFirstAsync<{ max_reps: number }>(
    `SELECT MAX(s.reps) as max_reps
     FROM sets s
     JOIN workout_exercises we ON we.id = s.workout_exercise_id
     WHERE we.exercise_id ${input.exerciseId ? '= ?' : 'IS NULL'} AND s.weight = ? AND s.completed = 1 AND s.id != ?`,
    input.exerciseId ? [input.exerciseId, input.weight, input.setId] : [input.weight, input.setId],
  );
  if (input.reps > Number(repsRow?.max_reps ?? 0)) {
    isPr = true;
    await insertRecord({ ...input, type: 'reps_at_weight', value: input.reps });
  }
  return isPr;
}

export async function saveWorkout(draft: WorkoutDraft) {
  const db = await getDatabase();
  const finishedAt = nowIso();
  const durationSeconds =
    draft.durationSeconds ?? Math.max(60, Math.round((new Date(finishedAt).getTime() - new Date(draft.startedAt).getTime()) / 1000));
  const workoutResult = await db.runAsync(
    'INSERT INTO workouts (name, started_at, finished_at, duration_seconds, notes) VALUES (?, ?, ?, ?, ?)',
    [draft.name.trim() || 'Workout', draft.startedAt, finishedAt, durationSeconds, draft.notes ?? ''],
  );
  const workoutId = workoutResult.lastInsertRowId;
  let prCount = 0;

  for (const [exerciseIndex, exercise] of draft.exercises.entries()) {
    const exerciseResult = await db.runAsync(
      `INSERT INTO workout_exercises (workout_id, exercise_id, exercise_name, primary_muscle, sort_order, notes)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        workoutId,
        exercise.exerciseId ?? null,
        exercise.exerciseName,
        exercise.primaryMuscle || 'Other',
        exerciseIndex,
        exercise.notes ?? '',
      ],
    );
    const workoutExerciseId = exerciseResult.lastInsertRowId;
    for (const [setIndex, set] of exercise.sets.entries()) {
      const estimatedOneRepMax = estimateOneRepMax(set.weight, set.reps);
      const setResult = await db.runAsync(
        `INSERT INTO sets
         (workout_exercise_id, set_number, weight, reps, rpe, rest_seconds, notes, completed, estimated_one_rm, is_pr)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
        [
          workoutExerciseId,
          setIndex + 1,
          Number(set.weight) || 0,
          Number(set.reps) || 0,
          set.rpe ?? null,
          set.restSeconds ?? null,
          set.notes ?? '',
          set.completed ? 1 : 0,
          estimatedOneRepMax,
        ],
      );
      if (set.completed && set.weight > 0 && set.reps > 0) {
        const isPr = await detectSetRecords({
          exerciseId: exercise.exerciseId,
          exerciseName: exercise.exerciseName,
          weight: set.weight,
          reps: set.reps,
          workoutId,
          setId: setResult.lastInsertRowId,
        });
        if (isPr) {
          prCount += 1;
          await db.runAsync('UPDATE sets SET is_pr = 1 WHERE id = ?', [setResult.lastInsertRowId]);
        }
      }
    }

    const exerciseVolume = calculateExerciseVolume(exercise);
    const previousVolume = await maxRecord(exercise.exerciseId, 'volume');
    if (exerciseVolume > previousVolume) {
      prCount += 1;
      await insertRecord({
        exerciseId: exercise.exerciseId,
        exerciseName: exercise.exerciseName,
        type: 'volume',
        value: exerciseVolume,
        workoutId,
      });
    }
  }

  return { workoutId, prCount };
}

export async function getWorkout(id: number): Promise<Workout | null> {
  const db = await getDatabase();
  const workoutRow = await db.getFirstAsync<Row>('SELECT * FROM workouts WHERE id = ?', [id]);
  if (!workoutRow) return null;
  const exerciseRows = await db.getAllAsync<Row>(
    'SELECT * FROM workout_exercises WHERE workout_id = ? ORDER BY sort_order ASC',
    [id],
  );
  const exercises: WorkoutExercise[] = [];
  for (const exerciseRow of exerciseRows) {
    const setRows = await db.getAllAsync<Row>('SELECT * FROM sets WHERE workout_exercise_id = ? ORDER BY set_number ASC', [
      exerciseRow.id,
    ]);
    exercises.push(mapWorkoutExercise(exerciseRow, setRows.map(mapSet)));
  }
  const prRow = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) as count FROM personal_records WHERE workout_id = ?', [
    id,
  ]);
  return mapWorkout(workoutRow, exercises, Number(prRow?.count ?? 0));
}

export async function getWorkouts(query = '') {
  const db = await getDatabase();
  const rows = await db.getAllAsync<Row>(
    `SELECT
       w.*,
       COUNT(DISTINCT we.id) as exercise_count,
       COUNT(s.id) as set_count,
       COALESCE(SUM(CASE WHEN s.completed = 1 THEN s.weight * s.reps ELSE 0 END), 0) as total_volume,
       (SELECT COUNT(*) FROM personal_records pr WHERE pr.workout_id = w.id) as pr_count
     FROM workouts w
     LEFT JOIN workout_exercises we ON we.workout_id = w.id
     LEFT JOIN sets s ON s.workout_exercise_id = we.id
     WHERE w.name LIKE ?
     GROUP BY w.id
     ORDER BY w.finished_at DESC`,
    [`%${query}%`],
  );
  return rows.map((row) => ({
    id: row.id as number,
    name: row.name as string,
    startedAt: row.started_at as string,
    finishedAt: row.finished_at as string,
    durationSeconds: Number(row.duration_seconds),
    exerciseCount: Number(row.exercise_count),
    totalSets: Number(row.set_count),
    totalVolume: Number(row.total_volume),
    prCount: Number(row.pr_count),
  }));
}

export async function getLastWorkoutId() {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ id: number }>('SELECT id FROM workouts ORDER BY finished_at DESC LIMIT 1');
  return row?.id;
}

export async function deleteWorkout(id: number) {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM workouts WHERE id = ?', [id]);
}

export function workoutToDraft(workout: Workout): WorkoutDraft {
  return {
    name: workout.name,
    startedAt: nowIso(),
    notes: workout.notes ?? '',
    exercises: workout.exercises.map((exercise, index) => ({
      exerciseId: exercise.exerciseId,
      exerciseName: exercise.exerciseName,
      primaryMuscle: exercise.primaryMuscle,
      sortOrder: index,
      notes: exercise.notes ?? '',
      sets: exercise.sets.map((set, setIndex) => ({
        setNumber: setIndex + 1,
        weight: set.weight,
        reps: set.reps,
        rpe: set.rpe,
        restSeconds: set.restSeconds,
        notes: '',
        completed: false,
      })),
    })),
  };
}

export async function getLatestPersonalRecords(limit = 5): Promise<PersonalRecord[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<Row>('SELECT * FROM personal_records ORDER BY created_at DESC LIMIT ?', [limit]);
  return rows.map(mapPersonalRecord);
}

export async function getWorkoutVolume(workoutId: number) {
  const workout = await getWorkout(workoutId);
  return workout ? calculateWorkoutVolume(workout.exercises) : 0;
}

export function draftHasCompletedSets(draft: WorkoutDraft) {
  return countCompletedSets(draft.exercises) > 0;
}
