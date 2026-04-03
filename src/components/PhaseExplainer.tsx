import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { EXTENDED_TOTAL_DAYS } from '../data/extendedCurriculum';

interface PhaseExplainerProps {
  currentDay: number;
  phaseLabel: string;
  phaseEmoji: string;
  phaseColor: string;
}

/**
 * フェーズ解説カード。
 * 「今どのフェーズにいて、何を学んでいるか」を親にわかりやすく伝える。
 * 進捗バー付きでフェーズ内の位置も可視化。
 */
export function PhaseExplainer({ currentDay, phaseLabel, phaseEmoji, phaseColor }: PhaseExplainerProps) {
  const phaseInfo = getPhaseDescription(currentDay);

  return (
    <View style={[styles.container, { borderLeftColor: phaseColor }]}>
      <View style={styles.headerRow}>
        <Text style={styles.emoji}>{phaseEmoji}</Text>
        <View style={styles.headerText}>
          <Text style={[styles.phaseLabel, { color: phaseColor }]}>{phaseLabel}</Text>
          <Text style={styles.dayRange}>Day {phaseInfo.from}〜{phaseInfo.to}</Text>
        </View>
        <View style={styles.dayBadge}>
          <Text style={styles.dayBadgeText}>Day {currentDay}</Text>
        </View>
      </View>

      {/* フェーズ内進捗バー */}
      <View style={styles.progressRow}>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${phaseInfo.progressPct}%`, backgroundColor: phaseColor }]} />
        </View>
        <Text style={styles.progressText}>{phaseInfo.progressPct}%</Text>
      </View>

      {/* 解説 */}
      <Text style={styles.description}>{phaseInfo.description}</Text>
      <Text style={styles.parentTip}>💡 {phaseInfo.parentTip}</Text>
    </View>
  );
}

interface PhaseDesc {
  from: number;
  to: number;
  progressPct: number;
  description: string;
  parentTip: string;
}

function getPhaseDescription(day: number): PhaseDesc {
  if (day <= 50) {
    const pct = Math.round(((day - 1) / 49) * 100);
    return {
      from: 1, to: 50, progressPct: pct,
      description: '数の「量」を直感で感じ取る力を育てています。大きな数から始めて、赤ちゃんが認識しやすい比率で見せています。',
      parentTip: '赤ちゃんが画面を見ていなくても大丈夫。音と視界に入るだけで脳は処理しています。',
    };
  }
  if (day <= 100) {
    const pct = Math.round(((day - 51) / 49) * 100);
    return {
      from: 51, to: 100, progressPct: pct,
      description: '足し算と引き算をドットの「量の変化」として体験しています。数式ではなく、量が増えたり減ったりする様子を見せます。',
      parentTip: '声に出して「3たす4は7だね」と言いながら見せると、言語と量が結びつきます。',
    };
  }
  if (day <= 140) {
    const pct = Math.round(((day - 101) / 39) * 100);
    return {
      from: 101, to: 140, progressPct: pct,
      description: '同じ「5」を丸・星・四角など異なる形で見せ、「数は見た目に依存しない」という抽象概念を育てています。',
      parentTip: '日常でも「りんご3つ」「くつ3足」など、異なるモノで同じ数を意識させましょう。',
    };
  }
  if (day <= 178) {
    const pct = Math.round(((day - 141) / 37) * 100);
    return {
      from: 141, to: 178, progressPct: pct,
      description: '混合等式と大小比較で、これまで学んだ数の感覚を総合的に深化させています。',
      parentTip: '「どっちが多い？」と一緒に楽しむと、お子さんの反応が見られるかもしれません。',
    };
  }
  if (day <= 208) {
    const pct = Math.round(((day - 179) / 29) * 100);
    return {
      from: 179, to: 208, progressPct: pct,
      description: '掛け算を「グループのまとまり」としてドットで体験しています。色分けで「3が4つある」を視覚的に理解します。',
      parentTip: 'おやつを分ける時に「2個ずつ3人分」と数えると、掛け算の体験になります。',
    };
  }
  const pct = Math.round(((day - 209) / 29) * 100);
  return {
    from: 209, to: 238, progressPct: pct,
    description: '割り算を「等しく分ける」体験としてドットで見せています。12個を3つに分ける様子を目で追います。',
    parentTip: 'クッキーを家族で分ける時に「同じ数ずつ」を意識させましょう。',
  };
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFF',
    borderRadius: 14,
    padding: 16,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  emoji: { fontSize: 24 },
  headerText: { flex: 1 },
  phaseLabel: { fontSize: 15, fontWeight: '700' },
  dayRange: { fontSize: 11, color: '#AAA', marginTop: 1 },
  dayBadge: { backgroundColor: '#F5F5F5', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  dayBadgeText: { fontSize: 12, fontWeight: '700', color: '#666' },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  progressBar: { flex: 1, height: 6, backgroundColor: '#F0F0F0', borderRadius: 3 },
  progressFill: { height: 6, borderRadius: 3 },
  progressText: { fontSize: 11, fontWeight: '700', color: '#AAA', width: 36, textAlign: 'right' },
  description: { fontSize: 13, color: '#555', lineHeight: 20, marginBottom: 8 },
  parentTip: { fontSize: 12, color: '#8D6E63', lineHeight: 18, backgroundColor: '#FFF8E1', borderRadius: 8, padding: 10 },
});
