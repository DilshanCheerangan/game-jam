import { useEffect, useState } from "react";
import { Sprite } from "./Sprite";
import { useReducedMotion } from "../hooks/useReducedMotion";
export function BootScreen() {
  const reduced = useReducedMotion();
  const [show, setShow] = useState(() => {
    try {
      return sessionStorage.getItem("tiny-worlds-boot") !== "seen";
    } catch {
      return true;
    }
  });
  useEffect(() => {
    if (reduced) {
      setShow(false);
      return;
    }
    const timer = setTimeout(() => {
      setShow(false);
      try {
        sessionStorage.setItem("tiny-worlds-boot", "seen");
      } catch {
        /* Session storage is optional; no personal information is stored. */
      }
    }, 1050);
    return () => clearTimeout(timer);
  }, [reduced]);
  return show && !reduced ? (
    <div className="boot" aria-hidden="true">
      <Sprite />
      <p>Generating world...</p>
      <div className="boot-bar">
        <span />
      </div>
      <small>A little adventure is loading.</small>
    </div>
  ) : null;
}
