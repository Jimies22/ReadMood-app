import { ExerciseLevel } from "@/types/checkin";

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

const VALID_EXERCISE_LEVELS: ExerciseLevel[] = [
  "none",
  "light",
  "moderate",
  "intense",
];

/**
 * Validate raw check-in form values (all strings from TextInput).
 * Returns whether the values are valid and a list of error messages.
 */
export function validateCheckInForm(values: {
  mood: string;
  sleepHours: string;
  sleepQuality: string;
  energy: string;
  exerciseLevel: string;
  stress: string;
  productivity: string;
  socialConnection: string;
  financialWorry: string;
  screenTime: string;
}): ValidationResult {
  const errors: string[] = [];

  // Mood: 1–10 integer
  const mood = parseInt(values.mood, 10);
  if (isNaN(mood) || mood < 1 || mood > 10) {
    errors.push("Mood must be an integer between 1 and 10.");
  }

  // Sleep hours: 0–16, decimal
  const sleepHours = parseFloat(values.sleepHours);
  if (isNaN(sleepHours) || sleepHours < 0 || sleepHours > 16) {
    errors.push("Sleep hours must be between 0 and 16.");
  }

  // Sleep quality: 1–10 integer
  const sleepQuality = parseInt(values.sleepQuality, 10);
  if (isNaN(sleepQuality) || sleepQuality < 1 || sleepQuality > 10) {
    errors.push("Sleep quality must be an integer between 1 and 10.");
  }

  // Energy: 1–10 integer
  const energy = parseInt(values.energy, 10);
  if (isNaN(energy) || energy < 1 || energy > 10) {
    errors.push("Energy must be an integer between 1 and 10.");
  }

  // Exercise level: one of none/light/moderate/intense
  const exerciseLevel = values.exerciseLevel.trim().toLowerCase();
  if (!VALID_EXERCISE_LEVELS.includes(exerciseLevel as ExerciseLevel)) {
    errors.push(
      `Exercise level must be one of: ${VALID_EXERCISE_LEVELS.join(", ")}.`
    );
  }

  // Stress: 1–10 integer
  const stress = parseInt(values.stress, 10);
  if (isNaN(stress) || stress < 1 || stress > 10) {
    errors.push("Stress must be an integer between 1 and 10.");
  }

  // Productivity satisfaction: 1–10 integer
  const productivity = parseInt(values.productivity, 10);
  if (isNaN(productivity) || productivity < 1 || productivity > 10) {
    errors.push(
      "Productivity satisfaction must be an integer between 1 and 10."
    );
  }

  // Social connection: 1–5 integer
  const socialConnection = parseInt(values.socialConnection, 10);
  if (isNaN(socialConnection) || socialConnection < 1 || socialConnection > 5) {
    errors.push("Social connection must be an integer between 1 and 5.");
  }

  // Financial worry (optional): 1–10 integer if provided
  if (values.financialWorry.trim() !== "") {
    const financialWorry = parseInt(values.financialWorry, 10);
    if (isNaN(financialWorry) || financialWorry < 1 || financialWorry > 10) {
      errors.push(
        "Financial worry must be an integer between 1 and 10 if provided."
      );
    }
  }

  // Recreational screen time (optional): ≥ 0 if provided
  if (values.screenTime.trim() !== "") {
    const screenTime = parseFloat(values.screenTime);
    if (isNaN(screenTime) || screenTime < 0) {
      errors.push(
        "Recreational screen time must be 0 or more if provided."
      );
    }
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Convert validated form string values to a typed object suitable for saveCheckIn.
 * Call this ONLY after validateCheckInForm returns valid: true.
 */
export function convertFormValues(values: {
  mood: string;
  sleepHours: string;
  sleepQuality: string;
  energy: string;
  exerciseLevel: string;
  stress: string;
  productivity: string;
  socialConnection: string;
  financialWorry: string;
  screenTime: string;
  reflection: string;
}) {
  return {
    mood: parseInt(values.mood, 10),
    sleepHours: parseFloat(values.sleepHours),
    sleepQuality: parseInt(values.sleepQuality, 10),
    energy: parseInt(values.energy, 10),
    exerciseLevel: values.exerciseLevel.trim().toLowerCase() as ExerciseLevel,
    stress: parseInt(values.stress, 10),
    productivitySatisfaction: parseInt(values.productivity, 10),
    socialConnection: parseInt(values.socialConnection, 10),
    financialWorry:
      values.financialWorry.trim() !== ""
        ? parseInt(values.financialWorry, 10)
        : undefined,
    recreationalScreenHours:
      values.screenTime.trim() !== ""
        ? parseFloat(values.screenTime)
        : undefined,
    reflection: values.reflection.trim() || undefined,
  };
}
