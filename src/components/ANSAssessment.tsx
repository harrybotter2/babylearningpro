import React, { useState, useEffect, useRef, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, Share } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { DotCanvas } from './DotCanvas';
import * as Haptics from 'expo-haptics';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface ANSAssessmentProps {
  onComplete: (score: number) => void;
  onCancel: () => void;
}

interface Trial {
  readonly left: number;
  readonly right: number;
  readonly ratio: number;
  readonly correctSide: 'left' | 'right';
}

const TOTAL_TRIALS = 12;
const DISPLAY_TIME_MS = 1500;

/**
 * ANS（近似数感覚）アセスメント（Pro版限定）。
 *
 * Panamath研究ツールにインスパイアされた簡易テスト。
 * 赤ドット群 vs 青ドット群を見て「どちらが多い？」を判定。
 *
 * 親が子どもと一緒に行い、子どもの反応（視線、指差し）を
 * 親が代わりに回答する形式。
 *
 * スコアは「正答率 × 平均比率難易度」で算出。
 * 結果はシェア可能（口コミエンジン）。
 */
export function ANSAssessment({ onComplete, onCancel }: ANSAssessmentProps) {
  const [trials] = useState(() => generateTrials(TOTAL_TRIALS));
  const [trialIndex, setTrialIndex] = useState(0);
  const [showDots, setShowDots] = useState(true);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const trial = trials[trialIndex];

  useEffect(() => {
    if (finished || !trial) return;
    setShowDots(true);
    timerRef.current = setTimeout(() => {
      setShowDots(false);
    }, DISPLAY_TIME_MS);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [trialIndex, finished]);

  const handleAnswer = useCallback((side: 'left' | 'right') => {
    if (!trial) return;
    const isCorrect = side === trial.correctSide;
    if (isCorrect) {
      setCorrectCount((c) => c + 1);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }

    if (trialIndex + 1 >= TOTAL_TRIALS) {
      setFinished(true);
      // onComplete は結果画面の「ホームへ戻る」ボタンから呼ぶ
    } else {
      setTrialIndex((i) => i + 1);
    }
  }, [trial, trialIndex, correctCount, onComplete]);

  if (finished) {
    const score = Math.round((correctCount / TOTAL_TRIALS) * 100);
    return <ResultScreen score={score} totalTrials={TOTAL_TRIALS} correctCount={correctCount} onDismiss={() => onComplete(score)} />;
  }

  if (!trial) return null;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onCancel}>
          <Text style={styles.cancelText}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>数量感覚テスト</Text>
        <Text style={styles.trialCounter}>{trialIndex + 1}/{TOTAL_TRIALS}</Text>
      </View>

      <Text style={styles.instruction}>
        {showDots ? 'よく見てください...' : 'どちらが多かった？'}
      </Text>

      {showDots ? (
        <Animated.View entering={FadeIn.duration(100)} style={styles.dotsArea}>
          <View style={styles.dotsSide}>
            <DotCanvas count={trial.left} color="#E53935" canvasWidth={SCREEN_WIDTH * 0.42} canvasHeight={SCREEN_HEIGHT * 0.35} />
          </View>
          <View style={styles.dotsSide}>
            <DotCanvas count={trial.right} color="#1565C0" canvasWidth={SCREEN_WIDTH * 0.42} canvasHeight={SCREEN_HEIGHT * 0.35} />
          </View>
        </Animated.View>
      ) : (
        <View style={styles.answerArea}>
          <TouchableOpacity style={[styles.answerButton, { backgroundColor: '#FFEBEE' }]} onPress={() => handleAnswer('left')} activeOpacity={0.8}>
            <Text style={[styles.answerEmoji, { color: '#E53935' }]}>🔴</Text>
            <Text style={styles.answerLabel}>赤が多い</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.answerButton, { backgroundColor: '#E3F2FD' }]} onPress={() => handleAnswer('right')} activeOpacity={0.8}>
            <Text style={[styles.answerEmoji, { color: '#1565C0' }]}>🔵</Text>
            <Text style={styles.answerLabel}>青が多い</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${((trialIndex + 1) / TOTAL_TRIALS) * 100}%` }]} />
      </View>
    </SafeAreaView>
  );
}

function ResultScreen({ score, totalTrials, correctCount, onDismiss }: { score: number; totalTrials: number; correctCount: number; onDismiss: () => void; }) {
  const grade = score >= 90 ? { emoji: '🌟', label: 'すばらしい！', color: '#C88B2E' }
    : score >= 70 ? { emoji: '⭐', label: 'とてもよい', color: '#4CAF50' }
    : score >= 50 ? { emoji: '💪', label: 'がんばりました', color: '#FF9800' }
    : { emoji: '🌱', label: 'これからが楽しみ', color: '#2196F3' };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `${grade.emoji} 数量感覚テスト結果: ${score}点\n${correctCount}/${totalTrials}問正解\n\nScience Dots の数量感覚テストで測定しました。\n認知科学に基づいたドッツカード学習アプリ。\n#ScienceDots #数量感覚 #知育`,
      });
    } catch (_) {}
  };

  return (
    <SafeAreaView style={styles.resultContainer} edges={['top', 'bottom']}>
      <Text style={styles.resultEmoji}>{grade.emoji}</Text>
      <Text style={[styles.resultScore, { color: grade.color }]}>{score}点</Text>
      <Text style={styles.resultLabel}>{grade.label}</Text>
      <Text style={styles.resultDetail}>{correctCount} / {totalTrials} 問正解</Text>
      <Text style={styles.resultHint}>
        スコアは継続的なドッツ学習で向上します。{'\n'}
        定期的にテストして成長を実感しましょう。
      </Text>
      <TouchableOpacity style={styles.shareResultButton} onPress={handleShare} activeOpacity={0.85}>
        <Text style={styles.shareResultText}>📤 結果をシェア</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.dismissButton} onPress={onDismiss} activeOpacity={0.8}>
        <Text style={styles.dismissText}>ホームへ戻る</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

function generateTrials(count: number): Trial[] {
  const ratios = [0.5, 0.6, 0.67, 0.7, 0.75, 0.8, 0.83, 0.86, 0.88, 0.9, 0.67, 0.75];
  return ratios.slice(0, count).map((ratio) => {
    const bigger = Math.floor(Math.random() * 20) + 15;
    const smaller = Math.max(5, Math.round(bigger * ratio));
    const leftIsBigger = Math.random() < 0.5;
    return {
      left: leftIsBigger ? bigger : smaller,
      right: leftIsBigger ? smaller : bigger,
      ratio,
      correctSide: leftIsBigger ? 'left' : 'right',
    };
  });
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  cancelText: { fontSize: 20, color: '#999' },
  headerTitle: { fontSize: 17, fontWeight: '700', color: '#1A1A1A' },
  trialCounter: { fontSize: 13, color: '#AAA', fontWeight: '600' },
  instruction: { fontSize: 18, fontWeight: '700', color: '#333', textAlign: 'center', paddingVertical: 16 },
  dotsArea: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, paddingHorizontal: 8 },
  dotsSide: { flex: 1, borderRadius: 16, backgroundColor: '#FAFAFA', overflow: 'hidden' },
  answerArea: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16, paddingHorizontal: 24 },
  answerButton: { width: '100%', borderRadius: 20, paddingVertical: 28, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, minHeight: 80 },
  answerEmoji: { fontSize: 32 },
  answerLabel: { fontSize: 18, fontWeight: '700', color: '#333' },
  progressBar: { height: 4, backgroundColor: '#E0E0E0', marginHorizontal: 20, marginBottom: 12, borderRadius: 2 },
  progressFill: { height: 4, backgroundColor: '#C88B2E', borderRadius: 2 },
  // Result
  resultContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFFBF0', paddingHorizontal: 32, gap: 8 },
  resultEmoji: { fontSize: 64 },
  resultScore: { fontSize: 48, fontWeight: '800' },
  resultLabel: { fontSize: 22, fontWeight: '700', color: '#1A1A1A' },
  resultDetail: { fontSize: 16, color: '#888', marginTop: 4 },
  resultHint: { fontSize: 13, color: '#AAA', textAlign: 'center', lineHeight: 20, marginTop: 16 },
  shareResultButton: { backgroundColor: '#C88B2E', borderRadius: 14, paddingVertical: 16, paddingHorizontal: 32, marginTop: 24 },
  shareResultText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  dismissButton: { marginTop: 12, paddingVertical: 12 },
  dismissText: { fontSize: 15, color: '#AAA' },
});
