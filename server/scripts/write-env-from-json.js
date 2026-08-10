const fs = require('fs');
const path = require('path');

const jsonPath = path.join(__dirname, '..', '..', 'signedleads-65ac2bbec579.json');
const envPath = path.join(__dirname, '..', '.env');
const sheetId = '1zuChTn38BlFu2_NF-F7x6Uv-iWJ96SyVe-ha5p8zOWw';

const j = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
const keyEscaped = j.private_key.replace(/\n/g, '\\n');

const env = [
  'PORT=5000',
  'CLIENT_URL=http://localhost:5173',
  'POLL_INTERVAL_MS=3000',
  '',
  `GOOGLE_SHEET_ID=${sheetId}`,
  'GOOGLE_SHEET_RANGE=Sheet2!A:F',
  `GOOGLE_SERVICE_ACCOUNT_EMAIL=${j.client_email}`,
  `GOOGLE_PRIVATE_KEY="${keyEscaped}"`,
  '',
].join('\n');

fs.writeFileSync(envPath, env);
console.log('Wrote', envPath);
console.log('Email:', j.client_email);
console.log('Sheet:', sheetId);
