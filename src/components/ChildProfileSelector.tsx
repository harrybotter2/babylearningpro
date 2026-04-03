import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';

export interface ChildProfile {
  readonly id: string;
  readonly name: string;
  readonly birthDate: string | null;
  readonly courseId: string;
  readonly createdAt: string;
}

interface ChildProfileSelectorProps {
  profiles: ChildProfile[];
  activeProfileId: string;
  onSelect: (profileId: string) => void;
  onAdd: () => void;
}

/**
 * 複数プロフィール選択UI（Pro版限定）。
 *
 * 購入動機の最強ドライバー:
 * - 第二子が生まれた → 無料版は1人分しか記録できない
 * - Pro版なら兄弟姉妹それぞれの進捗を個別に管理
 * - 「上の子は Day 120、下の子は Day 30」が一目瞭然
 *
 * ヘッダー直下に横スクロールで表示。
 */
export function ChildProfileSelector({ profiles, activeProfileId, onSelect, onAdd }: ChildProfileSelectorProps) {
  if (profiles.length <= 1) return null; // 1人なら非表示

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.container}>
      {profiles.map((profile) => {
        const isActive = profile.id === activeProfileId;
        return (
          <TouchableOpacity
            key={profile.id}
            style={[styles.profileChip, isActive && styles.profileChipActive]}
            onPress={() => onSelect(profile.id)}
            activeOpacity={0.8}
          >
            <Text style={styles.profileAvatar}>{getAvatar(profile.name)}</Text>
            <Text style={[styles.profileName, isActive && styles.profileNameActive]}>
              {profile.name}
            </Text>
          </TouchableOpacity>
        );
      })}
      <TouchableOpacity style={styles.addChip} onPress={onAdd} activeOpacity={0.8}>
        <Text style={styles.addText}>＋</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

/**
 * プロフィール追加画面用: 名前入力コンポーネント
 */
interface AddChildFormProps {
  onSave: (name: string, birthDate: string) => void;
  onCancel: () => void;
}

export function AddChildForm({ onSave, onCancel }: AddChildFormProps) {
  const [name, setName] = React.useState('');
  const [birthDate, setBirthDate] = React.useState('');

  return (
    <View style={styles.formContainer}>
      <Text style={styles.formTitle}>あかちゃんを追加</Text>
      <Text style={styles.formHint}>きょうだいそれぞれの学習進捗を個別に管理できます</Text>

      <View style={styles.formField}>
        <Text style={styles.fieldLabel}>おなまえ</Text>
        <View style={styles.fieldInput}>
          <Text style={styles.fieldInputText}>{name || 'タップして入力'}</Text>
        </View>
      </View>

      <View style={styles.formButtons}>
        <TouchableOpacity style={styles.saveButton} onPress={() => onSave(name || 'あかちゃん', birthDate)} activeOpacity={0.8}>
          <Text style={styles.saveButtonText}>追加する</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
          <Text style={styles.cancelButtonText}>キャンセル</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function getAvatar(name: string): string {
  const avatars = ['👶', '👧', '👦', '🧒', '👼'];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = ((hash << 5) - hash + name.charCodeAt(i)) | 0;
  }
  return avatars[Math.abs(hash) % avatars.length];
}

/**
 * DB テーブル名とスキーマ（client.ts の getDb で ALTER TABLE で追加）
 */
export const PROFILES_SCHEMA = `
  CREATE TABLE IF NOT EXISTS child_profiles (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL DEFAULT 'あかちゃん',
    birth_date TEXT,
    course_id TEXT NOT NULL DEFAULT '0-6M',
    created_at TEXT NOT NULL
  );
`;

const styles = StyleSheet.create({
  container: { paddingVertical: 8, paddingHorizontal: 4, gap: 8 },
  profileChip: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#F5F5F5',
    borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8, gap: 6,
  },
  profileChipActive: { backgroundColor: '#C88B2E' },
  profileAvatar: { fontSize: 18 },
  profileName: { fontSize: 13, fontWeight: '600', color: '#666' },
  profileNameActive: { color: '#FFF' },
  addChip: {
    backgroundColor: '#F5F5F5', borderRadius: 20, width: 36, height: 36,
    alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#E0E0E0', borderStyle: 'dashed',
  },
  addText: { fontSize: 18, color: '#AAA' },
  // Form
  formContainer: { backgroundColor: '#FFF', borderRadius: 16, padding: 20, gap: 16 },
  formTitle: { fontSize: 18, fontWeight: '700', color: '#1A1A1A', textAlign: 'center' },
  formHint: { fontSize: 13, color: '#888', textAlign: 'center', lineHeight: 20 },
  formField: { gap: 6 },
  fieldLabel: { fontSize: 13, fontWeight: '600', color: '#666' },
  fieldInput: { backgroundColor: '#F5F5F5', borderRadius: 10, padding: 14 },
  fieldInputText: { fontSize: 15, color: '#AAA' },
  formButtons: { gap: 8 },
  saveButton: { backgroundColor: '#C88B2E', borderRadius: 14, paddingVertical: 16, alignItems: 'center' },
  saveButtonText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  cancelButton: { alignItems: 'center', paddingVertical: 8 },
  cancelButtonText: { color: '#AAA', fontSize: 14 },
});
