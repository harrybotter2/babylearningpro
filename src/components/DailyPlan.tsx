import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { getCurriculumDay, TOTAL_DAYS } from '../data/curriculum';
import { isExtendedDay, getExtendedCurriculumDay } from '../data/extendedCurriculum';

interface DailyPlanProps {
  currentDay: number;
  todaySessionCount: number;
  todayDone: boolean;
  isComplete: boolean;
}

/**
 * パーソナライズド デイリープラン（Pro版限定）。
 *
 * Kinedu にインスパイア: 「Today's Plan」で今日やることを一覧表示。
 * 親が「今日は何をすればいいか」を一目で把握できる。
 *
 * 表示内容:
 * - 残りセッション数
 * - 今日のカード構成
 * - Pro機能（スビタイジング、クロスモーダル）の有無
 * - 推定所要時間
 */
export function DailyPlan({ currentDay, todaySessionCount, todayDone, isComplete }: DailyPlanProps) {
  if (isComplete || todayDone) return null;

  const remainingSessions = 3 - todaySessionCount;
  const plan = buildPlan(currentDay);
  const estimatedMinutes = Math.max(1, remainingSessions); // 1セッション約40秒

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>📋 今日のプラン</Text>
        <Text style={styles.estimate}>約{estimatedMinutes}分</Text>
      </View>

      <View style={styles.stepList}>
        {plan.map((step, i) => {
          const done = step.sessionRequired ? todaySessionCount >= step.sessionRequired : false;
          return (
            <View key={i} style={styles.stepRow}>
              <Text style={[styles.stepIcon, done && styles.stepIconDone]}>{done ? '✅' : step.emoji}</Text>
              <View style={styles.stepTextArea}>
                <Text style={[styles.stepLabel, done && styles.stepLabelDone]}>{step.label}</Text>
                <Text style={styles.stepDetail}>{step.detail}</Text>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

interface PlanStep {
  emoji: string;
  label: string;
  detail: string;
  sessionRequired?: number;
}

function buildPlan(day: number): PlanStep[] {
  const steps: PlanStep[] = [];
  const dotsInfo = getDotInfo(day);

  // 3セッション分
  for (let s = 1; s <= 3; s++) {
    const parts: string[] = [`ドット${dotsInfo.dots}枚`];
    if (dotsInfo.equations > 0) parts.push(`等式${dotsInfo.equations}枚`);
    steps.push({
      emoji: s === 1 ? '🔴' : s === 2 ? '🟠' : '🟢',
      label: `セッション ${s}`,
      detail: parts.join(' + '),
      sessionRequired: s,
    });
  }

  return steps;
}

function getDotInfo(day: number): { dots: number; equations: number } {
  if (isExtendedDay(day)) {
    const ext = getExtendedCurriculumDay(day);
    return { dots: ext?.dotsPerSession ?? 6, equations: ext?.equationsPerSession ?? 4 };
  }
  if (day > TOTAL_DAYS) return { dots: 6, equations: 4 };
  const cur = getCurriculumDay(day);
  return { dots: cur.dotsPerSession, equations: cur.equationsPerSession };
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFF', borderRadius: 14, padding: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 1,
  },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  title: { fontSize: 14, fontWeight: '700', color: '#1A1A1A' },
  estimate: { fontSize: 12, color: '#C88B2E', fontWeight: '600', backgroundColor: '#FFF8E1', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  stepList: { gap: 8 },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  stepIcon: { fontSize: 18, width: 28, textAlign: 'center' },
  stepIconDone: { opacity: 0.4 },
  stepTextArea: { flex: 1 },
  stepLabel: { fontSize: 14, fontWeight: '600', color: '#333' },
  stepLabelDone: { color: '#AAA', textDecorationLine: 'line-through' },
  stepDetail: { fontSize: 11, color: '#AAA', marginTop: 1 },
});
