import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, FlatList, Image, Alert, Dimensions, BackHandler } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { createCustomDeck, addCustomCard, getCustomCards, deleteCustomCard, CustomCardRow } from '../db/client';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface MyDeckEditorScreenProps {
  deckId?: string;
  deckTitle?: string;
  onComplete: () => void;
  onCancel: () => void;
}

/**
 * マイデッキ作成・編集画面。
 * 写真 + なまえ + よみかた（ひらがな）でカードを作成。
 */
export function MyDeckEditorScreen({ deckId, deckTitle, onComplete, onCancel }: MyDeckEditorScreenProps) {
  const [title, setTitle] = useState(deckTitle ?? '');
  const [cards, setCards] = useState<CustomCardRow[]>([]);
  const [isNew] = useState(!deckId);
  const [savedDeckId, setSavedDeckId] = useState(deckId ?? '');
  const [adding, setAdding] = useState(false);
  const [newPhotoUri, setNewPhotoUri] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [newReading, setNewReading] = useState('');
  const insets = useSafeAreaInsets();

  // Android バックボタン
  useEffect(() => {
    const handler = BackHandler.addEventListener('hardwareBackPress', () => { onCancel(); return true; });
    return () => handler.remove();
  }, [onCancel]);

  // 既存デッキのカード読み込み
  React.useEffect(() => {
    if (deckId) {
      getCustomCards(deckId).then(setCards);
    }
  }, [deckId]);

  const saveDeck = useCallback(async () => {
    if (!title.trim()) {
      Alert.alert('デッキ名を入力してください');
      return;
    }
    if (isNew) {
      const id = `custom_${Date.now()}`;
      await createCustomDeck(id, title.trim());
      setSavedDeckId(id);
    }
  }, [title, isNew]);

  const pickPhoto = useCallback(async (source: 'camera' | 'library') => {
    const { status } = source === 'camera'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('許可が必要です', source === 'camera' ? 'カメラの使用を許可してください' : '写真ライブラリへのアクセスを許可してください');
      return;
    }
    const result = source === 'camera'
      ? await ImagePicker.launchCameraAsync({ quality: 0.7, allowsEditing: true, aspect: [1, 1], cameraType: ImagePicker.CameraType.front })
      : await ImagePicker.launchImageLibraryAsync({ quality: 0.7, allowsEditing: true, aspect: [1, 1] });
    if (!result.canceled && result.assets?.[0]) {
      setNewPhotoUri(result.assets[0].uri);
    }
  }, []);

  const saveCard = useCallback(async () => {
    if (!newName.trim() || !newReading.trim()) {
      Alert.alert('なまえ と よみかた を入力してください');
      return;
    }
    let dId = savedDeckId;
    if (!dId) {
      if (!title.trim()) { Alert.alert('まずデッキ名を入力してください'); return; }
      dId = `custom_${Date.now()}`;
      await createCustomDeck(dId, title.trim());
      setSavedDeckId(dId);
    }
    await addCustomCard(dId, newPhotoUri, newName.trim(), newReading.trim(), cards.length);
    const updated = await getCustomCards(dId);
    setCards(updated);
    setNewPhotoUri(null);
    setNewName('');
    setNewReading('');
    setAdding(false);
  }, [savedDeckId, title, newPhotoUri, newName, newReading, cards.length]);

  const removeCard = useCallback(async (cardId: number) => {
    Alert.alert('カードを削除', 'このカードを削除しますか？', [
      { text: 'キャンセル', style: 'cancel' },
      {
        text: '削除', style: 'destructive',
        onPress: async () => {
          await deleteCustomCard(cardId);
          if (savedDeckId) setCards(await getCustomCards(savedDeckId));
        },
      },
    ]);
  }, [savedDeckId]);

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onCancel} style={styles.backButton}>
          <Text style={styles.backText}>キャンセル</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{isNew ? 'マイデッキ作成' : 'デッキ編集'}</Text>
        <TouchableOpacity onPress={() => { if (savedDeckId && cards.length > 0) onComplete(); else Alert.alert('カードを1枚以上追加してください'); }} style={styles.doneButton}>
          <Text style={styles.doneText}>完了</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={cards}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            {/* デッキ名 */}
            <Text style={styles.label}>デッキ名</Text>
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder="例: うちのかぞく"
              placeholderTextColor="#CCC"
              editable={isNew || !savedDeckId}
              maxLength={30}
            />

            <Text style={styles.sectionTitle}>カード ({cards.length}枚)</Text>
          </>
        }
        renderItem={({ item }) => (
          <View style={styles.cardRow}>
            {item.photo_uri ? (
              <Image source={{ uri: item.photo_uri }} style={styles.cardThumb} />
            ) : (
              <View style={[styles.cardThumb, styles.cardThumbEmpty]}>
                <Text style={styles.cardThumbText}>📷</Text>
              </View>
            )}
            <View style={styles.cardInfo}>
              <Text style={styles.cardName}>{item.name}</Text>
              <Text style={styles.cardReading}>{item.reading}</Text>
            </View>
            <TouchableOpacity onPress={() => removeCard(item.id)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Text style={styles.cardDelete}>✕</Text>
            </TouchableOpacity>
          </View>
        )}
        ListFooterComponent={
          adding ? (
            <View style={styles.addForm}>
              {/* 写真選択 */}
              <View style={styles.photoRow}>
                {newPhotoUri ? (
                  <Image source={{ uri: newPhotoUri }} style={styles.newPhotoPreview} />
                ) : (
                  <View style={[styles.newPhotoPreview, styles.newPhotoEmpty]}>
                    <Text style={styles.newPhotoText}>写真なし</Text>
                  </View>
                )}
                <View style={styles.photoBtns}>
                  <TouchableOpacity style={styles.photoPickBtn} onPress={() => pickPhoto('camera')}>
                    <Text style={styles.photoPickText}>📷 撮影</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.photoPickBtn} onPress={() => pickPhoto('library')}>
                    <Text style={styles.photoPickText}>🖼 選択</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* なまえ */}
              <Text style={styles.fieldLabel}>なまえ（表示用）</Text>
              <TextInput style={styles.input} value={newName} onChangeText={setNewName} placeholder="例: パパ" placeholderTextColor="#CCC" maxLength={20} />

              {/* よみかた */}
              <Text style={styles.fieldLabel}>よみかた（ひらがな・読み上げ用）</Text>
              <TextInput style={styles.input} value={newReading} onChangeText={setNewReading} placeholder="例: ぱぱ" placeholderTextColor="#CCC" maxLength={20} />

              <View style={styles.formActions}>
                <TouchableOpacity style={styles.saveCardBtn} onPress={saveCard}>
                  <Text style={styles.saveCardText}>カードを追加</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => { setAdding(false); setNewPhotoUri(null); setNewName(''); setNewReading(''); }}>
                  <Text style={styles.cancelAddText}>やめる</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <TouchableOpacity style={styles.addButton} onPress={() => setAdding(true)} activeOpacity={0.85}>
              <Text style={styles.addButtonText}>＋ カードを追加</Text>
            </TouchableOpacity>
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F0F0F0', backgroundColor: '#FFF' },
  backButton: { minHeight: 44, justifyContent: 'center' },
  backText: { fontSize: 15, color: '#AAA' },
  headerTitle: { fontSize: 17, fontWeight: '700', color: '#1A1A1A' },
  doneButton: { minHeight: 44, justifyContent: 'center' },
  doneText: { fontSize: 15, fontWeight: '700', color: '#C88B2E' },
  scroll: { padding: 20, paddingBottom: 40, gap: 8 },
  label: { fontSize: 13, fontWeight: '600', color: '#888', marginBottom: 4 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: '#1A1A1A', marginTop: 20, marginBottom: 8 },
  input: { backgroundColor: '#FFF', borderRadius: 12, padding: 14, fontSize: 16, color: '#1A1A1A', borderWidth: 1, borderColor: '#E0E0E0' },
  // Card list
  cardRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 12, padding: 10, gap: 12, marginBottom: 6 },
  cardThumb: { width: 50, height: 50, borderRadius: 10 },
  cardThumbEmpty: { backgroundColor: '#F5F5F5', justifyContent: 'center', alignItems: 'center' },
  cardThumbText: { fontSize: 20 },
  cardInfo: { flex: 1 },
  cardName: { fontSize: 15, fontWeight: '700', color: '#1A1A1A' },
  cardReading: { fontSize: 12, color: '#AAA', marginTop: 2 },
  cardDelete: { fontSize: 18, color: '#CCC', padding: 8 },
  // Add form
  addForm: { backgroundColor: '#FFF', borderRadius: 14, padding: 16, gap: 12, borderWidth: 1.5, borderColor: '#C88B2E' },
  photoRow: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  newPhotoPreview: { width: 80, height: 80, borderRadius: 12 },
  newPhotoEmpty: { backgroundColor: '#F5F5F5', justifyContent: 'center', alignItems: 'center' },
  newPhotoText: { fontSize: 11, color: '#CCC' },
  photoBtns: { flex: 1, gap: 8 },
  photoPickBtn: { backgroundColor: '#F5F5F5', borderRadius: 10, paddingVertical: 10, alignItems: 'center' },
  photoPickText: { fontSize: 13, fontWeight: '600', color: '#666' },
  fieldLabel: { fontSize: 12, fontWeight: '600', color: '#888' },
  formActions: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 4 },
  saveCardBtn: { backgroundColor: '#C88B2E', borderRadius: 12, paddingVertical: 14, paddingHorizontal: 24, flex: 1, alignItems: 'center' },
  saveCardText: { color: '#FFF', fontSize: 15, fontWeight: '700' },
  cancelAddText: { fontSize: 13, color: '#AAA' },
  // Add button
  addButton: { backgroundColor: '#FFF', borderRadius: 14, paddingVertical: 16, alignItems: 'center', borderWidth: 1.5, borderColor: '#E0E0E0', borderStyle: 'dashed', marginTop: 8 },
  addButtonText: { fontSize: 15, fontWeight: '700', color: '#C88B2E' },
});
