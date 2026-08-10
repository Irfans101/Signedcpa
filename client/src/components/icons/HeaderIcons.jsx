/** Bright metallic gold icons for dark header columns */

function goldDefs(id) {
  return (
    <defs>
      <linearGradient id={`${id}-face`} x1="6" y1="4" x2="40" y2="44" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fff6c0" />
        <stop offset="35%" stopColor="#ffd000" />
        <stop offset="75%" stopColor="#e6b422" />
        <stop offset="100%" stopColor="#9a6b08" />
      </linearGradient>
    </defs>
  );
}

function Star({ cx, cy, r = 2.8, fill }) {
  return (
    <path
      fill={fill}
      d={`M${cx} ${cy - r}
        l${r * 0.28} ${r * 0.6} ${r * 0.7} ${r * 0.08}
        -${r * 0.5} ${r * 0.48} ${r * 0.18} ${r * 0.7}
        -${r * 0.66} -${r * 0.35} -${r * 0.66} ${r * 0.35}
        ${r * 0.18} -${r * 0.7} -${r * 0.5} -${r * 0.48}
        ${r * 0.7} -${r * 0.08}z`}
    />
  );
}

export function TrophyIcon({ className }) {
  const id = 'ico-trophy';
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      {goldDefs(id)}
      <path
        fill={`url(#${id}-face)`}
        d="M16 8h16v4.5c0 5.6-3.4 9.5-8 10.6V27h5v3H19v-3h5v-3.9c-4.6-1.1-8-5-8-10.6V8z"
      />
      <path
        fill={`url(#${id}-face)`}
        d="M16 10c-3.4.5-5.8 2.6-5.8 6s2 5.2 5.8 6V10zm16 0v12c3.8-.8 5.8-2.8 5.8-6s-2.4-5.5-5.8-6z"
      />
      <rect x="18.5" y="30" width="11" height="2.4" rx="1" fill={`url(#${id}-face)`} />
      <path fill={`url(#${id}-face)`} d="M14.5 35h19l-1.5 4.5h-16L14.5 35z" />
      <Star cx={24} cy={16} r={2.8} fill="#1a1000" />
    </svg>
  );
}

export function ShieldIcon({ className }) {
  const id = 'ico-shield';
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      {goldDefs(id)}
      <path
        fill={`url(#${id}-face)`}
        d="M24 6.5l13.5 5v10.5c0 8.4-5.3 15-13.5 18.2C15.8 37 10.5 30.4 10.5 22V11.5L24 6.5z"
      />
      <Star cx={24} cy={21.5} r={3.4} fill="#1a1000" />
    </svg>
  );
}

export function PenIcon({ className }) {
  const id = 'ico-pen';
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      {goldDefs(id)}
      <path fill={`url(#${id}-face)`} d="M30 9l9 9L21 36l-9.5 2.4L14 29 30 9z" />
      <path fill={`url(#${id}-face)`} d="M30 9l4-1.4 6.4 6.4L39 18 30 9z" opacity="0.9" />
      <path
        stroke={`url(#${id}-face)`}
        strokeWidth="2.2"
        strokeLinecap="round"
        d="M10 38c3.2-1 6.4-1 9.6 0s6.4 1 9.6 0"
      />
    </svg>
  );
}

export function ChartIcon({ className }) {
  const id = 'ico-chart';
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      {goldDefs(id)}
      <rect x="9" y="26" width="7" height="13" rx="1.4" fill={`url(#${id}-face)`} />
      <rect x="19" y="19" width="7" height="20" rx="1.4" fill={`url(#${id}-face)`} />
      <rect x="29" y="13" width="7" height="26" rx="1.4" fill={`url(#${id}-face)`} />
      <path
        stroke={`url(#${id}-face)`}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M11 24l8-6 6 3.5 11-10"
      />
      <path fill={`url(#${id}-face)`} d="M34 6.5h7.5V14l-2.1-2.1-6.6 6.6-2.1-2.1 6.6-6.6L34 6.5z" />
    </svg>
  );
}
