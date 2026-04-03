import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface NextSessionTimerProps {
  todaySessionCount: number;
  todayDone: boolean;
  lastSessionTime?: string; // ISO string of last session completion
}

const RECOMMENDED_INTERVAL_MS = 30 * 60 * 1000; // 30分

/**
 * 次回セッション推奨タイマー。
 * 前回セッション完了から30分以上の間隔を推奨する表示。
 * - まだ間隔が足りない → 「あと○分待ちましょう」
 * - 間隔OK → 「次のセッションを始められます」
 * - 今日完了 → 非表示
 */
export function NextSessionTimer({ todaySessionCount, todayDone, lastSessionTime }: NextSessionTimerProps) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (todayDone || todaySessionCount === 0 || !lastSessionTime) return;
    const interval = setInterval(() => setNow(Date.now()), 30000); // 30秒ごと更新
    return () => clearInterval(interval);
  }, [todayDone, todaySessionCount, lastSessionTime]);

  if (todayDone || todaySessionCount === 0) return null;

  if (!lastSessionTime) {
    return (
      <View style={styles.container}>
        <Text style={styles.icon}>⏱</Text>
        <Text style={styles.readyText}>次のセッションを始められます</Text>
      </View>
    );
  }

  const elapsed = now - new Date(lastSessionTime).getTime();
  const remaining = RECOMMENDED_INTERVAL_MS - elapsed;

  if (remaining <= 0) {
    return (
      <View style={[styles.container, styles.containerReady]}>
        <Text style={styles.icon}>✅</Text>
        <Text style={styles.readyText}>30分経ちました。次のセッションを始められます</Text>
      </View>
    );
  }

  const remainingMin = Math.ceil(remaining / 60000);

  return (
    <View style={styles.container}>
      <Text style={styles.icon}>⏱</Text>
      <View style={styles.textArea}>
        <Text style={styles.waitText}>次のセッションまであと約 {remainingMin} 分</Text>
        <Text style={styles.hintText}>セッション間は30分以上空けると効果的です</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 12,
    gap: 10,
  },
  containerReady: { backgroundColor: '#E8F5E9' },
  icon: { fontSize: 18 },
  textArea: { flex: 1 },
  readyText: { fontSize: 13, fontWeight: '600', color: '#2E7D32' },
  waitText: { fontSize: 13, fontWeight: '600', color: '#F57C00' },
  hintText: { fontSize: 11, color: '#AAA', marginTop: 2 },
});
