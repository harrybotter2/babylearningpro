import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  getProgress,
  getCompletedDates,
  getTotalSessionCount,
  getTotalLearningDays,
  getWeeklySessionCounts,
  getTotalFlashcardSessions,
  WeeklyCountRow,
} from '../db/client';
import { calcStreak, getTodayJST } from '../utils/dateUtils';
import { TOTAL_DAYS } from '../data/curriculum';
import { EXTENDED_TOTAL_DAYS } from '../data/extendedCurriculum';

interface StatsScreenProps {
  onClose: () => void;
}

interface StatsData {
  totalSessions: number;
  totalLearningDays: number;
  completedDays: number;
  currentStreak: number;
  weeklyData: WeeklyCountRow[];
  flashcardSessions: number;
  programProgress: number; // 0-100
}

export function StatsScreen({ onClose }: StatsScreenProps) {
  const [stats, setStats] = useState<StatsData | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
      const today = getTodayJST();
      const [progress, completedDates, totalSessions, totalLearningDays, weeklyData, flashcardSessions] =
        await Promise.all([
          getProgress(),
          getCompletedDates(),
          getTotalSessionCount(),
          getTotalLearningDays(),
          getWeeklySessionCounts(today),
          getTotalFlashcardSessions(),
        ]);
      const completed = progress.filter((p) => p.completed_at !== null);
      const completedDays = completed.length;
      const currentStreak = calcStreak(completedDates, today);
      const programProgress = Math.round((completedDays / EXTENDED_TOTAL_DAYS) * 100);

      setStats({
        totalSessions,
        totalLearningDays,
        completedDays,
        currentStreak,
        weeklyData,
        flashcardSessions,
        programProgress,
      });
      } catch (_) {}
    };
    load();
  }, []);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }} style={{ minHeight: 44, justifyContent: 'center' }}>
          <Text style={styles.backText}>← 戻る</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>学習統計</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {!stats && (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 40 }}>
            <ActivityIndicator size="large" color="#C88B2E" />
          </View>
        )}
        {stats && (
          <>
            {/* プログラム進捗 */}
            <View style={styles.progressCard}>
              <Text style={styles.progressTitle}>プログラム進捗</Text>
              <View style={styles.progressBarContainer}>
                <View style={[styles.progressBarFill, { width: `${Math.min(stats.programProgress, 100)}%` }]} />
              </View>
              <Text style={styles.progressLabel}>
                {stats.completedDays} / {EXTENDED_TOTAL_DAYS} 日完了 ({stats.programProgress}%)
              </Text>
              {stats.completedDays >= TOTAL_DAYS && stats.completedDays < EXTENDED_TOTAL_DAYS && (
                <Text style={styles.extendedLabel}>拡張カリキュラム実施中</Text>
              )}
            </View>

            {/* メトリクスカード */}
            <View style={styles.metricsGrid}>
              <MetricCard
                value={String(stats.currentStreak)}
                label="連続学習日数"
                emoji="🔥"
                color="#FF5722"
              />
              <MetricCard
                value={String(stats.totalLearningDays)}
                label="総学習日数"
                emoji="📅"
                color="#2196F3"
              />
              <MetricCard
                value={String(stats.totalSessions)}
                label="ドッツセッション"
                emoji="🔴"
                color="#E53935"
              />
              <MetricCard
                value={String(stats.flashcardSessions)}
                label="フラッシュカード"
                emoji="🃏"
                color="#C88B2E"
              />
            </View>

            {/* 週間アクティビティ */}
            <Text style={styles.sectionTitle}>今週のアクティビティ</Text>
            <View style={styles.weeklyChart}>
              {getWeekLabels().map((dayLabel, i) => {
                const dateStr = getDateForDayOffset(i - 6);
                const data = stats.weeklyData.find((d) => d.date === dateStr);
                const count = data?.count ?? 0;
                const maxCount = Math.max(3, ...stats.weeklyData.map((d) => d.count));
                const heightPct = count > 0 ? Math.max(10, (count / maxCount) * 100) : 4;

                return (
                  <View key={i} style={styles.weeklyBarColumn}>
                    <View style={styles.weeklyBarWrapper}>
                      <View
                        style={[
                          styles.weeklyBar,
                          {
                            height: `${heightPct}%`,
                            backgroundColor: count > 0 ? '#C88B2E' : '#E0E0E0',
                          },
                        ]}
                      />
                    </View>
                    <Text style={styles.weeklyLabel}>{dayLabel}</Text>
                    {count > 0 && <Text style={styles.weeklyCount}>{count}</Text>}
                  </View>
                );
              })}
            </View>

            {/* マイルストーン */}
            <Text style={styles.sectionTitle}>達成マイルストーン</Text>
            <View style={styles.milestoneList}>
              {MILESTONES.map((m) => {
                const achieved = stats.completedDays >= m.day;
                return (
                  <View key={m.day} style={[styles.milestoneRow, !achieved && styles.milestoneRowPending]}>
                    <Text style={styles.milestoneEmoji}>{achieved ? m.emoji : '🔒'}</Text>
                    <View style={styles.milestoneInfo}>
                      <Text style={[styles.milestoneLabel, !achieved && styles.milestoneLabelPending]}>
                        {m.label}
                      </Text>
                      <Text style={styles.milestoneDayText}>Day {m.day}</Text>
                    </View>
                    {achieved && <Text style={styles.milestoneCheck}>✓</Text>}
                  </View>
                );
              })}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function MetricCard({ value, label, emoji, color }: { value: string; label: string; emoji: string; color: string }) {
  return (
    <View style={styles.metricCard}>
      <Text style={styles.metricEmoji}>{emoji}</Text>
      <Text style={[styles.metricValue, { color }]}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

const MILESTONES = [
  { day: 1, emoji: '🌱', label: 'はじめの一歩' },
  { day: 7, emoji: '🌿', label: '1週間達成' },
  { day: 14, emoji: '🌳', label: '2週間達成' },
  { day: 30, emoji: '⭐', label: '1ヶ月達成' },
  { day: 60, emoji: '✨', label: '2ヶ月達成' },
  { day: 100, emoji: '🏆', label: '100日達成' },
  { day: 150, emoji: '💎', label: '150日達成' },
  { day: 178, emoji: '🎊', label: '基礎完走' },
  { day: 208, emoji: '✖', label: '掛け算完了' },
  { day: 238, emoji: '👑', label: '全課程完走' },
];

const DAY_LABELS = ['日', '月', '火', '水', '木', '金', '土'];

function getWeekLabels(): string[] {
  const result: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    result.push(DAY_LABELS[d.getDay()]);
  }
  return result;
}

function getDateForDayOffset(offset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toLocaleDateString('sv-SE', { timeZone: 'Asia/Tokyo' });
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    backgroundColor: '#FFF',
  },
  backText: { fontSize: 16, color: '#C88B2E', fontWeight: '600' },
  headerTitle: { fontSize: 17, fontWeight: '700', color: '#1A1A1A' },
  placeholder: { width: 60 },
  scroll: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 40 },
  // Progress
  progressCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  progressTitle: { fontSize: 14, fontWeight: '600', color: '#888', marginBottom: 12 },
  progressBarContainer: {
    height: 12,
    backgroundColor: '#F0F0F0',
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: 12,
    backgroundColor: '#C88B2E',
    borderRadius: 6,
  },
  progressLabel: { fontSize: 13, color: '#666', marginTop: 8, textAlign: 'center' },
  extendedLabel: {
    fontSize: 12,
    color: '#C88B2E',
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 4,
  },
  // Metrics
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 24,
  },
  metricCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#FFF',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  metricEmoji: { fontSize: 24, marginBottom: 6 },
  metricValue: { fontSize: 28, fontWeight: '800' },
  metricLabel: { fontSize: 11, color: '#888', marginTop: 4, textAlign: 'center' },
  // Weekly
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#888',
    textTransform: 'uppercase',
    marginBottom: 10,
    marginLeft: 4,
  },
  weeklyChart: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderRadius: 14,
    padding: 16,
    paddingBottom: 8,
    marginBottom: 24,
    justifyContent: 'space-between',
    gap: 4,
  },
  weeklyBarColumn: { alignItems: 'center', flex: 1 },
  weeklyBarWrapper: { height: 80, width: 20, justifyContent: 'flex-end' },
  weeklyBar: { width: 20, borderRadius: 4, minHeight: 3 },
  weeklyLabel: { fontSize: 10, color: '#AAA', marginTop: 6, fontWeight: '600' },
  weeklyCount: { fontSize: 9, color: '#C88B2E', fontWeight: '700', marginTop: 2 },
  // Milestones
  milestoneList: {
    backgroundColor: '#FFF',
    borderRadius: 14,
    overflow: 'hidden',
  },
  milestoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  milestoneRowPending: { opacity: 0.4 },
  milestoneEmoji: { fontSize: 22, marginRight: 14 },
  milestoneInfo: { flex: 1 },
  milestoneLabel: { fontSize: 14, fontWeight: '600', color: '#1A1A1A' },
  milestoneLabelPending: { color: '#AAA' },
  milestoneDayText: { fontSize: 11, color: '#AAA', marginTop: 2 },
  milestoneCheck: { fontSize: 16, color: '#4CAF50', fontWeight: '700' },
});
