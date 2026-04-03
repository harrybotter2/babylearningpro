import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface DevelopmentBenchmarkProps {
  currentDay: number;
  totalLearningDays: number;
  streak: number;
  completedDays: number;
}

/**
 * 発達ベンチマーク表示（Pro版限定）。
 *
 * 「うちの子は順調？」という親の不安に応える。
 * 他の子との比較ではなく、カリキュラム進捗と継続率を可視化。
 *
 * 購入動機: 「Pro版ならうちの子の進捗がわかる」
 * 継続動機: 「ベンチマークを維持したい」
 */
export function DevelopmentBenchmark({ currentDay, totalLearningDays, streak, completedDays }: DevelopmentBenchmarkProps) {
  const consistency = totalLearningDays > 0 ? Math.round((completedDays / totalLearningDays) * 100) : 0;
  const curriculumPct = Math.round((completedDays / 238) * 100);
  const grade = getGrade(consistency, streak);

  return (
    <View style={styles.container}>
      <Text style={styles.sectionLabel}>学習ベンチマーク</Text>

      {/* メイングレード */}
      <View style={[styles.gradeCard, { borderColor: grade.color }]}>
        <Text style={styles.gradeEmoji}>{grade.emoji}</Text>
        <View style={styles.gradeTextArea}>
          <Text style={[styles.gradeLabel, { color: grade.color }]}>{grade.label}</Text>
          <Text style={styles.gradeDescription}>{grade.description}</Text>
        </View>
      </View>

      {/* 指標グリッド */}
      <View style={styles.metricsRow}>
        <MetricBar label="カリキュラム進捗" value={curriculumPct} color="#C88B2E" />
        <MetricBar label="学習継続率" value={consistency} color="#4CAF50" />
      </View>

      {/* 詳細 */}
      <View style={styles.detailsRow}>
        <DetailItem emoji="📅" label="学習日数" value={`${totalLearningDays}日`} />
        <DetailItem emoji="🔥" label="連続記録" value={`${streak}日`} />
        <DetailItem emoji="✅" label="完了Day" value={`${completedDays}`} />
      </View>
    </View>
  );
}

function MetricBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <View style={styles.metricBar}>
      <View style={styles.metricBarHeader}>
        <Text style={styles.metricBarLabel}>{label}</Text>
        <Text style={[styles.metricBarValue, { color }]}>{value}%</Text>
      </View>
      <View style={styles.metricBarTrack}>
        <View style={[styles.metricBarFill, { width: `${Math.min(value, 100)}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

function DetailItem({ emoji, label, value }: { emoji: string; label: string; value: string }) {
  return (
    <View style={styles.detailItem}>
      <Text style={styles.detailEmoji}>{emoji}</Text>
      <Text style={styles.detailValue}>{value}</Text>
      <Text style={styles.detailLabel}>{label}</Text>
    </View>
  );
}

interface Grade {
  emoji: string;
  label: string;
  description: string;
  color: string;
}

function getGrade(consistency: number, streak: number): Grade {
  if (consistency >= 90 && streak >= 14) {
    return { emoji: '🌟', label: 'すばらしい！', description: '毎日欠かさず続けています。最高の学習ペースです', color: '#C88B2E' };
  }
  if (consistency >= 70 && streak >= 7) {
    return { emoji: '⭐', label: 'とてもよい', description: '安定した学習ペースです。この調子で続けましょう', color: '#4CAF50' };
  }
  if (consistency >= 50) {
    return { emoji: '💪', label: 'がんばっています', description: '着実に進んでいます。毎日の積み重ねが力になります', color: '#FF9800' };
  }
  return { emoji: '🌱', label: 'マイペースで大丈夫', description: 'お子さんのペースで続けましょう。再開が一番大切です', color: '#2196F3' };
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFF', borderRadius: 14, padding: 16, gap: 14,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 1,
  },
  sectionLabel: { fontSize: 12, fontWeight: '600', color: '#AAA', textTransform: 'uppercase' },
  gradeCard: {
    flexDirection: 'row', alignItems: 'center', borderWidth: 2, borderRadius: 14, padding: 14, gap: 12,
  },
  gradeEmoji: { fontSize: 32 },
  gradeTextArea: { flex: 1 },
  gradeLabel: { fontSize: 18, fontWeight: '800' },
  gradeDescription: { fontSize: 12, color: '#666', marginTop: 2, lineHeight: 18 },
  metricsRow: { gap: 10 },
  metricBar: { gap: 4 },
  metricBarHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  metricBarLabel: { fontSize: 12, color: '#888', fontWeight: '600' },
  metricBarValue: { fontSize: 12, fontWeight: '800' },
  metricBarTrack: { height: 8, backgroundColor: '#F0F0F0', borderRadius: 4 },
  metricBarFill: { height: 8, borderRadius: 4 },
  detailsRow: { flexDirection: 'row', justifyContent: 'space-around' },
  detailItem: { alignItems: 'center', gap: 2 },
  detailEmoji: { fontSize: 18 },
  detailValue: { fontSize: 16, fontWeight: '800', color: '#1A1A1A' },
  detailLabel: { fontSize: 10, color: '#AAA' },
});
