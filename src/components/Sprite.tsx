const palettes = ["#bef264", "#c4a0ff", "#67e8f9", "#fbbf24"];
export function Sprite({
  variant = 0,
  className = "",
}: {
  variant?: number;
  className?: string;
}) {
  return (
    <svg
      className={`sprite ${className}`}
      viewBox="0 0 24 32"
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      <path
        fill="#15182c"
        d="M6 2h12v3h3v12h-3v4h3v8h-6v3H9v-3H3v-8h3v-4H3V5h3z"
      />
      <path
        fill={palettes[variant]}
        d="M6 3h12v3h3v9h-3V9H6v6H3V6h3zM6 19h12v10H6z"
      />
      <path fill="#ffe0b5" d="M7 9h10v9H7zM3 21h3v6H3zM18 21h3v6h-3z" />
      <path
        fill="#15182c"
        d="M8 11h2v3H8zM14 11h2v3h-2zM9 29h3v3H9zM15 29h3v3h-3z"
      />
      <path fill="#fff5df" d="M10 16h4v1h-4z" />
      <path fill="#456339" d="M6 20h3v9H6zM6 25h12v2H6z" />
      {variant === 1 && <path fill="#eee0ff" d="M3 3h18v3H3zM6 0h12v3H6z" />}
      {variant === 2 && <path fill="#17283c" d="M6 10h12v5H6z" />}
      {variant === 3 && <path fill="#ed9e3a" d="M0 6h24v3H0zM6 0h12v6H6z" />}
    </svg>
  );
}
