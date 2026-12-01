export const programme = {
  name: "Strength & Balance",
  week: 3,
  weeks: 8,
  focus: "Build a routine you can repeat",
  directive: "Keep one rest day between strength sessions. On busy workdays, start with a short walk after lunch instead of trying to catch up later.",
};

export const programmeWorkouts = {
  push: { title: "Push day", routine: "Push Day A (Chest & Delt Focus)", focus: "Chest, shoulders and triceps" },
  pull: { title: "Pull day", routine: "Pull Day A (Deadlift & Back Width)", focus: "Back and biceps" },
  legs: { title: "Legs & core", routine: "Legs & Core (Squat Focus)", focus: "Lower body and core" },
} as const;

export type ProgrammeWorkoutId = keyof typeof programmeWorkouts;

const weeklySchedule: readonly (ProgrammeWorkoutId | null)[] = [
  "push", null, "pull", null, "legs", null, null,
];

export function getProgrammeWeek(today = new Date()) {
  const monday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  monday.setDate(monday.getDate() - (monday.getDay() + 6) % 7);
  return weeklySchedule.map((workout, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    return { date, workout, isToday: date.toDateString() === today.toDateString() };
  });
}

export function isProgrammeWorkoutId(value: string | null): value is ProgrammeWorkoutId {
  return value !== null && Object.prototype.hasOwnProperty.call(programmeWorkouts, value);
}

export const habits = [
  { id: "walk", name: "Take a walk after lunch", detail: "Movement · 10 minutes" },
  { id: "protein", name: "Include protein at lunch", detail: "Nutrition · 1 meal" },
  { id: "sleep", name: "Set a wind-down reminder", detail: "Recovery · before bed" },
] as const;

export type HabitId = (typeof habits)[number]["id"];

export const nutritionMetrics = [
  { id: "calories", name: "Calories", unit: "kcal", target: 2100 },
  { id: "protein", name: "Protein", unit: "g", target: 130 },
  { id: "steps", name: "Steps", unit: "steps", target: 7500 },
] as const;

export type NutritionTotals = Record<(typeof nutritionMetrics)[number]["id"], number>;

export const exampleTotals: NutritionTotals = { calories: 1460, protein: 92, steps: 5240 };

export const checkIns = [
  { week: "Week 1", weight: 79.6, waist: 86 },
  { week: "Week 2", weight: 79.1, waist: 85 },
  { week: "Week 3", weight: 78.4, waist: 84 },
];

export function formatNumber(value: number) {
  return value.toLocaleString("en-GB");
}
