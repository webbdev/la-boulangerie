/** Wheat-ear mark. Uses currentColor so it works on terracotta and white. */
export function Logo({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <path
        d="M20 3c3 4 3 8 0 11-3-3-3-7 0-11zM20 14c4-1 8 1 9 5-4 1-8-1-9-5zm0 0c-4-1-8 1-9 5 4 1 8-1 9-5zM20 22c4-1 8 1 9 5-4 1-8-1-9-5zm0 0c-4-1-8 1-9 5 4 1 8-1 9-5z"
        fill="currentColor"
      />
      <path d="M20 12v25" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}
