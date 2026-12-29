export const unionModules = [
  { x: -1, y: 1, color: "maze", turn: [14, 8, 90] },
  { x: 1, y: 1, color: "build", turn: [32, -14, -12] },
  { x: 1, y: -1, color: "blitz", turn: [-38, -15, 14] },
  { x: -1, y: -1, color: "strategy", turn: [18, 19, -23] },
] as const;

export const unionStory = [
  { progress: 0, spread: 1.7, focus: -1, emphasis: 0 },
  { progress: .12, spread: 1.65, focus: -1, emphasis: 0 },
  { progress: .20, spread: 1.65, focus: 0, emphasis: 1 },
  { progress: .28, spread: 1.56, focus: -1, emphasis: 0 },
  { progress: .36, spread: 1.56, focus: 1, emphasis: 1 },
  { progress: .44, spread: 1.49, focus: -1, emphasis: 0 },
  { progress: .49, spread: 1.49, focus: 2, emphasis: -.4 },
  { progress: .52, spread: 1.49, focus: 2, emphasis: 1 },
  { progress: .60, spread: 1.43, focus: -1, emphasis: 0 },
  { progress: .68, spread: 1.39, focus: 3, emphasis: 1 },
  { progress: .76, spread: 1.36, focus: -1, emphasis: 0 },
  { progress: .85, spread: 1.25, focus: -1, emphasis: 0 },
  { progress: .94, spread: 1.16, focus: -1, emphasis: 0 },
  { progress: 1, spread: 1.16, focus: -1, emphasis: 0 },
] as const;

type Beat = (typeof unionStory)[number];

export function unionSegment(progress: number) {
  const value = Math.min(1, Math.max(0, progress));
  const next = unionStory.findIndex((beat) => beat.progress >= value && beat.progress > 0);
  const before = unionStory[next - 1];
  const after = unionStory[next];
  return { next, amount: (value - before.progress) / (after.progress - before.progress) };
}

export function modulePose(beat: Beat, index: number) {
  const part = unionModules[index];
  const focus = beat.focus === index ? beat.emphasis : 0;
  const spread = beat.spread - Math.max(0, focus) * .27;
  // The resting silhouette is a Union Mark. Tilts disappear as the modules meet.
  const depth = (beat.spread - 1.16) * .5;
  return {
    x: part.x * spread,
    y: part.y * spread,
    z: (index % 2 ? -depth : depth) + focus * .65,
    rx: part.x * depth * 24 + part.turn[0] * focus,
    ry: part.y * depth * 22 + part.turn[1] * focus,
    rz: -90 * index + part.x * depth * 14 + part.turn[2] * focus,
    scale: 1 + Math.max(0, focus) * .08,
  };
}
