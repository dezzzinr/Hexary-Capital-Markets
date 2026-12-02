export default function HexaryMark({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <path d="M18 3.25 30.75 10.6v14.8L18 32.75 5.25 25.4V10.6L18 3.25Z" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M12.25 12.25v11.5m11.5-11.5v11.5M12.25 18h11.5" stroke="currentColor" strokeWidth="2.7" strokeLinecap="round" />
    </svg>
  );
}
