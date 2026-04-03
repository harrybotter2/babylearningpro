import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Share,
  StatusBar as RNStatusBar,
} from 'react-native';
import { SafeAreaView, SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { StreakBadge } from './src/components/StreakBadge';
import { ProgressCalendar } from './src/components/ProgressCalendar';
import { SmartResumeBanner } from './src/components/SmartResumeBanner';
import { PhaseExplainer } from './src/components/PhaseExplainer';
import { useHomeScreen } from './src/hooks/useHomeScreen';
import { useSettings, AppSettings } from './src/hooks/useSettings';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { LessonScreen } from './src/screens/LessonScreen';
import { FlashCardDeckListScreen } from './src/screens/FlashCardDeckListScreen';
import { FlashCardPlayScreen } from './src/screens/FlashCardPlayScreen';
import { StatsScreen } from './src/screens/StatsScreen';
import { TOTAL_DAYS, getPhase, Phase } from './src/data/curriculum';
import { EXTENDED_TOTAL_DAYS, getExtendedPhase, EXTENDED_PHASE_INFO, isExtendedDay, getExtendedDailyMessage, ExtendedPhase } from './src/data/extendedCurriculum';
import { FlashCardDeck } from './src/data/flashCardDecks';
import { getScienceCardForDay, getDailyMessage } from './src/data/scienceCards';
import { requestReviewIfAvailable } from './src/utils/review';
import { lightImpact } from './src/utils/haptics';
import { calcAgeMonths, ageToLabel } from './src/utils/babyAge';
import { MilestoneShareCard, isShareMilestoneDay } from './src/components/MilestoneShareCard';
import { GrowthDiary, buildDiaryEntries } from './src/components/GrowthDiary';
import { ANSAssessment } from './src/components/ANSAssessment';
import { TrainingScreen } from './src/screens/TrainingScreen';
import { PhotoGalleryScreen } from './src/screens/PhotoGalleryScreen';
import { MyDeckEditorScreen } from './src/screens/MyDeckEditorScreen';

// 通知チャンネル初期化（本番ビルドで動作、Expo Go ではスキップ）
try {
  const _N = require('expo-notifications');
  const _P = require('react-native').Platform;
  if (_P.OS === 'android') {
    _N.setNotificationChannelAsync('science-dots-daily', { name: '毎日のリマインダー', importance: _N.AndroidImportance.HIGH });
  }
  _N.setNotificationHandler({ handleNotification: async () => ({ shouldShowAlert: true, shouldPlaySound: true, shouldSetBadge: false, shouldShowBanner: true, shouldShowList: true }) });
} catch (_) {}

type Tab = 'home' | 'photos' | 'flashcards' | 'stats';
type Screen = 'home' | 'lesson' | 'settings' | 'training' | 'flashcard-list' | 'flashcard-play' | 'stats' | 'diary' | 'ans-test' | 'photos' | 'my-deck-editor';

const PHASE_INFO: Record<Phase, { label: string; emoji: string; color: string }> = {
  recognition: { label: '認識期', emoji: '👁', color: '#2196F3' },
  equation:    { label: '等式期', emoji: '➕', color: '#9C27B0' },
  abstraction: { label: '抽象化期', emoji: '🔢', color: '#FF9800' },
  deepening:   { label: '深化期', emoji: '✨', color: '#E91E63' },
};

const PRO_GOLD = '#C88B2E';

// ============================================================
// スプラッシュ画面
// ============================================================
function SplashScreen() {
  return (
    <View style={splashStyles.container}>
      <StatusBar style="light" />
      <Text style={splashStyles.dots}>{'●●●\n●●●●●●\n●●●'}</Text>
      <Text style={splashStyles.title}>Science Dots</Text>
      <View style={splashStyles.proBadge}><Text style={splashStyles.proBadgeText}>PRO</Text></View>
      <Text style={splashStyles.subtitle}>認知科学 × ドッツカード</Text>
      <ActivityIndicator size="small" color="rgba(255,255,255,0.6)" style={{ marginTop: 32 }} />
    </View>
  );
}

const splashStyles = StyleSheet.create({
  container: {
    flex: 1, backgroundColor: PRO_GOLD, justifyContent: 'center', alignItems: 'center',
  },
  dots: { fontSize: 24, color: '#FFF', letterSpacing: 4, textAlign: 'center', lineHeight: 36, marginBottom: 16, opacity: 0.8 },
  title: { fontSize: 28, fontWeight: '800', color: '#FFF', letterSpacing: 1 },
  proBadge: { backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3, marginTop: 8 },
  proBadgeText: { fontSize: 12, fontWeight: '800', color: '#FFF', letterSpacing: 2 },
  subtitle: { fontSize: 14, color: 'rgba(255,255,255,0.7)', marginTop: 12 },
});

// ============================================================
// メインアプリ
// ============================================================
function AppContent() {
  const [screen, setScreen] = useState<Screen>('home');
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [selectedDeck, setSelectedDeck] = useState<FlashCardDeck | null>(null);
  const [showMilestoneShare, setShowMilestoneShare] = useState(false);
  const [showSplash, setShowSplash] = useState(true);

  const { currentDay, streak, completedDayNumbers, todayDone, todaySessionCount, isComplete, lastSessionTime, loading, reload } =
    useHomeScreen();
  const { settings, loading: settingsLoading, save: saveSettings } = useSettings();
  const insets = useSafeAreaInsets();

  // スプラッシュ画面を1.5秒表示
  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  if (showSplash) return <SplashScreen />;

  if (loading || settingsLoading) {
    return (
      <View style={[styles.centered, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={PRO_GOLD} />
      </View>
    );
  }

  if (!settings.onboardingCompleted) {
    return (
      <OnboardingScreen
        onComplete={async (s: AppSettings) => { await saveSettings(s); await reload(); }}
      />
    );
  }

  if (screen === 'settings') {
    return (
      <SettingsScreen current={settings} currentDay={currentDay} completedDayNumbers={completedDayNumbers} onSave={saveSettings} onClose={async () => { setScreen('home'); await reload(); }} />
    );
  }

  if (screen === 'lesson') {
    return (
      <LessonScreen
        currentDay={currentDay} courseId={settings.courseId} soundEnabled={settings.soundEnabled} todaySessionCount={todaySessionCount}
        onComplete={async () => {
          setScreen('home');
          await reload();
          if (currentDay === 7) await requestReviewIfAvailable();
          if (isShareMilestoneDay(currentDay) && todaySessionCount + 1 >= 3) {
            setShowMilestoneShare(true);
          }
        }}
        onCancel={() => setScreen('home')}
      />
    );
  }

  // === 全画面表示（タブバーなし）===
  if (screen === 'flashcard-play' && selectedDeck) {
    return (
      <FlashCardPlayScreen deck={selectedDeck} soundEnabled={settings.soundEnabled}
        onComplete={() => { setSelectedDeck(null); setScreen('flashcard-list'); setActiveTab('flashcards'); }}
        onCancel={() => { setSelectedDeck(null); setScreen('flashcard-list'); setActiveTab('flashcards'); }}
      />
    );
  }

  if (screen === 'my-deck-editor') {
    return (
      <MyDeckEditorScreen
        onComplete={() => { setScreen('flashcard-list'); setActiveTab('flashcards'); }}
        onCancel={() => { setScreen('flashcard-list'); setActiveTab('flashcards'); }}
      />
    );
  }

  if (screen === 'training') {
    return <TrainingScreen currentDay={currentDay} onClose={() => { setScreen('home'); setActiveTab('home'); }} />;
  }

  if (screen === 'ans-test') {
    return <ANSAssessment onComplete={() => { setScreen('home'); setActiveTab('home'); }} onCancel={() => { setScreen('home'); setActiveTab('home'); }} />;
  }

  if (screen === 'diary') {
    const diaryEntries = buildDiaryEntries(completedDayNumbers, currentDay);
    const babyAgeLabelForDiary = settings.babyBirthDate ? ageToLabel(calcAgeMonths(settings.babyBirthDate)) : null;
    return (
      <GrowthDiary entries={diaryEntries} currentDay={currentDay} babyAgeLabel={babyAgeLabelForDiary}
        onClose={() => { setScreen('home'); setActiveTab('home'); }}
      />
    );
  }

  // --- ホーム画面 ---
  const babyAgeLabel = settings.babyBirthDate ? ageToLabel(calcAgeMonths(settings.babyBirthDate)) : null;
  const extPhase = isExtendedDay(currentDay) ? getExtendedPhase(currentDay) : null;
  const basePhase = !isComplete && !extPhase && currentDay <= TOTAL_DAYS ? getPhase(currentDay) : null;
  const phaseInfo = extPhase ? EXTENDED_PHASE_INFO[extPhase] : basePhase ? PHASE_INFO[basePhase] : null;
  const dailyMessage = extPhase
    ? getExtendedDailyMessage(currentDay, extPhase)
    : basePhase ? getDailyMessage(currentDay, basePhase) : null;
  const scienceCard = getScienceCardForDay(currentDay);
  const totalDays = EXTENDED_TOTAL_DAYS;
  const startLesson = () => { lightImpact(); setScreen('lesson'); };

  // === タブバー付きレイアウト ===
  const renderTabContent = () => {
    // フォトタブ
    if (activeTab === 'photos') {
      return <PhotoGalleryScreen onClose={() => setActiveTab('home')} />;
    }
    // カードタブ
    if (activeTab === 'flashcards') {
      return (
        <FlashCardDeckListScreen
          onSelectDeck={(deck) => { setSelectedDeck(deck); setScreen('flashcard-play'); }}
          onCreateDeck={() => setScreen('my-deck-editor')}
          onClose={() => setActiveTab('home')}
        />
      );
    }
    // 統計タブ
    if (activeTab === 'stats') {
      return <StatsScreen onClose={() => setActiveTab('home')} />;
    }

    // ホームタブ
    return (
      <>
        <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
          <View>
            <View style={styles.titleRow}>
              <Text style={styles.title}>Science Dots</Text>
              <View style={styles.proBadge}><Text style={styles.proBadgeText}>PRO</Text></View>
            </View>
            {babyAgeLabel && <Text style={styles.headerSubtitle}>{babyAgeLabel}のあかちゃん</Text>}
          </View>
          <View style={styles.headerRight}>
            <StreakBadge streak={streak} />
            <TouchableOpacity onPress={() => setScreen('settings')} style={styles.settingsButton} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Text style={styles.settingsIcon}>⚙</Text>
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <SmartResumeBanner
            currentDay={currentDay}
            todaySessionCount={todaySessionCount}
            todayDone={todayDone}
            isComplete={isComplete}
            lastSessionTime={lastSessionTime}
            onStartLesson={startLesson}
          />

          <View style={styles.calendarWrap}>
            <ProgressCalendar totalDays={totalDays} currentDay={currentDay} completedDays={completedDayNumbers} />
          </View>
          {phaseInfo && !isComplete && (
            <View style={styles.spacer}>
              <PhaseExplainer currentDay={currentDay} phaseLabel={phaseInfo.label} phaseEmoji={phaseInfo.emoji} phaseColor={phaseInfo.color} />
            </View>
          )}

          {scienceCard ? (
            <View style={styles.spacer}>
              <View style={styles.scienceCard}>
                <Text style={styles.scienceLabel}>🧠 今日のサイエンス</Text>
                <Text style={styles.scienceTitle}>{scienceCard.title}</Text>
                <Text style={styles.scienceBody}>{scienceCard.body}</Text>
                {scienceCard.source && <Text style={styles.scienceSource}>出典: {scienceCard.source}</Text>}
              </View>
            </View>
          ) : dailyMessage ? (
            <View style={styles.spacer}>
              <View style={styles.messageCard}>
                <Text style={styles.messageText}>{dailyMessage}</Text>
              </View>
            </View>
          ) : null}

          <View style={{ height: 16 }} />
        </ScrollView>
      </>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      {/* タブコンテンツ */}
      <View style={styles.tabContent}>
        {renderTabContent()}
      </View>

      {/* タブバー（常に表示） */}
      <View style={[styles.tabBar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
        <TouchableOpacity style={[styles.tabItem, activeTab === 'home' && styles.tabItemActive]} onPress={() => { setActiveTab('home'); setScreen('home'); }}>
          <Text style={[styles.tabIcon, activeTab === 'home' && styles.tabIconActive]}>🏠</Text>
          <Text style={[styles.tabLabel, activeTab === 'home' && styles.tabLabelActive]}>ホーム</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tabItem, activeTab === 'photos' && styles.tabItemActive]} onPress={() => setActiveTab('photos')}>
          <Text style={[styles.tabIcon, activeTab === 'photos' && styles.tabIconActive]}>📸</Text>
          <Text style={[styles.tabLabel, activeTab === 'photos' && styles.tabLabelActive]}>フォト</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tabItem, activeTab === 'flashcards' && styles.tabItemActive]} onPress={() => setActiveTab('flashcards')}>
          <Text style={[styles.tabIcon, activeTab === 'flashcards' && styles.tabIconActive]}>🃏</Text>
          <Text style={[styles.tabLabel, activeTab === 'flashcards' && styles.tabLabelActive]}>カード</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tabItem, activeTab === 'stats' && styles.tabItemActive]} onPress={() => setActiveTab('stats')}>
          <Text style={[styles.tabIcon, activeTab === 'stats' && styles.tabIconActive]}>📊</Text>
          <Text style={[styles.tabLabel, activeTab === 'stats' && styles.tabLabelActive]}>統計</Text>
        </TouchableOpacity>
      </View>

      {/* マイルストーンシェアオーバーレイ */}
      {showMilestoneShare && (
        <MilestoneShareCard currentDay={currentDay} streak={streak} babyAgeLabel={babyAgeLabel}
          onClose={() => setShowMilestoneShare(false)}
        />
      )}
    </View>
  );
}

function ReferralPrompt() {
  const handleShare = async () => {
    try {
      await Share.share({
        message: '赤ちゃんの数の感覚を育てる知育アプリ「Science Dots」を使っています。\n\n認知科学に基づいたドッツカード学習が、1回40秒・完全無料で始められます。\n\n#ScienceDots #知育 #赤ちゃん',
      });
    } catch (_) {}
  };

  return (
    <TouchableOpacity style={referralStyles.container} onPress={handleShare} activeOpacity={0.85}>
      <Text style={referralStyles.emoji}>💌</Text>
      <View style={referralStyles.textArea}>
        <Text style={referralStyles.title}>お友達にシェアしませんか？</Text>
        <Text style={referralStyles.hint}>無料版のリンクを送れます</Text>
      </View>
      <Text style={referralStyles.arrow}>›</Text>
    </TouchableOpacity>
  );
}

const referralStyles = StyleSheet.create({
  container: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 14, padding: 14, gap: 12,
    borderWidth: 1, borderColor: '#F0E6D0', borderStyle: 'dashed',
  },
  emoji: { fontSize: 24 },
  textArea: { flex: 1 },
  title: { fontSize: 14, fontWeight: '700', color: '#C88B2E' },
  hint: { fontSize: 12, color: '#AAA', marginTop: 2 },
  arrow: { fontSize: 20, color: '#CCC' },
});

export default function App() {
  return <SafeAreaProvider><AppContent /></SafeAreaProvider>;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  tabContent: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FAFAFA' },
  scroll: { paddingHorizontal: 20, paddingBottom: 8 },
  spacer: { marginTop: 12 },
  calendarWrap: { alignItems: 'center', marginTop: 16 },
  // Header — SafeArea 内ではなく独自に insets.top を加算
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingBottom: 12, paddingHorizontal: 20, backgroundColor: '#FAFAFA',
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontSize: 22, fontWeight: '700', color: '#1A1A1A' },
  proBadge: { backgroundColor: PRO_GOLD, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  proBadgeText: { fontSize: 10, fontWeight: '800', color: '#FFF', letterSpacing: 1 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  settingsButton: { padding: 8, minWidth: 44, minHeight: 44, justifyContent: 'center', alignItems: 'center' },
  settingsIcon: { fontSize: 24, color: '#888' },
  headerSubtitle: { fontSize: 12, color: '#FF8A65', fontWeight: '600', marginTop: 2 },
  // Science card
  scienceCard: {
    backgroundColor: '#FFF', borderRadius: 14, padding: 16, borderLeftWidth: 4, borderLeftColor: '#2196F3',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 1,
  },
  scienceLabel: { fontSize: 11, fontWeight: '700', color: '#2196F3', marginBottom: 6 },
  scienceTitle: { fontSize: 15, fontWeight: '700', color: '#1A1A1A', marginBottom: 6, lineHeight: 22 },
  scienceBody: { fontSize: 13, color: '#555', lineHeight: 21 },
  scienceSource: { fontSize: 11, color: '#AAA', marginTop: 6 },
  // Daily message
  messageCard: {
    backgroundColor: '#FFF', borderRadius: 14, padding: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 1,
  },
  messageText: { fontSize: 14, color: '#555', lineHeight: 22, fontWeight: '500' },
  // Photo link
  photoLink: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 14, padding: 14, gap: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 1,
  },
  photoLinkEmoji: { fontSize: 24 },
  photoLinkTextArea: { flex: 1 },
  photoLinkTitle: { fontSize: 15, fontWeight: '700', color: '#1A1A1A' },
  photoLinkHint: { fontSize: 12, color: '#AAA', marginTop: 2 },
  photoLinkArrow: { fontSize: 20, color: '#CCC' },
  // Tab bar
  tabBar: {
    flexDirection: 'row', justifyContent: 'space-around',
    borderTopWidth: 1, borderTopColor: '#E8E8E8',
    paddingTop: 10, minHeight: 60, backgroundColor: '#FAFAFA',
  },
  tabItem: { alignItems: 'center', justifyContent: 'center', paddingVertical: 6, paddingHorizontal: 20, minHeight: 44 },
  tabItemActive: {},
  tabIcon: { fontSize: 22, opacity: 1 },
  tabIconActive: {},
  tabLabel: { fontSize: 11, color: '#999', fontWeight: '600', marginTop: 4 },
  tabLabelActive: { color: PRO_GOLD, fontWeight: '800' },
});
