import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';

interface GrowthDiaryEntry {
  readonly day: number;
  readonly date: string;
  readonly phase: string;
  readonly highlight: string;
}

interface GrowthDiaryProps {
  entries: GrowthDiaryEntry[];
  currentDay: number;
  babyAgeLabel: string | null;
  onClose: () => void;
}

/**
 * 成長ダイアリー（Pro版限定）。
 * 子どもの学習の軌跡を美しくタイムラインで表示。
 *
 * 親がアプリを削除できなくなる感情的ロックイン:
 * - 「この記録を失いたくない」
 * - 「ここまで続けた軌跡を見返したい」
 * - 二人目にも使いたい
 *
 * エントリーは自動生成（マイルストーン到達、フェーズ遷移、ストリーク記録）。
 */
export function GrowthDiary({ entries, currentDay, babyAgeLabel, onClose }: GrowthDiaryProps) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose}>
          <Text style={styles.backText}>← 戻る</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>成長ダイアリー</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* ダイアリーヘッダー */}
        <View style={styles.diaryHeader}>
          <Text style={styles.diaryEmoji}>📖</Text>
          <Text style={styles.diaryTitle}>
            {babyAgeLabel ? `${babyAgeLabel}の成長きろく` : 'あかちゃんの成長きろく'}
          </Text>
          <Text style={styles.diarySubtitle}>Day 1 から Day {currentDay} までの学習の軌跡</Text>
        </View>

        {/* タイムライン */}
        <View style={styles.timeline}>
          {entries.map((entry, index) => (
            <View key={entry.day} style={styles.timelineItem}>
              {/* 縦線 */}
              {index < entries.length - 1 && <View style={styles.timelineLine} />}

              {/* ドット */}
              <View style={[styles.timelineDot, entry.day <= currentDay ? styles.timelineDotDone : styles.timelineDotFuture]} />

              {/* カード */}
              <View style={[styles.timelineCard, entry.day > currentDay && styles.timelineCardFuture]}>
                <View style={styles.cardTopRow}>
                  <Text style={styles.cardDay}>Day {entry.day}</Text>
                  <Text style={styles.cardDate}>{entry.date}</Text>
                </View>
                <Text style={styles.cardPhase}>{entry.phase}</Text>
                <Text style={styles.cardHighlight}>{entry.highlight}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

/**
 * 進捗データからダイアリーエントリーを自動生成する。
 */
export function buildDiaryEntries(
  completedDayNumbers: Set<number>,
  currentDay: number,
): GrowthDiaryEntry[] {
  const entries: GrowthDiaryEntry[] = [];

  const milestones: { day: number; phase: string; highlight: string }[] = [
    { day: 1, phase: '認識期スタート', highlight: '数の感覚を育てる旅が始まりました' },
    { day: 7, phase: '1週間', highlight: '最初の1週間を完了。習慣化の第一歩です' },
    { day: 14, phase: '2週間', highlight: '2週間継続。赤ちゃんの脳が数を処理し始めています' },
    { day: 30, phase: '1ヶ月', highlight: '30日間の継続達成。量の直感が育ってきました' },
    { day: 50, phase: '認識期完了', highlight: '数の「量」を感じ取る基盤ができました。次は等式へ' },
    { day: 51, phase: '等式期スタート', highlight: '足し算・引き算をドットの量の変化として体験開始' },
    { day: 60, phase: '2ヶ月', highlight: '60日間、素晴らしい継続です' },
    { day: 100, phase: '100日 / 等式期完了', highlight: '足し算・引き算を量として体験しました。次は抽象化へ' },
    { day: 101, phase: '抽象化期スタート', highlight: '同じ数を様々な形で見せ、数の概念を抽象化します' },
    { day: 140, phase: '抽象化期完了', highlight: '「5はどんな形でも5」の理解が深まりました' },
    { day: 141, phase: '深化期スタート', highlight: '混合等式と大小比較で総仕上げ' },
    { day: 150, phase: '150日', highlight: '150日の大台を突破。ゴール目前です' },
    { day: 178, phase: '基礎課程完走', highlight: '178日間の全基礎カリキュラムを完了しました！' },
    { day: 179, phase: '掛け算期スタート', highlight: '掛け算を「グループのまとまり」として体験開始' },
    { day: 208, phase: '掛け算完了', highlight: '掛け算を量として体験しました' },
    { day: 209, phase: '割り算期スタート', highlight: '割り算を「等しく分ける」体験として学習開始' },
    { day: 238, phase: '全課程完走', highlight: '238日間の全プログラムを完了。お子さんの数感覚の土台が完成しました' },
  ];

  for (const m of milestones) {
    if (m.day > currentDay + 30) break; // 未来のマイルストーンは少し先まで見せる
    const done = completedDayNumbers.has(m.day) || m.day < currentDay;
    entries.push({
      day: m.day,
      date: done ? '達成済み' : (m.day <= currentDay ? '進行中' : 'これから'),
      phase: m.phase,
      highlight: m.highlight,
    });
  }

  return entries;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#E0E0E0', backgroundColor: '#FFF',
  },
  backText: { fontSize: 16, color: '#C88B2E', fontWeight: '600' },
  headerTitle: { fontSize: 17, fontWeight: '700', color: '#1A1A1A' },
  placeholder: { width: 60 },
  scroll: { paddingHorizontal: 20, paddingBottom: 40 },
  // Diary header
  diaryHeader: { alignItems: 'center', paddingVertical: 24, gap: 6 },
  diaryEmoji: { fontSize: 40 },
  diaryTitle: { fontSize: 20, fontWeight: '700', color: '#1A1A1A' },
  diarySubtitle: { fontSize: 13, color: '#AAA' },
  // Timeline
  timeline: { paddingLeft: 16 },
  timelineItem: { flexDirection: 'row', marginBottom: 4, position: 'relative' },
  timelineLine: {
    position: 'absolute', left: 5, top: 16, bottom: -4, width: 2, backgroundColor: '#E0E0E0',
  },
  timelineDot: {
    width: 12, height: 12, borderRadius: 6, marginTop: 6, marginRight: 12, zIndex: 1,
  },
  timelineDotDone: { backgroundColor: '#C88B2E' },
  timelineDotFuture: { backgroundColor: '#E0E0E0' },
  timelineCard: {
    flex: 1, backgroundColor: '#FFF', borderRadius: 12, padding: 14, marginBottom: 8,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.03, shadowRadius: 3, elevation: 1,
  },
  timelineCardFuture: { opacity: 0.4 },
  cardTopRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  cardDay: { fontSize: 13, fontWeight: '700', color: '#C88B2E' },
  cardDate: { fontSize: 11, color: '#AAA' },
  cardPhase: { fontSize: 14, fontWeight: '700', color: '#1A1A1A', marginBottom: 2 },
  cardHighlight: { fontSize: 12, color: '#666', lineHeight: 18 },
});
