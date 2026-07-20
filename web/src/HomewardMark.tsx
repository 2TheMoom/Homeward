export function HomewardMark({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-label="Homeward">
      <rect x="6" y="6" width="88" height="88" rx="24" fill="#A83A2C" />
      <path
        d="M28,62 L50,30 L72,62"
        fill="none"
        stroke="#FBF3ED"
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line x1="34" y1="74" x2="66" y2="74" stroke="#FBF3ED" strokeWidth="7" strokeLinecap="round" />
    </svg>
  );
}
