/**
 * Google Spreadsheet -> SVGMap レイヤー配信用 Google Apps Script
 *
 * 1. SHEET_ID を自分のスプレッドシートIDに変更
 * 2. SHEET_NAME をシート名に変更
 * 3. デプロイ > 新しいデプロイ > ウェブアプリ
 *    - 次のユーザーとして実行: 自分
 *    - アクセスできるユーザー: 全員
 * 4. /exec URL を GitHub Pages 側 config.js の citizenLayerEndpoint に貼る
 *
 * URL例:
 * https://script.google.com/macros/s/AKfycb.../exec?format=svg
 */

const SHEET_ID = 'PUT_YOUR_SPREADSHEET_ID_HERE';
const SHEET_NAME = 'posts';

const DEFAULTS = {
  iconColor: '#1e88e5',
  iconSize: 18,
  minZoom: '',
  maxZoom: '',
};

function doGet(e) {
  const format = String((e && e.parameter && e.parameter.format) || 'svg').toLowerCase();
  const rows = readRows_();

  if (format === 'json') {
    return ContentService
      .createTextOutput(JSON.stringify(rows, null, 2))
      .setMimeType(ContentService.MimeType.JSON);
  }

  if (format === 'csv') {
    return ContentService
      .createTextOutput(toCsv_(rows))
      .setMimeType(ContentService.MimeType.CSV);
  }

  return ContentService
    .createTextOutput(buildSvg_(rows))
    .setMimeType(ContentService.MimeType.XML);
}

function readRows_() {
  const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(SHEET_NAME);
  if (!sheet) throw new Error(`Sheet not found: ${SHEET_NAME}`);

  const values = sheet.getDataRange().getValues();
  if (values.length < 2) return [];

  const headers = values[0].map(h => normalizeHeader_(h));
  const rows = [];

  for (let r = 1; r < values.length; r++) {
    const obj = {};
    for (let c = 0; c < headers.length; c++) {
      obj[headers[c]] = values[r][c];
    }

    const lat = Number(obj.lat || obj.latitude || obj.緯度);
    const lng = Number(obj.lng || obj.lon || obj.longitude || obj.経度);
    const visible = String(obj.visible ?? obj.表示 ?? 'TRUE').toUpperCase();

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;
    if (visible === 'FALSE' || visible === '0' || visible === 'NO') continue;

    rows.push({
      id: String(obj.id || obj.ID || `post-${r}`),
      lat,
      lng,
      title: String(obj.title || obj.name || obj.タイトル || `投稿 ${r}`),
      description: String(obj.description || obj.desc || obj.memo || obj.説明 || ''),
      category: String(obj.category || obj.カテゴリ || ''),
      iconColor: String(obj.iconColor || obj.color || obj.色 || DEFAULTS.iconColor),
      iconSize: Number(obj.iconSize || obj.size || DEFAULTS.iconSize),
      link: String(obj.link || obj.url || obj.URL || ''),
      image: String(obj.image || obj.imageUrl || obj.image_url || obj.画像 || ''),
      updatedAt: obj.updatedAt || obj.timestamp || obj.更新日時 || obj.タイムスタンプ || '',
    });
  }

  return rows;
}

function buildSvg_(rows) {
  const symbols = `
  <defs>
    <g id="pin">
      <path d="M0,-18 C-8,-18 -14,-12 -14,-4 C-14,8 0,18 0,18 C0,18 14,8 14,-4 C14,-12 8,-18 0,-18 Z"/>
      <circle cx="0" cy="-4" r="5" fill="white" fill-opacity="0.9"/>
    </g>
  </defs>`;

  const pois = rows.map(row => {
    const x = row.lng * 100;
    const y = -row.lat * 100;
    const color = sanitizeColor_(row.iconColor);
    const size = Number.isFinite(row.iconSize) && row.iconSize > 0 ? row.iconSize : DEFAULTS.iconSize;
    const scale = size / 36;
    const metadata = buildMetadata_(row);

    return `
    <use xlink:href="#pin"
         x="${num_(x)}" y="${num_(y)}"
         transform="translate(${num_(x)} ${num_(y)}) scale(${num_(scale)}) translate(${-num_(x)} ${-num_(y)})"
         fill="${esc_(color)}"
         stroke="white"
         stroke-width="2"
         content="${esc_(row.title)}"
         xlink:title="${esc_(row.title)}"
         data-category="${esc_(row.category)}"
         data-link="${esc_(row.link)}">
      <metadata>${metadata}</metadata>
    </use>`;
  }).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg"
     xmlns:xlink="http://www.w3.org/1999/xlink"
     viewBox="-18000 -9000 36000 18000">
  <globalCoordinateSystem
    srsName="http://purl.org/crs/84"
    transform="matrix(100,0,0,-100,0,0)" />
  ${symbols}
  <g id="pois">
    ${pois}
  </g>
</svg>`;
}

function buildMetadata_(row) {
  const parts = [
    `<title>${esc_(row.title)}</title>`,
    `<description>${esc_(row.description)}</description>`,
    `<category>${esc_(row.category)}</category>`,
    `<lat>${num_(row.lat)}</lat>`,
    `<lng>${num_(row.lng)}</lng>`,
    `<link>${esc_(row.link)}</link>`,
    `<image>${esc_(row.image)}</image>`,
    `<updatedAt>${esc_(row.updatedAt)}</updatedAt>`,
  ];
  return parts.join('');
}

function normalizeHeader_(value) {
  return String(value || '').trim();
}

function esc_(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function sanitizeColor_(value) {
  const color = String(value || DEFAULTS.iconColor).trim();
  if (/^#[0-9a-fA-F]{3}([0-9a-fA-F]{3})?$/.test(color)) return color;
  if (/^[a-zA-Z]+$/.test(color)) return color;
  return DEFAULTS.iconColor;
}

function num_(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return '0';
  return String(Math.round(n * 1000000) / 1000000);
}

function toCsv_(rows) {
  const headers = ['id', 'lat', 'lng', 'title', 'description', 'category', 'iconColor', 'iconSize', 'link', 'image', 'updatedAt'];
  const lines = [headers.join(',')];
  rows.forEach(row => {
    lines.push(headers.map(h => csvCell_(row[h])).join(','));
  });
  return lines.join('\n');
}

function csvCell_(value) {
  const s = String(value ?? '');
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}
