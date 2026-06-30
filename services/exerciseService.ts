import { getDatabase } from '@/db/database';
import { Exercise, ExercisePerformance, ExerciseSeed } from '@/types';
import { estimateOneRepMax, nextProgression } from '@/utils/calculations';
import { nowIso } from '@/utils/dates';
import { mapExercise, Row } from '@/services/mappers';

export async function getExercises(filters?: { query?: string; muscle?: string; equipment?: string }) {
  const db = await getDatabase();
  const clauses: string[] = [];
  const params: (string | number)[] = [];
  if (filters?.query) {
    clauses.push('(name LIKE ? OR primary_muscle LIKE ? OR equipment LIKE ?)');
    const value = `%${filters.query}%`;
    params.push(value, value, value);
  }
  if (filters?.muscle && filters.muscle !== 'All') {
    clauses.push('(primary_muscle = ? OR secondary_muscles LIKE ?)');
    params.push(filters.muscle, `%${filters.muscle}%`);
  }
  if (filters?.equipment && filters.equipment !== 'All') {
    clauses.push('equipment = ?');
    params.push(filters.equipment);
  }
  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const rows = await db.getAllAsync<Row>(`SELECT * FROM exercises ${where} ORDER BY is_custom DESC, name ASC`, params);
  return rows.map(mapExercise);
}

export async function getExercise(id: number) {
  const db = await getDatabase();
  const row = await db.getFirstAsync<Row>('SELECT * FROM exercises WHERE id = ?', [id]);
  return row ? mapExercise(row) : null;
}

export async function getExerciseByName(name: string) {
  const db = await getDatabase();
  const row = await db.getFirstAsync<Row>('SELECT * FROM exercises WHERE lower(name) = lower(?)', [name]);
  return row ? mapExercise(row) : null;
}

export async function addCustomExercise(input: {
  name: string;
  primaryMuscle: string;
  equipment: string;
  category?: ExerciseSeed['category'];
  difficulty?: ExerciseSeed['difficulty'];
}) {
  const db = await getDatabase();
  const result = await db.runAsync(
    `INSERT INTO exercises
     (name, primary_muscle, secondary_muscles, equipment, category, difficulty, tips, mistakes, safety_note, is_custom, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`,
    [
      input.name.trim(),
      input.primaryMuscle.trim() || 'Custom',
      JSON.stringify([]),
      input.equipment.trim() || 'Custom',
      input.category ?? 'full body',
      input.difficulty ?? 'beginner',
      JSON.stringify(['Use a controlled range of motion.', 'Track reps and load consistently.']),
      JSON.stringify(['Rushing reps', 'Changing form between sets']),
      null,
      nowIso(),
    ],
  );
  return getExercise(result.lastInsertRowId) as Promise<Exercise>;
}

export async function getExercisePerformance(exerciseId: number): Promise<ExercisePerformance> {
  const db = await getDatabase();
  const historyRows = await db.getAllAsync<Row>(
    `SELECT w.finished_at as date, s.weight, s.reps, (s.weight * s.reps) as volume, s.estimated_one_rm
     FROM sets s
     JOIN workout_exercises we ON we.id = s.workout_exercise_id
     JOIN workouts w ON w.id = we.workout_id
     WHERE we.exercise_id = ? AND s.completed = 1
     ORDER BY w.finished_at ASC, s.set_number ASC`,
    [exerciseId],
  );
  const history = historyRows.map((row) => ({
    date: row.date,
    weight: Number(row.weight),
    reps: Number(row.reps),
    volume: Number(row.volume),
    estimatedOneRepMax: Number(row.estimated_one_rm),
  }));
  const last = history.at(-1);
  const bestWeight = history.reduce((best, set) => Math.max(best, set.weight), 0);
  const bestEstimatedOneRepMax = history.reduce((best, set) => Math.max(best, set.estimatedOneRepMax), 0);
  const bestSet = history.reduce(
    (best, set) => (set.estimatedOneRepMax > best.estimatedOneRepMax ? set : best),
    { weight: 0, reps: 0, estimatedOneRepMax: 0, volume: 0, date: '' },
  );
  const completedAll = Boolean(last?.reps && last.reps >= 5);
  return {
    lastWeight: last?.weight,
    lastReps: last?.reps,
    bestWeight: bestWeight || undefined,
    bestReps: history.reduce((best, set) => Math.max(best, set.reps), 0) || undefined,
    bestEstimatedOneRepMax: bestEstimatedOneRepMax || undefined,
    bestSetLabel: bestSet.weight ? `${bestSet.weight} x ${bestSet.reps}` : undefined,
    suggestedWeight: last ? nextProgression(last.weight, completedAll, 'kg') : undefined,
    suggestedReps: last?.reps,
    progressionNote: last
      ? completedAll
        ? 'Last session looked complete. Add a small jump if warm-ups feel strong.'
        : 'Keep the same load and aim to finish the target reps.'
      : 'No history yet. Start conservative and build from clean reps.',
    history,
  };
}

export async function getExerciseHistory(exerciseId: number) {
  const db = await getDatabase();
  return db.getAllAsync<Row>(
    `SELECT w.id as workout_id, w.name, w.finished_at, s.weight, s.reps, s.estimated_one_rm, s.is_pr
     FROM sets s
     JOIN workout_exercises we ON we.id = s.workout_exercise_id
     JOIN workouts w ON w.id = we.workout_id
     WHERE we.exercise_id = ? AND s.completed = 1
     ORDER BY w.finished_at DESC`,
    [exerciseId],
  );
}

export function wouldSetBeatRecord(set: { weight: number; reps: number }, performance?: ExercisePerformance | null) {
  if (!performance || !set.weight || !set.reps) return false;
  const oneRepMax = estimateOneRepMax(set.weight, set.reps);
  return set.weight > (performance.bestWeight ?? 0) || oneRepMax > (performance.bestEstimatedOneRepMax ?? 0);
}
