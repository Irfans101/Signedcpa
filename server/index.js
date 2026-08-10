require('dotenv').config({ quiet: true });
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { fetchLeaderboard, getCachedLeaderboard } = require('./services/sheets');
const sampleData = require('./data/sampleData');

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 5000;
const POLL_INTERVAL_MS = Number(process.env.POLL_INTERVAL_MS) || 3000;

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
});

app.use(cors());
app.use(express.json());

let lastPayloadHash = '';
let currentData = sampleData;

function hashData(data) {
  // Ignore volatile timestamps so identical sheet rows don't re-broadcast
  const { updatedAt, ...stable } = data || {};
  return JSON.stringify(stable);
}

async function syncAndBroadcast(force = false) {
  try {
    const data = await fetchLeaderboard();
    const next = data?.agents?.length ? data : sampleData;
    const hash = hashData(next);

    if (force || hash !== lastPayloadHash) {
      lastPayloadHash = hash;
      currentData = next;
      io.emit('leaderboard:update', currentData);
      console.log(`[sync] Leaderboard updated — ${currentData.agents.length} agents`);
    }
  } catch (err) {
    console.error('[sync] Failed to fetch sheets:', err.message);
    if (!lastPayloadHash) {
      currentData = sampleData;
      lastPayloadHash = hashData(sampleData);
      io.emit('leaderboard:update', currentData);
    }
  }
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/leaderboard', (_req, res) => {
  res.json(getCachedLeaderboard() || currentData);
});

// Google Apps Script / webhook can POST here on sheet edit for instant push
app.post('/api/webhook/sheets', async (req, res) => {
  console.log('[webhook] Sheet change notification received');
  await syncAndBroadcast(true);
  res.json({ ok: true });
});

io.on('connection', (socket) => {
  console.log(`[socket] Client connected: ${socket.id}`);
  socket.emit('leaderboard:update', currentData);

  socket.on('leaderboard:refresh', async () => {
    await syncAndBroadcast(true);
  });

  socket.on('disconnect', () => {
    console.log(`[socket] Client disconnected: ${socket.id}`);
  });
});

server.listen(PORT, async () => {
  console.log(`Brainiax Leaderboard API running on http://localhost:${PORT}`);
  await syncAndBroadcast(true);
  setInterval(() => syncAndBroadcast(false), POLL_INTERVAL_MS);
});
