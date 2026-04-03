import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Share } from 'react-native';
import { getRank, rankProgress, getNextRank, type RankInfo } from '../engine/xpSystem';

interface WeeklyReportProps {
  weekSessions: number;
  weekDays: number;
  totalXP: number;
  streak: number;
  currentDay: number;
  babyAgeLabel: string | null;
}

/**
 * 週間レポートカード（Pro版限定）。
 *
 * 目的:
 * 1. 親に「今週の成果」を見せて達成感を提供
 * 2. シェアボタンで口コミ誘導（ママ友への自然な宣伝）
 * 3. XPランクで長期的なモチベーション維持
 */
export function WeeklyReport({ weekSessions, weekDays, totalXP, streak, currentDay, babyAgeLabel }: WeeklyReportProps) {
  const rank = getRank(totalXP);
  const next = getNextRank(totalXP);
  const progress = rankProgress(totalXP);

  const handleShare = async () => {
    try {
      await Share.share({
        message: `📊 Science Dots 週間レポート\n\n` +
          `${rank.emoji} ランク: ${rank.label}\n` +
          `🔥 ${streak}日連続学習中\n` +
          `📅 今週 ${weekDays}日学習 (${weekSessions}セッション)\n` +
          `⭐ 累計 ${totalXP} XP\n` +
          `📈 Day ${currentDay} まで到達\n\n` +
          `認知科学に基づいた0〜3歳向けドッツカード学習\n` +
          `#ScienceDots #知育 #週間レポート`,
      });
    } catch (_) {}
  };

  return (
    <View style={styles.container}>
      <Text style={styles.sectionLabel}>今週のまとめ</Text>

      {/* ランク表示 */}
      <View style={[styles.rankCard, { borderColor: rank.color }]}>
        <Text style={styles.rankEmoji}>{rank.emoji}</Text>
        <View style={styles.rankTextArea}>
          <Text style={[styles.rankLabel, { color: rank.color }]}>{rank.label}</Text>
          <Text style={styles.xpText}>{totalXP} XP</Text>
        </View>
      </View>

      {/* 次のランクへの進捗 */}
      {next && (
        <View style={styles.nextRankRow}>
          <Text style={styles.nextRankText}>次のランク: {next.emoji} {next.label}</Text>
          <View style={styles.nextRankBar}>
            <View style={[styles.nextRankFill, { width: `${progress}%`, backgroundColor: rank.color }]} />
          </View>
          <Text style={styles.nextRankPct}>{progress}%</Text>
        </View>
      )}

      {/* 週間メトリクス */}
      <View style={styles.metricsRow}>
        <View style={styles.metric}>
          <Text style={styles.metricValue}>{weekDays}</Text>
          <Text style={styles.metricLabel}>学習日</Text>
        </View>
        <View style={styles.metric}>
          <Text style={styles.metricValue}>{weekSessions}</Text>
          <Text style={styles.metricLabel}>セッション</Text>
        </View>
        <View style={styles.metric}>
          <Text style={styles.metricValue}>{streak}</Text>
          <Text style={styles.metricLabel}>連続日</Text>
        </View>
      </View>

      {/* シェアボタン */}
      <TouchableOpacity style={styles.shareButton} onPress={handleShare} activeOpacity={0.85}>
        <Text style={styles.shareButtonText}>📤 今週の成果をシェア</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFF', borderRadius: 14, padding: 16, gap: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 1,
  },
  sectionLabel: { fontSize: 12, fontWeight: '600', color: '#AAA', textTransform: 'uppercase' },
  // Rank
  rankCard: { flexDirection: 'row', alignItems: 'center', borderWidth: 2, borderRadius: 14, padding: 12, gap: 12 },
  rankEmoji: { fontSize: 32 },
  rankTextArea: { flex: 1 },
  rankLabel: { fontSize: 18, fontWeight: '800' },
  xpText: { fontSize: 13, color: '#888', marginTop: 2 },
  // Next rank
  nextRankRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  nextRankText: { fontSize: 11, color: '#AAA', width: 120 },
  nextRankBar: { flex: 1, height: 6, backgroundColor: '#F0F0F0', borderRadius: 3 },
  nextRankFill: { height: 6, borderRadius: 3 },
  nextRankPct: { fontSize: 11, color: '#AAA', fontWeight: '700', width: 32, textAlign: 'right' },
  // Metrics
  metricsRow: { flexDirection: 'row', justifyContent: 'space-around' },
  metric: { alignItems: 'center' },
  metricValue: { fontSize: 22, fontWeight: '800', color: '#C88B2E' },
  metricLabel: { fontSize: 10, color: '#AAA', marginTop: 2 },
  // Share
  shareButton: { backgroundColor: '#C88B2E', borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  shareButtonText: { color: '#FFF', fontSize: 15, fontWeight: '700' },
});
