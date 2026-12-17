# システム構成図 & API 仕様 🏗️

QUEST POINTS v4 のアーキテクチャ、データベース設計、認証・API 仕様をまとめます。

---

## 📋 全体アーキテクチャ

```mermaid
graph LR
    NFC["NFCタグ / amiibo"] --> IP["iPhone ショートカット"]
    IP -->|"POST /api/points (X-API-Key)"| Worker["Cloudflare Workers (Hono API)"]
    Browser["家族スマホ / リビングiPad (PWA)"] <-->|"JSON API + 2秒ライブ同期"| Worker
    Worker <-->|"SQL (エッジ低遅延)"| D1["Cloudflare D1 (SQLite)"]
    Worker -->|"Static Assets"| SPA["React + Vite + Tailwind v4"]
```

---

## 🔄 ポイント記録＆リアルタイム演出フロー

```mermaid
sequenceDiagram
    participant Child as 冒険者（子供）
    participant iPhone as iPhone オートメーション
    participant API as Cloudflare Workers
    participant DB as Cloudflare D1
    participant TV as リビングiPad (TVモード)

    Child->>iPhone: NFCタグをかざす
    iPhone->>API: POST /api/points (X-API-Key)
    API->>DB: INSERT point_events + レベル判定
    DB-->>API: eventId / newLevel / balance (~5ms)
    API-->>iPhone: 200 OK (約0.1秒・通知文返却)
    TV->>API: GET /api/live (1行読み取り)
    API-->>TV: latestEventId 更新検知
    TV->>TV: 紙吹雪 + 8bit効果音 / レベルアップファンファーレ！
```

---

## 🗄️ データベース設計（Cloudflare D1 / SQLite）

スキーマ定義: [migrations/0001_init.sql](../migrations/0001_init.sql)

| テーブル | 役割 | 主なカラム |
|---|---|---|
| `kids` | 冒険者（子供）マスタ | `id`, `name`, `avatar`, `color`, `sort_order` |
| `nfc_tags` | NFC タグ ID と子供の紐付け | `nfc_id`, `kid_id`, `label`, `default_points` |
| `rewards` | ご褒美ショップ商品 | `id`, `title`, `icon`, `cost`, `description`, `active` |
| `point_events` | 全ポイント獲得・消費・調整ログ | `id`, `kid_id`, `nfc_id`, `points`, `event_type`, `note`, `reward_id`, `source`, `created_at`, `undone_at` |

### 設計上のポイント
- **EXP とコイン残高の分離**:
  - 累計 EXP = `event_type != 'redeem' AND points > 0` の合計（ご褒美交換してもレベルが下がらない）
  - コイン残高 = 全有効イベントの `SUM(points)`
- **安全な取り消し（Soft Undo）**: 削除ではなく `undone_at` にタイムスタンプを記録するため、誤操作の取り消しが高速かつ安全。
- **JST 基準の正確な集計**: DB には UTC ISO-8601 で保存し、集計・グラフは常に `Asia/Tokyo (UTC+9)` で日界を計算。「3日間」「7日間」は今日を含めた正確な日数で集計し、グラフ欠損日は `0` 埋め補完します。

---

## 🔐 セキュリティ設計

| 保護対象 | 認証方式 | 設定シークレット |
|---|---|---|
| `POST /api/points` (NFC記録) | `X-API-Key` / `Bearer` / `?apiKey=`（定数時間比較）または親セッション | `API_KEY` |
| 編集・ご褒美交換・Undo・CSV入出力 | 親パスコード検証 → HMAC-SHA256 署名付き `HttpOnly` Cookie | `ADMIN_PIN`, `SESSION_SECRET` |
| ダッシュボード閲覧（任意） | 家族パスコードロック（設定時のみ有効化） | `FAMILY_PIN` |

---

## 📡 主な API エンドポイント

| Method | Path | 認証 | 説明 |
|---|---|---|---|
| `GET` | `/api/health` | 不要 | ヘルスチェック |
| `GET` | `/api/auth/status` | 不要 | 家族ロック・親ロック解除状態 |
| `POST` | `/api/auth/admin` | `ADMIN_PIN` | 親管理セッション発行 |
| `POST` | `/api/auth/family` | `FAMILY_PIN` | 家族閲覧セッション発行 |
| `GET` | `/api/dashboard` | Family | 全サマリー・冒険者一覧・ご褒美・最新ログ |
| `GET` | `/api/live` | Family | ライブ同期用（最新イベント1件のみ取得） |
| `GET` | `/api/kids/:id` | Family | 個別詳細（30日推移・時間帯別・曜日別・バッジ・履歴） |
| `POST` | `/api/points` | `API_KEY` or Admin | ポイント記録（旧 iPhone ショートカット完全互換） |
| `POST` | `/api/events/:id/undo` | Admin | 記録の取り消し |
| `POST` | `/api/rewards/:id/redeem` | Admin | ご褒美交換（コイン消費） |
| `POST` | `/api/admin/import-csv` | Admin | 旧 Google スプレッドシート CSV 一括インポート |
| `GET` | `/api/admin/export-csv` | Admin | 全履歴の CSV バックアップ出力 |
