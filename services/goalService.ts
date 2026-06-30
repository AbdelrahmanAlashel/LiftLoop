import { getDatabase } from '@/db/database';
import { Goal, GoalType } from '@/types';
import { nowIso } from '@/utils/dates';
import { mapGoal, Row } from '@/services/mappers';

async function calculateCurrentValue(type: GoalType, exerciseId?: number | null) {
  const db = await getDatabase();
  if (type === 'weekly_workouts') {
    const row = await db.getFirstAsync<{ value: number }>(
      "SELECT COUNT(*) as value FROM workouts WHERE finished_at >= date('now', 'weekday 1', '-7 days')",
    );
    return Number(row?.value ?? 0);
  }
  if (type === 'volume') {
    const row = await db.getFirstAsync<{ value: number }>(
      `SELECT COALESCE(SUM(s.weight * s.reps), 0) as value
       FROM sets s
       JOIN workout_exercises we ON we.id = s.workout_exercise_id
       WHERE s.completed = 1`,
    );
    return Number(row?.value ?? 0);
  }
  if (type === 'body_weight') {
    const row = await db.getFirstAsync<{ value: number }>(
      'SELECT body_weight as value FROM body_metrics ORDER BY date DESC LIMIT 1',
    );
    return Number(row?.value ?? 0);
  }
  if (type === 'exercise' && exerciseId) {
    const row = await db.getFirstAsync<{ value: number }>(
      `SELECT COALESCE(MAX(s.weight), 0) as value
       FROM sets s
       JOIN workout_exercises we ON we.id = s.workout_exercise_id
       WHERE s.completed = 1 AND we.exercise_id = ?`,
      [exerciseId],
    );
    return Number(row?.value ?? 0);
  }
  return 0;
}

export async function getGoals() {
  const db = await getDatabase();
  const rows = await db.getAllAsync<Row>('SELECT * FROM goals ORDER BY completed ASC, created_at DESC');
  const goals = rows.map(mapGoal);
  return Promise.all(goals.map(refreshGoalProgress));
}

export async function createGoal(input: {
  type: GoalType;
  title: string;
  targetValue: number;
  exerciseId?: number | null;
  unit?: string;
  deadline?: string | null;
}) {
  const db = await getDatabase();
  const timestamp = nowIso();
  const currentValue = await calculateCurrentValue(input.type, input.exerciseId);
  const result = await db.runAsync(
    `INSERT INTO goals
     (type, title, exercise_id, target_value, current_value, unit, deadline, completed, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?)`,
    [
      input.type,
      input.title.trim() || 'LiftLoop Goal',
      input.exerciseId ?? null,
      input.targetValue,
      currentValue,
      input.unit ?? '',
      input.deadline ?? null,
      timestamp,
      timestamp,
    ],
  );
  return getGoal(result.lastInsertRowId);
}

export async function getGoal(id: number) {
  const db = await getDatabase();
  const row = await db.getFirstAsync<Row>('SELECT * FROM goals WHERE id = ?', [id]);
  return row ? refreshGoalProgress(mapGoal(row)) : null;
}

export async function updateGoal(id: number, input: Partial<Goal>) {
  const db = await getDatabase();
  const current = await getGoal(id);
  if (!current) return null;
  await db.runAsync(
    `UPDATE goals
     SET type = ?, title = ?, exercise_id = ?, target_value = ?, unit = ?, deadline = ?, completed = ?, updated_at = ?
     WHERE id = ?`,
    [
      input.type ?? current.type,
      input.title ?? current.title,
      input.exerciseId ?? current.exerciseId ?? null,
      input.targetValue ?? current.targetValue,
      input.unit ?? current.unit ?? '',
      input.deadline ?? current.deadline ?? null,
      (input.completed ?? current.completed) ? 1 : 0,
      nowIso(),
      id,
    ],
  );
  return getGoal(id);
}

export async function markGoalComplete(id: number, completed: boolean) {
  const db = await getDatabase();
  await db.runAsync('UPDATE goals SET completed = ?, updated_at = ? WHERE id = ?', [completed ? 1 : 0, nowIso(), id]);
}

export async function deleteGoal(id: number) {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM goals WHERE id = ?', [id]);
}

export async function refreshGoalProgress(goal: Goal) {
  if (goal.completed) return goal;
  const db = await getDatabase();
  const currentValue = await calculateCurrentValue(goal.type, goal.exerciseId);
  await db.runAsync('UPDATE goals SET current_value = ?, updated_at = ? WHERE id = ?', [currentValue, nowIso(), goal.id]);
  return { ...goal, currentValue };
}
