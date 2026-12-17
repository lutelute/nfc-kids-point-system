import type { CsvImportRow } from './types';

/**
 * RFC4180 簡易準拠の CSV 行パーサー（ダブルクォート対応）
 */
function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        current += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

/**
 * Google スプレッドシートのタイムスタンプ表記を ISO UTC 文字列へ変換する
 * 例: "2025-11-18 09:30:15", "2025/11/18 9:30:15", "2025-11-18T00:30:15.000Z"
 */
export function normalizeTimestampToIso(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // すでにタイムゾーン付きの ISO 文字列
  if (/[zZ]|[+-]\d{2}:?\d{2}$/.test(trimmed)) {
    const d = new Date(trimmed);
    return Number.isNaN(d.getTime()) ? null : d.toISOString();
  }

  // 日本語スプレッドシート形式: YYYY/MM/DD HH:mm:ss or YYYY-MM-DD HH:mm:ss -> JST(+09:00)解釈
  const match = trimmed.match(
    /^(\d{4})[/-](\d{1,2})[/-](\d{1,2})(?:[ T](\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?$/,
  );
  if (match) {
    const [, y, m, d, hh = '12', mm = '00', ss = '00'] = match;
    const iso = `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}T${hh.padStart(2, '0')}:${mm.padStart(2, '0')}:${ss.padStart(2, '0')}+09:00`;
    const parsed = new Date(iso);
    return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
  }

  const fallback = new Date(trimmed);
  return Number.isNaN(fallback.getTime()) ? null : fallback.toISOString();
}

/**
 * 旧 Google スプレッドシート (タイムスタンプ, NFC ID, タグ名, ポイント[, メモ]) の CSV を解析する
 */
export function parseLegacySheetsCsv(
  csvText: string,
  fallbackKidName?: string,
): { rows: CsvImportRow[]; skipped: number } {
  const lines = csvText
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const rows: CsvImportRow[] = [];
  let skipped = 0;

  for (let i = 0; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    if (cols.length < 3) {
      skipped++;
      continue;
    }

    // ヘッダー行スキップ
    if (
      i === 0 &&
      /タイムスタンプ|timestamp|日時|date/i.test(cols[0])
    ) {
      continue;
    }

    const iso = normalizeTimestampToIso(cols[0]);
    if (!iso) {
      skipped++;
      continue;
    }

    const nfcId = cols[1] || 'imported-csv';
    const tagName = (cols[2] || fallbackKidName || '').trim();
    const parsedPoints = Number.parseInt(cols[3] ?? '1', 10);
    const note = cols[4] ? cols[4].trim() : '';

    if (!tagName || Number.isNaN(parsedPoints) || parsedPoints === 0) {
      skipped++;
      continue;
    }

    rows.push({
      timestamp: iso,
      nfcId,
      tagName,
      points: parsedPoints,
      note,
    });
  }

  return { rows, skipped };
}
