import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  Gamepad2,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { event } from "../data/event";
import { canWalk, findRoute, HEIGHT, stations, WIDTH } from "./world";
import type { Point, Station, StationId } from "./world";
import { drawFrame, makeWorld } from "./drawWorld";
import "./game.css";
const directions: Record<string, Point> = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  w: { x: 0, y: -1 },
  s: { x: 0, y: 1 },
  a: { x: -1, y: 0 },
  d: { x: 1, y: 0 },
};
const makeRuntime = () => ({
  x: 66,
  y: 236,
  keys: new Set<string>(),
  route: [] as Point[],
  pending: null as StationId | null,
  near: null as StationId | null,
  face: 1,
});

export default function AdventureGame({
  onClose,
  onRegister,
}: {
  onClose: () => void;
  onRegister: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const runtime = useRef(makeRuntime());
  const foundRef = useRef(new Set<StationId>());
  const dialogueRef = useRef<Station | null>(null);
  const [found, setFound] = useState<StationId[]>([]);
  const [dialogue, setDialogue] = useState<Station | null>(null);
  const [near, setNear] = useState<StationId | null>(null);
  const [message, setMessage] = useState(
    "Find three guides. Gather three sparks. Open your portal.",
  );
  const reduced = useReducedMotion();
  const openDialogue = useCallback((station: Station) => {
    runtime.current.keys.clear();
    runtime.current.route = [];
    runtime.current.pending = null;
    dialogueRef.current = station;
    setDialogue(station);
  }, []);
  const closeDialogue = () => {
    dialogueRef.current = null;
    setDialogue(null);
    canvas.current?.focus({ preventScroll: true });
  };
  const interact = () => {
    const station = stations.find((s) => s.id === runtime.current.near);
    if (station) openDialogue(station);
    else
      setMessage(
        "Move closer to a guide or the portal. You can also choose a destination in your quest log.",
      );
  };
  const navigate = (station: Station) => {
    closeDialogue();
    runtime.current.keys.clear();
    if (reduced) {
      runtime.current.x = station.x;
      runtime.current.y = station.y;
      runtime.current.near = station.id;
      setNear(station.id);
      openDialogue(station);
      return;
    }
    runtime.current.route = findRoute(runtime.current, station);
    runtime.current.pending = station.id;
    setMessage(`Walking to ${station.name}…`);
    canvas.current?.focus({ preventScroll: true });
  };
  const takeSpark = () => {
    if (!dialogue || dialogue.id === "portal") return;
    const next = new Set(foundRef.current);
    next.add(dialogue.id);
    foundRef.current = next;
    setFound([...next]);
    setMessage(
      next.size === 3
        ? "All three sparks found! The creation portal is open."
        : `${dialogue.spark} spark collected! ${next.size} of 3 found.`,
    );
    closeDialogue();
  };
  const reset = () => {
    runtime.current = makeRuntime();
    foundRef.current = new Set();
    setFound([]);
    setNear(null);
    closeDialogue();
    setMessage(
      "A fresh adventure. Find the three guides to gather your sparks.",
    );
  };
  useEffect(() => {
    const element = dialog.current!;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    element.showModal();
    canvas.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      element.close();
      previous?.focus({ preventScroll: true });
    };
  }, []);
  useEffect(() => {
    const element = canvas.current!,
      context = element.getContext("2d")!;
    context.imageSmoothingEnabled = false;
    const background = makeWorld();
    let frame = 0,
      last = performance.now(),
      lastDraw = 0,
      time = 0;
    const release = (e: KeyboardEvent) =>
      runtime.current.keys.delete(
        e.key.length === 1 ? e.key.toLowerCase() : e.key,
      );
    const clear = () => {
      runtime.current.keys.clear();
      last = performance.now();
    };
    window.addEventListener("keyup", release);
    window.addEventListener("blur", clear);
    document.addEventListener("visibilitychange", clear);
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min((now - last) / 1000, 0.04);
      last = now;
      if (document.hidden) return;
      time += dt;
      const game = runtime.current;
      let dx = 0,
        dy = 0,
        moving = false;
      if (!dialogueRef.current) {
        for (const key of game.keys) {
          const direction = directions[key];
          if (direction) {
            dx += direction.x;
            dy += direction.y;
          }
        }
        if (dx || dy) {
          game.route = [];
          game.pending = null;
          const length = Math.hypot(dx, dy);
          dx = (dx / length) * 88 * dt;
          dy = (dy / length) * 88 * dt;
        } else if (game.route.length) {
          const target = game.route[0],
            distance = Math.hypot(target.x - game.x, target.y - game.y);
          if (distance < 1.5) {
            game.route.shift();
          } else {
            const step = Math.min(95 * dt, distance);
            dx = ((target.x - game.x) / distance) * step;
            dy = ((target.y - game.y) / distance) * step;
          }
        }
        if (dx && canWalk(game.x + dx, game.y)) {
          game.x += dx;
          game.face = dx < 0 ? -1 : 1;
          moving = true;
        }
        if (dy && canWalk(game.x, game.y + dy)) {
          game.y += dy;
          moving = true;
        }
        const nearby =
          stations.find((s) => Math.hypot(s.x - game.x, s.y - game.y) < 25)
            ?.id ?? null;
        if (nearby !== game.near) {
          game.near = nearby;
          setNear(nearby);
        }
        if (game.pending && !game.route.length) {
          const station = stations.find((s) => s.id === game.pending);
          game.pending = null;
          if (
            station &&
            Math.hypot(station.x - game.x, station.y - game.y) < 25
          )
            openDialogue(station);
        }
      }
      if (now - lastDraw > 1000 / 30) {
        drawFrame(
          context,
          background,
          game,
          foundRef.current,
          time,
          moving,
          game.face,
          game.route.at(-1),
          game.near,
          reduced,
        );
        lastDraw = now;
      }
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keyup", release);
      window.removeEventListener("blur", clear);
      document.removeEventListener("visibilitychange", clear);
    };
  }, [reduced, openDialogue]);
  useEffect(() => {
    if (dialogue)
      dialog.current
        ?.querySelector<HTMLButtonElement>(".game-dialogue button")
        ?.focus();
  }, [dialogue]);
  const nearStation = stations.find((s) => s.id === near);
  return (
    <dialog
      ref={dialog}
      className="adventure-dialog"
      aria-labelledby="adventure-title"
      onKeyDown={(e) => {
        if (e.key !== "Tab") return;
        const controls = Array.from(
          e.currentTarget.querySelectorAll<HTMLElement>(
            'button:not(:disabled), [tabindex="0"], a[href]',
          ),
        ).filter((el) => el.getClientRects().length > 0);
        const first = controls[0],
          last = controls.at(-1);
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div className="game-topbar">
        <div className="game-brand">
          <Gamepad2 size={23} />
          <div>
            <span>A PLAYABLE INVITATION</span>
            <h2 id="adventure-title">The starter island</h2>
          </div>
        </div>
        <div className="game-top-actions">
          <span
            className="game-spark-counter"
            aria-label={`${found.length} of 3 sparks collected`}
          >
            <Sparkles size={15} />
            {found.length}/3
          </span>
          <button
            onClick={reset}
            className="game-icon-button"
            aria-label="Restart adventure"
          >
            <RotateCcw size={18} />
          </button>
          <button
            onClick={onClose}
            className="game-icon-button"
            aria-label="Close adventure"
          >
            <X size={21} />
          </button>
        </div>
      </div>
      <div className="game-layout">
        <div className="game-play-area">
          <div className="game-world-shell">
            <canvas
              ref={canvas}
              width={WIDTH}
              height={HEIGHT}
              tabIndex={0}
              className="game-canvas"
              aria-label="Starter island. Use arrow keys or W A S D to move, E to interact, or click a destination. The quest log offers an accessible alternative."
              aria-describedby="game-controls-help"
              onBlur={() => runtime.current.keys.clear()}
              onKeyDown={(e) => {
                const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
                if (directions[key]) {
                  e.preventDefault();
                  runtime.current.keys.add(key);
                } else if (key === "e" || key === "Enter") {
                  e.preventDefault();
                  interact();
                }
              }}
              onPointerDown={(e) => {
                if (dialogueRef.current) return;
                const rect = e.currentTarget.getBoundingClientRect();
                const target = {
                  x: ((e.clientX - rect.left) / rect.width) * WIDTH,
                  y: ((e.clientY - rect.top) / rect.height) * HEIGHT,
                };
                runtime.current.keys.clear();
                runtime.current.route = findRoute(runtime.current, target);
                runtime.current.pending = null;
                e.currentTarget.focus({ preventScroll: true });
              }}
            >
              Use the quest log buttons to visit each guide, gather sparks, and
              open the registration portal.
            </canvas>
            <span className="game-world-label" aria-hidden="true">
              TINY WORLDS / STARTER ISLAND
            </span>
            {dialogue && (
              <div
                className="game-dialogue"
                role="region"
                aria-label={`${dialogue.name} conversation`}
              >
                <div
                  className="game-dialogue-name"
                  style={{ color: dialogue.color }}
                >
                  {dialogue.guide}
                  <button
                    onClick={closeDialogue}
                    aria-label="Close conversation"
                  >
                    <X size={17} />
                  </button>
                </div>
                <h3>
                  {dialogue.id === "portal" && found.length < 3
                    ? "A little spark goes a long way."
                    : dialogue.title}
                </h3>
                <p>
                  {dialogue.id === "portal" && found.length < 3
                    ? `The portal needs three sparks to wake up. You have ${found.length}. Visit the guides at the cottage, workshop, and team camp — each has something to share.`
                    : dialogue.text}
                </p>
                <p className="game-dialogue-detail">{dialogue.detail}</p>
                <div className="game-dialogue-actions">
                  {dialogue.id === "portal" ? (
                    found.length === 3 ? (
                      <button className="button primary" onClick={onRegister}>
                        CREATE YOUR CHARACTER <Sparkles size={15} />
                      </button>
                    ) : (
                      <button
                        className="button secondary"
                        onClick={closeDialogue}
                      >
                        KEEP EXPLORING
                      </button>
                    )
                  ) : found.includes(dialogue.id) ? (
                    <button
                      className="button secondary"
                      onClick={closeDialogue}
                    >
                      <Check size={15} /> SPARK COLLECTED · CONTINUE
                    </button>
                  ) : (
                    <button className="button primary" onClick={takeSpark}>
                      <Sparkles size={15} /> TAKE {dialogue.spark.toUpperCase()}{" "}
                      SPARK
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
          <div className="game-controls">
            <div className="game-control-copy" id="game-controls-help">
              <span>
                <kbd>W A S D</kbd> / <kbd>↑ ← ↓ →</kbd> move · <kbd>E</kbd>{" "}
                interact
              </span>
              <span>Or click / tap anywhere to walk.</span>
            </div>
            <button
              className="game-interact"
              disabled={!near || !!dialogue}
              onClick={interact}
            >
              {nearStation ? `Talk · ${nearStation.name}` : "Move near a guide"}
              <span>E</span>
            </button>
          </div>
          <div className="game-touch-controls" aria-label="Movement controls">
            {[
              { key: "ArrowUp", label: "Move up", Icon: ArrowUp },
              { key: "ArrowLeft", label: "Move left", Icon: ArrowLeft },
              { key: "ArrowDown", label: "Move down", Icon: ArrowDown },
              { key: "ArrowRight", label: "Move right", Icon: ArrowRight },
            ].map(({ key, label, Icon }) => (
              <button
                key={key}
                aria-label={label}
                disabled={!!dialogue}
                onPointerDown={(e) => {
                  e.preventDefault();
                  e.currentTarget.setPointerCapture(e.pointerId);
                  runtime.current.keys.add(key);
                }}
                onPointerUp={() => runtime.current.keys.delete(key)}
                onPointerCancel={() => runtime.current.keys.delete(key)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    runtime.current.keys.add(key);
                  }
                }}
                onKeyUp={() => runtime.current.keys.delete(key)}
                onBlur={() => runtime.current.keys.delete(key)}
              >
                <Icon size={20} />
              </button>
            ))}
          </div>
          <p className="game-status" role="status">
            {message}
          </p>
        </div>
        <aside className="game-quest-log">
          <p className="eyebrow">YOUR FIRST QUEST</p>
          <h3>
            Find your
            <br />
            <em>creative spark.</em>
          </h3>
          <p>
            Meet the guides, gather three sparks, then step through the portal.
          </p>
          <ol>
            {stations
              .filter((s) => s.id !== "portal")
              .map((station) => (
                <li
                  key={station.id}
                  className={found.includes(station.id) ? "done" : ""}
                >
                  <button onClick={() => navigate(station)}>
                    <span className="game-task-icon">
                      {found.includes(station.id) ? (
                        <Check size={16} />
                      ) : (
                        <Sparkles size={16} />
                      )}
                    </span>
                    <span>
                      <strong>{station.spark}</strong>
                      <small>Visit {station.name}</small>
                    </span>
                  </button>
                </li>
              ))}
          </ol>
          <button
            className={`game-portal-action ${found.length === 3 ? "unlocked" : ""}`}
            onClick={() => navigate(stations[3])}
          >
            <span aria-hidden="true">◈</span>
            <span>
              {found.length === 3
                ? "Enter the creation portal"
                : "Visit the sleeping portal"}
              <small>
                {found.length === 3
                  ? "Your next chapter is ready."
                  : "Gather all three sparks to open it."}
              </small>
            </span>
          </button>
          <div className="game-event-note">
            <strong>
              {event.shortDate} · {event.entry}
            </strong>
            <span>
              {event.time} · {event.venue}
            </span>
            <span>Ages {event.ages} · Beginners welcome</span>
          </div>
        </aside>
      </div>
      <div className="game-bottom-bar">
        <span>Fictional recruitment demo · no personal data in this game</span>
        <button onClick={onRegister}>Skip game · Demo registration</button>
      </div>
    </dialog>
  );
}
