/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface UserProfile {
  name: string;
  age: number;
  height: number; // in cm
  weight: number; // in kg
  fitnessGoal: 'fat_loss' | 'toning' | 'muscle_gain' | 'strength';
  fitnessLevel: 'beginner' | 'intermediate' | 'advanced';
  dietPreference: 'veg' | 'non_veg' | 'vegan' | 'keto' | 'balanced';
  cycleStartDate: string; // YYYY-MM-DD
  cycleLength: number; // standard average (e.g., 28)
}

export interface WorkoutExercise {
  id: string;
  name: string;
  category: 'Squats'|'Overhead Press'|'Plank'|'Lunges'|'Push-ups'|'Yoga/Stretching';
  sets: number;
  reps: string; // e.g., "12 reps" or "30s hold"
  rest: string; // e.g., "60s"
  instruction: string;
  targetAngle?: number; // target joint angle for correct form
  primaryJoints?: string[];
}

export interface WorkoutPlan {
  dayName: string;
  intensityScore: 'Low' | 'Medium' | 'High'; // adjusted by cycle phase
  exercises: WorkoutExercise[];
  notes: string;
}

export interface Meal {
  name: string;
  calories: number;
  carbs: number; // in grams
  protein: number; // in grams
  fat: number; // in grams
  description: string;
  isCompleted?: boolean;
}

export interface DailyDiet {
  calorieTarget: number;
  breakfast: Meal;
  lunch: Meal;
  dinner: Meal;
  snack: Meal;
  macros: {
    protein: number;
    carbs: number;
    fat: number;
  };
}

export interface SleepLog {
  date: string; // YYYY-MM-DD
  sleepTime: string; // "HH:MM"
  wakeTime: string; // "HH:MM"
  duration: number; // in hours
  qualityScore: number; // 1 to 100
  recoveryFeedback: string;
}

export interface HabitLog {
  date: string;
  waterIntake: number; // in ml
  waterTarget: number; // e.g. 2500ml
  habits: {
    workoutCompleted: boolean;
    mealsLogged: boolean;
    sleepCompleted: boolean;
    hydrationCompleted: boolean;
  };
  streak: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export interface WeightLog {
  date: string;
  weight: number;
}

export interface Reminder {
  id: string;
  title: string;
  time: string; // "HH:MM" 24h format
  category: 'hydration' | 'workout' | 'sleep' | 'cycle' | 'other';
  enabled: boolean;
  dynamic?: boolean;
  message?: string;
  completedToday?: boolean;
}

export type MenstrualPhase = 'Menstrual' | 'Follicular' | 'Ovulatory' | 'Luteal';

export interface CycleStatus {
  phase: MenstrualPhase;
  dayOfCycle: number;
  daysUntilNext: number;
  energyLevel: 'Low' | 'High' | 'Peak'| 'Moderate';
  recommendedWorkoutType: string;
  phaseDescription: string;
  dietSuggestion: string;
}
