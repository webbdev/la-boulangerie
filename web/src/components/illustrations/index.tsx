// Decorative dough texture behind the Specials card. Photos live in src/assets/photos.

type P = { className?: string };

export function DoughTexture({ className = "block size-full" }: P) {
  return (
    <svg viewBox="0 0 800 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className={className}>
      <defs>
        <filter id="dough" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency=".012 .018" numOctaves="4" seed="7" />
          <feColorMatrix values="0 0 0 0 .93  0 0 0 0 .88  0 0 0 0 .78  0 0 0 -1.6 1.25" />
        </filter>
      </defs>
      <rect width="800" height="800" fill="#e7dcc8" />
      <rect width="800" height="800" filter="url(#dough)" />
    </svg>
  );
}
