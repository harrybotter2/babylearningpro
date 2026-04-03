import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Switch } from 'react-native';

interface ScreenTimeControlProps {
  enabled: boolean;
  dailyLimitMinutes: number;
  todayUsageMinutes: number;
  onToggle: (enabled: boolean) => void;
}

/**
 * スクリーンタイム制御（Pro版限定）。
 *
 * BabyBus の事例: スクリーンタイム制御が親に大好評。
 * 「アプリが子どもの使いすぎを防いでくれる」という安心感。
 *
 * 機能:
 * - 1日の使用上限を設定（デフォルト15分）
 * - セッション間に休憩タイマー
 * - 設定画面から ON/OFF
 * - 上限到達時は優しいメッセージで停止
 */
export function ScreenTimeControl({ enabled, dailyLimitMinutes, todayUsageMinutes, onToggle }: ScreenTimeControlProps) {
  const remaining = Math.max(0, dailyLimitMinutes - todayUsageMinutes);
  const pct = dailyLimitMinutes > 0 ? Math.min(100, (todayUsageMinutes / dailyLimitMinutes) * 100) : 0;

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <View style={styles.textArea}>
          <Text style={styles.title}>🕐 スクリーンタイム</Text>
          {enabled ? (
            <Text style={styles.status}>
              今日の残り: {remaining}分 / {dailyLimitMinutes}分
            </Text>
          ) : (
            <Text style={styles.statusOff}>制限なし</Text>
          )}
        </View>
        <Switch value={enabled} onValueChange={onToggle} trackColor={{ true: '#C88B2E' }} />
      </View>
      {enabled && (
        <View style={styles.barContainer}>
          <View style={styles.bar}>
            <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: pct >= 80 ? '#FF5722' : '#C88B2E' }]} />
          </View>
        </View>
      )}
    </View>
  );
}

/**
 * スクリーンタイム上限到達時の表示
 */
export function ScreenTimeLimitReached() {
  return (
    <View style={styles.limitContainer}>
      <Text style={styles.limitEmoji}>🌙</Text>
      <Text style={styles.limitTitle}>今日のがくしゅうはおしまい</Text>
      <Text style={styles.limitMessage}>
        たくさんがんばりました。{'\n'}
        おそとであそんだり、えほんをよんだりしましょう。{'\n'}
        また明日、いっしょにれんしゅうしようね。
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: '#FFF', borderRadius: 12, padding: 14, gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center' },
  textArea: { flex: 1 },
  title: { fontSize: 14, fontWeight: '700', color: '#1A1A1A' },
  status: { fontSize: 12, color: '#C88B2E', fontWeight: '600', marginTop: 2 },
  statusOff: { fontSize: 12, color: '#AAA', marginTop: 2 },
  barContainer: { paddingTop: 4 },
  bar: { height: 6, backgroundColor: '#F0F0F0', borderRadius: 3 },
  barFill: { height: 6, borderRadius: 3 },
  // Limit reached
  limitContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFF8E1', paddingHorizontal: 32 },
  limitEmoji: { fontSize: 64, marginBottom: 16 },
  limitTitle: { fontSize: 22, fontWeight: '700', color: '#C88B2E', textAlign: 'center', marginBottom: 12 },
  limitMessage: { fontSize: 15, color: '#666', textAlign: 'center', lineHeight: 26 },
});
