import './ScoreGauge.css';

export default function ScoreGauge({ label, score, size = 80, showLabel = true }) {
  const radius = (size - 10) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  const getColor = (s) => {
    if (s >= 75) return 'var(--accent-green)';
    if (s >= 50) return 'var(--accent-amber)';
    if (s >= 25) return 'var(--accent-blue-light)';
    return 'var(--accent-red)';
  };

  return (
    <div className="score-gauge" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`}>
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--bg-tertiary)"
          strokeWidth="4"
        />
        {/* Score arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={getColor(score)}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          className="score-arc"
        />
      </svg>
      <div className="score-value" style={{ color: getColor(score) }}>
        {score}
      </div>
      {showLabel && label && (
        <div className="score-label">{label}</div>
      )}
    </div>
  );
}
