// Circular X shared by every window. `label` tells screen readers what it closes.
export default function CloseButton({ label, className = '', ...props }) {
  return (
    <button type="button" className={`close-button ${className}`} aria-label={label} {...props}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
        <path d="m6 6 12 12M18 6 6 18" />
      </svg>
    </button>
  );
}
