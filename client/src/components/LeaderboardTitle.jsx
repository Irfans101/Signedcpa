import './LeaderboardTitle.css';

export default function LeaderboardTitle() {
  return (
    <div className="lb-title">
      <img
        className="lb-title__img"
        src="/leaderboard-title.png"
        alt="LEADERBOARD"
        draggable={false}
      />
    </div>
  );
}
