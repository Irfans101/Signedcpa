const { GoogleAuth } = require('google-auth-library');
const sampleData = require('../data/sampleData');

let cached = null;

/** Normalize private key from .env / Vercel (quotes, escaped newlines, CRLF). */
function normalizePrivateKey(raw) {
  if (!raw) return null;
  let key = String(raw).trim();

  // Strip wrapping quotes from Vercel / copy-paste
  if (
    (key.startsWith('"') && key.endsWith('"')) ||
    (key.startsWith("'") && key.endsWith("'"))
  ) {
    key = key.slice(1, -1);
  }

  key = key
    .replace(/\\n/g, '\n')
    .replace(/\\r/g, '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .trim();

  if (!key.includes('BEGIN PRIVATE KEY')) return null;
  return key;
}

function parseServiceAccountJson(raw) {
  if (!raw) return null;
  let text = String(raw).trim();
  if (
    (text.startsWith('"') && text.endsWith('"')) ||
    (text.startsWith("'") && text.endsWith("'"))
  ) {
    text = text.slice(1, -1);
  }

  // Support base64-encoded JSON (avoids Vercel newline mangling)
  if (!text.startsWith('{')) {
    try {
      text = Buffer.from(text, 'base64').toString('utf8').trim();
    } catch {
      return null;
    }
  }

  try {
    const json = JSON.parse(text);
    const email = json.client_email;
    const key = normalizePrivateKey(json.private_key);
    if (!email || !key) return null;
    return { email, key };
  } catch {
    return null;
  }
}

function getCredentials() {
  const sheetId = process.env.GOOGLE_SHEET_ID?.trim();
  if (!sheetId) return null;

  const fromJson = parseServiceAccountJson(
    process.env.GOOGLE_SERVICE_ACCOUNT_JSON ||
      process.env.GOOGLE_SERVICE_ACCOUNT_JSON_BASE64
  );
  if (fromJson) {
    return { email: fromJson.email, key: fromJson.key, sheetId };
  }

  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim();
  const key = normalizePrivateKey(process.env.GOOGLE_PRIVATE_KEY);
  if (!email || !key) return null;

  return { email, key, sheetId };
}

function initialsFromName(name) {
  if (!name) return '??';
  const parts = String(name).trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function parseNumber(value) {
  if (value === null || value === undefined || value === '') return 0;
  const n = Number(String(value).replace(/[^0-9.-]/g, ''));
  return Number.isFinite(n) ? n : 0;
}

/**
 * Sheet layout (Brainiax Sheet2):
 * Row 1 may be a title (e.g. BRAINIAX BPO)
 * Next header row: AGENTS | Grand Total | D3 Retainer | CPA Signed | Evaluation Total | Initials?
 * Then agent rows.
 */
function findHeaderRowIndex(rows) {
  return rows.findIndex((row) => {
    const cells = (row || []).map((c) => String(c || '').trim().toLowerCase());
    const joined = cells.join(' | ');
    return (
      joined.includes('grand total') ||
      (cells.includes('agents') && joined.includes('evaluation'))
    );
  });
}

function isHeaderLikeName(name) {
  const n = name.toLowerCase();
  return n === 'agents' || n === 'agent name' || n === 'name' || n === 'brainiax bpo';
}

function mapRows(rows) {
  if (!rows || rows.length < 2) return null;

  const headerIndex = findHeaderRowIndex(rows);
  if (headerIndex < 0) return null;

  const seen = new Set();
  const agents = rows
    .slice(headerIndex + 1)
    .filter((row) => row[0] && String(row[0]).trim())
    .map((row, index) => {
      const name = String(row[0]).trim();
      const grandTotal = parseNumber(row[1]);
      const d3Retainer = row[2] != null && String(row[2]).trim() !== '' ? String(row[2]).trim() : '—';
      const cpaSigned = row[3] != null && String(row[3]).trim() !== '' ? String(row[3]).trim() : '—';
      const evaluationTotal = parseNumber(row[4]);
      const initials = row[5]
        ? String(row[5]).trim().toUpperCase().slice(0, 3)
        : initialsFromName(name);

      return {
        id: `${index}-${name.toLowerCase()}`,
        name,
        initials,
        grandTotal,
        d3Retainer,
        cpaSigned,
        evaluationTotal,
      };
    })
    .filter((agent) => !isHeaderLikeName(agent.name))
    .filter((agent) => {
      const key = agent.name.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    // Rank by Evaluation Total (highest first); tie-break by Grand Total
    .sort((a, b) => b.evaluationTotal - a.evaluationTotal || b.grandTotal - a.grandTotal)
    .map((agent, index) => ({ ...agent, rank: index + 1 }));

  if (!agents.length) return null;

  return {
    title: 'LEADERBOARD',
    subtitle: 'TOP PERFORMERS',
    company: 'BRAINIAX BPO',
    updatedAt: new Date().toISOString(),
    source: 'google-sheets',
    agents,
  };
}

async function getAccessToken(email, key) {
  const auth = new GoogleAuth({
    credentials: {
      client_email: email,
      private_key: key,
    },
    scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
  });

  const client = await auth.getClient();
  const tokenResponse = await client.getAccessToken();
  return tokenResponse?.token || tokenResponse;
}

async function fetchLeaderboard() {
  const creds = getCredentials();

  if (!creds) {
    if (!cached || cached.source !== 'sample') {
      console.log('[sheets] Credentials missing — using sample data');
      cached = { ...sampleData, source: 'sample', updatedAt: new Date().toISOString() };
    }
    return cached;
  }

  const range = process.env.GOOGLE_SHEET_RANGE || 'Sheet2!A:F';
  const token = await getAccessToken(creds.email, creds.key);
  const url =
    `https://sheets.googleapis.com/v4/spreadsheets/${creds.sheetId}/values/` +
    `${encodeURIComponent(range)}`;

  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Sheets API ${response.status}: ${body}`);
  }

  const json = await response.json();
  const mapped = mapRows(json.values);

  if (!mapped) {
    console.warn('[sheets] Empty sheet — falling back to sample data');
    cached = { ...sampleData, source: 'sample', updatedAt: new Date().toISOString() };
    return cached;
  }

  cached = mapped;
  return cached;
}

function getCachedLeaderboard() {
  return cached;
}

module.exports = {
  fetchLeaderboard,
  getCachedLeaderboard,
};
