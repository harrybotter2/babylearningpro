import React, { useEffect, useRef, useCallback, useState } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import * as Speech from 'expo-speech';
import { DotCanvas } from './DotCanvas';
import { LessonCard } from '../hooks/useLesson';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface FlashCardProps {
  cards: LessonCard[];
  soundEnabled: boolean;
  dayNumber?: number;
  onComplete: () => void;
}

/**
 * フラッシュカード。
 * ドット表示 → 音声読み上げ → 次のカード、をシンプルに繰り返す。
 */
export function FlashCard({ cards, soundEnabled, onComplete }: FlashCardProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const advance = useCallback(() => {
    const next = currentIndex + 1;
    if (next >= cards.length) {
      onComplete();
      return;
    }
    setCurrentIndex(next);
  }, [currentIndex, cards.length, onComplete]);

  useEffect(() => {
    if (cards.length === 0) return;
    const card = cards[currentIndex];
    let cancelled = false;

    let speechDone = !soundEnabled || card.type !== 'dots';
    let timerDone = false;

    const tryAdvance = () => {
      if (cancelled || !speechDone || !timerDone) return;
      cancelled = true;
      advance();
    };

    timerRef.current = setTimeout(() => {
      timerDone = true;
      tryAdvance();
    }, card.flashSpeedMs);

    if (!speechDone) {
      Speech.speak(String(card.count), {
        language: 'ja',
        onDone: () => { speechDone = true; tryAdvance(); },
        onError: () => { speechDone = true; tryAdvance(); },
      });
    }

    return () => {
      cancelled = true;
      if (timerRef.current) clearTimeout(timerRef.current);
      Speech.stop();
    };
  }, [currentIndex, cards, soundEnabled, advance]);

  if (cards.length === 0) return null;

  const card = cards[currentIndex];

  return (
    <View style={styles.container}>
      <Animated.View
        key={currentIndex}
        entering={FadeIn.duration(80)}
        exiting={FadeOut.duration(80)}
        style={styles.card}
      >
        {card.type === 'dots' ? (
          <DotCanvas
            count={card.count}
            canvasWidth={SCREEN_WIDTH}
            canvasHeight={SCREEN_HEIGHT * 0.7}
          />
        ) : (
          <EquationDisplay card={card} />
        )}
      </Animated.View>

      {/* 進捗バー */}
      <View style={styles.footer}>
        <Text style={styles.counter}>{currentIndex + 1} / {cards.length}</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${((currentIndex + 1) / cards.length) * 100}%` }]} />
        </View>
      </View>
    </View>
  );
}

function EquationDisplay({ card }: { card: LessonCard }) {
  const isMultiplication = card.operator === '×' && card.groupSize && card.groupCount;

  return (
    <View style={styles.equationContainer}>
      {isMultiplication ? (
        <>
          <DotCanvas count={card.result ?? 0} groupSize={card.groupSize} canvasWidth={SCREEN_WIDTH * 0.6} canvasHeight={300} />
          <Text style={styles.equationLabel}>{card.groupSize} × {card.groupCount} = {card.result}</Text>
        </>
      ) : (
        <View style={styles.equationRow}>
          <DotCanvas count={card.operandA ?? 0} canvasWidth={120} canvasHeight={160} />
          <Text style={styles.operator}>{card.operator}</Text>
          <DotCanvas count={card.operandB ?? 0} canvasWidth={120} canvasHeight={160} />
          <Text style={styles.operator}>=</Text>
          <DotCanvas count={card.result ?? 0} canvasWidth={120} canvasHeight={160} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  card: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  footer: { paddingHorizontal: 16, paddingBottom: 10, gap: 4 },
  counter: { fontSize: 12, color: '#BBB', textAlign: 'right', fontWeight: '600' },
  progressBar: { height: 4, backgroundColor: '#E0E0E0', borderRadius: 2 },
  progressFill: { height: 4, backgroundColor: '#C88B2E', borderRadius: 2 },
  equationContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  equationRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  operator: { fontSize: 36, fontWeight: 'bold', color: '#1565C0' },
  equationLabel: { fontSize: 22, fontWeight: '700', color: '#1565C0', marginTop: 12 },
});
