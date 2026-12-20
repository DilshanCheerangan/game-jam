import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SceneTransition } from "./components/SceneTransition";
import { BootScreen } from "./components/BootScreen";
import { GameHUD } from "./components/GameHUD";
import { Hero } from "./sections/Hero";
import { About } from "./sections/About";
import { WorldExplorer } from "./sections/WorldExplorer";
import { EventInventory } from "./sections/EventInventory";
import { QuestMap } from "./sections/QuestMap";
import { CharacterStudio } from "./sections/CharacterStudio";
import { Registration } from "./sections/Registration";
import { FAQ } from "./sections/FAQ";
import { Footer } from "./sections/Footer";
import { useReducedMotion } from "./hooks/useReducedMotion";
import { defaultCharacter, type CharacterConfig } from "./data/character";
gsap.registerPlugin(ScrollTrigger);
export default function App() {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [characterConfig, setCharacterConfig] =
    useState<CharacterConfig>(defaultCharacter);
  useEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      gsap.from(".hero-reveal", {
        y: 14,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        delay: 0.15,
        ease: "power2.out",
      });
      gsap.utils.toArray<HTMLElement>(".reveal").forEach((el) =>
        gsap.from(el, {
          y: 36,
          opacity: 0,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 96%",
            once: true,
          },
        }),
      );
      gsap.utils
        .toArray<HTMLElement>(".inventory-grid, .character-grid")
        .forEach((grid) => {
          gsap.from(grid.children, {
            y: 18,
            opacity: 0,
            duration: 0.55,
            stagger: 0.06,
            ease: "power2.out",
            scrollTrigger: { trigger: grid, start: "top 92%", once: true },
          });
        });
      gsap.utils
        .toArray<HTMLElement>("main > section")
        .forEach((section, index) => {
          const colors = [
            "#090b18",
            "#0c141a",
            "#101023",
            "#11151b",
            "#0b1819",
            "#131124",
            "#141122",
            "#0c141a",
          ];
          gsap.to(".ambient-backdrop", {
            backgroundColor: colors[index],
            duration: 1.2,
            scrollTrigger: {
              trigger: section,
              start: "top 60%",
              end: "bottom 60%",
              toggleActions: "play reverse play reverse",
            },
          });
        });
      gsap.to(".hero-scene", {
        y: 70,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }, root);
    return () => ctx.revert();
  }, [reduced]);
  return (
    <div ref={root}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div className="ambient-backdrop" aria-hidden="true" />
      <BootScreen />
      <GameHUD />
      <main id="main" tabIndex={-1}>
        <Hero customSprite={characterConfig} />
        <SceneTransition chapter="CHAPTER 01" destination="THE VILLAGE" />
        <About />
        <SceneTransition tone="magic" chapter="CHAPTER 02" destination="WORLDS UNFOLD" />
        <WorldExplorer />
        <SceneTransition chapter="CHAPTER 03" destination="JAM SPECS" />
        <EventInventory />
        <SceneTransition tone="gold" chapter="CHAPTER 04" destination="THE QUEST MAP" />
        <QuestMap />
        <SceneTransition tone="magic" chapter="CHAPTER 05" destination="CHARACTER STUDIO" />
        <CharacterStudio
          config={characterConfig}
          onChange={setCharacterConfig}
        />
        <SceneTransition tone="gold" chapter="CHAPTER 06" destination="JAMMER PROFILE" />
        <Registration customSprite={characterConfig} />
        <SceneTransition chapter="CHAPTER 07" destination="FAQ" />
        <FAQ />
      </main>
      <Footer />
    </div>
  );
}
