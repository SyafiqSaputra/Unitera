import { gsap } from "./motion-eases";
import { modulePose, unionSegment, unionStory } from "./union-poses";
import type { createUnionScene } from "./union-webgl";

const semanticCenters = [.20, .36, .52, .68];

export function bindAssembly(story: HTMLElement, compact: boolean, signal: AbortSignal) {
  const stage = story.querySelector<HTMLElement>("[data-union-stage]");
  const canvas = stage?.querySelector("canvas");
  if (!stage || !canvas) return;
  const surface = stage;
  const pieces = Array.from(stage.querySelectorAll<SVGGElement>("[data-union-piece]"));
  const fallbackPoses = unionStory.map((beat) => pieces.map((_, i) => modulePose(beat, i)));
  const ease = gsap.parseEase("unitera.travel");
  let scene: ReturnType<typeof createUnionScene> | undefined;
  let hasLoaded = false;
  let present = false;
  let progress = 0;
  function renderVector(value: number) {
    const { next, amount } = unionSegment(value);
    const t = ease(amount);
    pieces.forEach((piece, index) => {
      const before = fallbackPoses[next - 1][index];
      const after = fallbackPoses[next][index];
      const final = fallbackPoses.at(-1)![index];
      const x = (gsap.utils.interpolate(before.x, after.x, t) - final.x) * 6;
      const y = -(gsap.utils.interpolate(before.y, after.y, t) - final.y) * 6;
      const rotation = gsap.utils.interpolate(before.rz, after.rz, t) - final.rz;
      const scale = gsap.utils.interpolate(before.scale, after.scale, t);
      const center = 32 + Math.sign(final.x) * 14;
      const baseline = 32 - Math.sign(final.y) * 14;
      piece.setAttribute("transform", `translate(${x} ${y}) translate(${center} ${baseline}) rotate(${rotation}) scale(${scale}) translate(${-center} ${-baseline})`);
    });
  }

  function render(value: number) {
    progress = value;
    if (!present || document.hidden) return;
    surface.dataset.progress = String(value.toFixed(3));
    if (surface.dataset.renderer !== "webgl") renderVector(value);
    scene?.setProgress(value);
  }

  const visible = new IntersectionObserver(([entry]) => {
    present = entry.isIntersecting;
    scene?.setVisible(present && !document.hidden);
    if (present) render(progress);
  });
  visible.observe(stage);

  const near = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting || hasLoaded || document.hidden) return;
    hasLoaded = true;
    near.disconnect();
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (!window.WebGL2RenderingContext || connection?.saveData) return;
    import("./union-webgl").then(({ createUnionScene: create }) => {
      if (signal.aborted) return;
      scene = create(canvas, {
        stage: surface,
        travel: ease,
        onLost() {
          scene?.dispose();
          scene = undefined;
          surface.dataset.renderer = "vector";
          delete surface.dataset.drawCalls;
          delete surface.dataset.triangles;
          delete surface.dataset.pixelRatio;
          render(progress);
        },
      });
      scene.setProgress(progress);
      scene.setVisible(present && !document.hidden);
    }).catch(() => {
      if (!signal.aborted) surface.dataset.renderer = "vector";
    });
  }, { rootMargin: "220px" });
  near.observe(stage);

  document.addEventListener("visibilitychange", () => {
    scene?.setVisible(present && !document.hidden);
    if (!document.hidden) {
      if (!hasLoaded) { near.unobserve(surface); near.observe(surface); }
      render(progress);
    }
  }, { signal });
  signal.addEventListener("abort", () => {
    visible.disconnect();
    near.disconnect();
    scene?.dispose();
    pieces.forEach((piece) => piece.removeAttribute("transform"));
    delete surface.dataset.renderer;
    delete surface.dataset.progress;
    delete surface.dataset.pixelRatio;
    delete surface.dataset.drawCalls;
    delete surface.dataset.triangles;
  }, { once: true });

  // A selection takes priority while browsing the deck. Native scrolling
  // controls the approach and the departure, including reverse travel.
  let focus: number | undefined;
  const position = { value: 0 };
  const slide = gsap.quickTo(position, "value", {
    ease: "power3.out", duration: .54, onUpdate: () => render(position.value),
  });
  story.addEventListener("mission-select", event => {
    focus = semanticCenters[(event as CustomEvent<number>).detail];
    slide(focus);
  }, { signal });
  signal.addEventListener("abort", () => slide.tween.kill(), { once: true });

  const scrub = { value: 0 };
  gsap.to(scrub, {
    value: 1,
    ease: "none",
    onUpdate: () => {
      if (scrub.value < .035 || scrub.value > .96) focus = undefined;
      if (focus !== undefined) return;
      slide.tween.pause();
      position.value = scrub.value;
      render(position.value);
    },
    scrollTrigger: {
      trigger: story, start: "top 78%", end: compact ? "bottom 58%" : "bottom 50%",
      scrub: compact ? .6 : .74,
    },
  });
}
