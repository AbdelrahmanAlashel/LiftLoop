import { TemplateSeed } from '@/types';

const workingSets = (reps: number, count = 3, restSeconds = 90) =>
  Array.from({ length: count }, () => ({ weight: 0, reps, restSeconds }));

export const BUILT_IN_TEMPLATES: TemplateSeed[] = [
  {
    name: 'Push Day',
    description: 'Chest, shoulders, and triceps with balanced pressing volume.',
    exercises: [
      { exerciseName: 'Bench Press', sets: workingSets(5, 3, 120) },
      { exerciseName: 'Incline Dumbbell Press', sets: workingSets(8) },
      { exerciseName: 'Shoulder Press', sets: workingSets(6, 3, 120) },
      { exerciseName: 'Lateral Raise', sets: workingSets(12) },
      { exerciseName: 'Triceps Pushdown', sets: workingSets(12) },
    ],
  },
  {
    name: 'Pull Day',
    description: 'Back and biceps session built around rows and vertical pulls.',
    exercises: [
      { exerciseName: 'Pull-Up', sets: workingSets(6, 3, 120) },
      { exerciseName: 'Barbell Row', sets: workingSets(8) },
      { exerciseName: 'Lat Pulldown', sets: workingSets(10) },
      { exerciseName: 'Face Pull', sets: workingSets(15) },
      { exerciseName: 'Hammer Curl', sets: workingSets(12) },
    ],
  },
  {
    name: 'Leg Day',
    description: 'Lower-body strength with quad, hamstring, and glute work.',
    exercises: [
      { exerciseName: 'Squat', sets: workingSets(5, 4, 150) },
      { exerciseName: 'Romanian Deadlift', sets: workingSets(8) },
      { exerciseName: 'Leg Press', sets: workingSets(10) },
      { exerciseName: 'Leg Curl', sets: workingSets(12) },
      { exerciseName: 'Calf Raise', sets: workingSets(15) },
    ],
  },
  {
    name: 'Upper Body',
    description: 'Efficient full upper-body session for busy training days.',
    exercises: [
      { exerciseName: 'Bench Press', sets: workingSets(6, 3, 120) },
      { exerciseName: 'Seated Cable Row', sets: workingSets(10) },
      { exerciseName: 'Shoulder Press', sets: workingSets(8) },
      { exerciseName: 'Lat Pulldown', sets: workingSets(10) },
      { exerciseName: 'Biceps Curl', sets: workingSets(12) },
    ],
  },
  {
    name: 'Lower Body',
    description: 'Balanced lower-body session with unilateral work.',
    exercises: [
      { exerciseName: 'Front Squat', sets: workingSets(5, 3, 150) },
      { exerciseName: 'Hip Thrust', sets: workingSets(8) },
      { exerciseName: 'Bulgarian Split Squat', sets: workingSets(10) },
      { exerciseName: 'Leg Extension', sets: workingSets(12) },
      { exerciseName: 'Calf Raise', sets: workingSets(15) },
    ],
  },
  {
    name: 'Full Body',
    description: 'One-session plan that touches squat, push, pull, hinge, and core.',
    exercises: [
      { exerciseName: 'Squat', sets: workingSets(5, 3, 150) },
      { exerciseName: 'Bench Press', sets: workingSets(6, 3, 120) },
      { exerciseName: 'Dumbbell Row', sets: workingSets(10) },
      { exerciseName: 'Romanian Deadlift', sets: workingSets(8) },
      { exerciseName: 'Plank', sets: workingSets(45, 3, 60) },
    ],
  },
  {
    name: 'Beginner 3-Day Plan',
    description: 'Simple full-body structure for repeatable weekly progress.',
    exercises: [
      { exerciseName: 'Leg Press', sets: workingSets(10) },
      { exerciseName: 'Dumbbell Press', sets: workingSets(10) },
      { exerciseName: 'Lat Pulldown', sets: workingSets(10) },
      { exerciseName: 'Romanian Deadlift', sets: workingSets(8) },
      { exerciseName: 'Crunch', sets: workingSets(12) },
    ],
  },
  {
    name: 'Strength Focus',
    description: 'Lower reps, longer rests, and big compound lifts.',
    exercises: [
      { exerciseName: 'Squat', sets: workingSets(3, 5, 180) },
      { exerciseName: 'Bench Press', sets: workingSets(3, 5, 180) },
      { exerciseName: 'Deadlift', sets: workingSets(3, 3, 180) },
      { exerciseName: 'Barbell Row', sets: workingSets(5, 3, 150) },
    ],
  },
  {
    name: 'Hypertrophy Focus',
    description: 'Moderate loads and higher reps for productive training volume.',
    exercises: [
      { exerciseName: 'Incline Dumbbell Press', sets: workingSets(10, 4, 90) },
      { exerciseName: 'Seated Cable Row', sets: workingSets(12, 4, 90) },
      { exerciseName: 'Leg Press', sets: workingSets(12, 4, 90) },
      { exerciseName: 'Lateral Raise', sets: workingSets(15, 3, 75) },
      { exerciseName: 'Biceps Curl', sets: workingSets(12, 3, 75) },
      { exerciseName: 'Triceps Pushdown', sets: workingSets(12, 3, 75) },
    ],
  },
];
