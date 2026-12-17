# Cloudflare Workers + D1 デプロイガイド ☁️

QUEST POINTS v4 は **Cloudflare Workers（Static Assets + Hono API）+ Cloudflare D1（SQLite）** の単一構成で動作します。
Cloudflare の無料枠で十分に収まり、**7日無操作による休止もなく**、エッジ実行により iPhone からの記録反映が **0.1〜0.3秒** で完了します。

---

## 📋 事前準備

- [Cloudflare アカウント](https://dash.cloudflare.com/)（無料プランでOK）
- Node.js 20 以上（`node -v` で確認）

---

## 🚀 1. ローカルでの動作確認

```bash
# 1. 依存パッケージをインストール
npm install

# 2. ローカル用シークレット設定ファイルを作成
cp .dev.vars.example .dev.vars

# 3. ローカル D1 にスキーマを適用
npm run db:migrate:local

# 4. （任意）デモデータを投入して画面を確認
npm run db:seed:local

# 5. 開発サーバー起動（http://localhost:5173）
npm run dev
```

ローカル初期設定：
- 親パスコード（管理ロック解除）: `1234`（`.dev.vars` の `ADMIN_PIN`）
- NFC API キー: `dev-nfc-secret-key-change-me`（`.dev.vars` の `API_KEY`）

---

## ☁️ 2. Cloudflare 本番デプロイ手順

### 簡単ワンコマンド（対話ログイン＋D1作成＋マイグレーション＋デプロイ自動実行）

```bash
./scripts/deploy-cloudflare.sh
```

初回デプロイ後、必ずシークレット（Step 4）を設定してください。手動で1ステップずつ進める場合は以下を実行します：

### Step 1: Wrangler でログイン

```bash
npx wrangler login
```

### Step 2: D1 データベースを作成

```bash
npx wrangler d1 create nfc-kids-points-db
```

出力された `database_id` を [wrangler.jsonc](../wrangler.jsonc) の `d1_databases[0].database_id` に貼り付けます：

```jsonc
"d1_databases": [
  {
    "binding": "DB",
    "database_name": "nfc-kids-points-db",
    "database_id": "<ここに取得したUUIDを貼り付け>",
    "migrations_dir": "migrations"
  }
]
```

### Step 3: 本番 D1 にテーブルを作成

```bash
npm run db:migrate:remote
```

> ※ `migrations/` にはテーブル定義（`0001_init.sql`）のみが入っているため、デモデータが本番に入ることはありません。

### Step 4: シークレット（APIキー・パスコード）を設定

本番環境では必ず以下を設定してください：

```bash
# iPhone ショートカットの X-API-Key に使うランダム文字列
npx wrangler secret put API_KEY

# 親向け管理ロック解除パスコード（例: 4〜6桁の数字）
npx wrangler secret put ADMIN_PIN

# セッション署名用シークレット（32文字以上のランダム文字列）
npx wrangler secret put SESSION_SECRET

# （任意）ダッシュボード閲覧自体にもロックをかける場合のみ設定
npx wrangler secret put FAMILY_PIN
```

### Step 5: ビルド＆デプロイ

```bash
npm run deploy
```

デプロイが完了すると `https://nfc-kids-point-system.<your-subdomain>.workers.dev` のようなURLが発行されます！

---

## 📊 3. 旧 Google スプレッドシートからのデータ移行

1. 旧 Google スプレッドシートの各お子さんシートを開く
2. 「ファイル」→「ダウンロード」→「カンマ区切り形式 (.csv)」で保存
3. 新ダッシュボードの **「管理」タブ** → 親パスコード解除 → **「Google スプレッドシート CSV 移行」** から CSV ファイルを選択してインポート
4. 同じ日時・同じポイントの重複レコードは自動でスキップされるため、安心して何度でも取り込めます

---

## 📱 4. iPhone ホーム画面にアプリとして追加（PWA）

1. iPhone の Safari でデプロイした URL を開く
2. 画面下部の共有ボタン（□↑）→「ホーム画面に追加」をタップ
3. フルスクリーンのアプリ感覚でダッシュボード・ご褒美ショップ・管理画面を利用できます
4. リビングの iPad 等では右上の **「TVモード」** をオンにすると、NFCスキャンに反応して自動でコイン演出＆ファンファーレが鳴ります！
