import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FLASH_CARD_DECKS, FlashCardDeck } from '../data/flashCardDecks';
import { getFlashcardSessionCount, getAllCustomDecks, getCustomCards, deleteCustomDeck, CustomDeckRow } from '../db/client';

interface FlashCardDeckListScreenProps {
  onSelectDeck: (deck: FlashCardDeck) => void;
  onCreateDeck?: () => void;
  onClose: () => void;
}

function renderDeckCard(
  deck: FlashCardDeck,
  sessionCounts: Record<string, number>,
  onSelectDeck: (deck: FlashCardDeck) => void,
) {
  const count = sessionCounts[deck.id] ?? 0;
  return (
    <TouchableOpacity
      key={deck.id}
      style={[styles.deckCard, { borderLeftColor: deck.color }]}
      onPress={() => onSelectDeck(deck)}
      activeOpacity={0.8}
    >
      <Text style={styles.deckEmoji}>{deck.emoji}</Text>
      <View style={styles.deckInfo}>
        <Text style={styles.deckTitle}>{deck.title}</Text>
        <Text style={styles.deckDescription}>{deck.description}</Text>
        <Text style={styles.deckMeta}>
          {deck.cards.length}枚 {count > 0 ? `・${count}回学習済み` : ''}
        </Text>
      </View>
      <Text style={styles.deckArrow}>›</Text>
    </TouchableOpacity>
  );
}

export function FlashCardDeckListScreen({ onSelectDeck, onCreateDeck, onClose }: FlashCardDeckListScreenProps) {
  const [sessionCounts, setSessionCounts] = useState<Record<string, number>>({});
  const [customDecks, setCustomDecks] = useState<{ deck: CustomDeckRow; cardCount: number }[]>([]);
  const jaDecks = FLASH_CARD_DECKS.filter((d) => d.language === 'ja');
  const enDecks = FLASH_CARD_DECKS.filter((d) => d.language === 'en');

  useEffect(() => {
    const loadCounts = async () => {
      try {
        const counts: Record<string, number> = {};
        for (const deck of FLASH_CARD_DECKS) {
          counts[deck.id] = await getFlashcardSessionCount(deck.id);
        }
        setSessionCounts(counts);

        const decks = await getAllCustomDecks();
        const withCounts = await Promise.all(decks.map(async (d) => {
          const cards = await getCustomCards(d.id);
          return { deck: d, cardCount: cards.length };
        }));
        setCustomDecks(withCounts);
      } catch (_) {}
    };
    loadCounts();
  }, []);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose}>
          <Text style={styles.backText}>← 戻る</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>知育フラッシュカード</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.subtitle}>
          タップしてデッキを選んでください。{'\n'}
          カードが自動で順番に表示されます。
        </Text>

        <Text style={styles.sectionHeader}>🇯🇵 にほんご</Text>
        <View style={styles.deckGrid}>
          {jaDecks.map((deck) => renderDeckCard(deck, sessionCounts, onSelectDeck))}
        </View>

        <Text style={styles.sectionHeader}>🇺🇸 English</Text>
        <View style={styles.deckGrid}>
          {enDecks.map((deck) => renderDeckCard(deck, sessionCounts, onSelectDeck))}
        </View>

        {/* マイデッキ */}
        <Text style={styles.sectionHeader}>✏️ マイデッキ</Text>
        <View style={styles.deckGrid}>
          {customDecks.map(({ deck, cardCount }) => (
            <TouchableOpacity
              key={deck.id}
              style={[styles.deckCard, { borderLeftColor: '#C88B2E' }]}
              onPress={() => {
                onSelectDeck({
                  id: deck.id, title: deck.title, description: `${cardCount}枚のオリジナルカード`,
                  emoji: '✏️', color: '#C88B2E', language: 'ja', cards: [],
                });
              }}
              onLongPress={() => {
                Alert.alert(
                  `「${deck.title}」を削除`,
                  'このデッキとカードをすべて削除しますか？',
                  [
                    { text: 'キャンセル', style: 'cancel' },
                    {
                      text: '削除する', style: 'destructive',
                      onPress: async () => {
                        await deleteCustomDeck(deck.id);
                        const decks = await getAllCustomDecks();
                        const withCounts = await Promise.all(decks.map(async (d) => {
                          const cards = await getCustomCards(d.id);
                          return { deck: d, cardCount: cards.length };
                        }));
                        setCustomDecks(withCounts);
                      },
                    },
                  ],
                );
              }}
              activeOpacity={0.8}
            >
              <Text style={styles.deckEmoji}>✏️</Text>
              <View style={styles.deckInfo}>
                <Text style={styles.deckTitle}>{deck.title}</Text>
                <Text style={styles.deckDescription}>{cardCount}枚のオリジナルカード</Text>
                <Text style={styles.deckDeleteHint}>長押しで削除</Text>
              </View>
              <Text style={styles.deckArrow}>›</Text>
            </TouchableOpacity>
          ))}
          {onCreateDeck && (
            <TouchableOpacity style={styles.createDeckButton} onPress={onCreateDeck} activeOpacity={0.85}>
              <Text style={styles.createDeckText}>＋ マイデッキを作る</Text>
              <Text style={styles.createDeckHint}>写真とひらがなでオリジナルカードを作成</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.proTip}>
          <Text style={styles.proTipTitle}>Pro ヒント</Text>
          <Text style={styles.proTipBody}>
            ドッツカードと組み合わせることで、数の感覚だけでなく語彙力や認知力も同時に育てられます。
            1日1デッキ、短時間で繰り返すのが効果的です。
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    backgroundColor: '#FFF',
  },
  backText: { fontSize: 16, color: '#C88B2E', fontWeight: '600' },
  headerTitle: { fontSize: 17, fontWeight: '700', color: '#1A1A1A' },
  placeholder: { width: 60 },
  scroll: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 40 },
  subtitle: {
    fontSize: 14,
    color: '#777',
    lineHeight: 22,
    marginBottom: 20,
    textAlign: 'center',
  },
  sectionHeader: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A1A',
    marginTop: 8,
    marginBottom: 10,
    marginLeft: 2,
  },
  deckGrid: { gap: 12, marginBottom: 20 },
  deckCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 14,
    padding: 16,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  deckEmoji: { fontSize: 36, marginRight: 14 },
  deckInfo: { flex: 1 },
  deckTitle: { fontSize: 17, fontWeight: '700', color: '#1A1A1A' },  // numberOfLines={1} on Text component
  deckDescription: { fontSize: 13, color: '#777', marginTop: 2 },
  deckMeta: { fontSize: 11, color: '#AAA', marginTop: 4 },
  deckArrow: { fontSize: 24, color: '#CCC', fontWeight: '300' },
  deckDeleteHint: { fontSize: 10, color: '#CCC', marginTop: 2 },
  createDeckButton: {
    backgroundColor: '#FFF', borderRadius: 14, padding: 16, borderWidth: 1.5, borderColor: '#C88B2E', borderStyle: 'dashed', alignItems: 'center', gap: 4,
  },
  createDeckText: { fontSize: 15, fontWeight: '700', color: '#C88B2E' },
  createDeckHint: { fontSize: 12, color: '#AAA' },
  proTip: {
    backgroundColor: '#FFF8E1',
    borderRadius: 12,
    padding: 16,
    marginTop: 24,
    borderLeftWidth: 3,
    borderLeftColor: '#C88B2E',
  },
  proTipTitle: { fontSize: 13, fontWeight: '700', color: '#C88B2E', marginBottom: 6 },
  proTipBody: { fontSize: 13, color: '#5D4037', lineHeight: 21 },
});
