import * as SQLite from "expo-sqlite";

import { DailyCheckIn } from "@/types/checkin";

let db: SQLite.SQLiteDatabase | null = null;

async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!db) {
    db = await SQLite.openDatabaseAsync("project-mirror.db");
  }
  return db;
}

/**
 * Initialize the database schema. Call once at app startup.
 */
export async function initializeDatabase(): Promise<void> {
  const database = await getDb();

  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS daily_checkins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL UNIQUE,

      mood INTEGER NOT NULL,

      sleep_hours REAL NOT NULL,
      sleep_quality INTEGER NOT NULL,
      energy INTEGER NOT NULL,

      exercise_level TEXT NOT NULL,

      stress INTEGER NOT NULL,
      productivity_satisfaction INTEGER NOT NULL,
      social_connection INTEGER NOT NULL,

      financial_worry INTEGER,
      recreational_screen_hours REAL,

      reflection TEXT,

      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
}

/**
 * Save (insert or update) a daily check-in for a given date.
 * Uses UPSERT: if a record for that date already exists, it is updated.
 */
export async function saveCheckIn(checkIn: DailyCheckIn): Promise<void> {
  const database = await getDb();
  const now = new Date().toISOString();

  await database.runAsync(
    `INSERT INTO daily_checkins (
        date,
        mood,
        sleep_hours,
        sleep_quality,
        energy,
        exercise_level,
        stress,
        productivity_satisfaction,
        social_connection,
        financial_worry,
        recreational_screen_hours,
        reflection,
        created_at,
        updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(date) DO UPDATE SET
        mood = excluded.mood,
        sleep_hours = excluded.sleep_hours,
        sleep_quality = excluded.sleep_quality,
        energy = excluded.energy,
        exercise_level = excluded.exercise_level,
        stress = excluded.stress,
        productivity_satisfaction = excluded.productivity_satisfaction,
        social_connection = excluded.social_connection,
        financial_worry = excluded.financial_worry,
        recreational_screen_hours = excluded.recreational_screen_hours,
        reflection = excluded.reflection,
        updated_at = excluded.updated_at
    `,
    [
      checkIn.date,
      checkIn.mood,
      checkIn.sleepHours,
      checkIn.sleepQuality,
      checkIn.energy,
      checkIn.exerciseLevel,
      checkIn.stress,
      checkIn.productivitySatisfaction,
      checkIn.socialConnection,
      checkIn.financialWorry ?? null,
      checkIn.recreationalScreenHours ?? null,
      checkIn.reflection ?? null,
      checkIn.createdAt || now,
      now,
    ]
  );
}

/**
 * Load today's check-in. Returns null if no record exists for today.
 */
export async function getTodayCheckIn(): Promise<DailyCheckIn | null> {
  const today = getTodayDateString();
  const database = await getDb();

  const row = await database.getFirstAsync<{
    id: number;
    date: string;
    mood: number;
    sleep_hours: number;
    sleep_quality: number;
    energy: number;
    exercise_level: string;
    stress: number;
    productivity_satisfaction: number;
    social_connection: number;
    financial_worry: number | null;
    recreational_screen_hours: number | null;
    reflection: string | null;
    created_at: string;
    updated_at: string;
  }>("SELECT * FROM daily_checkins WHERE date = ?", [today]);

  if (!row) return null;

  return mapRowToCheckIn(row);
}

/**
 * Get the last N check-ins ordered by date descending.
 */
export async function getRecentCheckIns(
  limit: number = 7
): Promise<DailyCheckIn[]> {
  const database = await getDb();

  const rows = await database.getAllAsync<{
    id: number;
    date: string;
    mood: number;
    sleep_hours: number;
    sleep_quality: number;
    energy: number;
    exercise_level: string;
    stress: number;
    productivity_satisfaction: number;
    social_connection: number;
    financial_worry: number | null;
    recreational_screen_hours: number | null;
    reflection: string | null;
    created_at: string;
    updated_at: string;
  }>(
    "SELECT * FROM daily_checkins ORDER BY date DESC LIMIT ?",
    [limit]
  );

  return rows.map(mapRowToCheckIn);
}

/**
 * Get the total number of check-in records.
 */
export async function getCheckInCount(): Promise<number> {
  const database = await getDb();
  const result = await database.getFirstAsync<{ count: number }>(
    "SELECT COUNT(*) as count FROM daily_checkins"
  );
  return result?.count ?? 0;
}

// --- Helpers ---

function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function mapRowToCheckIn(row: {
  id: number;
  date: string;
  mood: number;
  sleep_hours: number;
  sleep_quality: number;
  energy: number;
  exercise_level: string;
  stress: number;
  productivity_satisfaction: number;
  social_connection: number;
  financial_worry: number | null;
  recreational_screen_hours: number | null;
  reflection: string | null;
  created_at: string;
  updated_at: string;
}): DailyCheckIn {
  return {
    id: row.id,
    date: row.date,
    mood: row.mood,
    sleepHours: row.sleep_hours,
    sleepQuality: row.sleep_quality,
    energy: row.energy,
    exerciseLevel: row.exercise_level as DailyCheckIn["exerciseLevel"],
    stress: row.stress,
    productivitySatisfaction: row.productivity_satisfaction,
    socialConnection: row.social_connection,
    financialWorry: row.financial_worry ?? undefined,
    recreationalScreenHours: row.recreational_screen_hours ?? undefined,
    reflection: row.reflection ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
