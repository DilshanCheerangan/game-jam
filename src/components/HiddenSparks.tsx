import { useState } from "react";
import { Sparkles, RotateCcw } from "lucide-react";
export function HiddenSparks() {
  const [found, setFound] = useState<number[]>([]);
  return (
    <div className="hidden-sparks">
      {[0, 1, 2].map((i) => (
        <button
          key={i}
          className={`collectible-spark spark-${i} ${found.includes(i) ? "collected" : ""}`}
          aria-label={`Collect hidden spark ${i + 1}`}
          disabled={found.includes(i)}
          onClick={() => setFound((current) => [...current, i])}
        >
          <span className="spark-symbol" aria-hidden="true">
            ✦
          </span>
          <span className="spark-burst" aria-hidden="true">
            +1
          </span>
        </button>
      ))}
      <div className={`spark-status ${found.length === 3 ? "all-found" : ""}`}>
        <Sparkles size={13} aria-hidden="true" />
        <span aria-live="polite">
          {found.length === 3
            ? "Little world, big discovery!"
            : `${found.length}/3 sparks · Find the glowing stars`}
        </span>
        {found.length === 3 && (
          <button onClick={() => setFound([])} aria-label="Reset hidden sparks">
            <RotateCcw size={13} />
          </button>
        )}
      </div>
    </div>
  );
}
