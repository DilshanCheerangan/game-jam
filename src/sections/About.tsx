import { useEffect, useRef, useState } from "react";
import { Sprite } from "../components/Sprite";
import { useReducedMotion } from "../hooks/useReducedMotion";
const dialogue = [
  "Hey, adventurer! Ever wondered how video games are made?",
  "A game jam is a creative challenge where you team up and build a game in a limited time.",
  "Never made a game before? No problem. Beginners are welcome!",
  "Bring your imagination. Your tiny world starts here.",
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
          Every big adventure
          <br />
          starts <em>small.</em>
        </h2>
      </div>
      <div className="about-layout">
        <div className="about-copy reveal">
          <p>
            You’ve played in other people’s worlds.
            <br />
            <strong>Now, let’s build yours.</strong>
          </p>
          <p>
            One day. A few new teammates. An idea that’s entirely yours. The GDA
            CUSAT Teen Game Jam is a space to experiment, make games, and
            discover what you can create together.
          </p>
          <p>
            Code your first character, draw a strange little creature, or dream
            up a story. Then share your creation at the showcase. Beginners,
            this is your starting point.
          </p>
          <div className="inline-tags">
            <span>✦ BEGINNER FRIENDLY</span>
            <span>✦ FREE TO EXPLORE</span>
          </div>
        </div>
        <div className="npc-panel reveal">
          <div className="village-window">
            <span className="pixel-tree tree-a">♠</span>
            <div className="cottage">
              <i />
              <b />
              <span />
            </div>
            <span className="pixel-tree tree-b">♠</span>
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
