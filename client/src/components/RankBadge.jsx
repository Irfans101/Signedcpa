import './RankBadge.css';

function Laurel({ color }) {
  const gid = `laurel-grad-${color}`;
  return (
    <svg className="rank-badge__laurel" viewBox="0 0 80 80" aria-hidden="true">
      <defs>
        <linearGradient id={gid} x1="0%" y1="0%" x2="100%" y2="100%">
          {color === 'gold' && (
            <>
              <stop offset="0%" stopColor="#fff8c8" />
              <stop offset="40%" stopColor="#ffd700" />
              <stop offset="100%" stopColor="#7a5200" />
            </>
          )}
          {color === 'silver' && (
            <>
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="45%" stopColor="#cfd6e0" />
              <stop offset="100%" stopColor="#6d7788" />
            </>
          )}
          {color === 'bronze' && (
            <>
              <stop offset="0%" stopColor="#ffd9ad" />
              <stop offset="45%" stopColor="#cd7f32" />
              <stop offset="100%" stopColor="#6a3a12" />
            </>
          )}
        </linearGradient>
      </defs>

      {/* Left branch leaves */}
      <g fill={`url(#${gid})`}>
        <ellipse cx="22" cy="22" rx="7" ry="3.2" transform="rotate(-55 22 22)" />
        <ellipse cx="17" cy="30" rx="7.5" ry="3.2" transform="rotate(-40 17 30)" />
        <ellipse cx="15" cy="39" rx="8" ry="3.3" transform="rotate(-22 15 39)" />
        <ellipse cx="16" cy="48" rx="7.5" ry="3.2" transform="rotate(-8 16 48)" />
        <ellipse cx="20" cy="56" rx="7" ry="3" transform="rotate(10 20 56)" />
        <ellipse cx="26" cy="62" rx="6.5" ry="2.8" transform="rotate(28 26 62)" />
        <path d="M28 64c-2 1-4 2-6 2 3 1 6 1 9 0-1-1-2-1-3-2z" opacity="0.9" />
      </g>

      {/* Right branch leaves */}
      <g fill={`url(#${gid})`}>
        <ellipse cx="58" cy="22" rx="7" ry="3.2" transform="rotate(55 58 22)" />
        <ellipse cx="63" cy="30" rx="7.5" ry="3.2" transform="rotate(40 63 30)" />
        <ellipse cx="65" cy="39" rx="8" ry="3.3" transform="rotate(22 65 39)" />
        <ellipse cx="64" cy="48" rx="7.5" ry="3.2" transform="rotate(8 64 48)" />
        <ellipse cx="60" cy="56" rx="7" ry="3" transform="rotate(-10 60 56)" />
        <ellipse cx="54" cy="62" rx="6.5" ry="2.8" transform="rotate(-28 54 62)" />
        <path d="M52 64c2 1 4 2 6 2-3 1-6 1-9 0 1-1 2-1 3-2z" opacity="0.9" />
      </g>

      {/* Stem / bow */}
      <path
        fill={`url(#${gid})`}
        d="M34 64c3 3 6 4 6 4s3-1 6-4c-3 1.5-4.5 2.5-6 2.5s-3-1-6-2.5z"
      />
    </svg>
  );
}

const MEDAL = {
  1: 'gold',
  2: 'silver',
  3: 'bronze',
};

export default function RankBadge({ rank }) {
  const medal = MEDAL[rank];

  if (!medal) {
    return <span className="rank-badge rank-badge--plain">{rank}</span>;
  }

  return (
    <span className={`rank-badge rank-badge--${medal}`}>
      <Laurel color={medal} />
      <span className="rank-badge__num">{rank}</span>
    </span>
  );
}
