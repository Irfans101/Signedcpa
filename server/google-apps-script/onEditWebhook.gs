/**
 * Google Apps Script — Instant webhook when the sheet changes
 *
 * Setup:
 * 1. Open your Google Sheet → Extensions → Apps Script
 * 2. Paste this file
 * 3. Set WEBHOOK_URL to your public API (use ngrok for local: https://xxxx.ngrok.io/api/webhook/sheets)
 * 4. Save → Triggers → Add Trigger:
 *      Function: onEditNotify
 *      Event: From spreadsheet → On edit
 * 5. Authorize the script when prompted
 *
 * Combined with server polling (every 3s), this gives near-instant updates.
 */

const WEBHOOK_URL = 'https://YOUR_SERVER_OR_NGROK/api/webhook/sheets';

function onEditNotify(e) {
  try {
    const payload = {
      sheet: e?.range?.getSheet?.()?.getName?.() || 'unknown',
      row: e?.range?.getRow?.() || null,
      col: e?.range?.getColumn?.() || null,
      at: new Date().toISOString(),
    };

    UrlFetchApp.fetch(WEBHOOK_URL, {
      method: 'post',
      contentType: 'application/json',
      payload: JSON.stringify(payload),
      muteHttpExceptions: true,
    });
  } catch (err) {
    console.error('Webhook failed:', err);
  }
}

/** Manual test from the Apps Script editor */
function testWebhook() {
  UrlFetchApp.fetch(WEBHOOK_URL, {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify({ test: true, at: new Date().toISOString() }),
    muteHttpExceptions: true,
  });
}
