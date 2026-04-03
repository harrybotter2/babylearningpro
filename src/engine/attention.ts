/**
 * 注意維持エンジン（Pro版）
 *
 * 乳幼児の注意を引きつけ、維持するための仕組み。
 *
 * 科学的根拠:
 * - 乳児は新奇刺激（色・音・動き）に自動的に注意を向ける（定位反応）
 * - 予測→裏切りのパターンが注意を再活性化する（Stahl & Feigenson, 2015）
 * - 高コントラスト・動きのある視覚刺激が乳児の注視時間を延ばす
 * - 短い間(200-500ms)の無刺激が次の刺激への注意を高める（temporal gap effect）
 *
 * 機能:
 * 1. AttentionGetter: カード間に挿入する注意喚起アニメーション
 * 2. 適応的ペーシング: 集中度に応じてテンポを調整
 * 3. 報酬フィードバック: カード間のポジティブ音・触覚
 * 4. 背景色バリエーション: 新奇性による注意再喚起
 * 5. フォーカスアシスト: 親が「集中してない」時にタップで介入
 */

/**
 * AttentionGetter の種類。
 * 乳児の定位反応を誘発するアニメーションパターン。
 */
export type AttentionPattern =
  | 'pulse'       // 中央で丸が拡縮（最もシンプル）
  | 'spiral'      // 渦巻き状に星が回転
  | 'bounce'      // 上下にバウンドする絵文字
  | 'peek'        // いないいないばあパターン（隠れて出てくる）
  | 'sparkle';    // キラキラ光る粒子

/**
 * カード間の背景色。新奇性を維持するためにローテーション。
 */
export const BACKGROUND_COLORS = [
  '#FFFFFF', // 白
  '#FFF8E1', // 温かいクリーム
  '#E8F5E9', // 淡い緑
  '#E3F2FD', // 淡い青
  '#FFF3E0', // 淡いオレンジ
  '#F3E5F5', // 淡い紫
] as const;

/**
 * AttentionGetter で使う絵文字。
 * 乳児が注目しやすい高コントラストで丸みのあるもの。
 */
export const ATTENTION_EMOJIS = ['⭐', '🌟', '✨', '🔴', '🟡', '💫', '🌈', '🎈'] as const;

/**
 * カード表示前に挿入する注意喚起の設定を生成。
 * dayNumber に応じてパターンをローテーションし、慣れを防ぐ。
 */
export function pickAttentionPattern(cardIndex: number, dayNumber: number): AttentionPattern {
  const patterns: AttentionPattern[] = ['pulse', 'spiral', 'bounce', 'peek', 'sparkle'];
  const seed = (cardIndex * 7 + dayNumber * 13) % patterns.length;
  return patterns[seed];
}

/**
 * カードの背景色を決定。カードごとに微妙に変えて新奇性を維持。
 */
export function pickBackgroundColor(cardIndex: number): string {
  return BACKGROUND_COLORS[cardIndex % BACKGROUND_COLORS.length];
}

/**
 * AttentionGetter の表示時間(ms)。
 * フォーカスアシストモードでは長めに表示。
 */
export function getAttentionDuration(focusAssist: boolean): number {
  return focusAssist ? 1200 : 600;
}

/**
 * 報酬フィードバックを入れるべきカード間隔を判定。
 * 全カードの間ではなく、3-4枚ごとにポジティブフィードバック。
 */
export function shouldPlayReward(cardIndex: number): boolean {
  return cardIndex > 0 && cardIndex % 3 === 0;
}

/**
 * フォーカスアシストモードの判定。
 * 親がタップした場合、以降のカードにより長い AttentionGetter を挿入。
 */
export interface AttentionState {
  readonly focusAssist: boolean;
  readonly attentionGetterEnabled: boolean;
}

export const DEFAULT_ATTENTION_STATE: AttentionState = {
  focusAssist: false,
  attentionGetterEnabled: true,  // Pro版ではデフォルトON
};

/**
 * ドット出現アニメーションの種類。
 * フェードインだけでなく動きのあるアニメーションで注意を引く。
 */
export type DotEntranceAnimation = 'fade' | 'pop' | 'bounce' | 'scatter';

/**
 * カードインデックスに応じてドット出現アニメーションを選択。
 */
export function pickDotAnimation(cardIndex: number): DotEntranceAnimation {
  const anims: DotEntranceAnimation[] = ['pop', 'bounce', 'scatter', 'fade'];
  return anims[cardIndex % anims.length];
}
