import { HiddenSparks } from "../components/HiddenSparks";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { ChevronDown, Sparkles, Gamepad2 } from "lucide-react";
import { Landscape, ParticleField } from "../components/Landscape";
import { Sprite } from "../components/Sprite";
import { CustomSprite } from "../components/CustomSprite";
import { defaultCharacter, type CharacterConfig } from "../data/character";
import { event } from "../data/event";
import { useReducedMotion } from "../hooks/useReducedMotion";
const AdventureGame = lazy(() => import("../game/AdventureGame"));

const TITLE_TOP = "TINY WORLDS";
const TITLE_YEAR = "’26";
const TOTAL_BREAKABLE_LETTERS = TITLE_TOP.replace(/ /g, "").length + TITLE_YEAR.length;

type Fireball = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
};

type Debris = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
};

export function Hero({
  customSprite = defaultCharacter,
}: {
  customSprite?: CharacterConfig;
}) {
  const [playing, setPlaying] = useState(false);
  const playingRef = useRef(false);
  playingRef.current = playing;

  const enterRegistration = () => {
    setPlaying(false);
    requestAnimationFrame(() => {
      window.location.hash = "register";
      document
        .querySelector<HTMLElement>("#register .wizard h3")
        ?.focus({ preventScroll: true });
    });
  };

  const scene = useRef<HTMLDivElement>(null);
  const platformLayer = useRef<HTMLDivElement>(null);
  const platformPlayer = useRef<HTMLDivElement>(null);
  const playerSpriteWrap = useRef<HTMLDivElement>(null);
  const fxCanvas = useRef<HTMLCanvasElement>(null);
  const platformRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const [platformStarted, setPlatformStarted] = useState(false);
  const manualRef = useRef(false);
  const [brokenLetters, setBrokenLetters] = useState<Set<number>>(new Set());
  const brokenRef = useRef<Set<number>>(new Set());
  brokenRef.current = brokenLetters;

  const [titleHitPulse, setTitleHitPulse] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (brokenLetters.size < TOTAL_BREAKABLE_LETTERS) return;
    const timer = window.setTimeout(() => {
      setBrokenLetters(new Set());
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [brokenLetters]);

  useEffect(() => {
    const layer = platformLayer.current;
    const player = platformPlayer.current;
    const spriteWrap = playerSpriteWrap.current;
    const canvas = fxCanvas.current;
    if (!layer || !player || !spriteWrap || !canvas || reduced) return;
    if (window.matchMedia("(max-width: 768px)").matches) return;

    const ctx = canvas.getContext("2d");
    const keys = new Set<string>();
    let stopped = false;

    const PLAYER_W = 34;
    const PLAYER_H = 46;
    const GRAVITY = 1550;
    const FALL_GRAVITY = 2150;
    const LOW_JUMP_GRAVITY = 2900;
    const JUMP_VELOCITY = -880;
    const MAX_SPEED = 300;
    const GROUND_ACCEL = 1750;
    const GROUND_DECEL = 1950;
    const AIR_ACCEL = 1200;
    const AIR_DECEL = 480;

    const fireballs: Fireball[] = [];
    const debris: Debris[] = [];
    let fireballCooldown = 0;
    let pulseTimer = 0;

    const syncCanvasSize = () => {
      const rect = layer.getBoundingClientRect();
      if (canvas.width !== Math.round(rect.width) || canvas.height !== Math.round(rect.height)) {
        canvas.width = Math.max(1, Math.round(rect.width));
        canvas.height = Math.max(1, Math.round(rect.height));
      }
      return rect;
    };

    let initialized = false;
    const state = {
      x: 160,
      y: 0,
      vx: 0,
      vy: 0,
      facing: 1 as 1 | -1,
      grounded: true,
      coyoteTimer: 0,
      jumpBuffer: 0,
      jumpHeld: false,
      scaleX: 1,
      scaleY: 1,
      walkPhase: 0,
      last: performance.now(),
    };

    const spawnDebris = (cx: number, cy: number, color = "#e5efce", count = 12) => {
      const palette = [color, "#bef264", "#fbbf24", "#7b9a64"];
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
        const speed = 90 + Math.random() * 210;
        debris.push({
          x: cx + (Math.random() - 0.5) * 16,
          y: cy + (Math.random() - 0.5) * 16,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 120,
          size: 4 + Math.floor(Math.random() * 5),
          color: palette[i % palette.length],
          life: 0.55 + Math.random() * 0.3,
          maxLife: 0.85,
        });
      }
    };

    const hitLetter = (idx: number, cx: number, cy: number) => {
      setBrokenLetters((current) => {
        if (current.has(idx)) return current;
        const next = new Set(current);
        next.add(idx);
        return next;
      });
      const isYear = idx >= TITLE_TOP.length;
      spawnDebris(cx, cy, isYear ? "#bef264" : "#e5efce", 14);
      setTitleHitPulse(true);
      window.clearTimeout(pulseTimer);
      pulseTimer = window.setTimeout(() => setTitleHitPulse(false), 220);

      if (!manualRef.current) {
        window.setTimeout(() => {
          if (stopped || manualRef.current) return;
          setBrokenLetters((current) => {
            if (!current.has(idx)) return current;
            const next = new Set(current);
            next.delete(idx);
            return next;
          });
        }, 2200);
      }
    };

    const demo = {
      timer: 0.9,
      action: "fireball" as "fireball" | "bonk",
      targetX: 280,
      faceDir: 1 as 1 | -1,
      fired: false,
      step: 0,
    };

    const pickRandomLetter = () => {
      const candidates: { idx: number; cx: number; cy: number }[] = [];
      const lRect = layer.getBoundingClientRect();
      for (let i = 0; i < letterRefs.current.length; i++) {
        if (brokenRef.current.has(i)) continue;
        const el = letterRefs.current[i];
        if (!el || el.textContent === "\u00a0") continue;
        const r = el.getBoundingClientRect();
        candidates.push({
          idx: i,
          cx: r.left - lRect.left + r.width / 2,
          cy: r.top - lRect.top + r.height / 2,
        });
      }
      if (!candidates.length) return null;
      return candidates[Math.floor(Math.random() * candidates.length)];
    };

    const fireAt = (face: 1 | -1) => {
      if (fireballCooldown > 0 || fireballs.length >= 4) return;
      fireballs.push({
        x: state.x + (face === 1 ? PLAYER_W - 2 : 2),
        y: state.y + 10,
        vx: face * 165 + state.vx * 0.25,
        vy: -790,
        life: 1.6,
      });
      fireballCooldown = 0.18;
      state.facing = face;
      state.scaleX = 1.12;
      state.scaleY = 0.9;
    };

    const isEditableFocused = () => {
      const tag = document.activeElement?.tagName;
      return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
    };

    const takeManualControl = () => {
      if (!manualRef.current) {
        manualRef.current = true;
        setPlatformStarted(true);
        setBrokenLetters(new Set());
      }
    };

    const down = (e: KeyboardEvent) => {
      if (playingRef.current || isEditableFocused()) return;
      const key = e.key.toLowerCase();

      if (key === "r") {
        takeManualControl();
        setBrokenLetters(new Set());
        return;
      }

      if (key === " ") {
        e.preventDefault();
        takeManualControl();
        fireAt(state.facing);
        return;
      }

      if (!["w", "a", "d", "arrowleft", "arrowright", "arrowup"].includes(key)) {
        return;
      }
      e.preventDefault();
      takeManualControl();
      if (!keys.has(key) && (key === "w" || key === "arrowup")) {
        state.jumpBuffer = 0.11;
        state.jumpHeld = true;
      }
      keys.add(key);
    };

    const up = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      keys.delete(key);
      if (key === "w" || key === "arrowup") {
        state.jumpHeld = keys.has("w") || keys.has("arrowup");
      }
    };

    const clear = () => {
      keys.clear();
      state.jumpHeld = false;
    };

    const tick = (now: number) => {
      if (stopped) return;
      const dt = Math.min((now - state.last) / 1000, 0.035);
      state.last = now;

      const layerRect = syncCanvasSize();
      const width = layerRect.width;
      const height = layerRect.height;

      if (!initialized && height > 0) {
        const gEl = platformRefs.current[0];
        const gTop = gEl ? gEl.getBoundingClientRect().top - layerRect.top : height - 142;
        state.x = Math.max(36, width * 0.14);
        state.y = gTop - PLAYER_H;
        initialized = true;
      }

      fireballCooldown = Math.max(0, fireballCooldown - dt);
      state.coyoteTimer = Math.max(0, state.coyoteTimer - dt);
      state.jumpBuffer = Math.max(0, state.jumpBuffer - dt);

      // Horizontal Mario momentum (manual or attract-mode AI)
      let dir = 0;
      if (manualRef.current) {
        const left = keys.has("a") || keys.has("arrowleft");
        const right = keys.has("d") || keys.has("arrowright");
        dir = (right ? 1 : 0) - (left ? 1 : 0);
      } else if (initialized) {
        demo.timer -= dt;
        const playerCenter = state.x + PLAYER_W / 2;

        if (demo.timer <= 0) {
          const target = pickRandomLetter();
          demo.action = Math.random() < 0.6 ? "fireball" : "bonk";
          demo.fired = false;
          demo.step = 0;
          if (demo.action === "fireball" && target) {
            const standLeft = target.cx > width * 0.5 ? true : Math.random() < 0.5;
            demo.faceDir = standLeft ? 1 : -1;
            demo.targetX = Math.max(
              40,
              Math.min(width - 60, target.cx - demo.faceDir * 95),
            );
            demo.timer = 2.4;
          } else {
            // Platform bonk route: pick platform 1 or 3, then platform 2, then jump!
            const pIdx = Math.random() < 0.5 ? 1 : 3;
            const pEl = platformRefs.current[pIdx];
            if (pEl) {
              const pr = pEl.getBoundingClientRect();
              demo.targetX = pr.left - layerRect.left + pr.width * 0.5;
            } else {
              demo.targetX = width * 0.5;
            }
            demo.timer = 3.6;
          }
        }

        const dx = demo.targetX - playerCenter;
        if (demo.action === "fireball") {
          if (Math.abs(dx) > 18) {
            dir = Math.sign(dx);
          } else if (!demo.fired) {
            demo.fired = true;
            if (Math.random() < 0.4 && state.grounded) {
              state.jumpBuffer = 0.11;
              state.jumpHeld = true;
            }
            fireAt(demo.faceDir);
            demo.timer = Math.min(demo.timer, 1.05);
          }
        } else {
          // Multi-step platform jump & head-bonk
          if (demo.step === 0) {
            if (Math.abs(dx) > 22) {
              dir = Math.sign(dx);
            } else if (state.grounded) {
              state.jumpBuffer = 0.11;
              state.jumpHeld = true;
              demo.step = 1;
              const p2 = platformRefs.current[2];
              if (p2) {
                const pr2 = p2.getBoundingClientRect();
                demo.targetX = pr2.left - layerRect.left + pr2.width * (0.25 + Math.random() * 0.5);
              }
            }
          } else if (demo.step === 1) {
            if (Math.abs(dx) > 20) {
              dir = Math.sign(dx);
            }
            if (state.grounded && state.y < height - 210) {
              state.jumpBuffer = 0.11;
              state.jumpHeld = true;
              demo.step = 2;
            }
          } else if (demo.step === 2 && state.grounded) {
            // On center platform or landed: jump straight up to bonk title!
            state.jumpBuffer = 0.11;
            state.jumpHeld = true;
            demo.step = 3;
            demo.timer = Math.min(demo.timer, 0.9);
          }
        }
      }

      if (dir !== 0) {
        state.facing = dir as 1 | -1;
        const accel = state.grounded ? GROUND_ACCEL : AIR_ACCEL;
        // Extra turn-around skid boost like Mario
        const turning = state.vx !== 0 && Math.sign(state.vx) !== dir;
        state.vx += dir * accel * (turning ? 1.7 : 1) * dt;
        state.vx = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, state.vx));
      } else {
        const decel = state.grounded ? GROUND_DECEL : AIR_DECEL;
        if (Math.abs(state.vx) <= decel * dt) {
          state.vx = 0;
        } else {
          state.vx -= Math.sign(state.vx) * decel * dt;
        }
      }

      // Jump with coyote time & jump buffer
      if (state.jumpBuffer > 0 && state.coyoteTimer > 0) {
        state.vy = JUMP_VELOCITY;
        state.grounded = false;
        state.coyoteTimer = 0;
        state.jumpBuffer = 0;
        state.scaleX = 0.84;
        state.scaleY = 1.18;
        spawnDebris(state.x + PLAYER_W / 2, state.y + PLAYER_H, "#91b45c", 5);
      }

      // Variable jump height & snappy Mario fall gravity
      let g = GRAVITY;
      if (state.vy > 0) {
        g = FALL_GRAVITY;
      } else if (state.vy < 0 && !state.jumpHeld) {
        g = LOW_JUMP_GRAVITY;
      }
      state.vy = Math.min(980, state.vy + g * dt);

      const prevBottom = state.y + PLAYER_H;
      state.x += state.vx * dt;
      state.y += state.vy * dt;
      const nextBottom = state.y + PLAYER_H;

      state.x = Math.max(12, Math.min(width - PLAYER_W - 12, state.x));

      // Measure actual platform rects for pixel-accurate landing
      const wasGrounded = state.grounded;
      state.grounded = false;
      for (let i = 0; i < platformRefs.current.length; i++) {
        const el = platformRefs.current[i];
        if (!el) continue;
        const r = el.getBoundingClientRect();
        const px = r.left - layerRect.left;
        const py = r.top - layerRect.top;
        const pw = r.width;

        if (
          state.x + PLAYER_W - 6 > px &&
          state.x + 6 < px + pw &&
          (i === 0 || prevBottom <= py + 8) &&
          nextBottom >= py &&
          state.vy >= 0
        ) {
          state.y = py - PLAYER_H;
          if (!wasGrounded && state.vy > 220) {
            state.scaleX = 1.16;
            state.scaleY = 0.84;
          }
          state.vy = 0;
          state.grounded = true;
          state.coyoteTimer = 0.09;
          break;
        }
      }

      // Mario head-bonk collision with title letters
      if (state.vy < 0) {
        const headLeft = state.x + 5;
        const headRight = state.x + PLAYER_W - 5;
        const headTop = state.y;
        const headBottom = state.y + 16;

        for (let i = 0; i < letterRefs.current.length; i++) {
          if (brokenRef.current.has(i)) continue;
          const el = letterRefs.current[i];
          if (!el || el.textContent === "\u00a0") continue;
          const lr = el.getBoundingClientRect();
          const lx = lr.left - layerRect.left;
          const ly = lr.top - layerRect.top;
          if (
            headRight > lx &&
            headLeft < lx + lr.width &&
            headBottom > ly &&
            headTop < ly + lr.height
          ) {
            hitLetter(i, lx + lr.width / 2, ly + lr.height / 2);
            state.vy = 145;
            state.scaleX = 1.18;
            state.scaleY = 0.82;
            break;
          }
        }
      }

      // Update fireballs & check letter hits
      for (let f = fireballs.length - 1; f >= 0; f--) {
        const fb = fireballs[f];
        fb.life -= dt;
        fb.vy += 520 * dt;
        fb.x += fb.vx * dt;
        fb.y += fb.vy * dt;

        let consumed = fb.life <= 0 || fb.x < -20 || fb.x > width + 20 || fb.y > height + 20;
        if (!consumed) {
          for (let i = 0; i < letterRefs.current.length; i++) {
            if (brokenRef.current.has(i)) continue;
            const el = letterRefs.current[i];
            if (!el || el.textContent === "\u00a0") continue;
            const lr = el.getBoundingClientRect();
            const lx = lr.left - layerRect.left;
            const ly = lr.top - layerRect.top;
            if (
              fb.x + 12 > lx &&
              fb.x - 12 < lx + lr.width &&
              fb.y + 12 > ly &&
              fb.y - 12 < ly + lr.height
            ) {
              hitLetter(i, lx + lr.width / 2, ly + lr.height / 2);
              consumed = true;
              break;
            }
          }
        }
        if (consumed) {
          fireballs.splice(f, 1);
        }
      }

      // Update debris particles
      for (let d = debris.length - 1; d >= 0; d--) {
        const p = debris[d];
        p.life -= dt;
        p.vy += 900 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.life <= 0) {
          debris.splice(d, 1);
        }
      }

      // Collect HiddenSparks when the player touches them in manual mode
      if (manualRef.current) {
        const sparkEls = document.querySelectorAll<HTMLButtonElement>(
          ".collectible-spark:not(:disabled)",
        );
        for (const sparkEl of sparkEls) {
          const sr = sparkEl.getBoundingClientRect();
          const sx = sr.left - layerRect.left;
          const sy = sr.top - layerRect.top;
          if (
            state.x + PLAYER_W > sx + 8 &&
            state.x < sx + sr.width - 8 &&
            state.y + PLAYER_H > sy + 8 &&
            state.y < sy + sr.height - 8
          ) {
            sparkEl.click();
            spawnDebris(sx + sr.width / 2, sy + sr.height / 2, "#fbbf24", 10);
          }
        }
      }

      // Smoothly recover squash & stretch + walk bob
      state.scaleX += (1 - state.scaleX) * Math.min(1, dt * 14);
      state.scaleY += (1 - state.scaleY) * Math.min(1, dt * 14);
      const isWalking = state.grounded && Math.abs(state.vx) > 25;
      if (isWalking) {
        state.walkPhase += dt * 18;
      } else {
        state.walkPhase = 0;
      }
      const bobY = isWalking ? -Math.abs(Math.sin(state.walkPhase)) * 3 : 0;

      player.style.transform = `translate3d(${state.x}px, ${state.y + bobY}px, 0)`;
      spriteWrap.style.transform = `scale(${state.facing * state.scaleX}, ${state.scaleY})`;

      // Draw fireballs and pixel debris on FX canvas
      if (ctx) {
        ctx.clearRect(0, 0, width, height);
        for (const fb of fireballs) {
          ctx.fillStyle = "#f4a84c";
          ctx.fillRect(Math.round(fb.x - 6), Math.round(fb.y - 6), 12, 12);
          ctx.fillStyle = "#fef08a";
          ctx.fillRect(Math.round(fb.x - 3), Math.round(fb.y - 3), 6, 6);
        }
        for (const p of debris) {
          ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
          ctx.fillStyle = p.color;
          ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
        }
        ctx.globalAlpha = 1;
      }

      requestAnimationFrame(tick);
    };

    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    const frame = requestAnimationFrame(tick);

    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      window.clearTimeout(pulseTimer);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
    };
  }, [reduced]);

  return (
    <section
      id="home"
      className="hero"
      onPointerMove={(e) => {
        if (!reduced && e.pointerType === "mouse" && scene.current) {
          scene.current.style.setProperty(
            "--mouse-x",
            `${(e.clientX / innerWidth - 0.5) * 10}px`,
          );
          scene.current.style.setProperty(
            "--mouse-y",
            `${(e.clientY / innerHeight - 0.5) * 5}px`,
          );
        }
      }}
    >
      <div className="hero-scene" ref={scene}>
        <Landscape />
        <div className="cloud cloud-one" />
        <div className="cloud cloud-two" />
        <div className="portal-glow" />
        <Sprite className="hero-adventurer" variant={3} />
        <div className="hero-platform-layer" ref={platformLayer} aria-hidden="true">
          <canvas className="hero-fx-canvas" ref={fxCanvas} />
          <span
            className="hero-platform platform-ground"
            ref={(el) => {
              platformRefs.current[0] = el;
            }}
          />
          <span
            className="hero-platform platform-one"
            ref={(el) => {
              platformRefs.current[1] = el;
            }}
          />
          <span
            className="hero-platform platform-two"
            ref={(el) => {
              platformRefs.current[2] = el;
            }}
          />
          <span
            className="hero-platform platform-three"
            ref={(el) => {
              platformRefs.current[3] = el;
            }}
          />
          <div className="hero-platform-player" ref={platformPlayer}>
            <div className="hero-player-sprite" ref={playerSpriteWrap}>
              <CustomSprite config={customSprite} />
            </div>
          </div>
        </div>
      </div>
      <ParticleField />
      <div className={`hero-content${titleHitPulse ? " is-shooting" : ""}`}>
        <p className="eyebrow hero-reveal">
          <span className="small-cross">✦</span> GDA CUSAT PRESENTS{" "}
          <span className="small-cross">✦</span>
        </p>
        <p className="hero-kicker hero-reveal">TEEN GAME JAM</p>
        <h1 className="hero-reveal destructible-title" aria-label="Tiny Worlds 26">
          {TITLE_TOP.split("").map((letter, index) => (
            <span
              ref={(el) => {
                letterRefs.current[index] = el;
              }}
              className={
                brokenLetters.has(index) ? "title-fragment broken" : "title-fragment"
              }
              key={`${letter}-${index}`}
            >
              {letter === " " ? "\u00a0" : letter}
            </span>
          ))}
          <span className="year">
            {TITLE_YEAR.split("").map((letter, index) => {
              const globalIndex = TITLE_TOP.length + index;
              return (
                <span
                  ref={(el) => {
                    letterRefs.current[globalIndex] = el;
                  }}
                  className={
                    brokenLetters.has(globalIndex)
                      ? "title-fragment broken"
                      : "title-fragment"
                  }
                  key={`${letter}-${index}`}
                >
                  {letter}
                </span>
              );
            })}
            <span className="title-star">✦</span>
          </span>
        </h1>
        <p className="hero-tagline hero-reveal destructible-copy">{event.tagline}</p>
        <p className="hero-meta hero-reveal destructible-copy">
          {event.shortDate}
          <span>◆</span>CUSAT CAMPUS<span>◆</span>FREE ENTRY
        </p>
        <a href="#about" className="hero-game-explore">
          EXPLORE THE WORLD <ChevronDown size={13} />
        </a>
      </div>
      <div className="hero-actions hero-reveal">
        <button onClick={() => setPlaying(true)} className="button primary">
          <Gamepad2 size={18} /> PLAY THE ADVENTURE
        </button>
        <a href="#register" className="button secondary">
          <Sparkles size={16} /> START YOUR QUEST
        </a>
      </div>
      {playing && (
        <Suspense
          fallback={
            <div className="game-loading" role="status">
              Opening the starter island…
            </div>
          }
        >
          <AdventureGame
            onClose={() => setPlaying(false)}
            onRegister={enterRegistration}
          />
        </Suspense>
      )}
      <HiddenSparks />
      <div className="hero-bottom">
        <span className="coordinate">WORLD_001 / START</span>
        <a className="scroll-cue" href="#about">
          <span>SCROLL TO DISCOVER</span>
          <ChevronDown size={18} />
        </a>
        <span className="hero-badge">
          OPEN TO AGES <strong>13–19</strong>
        </span>
      </div>
      <div className={`platform-hint${platformStarted ? " is-playing" : ""}`} aria-live="polite">
        <span className="platform-hint-dot">●</span>
        <span>
          {brokenLetters.size >= TOTAL_BREAKABLE_LETTERS
            ? "TITLE SHATTERED! · PRESS R TO RESTORE"
            : platformStarted
              ? "YOU’RE IN CONTROL · A/D MOVE · W JUMP · SPACE FIREBALL · R RESET"
              : "DEMO: CHARACTER ATTACKS THE TITLE · PRESS A/D/W OR SPACE TO PLAY"}
        </span>
      </div>
    </section>
  );
}
