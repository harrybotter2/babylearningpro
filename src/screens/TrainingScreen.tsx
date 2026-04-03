import React, { useState, useCallback, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions, BackHandler } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { DotCanvas } from '../components/DotCanvas';
import { buildSubitizingCards, getSubitizingLevel } from '../engine/subitizing';
import type { SubitizingCard } from '../engine/subitizing';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

type Mode = 'hub' | 'subitizing-intro' | 'subitizing' | 'comparison-intro' | 'comparison' | 'result';

interface TrainingScreenProps {
  currentDay: number;
  onClose: () => void;
}

export function TrainingScreen({ currentDay, onClose }: TrainingScreenProps) {
  const [mode, setMode] = useState<Mode>('hub');
  const [resultData, setResultData] = useState({ title: '', score: 0, total: 0, insight: '' });
  const insets = useSafeAreaInsets();
  const backToHub = useCallback(() => setMode('hub'), []);
  const subLevel = getSubitizingLevel(currentDay);

  // 推奨トレーニング（Dayに応じて変化）
  const recommended = currentDay < 100 ? 'subitizing' : 'comparison';

  // Android バックボタン
  useEffect(() => {
    const handler = BackHandler.addEventListener('hardwareBackPress', () => {
      if (mode === 'hub') { onClose(); } else { setMode('hub'); }
      return true;
    });
    return () => handler.remove();
  }, [mode, onClose]);

  // ==== ハブ画面 ====
  if (mode === 'hub') {
    return (
      <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <Header title="トレーニング" onBack={onClose} />
        <ScrollView contentContainerStyle={styles.hubScroll} showsVerticalScrollIndicator={false}>

          {/* 今日のおすすめ */}
          <View style={styles.recommendCard}>
            <Text style={styles.recommendLabel}>今日のおすすめ</Text>
            <Text style={styles.recommendText}>
              {recommended === 'subitizing'
                ? '⚡ スビタイジングで瞬間認識力を鍛えましょう'
                : '⚖️ 大小くらべで数量感覚の精度を高めましょう'}
            </Text>
          </View>

          {/* スビタイジング */}
          <TouchableOpacity style={styles.trainingCard} onPress={() => setMode('subitizing-intro')} activeOpacity={0.85}>
            <View style={styles.cardTop}>
              <View style={[styles.cardIcon, { backgroundColor: '#FFF3E0' }]}>
                <Text style={styles.cardEmoji}>⚡</Text>
              </View>
              <View style={styles.cardInfo}>
                <Text style={styles.cardTitle}>スビタイジング</Text>
                <Text style={styles.cardSub}>瞬間認識トレーニング</Text>
              </View>
              <View style={styles.levelBadge}>
                <Text style={styles.levelText}>Lv.{subLevel}</Text>
              </View>
            </View>
            <Text style={styles.cardDesc}>
              一瞬だけ表示されるドットの数を感じ取ります。回数を重ねるほど、より多くのドットを瞬時に把握できるようになります。
            </Text>
            <View style={styles.cardLevels}>
              <LevelDot level={1} current={subLevel} label="1-4個" />
              <LevelDot level={2} current={subLevel} label="1-6個" />
              <LevelDot level={3} current={subLevel} label="1-8個" />
            </View>
            {recommended === 'subitizing' && <View style={styles.recommendDot}><Text style={styles.recommendDotText}>おすすめ</Text></View>}
          </TouchableOpacity>

          {/* 大小くらべ */}
          <TouchableOpacity style={styles.trainingCard} onPress={() => setMode('comparison-intro')} activeOpacity={0.85}>
            <View style={styles.cardTop}>
              <View style={[styles.cardIcon, { backgroundColor: '#E3F2FD' }]}>
                <Text style={styles.cardEmoji}>⚖️</Text>
              </View>
              <View style={styles.cardInfo}>
                <Text style={styles.cardTitle}>大小くらべ</Text>
                <Text style={styles.cardSub}>数量感覚(ANS)トレーニング</Text>
              </View>
            </View>
            <Text style={styles.cardDesc}>
              赤と青のドット群を見て、どちらが多いか直感で判断します。この能力は将来の算数力と直接相関することが研究で示されています。
            </Text>
            <View style={styles.scienceBadge}>
              <Text style={styles.scienceText}>📊 Halberda et al., 2008: ANS精度と数学力の相関を実証</Text>
            </View>
            {recommended === 'comparison' && <View style={styles.recommendDot}><Text style={styles.recommendDotText}>おすすめ</Text></View>}
          </TouchableOpacity>


          <View style={{ height: 20 }} />
        </ScrollView>
      </View>
    );
  }

  // ==== 説明画面 ====
  if (mode === 'subitizing-intro') {
    return (
      <IntroScreen insets={insets} emoji="⚡" title="スビタイジング" color="#FF9800"
        levelLabel={`レベル ${subLevel}（${subLevel === 1 ? '1〜4個' : subLevel === 2 ? '1〜6個' : '1〜8個'}）`}
        steps={['ドットが一瞬だけ表示されます', '数えずに、量を「感じて」ください', '赤ちゃんと一緒に画面を見てください', '表示後に「いくつだった？」と声をかけましょう']}
        onStart={() => setMode('subitizing')} onBack={backToHub}
      />
    );
  }
  if (mode === 'comparison-intro') {
    return (
      <IntroScreen insets={insets} emoji="⚖️" title="大小くらべ" color="#2196F3"
        levelLabel="8問"
        steps={['赤と青のドットが短時間表示されます', '消えたら「どちらが多い？」を選びます', '赤ちゃんの視線がどちらに向くか観察しましょう', '正解・不正解で振動が変わります']}
        onStart={() => setMode('comparison')} onBack={backToHub}
      />
    );
  }

  // ==== トレーニング実行 ====
  if (mode === 'subitizing') {
    return (
      <SubitizingTraining currentDay={currentDay} insets={insets}
        onComplete={(correct, total) => {
          const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
          setResultData({
            title: 'スビタイジング完了',
            score: correct, total,
            insight: pct >= 80 ? `素晴らしい！${subLevel === 3 ? '最高レベルで' : ''}${correct}/${total}問正解。瞬間認識力が育っています。`
              : pct >= 50 ? `${correct}/${total}問正解。繰り返すことで瞬時に把握できる数が増えていきます。`
              : `${correct}/${total}問正解。毎日少しずつ練習すると、自然に力がついてきます。`,
          });
          setMode('result');
        }}
        onCancel={backToHub}
      />
    );
  }
  if (mode === 'comparison') {
    return (
      <ComparisonTraining currentDay={currentDay} insets={insets}
        onComplete={(correct, total) => {
          const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
          setResultData({
            title: '大小くらべ完了',
            score: correct, total,
            insight: pct >= 80 ? `${correct}/${total}問正解！数量感覚がとても良く育っています。比率の細かい違いも感じ取れるようになってきました。`
              : pct >= 50 ? `${correct}/${total}問正解。数の「多い・少ない」を感じ取る力が育っています。`
              : `${correct}/${total}問正解。この能力は繰り返しで確実に向上します。焦らず続けましょう。`,
          });
          setMode('result');
        }}
        onCancel={backToHub}
      />
    );
  }

  // ==== 結果画面 ====
  if (mode === 'result') {
    return (
      <View style={[styles.container, { paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 16) }]}>
        <View style={styles.resultContent}>
          <Text style={styles.resultEmoji}>🎯</Text>
          <Text style={styles.resultTitle}>{resultData.title}</Text>
          {resultData.total > 1 && (
            <View style={styles.scoreCard}>
              <Text style={styles.scoreNumber}>{resultData.score}</Text>
              <Text style={styles.scoreSlash}>/</Text>
              <Text style={styles.scoreTotal}>{resultData.total}</Text>
            </View>
          )}
          {/* 発達インサイト — 有料感のキモ */}
          <View style={styles.insightCard}>
            <Text style={styles.insightLabel}>発達インサイト</Text>
            <Text style={styles.insightText}>{resultData.insight}</Text>
          </View>
        </View>
        <View style={styles.resultButtonArea}>
          <TouchableOpacity style={styles.resultButton} onPress={backToHub} activeOpacity={0.8}>
            <Text style={styles.resultButtonText}>トレーニングに戻る</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return null;
}

// ==== サブコンポーネント ====

function Header({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <View style={styles.header}>
      <TouchableOpacity onPress={onBack} style={styles.backButton} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
        <Text style={styles.backText}>← 戻る</Text>
      </TouchableOpacity>
      <Text style={styles.headerTitle}>{title}</Text>
      <View style={styles.placeholder} />
    </View>
  );
}

function LevelDot({ level, current, label }: { level: number; current: number; label: string }) {
  const unlocked = current >= level;
  return (
    <View style={styles.levelDotRow}>
      <View style={[styles.levelCircle, unlocked ? styles.levelUnlocked : styles.levelLocked]}>
        <Text style={styles.levelNum}>{unlocked ? level : '🔒'}</Text>
      </View>
      <Text style={[styles.levelLabel, !unlocked && { color: '#CCC' }]}>{label}</Text>
    </View>
  );
}

function IntroScreen({ insets, emoji, title, color, levelLabel, steps, onStart, onBack }: {
  insets: any; emoji: string; title: string; color: string; levelLabel: string; steps: string[]; onStart: () => void; onBack: () => void;
}) {
  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <Header title={title} onBack={onBack} />
      <ScrollView contentContainerStyle={styles.introScroll}>
        <Text style={styles.introEmoji}>{emoji}</Text>
        <Text style={[styles.introTitle, { color }]}>{title}</Text>
        <Text style={styles.introLevel}>{levelLabel}</Text>

        <View style={styles.stepsCard}>
          <Text style={styles.stepsTitle}>やりかた</Text>
          {steps.map((step, i) => (
            <View key={i} style={styles.stepRow}>
              <View style={[styles.stepNum, { backgroundColor: color }]}>
                <Text style={styles.stepNumText}>{i + 1}</Text>
              </View>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
        </View>

        <TouchableOpacity style={[styles.startButton, { backgroundColor: color }]} onPress={onStart} activeOpacity={0.85}>
          <Text style={styles.startButtonText}>はじめる</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

// ==== スビタイジング ====
function SubitizingTraining({ currentDay, insets, onComplete, onCancel }: {
  currentDay: number; insets: any; onComplete: (correct: number, total: number) => void; onCancel: () => void;
}) {
  const [cards] = useState(() => buildSubitizingCards(currentDay));
  const [index, setIndex] = useState(0);
  const [showDots, setShowDots] = useState(true);
  const [score, setScore] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const card = cards[index];

  useEffect(() => {
    if (!card) return;
    setShowDots(true);
    timerRef.current = setTimeout(() => setShowDots(false), card.displayTimeMs);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [index, card]);

  const completedRef = useRef(false);

  useEffect(() => {
    if (!cards[index] && cards.length > 0 && !completedRef.current) {
      completedRef.current = true;
      onComplete(score, cards.length);
    }
  }, [index, cards, score, onComplete]);

  if (!card) return null;

  const next = (correct: boolean) => {
    if (completedRef.current) return;
    if (correct) setScore((s) => s + 1);
    if (index + 1 >= cards.length) {
      completedRef.current = true;
      onComplete(score + (correct ? 1 : 0), cards.length);
      return;
    }
    setIndex(index + 1);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Header title={`スビタイジング ${index + 1}/${cards.length}`} onBack={onCancel} />
      <View style={styles.trainingArea}>
        {showDots ? (
          <Animated.View key={`d-${index}`} entering={FadeIn.duration(50)} style={styles.dotBox}>
            <DotCanvas count={card.count} canvasWidth={260} canvasHeight={260} />
          </Animated.View>
        ) : (
          <Animated.View entering={FadeIn.duration(150)} style={styles.answerArea}>
            <Text style={styles.questionText}>いくつでしたか？</Text>
            <Text style={styles.answerHint}>赤ちゃんの反応を見て選んでください</Text>
            <View style={styles.answerRow}>
              <TouchableOpacity style={styles.answerBtn} onPress={() => next(true)}><Text style={styles.answerBtnText}>わかった ({card.count})</Text></TouchableOpacity>
              <TouchableOpacity style={styles.skipBtn} onPress={() => next(false)}><Text style={styles.skipBtnText}>わからなかった</Text></TouchableOpacity>
            </View>
          </Animated.View>
        )}
      </View>
      <ProgressFooter current={index + 1} total={cards.length} color="#FF9800" bottomInset={insets.bottom} />
    </View>
  );
}

// ==== 大小くらべ ====
function ComparisonTraining({ currentDay, insets, onComplete, onCancel }: {
  currentDay: number; insets: any; onComplete: (correct: number, total: number) => void; onCancel: () => void;
}) {
  const TOTAL = 8;
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [trial, setTrial] = useState(() => genTrial(currentDay));
  const [showDots, setShowDots] = useState(true);
  const [answered, setAnswered] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setShowDots(true);
    setAnswered(false);
    timerRef.current = setTimeout(() => setShowDots(false), 1500);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [index]);

  const answer = (side: 'left' | 'right') => {
    if (answered) return;
    setAnswered(true);
    const correct = side === trial.correctSide;
    if (correct) { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); setScore((s) => s + 1); }
    else { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning); }
    if (index + 1 >= TOTAL) {
      onComplete(score + (correct ? 1 : 0), TOTAL);
      return;
    }
    setTrial(genTrial(currentDay)); setIndex(index + 1);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Header title={`大小くらべ ${index + 1}/${TOTAL}`} onBack={onCancel} />
      <View style={styles.trainingArea}>
        {showDots ? (
          <View style={styles.compRow}>
            <View style={styles.compSide}><DotCanvas count={trial.left} color="#E53935" canvasWidth={SCREEN_WIDTH * 0.42} canvasHeight={SCREEN_HEIGHT * 0.3} /></View>
            <View style={styles.compSide}><DotCanvas count={trial.right} color="#1565C0" canvasWidth={SCREEN_WIDTH * 0.42} canvasHeight={SCREEN_HEIGHT * 0.3} /></View>
          </View>
        ) : (
          <Animated.View entering={FadeIn.duration(150)} style={styles.answerArea}>
            <Text style={styles.questionText}>どちらが多かった？</Text>
            <View style={styles.compBtnRow}>
              <TouchableOpacity style={[styles.compBtn, { backgroundColor: '#FFEBEE' }]} onPress={() => answer('left')}><Text style={styles.compBtnEmoji}>🔴</Text><Text style={styles.compBtnLabel}>赤が多い</Text></TouchableOpacity>
              <TouchableOpacity style={[styles.compBtn, { backgroundColor: '#E3F2FD' }]} onPress={() => answer('right')}><Text style={styles.compBtnEmoji}>🔵</Text><Text style={styles.compBtnLabel}>青が多い</Text></TouchableOpacity>
            </View>
          </Animated.View>
        )}
      </View>
      <ProgressFooter current={index + 1} total={TOTAL} color="#2196F3" bottomInset={insets.bottom} />
    </View>
  );
}

function ProgressFooter({ current, total, color, bottomInset = 0 }: { current: number; total: number; color: string; bottomInset?: number }) {
  return (
    <View style={[styles.progressFooter, { paddingBottom: Math.max(bottomInset, 12) }]}>
      <View style={styles.progressBar}><View style={[styles.progressFill, { width: `${(current / total) * 100}%`, backgroundColor: color }]} /></View>
    </View>
  );
}

function genTrial(day: number) {
  const base = Math.floor(Math.random() * 20) + 10;
  const ratio = day >= 141 ? 0.8 : day >= 81 ? 0.7 : 0.6;
  const other = Math.max(3, Math.round(base * ratio));
  const leftBig = Math.random() < 0.5;
  return { left: leftBig ? base : other, right: leftBig ? other : base, correctSide: (leftBig ? 'left' : 'right') as 'left' | 'right' };
}

// ==== スタイル ====
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F0F0F0', backgroundColor: '#FFF' },
  backButton: { minWidth: 60, minHeight: 44, justifyContent: 'center' },
  backText: { fontSize: 16, color: '#C88B2E', fontWeight: '600' },
  headerTitle: { fontSize: 17, fontWeight: '700', color: '#1A1A1A' },
  placeholder: { width: 60 },

  // Hub
  hubScroll: { padding: 20, gap: 14 },
  recommendCard: { backgroundColor: '#C88B2E', borderRadius: 14, padding: 16, marginBottom: 4 },
  recommendLabel: { fontSize: 11, fontWeight: '700', color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase', marginBottom: 4 },
  recommendText: { fontSize: 14, fontWeight: '600', color: '#FFF', lineHeight: 20 },

  // Training card
  trainingCard: { backgroundColor: '#FFF', borderRadius: 16, padding: 18, gap: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  cardIcon: { width: 48, height: 48, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  cardEmoji: { fontSize: 24 },
  cardInfo: { flex: 1 },
  cardTitle: { fontSize: 17, fontWeight: '800', color: '#1A1A1A' },
  cardSub: { fontSize: 11, color: '#AAA', fontWeight: '600', marginTop: 1 },
  cardDesc: { fontSize: 13, color: '#666', lineHeight: 20 },
  scienceBadge: { backgroundColor: '#FFF8E1', borderRadius: 10, padding: 10 },
  scienceText: { fontSize: 11, color: '#8D6E63', lineHeight: 16 },
  recommendDot: { position: 'absolute', top: 12, right: 12, backgroundColor: '#C88B2E', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  recommendDotText: { fontSize: 10, fontWeight: '700', color: '#FFF' },

  // Levels
  levelBadge: { backgroundColor: '#FFF3E0', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 5 },
  levelText: { fontSize: 13, fontWeight: '800', color: '#FF9800' },
  cardLevels: { flexDirection: 'row', justifyContent: 'space-around' },
  levelDotRow: { alignItems: 'center', gap: 4 },
  levelCircle: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  levelUnlocked: { backgroundColor: '#FF9800' },
  levelLocked: { backgroundColor: '#E0E0E0' },
  levelNum: { fontSize: 14, fontWeight: '800', color: '#FFF' },
  levelLabel: { fontSize: 10, color: '#888', fontWeight: '600' },

  // Intro
  introScroll: { alignItems: 'center', padding: 24, gap: 12 },
  introEmoji: { fontSize: 56 },
  introTitle: { fontSize: 24, fontWeight: '800' },
  introLevel: { fontSize: 14, color: '#AAA', fontWeight: '600' },
  stepsCard: { width: '100%', backgroundColor: '#FFF', borderRadius: 14, padding: 18, gap: 12, marginTop: 8 },
  stepsTitle: { fontSize: 14, fontWeight: '700', color: '#1A1A1A' },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepNum: { width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  stepNumText: { fontSize: 13, fontWeight: '800', color: '#FFF' },
  stepText: { flex: 1, fontSize: 14, color: '#555', lineHeight: 20 },
  startButton: { borderRadius: 16, paddingVertical: 18, paddingHorizontal: 48, marginTop: 16 },
  startButtonText: { color: '#FFF', fontSize: 16, fontWeight: '700' },

  // Training
  trainingArea: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFF' },
  dotBox: { width: 260, height: 260, borderRadius: 20, backgroundColor: '#FAFAFA', overflow: 'hidden' },
  answerArea: { alignItems: 'center', gap: 16, paddingHorizontal: 24 },
  questionText: { fontSize: 20, fontWeight: '700', color: '#333' },
  answerHint: { fontSize: 13, color: '#AAA' },
  answerRow: { gap: 12, marginTop: 8 },
  answerBtn: { backgroundColor: '#C88B2E', borderRadius: 14, paddingVertical: 16, paddingHorizontal: 32, minWidth: 200, alignItems: 'center' },
  answerBtnText: { color: '#FFF', fontSize: 15, fontWeight: '700' },
  skipBtn: { borderRadius: 14, paddingVertical: 14, paddingHorizontal: 32, borderWidth: 1, borderColor: '#E0E0E0', alignItems: 'center' },
  skipBtnText: { color: '#AAA', fontSize: 14 },

  // Comparison
  compRow: { flexDirection: 'row', gap: 8 },
  compSide: { borderRadius: 12, backgroundColor: '#FAFAFA', overflow: 'hidden' },
  compBtnRow: { flexDirection: 'row', gap: 16, marginTop: 12 },
  compBtn: { flex: 1, borderRadius: 20, paddingVertical: 28, alignItems: 'center', gap: 8, minHeight: 80 },
  compBtnEmoji: { fontSize: 28 },
  compBtnLabel: { fontSize: 15, fontWeight: '700', color: '#333' },

  // Result
  resultContent: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24 },
  resultEmoji: { fontSize: 56, marginBottom: 12 },
  resultTitle: { fontSize: 22, fontWeight: '800', color: '#1A1A1A', marginBottom: 16 },
  scoreCard: { flexDirection: 'row', alignItems: 'baseline', marginBottom: 20 },
  scoreNumber: { fontSize: 48, fontWeight: '800', color: '#C88B2E' },
  scoreSlash: { fontSize: 24, color: '#CCC', marginHorizontal: 4 },
  scoreTotal: { fontSize: 24, color: '#AAA', fontWeight: '600' },
  insightCard: { width: '100%', backgroundColor: '#FFF', borderRadius: 14, padding: 18, borderLeftWidth: 4, borderLeftColor: '#C88B2E' },
  insightLabel: { fontSize: 12, fontWeight: '700', color: '#C88B2E', textTransform: 'uppercase', marginBottom: 8 },
  insightText: { fontSize: 14, color: '#555', lineHeight: 22 },
  resultButtonArea: { padding: 20 },
  resultButton: { backgroundColor: '#C88B2E', borderRadius: 16, paddingVertical: 18, alignItems: 'center' },
  resultButtonText: { color: '#FFF', fontSize: 16, fontWeight: '700' },

  // Progress
  progressFooter: { paddingHorizontal: 16, paddingBottom: 12 },
  progressBar: { height: 4, backgroundColor: '#E0E0E0', borderRadius: 2 },
  progressFill: { height: 4, borderRadius: 2 },
});
