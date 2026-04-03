import React, { useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Share, Dimensions } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH - 64;

interface MilestoneShareCardProps {
  currentDay: number;
  streak: number;
  babyAgeLabel: string | null;
  onClose: () => void;
}

/**
 * SNSシェア用マイルストーンカード。
 * 口コミ獲得の最重要エンジン。
 *
 * ママ友への自然なシェア導線:
 * - Day 7, 14, 30, 60, 100, 150, 178, 238 到達時に自動表示
 * - 美しいカードデザインで「見せたくなる」
 * - アプリ名が自然に含まれ、無料DLへ誘導
 * - シェアテキストに無料版の存在を明記
 */
export function MilestoneShareCard({ currentDay, streak, babyAgeLabel, onClose }: MilestoneShareCardProps) {
  const milestone = SHARE_MILESTONES[currentDay];
  if (!milestone) return null;

  const handleShare = async () => {
    const shareText = buildShareText(currentDay, streak, babyAgeLabel);
    try {
      await Share.share({
        message: shareText,
      });
    } catch (_) {
      // ユーザーがキャンセルしても何もしない
    }
  };

  return (
    <Animated.View entering={FadeIn.duration(300)} style={styles.overlay}>
      <View style={styles.card}>
        {/* カードヘッダー */}
        <View style={[styles.cardHeader, { backgroundColor: milestone.color }]}>
          <Text style={styles.headerEmoji}>{milestone.emoji}</Text>
          <Text style={styles.headerTitle}>{milestone.title}</Text>
        </View>

        {/* カード本体 */}
        <View style={styles.cardBody}>
          <Text style={styles.dayBig}>Day {currentDay}</Text>
          <Text style={styles.subtitle}>{milestone.message}</Text>

          {/* 統計バッジ */}
          <View style={styles.statsRow}>
            <View style={styles.statBadge}>
              <Text style={styles.statValue}>{currentDay}</Text>
              <Text style={styles.statLabel}>日完了</Text>
            </View>
            <View style={styles.statBadge}>
              <Text style={styles.statValue}>{streak}</Text>
              <Text style={styles.statLabel}>日連続</Text>
            </View>
            <View style={styles.statBadge}>
              <Text style={styles.statValue}>{currentDay * 3}</Text>
              <Text style={styles.statLabel}>回学習</Text>
            </View>
          </View>

          {babyAgeLabel && (
            <Text style={styles.ageLabel}>{babyAgeLabel}のあかちゃんと一緒に</Text>
          )}

          {/* アプリクレジット（シェア時に自然な宣伝） */}
          <View style={styles.creditRow}>
            <Text style={styles.creditDot}>🔴</Text>
            <Text style={styles.creditText}>Science Dots — 認知科学 × ドッツカード</Text>
          </View>
        </View>

        {/* ボタン */}
        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.shareButton} onPress={handleShare} activeOpacity={0.85}>
            <Text style={styles.shareButtonText}>📤 シェアする</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.closeButton} onPress={onClose} activeOpacity={0.8}>
            <Text style={styles.closeButtonText}>閉じる</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Animated.View>
  );
}

function buildShareText(day: number, streak: number, ageLabel: string | null): string {
  const milestone = SHARE_MILESTONES[day];
  const ageStr = ageLabel ? `（${ageLabel}）` : '';
  return `${milestone?.emoji} ${milestone?.title}\n\n` +
    `赤ちゃん${ageStr}と一緒に Science Dots で\n` +
    `ドッツカード学習 ${day} 日目を達成しました！\n` +
    `連続 ${streak} 日学習中 🔥\n\n` +
    `認知科学に基づいた数の感覚トレーニング。\n` +
    `1回40秒、完全無料で始められます。\n\n` +
    `#ScienceDots #ドッツカード #知育 #赤ちゃん`;
}

interface ShareMilestone {
  emoji: string;
  title: string;
  message: string;
  color: string;
}

const SHARE_MILESTONES: Record<number, ShareMilestone> = {
  7:   { emoji: '🌱', title: '1週間達成！', message: '毎日続けることが一番大切。素晴らしいスタートです', color: '#66BB6A' },
  14:  { emoji: '🌿', title: '2週間達成！', message: '習慣になってきましたね。赤ちゃんの脳が喜んでいます', color: '#4CAF50' },
  30:  { emoji: '⭐', title: '1ヶ月達成！', message: '30日間の継続は立派な成果です', color: '#FFC107' },
  50:  { emoji: '👁', title: '認識期完了！', message: '数の量を感じ取る基盤ができました', color: '#2196F3' },
  60:  { emoji: '✨', title: '2ヶ月達成！', message: '60日間、お疲れさまでした', color: '#FF9800' },
  100: { emoji: '🏆', title: '100日達成！', message: '100日の継続は素晴らしい偉業です', color: '#C88B2E' },
  150: { emoji: '💎', title: '150日達成！', message: 'あと少しで基礎課程完走です', color: '#7B1FA2' },
  178: { emoji: '🎊', title: '基礎課程完走！', message: '178日間の全カリキュラムを完了しました', color: '#E91E63' },
  208: { emoji: '✖', title: '掛け算マスター！', message: '掛け算をドットで体験しました', color: '#00BCD4' },
  238: { emoji: '👑', title: '全課程完走！', message: '238日間の旅が完了。お子さんの未来が輝いています', color: '#C88B2E' },
};

/**
 * 指定した日がシェア対象のマイルストーンか判定
 */
export function isShareMilestoneDay(day: number): boolean {
  return day in SHARE_MILESTONES;
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center',
    zIndex: 100, padding: 32,
  },
  card: {
    width: CARD_WIDTH, backgroundColor: '#FFF', borderRadius: 20, overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.15, shadowRadius: 16, elevation: 8,
  },
  cardHeader: { padding: 20, alignItems: 'center' },
  headerEmoji: { fontSize: 48, marginBottom: 8 },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#FFF' },
  cardBody: { padding: 20, alignItems: 'center', gap: 12 },
  dayBig: { fontSize: 36, fontWeight: '800', color: '#1A1A1A' },
  subtitle: { fontSize: 14, color: '#666', textAlign: 'center', lineHeight: 20 },
  statsRow: { flexDirection: 'row', gap: 16, marginVertical: 8 },
  statBadge: { alignItems: 'center', backgroundColor: '#F5F5F5', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 10 },
  statValue: { fontSize: 20, fontWeight: '800', color: '#C88B2E' },
  statLabel: { fontSize: 10, color: '#AAA', fontWeight: '600', marginTop: 2 },
  ageLabel: { fontSize: 12, color: '#FF8A65', fontWeight: '600' },
  creditRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  creditDot: { fontSize: 10 },
  creditText: { fontSize: 11, color: '#BBB' },
  buttonRow: { padding: 16, gap: 8 },
  shareButton: {
    backgroundColor: '#C88B2E', borderRadius: 14, paddingVertical: 16, alignItems: 'center',
  },
  shareButtonText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  closeButton: { alignItems: 'center', paddingVertical: 8 },
  closeButtonText: { fontSize: 14, color: '#AAA' },
});
