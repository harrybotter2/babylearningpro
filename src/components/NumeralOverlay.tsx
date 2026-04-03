import React, { useEffect, useState } from 'react';
import { Text, StyleSheet } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

interface NumeralOverlayProps {
  count: number;
  show: boolean;
  durationMs?: number;
  onDone?: () => void;
}

/**
 * 数量-数詞マッピング: ドット表示の後にアラビア数字を一瞬重ねて表示。
 * 量の直感と記号（数字）を結びつける。
 * Phase 2 (Day 51) 以降で使用。
 *
 * Izard et al.: 量の感覚が十分に育った後に記号を導入するのが最適。
 */
export function NumeralOverlay({ count, show, durationMs = 800, onDone }: NumeralOverlayProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!show) {
      setVisible(false);
      return;
    }

    setVisible(true);
    const timer = setTimeout(() => {
      setVisible(false);
      onDone?.();
    }, durationMs);

    return () => clearTimeout(timer);
  }, [show, count, durationMs, onDone]);

  if (!visible) return null;

  return (
    <Animated.View
      entering={FadeIn.duration(200)}
      exiting={FadeOut.duration(150)}
      style={styles.overlay}
    >
      <Text style={styles.numeral}>{count}</Text>
    </Animated.View>
  );
}

/**
 * Day番号から数詞マッピングを有効にすべきか判定。
 * Phase 2 (Day 51) 以降で有効。
 */
export function shouldShowNumeral(dayNumber: number): boolean {
  return dayNumber >= 51;
}

/**
 * 数詞マッピングの表示確率。毎回ではなく確率的に表示。
 * Day が進むほど表示頻度を上げる。
 */
export function getNumeralProbability(dayNumber: number): number {
  if (dayNumber < 51) return 0;
  if (dayNumber < 100) return 0.3;   // 30% の確率
  if (dayNumber < 140) return 0.5;   // 50%
  return 0.7;                         // 70%
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
  },
  numeral: {
    fontSize: 120,
    fontWeight: '800',
    color: '#1565C0',
    textShadowColor: 'rgba(21, 101, 192, 0.15)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 12,
  },
});
