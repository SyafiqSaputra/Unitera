import type { CSSProperties } from "react";
import Image from "next/image";
import { missionIdentity, UnionMark } from "@/components/brand/union-mark";

export function FestivalOpening() {
  return <div className="festival-opening" aria-hidden="true">
    <div className="opening-ribbon" />
    <div className="opening-curtain">
      <div className="opening-emblem">
        <UnionMark colored className="opening-union" />
        <Spark />
        <svg viewBox="0 0 320 130" fill="none" stroke="var(--cream)" strokeWidth="6" strokeLinecap="round">
          <path d="M78 56L51 32M67 76L23 72M73 97L45 110M242 56L269 32M253 76L297 72M247 97L275 110" />
        </svg>
      </div>
      <div className="opening-type">
        {Array.from("UNITERA", (letter, index) => <span key={letter} style={{ "--letter": index } as CSSProperties}>{letter}</span>)}
      </div>
    </div>
  </div>;
}

// Original festival print. Keep hands, impact marks and each physical piece
// independent so the same composition also works as a still poster.
export function Spark() {
  const points = Array.from({ length: 32 }, (_, i) => {
    const angle = i * Math.PI / 16;
    const r = i % 2 ? 72 : 99;
    return [Math.round(100 + Math.cos(angle) * r), Math.round(100 + Math.sin(angle) * r)].join(",");
  });
  return <svg className="play-spark" viewBox="0 0 200 200" aria-hidden="true">
    <polygon points={points.join(" ")} fill="var(--highlight)" stroke="var(--ink)" strokeWidth="3" strokeLinejoin="round" />
    <g transform="rotate(-13 100 100)" fill="var(--ink)">
      <ellipse cx="84" cy="82" rx="7" ry="18" /><ellipse cx="116" cy="82" rx="7" ry="18" />
      <path d="M61 108C73 157 131 157 140 108M55 112L67 105M133 105L147 111"
        fill="none" stroke="var(--ink)" strokeWidth="5" strokeLinecap="round" />
    </g>
  </svg>;
}

function Glove() {
  return <g stroke="var(--ink)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M177 60C249 62 330 11 380 -50L780 -250L855 -90L570 72C474 180 320 219 157 165Z" fill="var(--violet)" />
    <path d="M274 43Q303 100 280 182L311 181Q337 108 304 27Z" fill="var(--cream)" />
    <path d="M322 17Q360 95 331 178" fill="none" stroke="var(--cream)" strokeWidth="9"/>
    <path d="M174 58Q205 41 229 57Q252 100 219 177Q199 190 159 165Z" fill="var(--ink)" />
    <path d="M159 52Q180 43 201 58C219 80 207 148 185 170Q162 176 141 161Z" fill="var(--highlight)"/>
    <path d="M164 61C138 54 91 23 57 24C37 24 33 46 53 57L86 73C39 66 -36 76 -46 95C-55 116 -33 124 -15 118C6 112 37 106 52 108C23 121 4 144 13 159C18 169 31 170 45 163C46 181 63 186 83 176L114 156C137 165 157 159 172 146C190 127 197 76 164 61Z" fill="var(--cream)" />
    <path d="M86 73Q105 78 125 95M45 163Q60 145 84 134M114 156Q105 149 106 141M52 108Q67 103 77 105M140 93L154 100M134 107L148 114M128 120L141 127" fill="none"/>
  </g>;
}

export function PlaygroundPoster() {
  return <div className="campaign-intro-art" aria-hidden="true">
    <svg className="play-backdrop" viewBox="0 0 740 640" fill="none">
      <g stroke="var(--ink)" strokeWidth="3" strokeLinecap="round">
        <ellipse cx="379" cy="321" rx="340" ry="182" transform="rotate(-31 379 321)" strokeDasharray="9 11" />
        <path d="M139 211Q38 277 66 342M149 184Q86 215 53 265M549 512Q681 455 685 365M606 508Q654 483 676 451"/>
        <path d="M146 133l-46 -30m65 4l-23 -52m48 33l5 -30M620 540l41 35m-66 -18l15 46m-38 -39l-3 24" strokeWidth="7"/>
      </g>
      <path d="M82 365Q87 404 126 410Q84 416 80 456Q75 413 36 410Q76 405 82 365ZM453 24Q457 55 485 58Q454 63 452 94Q448 63 419 58Q448 55 453 24ZM698 249Q701 276 727 278Q701 281 698 308Q694 281 669 278Q694 274 698 249Z" fill="var(--ink)"/>
    </svg>
    <svg className="play-hands" viewBox="0 0 740 640">
      <g className="play-glove"><g transform="translate(508 84) rotate(-19) scale(.89)"><Glove /></g></g>
      <g className="play-glove"><g transform="translate(247 519) rotate(128) scale(.96)"><Glove /></g></g>
    </svg>
    <div className="play-assembly">
      {missionIdentity.map(({ key }) =>
        <div className="play-piece" key={key} data-piece={key}>
          <div className="piece-pose"><picture>
            <source media="(max-width: 767px)" srcSet="/brand/union-assembly-mobile.webp" />
            <Image src="/brand/union-assembly-desktop.webp" alt="" width={1000} height={860}
              unoptimized loading="eager" fetchPriority="high" />
          </picture></div>
        </div>)}
      <Spark />
    </div>
  </div>;
}

export function TeamPrint() {
  return <div className="campaign-connection-art" aria-hidden="true">
    <svg viewBox="0 0 640 420" fill="none">
      <ellipse cx="320" cy="210" rx="274" ry="152" stroke="var(--ink)" strokeWidth="3" strokeDasharray="8 12"/>
      <g className="team-hand"><g transform="translate(459 105) rotate(-24) scale(.82)"><Glove /></g></g>
      <g className="team-hand"><g transform="translate(181 315) rotate(156) scale(.82)"><Glove /></g></g>
    </svg>
    <Spark />
  </div>;
}
