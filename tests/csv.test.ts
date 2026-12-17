import { describe, expect, it } from 'vitest';
import { normalizeTimestampToIso, parseLegacySheetsCsv } from '../shared/csv';

describe('Legacy Google Sheets CSV parser', () => {
  it('normalizes JST spreadsheet timestamps to UTC ISO strings', () => {
    expect(normalizeTimestampToIso('2025-11-18 09:30:15')).toBe('2025-11-18T00:30:15.000Z');
    expect(normalizeTimestampToIso('2025/11/18 9:05:00')).toBe('2025-11-18T00:05:00.000Z');
    expect(normalizeTimestampToIso('2025-11-18T00:30:15.000Z')).toBe('2025-11-18T00:30:15.000Z');
  });

  it('parses legacy 4-column Google Sheets CSV and skips headers / invalid rows', () => {
    const csv = `\uFEFFタイムスタンプ,NFC ID,タグ名,ポイント
2025-11-18 09:30:15,nfc-taro-001,たろう,3
2025/11/18 14:20:00,nfc-hanako-001,"はなこ",5,宿題完了
invalid-date,nfc-x,たろう,1
2025-11-18 18:00:00,nfc-taro-001,たろう,0`;

    const res = parseLegacySheetsCsv(csv);
    expect(res.rows).toHaveLength(2);
    expect(res.skipped).toBe(2);
    expect(res.rows[0]).toEqual({
      timestamp: '2025-11-18T00:30:15.000Z',
      nfcId: 'nfc-taro-001',
      tagName: 'たろう',
      points: 3,
      note: '',
    });
    expect(res.rows[1].note).toBe('宿題完了');
    expect(res.rows[1].points).toBe(5);
  });
});
