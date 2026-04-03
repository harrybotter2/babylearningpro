import {
  buildDailyTrigger,
  isValidTimeString,
  parseTimeString,
  scheduleDailyReminder,
  cancelDailyReminder,
  requestNotificationPermission,
  scheduleTestNotification,
} from '../../src/utils/notifications';

describe('isValidTimeString', () => {
  it('正しいHH:MM形式はtrue', () => {
    expect(isValidTimeString('09:00')).toBe(true);
    expect(isValidTimeString('21:30')).toBe(true);
    expect(isValidTimeString('00:00')).toBe(true);
    expect(isValidTimeString('23:59')).toBe(true);
  });

  it('不正な形式はfalse', () => {
    expect(isValidTimeString('25:00')).toBe(false);
    expect(isValidTimeString('09:60')).toBe(false);
    expect(isValidTimeString('abc')).toBe(false);
    expect(isValidTimeString('')).toBe(false);
    expect(isValidTimeString('9:00')).toBe(false);
  });
});

describe('parseTimeString', () => {
  it('"09:30" → { hour: 9, minute: 30 }', () => {
    expect(parseTimeString('09:30')).toEqual({ hour: 9, minute: 30 });
  });

  it('"21:00" → { hour: 21, minute: 0 }', () => {
    expect(parseTimeString('21:00')).toEqual({ hour: 21, minute: 0 });
  });
});

describe('buildDailyTrigger', () => {
  it('type:daily, hour, minute を含むオブジェクトを返す', () => {
    const trigger = buildDailyTrigger('08:00');
    expect(trigger.type).toBe('daily');
    expect(trigger.hour).toBe(8);
    expect(trigger.minute).toBe(0);
  });
});

describe('notification functions', () => {
  it('scheduleDailyReminder はエラーなく完了する', async () => {
    const result = await scheduleDailyReminder('09:00');
    // Mock環境ではnullまたはIDが返る
    expect(result === null || typeof result === 'string').toBe(true);
  });

  it('不正な時刻は null を返す', async () => {
    expect(await scheduleDailyReminder('invalid')).toBeNull();
  });

  it('requestNotificationPermission はエラーなく完了する', async () => {
    const result = await requestNotificationPermission();
    expect(typeof result).toBe('boolean');
  });

  it('cancelDailyReminder はエラーなく完了する', async () => {
    await expect(cancelDailyReminder()).resolves.toBeUndefined();
  });

  it('scheduleTestNotification はエラーなく完了する', async () => {
    await expect(scheduleTestNotification()).resolves.toBeUndefined();
  });
});
