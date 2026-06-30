import { getDatabase } from '@/db/database';
import { MainGoal, UserProfile, WeightUnit, ExperienceLevel, ThemeMode } from '@/types';
import { nowIso } from '@/utils/dates';
import { mapProfile } from '@/services/mappers';

export async function getProfile() {
  const db = await getDatabase();
  const row = await db.getFirstAsync('SELECT * FROM user_profile WHERE id = 1');
  return row ? mapProfile(row) : null;
}

export async function saveProfile(input: {
  name: string;
  mainGoal: MainGoal;
  experienceLevel: ExperienceLevel;
  weightUnit: WeightUnit;
  themeMode?: ThemeMode;
}) {
  const db = await getDatabase();
  const current = await getProfile();
  const timestamp = nowIso();
  if (current) {
    await db.runAsync(
      `UPDATE user_profile
       SET name = ?, main_goal = ?, experience_level = ?, weight_unit = ?, theme_mode = ?, onboarding_complete = 1, updated_at = ?
       WHERE id = 1`,
      [
        input.name.trim() || 'Lifter',
        input.mainGoal,
        input.experienceLevel,
        input.weightUnit,
        input.themeMode ?? current.themeMode,
        timestamp,
      ],
    );
  } else {
    await db.runAsync(
      `INSERT INTO user_profile
       (id, name, main_goal, experience_level, weight_unit, theme_mode, onboarding_complete, created_at, updated_at)
       VALUES (1, ?, ?, ?, ?, ?, 1, ?, ?)`,
      [
        input.name.trim() || 'Lifter',
        input.mainGoal,
        input.experienceLevel,
        input.weightUnit,
        input.themeMode ?? 'dark',
        timestamp,
        timestamp,
      ],
    );
  }
  return getProfile() as Promise<UserProfile>;
}

export async function updateProfile(input: Partial<Pick<UserProfile, 'name' | 'weightUnit' | 'themeMode'>>) {
  const current = await getProfile();
  if (!current) return null;
  return saveProfile({
    name: input.name ?? current.name,
    mainGoal: current.mainGoal,
    experienceLevel: current.experienceLevel,
    weightUnit: input.weightUnit ?? current.weightUnit,
    themeMode: input.themeMode ?? current.themeMode,
  });
}

export async function resetOnboarding() {
  const db = await getDatabase();
  await db.runAsync('UPDATE user_profile SET onboarding_complete = 0, updated_at = ? WHERE id = 1', [nowIso()]);
}
