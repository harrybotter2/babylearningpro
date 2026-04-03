import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  withSpring,
  withDelay,
  Easing,
  FadeIn,
  FadeOut,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { AttentionPattern, ATTENTION_EMOJIS } from '../engine/attention';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface AttentionGetterProps {
  pattern: AttentionPattern;
  durationMs: number;
  onComplete: () => void;
}

/**
 * 注意喚起アニメーション。
 * カード表示前に短時間表示して乳児の視線を画面中央に集める。
 *
 * 定位反応（orienting response）を誘発:
 * - 動き、色の変化、サイズの変化が乳児の視線を自動的に引きつける
 * - 600-1200ms の短さで飽きさせない
 */
export function AttentionGetter({ pattern, durationMs, onComplete }: AttentionGetterProps) {
  useEffect(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const timer = setTimeout(onComplete, durationMs);
    return () => clearTimeout(timer);
  }, [durationMs, onComplete]);

  return (
    <Animated.View
      entering={FadeIn.duration(100)}
      exiting={FadeOut.duration(80)}
      style={styles.container}
    >
      {pattern === 'pulse' && <PulseAnimation />}
      {pattern === 'bounce' && <BounceAnimation />}
      {pattern === 'spiral' && <SpiralAnimation />}
      {pattern === 'peek' && <PeekAnimation />}
      {pattern === 'sparkle' && <SparkleAnimation />}
    </Animated.View>
  );
}

/** 中央で丸が拡縮するアニメーション */
function PulseAnimation() {
  const scale = useSharedValue(0.3);

  useEffect(() => {
    scale.value = withRepeat(
      withSequence(
        withTiming(1.3, { duration: 300, easing: Easing.out(Easing.cubic) }),
        withTiming(0.8, { duration: 200 }),
        withTiming(1.1, { duration: 150 }),
      ),
      -1,
      true,
    );
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[styles.pulseCircle, style]}>
      <Text style={styles.pulseEmoji}>🔴</Text>
    </Animated.View>
  );
}

/** 上下にバウンドする絵文字 */
function BounceAnimation() {
  const translateY = useSharedValue(0);
  const [emoji] = useState(() => ATTENTION_EMOJIS[Math.floor(Math.random() * ATTENTION_EMOJIS.length)]);

  useEffect(() => {
    translateY.value = withRepeat(
      withSequence(
        withTiming(-60, { duration: 250, easing: Easing.out(Easing.cubic) }),
        withTiming(0, { duration: 250, easing: Easing.bounce }),
      ),
      -1,
    );
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Animated.View style={style}>
      <Text style={styles.bounceEmoji}>{emoji}</Text>
    </Animated.View>
  );
}

/** 回転する星 */
function SpiralAnimation() {
  const rotation = useSharedValue(0);
  const scale = useSharedValue(0.2);

  useEffect(() => {
    rotation.value = withRepeat(
      withTiming(360, { duration: 800, easing: Easing.linear }),
      -1,
    );
    scale.value = withRepeat(
      withSequence(
        withTiming(1.2, { duration: 400 }),
        withTiming(0.6, { duration: 400 }),
      ),
      -1,
    );
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [
      { rotate: `${rotation.value}deg` },
      { scale: scale.value },
    ],
  }));

  return (
    <Animated.View style={style}>
      <Text style={styles.spiralEmoji}>⭐</Text>
    </Animated.View>
  );
}

/** いないいないばあパターン */
function PeekAnimation() {
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    // 隠れる → 出てくる
    scale.value = withSequence(
      withTiming(0, { duration: 100 }),
      withDelay(200, withSpring(1.2, { damping: 8, stiffness: 120 })),
    );
    opacity.value = withSequence(
      withTiming(0, { duration: 100 }),
      withDelay(200, withTiming(1, { duration: 150 })),
    );
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={style}>
      <Text style={styles.peekEmoji}>🙈</Text>
      <Text style={styles.peekText}>ばあ！</Text>
    </Animated.View>
  );
}

/** キラキラ光る粒子 */
function SparkleAnimation() {
  return (
    <View style={styles.sparkleContainer}>
      {Array.from({ length: 6 }, (_, i) => (
        <SparkleParticle key={i} index={i} />
      ))}
    </View>
  );
}

function SparkleParticle({ index }: { index: number }) {
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);
  const angle = (index / 6) * Math.PI * 2;
  const radius = 50;
  const x = Math.cos(angle) * radius;
  const y = Math.sin(angle) * radius;

  useEffect(() => {
    scale.value = withDelay(
      index * 80,
      withRepeat(
        withSequence(
          withTiming(1.5, { duration: 200 }),
          withTiming(0, { duration: 300 }),
        ),
        -1,
      ),
    );
    opacity.value = withDelay(
      index * 80,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 200 }),
          withTiming(0, { duration: 300 }),
        ),
        -1,
      ),
    );
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: x },
      { translateY: y },
      { scale: scale.value },
    ],
    opacity: opacity.value,
  }));

  const colors = ['#FFD700', '#FF6B6B', '#4FC3F7', '#81C784', '#FFB74D', '#BA68C8'];

  return (
    <Animated.View style={[styles.sparkle, style, { backgroundColor: colors[index] }]} />
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.95)',
    zIndex: 10,
  },
  pulseCircle: { alignItems: 'center', justifyContent: 'center' },
  pulseEmoji: { fontSize: 80 },
  bounceEmoji: { fontSize: 80 },
  spiralEmoji: { fontSize: 80 },
  peekEmoji: { fontSize: 80, textAlign: 'center' },
  peekText: { fontSize: 28, fontWeight: '800', color: '#FF8F00', textAlign: 'center', marginTop: 8 },
  sparkleContainer: { width: 120, height: 120, justifyContent: 'center', alignItems: 'center' },
  sparkle: { position: 'absolute', width: 16, height: 16, borderRadius: 8 },
});
