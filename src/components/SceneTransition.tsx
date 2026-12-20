import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "../hooks/useReducedMotion";
gsap.registerPlugin(ScrollTrigger);

/** A decorative bridge between levels; never captures scrolling or focus. */
export function SceneTransition({
  tone = "forest",
  chapter,
  destination,
}: {
  tone?: "forest" | "magic" | "gold";
  chapter?: string;
  destination?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return;
    const context = gsap.context(() => {
      gsap.fromTo(
        ".transition-horizon",
        { scaleX: 0.2, opacity: 0.15 },
        {
          scaleX: 1,
          opacity: 0.8,
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top 95%",
            end: "bottom 35%",
            scrub: 1.2,
          },
        },
      );
      gsap.fromTo(
        ".transition-pixel",
        { y: 18, opacity: 0.1 },
        {
          y: -16,
          opacity: 0.85,
          stagger: 0.035,
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top bottom",
            end: "bottom 20%",
            scrub: 1.5,
          },
        },
      );
      gsap.fromTo(
        ".transition-vista",
        { x: -28, opacity: 0.25 },
        {
          x: 28,
          opacity: 0.72,
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 1.4,
          },
        },
      );
    }, root);
    return () => context.revert();
  }, [reduced]);
  return (
    <div
      ref={root}
      className={`scene-transition transition-${tone}`}
      aria-hidden="true"
    >
      <div className="transition-haze" />
      <div className="transition-vista" aria-hidden="true">
        <span className="vista-mountain vista-mountain-back" />
        <span className="vista-mountain vista-mountain-front" />
        <span className="vista-road" />
      </div>
      <div className="transition-horizon" />
      {Array.from({ length: 13 }, (_, i) => (
        <i
          key={i}
          className="transition-pixel"
          style={{
            left: `${12 + i * 6.3}%`,
            top: `${35 + ((i * 17) % 40)}%`,
            width: i % 3 === 0 ? 5 : 3,
            height: i % 3 === 0 ? 5 : 3,
          }}
        />
      ))}
      <span className="transition-glyph">✦</span>
      {(chapter || destination) && (
        <div className="transition-label">
          {chapter && <span>{chapter}</span>}
          {destination && <strong>{destination}</strong>}
        </div>
      )}
    </div>
  );
}
