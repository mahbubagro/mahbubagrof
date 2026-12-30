export default function LoadingState({ label = "লোড হচ্ছে...", compact = false, overlay = false }) {
  return (
    <div
      className={`loading-state${compact ? " loading-state-compact" : ""}${overlay ? " loading-state-overlay" : ""}`}
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <span className="loading-mark" aria-hidden="true">
        <span className="loading-mark-ring" />
        <strong>ম</strong>
      </span>
      <span className="loading-copy">{label}</span>
    </div>
  );
}
