const { fetchLeaderboard } = require('../server/services/sheets');

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const data = await fetchLeaderboard();
    res.status(200).json(data);
  } catch (err) {
    console.error('[api/leaderboard]', err);
    const message = err.message || 'Failed to load leaderboard';
    const hint =
      /DECODER|DECODER routines|unsupported|PEM|private key/i.test(message)
        ? 'Private key is malformed. On Vercel set GOOGLE_SERVICE_ACCOUNT_JSON to the full signedleads-*.json contents instead of GOOGLE_PRIVATE_KEY.'
        : undefined;
    res.status(500).json({ error: message, hint });
  }
};
