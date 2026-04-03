import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Image, Dimensions, Modal, Alert } from 'react-native';
import * as Sharing from 'expo-sharing';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getAllPhotos, PhotoRow, getPhotoCount } from '../db/client';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const GRID_GAP = 4;
const NUM_COLS = 3;
const THUMB_SIZE = (SCREEN_WIDTH - GRID_GAP * (NUM_COLS + 1)) / NUM_COLS;

interface PhotoGalleryScreenProps {
  onClose: () => void;
}

const MILESTONE_DAYS = new Set([7, 14, 30, 50, 60, 100, 150, 178, 208, 238]);

/**
 * フォトギャラリー（Pro版限定）。
 * レッスン完了時に撮った記念写真を Day 順で一覧表示。
 * マイルストーン Day は金枠で強調。
 */
export function PhotoGalleryScreen({ onClose }: PhotoGalleryScreenProps) {
  const [photos, setPhotos] = useState<PhotoRow[]>([]);
  const [selectedPhoto, setSelectedPhoto] = useState<PhotoRow | null>(null);
  const [photoCount, setPhotoCount] = useState(0);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    const load = async () => {
      try {
        const [allPhotos, count] = await Promise.all([getAllPhotos(), getPhotoCount()]);
        setPhotos(allPhotos);
        setPhotoCount(count);
      } catch (_) {}
    };
    load();
  }, []);

  const renderItem = ({ item }: { item: PhotoRow }) => {
    const isMilestone = MILESTONE_DAYS.has(item.day_number);
    return (
      <TouchableOpacity
        style={[styles.thumbContainer, isMilestone && styles.thumbMilestone]}
        onPress={() => setSelectedPhoto(item)}
        activeOpacity={0.85}
      >
        <Image source={{ uri: item.photo_uri }} style={styles.thumb} />
        <View style={[styles.thumbOverlay, isMilestone && styles.thumbOverlayMilestone]}>
          <Text style={styles.thumbDay}>Day {item.day_number}</Text>
          <Text style={styles.thumbMessage}>がんばったね!</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      {/* ヘッダー */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.backButton} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
          <Text style={styles.backText}>← 戻る</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>成長フォト</Text>
        <Text style={styles.photoCount}>{photoCount}枚</Text>
      </View>

      {/* 写真なし */}
      {photos.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyEmoji}>📸</Text>
          <Text style={styles.emptyTitle}>まだ写真がありません</Text>
          <Text style={styles.emptyHint}>
            毎日のドッツレッスンが終わると{'\n'}
            「📸 今日の記念写真を撮る」ボタンが{'\n'}
            表示されます。{'\n\n'}
            赤ちゃんと一緒に撮った写真が{'\n'}
            Day ごとにここに並んでいきます。{'\n'}
            成長の記録としてお楽しみください。
          </Text>
          <TouchableOpacity style={styles.emptyButton} onPress={onClose} activeOpacity={0.8}>
            <Text style={styles.emptyButtonText}>ホームに戻ってレッスンを始める</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={photos}
          renderItem={renderItem}
          keyExtractor={(item) => String(item.day_number)}
          numColumns={NUM_COLS}
          contentContainerStyle={styles.grid}
          columnWrapperStyle={styles.gridRow}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* 拡大モーダル */}
      {selectedPhoto && (
        <Modal visible transparent animationType="fade" onRequestClose={() => setSelectedPhoto(null)}>
          <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setSelectedPhoto(null)}>
            <View style={styles.modalContent}>
              <View style={styles.modalFrame}>
                <Image source={{ uri: selectedPhoto.photo_uri }} style={styles.fullImage} resizeMode="cover" />
                <View style={styles.modalOverlayBanner}>
                  <Text style={styles.modalOverlayDay}>Day {selectedPhoto.day_number}</Text>
                  <Text style={styles.modalOverlayMessage}>がんばったね!</Text>
                  <Text style={styles.modalOverlayApp}>Science Dots Pro</Text>
                </View>
              </View>
              <View style={styles.modalInfo}>
                <Text style={styles.modalDate}>{formatDate(selectedPhoto.taken_at)}</Text>
                {MILESTONE_DAYS.has(selectedPhoto.day_number) && (
                  <Text style={styles.modalMilestone}>🎉 マイルストーン</Text>
                )}
              </View>
              <TouchableOpacity style={styles.modalSave} onPress={async () => {
                if (!selectedPhoto) return;
                try {
                  const available = await Sharing.isAvailableAsync();
                  if (!available) { Alert.alert('共有できません'); return; }
                  await Sharing.shareAsync(selectedPhoto.photo_uri, { mimeType: 'image/jpeg' });
                } catch (_) { Alert.alert('エラー', '保存に失敗しました'); }
              }}>
                <Text style={styles.modalSaveText}>保存・共有する</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalClose} onPress={() => setSelectedPhoto(null)}>
                <Text style={styles.modalCloseText}>閉じる</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </Modal>
      )}
    </View>
  );
}

function formatDate(isoString: string): string {
  try {
    const d = new Date(isoString);
    return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
  } catch { return ''; }
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F0F0F0', backgroundColor: '#FFF' },
  backButton: { minWidth: 60, minHeight: 44, justifyContent: 'center' },
  backText: { fontSize: 16, color: '#C88B2E', fontWeight: '600' },
  headerTitle: { fontSize: 17, fontWeight: '700', color: '#1A1A1A' },
  photoCount: { fontSize: 13, color: '#AAA', fontWeight: '600', minWidth: 60, textAlign: 'right' },
  // Grid
  grid: { padding: GRID_GAP, paddingBottom: 24 },
  gridRow: { gap: GRID_GAP, marginBottom: GRID_GAP },
  thumbContainer: { width: THUMB_SIZE, height: THUMB_SIZE, borderRadius: 8, overflow: 'hidden', backgroundColor: '#E0E0E0' },
  thumbMilestone: { borderWidth: 2, borderColor: '#C88B2E' },
  thumb: { width: '100%', height: '100%' },
  thumbOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(0,0,0,0.55)', paddingVertical: 4, alignItems: 'center' },
  thumbOverlayMilestone: { backgroundColor: 'rgba(200,139,46,0.85)' },
  thumbDay: { fontSize: 9, fontWeight: '700', color: 'rgba(255,255,255,0.8)' },
  thumbMessage: { fontSize: 10, fontWeight: '800', color: '#FFF' },
  // Empty
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32 },
  emptyEmoji: { fontSize: 56, marginBottom: 12 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#1A1A1A', marginBottom: 8 },
  emptyHint: { fontSize: 14, color: '#AAA', textAlign: 'center', lineHeight: 24 },
  emptyButton: { backgroundColor: '#C88B2E', borderRadius: 14, paddingVertical: 16, paddingHorizontal: 32, marginTop: 24 },
  emptyButtonText: { color: '#FFF', fontSize: 15, fontWeight: '700' },
  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { width: '100%', alignItems: 'center', paddingHorizontal: 16 },
  modalFrame: { width: SCREEN_WIDTH - 32, aspectRatio: 1, borderRadius: 16, overflow: 'hidden', borderWidth: 3, borderColor: '#C88B2E' },
  fullImage: { width: '100%', height: '100%' },
  modalOverlayBanner: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(200,139,46,0.85)', paddingVertical: 12, alignItems: 'center' },
  modalOverlayDay: { fontSize: 12, fontWeight: '700', color: 'rgba(255,255,255,0.8)' },
  modalOverlayMessage: { fontSize: 22, fontWeight: '800', color: '#FFF' },
  modalOverlayApp: { fontSize: 10, color: 'rgba(255,255,255,0.6)' },
  modalInfo: { alignItems: 'center', marginTop: 12, gap: 4 },
  modalDate: { fontSize: 14, color: 'rgba(255,255,255,0.7)' },
  modalMilestone: { fontSize: 14, fontWeight: '700', color: '#C88B2E', marginTop: 4 },
  modalSave: { marginTop: 20, paddingVertical: 14, paddingHorizontal: 32, backgroundColor: '#C88B2E', borderRadius: 12 },
  modalSaveText: { fontSize: 16, color: '#FFF', fontWeight: '700' },
  modalClose: { marginTop: 12, paddingVertical: 12, paddingHorizontal: 32 },
  modalCloseText: { fontSize: 15, color: 'rgba(255,255,255,0.6)' },
});
