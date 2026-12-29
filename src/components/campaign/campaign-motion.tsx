"use client";

import { useRef, useState } from "react";
import { bindAssembly } from "./assembly-motion";
import { gsap, ScrollTrigger, useGSAP } from "./motion-eases";

function bindPosterVisibility(root: HTMLElement, signal: AbortSignal) {
  const copy = root.querySelector(".campaign-intro-copy");
  if (!copy) return;
  let visible = false;
  const update = () => copy.toggleAttribute("data-visible", visible && !document.hidden);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  });
  observer.observe(copy);
  document.addEventListener("visibilitychange", update, { signal });
  signal.addEventListener("abort", () => {
    observer.disconnect();
    copy.removeAttribute("data-visible");
  }, { once: true });
}

function bindPointer(surface: HTMLElement, signal: AbortSignal) {
  const pin = surface.querySelector<HTMLElement>(".campaign-stage-pin");
  if (!pin) return;
  const followX = gsap.quickTo(pin, "x", { duration: .14, ease: "unitera.engage" });
  const followY = gsap.quickTo(pin, "y", { duration: .14, ease: "unitera.engage" });
  const fade = gsap.quickTo(pin, "opacity", { duration: .14, ease: "unitera.engage" });
  surface.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    followX(event.offsetX);
    followY(event.offsetY);
    fade(1);
  }, { passive: true, signal });
  surface.addEventListener("pointerleave", () => fade(0), { signal });
  window.addEventListener("blur", () => fade(0), { signal });
  signal.addEventListener("abort", () => { followX.tween.kill(); followY.tween.kill(); fade.tween.kill(); }, { once: true });
}

// The poster hands release the assembly into the next chapter. Its four
// pieces share a pivot, so their spacing remains intact when scrolling back.
function posterMotion(root: HTMLElement, compact: boolean) {
  const hero = root.querySelector<HTMLElement>(".campaign-intro");
  if (!hero) return;
  const art = hero.querySelector<HTMLElement>(".campaign-intro-art");
  if (!art) return;
  const distance = compact ? 22 : 54;
  const release = gsap.timeline({
    defaults: { duration: 1, ease: "none" },
    scrollTrigger: {
      trigger: hero, start: "top top", end: "bottom 4%", scrub: .48,
    },
  });
  release.to(art.querySelector(".play-assembly"), { rotation: compact ? 17 : 27, scale: .92 }, 0)
    .to(art.querySelector(".play-spark"), { rotation: -26, scale: 1.075 }, 0)
    .to(art.querySelectorAll(".play-glove"), {
      x: (i) => i ? -distance : distance, y: (i) => i ? distance : -distance,
    }, 0)
    .to(art.querySelector(".play-backdrop"), { rotation: -9, scale: .97 }, 0);
}

function chapterMotion(root: HTMLElement, compact: boolean) {
  const manifesto = root.querySelector<HTMLElement>(".campaign-manifesto");
  const team = root.querySelector<HTMLElement>(".campaign-connection");
  if (manifesto) {
    const entry = gsap.timeline({
      scrollTrigger: { trigger: manifesto, start: "top 85%", once: true },
      defaults: { ease: "unitera.reveal", duration: .6 },
    });
    entry.from(manifesto.querySelectorAll("h2 span"), {
      x: (i) => i ? 26 : -26, stagger: .07,
    }).from(manifesto.querySelectorAll(".campaign-manifesto-art path[stroke]"), {
      x: (i) => (i % 2 ? 1 : -1) * 210, stagger: .07, ease: "unitera.travel",
    }, .03).from(manifesto.querySelector(".campaign-track-junction"), {
      scale: .25, rotation: 90, transformOrigin: "center", ease: "unitera.settle",
    }, .37);
  }
  if (team) {
    const print = team.querySelector(".campaign-connection-art");
    const meet = gsap.timeline({
      scrollTrigger: { trigger: print, start: "top 95%", end: "center 44%", scrub: .68 },
      defaults: { duration: 1, ease: "sine.inOut" },
    });
    meet.from(team.querySelectorAll(".team-hand"), {
      x: (i) => i ? -146 : 146, y: (i) => i ? 72 : -72,
    }, 0).from(team.querySelector(".play-spark"), {
      scale: .46, rotation: -96, ease: "unitera.settle",
    }, .24);
  }
  for (const section of root.querySelectorAll<HTMLElement>(".campaign-manifesto-art, .campaign-connection-art")) {
    gsap.fromTo(section, { yPercent: compact ? -4 : -6 }, {
      yPercent: compact ? 4 : 6, ease: "none",
      scrollTrigger: { trigger: section.parentElement!, start: "top bottom", end: "bottom top", scrub: .65 },
    });
  }
}

export function PosterPause() {
  const [paused, setPaused] = useState(false);
  return <button type="button" className="poster-pause" aria-label="Jeda animasi poster"
    title={paused ? "Putar animasi" : "Jeda animasi"} aria-pressed={paused} onClick={() => setPaused(!paused)}>
    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d={paused ? "M3 1L15 8L3 15Z" : "M3 1H6V15H3ZM10 1H13V15H10Z"} />
    </svg>
  </button>;
}

export function CampaignMotion() {
  const anchor = useRef<HTMLSpanElement>(null);
  useGSAP(() => {
    const root = anchor.current?.closest<HTMLElement>(".v4-campaign[data-poster]");
    if (!root) return;
    const media = gsap.matchMedia();
    media.add({
      allowed: "(prefers-reduced-motion: no-preference)",
      compact: "(max-width: 767px)",
      pointer: "(hover: hover) and (pointer: fine)",
    }, ({ conditions }) => {
      if (!conditions?.allowed) {
        root.dataset.dismissed = "";
        root.dataset.introPlayed = "";
        return;
      }
      const cleanup = new AbortController();
      const compact = conditions.compact;
      const header = root.querySelector<HTMLElement>(".campaign-nav");
      if (header) {
        const mark = (active: boolean) => {
          if (active) header.dataset.scrolled = "";
          else delete header.dataset.scrolled;
        };
        for (const link of header.querySelectorAll<HTMLAnchorElement>(".campaign-links a")) {
          const section = root.querySelector(link.hash);
          if (!section) continue;
          ScrollTrigger.create({
            trigger: section, start: "top 28%", end: "bottom 28%",
            onToggle: self => {
              if (self.isActive) link.setAttribute("aria-current", "location");
              else link.removeAttribute("aria-current");
            },
          });
          cleanup.signal.addEventListener("abort", () => link.removeAttribute("aria-current"), { once: true });
        }
        ScrollTrigger.create({
          start: 32, end: "max",
          onEnter: () => mark(true), onLeaveBack: () => mark(false),
          onRefresh: (trigger) => mark(trigger.scroll() > 32),
        });
        const headerSize = new ResizeObserver(([entry]) => {
          const height = Math.ceil(entry.borderBoxSize[0]?.blockSize ?? entry.contentRect.height);
          if (height > innerHeight * .26) header.dataset.flow = "";
          else delete header.dataset.flow;
          root.style.setProperty("--campaign-nav-offset", height > innerHeight * .26 ? "0px" : height + "px");
        });
        headerSize.observe(header);
        cleanup.signal.addEventListener("abort", () => {
          headerSize.disconnect();
          mark(false);
          delete header.dataset.flow;
          root.style.removeProperty("--campaign-nav-offset");
        }, { once: true });
      }

      bindPosterVisibility(root, cleanup.signal);
      const historyNavigation = performance.getEntriesByType("navigation")
        .some((entry) => (entry as PerformanceNavigationTiming).type === "back_forward");
      if (historyNavigation || location.hash || scrollY >= 48) root.dataset.dismissed = "";
      const dismiss = () => { root.dataset.dismissed = ""; };
      for (const event of ["pointerdown", "keydown", "wheel", "touchstart", "scroll"]) {
        window.addEventListener(event, dismiss, { passive: true, signal: cleanup.signal, once: true });
      }
      root.dataset.introPlayed = "";

      posterMotion(root, compact);
      chapterMotion(root, compact);
      const story = root.querySelector<HTMLElement>("[data-union-story]");
      if (story) bindAssembly(story, compact, cleanup.signal);
      const stage = root.querySelector<HTMLElement>("[data-union-stage]");
      if (stage && conditions.pointer) bindPointer(stage, cleanup.signal);

      for (const section of root.querySelectorAll<HTMLElement>(".campaign-flow, .campaign-essentials")) {
        const elements = section.querySelectorAll(".campaign-flow ol li, .campaign-facts > div");
        const feedback = gsap.timeline({ scrollTrigger: { trigger: section, start: "top 82%", once: true } });
        const connector = section.querySelector(".campaign-flow-line");
        if (connector) feedback.from(connector, {
          [compact ? "scaleY" : "scaleX"]: .05, duration: .58, ease: "unitera.reveal",
        });
        if (elements.length) feedback.from(elements, {
          y: 14, duration: .48, stagger: .065, ease: "unitera.reveal",
        }, connector ? .10 : 0);
      }
      const faq = root.querySelector(".campaign-faq");
      if (faq) {
        gsap.from(faq.querySelectorAll("summary span"), {
          rotation: -90, scale: .45, duration: .38, stagger: .065, ease: "unitera.reveal",
          scrollTrigger: { trigger: faq, start: "top 85%", once: true },
        });
        faq.addEventListener("toggle", () => ScrollTrigger.refresh(), { capture: true, signal: cleanup.signal });
      }
      const finish = root.querySelector(".campaign-finale");
      if (finish) {
        gsap.timeline({ scrollTrigger: { trigger: finish, start: "top 82%", once: true } })
          .from(finish.querySelectorAll(".campaign-final-mark path"), {
            x: (i) => (i === 0 || i === 3 ? -1 : 1) * (compact ? 14 : 24),
            y: (i) => (i < 2 ? -1 : 1) * (compact ? 14 : 24),
            duration: .72, ease: "unitera.travel",
          })
          .from(finish.querySelectorAll("h2 span"), { x: -32, duration: .6, stagger: .075, ease: "unitera.reveal" }, .19);
      }
      return () => cleanup.abort();
    });
    return () => media.revert();
  });
  return <span ref={anchor} hidden />;
}
