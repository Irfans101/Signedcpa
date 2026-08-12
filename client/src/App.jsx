import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import LeaderboardTable from './components/LeaderboardTable';
import './App.css';

/** Local Express/Socket server. Empty on Vercel → uses /api/leaderboard polling. */
const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const USE_SOCKET = Boolean(API_URL);
const POLL_MS = Number(import.meta.env.VITE_POLL_MS) || 3000;

/** Native design size of leaderboard-bg.png — stage + overlays scale together */
const DESIGN_W = 1024;
const DESIGN_H = 683;

async function fetchLeaderboard() {
  const url = API_URL ? `${API_URL}/api/leaderboard` : '/api/leaderboard';
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`API ${res.status}`);
  return res.json();
}

/**
 * Normal window/browser: CONTAIN (fit fully inside, no cropping, may letterbox).
 * True fullscreen (button pressed): fill by HEIGHT only, so the header logo
 * and footer text are never cropped — only the decorative left/right edges
 * are cropped to reach full width on wide LED/TV screens.
 */
function useCoverScale(stageRef, isFullscreen) {
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const fit = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const containScale = Math.min(vw / DESIGN_W, vh / DESIGN_H);
      // Height-locked fill keeps the top/bottom edges intact; only crop
      // horizontally, and never scale below "contain" (avoids letterboxing
      // when the screen is narrower/taller than the design).
      const scale = isFullscreen ? Math.max(vh / DESIGN_H, containScale) : containScale;
      stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
    };

    fit();
    window.addEventListener('resize', fit);
    window.addEventListener('orientationchange', fit);
    FULLSCREEN_EVENTS.forEach((evt) => document.addEventListener(evt, fit));
    window.visualViewport?.addEventListener('resize', fit);
    return () => {
      window.removeEventListener('resize', fit);
      window.removeEventListener('orientationchange', fit);
      FULLSCREEN_EVENTS.forEach((evt) => document.removeEventListener(evt, fit));
      window.visualViewport?.removeEventListener('resize', fit);
    };
  }, [stageRef, isFullscreen]);
}

/** Cross-vendor fullscreen helpers — many LED/TV boxes run older WebKit. */
function getFullscreenElement() {
  return (
    document.fullscreenElement ||
    document.webkitFullscreenElement ||
    document.mozFullScreenElement ||
    document.msFullscreenElement ||
    null
  );
}

function requestFullscreen(el) {
  const request =
    el.requestFullscreen ||
    el.webkitRequestFullscreen ||
    el.webkitRequestFullScreen ||
    el.mozRequestFullScreen ||
    el.msRequestFullscreen;
  return request?.call(el);
}

function exitFullscreen() {
  const exit =
    document.exitFullscreen ||
    document.webkitExitFullscreen ||
    document.webkitCancelFullScreen ||
    document.mozCancelFullScreen ||
    document.msExitFullscreen;
  return exit?.call(document);
}

const FULLSCREEN_EVENTS = [
  'fullscreenchange',
  'webkitfullscreenchange',
  'mozfullscreenchange',
  'MSFullscreenChange',
];

function useFullscreen(targetRef) {
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const onChange = () => {
      setIsFullscreen(Boolean(getFullscreenElement()));
    };
    FULLSCREEN_EVENTS.forEach((evt) => document.addEventListener(evt, onChange));
    return () => {
      FULLSCREEN_EVENTS.forEach((evt) => document.removeEventListener(evt, onChange));
    };
  }, []);

  const toggle = async () => {
    try {
      if (getFullscreenElement()) {
        await exitFullscreen();
      } else {
        const el = targetRef.current;
        if (el) await requestFullscreen(el);
      }
    } catch (err) {
      console.error('[fullscreen]', err.message);
    }
  };

  return { isFullscreen, toggle };
}

export default function App() {
  const shellRef = useRef(null);
  const stageRef = useRef(null);
  const [data, setData] = useState(null);
  const [connected, setConnected] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const { isFullscreen, toggle } = useFullscreen(shellRef);

  useCoverScale(stageRef, isFullscreen);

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
    <div className="dashboard" ref={shellRef}>
      <button
        type="button"
        className="stage__fs-btn"
        onClick={toggle}
        title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
        aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
      >
        {isFullscreen ? (
          <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
            <path
              fill="currentColor"
              d="M9 9H4V7h3V4h2v5zm6 0V4h2v3h3v2h-5zm0 6h5v2h-3v3h-2v-5zm-6 0v5H7v-3H4v-2h5z"
            />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
            <path
              fill="currentColor"
              d="M4 4h6v2H6v4H4V4zm10 0h6v6h-2V6h-4V4zM4 14h2v4h4v2H4v-6zm16 0v6h-6v-2h4v-4h2z"
            />
          </svg>
        )}
        <span>{isFullscreen ? 'Exit' : 'Fullscreen'}</span>
      </button>

      <div className="stage" ref={stageRef}>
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
