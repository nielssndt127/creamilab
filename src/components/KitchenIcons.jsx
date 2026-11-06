export function WhiskIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 44 72" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      {/* Handle */}
      <line x1="22" y1="2"  x2="22" y2="22" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/>
      <line x1="18" y1="6"  x2="26" y2="6"  stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
      <line x1="17" y1="12" x2="27" y2="12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
      {/* Outer balloon */}
      <path d="M22 22 C 6 28, 4 46, 10 56 C 14 63, 30 63, 34 56 C 40 46, 38 28, 22 22Z"
            stroke="currentColor" strokeWidth="2" fill="none" strokeLinejoin="round"/>
      {/* Inner wire left */}
      <path d="M22 22 C 13 32, 13 46, 18 54"
            stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      {/* Inner wire right */}
      <path d="M22 22 C 31 32, 31 46, 26 54"
            stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      {/* Center spine */}
      <path d="M22 22 L22 54"
            stroke="currentColor" strokeWidth="1.4" fill="none" strokeLinecap="round" strokeDasharray="3 4"/>
    </svg>
  );
}

export function DialIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      {/* Outer ring */}
      <circle cx="28" cy="28" r="24" stroke="currentColor" strokeWidth="2.2"/>
      {/* Inner ring */}
      <circle cx="28" cy="28" r="18" stroke="currentColor" strokeWidth="1.2" opacity="0.35"/>
      {/* Tick marks */}
      <line x1="28" y1="6"  x2="28" y2="13" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      <line x1="50" y1="28" x2="43" y2="28" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      <line x1="6"  y1="28" x2="13" y2="28" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      <line x1="43.7" y1="12.3" x2="39.1" y2="16.9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      {/* Pointer (pointing to ~1 o'clock) */}
      <line x1="28" y1="28" x2="40" y2="14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
      {/* Center dot */}
      <circle cx="28" cy="28" r="3" fill="currentColor"/>
    </svg>
  );
}

export function DropletIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 44 64" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      {/* Main droplet */}
      <path d="M22 4 C22 4, 40 26, 40 42 C40 53, 32 60, 22 60 C12 60, 4 53, 4 42 C4 26, 22 4, 22 4Z"
            stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinejoin="round"/>
      {/* Inner highlight */}
      <path d="M14 38 C14 38, 15 30, 19 24"
            stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity="0.45"/>
      {/* Tiny teardrop inside */}
      <circle cx="28" cy="44" r="3" stroke="currentColor" strokeWidth="1.2" opacity="0.3"/>
    </svg>
  );
}
