/**
 * 通知ユーティリティ。
 * 本番ビルド: expo-notifications が動作する。
 * Expo Go: import 時にエラーが出るが、try-catch で no-op にフォールバック。
 */

export const CHANNEL_ID = 'science-dots-daily';

export interface DailyTrigger {
  type: 'daily';
  hour: number;
  minute: number;
}

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function isValidTimeString(time: string): boolean {
  return TIME_PATTERN.test(time);
}

export function parseTimeString(time: string): { hour: number; minute: number } {
  const [hourStr, minuteStr] = time.split(':');
  return { hour: parseInt(hourStr, 10), minute: parseInt(minuteStr, 10) };
}

export function buildDailyTrigger(timeString: string): DailyTrigger {
  const { hour, minute } = parseTimeString(timeString);
  return { type: 'daily', hour, minute };
}

// 動的 require で Expo Go のトップレベル ERROR を回避
let N: any = null;
try { N = require('expo-notifications'); } catch (_) {}

export async function scheduleDailyReminder(timeString: string): Promise<string | null> {
  if (!N || !isValidTimeString(timeString)) return null;
  try {
    await N.cancelAllScheduledNotificationsAsync();
    const { hour, minute } = parseTimeString(timeString);
    return await N.scheduleNotificationAsync({
      content: { title: 'Science Dots', body: '今日のドッツカードを見せる時間です！', sound: true },
      trigger: { type: N.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId: CHANNEL_ID },
    });
  } catch (_) { return null; }
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (!N) return false;
  try { return (await N.requestPermissionsAsync()).status === 'granted'; } catch (_) { return false; }
}

export async function cancelDailyReminder(): Promise<void> {
  if (!N) return;
  try { await N.cancelAllScheduledNotificationsAsync(); } catch (_) {}
}

export async function scheduleTestNotification(): Promise<void> {
  if (!N) return;
  try {
    await N.scheduleNotificationAsync({
      content: { title: 'Science Dots テスト通知', body: '通知は正常に動作しています！', sound: true },
      trigger: { type: N.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 10, repeats: false, channelId: CHANNEL_ID },
    });
  } catch (_) {}
}
