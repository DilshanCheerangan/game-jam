import { useEffect, useRef, useState } from "react";
import { Compass, Sparkles, Shuffle } from "lucide-react";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { worlds } from "../data/event";
import { Landscape, ParticleField } from "../components/Landscape";
export function WorldExplorer() {
  const [selected, setSelected] = useState(0);
  const [outgoing, setOutgoing] = useState<number | null>(null);
  const reduced = useReducedMotion();
  const chooseWorld = (next: number) => {
    if (next === selected) return;
    setOutgoing(reduced ? null : selected);
    setSelected(next);
  };
  useEffect(() => {
    const timer = window.setTimeout(() => setOutgoing(null), 650);
    return () => window.clearTimeout(timer);
  }, [selected]);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const world = worlds[selected];
  return (
    <section id="worlds" className="section worlds-section">
      <div className="split-heading reveal">
        <div>
          <p className="eyebrow">
            <span>02</span> THE MULTIVERSE
          </p>
          <h2>
            Small is a <em>big idea.</em>
          </h2>
        </div>
        <p>
          A world in a leaf. A city in a circuit.
          <br />
          Where will your imagination take you?
        </p>
      </div>
      <div
        className="world-explorer reveal"
        style={{ "--world-accent": world.color } as React.CSSProperties}
      >
        <div className="world-toolbar">
          <span>SELECT YOUR DESTINATION</span>
          <button
            onClick={() =>
              chooseWorld(
                (selected + 1 + Math.floor(Math.random() * 3)) % worlds.length,
              )
            }
          >
            <Shuffle size={14} /> Surprise me
          </button>
        </div>
        <div
          className="world-tabs"
          role="tablist"
          aria-label="World inspiration"
        >
          {worlds.map((w, i) => (
            <button
              key={w.id}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              id={`tab-${w.id}`}
              role="tab"
              aria-selected={selected === i}
              aria-controls="world-panel"
              tabIndex={selected === i ? 0 : -1}
              onClick={() => chooseWorld(i)}
              onKeyDown={(e) => {
                let next = i;
                if (e.key === "ArrowRight") next = (i + 1) % 4;
                else if (e.key === "ArrowLeft") next = (i + 3) % 4;
                else if (e.key === "Home") next = 0;
                else if (e.key === "End") next = 3;
                else return;
                e.preventDefault();
                chooseWorld(next);
                tabs.current[next]?.focus();
              }}
            >
              <span className="world-tab-icon">{["♧", "✦", "≈", "▥"][i]}</span>
              {w.name}
            </button>
          ))}
        </div>
        <div
          id="world-panel"
          role="tabpanel"
          aria-labelledby={`tab-${world.id}`}
          tabIndex={0}
          className="world-panel"
        >
          <div
            className="world-art"
            key={world.id}
            onPointerMove={(e) => {
              if (reduced || e.pointerType !== "mouse") return;
              const rect = e.currentTarget.getBoundingClientRect();
              e.currentTarget.style.setProperty(
                "--look-x",
                `${((e.clientX - rect.left) / rect.width) * 10 - 5}px`,
              );
              e.currentTarget.style.setProperty(
                "--look-y",
                `${((e.clientY - rect.top) / rect.height) * 6 - 3}px`,
              );
            }}
            onPointerLeave={(e) => {
              e.currentTarget.style.setProperty("--look-x", "0px");
              e.currentTarget.style.setProperty("--look-y", "0px");
            }}
          >
            {outgoing !== null && !reduced && (
              <div className="world-outgoing" aria-hidden="true">
                <Landscape world={worlds[outgoing].id} variant="world" />
              </div>
            )}
            <Landscape world={world.id} variant="world" />
            <ParticleField color={world.color} />
            <span className="world-coordinate">{world.label}</span>
            <span className="world-art-tag">A TINY WORLD, WAITING FOR YOU</span>
          </div>
          <div className="world-copy" key={`${world.id}-copy`}>
            <span className="eyebrow">
              <Compass size={15} /> WORLD DISCOVERED
            </span>
            <h3>{world.name}</h3>
            <h4>{world.subtitle}</h4>
            <p>{world.description}</p>
            <div className="world-prompt">
              <Sparkles size={19} />
              <span>{world.prompt}</span>
            </div>
          </div>
        </div>
      </div>
      <p className="section-caption">
        FOUR SPARKS OF INSPIRATION. ONE THEME: <strong>TINY WORLDS.</strong>
        <span>
          These are creative starting points, not competition categories.
        </span>
      </p>
    </section>
  );
}
