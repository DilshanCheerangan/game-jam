import { Gamepad2, ChevronUp } from "lucide-react";
import { Landscape, ParticleField } from "../components/Landscape";
import { Sprite } from "../components/Sprite";
export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-scene">
        <Landscape variant="footer" />
        <ParticleField color="#fbbf24" />
        <div className="campfire-glow" />
        <Sprite variant={3} className="resting-adventurer" />
      </div>
      <div className="footer-content">
        <p className="eyebrow">GDA CUSAT · 6 DECEMBER 2026</p>
        <h2>
          Keep it small.
          <br />
          <em>Make it playable.</em>
        </h2>
        <a className="button primary" href="#register">
          TRY REGISTRATION DEMO <span aria-hidden="true">✦</span>
        </a>
      </div>
      <div className="footer-bottom">
        <a href="#home" className="wordmark">
          <Gamepad2 size={27} />
          <span>
            GDA<span className="wordmark-small">CUSAT</span>
          </span>
        </a>
        <p>
          TINY WORLDS ’26
          <br />
          <span>6 December 2026 · CUSAT campus</span>
        </p>
        <a href="#home" className="return-link">
          RETURN TO SPAWN <ChevronUp size={17} />
        </a>
      </div>
      <div className="footer-legal">
        <p>
          A fictional recruitment demonstration for GDA CUSAT. No live
          registration.
        </p>
        <nav aria-label="Footer navigation">
          <a href="#about">About</a>
          <a href="#worlds">Worlds</a>
          <a href="#programme">Programme</a>
          <a href="#faq">FAQ</a>
        </nav>
      </div>
    </footer>
  );
}
