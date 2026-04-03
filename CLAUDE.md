# CLAUDE.md

This file provides guidance to Claude Code when working with code in this repository.

## Project Overview

**Science Dots Pro（サイエンス・ドッツ Pro）** - 認知科学 × ドッツカードメソッドの乳幼児向け知育アプリ（Pro版）。
無料版 Science Dots の体験者向け有料アップグレード版。

### 無料版からの追加機能（Pro限定）
- **知育フラッシュカード**: 日本語11デッキ + 英語6デッキ（計17デッキ）+ 毎月の季節限定デッキ
- **拡張カリキュラム**: Day 179-238（掛け算30日・割り算30日）
- **認知科学エンジン**: 適応的難易度、スビタイジング、クロスモーダル転移、数詞マッピング
- **集中維持システム**: AttentionGetter、動的ドットアニメーション、フォーカスアシスト
- **成長記録**: 学習統計、発達ベンチマーク、成長ダイアリー、ANS数量感覚テスト
- **エンゲージメント**: XP/ランクシステム、ストリークフリーズ、SNSシェア、週間レポート
- **複数プロフィール**: きょうだい個別管理
- **Pro テーマ**: ゴールドアクセントカラー (#C88B2E)

### 基本機能（無料版と共通）
- 178日間の基礎カリキュラム（認識期→等式期→抽象化期→深化期）
- 1回40秒以内のセッション（1日3回）
- 完全オフライン
- サイエンスカード（30枚）

## Tech Stack

- **Framework**: Expo SDK 55+（Managed Workflow）+ TypeScript
- **Runtime**: Node.js v22
- **Package Manager**: npm
- **Navigation**: State-based (useState) + Tab bar
- **Local DB**: expo-sqlite（進捗・設定・フラッシュカード進捗の永続化）
- **Animation**: react-native-reanimated（ドットフラッシュ、カードアニメーション）
- **Audio**: expo-speech（TTS 音声読み上げ）
- **Notifications**: expo-notifications（ローカル通知）
- **Distribution**: EAS Build（iOS/Android 同時ビルド）

## Key Concepts

- **ドット配置アルゴリズム**: 毎回ランダム配置（パターン認識ではなく量の認識を促進）
- **比率依存の難易度**: Weber の法則に基づき 1:2 → 3:4 → 5:6 の順で難易度を上げる
- **適応的難易度**: 完遂率・ストリーク・進捗速度からWeber比率を個別最適化
- **完全オフライン**: ネット不要。データ収集一切なし（プライバシー訴求ポイント）
- **挫折防止**: スキップしても罰なし。ストリークフリーズ + マイルストーンで継続を後押し
- **拡張カリキュラム**: 基礎178日を完走後、掛け算(30日)→割り算(30日)で計238日

## File Structure (Pro additions)

```
src/
├── engine/                          # 認知科学エンジン（純粋関数）
│   ├── adaptiveDifficulty.ts       # 適応的難易度調整
│   ├── attention.ts                # 注意維持システム
│   ├── crossModal.ts              # クロスモーダル転移
│   ├── streakFreeze.ts            # ストリークフリーズ
│   ├── subitizing.ts              # スビタイジング強化
│   └── xpSystem.ts               # XP/ランクシステム
├── data/
│   ├── flashCardDecks.ts          # 17デッキのフラッシュカードデータ
│   ├── extendedCurriculum.ts      # Day 179-238 の拡張カリキュラム
│   └── seasonalContent.ts         # 12ヶ月分の季節限定デッキ
├── components/                     # Pro版UIコンポーネント（20+）
├── screens/
│   ├── FlashCardDeckListScreen.tsx
│   ├── FlashCardPlayScreen.tsx
│   └── StatsScreen.tsx
└── db/
    ├── repository.ts
    └── client.ts
```

## Key Commands

```bash
npm run start       # Expo開発サーバー起動
npm run android     # Androidエミュレーター起動
npm run ios         # iOSシミュレーター起動（macOS必須）
npm run test        # テスト実行（21スイート / 257テスト）
npm run test:watch  # ウォッチモード
npx expo install    # Expo互換バージョンでパッケージ追加
npx eas build       # ストア向けビルド
```

## Rules

Global rules are installed at `~/.claude/rules/`:
- `common/` - coding style, git workflow, security, testing, performance
- `typescript/` - TypeScript-specific patterns, hooks, testing, security

## Git Workflow

```bash
git add <files>
git commit -m "type: description"
git push
```

Commit types: `feat`, `fix`, `refactor`, `docs`, `test`, `chore`
