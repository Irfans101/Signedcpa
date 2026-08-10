import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import LeaderboardTable from './components/LeaderboardTable';
import './App.css';

/** Local Express/Socket server. Empty on Vercel → uses /api/leaderboard polling. */
const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const USE_SOCKET = Boolean(API_URL);
const POLL_MS = Number(import.meta.env.VITE_POLL_MS) || 3000;

async function fetchLeaderboard() {
  const url = API_URL ? `${API_URL}/api/leaderboard` : '/api/leaderboard';
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`API ${res.status}`);
  return res.json();
}

export default function App() {
  const [data, setData] = useState(null);
  const [connected, setConnected] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    let alive = true;
    let socket;

    const apply = (payload) => {
      if (!alive || !payload) return;
      setData(payload);
      setLastUpdated(new Date());
      setConnected(true);
    };

    const poll = async () => {
      try {
        apply(await fetchLeaderboard());
      } catch (err) {
        console.error('[leaderboard]', err.message);
        if (!USE_SOCKET) setConnected(false);
      }
    };

    poll();
    const pollId = setInterval(poll, POLL_MS);

    if (USE_SOCKET) {
      socket = io(API_URL, {
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: Infinity,
        reconnectionDelay: 1000,
      });
      socket.on('connect', () => setConnected(true));
      socket.on('disconnect', () => setConnected(false));
      socket.on('leaderboard:update', apply);
    }

    return () => {
      alive = false;
      clearInterval(pollId);
      socket?.disconnect();
    };
  }, []);

  const timeLabel = lastUpdated
    ? lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    : null;

  return (
    <div className="dashboard">
      <div className="stage">
        <img
          className="stage__art"
          src="/leaderboard-bg.png"
          alt=""
          draggable={false}
        />

        <div className="stage__table-slot">
          {data?.agents?.length ? (
            <LeaderboardTable agents={data.agents} />
          ) : (
            <div className="stage__loading">
              <div className="stage__spinner" />
              <p>Loading…</p>
            </div>
          )}
        </div>

        <div
          className="stage__live"
          title={data?.source === 'google-sheets' ? 'Live from Google Sheets' : 'Sample data'}
        >
          <span className={`stage__live-dot ${connected ? 'is-live' : ''}`} />
          <span>
            {connected ? 'LIVE' : '…'}
            {timeLabel ? ` ${timeLabel}` : ''}
          </span>
        </div>
      </div>
    </div>
  );
}
