import './AmbientEffects.css';

export default function AmbientEffects() {
  return (
    <div className="ambient" aria-hidden="true">
      <div className="ambient__photo" />
      <div className="ambient__tint" />
      <div className="ambient__glow-top" />
      <div className="ambient__vignette" />
    </div>
  );
}
