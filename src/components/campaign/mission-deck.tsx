"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AssemblyFigure, missionIdentity, MissionSymbol } from "@/components/brand/union-mark";
import { MissionArt } from "./mission-art";
import { gsap, ScrollTrigger, useGSAP } from "./motion-eases";
import { missionDetails } from "./mission-details";

const count = missionIdentity.length;
const wrap = (index: number) => (index + count) % count;

export function MissionDeck({ path }: { path: string }) {
  const [active, setActive] = useState(0);
  const deck = useRef<HTMLDivElement>(null);
  const current = useRef(0);
  const scrollStage = useRef<ScrollTrigger | null>(null);
  const start = useRef<{ x: number; y: number } | null>(null);

  function show(next: number) {
    if (current.current === next) return;
    current.current = next;
    setActive(next);
    deck.current?.dispatchEvent(new CustomEvent("mission-select", { detail: next }));
  }

  useGSAP(() => {
    const track = deck.current;
    const stage = track?.querySelector(".deck-stage");
    if (!track || !stage) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference) and (min-height: 640px)", () => {
      if (getComputedStyle(stage).position !== "sticky") return;
      const progressBar = stage.querySelector(".deck-progress-fill");
      const setProgress = progressBar ? gsap.quickSetter(progressBar, "scaleX") : undefined;
      const chapter = (progress: number) => Math.min(count - 1, Math.floor(progress * count));
      const trigger = ScrollTrigger.create({
        trigger: track,
        start: () => "top " + getComputedStyle(stage).top,
        end: () => "+=" + Math.max(1, track.offsetHeight - stage.getBoundingClientRect().height),
        onUpdate(self) {
          setProgress?.(self.progress);
          if (!self.isActive && self.progress === 0 && self.direction === 1 && current.current !== 0) return;
          const next = chapter(self.progress);
          show(next);
          const hash = "#misi-" + missionIdentity[next].key;
          if (location.hash.startsWith("#misi-") && location.hash !== hash) history.replaceState(null, "", hash);
        },
      });
      scrollStage.current = trigger;
      return () => { scrollStage.current = null; };
    });
    return () => media.revert();
  }, { scope: deck });

  function choose(index: number, updateHash = true) {
    const next = wrap(index);
    const trigger = scrollStage.current;
    if (trigger) {
      const progress = (next + .34) / count;
      window.scrollTo({ top: trigger.start + (trigger.end - trigger.start) * progress, behavior: "instant" });
      trigger.update();
    }
    show(next);
    if (updateHash) {
      const hash = "#misi-" + missionIdentity[next].key;
      if (hash !== location.hash) history.replaceState(null, "", hash);
    }
  }

  const chooseRef = useRef(choose);
  useEffect(() => { chooseRef.current = choose; });
  useEffect(() => {
    function syncHash() {
      const index = missionIdentity.findIndex(({ key }) => location.hash === "#misi-" + key);
      if (index >= 0) chooseRef.current(index, false);
    }
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);

  return <div className="festival-deck" data-union-story="" ref={deck}>
    <div className="deck-stage" data-mission={missionIdentity[active].key}>
    <header className="deck-heading">
      <AssemblyFigure />
      <div><h2>Empat misi fisik</h2><p className="deck-hint">Gulir untuk mengenal tiap misi.</p></div>
    </header>
    <nav className="campaign-mission-index deck-fan" aria-label="Daftar misi"
      onTouchStart={event => {
        const finger = event.touches[0];
        start.current = event.touches.length === 1 ? { x: finger.clientX, y: finger.clientY } : null;
      }}
      onTouchCancel={() => { start.current = null; }}
      onTouchEnd={event => {
        if (!start.current) return;
        const dx = event.changedTouches[0].clientX - start.current.x;
        const dy = event.changedTouches[0].clientY - start.current.y;
        start.current = null;
        if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.5)) choose(active + (dx < 0 ? 1 : -1));
      }}>
      {missionIdentity.map(({ key, name }, index) => {
        const slot = index - active;
        return <article key={key} className="campaign-mission deck-card" id={"misi-" + key}
          data-mission={key} data-slot={slot} data-active={index === active || undefined}>
          <div className="deck-arrival"><a href={"#misi-" + key} aria-current={index === active ? "location" : undefined}
            onClick={event => {
              if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button) return;
              event.preventDefault();
              choose(index);
            }}
            onKeyDown={event => {
              if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
              event.preventDefault();
              const next = wrap(index + (event.key === "ArrowRight" ? 1 : -1));
              choose(next);
              deck.current?.querySelectorAll<HTMLAnchorElement>(".deck-card a")[next]?.focus({ preventScroll: true });
            }}>
            <h3>{name}</h3>
            <MissionArt mission={key} />
          </a></div>
        </article>;
      })}
    </nav>
    <div className="deck-controls">
      {[-1, 1].map(step => <button key={step} type="button" onClick={() => choose(active + step)}
        aria-label={step < 0 ? "Misi sebelumnya" : "Misi berikutnya"}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M3 12h18m-7-7 7 7-7 7" transform={step < 0 ? "rotate(180 12 12)" : undefined} />
        </svg>
      </button>)}
      <div className="deck-count" aria-hidden="true"><span>0{active + 1} / 0{count}</span><div className="deck-progress"><span className="deck-progress-fill" /></div></div>
    </div>
    <div className="deck-captions" aria-live="polite" aria-atomic="true">
      {missionIdentity.map(({ name, key, line }, index) =>
        <div key={key} className="deck-caption" data-mission={key} data-active={active === index || undefined}>
          <h3>{name}</h3>
          <strong><MissionSymbol mission={key} />{line}</strong>
          <p>{missionDetails[key]}</p>
          {path && <Link className="campaign-link" href={path + "#misi-" + key}>Lihat detail {name} <span aria-hidden="true">↗</span></Link>}
        </div>)}
    </div>
    </div>
  </div>;
}
