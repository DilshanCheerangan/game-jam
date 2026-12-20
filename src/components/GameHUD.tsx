import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
const links = [
  ["home", "Home"],
  ["about", "About"],
  ["worlds", "Worlds"],
  ["programme", "Programme"],
  ["register", "Register"],
];
export function GameHUD() {
  const [active, setActive] = useState("home");
  const [open, setOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const progress = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("main > section[id]"),
    );
    let ticking = false;
    let frame = 0;
    const update = () => {
      ticking = false;
      const scroll = window.scrollY;
      setCompact(scroll > 50);
      if (progress.current)
        progress.current.style.transform = `scaleX(${scroll / Math.max(1, document.documentElement.scrollHeight - innerHeight)})`;
      const current = sections
        .filter((s) => s.getBoundingClientRect().top < innerHeight * 0.45)
        .at(-1);
      setActive(current?.id ?? "home");
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        frame = requestAnimationFrame(update);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    update();
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open]);
  const level = [
    "home",
    "about",
    "worlds",
    "inventory",
    "programme",
    "studio",
    "register",
    "faq",
  ].indexOf(active);
  return (
    <header className={`hud ${compact ? "compact" : ""}`}>
      <div className="hud-inner">
        <a href="#home" className="wordmark" aria-label="GDA CUSAT home">
          <img
            src="/gda-logo.png"
            alt=""
            className="wordmark-logo"
            width={36}
            height={36}
          />
          <span>
            GDA<span className="wordmark-small">CUSAT</span>
          </span>
        </a>
        <nav
          aria-label="Main navigation"
          id="main-navigation"
          className={open ? "nav open" : "nav"}
        >
          {links.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={active === id ? "location" : undefined}
              onClick={() => setOpen(false)}
              className={id === "register" ? "nav-register" : ""}
            >
              {label}
              {active === id && <span className="nav-dot" />}
            </a>
          ))}
        </nav>
        <span className="hud-level">
          LVL {String(Math.max(0, level)).padStart(2, "0")} <span>✦</span>
        </span>
        <button
          ref={toggle}
          className="menu-button"
          aria-expanded={open}
          aria-controls="main-navigation"
          aria-label={open ? "Close navigation" : "Open navigation"}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      <div className="hud-progress" ref={progress} />
    </header>
  );
}
