export type ExerciseLevel = "none" | "light" | "moderate" | "intense";

export interface DailyCheckIn {
  id?: number;
  date: string;

  mood: number;

  sleepHours: number;
  sleepQuality: number;
  energy: number;

  exerciseLevel: ExerciseLevel;

  stress: number;
  productivitySatisfaction: number;
  socialConnection: number;

  financialWorry?: number;
  recreationalScreenHours?: number;

  reflection?: string;

  createdAt: string;
  updatedAt: string;
}
