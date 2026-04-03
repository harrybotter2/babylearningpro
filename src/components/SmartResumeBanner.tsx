import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SESSION_INTERVAL_MS } from '../hooks/useHomeScreen';

interface SmartResumeBannerProps {
  currentDay: number;
  todaySessionCount: number;
  todayDone: boolean;
  isComplete: boolean;
  lastSessionTime: string | null;
  onStartLesson: () => void;
}

/**
 * スマートリジュームバナー。
 * - 未開始: 「今日のレッスンを始めましょう」→ タップで開始
 * - 30分待ち: 「あと○分お待ちください」→ ボタン無効
 * - 待ち完了: 「次のセッションへ」→ タップで開始
 * - 完了: 「今日のレッスンは完了しました」
 * - 全完走: 「おめでとうございます！」
 */
export function SmartResumeBanner({
  currentDay,
  todaySessionCount,
  todayDone,
  isComplete,
  lastSessionTime,
  onStartLesson,
}: SmartResumeBannerProps) {
  const [now, setNow] = useState(Date.now());

  // 30秒ごとにカウントダウンを更新
  useEffect(() => {
    if (todayDone || todaySessionCount === 0 || !lastSessionTime) return;
    const interval = setInterval(() => setNow(Date.now()), 10000);
    return () => clearInterval(interval);
  }, [todayDone, todaySessionCount, lastSessionTime]);

  if (isComplete) {
    return (
      <View style={[styles.banner, styles.bannerComplete]}>
        <Text style={styles.completeEmoji}>👑</Text>
        <View style={styles.textArea}>
          <Text style={styles.completeTitle}>全課程を完走しました</Text>
          <Text style={styles.completeHint}>フラッシュカードや統計をご活用ください</Text>
        </View>
      </View>
    );
  }

  if (todayDone) {
    return (
      <View style={[styles.banner, styles.bannerDone]}>
        <Text style={styles.doneEmoji}>✅</Text>
        <View style={styles.textArea}>
          <Text style={styles.doneTitle}>Day {currentDay} 完了！</Text>
          <Text style={styles.doneHint}>明日もいっしょに続けましょう</Text>
        </View>
      </View>
    );
  }

  // 30分クールダウン判定
  const isCoolingDown = todaySessionCount > 0 && lastSessionTime != null;
  let remainingMin = 0;
  let canStart = true;

  if (isCoolingDown) {
    const elapsed = now - new Date(lastSessionTime).getTime();
    const remaining = SESSION_INTERVAL_MS - elapsed;
    if (remaining > 0) {
      canStart = false;
      remainingMin = Math.ceil(remaining / 60000);
    }
  }

  // 30分待ち中 → カウントダウン + 「待たずに始める」ボタン
  if (!canStart) {
    return (
      <View style={styles.waitingWrapper}>
        <View style={[styles.banner, styles.bannerWaiting]}>
          <Text style={styles.waitingEmoji}>⏱</Text>
          <View style={styles.textArea}>
            <Text style={styles.waitingTitle}>あと約 {remainingMin} 分お待ちください</Text>
            <Text style={styles.waitingHint}>セッション間は30分以上空けると効果的です</Text>
            <View style={styles.sessionIndicator}>
              {Array.from({ length: 3 }, (_, i) => (
                <View key={i} style={[styles.sessionDot, i < todaySessionCount ? styles.sessionDotDone : styles.sessionDotPending]} />
              ))}
              <Text style={styles.sessionText}>{todaySessionCount} / 3</Text>
            </View>
          </View>
        </View>
        <TouchableOpacity style={styles.skipWaitButton} onPress={onStartLesson} activeOpacity={0.8}>
          <Text style={styles.skipWaitText}>待たずに始める</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // セッション途中で30分経過 → 開始可能
  if (todaySessionCount > 0) {
    const remaining = 3 - todaySessionCount;
    return (
      <TouchableOpacity style={[styles.banner, styles.bannerInProgress]} onPress={onStartLesson} activeOpacity={0.85}>
        <View style={styles.sessionIndicator}>
          {Array.from({ length: 3 }, (_, i) => (
            <View key={i} style={[styles.sessionDot, i < todaySessionCount ? styles.sessionDotDoneWhite : styles.sessionDotPendingWhite]} />
          ))}
        </View>
        <View style={styles.textArea}>
          <Text style={styles.inProgressTitle}>あと {remaining} 回で今日の目標達成</Text>
          <Text style={styles.inProgressHint}>タップして {todaySessionCount + 1} 回目のセッションへ</Text>
        </View>
        <Text style={styles.ctaArrow}>▶</Text>
      </TouchableOpacity>
    );
  }

  // 未開始
  return (
    <TouchableOpacity style={[styles.banner, styles.bannerReady]} onPress={onStartLesson} activeOpacity={0.85}>
      <Text style={styles.readyEmoji}>🔴</Text>
      <View style={styles.textArea}>
        <Text style={styles.readyTitle}>Day {currentDay} のレッスンを始めましょう</Text>
        <Text style={styles.readyHint}>約40秒で完了します</Text>
      </View>
      <Text style={styles.ctaArrow}>▶</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row', alignItems: 'center', borderRadius: 16, padding: 16, gap: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3,
  },
  textArea: { flex: 1 },
  ctaArrow: { fontSize: 20, color: '#FFF', fontWeight: '700' },
  // Ready
  bannerReady: { backgroundColor: '#C88B2E' },
  readyEmoji: { fontSize: 28 },
  readyTitle: { fontSize: 16, fontWeight: '700', color: '#FFF' },
  readyHint: { fontSize: 12, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  // Waiting (30分クールダウン中)
  bannerWaiting: { backgroundColor: '#FFF3E0', borderWidth: 1, borderColor: '#FFE0B2' },
  waitingEmoji: { fontSize: 28 },
  waitingTitle: { fontSize: 16, fontWeight: '700', color: '#E65100' },
  waitingHint: { fontSize: 12, color: '#F57C00', marginTop: 2 },
  // In progress
  bannerInProgress: { backgroundColor: '#FF9800' },
  inProgressTitle: { fontSize: 16, fontWeight: '700', color: '#FFF' },
  inProgressHint: { fontSize: 12, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  // Session indicator
  sessionIndicator: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  sessionDot: { width: 10, height: 10, borderRadius: 5 },
  sessionDotDone: { backgroundColor: '#E65100' },
  sessionDotPending: { backgroundColor: '#FFCC80' },
  sessionDotDoneWhite: { backgroundColor: '#FFF' },
  sessionDotPendingWhite: { backgroundColor: 'rgba(255,255,255,0.35)' },
  sessionText: { fontSize: 12, fontWeight: '700', color: '#E65100', marginLeft: 4 },
  // Skip wait
  waitingWrapper: { gap: 8 },
  skipWaitButton: { alignItems: 'center', paddingVertical: 10 },
  skipWaitText: { fontSize: 13, color: '#AAA', textDecorationLine: 'underline' },
  // Done
  bannerDone: { backgroundColor: '#E8F5E9' },
  doneEmoji: { fontSize: 24 },
  doneTitle: { fontSize: 16, fontWeight: '700', color: '#2E7D32' },
  doneHint: { fontSize: 12, color: '#66BB6A', marginTop: 2 },
  // Complete
  bannerComplete: { backgroundColor: '#FFF8E1' },
  completeEmoji: { fontSize: 28 },
  completeTitle: { fontSize: 16, fontWeight: '700', color: '#C88B2E' },
  completeHint: { fontSize: 12, color: '#A1887F', marginTop: 2 },
});
