import { SQLiteDatabase } from 'expo-sqlite';

import { EXERCISES } from '@/constants/exercises';
import { BUILT_IN_TEMPLATES } from '@/constants/templates';
import { nowIso } from '@/utils/dates';

export async function seedDatabase(db: SQLiteDatabase) {
  const exerciseCount = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) as count FROM exercises');
  if (!exerciseCount?.count) {
    for (const exercise of EXERCISES) {
      await db.runAsync(
        `INSERT INTO exercises
        (name, primary_muscle, secondary_muscles, equipment, category, difficulty, tips, mistakes, safety_note, is_custom, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          exercise.name,
          exercise.primaryMuscle,
          JSON.stringify(exercise.secondaryMuscles),
          exercise.equipment,
          exercise.category,
          exercise.difficulty,
          JSON.stringify(exercise.tips),
          JSON.stringify(exercise.mistakes),
          exercise.safetyNote ?? null,
          exercise.isCustom ? 1 : 0,
          nowIso(),
        ],
      );
    }
  }

  const templateCount = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM templates WHERE is_custom = 0',
  );
  if (!templateCount?.count) {
    for (const template of BUILT_IN_TEMPLATES) {
      const templateResult = await db.runAsync(
        'INSERT INTO templates (name, description, is_custom, created_at) VALUES (?, ?, 0, ?)',
        [template.name, template.description, nowIso()],
      );
      const templateId = templateResult.lastInsertRowId;
      for (const [exerciseIndex, templateExercise] of template.exercises.entries()) {
        const exercise = await db.getFirstAsync<{ id: number }>('SELECT id FROM exercises WHERE name = ?', [
          templateExercise.exerciseName,
        ]);
        const exerciseResult = await db.runAsync(
          `INSERT INTO template_exercises (template_id, exercise_id, exercise_name, sort_order)
           VALUES (?, ?, ?, ?)`,
          [templateId, exercise?.id ?? null, templateExercise.exerciseName, exerciseIndex],
        );
        const templateExerciseId = exerciseResult.lastInsertRowId;
        for (const [setIndex, set] of templateExercise.sets.entries()) {
          await db.runAsync(
            `INSERT INTO template_sets (template_exercise_id, set_number, weight, reps, rest_seconds)
             VALUES (?, ?, ?, ?, ?)`,
            [templateExerciseId, setIndex + 1, set.weight, set.reps, set.restSeconds ?? null],
          );
        }
      }
    }
  }
}
