import './Avatar.css';

export default function Avatar({ initials, rank, name }) {
  const tier = rank <= 3 ? `tier-${rank}` : 'tier-default';

  return (
    <span className={`avatar avatar--${tier}`} title={name} aria-hidden="true">
      {initials}
    </span>
  );
}
