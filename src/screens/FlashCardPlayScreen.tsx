import React, { useState, useEffect, useRef, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, Image, ActivityIndicator, BackHandler } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import * as Speech from 'expo-speech';
import { FlashCardDeck, FlashCardItem } from '../data/flashCardDecks';
import { upsertFlashcardProgress, insertFlashcardSession, getCustomCards } from '../db/client';
import { getTodayJST } from '../utils/dateUtils';
import { successFeedback } from '../utils/haptics';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const DISPLAY_TIME_MS = 1500;

interface FlashCardPlayScreenProps {
  deck: FlashCardDeck;
  soundEnabled: boolean;
  onComplete: () => void;
  onCancel: () => void;
}

export function FlashCardPlayScreen({ deck, soundEnabled, onComplete, onCancel }: FlashCardPlayScreenProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showBack, setShowBack] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [customCards, setCustomCards] = useState<FlashCardItem[] | null>(null);
  const [loading, setLoading] = useState(false);
  const startedAtRef = useRef(new Date().toISOString());
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const insets = useSafeAreaInsets();

  const isCustomDeck = deck.id.startsWith('custom_');

  // Android バックボタン
  useEffect(() => {
    const handler = BackHandler.addEventListener('hardwareBackPress', () => {
      onCancel();
      return true;
    });
    return () => handler.remove();
  }, [onCancel]);

  // カスタムデッキの場合はDBからカードを読み込み
  useEffect(() => {
    if (isCustomDeck) {
      setLoading(true);
      getCustomCards(deck.id)
        .then((rows) => {
          setCustomCards(rows.map((r) => ({
            front: r.photo_uri ?? r.name,
            back: r.name,
            reading: r.reading,
            _photoUri: r.photo_uri,
          } as FlashCardItem & { _photoUri?: string | null })));
          setLoading(false);
        })
        .catch(() => {
          setCustomCards([]);
          setLoading(false);
        });
    }
  }, [deck.id, isCustomDeck]);

  const cards = isCustomDeck ? (customCards ?? []) : deck.cards;
  const card = cards[currentIndex] as (FlashCardItem & { _photoUri?: string | null }) | undefined;

  const advance = useCallback(() => {
    setShowBack(false);
    const nextIndex = currentIndex + 1;
    if (nextIndex >= cards.length) {
      setCompleted(true);
      successFeedback();
      const completedAt = new Date().toISOString();
      insertFlashcardSession(deck.id, getTodayJST(), cards.length, startedAtRef.current, completedAt).catch(() => {});
      return;
    }
    setCurrentIndex(nextIndex);
  }, [currentIndex, cards, deck.id]);

  useEffect(() => {
    if (completed || loading || !card) return;

    let cancelled = false;

    // Show front first
    timerRef.current = setTimeout(() => {
      if (cancelled) return;
      setShowBack(true);

      // Speak the reading
      if (soundEnabled && card.reading) {
        Speech.speak(card.reading, {
          language: isCustomDeck ? 'ja' : deck.language,
          onDone: () => {
            if (cancelled) return;
            // Wait a bit then advance
            timerRef.current = setTimeout(() => {
              if (!cancelled) advance();
            }, 500);
          },
          onError: () => {
            if (cancelled) return;
            timerRef.current = setTimeout(() => {
              if (!cancelled) advance();
            }, 800);
          },
        });
      } else {
        timerRef.current = setTimeout(() => {
          if (!cancelled) advance();
        }, DISPLAY_TIME_MS);
      }

      // Record progress
      upsertFlashcardProgress(deck.id, currentIndex).catch(() => {});
    }, DISPLAY_TIME_MS);

    return () => {
      cancelled = true;
      if (timerRef.current) clearTimeout(timerRef.current);
      Speech.stop();
    };
  }, [currentIndex, completed, soundEnabled, card, advance, deck.id]);

  if (loading) {
    return (
      <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom, justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#C88B2E" />
      </View>
    );
  }

  if (!loading && cards.length === 0 && !completed) {
    return (
      <View style={[styles.celebrationContainer, { paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Text style={styles.celebrationEmoji}>{deck.emoji}</Text>
        <Text style={styles.celebrationTitle}>カードがありません</Text>
        <Text style={styles.celebrationMessage}>デッキにカードを追加してください</Text>
        <TouchableOpacity style={styles.homeButton} onPress={onCancel} activeOpacity={0.8}>
          <Text style={styles.homeButtonText}>戻る</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (completed) {
    return (
      <View style={[styles.celebrationContainer, { paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Text style={styles.celebrationEmoji}>{deck.emoji}</Text>
        <Text style={styles.celebrationTitle}>{deck.title} 完了！</Text>
        <Text style={styles.celebrationMessage}>
          {cards.length}枚のカードを学習しました
        </Text>
        <TouchableOpacity style={styles.homeButton} onPress={onComplete} activeOpacity={0.8}>
          <Text style={styles.homeButtonText}>戻る</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!card) return null;
  const hasPhoto = !!(card as any)._photoUri;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onCancel} style={styles.cancelButton} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text style={styles.cancelText}>← 戻る</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={[styles.deckLabel, { color: deck.color }]}>{deck.title}</Text>
          <Text style={styles.counterLabel}>{currentIndex + 1} / {cards.length}</Text>
        </View>
        <View style={styles.placeholderButton} />
      </View>

      <View style={styles.cardArea}>
        <Animated.View
          key={`${currentIndex}-${showBack}`}
          entering={FadeIn.duration(120)}
          exiting={FadeOut.duration(60)}
          style={styles.flashCardContainer}
        >
          {hasPhoto ? (
            <Image source={{ uri: (card as any)._photoUri }} style={styles.flashCardPhoto} />
          ) : (
            <Text style={styles.flashCardFront}>{card.front}</Text>
          )}
          {showBack && (
            <Animated.Text
              entering={FadeIn.duration(200)}
              style={styles.flashCardBack}
            >
              {card.back}
            </Animated.Text>
          )}
        </Animated.View>
      </View>

      <View style={[styles.progressFooter, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              { width: `${cards.length > 0 ? ((currentIndex + 1) / cards.length) * 100 : 0}%`, backgroundColor: deck.color },
            ]}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  cancelButton: { minWidth: 60, minHeight: 44, justifyContent: 'center' },
  cancelText: { fontSize: 16, color: '#C88B2E', fontWeight: '600' },
  headerCenter: { alignItems: 'center' },
  deckLabel: { fontSize: 15, fontWeight: '700' },
  counterLabel: { fontSize: 11, color: '#AAA', marginTop: 1 },
  placeholderButton: { width: 36 },
  cardArea: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  flashCardContainer: {
    width: SCREEN_WIDTH * 0.8,
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FAFAFA',
    borderRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  flashCardFront: { fontSize: 120, textAlign: 'center' },
  flashCardPhoto: { width: '100%', height: '70%', borderRadius: 16 },
  flashCardBack: {
    fontSize: 32,
    fontWeight: '700',
    color: '#1A1A1A',
    marginTop: 12,
  },
  progressFooter: { paddingHorizontal: 16, paddingBottom: 12 },
  progressBar: { height: 4, backgroundColor: '#E0E0E0', borderRadius: 2 },
  progressFill: { height: 4, borderRadius: 2 },
  // Celebration
  celebrationContainer: {
    flex: 1,
    backgroundColor: '#FFFBF0',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  celebrationEmoji: { fontSize: 72, marginBottom: 16 },
  celebrationTitle: { fontSize: 26, fontWeight: '700', color: '#1A1A1A', marginBottom: 8 },
  celebrationMessage: { fontSize: 16, color: '#666', marginBottom: 48, textAlign: 'center' },
  homeButton: {
    backgroundColor: '#C88B2E',
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 48,
    elevation: 4,
    shadowColor: '#C88B2E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  homeButtonText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
});
