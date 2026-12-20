import { useEffect, useRef, useState } from "react";
import { Sprite } from "../components/Sprite";
import { useReducedMotion } from "../hooks/useReducedMotion";
const dialogue = [
  "Hey! Ready to build your own game from scratch?",
  "A game jam is a sprint: team up, pick a small idea, and make something playable before the clock runs out.",
  "Never made a game before? Totally fine—half the room starts from zero.",
  "Keep the scope tiny, test early, and have fun with it.",
];
export function About() {
  const [line, setLine] = useState(0);
  const [count, setCount] = useState(0);
  const reduced = useReducedMotion();
  const skipTyping = useRef(false);
  useEffect(() => {
    const immediate = reduced || skipTyping.current;
    skipTyping.current = false;
    setCount(immediate ? dialogue[line].length : 0);
    if (immediate) return;
    let position = 0;
    const timer = setInterval(() => {
      position = Math.min(position + 2, dialogue[line].length);
      setCount((c) => Math.max(c, position));
      if (position >= dialogue[line].length) clearInterval(timer);
    }, 28);
    return () => clearInterval(timer);
  }, [line, reduced]);
  return (
    <section id="about" className="section about-section">
      <div className="section-heading reveal">
        <p className="eyebrow">
          <span>01</span> THE VILLAGE
        </p>
        <h2>
          Start small.
          <br />
          Ship a <em>real game.</em>
        </h2>
      </div>
      <div className="about-layout">
        <div className="about-copy reveal">
          <p>
            You’ve spent hours in other people’s games.
            <br />
            <strong>Now spend a day building your own.</strong>
          </p>
          <p>
            One day. A small squad. A playable prototype by evening. The GDA
            CUSAT Teen Game Jam is where you team up, scope an idea down to
            what actually works, and ship it.
          </p>
          <p>
            Code a character controller, draw pixel sprites, or design a tight
            five-minute level. Then playtest everyone else’s builds at the
            showcase.
          </p>
          <div className="inline-tags">
            <span>✦ BEGINNER FRIENDLY</span>
            <span>✦ FREE ENTRY</span>
          </div>
        </div>
        <div className="npc-panel reveal">
          <div
            className="village-window"
            onClick={() => {
              if (count < dialogue[line].length) setCount(dialogue[line].length);
              else setLine((line + 1) % 4);
            }}
          >
            <span className="pixel-tree tree-a">♠</span>
            <div className="cottage">
              <i />
              <b />
              <span />
            </div>
            <span className="pixel-tree tree-b">♠</span>
            <span className="village-firefly firefly-a" aria-hidden="true" />
            <span className="village-firefly firefly-b" aria-hidden="true" />
            <Sprite variant={3} />
            <span className="npc-marker">!</span>
            <div className="village-ground" />
          </div>
          <div className="dialogue-box">
            <span className="dialogue-name">
              PIP <small>YOUR QUEST GUIDE</small>
            </span>
            <p aria-hidden="true">
              {dialogue[line].slice(0, count)}
              <span className="cursor">▌</span>
            </p>
            <span className="sr-only" aria-live="polite">
              {dialogue[line]}
            </span>
            <div className="dialogue-controls">
              <span>{String(line + 1).padStart(2, "0")} / 04</span>
              <button
                onClick={() => {
                  skipTyping.current = true;
                  setLine(3);
                  setCount(dialogue[3].length);
                }}
              >
                Skip dialogue
              </button>
              <button
                className="text-button"
                onClick={() => {
                  if (count < dialogue[line].length)
                    setCount(dialogue[line].length);
                  else setLine((line + 1) % 4);
                }}
              >
                {line === 3 ? "Again" : "Continue"}{" "}
                <span aria-hidden="true">▸</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
