import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { programme } from "../data/event";
import { Sprite } from "../components/Sprite";
import { useReducedMotion } from "../hooks/useReducedMotion";
gsap.registerPlugin(ScrollTrigger);
export function QuestMap() {
  const [selected, setSelected] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".quest-lit",
        { strokeDashoffset: 1200 },
        {
          strokeDashoffset: 0,
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top 80%",
            end: "bottom 30%",
            scrub: 1,
          },
        },
      );
    }, root);
    return () => ctx.revert();
  }, [reduced]);
  useEffect(() => {
    const map = root.current?.querySelector<HTMLElement>(".quest-map");
    const player = root.current?.querySelector<HTMLElement>(".quest-player");
    const marker = root.current?.querySelector<HTMLElement>(
      `.checkpoint-${selected} .checkpoint-marker`,
    );
    if (!map || !player || !marker) return;
    let tween: gsap.core.Tween | undefined;
    const move = () => {
      const bounds = map.getBoundingClientRect();
      const point = marker.getBoundingClientRect();
      tween?.kill();
      tween = gsap.to(player, {
        x:
          bounds.width < 600
            ? bounds.width - 49
            : point.left - bounds.left + point.width / 2 - 13,
        y: point.top - bounds.top - 40,
        duration: reduced ? 0 : 0.85,
        ease: "power2.inOut",
        overwrite: true,
      });
    };
    move();
    const observer = new ResizeObserver(move);
    observer.observe(map);
    return () => {
      observer.disconnect();
      tween?.kill();
    };
  }, [selected, reduced]);
  return (
    <section id="programme" className="section programme-section">
      <div className="split-heading reveal">
        <div>
          <p className="eyebrow">
            <span>04</span> THE QUEST MAP
          </p>
          <h2>
            A day worth
            <br />
            <em>playing through.</em>
          </h2>
        </div>
        <p>
          From “hello” to “look what we made.”
          <br />
          Select a checkpoint to explore the journey.
        </p>
      </div>
      <div ref={root} className="quest-board reveal">
        <div className="quest-map">
          <svg
            className="quest-path"
            viewBox="0 0 800 300"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d="M65 215H200V90H400V215H580V90H735" />
            <path
              className="quest-lit"
              d="M65 215H200V90H400V215H580V90H735"
              strokeDasharray="1200"
            />
          </svg>
          <div className="map-trees" aria-hidden="true">
            ♠ ♠<span>♠ ♠ ♠</span>
          </div>
          <div className="quest-player" aria-hidden="true">
            <Sprite className="quest-traveler" />
          </div>
          <div className="quest-checkpoints">
            {programme.map((p, i) => (
              <button
                className={`checkpoint checkpoint-${i} ${selected === i ? "selected" : ""}`}
                key={p.title}
                onClick={() => setSelected(i)}
                aria-pressed={selected === i}
                aria-controls="quest-detail"
              >
                <span className="checkpoint-marker">
                  {selected === i ? "✦" : String(i + 1).padStart(2, "0")}
                </span>
                <span>{p.title}</span>
              </button>
            ))}
          </div>
          <span className="map-caption">THE ADVENTURE IS THE REWARD</span>
        </div>
        <div className="quest-detail" id="quest-detail" aria-live="polite">
          <span className="quest-index">
            0{selected + 1}
            <span> / 05</span>
          </span>
          <div key={selected} className="quest-detail-copy">
            <p className="eyebrow">{programme[selected].tag}</p>
            <h3>{programme[selected].title}</h3>
            <p>{programme[selected].description}</p>
          </div>
          <button
            className="text-button"
            onClick={() => setSelected((selected + 1) % 5)}
          >
            Next checkpoint <span aria-hidden="true">▸</span>
          </button>
        </div>
      </div>
      <p className="section-caption">
        THE JOURNEY RUNS FROM <strong>10 AM TO 6 PM.</strong>
        <span>
          Illustrative activity sequence. Individual session timings are not
          confirmed.
        </span>
      </p>
    </section>
  );
}
