import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { getCurriculumDay, TOTAL_DAYS, Phase } from '../data/curriculum';
import { isExtendedDay, getExtendedCurriculumDay } from '../data/extendedCurriculum';

interface TodayInsightsProps {
  currentDay: number;
  todaySessionCount: number;
  todayDone: boolean;
  isComplete: boolean;
}

/**
 * 今日の学習インサイト。
 * 親が「今日は何を学んだか」を具体的に把握できる。
 * - 今日のカード構成（ドット○枚、等式○枚、比較○枚…）
 * - Pro機能の実施状況（スビタイジング、クロスモーダル）
 * - 明日のプレビュー
 */
export function TodayInsights({ currentDay, todaySessionCount, todayDone, isComplete }: TodayInsightsProps) {
  if (isComplete) return null;

  const curriculum = getTodayCurriculum(currentDay);
  const tomorrowPreview = currentDay < 238 ? getTomorrowPreview(currentDay) : null;

  return (
    <View style={styles.container}>
      <Text style={styles.sectionLabel}>今日の学習内容</Text>

      {/* カード構成 */}
      <View style={styles.contentGrid}>
        <ContentChip emoji="🔴" label={`ドット ${curriculum.dots}枚`} />
        {curriculum.equations > 0 && (
          <ContentChip emoji="➕" label={`等式 ${curriculum.equations}枚`} />
        )}
      </View>

      {/* セッション進捗 */}
      {todaySessionCount > 0 && (
        <View style={styles.sessionRow}>
          <Text style={styles.sessionLabel}>
            {todayDone ? '✅ 3/3 セッション完了' : `${todaySessionCount}/3 セッション完了`}
          </Text>
          <View style={styles.sessionBar}>
            <View style={[styles.sessionBarFill, { width: `${(Math.min(todaySessionCount, 3) / 3) * 100}%` }]} />
          </View>
        </View>
      )}

      {/* 明日のプレビュー */}
      {todayDone && tomorrowPreview && (
        <View style={styles.tomorrowCard}>
          <Text style={styles.tomorrowLabel}>明日のプレビュー</Text>
          <Text style={styles.tomorrowText}>
            Day {currentDay + 1}: {tomorrowPreview}
          </Text>
        </View>
      )}
    </View>
  );
}

function ContentChip({ emoji, label }: { emoji: string; label: string }) {
  return (
    <View style={styles.chip}>
      <Text style={styles.chipEmoji}>{emoji}</Text>
      <Text style={styles.chipLabel}>{label}</Text>
    </View>
  );
}

interface TodayCurriculum {
  dots: number;
  equations: number;
  comparison: number;
  subitizing: boolean;
  crossModal: boolean;
}

function getTodayCurriculum(day: number): TodayCurriculum {
  if (isExtendedDay(day)) {
    const ext = getExtendedCurriculumDay(day);
    return {
      dots: ext?.dotsPerSession ?? 6,
      equations: ext?.equationsPerSession ?? 4,
      comparison: 0,
      subitizing: true,
      crossModal: true,
    };
  }

  if (day > TOTAL_DAYS) {
    return { dots: 6, equations: 4, comparison: 0, subitizing: true, crossModal: true };
  }

  const cur = getCurriculumDay(day);
  return {
    dots: cur.dotsPerSession,
    equations: cur.equationsPerSession,
    comparison: day >= 130 ? 2 : 0,
    subitizing: true,
    crossModal: day >= 51,
  };
}

function getTomorrowPreview(day: number): string | null {
  const nextDay = day + 1;
  if (nextDay === 51) return '等式フェーズ開始！足し算をドットで体験します';
  if (nextDay === 101) return '抽象化フェーズ開始！様々な形で同じ数を見せます';
  if (nextDay === 130) return '大小比較モードが追加されます';
  if (nextDay === 141) return '深化フェーズ開始！総仕上げです';
  if (nextDay === 179) return '拡張カリキュラム開始！掛け算をドットで体験';
  if (nextDay === 209) return '割り算フェーズ開始！';
  return null;
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFF',
    borderRadius: 14,
    padding: 16,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  sectionLabel: { fontSize: 12, fontWeight: '600', color: '#AAA', textTransform: 'uppercase' },
  contentGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 4,
  },
  chipEmoji: { fontSize: 14 },
  chipLabel: { fontSize: 12, fontWeight: '600', color: '#555' },
  sessionRow: { gap: 6 },
  sessionLabel: { fontSize: 13, fontWeight: '600', color: '#555' },
  sessionBar: { height: 4, backgroundColor: '#E0E0E0', borderRadius: 2 },
  sessionBarFill: { height: 4, backgroundColor: '#4CAF50', borderRadius: 2 },
  tomorrowCard: {
    backgroundColor: '#FFF8E1',
    borderRadius: 10,
    padding: 12,
    borderLeftWidth: 3,
    borderLeftColor: '#C88B2E',
  },
  tomorrowLabel: { fontSize: 11, fontWeight: '700', color: '#C88B2E', marginBottom: 4 },
  tomorrowText: { fontSize: 13, color: '#5D4037', lineHeight: 18 },
});
