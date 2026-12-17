# KIDS POINTS — NFC キッズポイントシステム v4

NFC タグ（NTAG213 や amiibo 等）と iPhone オートメーションでポイントを管理する、**リアルタイム・キッズポイントボード**です。

v4 では従来の Google Apps Script + スプレッドシート構成から **Cloudflare Workers + D1 + React (PWA)** へ刷新し、**約 0.1 秒の爆速反映・リアルタイム通知・モダンUI・ごほうび交換・強固なセキュリティ**を実現しました。

---

## 🖥️ スクリーンショット（デモデータ表示）

| ダークモード | ライトモード |
|---|---|
| ![ダークモードダッシュボード](images/dashboard-dark.png) | ![ライトモードダッシュボード](images/dashboard-light.png) |

| メンバー詳細＆実績バッジ | ごほうび交換 |
|---|---|
| ![メンバー詳細画面](images/kid-detail.png) | ![ごほうび交換](images/reward-shop.png) |

---

## ✨ v4 の主な特徴

- **⚡ 圧倒的な反映速度 & 休止なし**: Cloudflare Workers エッジ実行 + D1 (SQLite) により、iPhone からの POST 記録が数秒 → **約 0.1 秒** に高速化。無料枠で 7 日休止もありません。
- **📱 既存の iPhone NFC オートメーション完全互換**: 送信先 URL と `X-API-Key` ヘッダを差し替えるだけで即移行可能（旧二重 JSON・通常 JSON・フォーム送信すべて対応）。amiibo 等の読み取り専用タグもそのまま使えます。
- **✨ モダン＆スタイリッシュ UI（ダーク＆ライト切替）**:
  - マットなオブシディアン（ダーク）／温かみのあるオフホワイト（ライト）＋幾何学ベクターアイコン
  - 累計ポイントに応じた **レベル＆ランク**（ルーキー → チャレンジャー → スター → エース → マスター → チャンピオン → レジェンド）
  - **使える残高** と **累計獲得（XP）** を分離（ごほうび交換してもレベルは下がりません）
  - 連続記録ストリーク＆ 10 種類の自動解除 **実績バッジ**
- **🎉 リアルタイム同期・チャイム効果音・TVモード**:
  - NFC スキャンを自動検知し、リロードなしで更新＋紙吹雪＆柔らかなチャイム音
  - リビングの iPad 等に常時表示できる **TV モード（スリープ防止 Wake Lock 対応）** 搭載
- **🎁 ごほうび交換 & 1タップ Undo**: ポイント消費・残高管理・直前操作のワンタップ取り消しに対応。
- **🔒 セキュリティ & 親向け設定画面**:
  - `X-API-Key` 認証（定数時間比較）
  - 親パスコード（`ADMIN_PIN`）による編集ロック＆ HttpOnly 署名付き Cookie セッション
  - 任意の家族閲覧ロック（`FAMILY_PIN`）
- **📊 Google スプレッドシート CSV 一括移行＆バックアップ**: 旧シートの複数 CSV をまとめて選択して重複なく一括インポート、いつでも CSV バックアップ可能。

---

## 🏗️ システム構成

```text
NFCタグ (NTAG / amiibo)
  └─▶ iPhone ショートカット (NFCオートメーション)
        └─▶ POST /api/points (X-API-Key 認証・約0.1秒)
              └─▶ Cloudflare Workers (Hono API) ──▶ Cloudflare D1 (SQLite)
                    └─▶ React + Tailwind PWA ダッシュボード (ライブ同期・効果音・紙吹雪)
```

詳細は [システム構成図](docs/system-architecture.md) をご覧ください。

---

## 🚀 クイックスタート（ローカル起動）

```bash
# 1. 依存パッケージをインストール
npm install

# 2. ローカル環境変数を作成
cp .dev.vars.example .dev.vars

# 3. ローカル D1 にテーブル作成＆デモデータ投入
npm run db:migrate:local
npm run db:seed:local

# 4. 開発サーバー起動 (http://localhost:5173)
npm run dev
```

- 初期親パスコード: `1234`（`.dev.vars` の `ADMIN_PIN` で変更可）
- テスト実行: `npm test`
- 型チェック & ビルド: `npm run build`

---

## 📚 ドキュメント

- [Cloudflare Workers + D1 デプロイガイド](docs/cloudflare-deploy.md) — 本番公開・シークレット設定・CSV 移行手順
- [iPhone NFC オートメーション設定ガイド](docs/iphone-shortcut-setup.md) — 既存ショートカットからの 2 箇所差し替え手順＆新規作成手順
- [システム構成図 & API 仕様](docs/system-architecture.md) — データモデル・認証・エンドポイント一覧
- [レガシー Google Apps Script 版 (v3.1 修正済み)](legacy-gas/Code.gs) — GAS 暫定運用向け（API キー認証・LockService・XSS 対策・JST 固定済み）

---

## 📁 ディレクトリ構成

```text
├── worker/                 # Cloudflare Workers バックエンド (Hono API・認証・D1操作)
├── src/                    # React + TypeScript + Tailwind CSS v4 フロントエンド (PWA)
├── shared/                 # 共通ロジック (RPGレベル/バッジ計算・JST日付集計・CSVパーサー)
├── migrations/             # Cloudflare D1 SQL マイグレーション (0001_init.sql)
├── scripts/                # デモデータ投入用 SQL (seed.sql)
├── tests/                  # Vitest ユニットテスト
├── docs/                   # デプロイ・iPhoneショートカット・構成ドキュメント
├── images/                 # UI スクリーンショット（架空デモデータ）
└── legacy-gas/             # 旧 Google Apps Script 版（セキュリティ＆バグ修正済みアーカイブ）
```

---

## 📄 ライセンス

MIT License — 詳細は [LICENSE](LICENSE) をご覧ください。
