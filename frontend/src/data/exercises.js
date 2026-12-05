import exercisesData from '../../../backend/data/exercises.json';

export const exercises = exercisesData;

export const exerciseCategories = [
  ...new Set(exercisesData.map((exercise) => exercise.muscleGroup)),
];

export const equipmentCategories = [
  ...new Set(exercisesData.map((exercise) => exercise.equipment)),
];

export const difficultyLevels = [
  ...new Set(exercisesData.map((exercise) => exercise.difficulty)),
];

export function getExerciseById(id) {
  return exercisesData.find((exercise) => exercise.id === id);
}
