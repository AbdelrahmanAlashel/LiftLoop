import { getDatabase } from '@/db/database';
import { DashboardStats, ProgressPoint } from '@/types';
import { startOfWeek, dateKey, daysBetween, formatShortDate } from '@/utils/dates';
import { getLatestPersonalRecords } from '@/services/workoutService';
import { Row } from '@/services/mappers';

export async function getDashboardStats(): Promise<DashboardStats> {
  const db = await getDatabase();
  const weekStart = startOfWeek().toISOString();
  const weeklyCount = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM workouts WHERE finished_at >= ?',
    [weekStart],
  );
  const weeklyVolume = await db.getFirstAsync<{ volume: number }>(
    `SELECT COALESCE(SUM(s.weight * s.reps), 0) as volume
     FROM sets s
     JOIN workout_exercises we ON we.id = s.workout_exercise_id
     JOIN workouts w ON w.id = we.workout_id
     WHERE s.completed = 1 AND w.finished_at >= ?`,
    [weekStart],
  );
  const muscles = await db.getAllAsync<Row>(
    `SELECT we.primary_muscle, MAX(w.finished_at) as last_date, COUNT(*) as count
     FROM workout_exercises we
     JOIN workouts w ON w.id = we.workout_id
     GROUP BY we.primary_muscle
     ORDER BY last_date DESC
     LIMIT 5`,
  );
  const lastWorkout = await db.getFirstAsync<{ id: number; finished_at: string }>(
    'SELECT id, finished_at FROM workouts ORDER BY finished_at DESC LIMIT 1',
  );
  const latestRecords = await getLatestPersonalRecords(4);
  const streak = await getWorkoutStreak();
  return {
    weeklyWorkoutCount: Number(weeklyCount?.count ?? 0),
    weeklyVolume: Number(weeklyVolume?.volume ?? 0),
    workoutStreak: streak,
    latestRecords,
    recentMuscles: muscles.map((row) => row.primary_muscle),
    insight: await buildInsight(Number(weeklyCount?.count ?? 0), Number(weeklyVolume?.volume ?? 0), lastWorkout?.finished_at),
    lastWorkoutId: lastWorkout?.id,
  };
}

async function buildInsight(weeklyCount: number, weeklyVolume: number, lastWorkoutDate?: string) {
  if (!weeklyCount) return 'No workouts yet. Start your first loop today.';
  if (lastWorkoutDate && daysBetween(lastWorkoutDate, new Date()) === 1) {
    return 'You trained yesterday. Keep intensity sensible if the same muscles feel tired.';
  }
  if (weeklyVolume > 0) return `You trained ${weeklyCount} time${weeklyCount === 1 ? '' : 's'} this week.`;
  return 'Log completed sets to unlock volume trends.';
}

export async function getWorkoutStreak() {
  const db = await getDatabase();
  const rows = await db.getAllAsync<{ day: string }>(
    `SELECT DISTINCT substr(finished_at, 1, 10) as day FROM workouts ORDER BY day DESC`,
  );
  if (!rows.length) return 0;
  let streak = 0;
  let cursor = dateKey(new Date());
  for (const row of rows) {
    const difference = daysBetween(row.day, cursor);
    if (difference === 0 || difference === 1) {
      streak += 1;
      cursor = row.day;
    } else if (streak === 0 && difference === 1) {
      streak += 1;
      cursor = row.day;
    } else {
      break;
    }
  }
  return streak;
}

export async function getWeeklyWorkoutCounts(): Promise<ProgressPoint[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<Row>(
    `SELECT strftime('%Y-%W', finished_at) as week, COUNT(*) as count
     FROM workouts
     GROUP BY week
     ORDER BY week DESC
     LIMIT 8`,
  );
  return rows
    .reverse()
    .map((row) => ({ label: String(row.week).slice(5), value: Number(row.count) }));
}

export async function getWeeklyVolume(): Promise<ProgressPoint[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<Row>(
    `SELECT strftime('%Y-%W', w.finished_at) as week, COALESCE(SUM(s.weight * s.reps), 0) as volume
     FROM workouts w
     LEFT JOIN workout_exercises we ON we.workout_id = w.id
     LEFT JOIN sets s ON s.workout_exercise_id = we.id AND s.completed = 1
     GROUP BY week
     ORDER BY week DESC
     LIMIT 8`,
  );
  return rows
    .reverse()
    .map((row) => ({ label: String(row.week).slice(5), value: Number(row.volume) }));
}

export async function getMuscleFrequency(): Promise<ProgressPoint[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<Row>(
    `SELECT primary_muscle, COUNT(*) as count
     FROM workout_exercises
     GROUP BY primary_muscle
     ORDER BY count DESC
     LIMIT 8`,
  );
  return rows.map((row) => ({ label: row.primary_muscle, value: Number(row.count) }));
}

export async function getExerciseProgressPoints(exerciseId: number) {
  const db = await getDatabase();
  const rows = await db.getAllAsync<Row>(
    `SELECT w.finished_at, MAX(s.weight) as best_weight, SUM(s.weight * s.reps) as volume,
            MAX(s.estimated_one_rm) as one_rm, MAX(s.reps) as reps
     FROM sets s
     JOIN workout_exercises we ON we.id = s.workout_exercise_id
     JOIN workouts w ON w.id = we.workout_id
     WHERE we.exercise_id = ? AND s.completed = 1
     GROUP BY w.id
     ORDER BY w.finished_at ASC
     LIMIT 12`,
    [exerciseId],
  );
  return {
    bestWeight: rows.map((row) => ({ label: formatShortDate(row.finished_at), value: Number(row.best_weight) })),
    volume: rows.map((row) => ({ label: formatShortDate(row.finished_at), value: Number(row.volume) })),
    oneRepMax: rows.map((row) => ({ label: formatShortDate(row.finished_at), value: Number(row.one_rm) })),
    reps: rows.map((row) => ({ label: formatShortDate(row.finished_at), value: Number(row.reps) })),
  };
}

export async function getPersonalRecordHistory(limit = 20) {
  const db = await getDatabase();
  return db.getAllAsync<Row>('SELECT * FROM personal_records ORDER BY created_at DESC LIMIT ?', [limit]);
}
