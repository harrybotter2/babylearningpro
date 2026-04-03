import * as SQLite from 'expo-sqlite';
import {
  SCHEMA,
  buildGetProgress,
  buildUpsertProgress,
  buildMarkComplete,
  buildInsertSession,
  buildGetSettings,
  buildUpdateSettings,
  buildGetCompletedDates,
  buildGetTodaySessionCount,
  buildGetLastSessionTime,
  RESET_LEARNING_QUERIES,
  RESET_CUSTOM_DECKS_QUERIES,
  buildInsertPhoto,
  buildGetAllPhotos,
  buildGetPhotoCount,
  buildUpsertFlashcardProgress,
  buildInsertFlashcardSession,
  buildGetFlashcardProgress,
  buildGetFlashcardSessionCount,
  buildGetTotalFlashcardSessions,
  buildGetWeeklySessionCounts,
  buildGetTotalSessionCount,
  buildGetTotalLearningDays,
} from './repository';

export interface ProgressRow {
  day_number: number;
  completed_at: string | null;
  session_count: number;
}

export interface SettingsRow {
  course_id: string;
  flash_speed: number;
  sound_enabled: number;
  notification_time: string | null;
  baby_birth_date: string | null;
  onboarding_completed: number;
}

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = (async () => {
      try {
        const database = await SQLite.openDatabaseAsync('science_dots.db');
        await database.execAsync(SCHEMA);
        await database.runAsync('INSERT OR IGNORE INTO user_settings (id) VALUES (1)');
        try { await database.execAsync('ALTER TABLE user_settings ADD COLUMN baby_birth_date TEXT DEFAULT NULL'); } catch (_) {}
        try { await database.execAsync('ALTER TABLE user_settings ADD COLUMN onboarding_completed INTEGER NOT NULL DEFAULT 0'); } catch (_) {}
        return database;
      } catch (e) {
        dbPromise = null; // 失敗時はリトライ可能にする
        throw e;
      }
    })();
  }
  return dbPromise;
}

export async function getProgress(): Promise<ProgressRow[]> {
  const database = await getDb();
  return database.getAllAsync<ProgressRow>(buildGetProgress());
}

export async function upsertProgress(dayNumber: number): Promise<void> {
  const database = await getDb();
  const q = buildUpsertProgress(dayNumber);
  await database.runAsync(q.sql, q.params);
}

export async function markComplete(dayNumber: number): Promise<void> {
  const database = await getDb();
  const completedAt = new Date().toISOString();
  await upsertProgress(dayNumber);
  const q = buildMarkComplete(dayNumber, completedAt);
  await database.runAsync(q.sql, q.params);
}

export async function insertSession(date: string, lessonDay: number, startedAt: string, completedAt: string): Promise<void> {
  const database = await getDb();
  const q = buildInsertSession(date, lessonDay, startedAt, completedAt);
  await database.runAsync(q.sql, q.params);
}

export async function getSettings(): Promise<SettingsRow | null> {
  const database = await getDb();
  return database.getFirstAsync<SettingsRow>(buildGetSettings());
}

export async function updateSettings(courseId: string, flashSpeed: number, soundEnabled: boolean, notificationTime: string | null, babyBirthDate: string | null, onboardingCompleted: boolean = false): Promise<void> {
  const database = await getDb();
  const q = buildUpdateSettings(courseId, flashSpeed, soundEnabled, notificationTime, babyBirthDate, onboardingCompleted);
  await database.runAsync(q.sql, q.params);
}

export async function getCompletedDates(): Promise<string[]> {
  const database = await getDb();
  const rows = await database.getAllAsync<{ date: string }>(buildGetCompletedDates());
  return rows.map((r) => r.date);
}

export async function getTodaySessionCount(date: string, dayNumber: number): Promise<number> {
  const database = await getDb();
  const q = buildGetTodaySessionCount(date, dayNumber);
  const row = await database.getFirstAsync<{ count: number }>(q.sql, q.params);
  return row?.count ?? 0;
}

// --- Pro版: 写真関連 ---

export interface PhotoRow {
  day_number: number;
  photo_uri: string;
  taken_at: string;
}

export async function insertPhoto(dayNumber: number, photoUri: string): Promise<void> {
  const database = await getDb();
  const q = buildInsertPhoto(dayNumber, photoUri, new Date().toISOString());
  await database.runAsync(q.sql, q.params);
}

export async function getAllPhotos(): Promise<PhotoRow[]> {
  const database = await getDb();
  return database.getAllAsync<PhotoRow>(buildGetAllPhotos());
}

export async function getPhotoCount(): Promise<number> {
  const database = await getDb();
  const row = await database.getFirstAsync<{ count: number }>(buildGetPhotoCount());
  return row?.count ?? 0;
}

export async function getLastSessionTime(date: string): Promise<string | null> {
  const database = await getDb();
  const q = buildGetLastSessionTime(date);
  const row = await database.getFirstAsync<{ completed_at: string | null }>(q.sql, q.params);
  return row?.completed_at ?? null;
}

export async function resetLearningData(): Promise<void> {
  const database = await getDb();
  for (const sql of RESET_LEARNING_QUERIES) { await database.runAsync(sql); }
}

export async function resetCustomDecks(): Promise<void> {
  const database = await getDb();
  for (const sql of RESET_CUSTOM_DECKS_QUERIES) { await database.runAsync(sql); }
}

// --- Pro版: フラッシュカード関連 ---

export interface FlashcardProgressRow {
  card_index: number;
  shown_count: number;
  last_shown_at: string | null;
}

export async function upsertFlashcardProgress(deckId: string, cardIndex: number): Promise<void> {
  const database = await getDb();
  const q = buildUpsertFlashcardProgress(deckId, cardIndex);
  await database.runAsync(q.sql, q.params);
}

export async function insertFlashcardSession(deckId: string, date: string, cardsShown: number, startedAt: string, completedAt: string): Promise<void> {
  const database = await getDb();
  const q = buildInsertFlashcardSession(deckId, date, cardsShown, startedAt, completedAt);
  await database.runAsync(q.sql, q.params);
}

export async function getFlashcardProgress(deckId: string): Promise<FlashcardProgressRow[]> {
  const database = await getDb();
  const q = buildGetFlashcardProgress(deckId);
  return database.getAllAsync<FlashcardProgressRow>(q.sql, q.params);
}

export async function getFlashcardSessionCount(deckId: string): Promise<number> {
  const database = await getDb();
  const q = buildGetFlashcardSessionCount(deckId);
  const row = await database.getFirstAsync<{ count: number }>(q.sql, q.params);
  return row?.count ?? 0;
}

export async function getTotalFlashcardSessions(): Promise<number> {
  const database = await getDb();
  const row = await database.getFirstAsync<{ count: number }>(buildGetTotalFlashcardSessions());
  return row?.count ?? 0;
}

// --- Pro版: 統計関連 ---

export interface WeeklyCountRow {
  date: string;
  count: number;
}

export async function getWeeklySessionCounts(todayJST: string): Promise<WeeklyCountRow[]> {
  const database = await getDb();
  const q = buildGetWeeklySessionCounts(todayJST);
  return database.getAllAsync<WeeklyCountRow>(q.sql, q.params);
}

export async function getTotalSessionCount(): Promise<number> {
  const database = await getDb();
  const row = await database.getFirstAsync<{ count: number }>(buildGetTotalSessionCount());
  return row?.count ?? 0;
}

export async function getTotalLearningDays(): Promise<number> {
  const database = await getDb();
  const row = await database.getFirstAsync<{ count: number }>(buildGetTotalLearningDays());
  return row?.count ?? 0;
}

// --- Pro版: カスタムデッキ ---

export interface CustomDeckRow {
  id: string;
  title: string;
  created_at: string;
}

export interface CustomCardRow {
  id: number;
  deck_id: string;
  photo_uri: string | null;
  name: string;
  reading: string;
  sort_order: number;
}

export async function createCustomDeck(id: string, title: string): Promise<void> {
  const database = await getDb();
  await database.runAsync('INSERT INTO custom_decks (id, title, created_at) VALUES (?, ?, ?)', [id, title, new Date().toISOString()]);
}

export async function getAllCustomDecks(): Promise<CustomDeckRow[]> {
  const database = await getDb();
  return database.getAllAsync<CustomDeckRow>('SELECT * FROM custom_decks ORDER BY created_at DESC');
}

export async function deleteCustomDeck(id: string): Promise<void> {
  const database = await getDb();
  await database.runAsync('DELETE FROM custom_cards WHERE deck_id = ?', [id]);
  await database.runAsync('DELETE FROM custom_decks WHERE id = ?', [id]);
}

export async function addCustomCard(deckId: string, photoUri: string | null, name: string, reading: string, sortOrder: number): Promise<void> {
  const database = await getDb();
  await database.runAsync('INSERT INTO custom_cards (deck_id, photo_uri, name, reading, sort_order) VALUES (?, ?, ?, ?, ?)', [deckId, photoUri, name, reading, sortOrder]);
}

export async function getCustomCards(deckId: string): Promise<CustomCardRow[]> {
  const database = await getDb();
  return database.getAllAsync<CustomCardRow>('SELECT * FROM custom_cards WHERE deck_id = ? ORDER BY sort_order ASC', [deckId]);
}

export async function deleteCustomCard(cardId: number): Promise<void> {
  const database = await getDb();
  await database.runAsync('DELETE FROM custom_cards WHERE id = ?', [cardId]);
}
