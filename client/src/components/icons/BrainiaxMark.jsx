/** Clean Brainiax mark — blue → purple → magenta diagonal bars */
export default function BrainiaxMark({ className = '', id = 'bx' }) {
  const gradId = `${id}-grad`;

  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3CC8FF" />
          <stop offset="48%" stopColor="#6B4CFF" />
          <stop offset="100%" stopColor="#FF2DB8" />
        </linearGradient>
      </defs>

      {/* Rotated bar cluster matching the brand mark */}
      <g transform="translate(32 32) rotate(-42) translate(-32 -32)">
        {/* Top bar with notch */}
        <path
          fill={`url(#${gradId})`}
          d="M10 14h34a6 6 0 0 1 0 12H28v4H16a6 6 0 0 1 0-12h6V14H10z"
        />
        {/* Center bar */}
        <rect x="8" y="28" width="48" height="10" rx="5" fill={`url(#${gradId})`} />
        {/* Bottom bar with notch */}
        <path
          fill={`url(#${gradId})`}
          d="M20 40h34a6 6 0 0 1 0 12H48v-4H30a6 6 0 0 1 0-12h-2v4H20z"
        />
      </g>
    </svg>
  );
}
