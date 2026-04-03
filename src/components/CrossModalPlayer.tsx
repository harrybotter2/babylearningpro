import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import * as Speech from 'expo-speech';
import { DotCanvas } from './DotCanvas';
import { CrossModalStep, Modality } from '../engine/crossModal';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface CrossModalPlayerProps {
  steps: CrossModalStep[];
  onComplete: () => void;
}

const MODALITY_LABELS: Record<Modality, { label: string; emoji: string; color: string }> = {
  visual:   { label: 'みる', emoji: '👁', color: '#E53935' },
  auditory: { label: 'きく', emoji: '👂', color: '#1565C0' },
  haptic:   { label: 'さわる', emoji: '🖐️', color: '#2E7D32' },
};

/**
 * クロスモーダル転移プレイヤー。
 * 同じ数量を視覚→聴覚→触覚の順で体験させる。
 */
export function CrossModalPlayer({ steps, onComplete }: CrossModalPlayerProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [pulseCount, setPulseCount] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const allTimersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());

  const currentStep = steps[stepIndex];

  useEffect(() => {
    if (!currentStep) {
      onComplete();
      return;
    }

    let cancelled = false;
    setPulseCount(0);

    const scheduleTimer = (fn: () => void, ms: number) => {
      const t = setTimeout(fn, ms);
      allTimersRef.current.add(t);
      timerRef.current = t;
      return t;
    };

    if (currentStep.modality === 'visual') {
      // 視覚: ドットを表示して一定時間後に次へ
      scheduleTimer(() => {
        if (!cancelled) advanceStep();
      }, currentStep.durationMs);
    } else if (currentStep.modality === 'auditory') {
      // 聴覚: count 回数字を読み上げ（短い間隔で）
      let played = 0;
      const playNext = () => {
        if (cancelled || played >= currentStep.count) {
          if (!cancelled) {
            scheduleTimer(() => {
              if (!cancelled) advanceStep();
            }, 500);
          }
          return;
        }
        played++;
        setPulseCount(played);
        Speech.speak(String(played), {
          language: 'ja',
          rate: 1.2,
          onDone: () => {
            scheduleTimer(playNext, currentStep.intervalMs);
          },
          onError: () => {
            scheduleTimer(playNext, currentStep.intervalMs);
          },
        });
      };
      playNext();
    } else if (currentStep.modality === 'haptic') {
      // 触覚: count 回振動
      let vibrated = 0;
      const vibrateNext = async () => {
        if (cancelled || vibrated >= currentStep.count) {
          if (!cancelled) {
            scheduleTimer(() => {
              if (!cancelled) advanceStep();
            }, 500);
          }
          return;
        }
        vibrated++;
        setPulseCount(vibrated);
        try {
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        } catch (_) {
          // Expo Go では Haptics が制限される場合がある
        }
        scheduleTimer(vibrateNext, currentStep.intervalMs);
      };
      vibrateNext();
    }

    return () => {
      cancelled = true;
      if (timerRef.current) clearTimeout(timerRef.current);
      allTimersRef.current.forEach((t) => clearTimeout(t));
      allTimersRef.current.clear();
      Speech.stop();
    };
  }, [stepIndex]);

  const advanceStep = () => {
    setStepIndex((prev) => prev + 1);
  };

  if (!currentStep) return null;

  const info = MODALITY_LABELS[currentStep.modality];

  return (
    <View style={styles.container}>
      {/* モダリティ表示 */}
      <View style={styles.modalityHeader}>
        <Text style={styles.modalityEmoji}>{info.emoji}</Text>
        <Text style={[styles.modalityLabel, { color: info.color }]}>{info.label}</Text>
        <Text style={styles.countLabel}>{currentStep.count}</Text>
      </View>

      {/* ステップインジケーター */}
      <View style={styles.stepDots}>
        {steps.map((_, i) => (
          <View key={i} style={[styles.stepDot, i === stepIndex && { backgroundColor: info.color }]} />
        ))}
      </View>

      {/* コンテンツ */}
      <Animated.View
        key={stepIndex}
        entering={FadeIn.duration(200)}
        exiting={FadeOut.duration(100)}
        style={styles.content}
      >
        {currentStep.modality === 'visual' && (
          <DotCanvas
            count={currentStep.count}
            color={info.color}
            canvasWidth={SCREEN_WIDTH * 0.85}
            canvasHeight={SCREEN_HEIGHT * 0.5}
          />
        )}
        {currentStep.modality === 'auditory' && (
          <View style={styles.pulseContainer}>
            <Text style={[styles.pulseNumber, { color: info.color }]}>
              {pulseCount > 0 ? pulseCount : ''}
            </Text>
            <Text style={styles.pulseHint}>おとをかぞえてね</Text>
            <View style={styles.pulseDotsRow}>
              {Array.from({ length: currentStep.count }, (_, i) => (
                <View
                  key={i}
                  style={[
                    styles.pulseDot,
                    { backgroundColor: i < pulseCount ? info.color : '#E0E0E0' },
                  ]}
                />
              ))}
            </View>
          </View>
        )}
        {currentStep.modality === 'haptic' && (
          <View style={styles.pulseContainer}>
            <Text style={[styles.pulseNumber, { color: info.color }]}>
              {pulseCount > 0 ? pulseCount : ''}
            </Text>
            <Text style={styles.pulseHint}>ぶるぶるをかぞえてね</Text>
            <View style={styles.pulseDotsRow}>
              {Array.from({ length: currentStep.count }, (_, i) => (
                <View
                  key={i}
                  style={[
                    styles.pulseDot,
                    { backgroundColor: i < pulseCount ? info.color : '#E0E0E0' },
                  ]}
                />
              ))}
            </View>
          </View>
        )}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF', alignItems: 'center' },
  modalityHeader: { alignItems: 'center', paddingTop: 16, gap: 4 },
  modalityEmoji: { fontSize: 36 },
  modalityLabel: { fontSize: 18, fontWeight: '700' },
  countLabel: { fontSize: 48, fontWeight: '800', color: '#1A1A1A', marginTop: 4 },
  stepDots: { flexDirection: 'row', gap: 8, paddingVertical: 12 },
  stepDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#E0E0E0' },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  pulseContainer: { alignItems: 'center', gap: 16 },
  pulseNumber: { fontSize: 96, fontWeight: '800' },
  pulseHint: { fontSize: 16, color: '#AAA', fontWeight: '600' },
  pulseDotsRow: { flexDirection: 'row', gap: 10, marginTop: 16 },
  pulseDot: { width: 16, height: 16, borderRadius: 8 },
});
