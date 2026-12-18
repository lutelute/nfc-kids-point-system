-- デモ・動作確認用のサンプルデータ（架空のキャラクター名）

INSERT OR IGNORE INTO kids (id, name, avatar, color, sort_order, created_at) VALUES
  ('kid-haruto', 'はると', 'art:dino',   'emerald', 1, strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-10 days')),
  ('kid-yuna',   'ゆな',   'art:fox',    'amber',   2, strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-10 days')),
  ('kid-souta',  'そうた', 'art:rocket', 'sky',     3, strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-10 days'));

INSERT OR IGNORE INTO nfc_tags (nfc_id, kid_id, label, default_points, created_at) VALUES
  ('nfc-haruto-001', 'kid-haruto', 'ドラゴンタグ', 1, strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-10 days')),
  ('nfc-yuna-001',   'kid-yuna',   'キツネタグ',   1, strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-10 days')),
  ('nfc-souta-001',  'kid-souta',  'ロケットタグ', 1, strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-10 days'));

INSERT OR IGNORE INTO rewards (id, title, icon, cost, description, active, sort_order, created_at) VALUES
  ('rew-snack',   '好きなおやつ',       '🍦', 15, 'アイスやお菓子を1つえらべる！', 1, 1, strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-10 days')),
  ('rew-game30',  'ゲーム +30分',       '🎮', 25, 'いつものゲーム時間を30分えんちょう', 1, 2, strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-10 days')),
  ('rew-movie',   'えいが鑑賞ナイト',    '🍿', 40, '好きなアニメ・映画をみんなで観よう', 1, 3, strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-10 days')),
  ('rew-book',    '好きな本・マンガ',    '📚', 60, '本屋さんで1さつプレゼント', 1, 4, strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-10 days')),
  ('rew-outing',  'おでかけリクエスト',  '🎡', 100, '休日にいきたい場所をリクエスト！', 1, 5, strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-10 days'));

-- 過去7日分のサンプルクエスト記録（すべて架空データ）
INSERT INTO point_events (kid_id, nfc_id, tag_name, points, event_type, note, source, created_at) VALUES
  ('kid-haruto', 'nfc-haruto-001', 'はると', 3, 'earn', '朝の支度', 'nfc', strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-6 days', '-2 hours')),
  ('kid-haruto', 'nfc-haruto-001', 'はると', 5, 'earn', '宿題バッチリ', 'nfc', strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-6 days', '+4 hours')),
  ('kid-yuna',   'nfc-yuna-001',   'ゆな',   2, 'earn', 'はみがき', 'nfc', strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-6 days', '-1 hours')),
  ('kid-yuna',   'nfc-yuna-001',   'ゆな',   4, 'earn', 'お皿ならべ', 'nfc', strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-5 days', '+2 hours')),
  ('kid-souta',  'nfc-souta-001',  'そうた', 3, 'earn', 'おかたづけ', 'nfc', strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-5 days', '+3 hours')),
  ('kid-haruto', 'nfc-haruto-001', 'はると', 4, 'earn', 'お風呂そうじ', 'nfc', strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-4 days', '+1 hours')),
  ('kid-yuna',   'nfc-yuna-001',   'ゆな',   5, 'earn', 'ピアノ練習', 'nfc', strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-4 days', '+3 hours')),
  ('kid-souta',  'nfc-souta-001',  'そうた', 2, 'earn', 'くつならべ', 'nfc', strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-4 days', '+4 hours')),
  ('kid-haruto', 'nfc-haruto-001', 'はると', 10, 'earn', 'テスト100点ボーナス！', 'nfc', strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-3 days', '+2 hours')),
  ('kid-yuna',   'nfc-yuna-001',   'ゆな',   6, 'earn', '洗濯物たたみ', 'nfc', strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-3 days', '+3 hours')),
  ('kid-souta',  'nfc-souta-001',  'そうた', 5, 'earn', '音読がんばった', 'nfc', strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-3 days', '+4 hours')),
  ('kid-haruto', 'nfc-haruto-001', 'はると', 5, 'earn', '宿題完了', 'nfc', strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-2 days', '+1 hours')),
  ('kid-yuna',   'nfc-yuna-001',   'ゆな',   8, 'earn', 'カレー作りお手伝い', 'nfc', strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-2 days', '+3 hours')),
  ('kid-souta',  'nfc-souta-001',  'そうた', 4, 'earn', '早ね早おき', 'nfc', strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-2 days', '-3 hours')),
  ('kid-haruto', 'nfc-haruto-001', 'はると', 7, 'earn', '弟のめんどう', 'nfc', strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-1 days', '-1 hours')),
  ('kid-haruto', 'nfc-haruto-001', 'はると', -15, 'redeem', '🍦 好きなおやつ と交換', 'shop', strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-1 days', '+2 hours')),
  ('kid-yuna',   'nfc-yuna-001',   'ゆな',   9, 'earn', '部屋の大そうじ', 'nfc', strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-1 days', '+1 hours')),
  ('kid-souta',  'nfc-souta-001',  'そうた', 6, 'earn', '計算ドリル2ページ', 'nfc', strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-1 days', '+2 hours')),
  ('kid-haruto', 'nfc-haruto-001', 'はると', 5, 'earn', '宿題＆音読', 'nfc', strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-3 hours')),
  ('kid-yuna',   'nfc-yuna-001',   'ゆな',   4, 'earn', '食器はこび', 'nfc', strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-2 hours')),
  ('kid-souta',  'nfc-souta-001',  'そうた', 3, 'earn', 'ランドセル準備', 'nfc', strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-1 hours'));
