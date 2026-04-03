import React from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useDotGenerator } from '../hooks/useDotGenerator';

interface DotCanvasProps {
  count: number;
  color?: string;
  groupSize?: number;
  groupColors?: string[];
  canvasWidth?: number;
  canvasHeight?: number;
}

const DOT_COLOR = '#E53935';
const DEFAULT_WIDTH = 300;
const DEFAULT_HEIGHT = 500;
const GROUP_PALETTE = ['#E53935', '#1565C0', '#2E7D32', '#FF8F00', '#7B1FA2', '#00838F'];

/**
 * ドッツカード表示コンポーネント。
 * 赤い丸をランダム配置で表示する。シンプルで一貫した見た目。
 */
export function DotCanvas({
  count,
  color = DOT_COLOR,
  groupSize,
  groupColors,
  canvasWidth = DEFAULT_WIDTH,
  canvasHeight = DEFAULT_HEIGHT,
}: DotCanvasProps) {
  const { dots } = useDotGenerator(count, canvasWidth, canvasHeight);

  return (
    <View style={[styles.canvas, { width: canvasWidth, height: canvasHeight }]}>
      {dots.map((dot, index) => {
        const groupIndex = groupSize ? Math.floor(index / groupSize) : 0;
        const dotColor = groupSize
          ? (groupColors ?? GROUP_PALETTE)[groupIndex % (groupColors ?? GROUP_PALETTE).length]
          : color;

        return (
          <Animated.View
            key={index}
            entering={FadeIn.duration(80)}
            style={[
              styles.dot,
              {
                left: dot.x - dot.radius,
                top: dot.y - dot.radius,
                width: dot.radius * 2,
                height: dot.radius * 2,
                borderRadius: dot.radius,
                backgroundColor: dotColor,
              },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  canvas: { backgroundColor: '#FFFFFF', position: 'relative', overflow: 'hidden' },
  dot: { position: 'absolute' },
});
