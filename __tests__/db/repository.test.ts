// SQLiteはデバイス依存のため、repositoryのロジック層をテスト
import {
  buildInsertSession,
  buildMarkComplete,
  buildGetProgress,
  buildGetTodaySessionCount,
  buildGetCompletedDates,
  buildUpsertProgress,
  buildUpdateSettings,
  buildInsertPhoto,
  buildGetLastSessionTime,
} from '../../src/db/repository';

describe('buildInsertSession', () => {
  it('パラメータ化クエリを返す', () => {
    const q = buildInsertSession('2026-03-22', 5, '2026-03-22T09:00:00Z', '2026-03-22T09:01:00Z');
    expect(q.sql).toContain('INSERT INTO daily_sessions');
    expect(q.sql).toContain('?');
    expect(q.params).toHaveLength(4);
    expect(q.params[0]).toBe('2026-03-22');
    expect(q.params[1]).toBe(5);
  });
});

describe('buildMarkComplete', () => {
  it('パラメータ化クエリを返す', () => {
    const q = buildMarkComplete(5, '2026-03-22T09:01:00Z');
    expect(q.sql).toContain('UPDATE lesson_progress');
    expect(q.sql).toContain('?');
    expect(q.params).toContain(5);
  });
});

describe('buildGetProgress', () => {
  it('SELECT文を返す', () => {
    const sql = buildGetProgress();
    expect(sql).toContain('SELECT');
    expect(sql).toContain('lesson_progress');
  });
});

describe('buildGetTodaySessionCount', () => {
  it('パラメータ化クエリを返す', () => {
    const q = buildGetTodaySessionCount('2026-03-22', 5);
    expect(q.sql).toContain('COUNT(*)');
    expect(q.params).toEqual(['2026-03-22', 5]);
  });
});

describe('buildGetCompletedDates', () => {
  it('JOINクエリを返す', () => {
    const sql = buildGetCompletedDates();
    expect(sql).toContain('daily_sessions');
    expect(sql).toContain('lesson_progress');
    expect(sql).toContain('completed_at IS NOT NULL');
  });
});

describe('buildUpdateSettings', () => {
  it('パラメータ化クエリを返す', () => {
    const q = buildUpdateSettings('0-6M', 1.0, true, '09:00', '2025-01', true);
    expect(q.sql).toContain('UPDATE user_settings');
    expect(q.params).toHaveLength(6);
    expect(q.params[0]).toBe('0-6M');
    expect(q.params[2]).toBe(1); // soundEnabled = true -> 1
    expect(q.params[5]).toBe(1); // onboardingCompleted = true -> 1
  });

  it('null値を正しく扱う', () => {
    const q = buildUpdateSettings('6-18M', 1.0, false, null, null, false);
    expect(q.params[3]).toBeNull(); // notificationTime
    expect(q.params[4]).toBeNull(); // babyBirthDate
  });
});

describe('buildInsertPhoto', () => {
  it('パラメータ化クエリを返す', () => {
    const q = buildInsertPhoto(1, '/path/to/photo.jpg', '2026-03-22T10:00:00Z');
    expect(q.sql).toContain('INSERT OR REPLACE INTO day_photos');
    expect(q.params).toEqual([1, '/path/to/photo.jpg', '2026-03-22T10:00:00Z']);
  });
});

describe('buildGetLastSessionTime', () => {
  it('パラメータ化クエリを返す', () => {
    const q = buildGetLastSessionTime('2026-03-22');
    expect(q.sql).toContain('daily_sessions');
    expect(q.params).toEqual(['2026-03-22']);
  });
});
