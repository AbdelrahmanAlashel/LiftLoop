import { getDatabase } from '@/db/database';
import { Workout, WorkoutDraft, WorkoutTemplate } from '@/types';
import { nowIso } from '@/utils/dates';
import { mapTemplate, mapTemplateExercise, mapTemplateSet, Row } from '@/services/mappers';

async function hydrateTemplate(row: Row): Promise<WorkoutTemplate> {
  const db = await getDatabase();
  const exerciseRows = await db.getAllAsync<Row>(
    'SELECT * FROM template_exercises WHERE template_id = ? ORDER BY sort_order ASC',
    [row.id],
  );
  const exercises = [];
  for (const exerciseRow of exerciseRows) {
    const setRows = await db.getAllAsync<Row>(
      'SELECT * FROM template_sets WHERE template_exercise_id = ? ORDER BY set_number ASC',
      [exerciseRow.id],
    );
    exercises.push(mapTemplateExercise(exerciseRow, setRows.map(mapTemplateSet)));
  }
  return mapTemplate(row, exercises);
}

export async function getTemplates() {
  const db = await getDatabase();
  const rows = await db.getAllAsync<Row>('SELECT * FROM templates ORDER BY is_custom ASC, name ASC');
  return Promise.all(rows.map(hydrateTemplate));
}

export async function getTemplate(id: number) {
  const db = await getDatabase();
  const row = await db.getFirstAsync<Row>('SELECT * FROM templates WHERE id = ?', [id]);
  return row ? hydrateTemplate(row) : null;
}

export async function createTemplate(input: {
  name: string;
  description: string;
  exercises: WorkoutDraft['exercises'];
}) {
  const db = await getDatabase();
  const result = await db.runAsync(
    'INSERT INTO templates (name, description, is_custom, created_at) VALUES (?, ?, 1, ?)',
    [input.name.trim() || 'Custom Template', input.description.trim() || 'Custom LiftLoop template.', nowIso()],
  );
  const templateId = result.lastInsertRowId;
  for (const [exerciseIndex, exercise] of input.exercises.entries()) {
    const exerciseResult = await db.runAsync(
      `INSERT INTO template_exercises (template_id, exercise_id, exercise_name, sort_order)
       VALUES (?, ?, ?, ?)`,
      [templateId, exercise.exerciseId ?? null, exercise.exerciseName, exerciseIndex],
    );
    for (const [setIndex, set] of exercise.sets.entries()) {
      await db.runAsync(
        `INSERT INTO template_sets (template_exercise_id, set_number, weight, reps, rest_seconds)
         VALUES (?, ?, ?, ?, ?)`,
        [exerciseResult.lastInsertRowId, setIndex + 1, set.weight, set.reps, set.restSeconds ?? null],
      );
    }
  }
  return getTemplate(templateId);
}

export async function createTemplateFromWorkout(workout: Workout) {
  return createTemplate({
    name: `${workout.name} Template`,
    description: `Saved from ${workout.name}.`,
    exercises: workout.exercises.map((exercise, index) => ({
      exerciseId: exercise.exerciseId,
      exerciseName: exercise.exerciseName,
      primaryMuscle: exercise.primaryMuscle,
      sortOrder: index,
      sets: exercise.sets.map((set, setIndex) => ({
        setNumber: setIndex + 1,
        weight: set.weight,
        reps: set.reps,
        restSeconds: set.restSeconds,
        completed: false,
      })),
    })),
  });
}

export async function deleteTemplate(id: number) {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM templates WHERE id = ? AND is_custom = 1', [id]);
}

export function templateToDraft(template: WorkoutTemplate): WorkoutDraft {
  return {
    name: template.name,
    startedAt: nowIso(),
    notes: '',
    exercises: template.exercises.map((exercise, exerciseIndex) => ({
      exerciseId: exercise.exerciseId,
      exerciseName: exercise.exerciseName,
      primaryMuscle: 'Template',
      sortOrder: exerciseIndex,
      sets: exercise.sets.map((set, setIndex) => ({
        setNumber: setIndex + 1,
        weight: set.weight,
        reps: set.reps,
        restSeconds: set.restSeconds,
        completed: false,
      })),
    })),
  };
}
