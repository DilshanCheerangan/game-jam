import {
  type CharacterConfig,
  outfitColors,
  skinTones,
} from "../data/character";

export function CustomSprite({
  config,
  className = "",
}: {
  config: CharacterConfig;
  className?: string;
}) {
  const skin = skinTones[config.skin]?.hex ?? skinTones[0].hex;
  const palette = outfitColors[config.color] ?? outfitColors[0];
  const main = palette.main;
  const dark = palette.dark;

  return (
    <svg
      className={`sprite custom-sprite ${className}`}
      viewBox="-4 -4 32 38"
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      {/* Back items (rendered behind body) */}
      {config.back === 1 && (
        // Hero Cape
        <path fill="#e11d48" d="M3 18h18v11h-3v-7H6v7H3z" />
      )}
      {config.back === 2 && (
        // Jetpack
        <>
          <path fill="#64748b" d="M2 18h4v9H2zM18 18h4v9h-4z" />
          <path fill="#f97316" d="M3 27h2v3H3zM19 27h2v3h-2z" />
          <path fill="#fde047" d="M3 29h2v2H3zM19 29h2v2h-2z" />
        </>
      )}
      {config.back === 3 && (
        // Pixel Wings
        <>
          <path fill="#e0f2fe" d="M-2 13h5v4h-3v3h-2zM21 13h5v7h-2v-3h-3z" />
          <path fill="#7dd3fc" d="M-1 17h4v4h-4zM21 17h4v4h-4z" />
        </>
      )}
      {config.back === 4 && (
        // Backpack
        <path fill="#92400e" d="M2 18h4v8H2zM18 18h4v8h-4z" />
      )}

      {/* Base body outline */}
      <path
        fill="#15182c"
        d="M6 2h12v3h3v12h-3v4h3v8h-6v3H9v-3H3v-8h3v-4H3V5h3z"
      />

      {/* Hair / base top & torso */}
      <path
        fill={main}
        d="M6 3h12v3h3v9h-3V9H6v6H3V6h3zM6 19h12v10H6z"
      />

      {/* Head & hands */}
      <path fill={skin} d="M7 9h10v9H7zM3 21h3v6H3zM18 21h3v6h-3z" />

      {/* Eyes & boots */}
      <path
        fill="#15182c"
        d="M8 11h2v3H8zM14 11h2v3h-2zM9 29h3v3H9zM15 29h3v3h-3z"
      />

      {/* Mouth */}
      <path fill="#fff5df" d="M10 16h4v1h-4z" />

      {/* Outfit / Dress variations */}
      {config.outfit === 0 && (
        // Tunic
        <path fill={dark} d="M6 20h3v9H6zM6 25h12v2H6z" />
      )}
      {config.outfit === 1 && (
        // Hoodie
        <>
          <path fill={dark} d="M6 19h12v2H6zM9 23h6v4H9z" />
          <path fill="#ffffffaa" d="M10 21h1v2h-1zM13 21h1v2h-1z" />
        </>
      )}
      {config.outfit === 2 && (
        // Wizard Robe (longer flared robe + gold trim)
        <>
          <path fill={main} d="M5 24h14v6H5z" />
          <path fill="#fbbf24" d="M11 19h2v11h-2zM5 29h14v1H5z" />
        </>
      )}
      {config.outfit === 3 && (
        // Cyber Jacket
        <>
          <path fill="#1e293b" d="M6 19h12v10H6z" />
          <path fill={main} d="M6 19h3v10H6zM15 19h3v10h-3zM6 22h12v1H6z" />
        </>
      )}
      {config.outfit === 4 && (
        // Overalls
        <>
          <path fill="#2563eb" d="M6 22h12v7H6zM8 19h2v4H8zM14 19h2v4h-2z" />
          <path fill="#fbbf24" d="M8 22h2v1H8zM14 22h2v1h-2z" />
        </>
      )}
      {config.outfit === 5 && (
        // Knight Armor
        <>
          <path fill="#94a3b8" d="M6 19h12v10H6z" />
          <path fill="#e2e8f0" d="M7 20h10v2H7zM11 20h2v8h-2z" />
          <path fill={main} d="M6 25h12v2H6z" />
        </>
      )}

      {/* Eyewear / Face */}
      {config.eyewear === 1 && (
        // Pixel Shades
        <>
          <path fill="#090d16" d="M7 11h4v3H7zM13 11h4v3h-4zM11 12h2v1h-2z" />
          <path fill="#ffffffaa" d="M8 12h1v1H8zM14 12h1v1h-1z" />
        </>
      )}
      {config.eyewear === 2 && (
        // Round Glasses
        <path
          fill="#e2e8f0"
          d="M7 10h4v1H7zM7 14h4v1H7zM13 10h4v1h-4zM13 14h4v1h-4zM11 12h2v1h-2z"
        />
      )}
      {config.eyewear === 3 && (
        // Cyber Visor
        <>
          <path fill="#0f172a" d="M6 10h12v5H6z" />
          <path fill="#22d3ee" d="M7 11h10v2H7z" />
        </>
      )}
      {config.eyewear === 4 && (
        // Monocle
        <>
          <path fill="#fbbf24" d="M13 10h4v1h-4zM13 14h4v1h-4zM16 14h1v5h-1z" />
          <path fill="#bae6fd88" d="M14 11h2v3h-2z" />
        </>
      )}
      {config.eyewear === 5 && (
        // Rosy Blush
        <path fill="#fb7185" d="M7 14h2v2H7zM15 14h2v2h-2z" />
      )}

      {/* Headwear / Hats */}
      {config.hat === 1 && (
        // Explorer Hat
        <path fill="#ed9e3a" d="M0 6h24v3H0zM6 0h12v6H6z" />
      )}
      {config.hat === 2 && (
        // Wizard Hat
        <>
          <path fill="#4c1d95" d="M2 6h20v3H2zM6 2h12v4H6zM9 -2h6v4H9z" />
          <path fill="#fbbf24" d="M6 5h12v1H6z" />
        </>
      )}
      {config.hat === 3 && (
        // Beanie
        <>
          <path fill={main} d="M5 2h14v5H5zM9 0h6v2H9z" />
          <path fill={dark} d="M5 6h14v2H5z" />
        </>
      )}
      {config.hat === 4 && (
        // Crown
        <>
          <path fill="#fbbf24" d="M6 1h2v3H6zM11 0h2v4h-2zM16 1h2v3h-2zM6 3h12v3H6z" />
          <path fill="#ef4444" d="M11 4h2v1h-2z" />
        </>
      )}
      {config.hat === 5 && (
        // Cat Ears
        <>
          <path fill="#15182c" d="M5 0h3v4H5zM16 0h3v4h-3z" />
          <path fill="#fb7185" d="M6 1h1v2H6zM17 1h1v2h-1z" />
        </>
      )}
      {config.hat === 6 && (
        // Bandana
        <>
          <path fill="#ef4444" d="M5 5h14v3H5z" />
          <path fill="#dc2626" d="M19 6h3v2h-3zM20 8h2v2h-2z" />
        </>
      )}
      {config.hat === 7 && (
        // Pixel Cap
        <>
          <path fill="#3b82f6" d="M5 2h14v5H5zM5 6h17v2H5z" />
          <path fill="#ffffff" d="M9 3h4v2H9z" />
        </>
      )}

      {/* Held Gear (right hand) */}
      {config.gear === 1 && (
        // Pixel Sword
        <>
          <path fill="#94a3b8" d="M22 10h2v11h-2z" />
          <path fill="#e2e8f0" d="M22 10h1v10h-1z" />
          <path fill="#fbbf24" d="M20 20h6v2h-6z" />
          <path fill="#78350f" d="M22 22h2v3h-2z" />
        </>
      )}
      {config.gear === 2 && (
        // Magic Staff
        <>
          <path fill="#78350f" d="M22 13h2v16h-2z" />
          <path fill="#c4a0ff" d="M21 9h4v4h-4z" />
          <path fill="#fef08a" d="M22 10h2v2h-2z" />
        </>
      )}
      {config.gear === 3 && (
        // Gamepad
        <>
          <path fill="#334155" d="M19 20h7v4h-7z" />
          <path fill="#bef264" d="M20 21h2v2h-2z" />
          <path fill="#fb7185" d="M24 21h1v1h-1zM23 22h1v1h-1z" />
        </>
      )}
      {config.gear === 4 && (
        // Coffee Mug
        <>
          <path fill="#f8fafc" d="M20 20h5v5h-5z" />
          <path fill="#cbd5e1" d="M25 21h2v3h-2z" />
          <path fill="#78350f" d="M21 20h3v1h-3z" />
        </>
      )}
      {config.gear === 5 && (
        // Lantern
        <>
          <path fill="#475569" d="M21 19h4v1h-4zM21 25h4v1h-4z" />
          <path fill="#fde047" d="M21 20h4v5h-4z" />
          <path fill="#ffffff" d="M22 21h2v3h-2z" />
        </>
      )}
    </svg>
  );
}
