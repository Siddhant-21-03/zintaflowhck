import './LoadingDots.css';

export default function LoadingDots({ text = 'Thinking' }) {
  return (
    <div className="loading-dots-container">
      <span className="loading-text">{text}</span>
      <div className="loading-dots">
        <span></span>
        <span></span>
        <span></span>
      </div>
    </div>
  );
}
