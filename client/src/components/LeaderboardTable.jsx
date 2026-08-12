import { TrophyIcon, ShieldIcon, PenIcon, ChartIcon } from './icons/HeaderIcons';
import RankBadge from './RankBadge';
import Avatar from './Avatar';
import './LeaderboardTable.css';

const COLUMNS = [
  { key: 'agents', label: 'AGENTS', icon: null, accent: true },
  { key: 'grandTotal', label: 'GRAND TOTAL', icon: TrophyIcon },
  { key: 'd3Retainer', label: 'D3 RETAINER', icon: ShieldIcon },
  { key: 'cpaSigned', label: 'CPA SIGNED', icon: PenIcon },
  { key: 'evaluationTotal', label: 'EVALUATION TOTAL', icon: ChartIcon },
];

export default function LeaderboardTable({ agents = [] }) {
  const rows = Array.isArray(agents) ? agents : [];

  return (
    <div
      className="lb-grid"
      style={{ '--rows': Math.max(rows.length, 1) }}
    >
      <div className="lb-grid__head">
        <div className="lb-grid__head-sheen" aria-hidden="true" />
        {COLUMNS.map((col, i) => {
          const Icon = col.icon;
          return (
            <div
              key={col.key}
              className={col.accent ? 'lb-grid__th lb-grid__th--agents' : 'lb-grid__th'}
            >
              {Icon ? <Icon className="lb-grid__icon" /> : null}
              <span className="lb-grid__label">{col.label}</span>
              {i < COLUMNS.length - 1 ? (
                <>
                  <span className="lb-grid__divider" aria-hidden="true" />
                  <span className="lb-grid__sparkle lb-grid__sparkle--top" aria-hidden="true" />
                  <span className="lb-grid__sparkle lb-grid__sparkle--bot" aria-hidden="true" />
                </>
              ) : null}
            </div>
          );
        })}
      </div>

      <div className="lb-grid__body">
        {rows.length === 0 ? (
          <div className="lb-grid__empty">No agents in the sheet yet</div>
        ) : (
          rows.map((agent) => (
            <div
              key={agent.id || `${agent.rank}-${agent.name}`}
              className={`lb-grid__row lb-grid__row--rank-${Math.min(agent.rank || 99, 4)}`}
            >
              <div className="lb-grid__cell lb-grid__cell--agent">
                <div className="lb-agent">
                  <RankBadge rank={agent.rank} />
                  <Avatar
                    initials={agent.initials}
                    rank={agent.rank}
                    name={agent.name}
                  />
                  <span className="lb-agent__name" title={agent.name}>
                    {agent.name}
                  </span>
                </div>
              </div>
              <div className="lb-grid__cell">
                <span className="lb-metric">{agent.grandTotal ?? 0}</span>
              </div>
              <div className="lb-grid__cell">
                <span className="lb-metric lb-metric--text" title={agent.d3Retainer || '—'}>
                  {agent.d3Retainer || '—'}
                </span>
              </div>
              <div className="lb-grid__cell">
                <span className="lb-metric lb-metric--text" title={agent.cpaSigned || '—'}>
                  {agent.cpaSigned || '—'}
                </span>
              </div>
              <div className="lb-grid__cell">
                <span className="lb-metric">{agent.evaluationTotal ?? 0}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
