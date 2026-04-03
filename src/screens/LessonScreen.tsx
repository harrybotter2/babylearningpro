import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, Image, Dimensions, BackHandler } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import * as Sharing from 'expo-sharing';
import { insertPhoto } from '../db/client';
import { FlashCard } from '../components/FlashCard';
import { useLessonSession } from '../hooks/useLessonSession';
import { SESSIONS_PER_DAY } from '../hooks/useHomeScreen';
import { CourseId } from '../hooks/useLesson';
import { successFeedback } from '../utils/haptics';

const MILESTONES: Record<number, string> = {
  7: '🌱 1週間達成！',
  14: '🌿 2週間達成！',
  30: '🌳 1ヶ月達成！',
  60: '✨ 2ヶ月達成！',
  100: '🏆 100日達成！',
  150: '💎 150日達成！',
  178: '🎊 基礎課程完了！',
  208: '✖ 掛け算完了！',
  238: '👑 全課程完了！',
};

interface LessonScreenProps {
  currentDay: number;
  courseId: CourseId;
  soundEnabled: boolean;
  todaySessionCount: number;
  onComplete: () => void;
  onCancel: () => void;
}

/**
 * レッスン画面。
 * フロー: ドッツカード表示 → 完了画面。シンプルに。
 */
export function LessonScreen({
  currentDay,
  courseId,
  soundEnabled,
  todaySessionCount,
  onComplete,
  onCancel,
}: LessonScreenProps) {
  const [completed, setCompleted] = useState(false);
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [photoSaved, setPhotoSaved] = useState(false);
  const insets = useSafeAreaInsets();

  // Android バックボタン対応
  useEffect(() => {
    const handler = BackHandler.addEventListener('hardwareBackPress', () => {
      if (completed) { onComplete(); } else { onCancel(); }
      return true;
    });
    return () => handler.remove();
  }, [completed, onComplete, onCancel]);

  const takePhoto = useCallback(async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('カメラの許可', 'カメラの使用を許可してください');
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        cameraType: ImagePicker.CameraType.front,
        quality: 0.8,
        allowsEditing: true,
      });
      if (result.canceled || !result.assets?.[0]) return;
      setPhotoUri(result.assets[0].uri);
      await insertPhoto(currentDay, result.assets[0].uri);
    } catch (_) {
      Alert.alert('エラー', '撮影に失敗しました');
    }
  }, [currentDay]);

  const saveToGallery = useCallback(async () => {
    if (!photoUri) return;
    try {
      const available = await Sharing.isAvailableAsync();
      if (!available) {
        Alert.alert('共有できません', 'この端末では共有機能が利用できません');
        return;
      }
      await Sharing.shareAsync(photoUri, { mimeType: 'image/jpeg' });
      setPhotoSaved(true);
    } catch (_) {
      Alert.alert('エラー', '保存に失敗しました。アプリ内には保存されています。');
    }
  }, [photoUri]);

  const { cards, handleFlashComplete } = useLessonSession({
    currentDay,
    courseId,
    soundEnabled,
    todaySessionCount,
    onComplete: () => {
      successFeedback();
      setCompleted(true);
    },
  });

  // ============================================================
  // 完了画面
  // ============================================================
  if (completed) {
    const sessionNum = todaySessionCount + 1;
    const isAllDone = sessionNum >= SESSIONS_PER_DAY;
    const milestone = isAllDone ? MILESTONES[currentDay] : null;
    const remaining = SESSIONS_PER_DAY - sessionNum;

    return (
      <View style={[styles.doneContainer, { paddingTop: insets.top }]}>
        <ScrollView contentContainerStyle={styles.doneScroll} showsVerticalScrollIndicator={false}>
          <Text style={styles.doneEmoji}>{isAllDone ? (milestone ? '🎉' : '⭐') : '✅'}</Text>
          <Text style={styles.doneTitle}>
            {isAllDone
              ? (milestone ?? `Day ${currentDay} 完了！`)
              : `${sessionNum}回目のセッション完了！`}
          </Text>
          {milestone && <Text style={styles.doneMilestone}>{milestone}</Text>}

          <Text style={styles.doneMessage}>
            {isAllDone
              ? '赤ちゃんの数の感覚がまた少し育ちました。\n明日もいっしょに続けましょう。'
              : `あと ${remaining} 回で今日の目標達成です。\n30分ほど間隔を空けると効果的です。`}
          </Text>

          {/* 記念写真 — 最後のセッション完了時のみ */}
          {isAllDone && !photoUri && (
            <TouchableOpacity style={styles.photoButton} onPress={takePhoto} activeOpacity={0.85}>
              <Text style={styles.photoEmoji}>📸</Text>
              <View style={styles.photoTextArea}>
                <Text style={styles.photoTitle}>今日の記念写真を撮る</Text>
                <Text style={styles.photoHint}>赤ちゃんと一緒にパシャリ</Text>
              </View>
            </TouchableOpacity>
          )}
          {/* 撮影後 — がんばったねフレーム付きプレビュー */}
          {isAllDone && photoUri && (
            <View style={styles.photoFrame}>
              <View style={styles.photoFrameInner}>
                <Image source={{ uri: photoUri }} style={styles.photoPreview} />
                <View style={styles.photoOverlay}>
                  <Text style={styles.overlayDay}>Day {currentDay}</Text>
                  <Text style={styles.overlayMessage}>がんばったね!</Text>
                  <Text style={styles.overlayApp}>Science Dots Pro</Text>
                </View>
              </View>
              <View style={styles.photoActions}>
                {!photoSaved ? (
                  <TouchableOpacity style={styles.saveGalleryButton} onPress={saveToGallery} activeOpacity={0.85}>
                    <Text style={styles.saveGalleryText}>保存・共有する</Text>
                  </TouchableOpacity>
                ) : (
                  <Text style={styles.savedLabel}>保存しました</Text>
                )}
                <TouchableOpacity style={styles.retakeButton} onPress={() => { setPhotoUri(null); setPhotoSaved(false); takePhoto(); }} activeOpacity={0.8}>
                  <Text style={styles.retakeText}>撮り直す</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </ScrollView>

        <View style={[styles.doneButtonArea, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          <TouchableOpacity style={styles.homeButton} onPress={onComplete} activeOpacity={0.8}>
            <Text style={styles.homeButtonText}>ホームへ戻る</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // ============================================================
  // レッスン画面
  // ============================================================
  const sessionLabel = `セッション ${todaySessionCount + 1} / ${SESSIONS_PER_DAY}`;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* ヘッダー */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onCancel} style={styles.backButton} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
          <Text style={styles.backText}>← 戻る</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.dayLabel}>Day {currentDay}</Text>
          <Text style={styles.sessionLabel}>{sessionLabel}</Text>
        </View>
        <View style={styles.placeholder} />
      </View>

      {/* ドッツカード */}
      <View style={styles.cardArea}>
        <FlashCard
          cards={cards}
          soundEnabled={soundEnabled}
          dayNumber={currentDay}
          onComplete={handleFlashComplete}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  // Header
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: '#F0F0F0',
  },
  backButton: { minWidth: 60, minHeight: 44, justifyContent: 'center' },
  backText: { fontSize: 16, color: '#C88B2E', fontWeight: '600' },
  headerCenter: { alignItems: 'center' },
  dayLabel: { fontSize: 16, fontWeight: '700', color: '#C88B2E' },
  sessionLabel: { fontSize: 12, color: '#AAA', marginTop: 2 },
  placeholder: { width: 60 },
  cardArea: { flex: 1 },
  // Done
  doneContainer: { flex: 1, backgroundColor: '#FFFBF0' },
  doneScroll: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32 },
  doneEmoji: { fontSize: 64, marginBottom: 16 },
  doneTitle: { fontSize: 24, fontWeight: '800', color: '#1A1A1A', textAlign: 'center', marginBottom: 8 },
  doneMilestone: { fontSize: 16, fontWeight: '700', color: '#C88B2E', marginBottom: 16 },
  doneMessage: { fontSize: 15, color: '#666', textAlign: 'center', lineHeight: 24 },
  doneButtonArea: { padding: 20 },
  homeButton: {
    backgroundColor: '#C88B2E', borderRadius: 16, paddingVertical: 18, alignItems: 'center',
  },
  homeButtonText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  // Photo
  photoButton: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 14,
    padding: 16, gap: 12, marginTop: 16, borderWidth: 1.5, borderColor: '#C88B2E', borderStyle: 'dashed',
  },
  photoEmoji: { fontSize: 28 },
  photoTextArea: { flex: 1 },
  photoTitle: { fontSize: 15, fontWeight: '700', color: '#C88B2E' },
  photoHint: { fontSize: 12, color: '#AAA', marginTop: 2 },
  // Photo frame preview
  photoFrame: { width: '100%', marginTop: 20, alignItems: 'center', gap: 12 },
  photoFrameInner: {
    width: Dimensions.get('window').width - 80, aspectRatio: 1,
    borderRadius: 16, overflow: 'hidden', backgroundColor: '#000',
    borderWidth: 3, borderColor: '#C88B2E',
  },
  photoPreview: { width: '100%', height: '100%' },
  photoOverlay: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: 'rgba(200, 139, 46, 0.85)', paddingVertical: 12, paddingHorizontal: 16,
    alignItems: 'center',
  },
  overlayDay: { fontSize: 12, fontWeight: '700', color: 'rgba(255,255,255,0.8)' },
  overlayMessage: { fontSize: 22, fontWeight: '800', color: '#FFF', marginVertical: 2 },
  overlayApp: { fontSize: 10, color: 'rgba(255,255,255,0.6)' },
  photoActions: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  saveGalleryButton: { backgroundColor: '#C88B2E', borderRadius: 12, paddingVertical: 12, paddingHorizontal: 24 },
  saveGalleryText: { color: '#FFF', fontSize: 14, fontWeight: '700' },
  savedLabel: { fontSize: 14, fontWeight: '600', color: '#4CAF50' },
  retakeButton: { paddingVertical: 12, paddingHorizontal: 16 },
  retakeText: { fontSize: 13, color: '#AAA', textDecorationLine: 'underline' },
});
