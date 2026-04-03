/**
 * SQLite用のクエリ定義。
 * 全てパラメータ化クエリ（プレースホルダー ?）を使用し、SQL injection を防止。
 */

export const SCHEMA = `
  CREATE TABLE IF NOT EXISTS user_settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_id TEXT NOT NULL DEFAULT '0-6M',
    flash_speed REAL NOT NULL DEFAULT 1.0,
    sound_enabled INTEGER NOT NULL DEFAULT 1,
    notification_time TEXT DEFAULT NULL
  );

  CREATE TABLE IF NOT EXISTS lesson_progress (
    day_number INTEGER PRIMARY KEY,
    completed_at TEXT,
    session_count INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS daily_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    lesson_day INTEGER NOT NULL,
    started_at TEXT NOT NULL,
    completed_at TEXT
  );

  CREATE TABLE IF NOT EXISTS milestones (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL,
    achieved_at TEXT NOT NULL,
    day_number INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS flashcard_progress (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    deck_id TEXT NOT NULL,
    card_index INTEGER NOT NULL,
    shown_count INTEGER NOT NULL DEFAULT 0,
    last_shown_at TEXT,
    UNIQUE(deck_id, card_index)
  );

  CREATE TABLE IF NOT EXISTS flashcard_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    deck_id TEXT NOT NULL,
    date TEXT NOT NULL,
    cards_shown INTEGER NOT NULL DEFAULT 0,
    started_at TEXT NOT NULL,
    completed_at TEXT
  );

  CREATE TABLE IF NOT EXISTS day_photos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    day_number INTEGER NOT NULL,
    photo_uri TEXT NOT NULL,
    taken_at TEXT NOT NULL,
    UNIQUE(day_number)
  );

  CREATE TABLE IF NOT EXISTS custom_decks (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS custom_cards (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    deck_id TEXT NOT NULL,
    photo_uri TEXT,
    name TEXT NOT NULL,
    reading TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (deck_id) REFERENCES custom_decks(id)
  );

  CREATE TABLE IF NOT EXISTS child_profiles (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL DEFAULT 'あかちゃん',
    birth_date TEXT,
    course_id TEXT NOT NULL DEFAULT '0-6M',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`;

export const RESET_LEARNING_QUERIES = [
  `DELETE FROM lesson_progress`,
  `DELETE FROM daily_sessions`,
  `DELETE FROM milestones`,
  `DELETE FROM flashcard_progress`,
  `DELETE FROM flashcard_sessions`,
  `DELETE FROM day_photos`,
];

export const RESET_CUSTOM_DECKS_QUERIES = [
  `DELETE FROM custom_cards`,
  `DELETE FROM custom_decks`,
];

// 全て { sql, params } を返す形式に統一

export interface Query {
  sql: string;
  params: any[];
}

export function buildInsertSession(date: string, lessonDay: number, startedAt: string, completedAt: string): Query {
  return { sql: 'INSERT INTO daily_sessions (date, lesson_day, started_at, completed_at) VALUES (?, ?, ?, ?)', params: [date, lessonDay, startedAt, completedAt] };
}

export function buildMarkComplete(dayNumber: number, completedAt: string): Query {
  return { sql: 'UPDATE lesson_progress SET completed_at = COALESCE(completed_at, ?), session_count = session_count + 1 WHERE day_number = ?', params: [completedAt, dayNumber] };
}

export function buildGetProgress(): string {
  return 'SELECT day_number, completed_at, session_count FROM lesson_progress ORDER BY day_number ASC';
}

export function buildUpsertProgress(dayNumber: number): Query {
  return { sql: 'INSERT OR IGNORE INTO lesson_progress (day_number, session_count) VALUES (?, 0)', params: [dayNumber] };
}

export function buildGetSettings(): string {
  return 'SELECT * FROM user_settings LIMIT 1';
}

export function buildUpdateSettings(courseId: string, flashSpeed: number, soundEnabled: boolean, notificationTime: string | null, babyBirthDate: string | null, onboardingCompleted: boolean = false): Query {
  return {
    sql: 'UPDATE user_settings SET course_id = ?, flash_speed = ?, sound_enabled = ?, notification_time = ?, baby_birth_date = ?, onboarding_completed = ?',
    params: [courseId, flashSpeed, soundEnabled ? 1 : 0, notificationTime, babyBirthDate, onboardingCompleted ? 1 : 0],
  };
}

export function buildGetCompletedDates(): string {
  return 'SELECT DISTINCT s.date FROM daily_sessions s INNER JOIN lesson_progress p ON p.day_number = s.lesson_day WHERE p.completed_at IS NOT NULL ORDER BY s.date DESC';
}

export function buildGetTodaySessionCount(date: string, dayNumber: number): Query {
  return { sql: 'SELECT COUNT(*) as count FROM daily_sessions WHERE date = ? AND lesson_day = ?', params: [date, dayNumber] };
}

export function buildInsertPhoto(dayNumber: number, photoUri: string, takenAt: string): Query {
  return { sql: 'INSERT OR REPLACE INTO day_photos (day_number, photo_uri, taken_at) VALUES (?, ?, ?)', params: [dayNumber, photoUri, takenAt] };
}

export function buildGetAllPhotos(): string {
  return 'SELECT day_number, photo_uri, taken_at FROM day_photos ORDER BY day_number DESC';
}

export function buildGetPhotoCount(): string {
  return 'SELECT COUNT(*) as count FROM day_photos';
}

export function buildGetLastSessionTime(date: string): Query {
  return { sql: 'SELECT completed_at FROM daily_sessions WHERE date = ? ORDER BY id DESC LIMIT 1', params: [date] };
}

// --- Pro版: フラッシュカード関連 ---

export function buildUpsertFlashcardProgress(deckId: string, cardIndex: number): Query {
  const now = new Date().toISOString();
  return {
    sql: `INSERT INTO flashcard_progress (deck_id, card_index, shown_count, last_shown_at) VALUES (?, ?, 1, ?) ON CONFLICT(deck_id, card_index) DO UPDATE SET shown_count = shown_count + 1, last_shown_at = ?`,
    params: [deckId, cardIndex, now, now],
  };
}

export function buildInsertFlashcardSession(deckId: string, date: string, cardsShown: number, startedAt: string, completedAt: string): Query {
  return { sql: 'INSERT INTO flashcard_sessions (deck_id, date, cards_shown, started_at, completed_at) VALUES (?, ?, ?, ?, ?)', params: [deckId, date, cardsShown, startedAt, completedAt] };
}

export function buildGetFlashcardProgress(deckId: string): Query {
  return { sql: 'SELECT card_index, shown_count, last_shown_at FROM flashcard_progress WHERE deck_id = ? ORDER BY card_index ASC', params: [deckId] };
}

export function buildGetFlashcardSessionCount(deckId: string): Query {
  return { sql: 'SELECT COUNT(*) as count FROM flashcard_sessions WHERE deck_id = ?', params: [deckId] };
}

export function buildGetTotalFlashcardSessions(): string {
  return 'SELECT COUNT(*) as count FROM flashcard_sessions';
}

// --- Pro版: 統計関連 ---

export function buildGetWeeklySessionCounts(todayJST: string): Query {
  return { sql: "SELECT date, COUNT(*) as count FROM daily_sessions WHERE date >= date(?, '-6 days') GROUP BY date ORDER BY date ASC", params: [todayJST] };
}

export function buildGetTotalSessionCount(): string {
  return 'SELECT COUNT(*) as count FROM daily_sessions';
}

export function buildGetTotalLearningDays(): string {
  return 'SELECT COUNT(DISTINCT date) as count FROM daily_sessions';
}
