import { cn } from "@/lib/utils";

const arm = "M12 8H26Q28 8 28 10V15Q28 17 26 17H19Q17 17 17 19V26Q17 28 15 28H10Q8 28 8 26V13Q8 8 12 8Z";

export const missionIdentity = [
  { key: "maze", name: "Mind Maze", line: "Satukan petunjuk.", color: "Primary Violet" },
  { key: "build", name: "Build Lab", line: "Bangun bersama.", color: "Golden Amber" },
  { key: "blitz", name: "Brain Blitz", line: "Pikir cepat, bersama.", color: "Fresh Mint" },
  { key: "strategy", name: "Strategy Room", line: "Ambil keputusan sebagai tim.", color: "Soft Pink" },
] as const;

export function UnionMark({ className, colored = false }: { className?: string; colored?: boolean }) {
  return <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false" fill="currentColor">
    {missionIdentity.map(({ key }, index) => <path key={key} d={arm} transform={`rotate(${index * 90} 32 32)`}
      fill={colored ? `var(--mission-${key})` : undefined} />)}
  </svg>;
}

export function BrandLockup({ stacked = false }: { stacked?: boolean }) {
  return <span className={cn("v4-brand-lockup", stacked && "v4-brand-lockup--stacked")}>
    <UnionMark /><span>UNITERA</span>
  </span>;
}

export function AssemblyFigure() {
  return <div className="campaign-assembly" data-union-stage aria-hidden="true">
    <svg viewBox="0 0 64 64" focusable="false">
      {missionIdentity.map(({ key }, index) => <g key={key} data-union-piece>
        <path d={arm} fill={`var(--mission-${key})`} transform={`rotate(${index * 90} 32 32)`} />
      </g>)}
    </svg>
    <canvas />
    <span className="campaign-stage-pin" />
  </div>;
}

const assembly = [
  { x: 85, y: 48, tilt: -10 },
  { x: 252, y: 24, tilt: 9 },
  { x: 271, y: 176, tilt: 8 },
  { x: 92, y: 211, tilt: -9 },
];

export function UnionArtwork() {
  return <svg className="v4-union-art" viewBox="0 0 440 364" aria-hidden="true" focusable="false">
    <g className="v4-art-grid" fill="none">
      <path d="M24 24H416V340H24ZM24 182H416M220 24V340" />
      <circle cx="220" cy="182" r="118" />
      <circle cx="220" cy="182" r="76" />
      <path d="M54 43v16m-8-8h16m324-8v16m-8-8h16M54 304v16m-8-8h16m324-8v16m-8-8h16" />
    </g>
    <g className="v4-art-target" transform="translate(156 118) scale(2)">
      {missionIdentity.map(({ key }, index) => <path key={key} d={arm} transform={`rotate(${index * 90} 32 32)`} />)}
    </g>
    {missionIdentity.map(({ key }, index) => {
      const { x, y, tilt } = assembly[index];
      return <g key={key} transform={`translate(${x} ${y}) rotate(${tilt}) skewX(-12) scale(2.47)`} fill={`var(--mission-${key})`}>
        <g transform={`rotate(${index * 90} 25 25) translate(0 -16)`}>
          <path d={arm} className="v4-art-shadow" transform="translate(3 6)" />
          <path d={arm} />
          <path d={arm} className="v4-art-edge" />
        </g>
      </g>;
    })}
  </svg>;
}

export function UnionTracks() {
  return <svg viewBox="0 0 480 192" aria-hidden="true" focusable="false" fill="none">
    <path d="M0 96H480M240 0V192" className="campaign-track-guide" />
    <path d="M0 29H80L146 95H193V71H215" stroke="var(--mission-maze)" />
    <path d="M480 29H387L324 91H285V71H265" stroke="var(--mission-build)" />
    <path d="M0 162H102L141 123H193V144H215" stroke="var(--mission-strategy)" />
    <path d="M480 161H401L343 104H286V144H265" stroke="var(--mission-blitz)" />
    <path d="M203 83V66H220M259 66H276V83M276 122V139H259M220 139H203V122"
      className="campaign-track-junction" />
  </svg>;
}

const motifs: Record<(typeof missionIdentity)[number]["key"], string> = {
  maze: "M8 44V12H40V24H21V44ZM31 45V33H47V17H56V45Z",
  build: "M8 40H56V52H8ZM13 25H51V37H13ZM21 10H43V22H21Z",
  blitz: "M9 12H28V28H9ZM36 12H55V28H36ZM9 36H28V52H9ZM36 36H55V52H36Z",
  strategy: "M32 8L49 25L32 42L15 25ZM8 35L23 50L16 57L3 44ZM56 35L61 44L48 57L41 50Z",
};

export function MissionSymbol({ mission }: { mission: keyof typeof motifs }) {
  return <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false" fill="currentColor">
    {motifs[mission].match(/M[^M]+/g)?.map((shape) => <path key={shape} d={shape} />)}
  </svg>;
}
