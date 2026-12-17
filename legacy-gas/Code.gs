/**
 * NFC キッズポイントシステム - レガシー Google Apps Script 版 (v3.1 セキュリティ・バグ修正版)
 *
 * 新しい Cloudflare Workers + D1 版へ移行するまでの暫定運用・参考用スクリプトです。
 *
 * v3.1 での主な修正点:
 * - APIキー認証を追加（Script Properties の `API_KEY` で検証）
 * - LockService による同時書き込み競合防止
 * - HTML / JS 出力の XSS エスケープ対応
 * - タイムゾーンを Asia/Tokyo (JST) で明示固定
 * - 「3日間」「7日間」の集計境界を正確な日数（今日込み3日/7日）に修正
 * - `parseInt(...) || 1` による 0/負数誤変換バグを修正
 * - GAS iframe 内でも安定する `ScriptApp.getService().getUrl()` + `target="_top"` 遷移
 * - 日別グラフの日付昇順ソートおよび欠損日の0埋め補完
 *
 * セットアップ:
 * 1. Apps Script エディタの「プロジェクトの設定 > スクリプト プロパティ」に
 *    `API_KEY` を設定してください（任意のランダム文字列）。
 * 2. iPhone ショートカットの POST JSON に `"apiKey": "<設定したキー>"` を含めるか、
 *    URLクエリ `?apiKey=<設定したキー>` を付与してください。
 *
 * @version 3.1.0
 * @license MIT
 */

const TIME_ZONE = 'Asia/Tokyo';
const SYSTEM_SHEETS = ['DEBUG', 'RESULT', 'Sheet1', 'シート1', 'DEBUG_POINTS'];

/**
 * HTMLエスケープ
 * @param {*} value
 * @returns {string}
 */
function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * JST の日付文字列 (yyyy/MM/dd) を返す
 * @param {Date} date
 * @returns {string}
 */
function formatJstDate(date) {
  return Utilities.formatDate(date, TIME_ZONE, 'yyyy/MM/dd');
}

/**
 * JST の日時文字列 (yyyy-MM-dd HH:mm:ss) を返す
 * @param {Date} date
 * @returns {string}
 */
function formatJstDateTime(date) {
  return Utilities.formatDate(date, TIME_ZONE, 'yyyy-MM-dd HH:mm:ss');
}

/**
 * JST の当日0時の Date を返す
 * @param {Date} baseDate
 * @returns {Date}
 */
function startOfJstDay(baseDate) {
  const datePart = Utilities.formatDate(baseDate, TIME_ZONE, 'yyyy-MM-dd');
  return new Date(datePart + 'T00:00:00+09:00');
}

/**
 * シート名として安全な文字列に正規化する
 * @param {string} name
 * @returns {string}
 */
function sanitizeSheetName(name) {
  const cleaned = String(name || 'unknown')
    .replace(/[\\/?*[\]:]/g, '_')
    .trim()
    .slice(0, 50);
  return cleaned || 'unknown';
}

/**
 * APIキー検証（Script Properties に API_KEY が設定されている場合のみ強制）
 * @param {Object} e
 * @param {Object} bodyData
 * @returns {boolean}
 */
function isAuthorized(e, bodyData) {
  const expectedKey = PropertiesService.getScriptProperties().getProperty('API_KEY');
  if (!expectedKey) return true;
  const queryKey = e && e.parameter ? e.parameter.apiKey || e.parameter.key : '';
  const bodyKey = bodyData && typeof bodyData === 'object' ? bodyData.apiKey : '';
  const provided = String(queryKey || bodyKey || '');
  return provided.length > 0 && provided === expectedKey;
}

/**
 * GETリクエストハンドラ
 */
function doGet(e) {
  const params = (e && e.parameter) || {};
  const action = params.action;
  const user = params.user;

  if (!isAuthorized(e, null)) {
    return HtmlService.createHtmlOutput(
      '<html><body style="font-family:sans-serif;padding:40px;text-align:center"><h1>🔒 アクセス権限が必要です</h1><p>正しい apiKey パラメータを付けてアクセスしてください。</p></body></html>'
    );
  }

  if (action === 'dashboard') {
    const apiKeyParam = params.apiKey || params.key || '';
    if (user) {
      return createUserDetail(user, apiKeyParam);
    }
    return createDashboard(apiKeyParam);
  }

  return ContentService.createTextOutput('NFC Kids Point System Legacy API v3.1 - Ready');
}

/**
 * POSTリクエストハンドラ
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    if (!lock.tryLock(10000)) {
      return jsonResponse({ status: 'error', message: '書き込みが混み合っています。再試行してください。' });
    }

    const rawText = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    const rawData = JSON.parse(rawText);

    // 二重JSON形式と通常JSON形式の両対応（オブジェクト判定を厳格化）
    let payload = rawData;
    if (rawData && typeof rawData === 'object' && !Array.isArray(rawData)) {
      const keys = Object.keys(rawData);
      if (keys.length === 1 && keys[0].trim().startsWith('{')) {
        try {
          const parsedInner = JSON.parse(keys[0]);
          if (parsedInner && typeof parsedInner === 'object' && !Array.isArray(parsedInner)) {
            payload = parsedInner;
          }
        } catch (_) {
          // 通常JSONとして続行
        }
      }
    }

    if (!isAuthorized(e, payload)) {
      return jsonResponse({ status: 'error', message: 'Unauthorized: invalid API key' });
    }

    const nfcId = String(payload.nfcId || 'unknown').trim().slice(0, 100);
    const tagName = sanitizeSheetName(payload.tagName || 'unknown');
    const parsedPoints = Number.parseInt(payload.points, 10);
    const points = Number.isNaN(parsedPoints) ? 1 : parsedPoints;

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const timestamp = new Date();

    let sheet = ss.getSheetByName(tagName);
    if (!sheet) {
      sheet = ss.insertSheet(tagName);
      sheet.appendRow(['タイムスタンプ', 'NFC ID', 'タグ名', 'ポイント']);
      sheet.getRange(1, 1, 1, 4)
        .setFontWeight('bold')
        .setBackground('#4285f4')
        .setFontColor('white');
    }

    sheet.appendRow([
      formatJstDateTime(timestamp),
      nfcId,
      tagName,
      points
    ]);

    return jsonResponse({
      status: 'success',
      message: 'ポイント記録完了',
      nfcId: nfcId,
      tagName: tagName,
      points: points,
      timestamp: timestamp.toISOString()
    });
  } catch (error) {
    console.error('POSTエラー:', error);
    return jsonResponse({
      status: 'error',
      message: error.toString(),
      timestamp: new Date().toISOString()
    });
  } finally {
    lock.releaseLock();
  }
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * 連続する日付キーを生成（欠損日を0で補完）
 */
function buildSortedDailySeries(datesMap) {
  const keys = Object.keys(datesMap).sort();
  if (keys.length === 0) return { labels: [], values: [] };

  const start = new Date(keys[0].replace(/\//g, '-') + 'T00:00:00+09:00');
  const end = new Date(keys[keys.length - 1].replace(/\//g, '-') + 'T00:00:00+09:00');
  const labels = [];
  const values = [];

  // 最大90日分に制限してグラフ過密を防止
  const maxDays = 90;
  const cursor = new Date(Math.max(start.getTime(), end.getTime() - (maxDays - 1) * 86400000));
  while (cursor.getTime() <= end.getTime()) {
    const key = formatJstDate(cursor);
    labels.push(key);
    values.push(datesMap[key] || 0);
    cursor.setTime(cursor.getTime() + 86400000);
  }
  return { labels: labels, values: values };
}

/**
 * メインダッシュボードの生成
 */
function createDashboard(apiKeyParam) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheets = ss.getSheets();
  const baseUrl = ScriptApp.getService().getUrl();
  const keyQuery = apiKeyParam ? '&apiKey=' + encodeURIComponent(apiKeyParam) : '';

  const now = new Date();
  const today = startOfJstDay(now);
  const todayStr = formatJstDate(today);
  const yesterday = new Date(today.getTime() - 1 * 86400000);
  const threeDaysStart = new Date(today.getTime() - 2 * 86400000); // 今日込みちょうど3日間
  const sevenDaysStart = new Date(today.getTime() - 6 * 86400000); // 今日込みちょうど7日間

  const chartData = [];

  sheets.forEach(function(sheet) {
    const sheetName = sheet.getName();
    if (SYSTEM_SHEETS.indexOf(sheetName) !== -1) return;

    const data = sheet.getDataRange().getValues();
    if (data.length <= 1) return;

    const dates = {};
    let totalCount = 0;
    let totalPoints = 0;
    let todayCount = 0;
    let todayPoints = 0;
    let yesterdayCount = 0;
    let yesterdayPoints = 0;
    let threeDaysCount = 0;
    let threeDaysPoints = 0;
    let weekCount = 0;
    let weekPoints = 0;

    for (let i = 1; i < data.length; i++) {
      const recordDate = new Date(data[i][0]);
      if (Number.isNaN(recordDate.getTime())) continue;
      const dateStr = formatJstDate(recordDate);
      const parsedPt = Number.parseInt(data[i][3], 10);
      const points = Number.isNaN(parsedPt) ? 1 : parsedPt;

      dates[dateStr] = (dates[dateStr] || 0) + points;
      totalCount++;
      totalPoints += points;

      if (recordDate >= today) {
        todayCount++;
        todayPoints += points;
      }
      if (recordDate >= yesterday && recordDate < today) {
        yesterdayCount++;
        yesterdayPoints += points;
      }
      if (recordDate >= threeDaysStart) {
        threeDaysCount++;
        threeDaysPoints += points;
      }
      if (recordDate >= sevenDaysStart) {
        weekCount++;
        weekPoints += points;
      }
    }

    const series = buildSortedDailySeries(dates);
    chartData.push({
      name: sheetName,
      labels: series.labels,
      values: series.values,
      total: totalCount,
      totalPoints: totalPoints,
      today: todayCount,
      todayPoints: todayPoints,
      yesterday: yesterdayCount,
      yesterdayPoints: yesterdayPoints,
      threeDays: threeDaysCount,
      threeDaysPoints: threeDaysPoints,
      week: weekCount,
      weekPoints: weekPoints,
      nfcId: String(data[1][1] || 'unknown')
    });
  });

  const sumBy = function(key) {
    return chartData.reduce(function(acc, item) { return acc + item[key]; }, 0);
  };

  const refreshUrl = baseUrl + '?action=dashboard' + keyQuery + '&t=' + now.getTime();

  const html = `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>NFC記録ダッシュボード v3.1 (Legacy)</title>
<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
<style>
*{box-sizing:border-box}
body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;padding:20px;background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);margin:0;min-height:100vh}
.dashboard-container{max-width:1400px;margin:0 auto}
h1{text-align:center;color:#fff;margin-bottom:10px;font-size:2.2em}
.header-section{text-align:center;margin-bottom:24px}
.refresh-btn{background:#fff;color:#667eea;border:none;padding:10px 26px;border-radius:25px;font-size:1em;font-weight:bold;cursor:pointer;text-decoration:none;display:inline-block}
.last-updated{color:#fff;font-size:.9em;margin-top:8px}
.summary-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:14px;margin-bottom:24px}
.stat-box{background:#fff;padding:18px;border-radius:14px;text-align:center}
.stat-number{font-size:2.2em;font-weight:bold;color:#667eea}
.stat-number.today{color:#ff6b6b}
.stat-number.yesterday{color:#ffa726}
.stat-label{color:#666;font-size:.9em;font-weight:600}
.stat-sublabel{color:#999;font-size:.75em;margin-top:3px}
.user-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:18px}
.user-tile{background:#fff;border-radius:14px;padding:18px;text-decoration:none;color:inherit;display:flex;flex-direction:column}
.user-tile-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;padding-bottom:10px;border-bottom:2px solid #f0f0f0}
.user-name{font-size:1.3em;font-weight:bold;color:#333}
.mini-stats{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-bottom:12px}
.mini-stat{text-align:center;padding:8px;background:#f8f9fa;border-radius:8px}
.mini-stat-number{font-size:1.4em;font-weight:bold;color:#667eea}
.mini-stat-number.today{color:#ff6b6b}
.mini-stat-number.yesterday{color:#ffa726}
.mini-stat-label{font-size:.75em;color:#666}
.mini-stat-sublabel{font-size:.7em;color:#999}
.chart-area{min-height:170px}
canvas{max-height:170px}
</style>
</head>
<body>
<div class="dashboard-container">
  <div class="header-section">
    <h1>📊 NFC記録ダッシュボード v3.1</h1>
    <a class="refresh-btn" href="${escapeHtml(refreshUrl)}" target="_top">🔄 更新</a>
    <div class="last-updated">最終更新: ${escapeHtml(formatJstDateTime(now))} (JST)</div>
  </div>
  <div class="summary-stats">
    <div class="stat-box"><div class="stat-number">${chartData.length}</div><div class="stat-label">登録ユーザー数</div></div>
    <div class="stat-box"><div class="stat-number">${sumBy('totalPoints')}</div><div class="stat-label">総ポイント</div><div class="stat-sublabel">${sumBy('total')}回</div></div>
    <div class="stat-box"><div class="stat-number today">${sumBy('todayPoints')}</div><div class="stat-label">本日</div><div class="stat-sublabel">${sumBy('today')}回</div></div>
    <div class="stat-box"><div class="stat-number yesterday">${sumBy('yesterdayPoints')}</div><div class="stat-label">昨日</div><div class="stat-sublabel">${sumBy('yesterday')}回</div></div>
    <div class="stat-box"><div class="stat-number">${sumBy('threeDaysPoints')}</div><div class="stat-label">直近3日間</div><div class="stat-sublabel">${sumBy('threeDays')}回</div></div>
    <div class="stat-box"><div class="stat-number">${sumBy('weekPoints')}</div><div class="stat-label">直近7日間</div><div class="stat-sublabel">${sumBy('week')}回</div></div>
  </div>
  <div class="user-grid">
    ${chartData.map(function(tag, i) {
      const detailUrl = baseUrl + '?action=dashboard&user=' + encodeURIComponent(tag.name) + keyQuery;
      return `<a class="user-tile" href="${escapeHtml(detailUrl)}" target="_top">
        <div class="user-tile-header"><div class="user-name">${escapeHtml(tag.name)} 👉</div></div>
        <div class="mini-stats">
          <div class="mini-stat"><div class="mini-stat-number">${tag.totalPoints}</div><div class="mini-stat-label">総ポイント</div><div class="mini-stat-sublabel">${tag.total}回</div></div>
          <div class="mini-stat"><div class="mini-stat-number today">${tag.todayPoints}</div><div class="mini-stat-label">本日</div><div class="mini-stat-sublabel">${tag.today}回</div></div>
          <div class="mini-stat"><div class="mini-stat-number yesterday">${tag.yesterdayPoints}</div><div class="mini-stat-label">昨日</div><div class="mini-stat-sublabel">${tag.yesterday}回</div></div>
          <div class="mini-stat"><div class="mini-stat-number">${tag.weekPoints}</div><div class="mini-stat-label">直近7日間</div><div class="mini-stat-sublabel">${tag.week}回</div></div>
        </div>
        <div class="chart-area"><canvas id="chart_${i}"></canvas></div>
      </a>`;
    }).join('')}
  </div>
</div>
<script>
const todayDate = ${JSON.stringify(todayStr)};
const chartDataArray = ${JSON.stringify(chartData).replace(/</g, '\\u003c')};
document.addEventListener('DOMContentLoaded', function() {
  chartDataArray.forEach(function(tag, index) {
    const canvas = document.getElementById('chart_' + index);
    if (!canvas) return;
    new Chart(canvas, {
      type: 'line',
      data: {
        labels: tag.labels,
        datasets: [{
          label: 'ポイント',
          data: tag.values,
          borderColor: 'rgb(102,126,234)',
          backgroundColor: 'rgba(102,126,234,0.12)',
          tension: 0.3,
          fill: true,
          pointRadius: tag.labels.map(function(l) { return l === todayDate ? 6 : 2; }),
          pointBackgroundColor: tag.labels.map(function(l) { return l === todayDate ? '#ff6b6b' : 'rgb(102,126,234)'; })
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
      }
    });
  });
});
</script>
</body>
</html>`;

  return HtmlService.createHtmlOutput(html);
}

/**
 * ユーザー詳細ページの生成
 */
function createUserDetail(userName, apiKeyParam) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const baseUrl = ScriptApp.getService().getUrl();
  const keyQuery = apiKeyParam ? '&apiKey=' + encodeURIComponent(apiKeyParam) : '';
  const backUrl = baseUrl + '?action=dashboard' + keyQuery;
  const sheet = ss.getSheetByName(userName);

  if (!sheet) {
    return HtmlService.createHtmlOutput(
      `<!DOCTYPE html><html lang="ja"><body style="padding:40px;font-family:sans-serif;text-align:center"><h1>❌ ユーザーが見つかりません</h1><h2>${escapeHtml(userName)}</h2><a href="${escapeHtml(backUrl)}" target="_top">← ダッシュボードに戻る</a></body></html>`
    );
  }

  const data = sheet.getDataRange().getValues();
  const now = new Date();
  const todayStr = formatJstDate(startOfJstDay(now));

  const hourlyData = {};
  const weekdayData = [0, 0, 0, 0, 0, 0, 0];
  const dailyData = {};
  const records = [];
  let totalPoints = 0;

  for (let i = 1; i < data.length; i++) {
    const recordDate = new Date(data[i][0]);
    if (Number.isNaN(recordDate.getTime())) continue;
    const hour = Number(Utilities.formatDate(recordDate, TIME_ZONE, 'H'));
    const weekday = Number(Utilities.formatDate(recordDate, TIME_ZONE, 'u')) % 7; // 1=Mon..7=Sun -> 0=Sun
    const dateStr = formatJstDate(recordDate);
    const parsedPt = Number.parseInt(data[i][3], 10);
    const points = Number.isNaN(parsedPt) ? 1 : parsedPt;

    hourlyData[hour] = (hourlyData[hour] || 0) + points;
    weekdayData[weekday] += points;
    dailyData[dateStr] = (dailyData[dateStr] || 0) + points;
    totalPoints += points;

    records.push({
      timestamp: formatJstDateTime(recordDate),
      tagName: String(data[i][2] || userName),
      points: points
    });
  }

  const series = buildSortedDailySeries(dailyData);
  const hours = [];
  const hourValues = [];
  for (let h = 0; h < 24; h++) {
    hours.push(h + '時');
    hourValues.push(hourlyData[h] || 0);
  }

  const recordsHtml = records.slice(-20).reverse().map(function(rec) {
    return `<tr><td>${escapeHtml(rec.timestamp)}</td><td>${escapeHtml(rec.tagName)}</td><td class="points-cell">${rec.points} pt</td></tr>`;
  }).join('');

  const refreshUrl = baseUrl + '?action=dashboard&user=' + encodeURIComponent(userName) + keyQuery + '&t=' + now.getTime();

  const html = `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(userName)} - 詳細 v3.1</title>
<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
<style>
body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;padding:20px;background:#f5f5f5;margin:0}
.header{text-align:center;margin-bottom:24px}
.total-points{font-size:2em;color:#ff6b6b;font-weight:bold;margin:10px 0}
.btn{color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none;display:inline-block;margin:6px}
.back-btn{background:#666}
.refresh-btn{background:#4285f4}
.chart-section{background:#fff;border-radius:8px;padding:20px;margin:18px auto;max-width:1000px}
.records-table{width:100%;border-collapse:collapse;margin-top:12px}
.records-table th{background:#4285f4;color:#fff;padding:10px;text-align:left}
.records-table td{padding:8px;border-bottom:1px solid #ddd}
.points-cell{color:#ff6b6b;font-weight:bold}
</style>
</head>
<body>
<div class="header">
  <h1>📋 ${escapeHtml(userName)} の詳細記録</h1>
  <div class="total-points">総ポイント: ${totalPoints} pt</div>
  <p>記録回数: ${records.length}回</p>
  <a href="${escapeHtml(backUrl)}" target="_top" class="btn back-btn">← ダッシュボードに戻る</a>
  <a href="${escapeHtml(refreshUrl)}" target="_top" class="btn refresh-btn">🔄 更新</a>
</div>
<div class="chart-section"><h3>📅 日別ポイント推移</h3><canvas id="dailyChart"></canvas></div>
<div class="chart-section"><h3>🕐 時間帯別ポイント分析</h3><canvas id="hourlyChart"></canvas></div>
<div class="chart-section"><h3>📆 曜日別ポイント統計</h3><canvas id="weekdayChart"></canvas></div>
<div class="chart-section"><h3>📝 記録履歴（最新20件）</h3>
  <table class="records-table"><tr><th>タイムスタンプ</th><th>タグ名</th><th>ポイント</th></tr>${recordsHtml}</table>
</div>
<script>
const todayDate = ${JSON.stringify(todayStr)};
const dailyLabels = ${JSON.stringify(series.labels).replace(/</g, '\\u003c')};
const dailyValues = ${JSON.stringify(series.values)};
const hours = ${JSON.stringify(hours)};
const hourValues = ${JSON.stringify(hourValues)};
const weekdayValues = ${JSON.stringify(weekdayData)};
window.addEventListener('DOMContentLoaded', function() {
  new Chart(document.getElementById('dailyChart'), {
    type: 'line',
    data: {
      labels: dailyLabels,
      datasets: [{
        label: 'ポイント',
        data: dailyValues,
        borderColor: 'rgb(66,133,244)',
        backgroundColor: 'rgba(66,133,244,0.12)',
        tension: 0.3,
        fill: true,
        pointRadius: dailyLabels.map(function(l) { return l === todayDate ? 7 : 3; }),
        pointBackgroundColor: dailyLabels.map(function(l) { return l === todayDate ? '#ff6b6b' : 'rgb(66,133,244)'; })
      }]
    },
    options: { responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } } }
  });
  new Chart(document.getElementById('hourlyChart'), {
    type: 'bar',
    data: { labels: hours, datasets: [{ label: 'ポイント', data: hourValues, backgroundColor: 'rgba(66,133,244,0.7)' }] },
    options: { responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } } }
  });
  new Chart(document.getElementById('weekdayChart'), {
    type: 'bar',
    data: { labels: ['日','月','火','水','木','金','土'], datasets: [{ label: 'ポイント', data: weekdayValues, backgroundColor: 'rgba(255,107,107,0.7)' }] },
    options: { responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } } }
  });
});
</script>
</body>
</html>`;

  return HtmlService.createHtmlOutput(html);
}
