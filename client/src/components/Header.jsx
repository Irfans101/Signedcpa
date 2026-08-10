import BrainLogo from './icons/BrainLogo';
import LeaderboardTitle from './LeaderboardTitle';
import './Header.css';

export default function Header({ connected, lastUpdated, source }) {
  const timeLabel = lastUpdated
    ? lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    : null;

  return (
    <header className="lb-header">
      <div
        className="lb-header__status"
        title={source === 'google-sheets' ? 'Live from Google Sheets' : 'Sample data'}
      >
        <span className={`lb-header__dot ${connected ? 'is-live' : ''}`} />
        <span className="lb-header__status-text">
          {connected ? 'LIVE' : 'CONNECTING'}
          {timeLabel ? ` · ${timeLabel}` : ''}
        </span>
      </div>

      <div className="lb-header__brand">
        <BrainLogo id="header-brain" className="lb-header__logo" />
        <div className="lb-header__brand-text">
          <span className="lb-header__company">BRAINIAX</span>
          <span className="lb-header__company-sub">BPO</span>
        </div>
      </div>

      <div className="lb-header__titles">
        <LeaderboardTitle />

        <p className="lb-header__subtitle">TOP PERFORMERS</p>

        <div className="lb-header__underline">
          <span className="lb-header__line" />
          <div className="lb-header__stars" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((i) => (
              <svg key={i} className={`lb-header__star lb-header__star--${i}`} viewBox="0 0 24 24">
                <path d="M12 2l2.9 6.9L22 9.2l-5 4.6 1.4 7.2L12 17.8 5.6 21l1.4-7.2-5-4.6 7.1-.3L12 2z" />
              </svg>
            ))}
          </div>
          <span className="lb-header__line" />
        </div>
      </div>
    </header>
  );
}
