#!/usr/bin/env bash
set -euo pipefail

echo "⚔️  QUEST POINTS — Cloudflare Workers + D1 ワンストップデプロイ"

if ! npx wrangler whoami >/dev/null 2>&1; then
  echo "🔐 Cloudflare にログインします..."
  npx wrangler login
fi

if grep -q "00000000-0000-0000-0000-000000000000" wrangler.jsonc; then
  echo "🗄️  D1 データベース (nfc-kids-points-db) を作成します..."
  CREATE_OUT=$(npx wrangler d1 create nfc-kids-points-db 2>&1 || true)
  echo "$CREATE_OUT"
  DB_ID=$(echo "$CREATE_OUT" | grep -Eo '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}' | head -n 1 || true)
  if [ -z "$DB_ID" ]; then
    echo "ℹ️  既に同名の D1 データベースがある場合は一覧から ID を取得します..."
    DB_ID=$(npx wrangler d1 list --json | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); const m=d.find(x=>x.name==='nfc-kids-points-db'); console.log(m?m.uuid:'');")
  fi
  if [ -z "$DB_ID" ]; then
    echo "❌ database_id を取得できませんでした。wrangler.jsonc に手動で設定してください。"
    exit 1
  fi
  node -e "const fs=require('fs'); const s=fs.readFileSync('wrangler.jsonc','utf8').replace('00000000-0000-0000-0000-000000000000', process.argv[1]); fs.writeFileSync('wrangler.jsonc', s);" "$DB_ID"
  echo "✅ wrangler.jsonc の database_id を $DB_ID に更新しました"
fi

echo "📦 本番 D1 にマイグレーションを適用します..."
npm run db:migrate:remote

echo "🔑 本番シークレットを設定します（既に設定済みならスキップ可能です）"
echo "   未設定の場合は以下を順に実行してください:"
echo "   npx wrangler secret put API_KEY"
echo "   npx wrangler secret put ADMIN_PIN"
echo "   npx wrangler secret put SESSION_SECRET"

echo "🚀 ビルド & Cloudflare Workers へデプロイします..."
npm run deploy
echo "🎉 デプロイ完了！"
