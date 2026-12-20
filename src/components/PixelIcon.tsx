export function PixelIcon({ kind }: { kind: number }) {
  const paths = [
    "M5 2h2v3h10V2h2v3h3v17H2V5h3V2zm-1 8v10h16V10H4zm3 3h3v3H7zm6 0h3v3h-3z",
    "M7 2h10v2h3v3h2v10h-2v3h-3v2H7v-2H4v-3H2V7h2V4h3zm0 4H5v12h2v2h10v-2h2V6h-2V4H7zm4 1h2v5h4v2h-6z",
    "M7 2h10v2h3v3h2v8h-3v3h-3v3h-3v3h-2v-3H8v-3H5v-3H2V7h2V4h3zm2 5v7h6V7z",
    "M8 2h8v3h3v8h-3v3h4v3h2v5H2v-5h2v-3h4v-3H5V5h3zm0 4v7h8V6z",
    "M3 3h6v8H3zm12 0h6v8h-6zM0 14h12v9H0zm14 0h10v9H14zM9 1h6v8H9z",
    "M7 1h10v3h4v3h2v10h-2v4h-4v2H7v-2H3v-4H1V7h2V3h4zm4 5v4H7v3h4v5h3v-5h4v-3h-4V6z",
    "M2 2h8v8H2zm12 0h8v8h-8zM2 14h8v8H2zm12 0h8v8h-8z",
  ];
  return (
    <svg
      className="pixel-icon"
      viewBox="0 0 24 24"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        fillRule="evenodd"
        d={paths[kind % paths.length]}
      />
    </svg>
  );
}
