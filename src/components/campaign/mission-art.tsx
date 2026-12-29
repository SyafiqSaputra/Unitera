import type { missionIdentity } from "@/components/brand/union-mark";

type Mission = (typeof missionIdentity)[number]["key"];
const ink = "var(--ink)";
const paper = "var(--cream)";
const sun = "var(--amber)";
const violet = "var(--violet)";

function Eyes() {
  return <g fill={ink} stroke="none">
    <ellipse cx="124" cy="128" rx="8" ry="19" />
    <ellipse cx="178" cy="128" rx="8" ry="19" />
  </g>;
}

function Smile() {
  return <path d="M127 163Q152 189 177 163" fill="none" strokeWidth="6" />;
}

function Maze() {
  return <>
    <path fill="var(--pink)" d="M17 306V99Q17 30 94 30H217Q286 30 286 106V306Z"/>
    <path fill="none" strokeWidth="9" d="M21 104H55V68H120V32M87 68V103H56V160H19M200 32V68H245V109H285M164 32V80H201M57 200V245H99V276M283 209H248V245H164V289"/>
    <g transform="rotate(-10 150 141)">
      <ellipse cx="94" cy="132" rx="8" ry="19" fill={ink}/>
      <path d="M93 172Q112 198 142 185" fill="none" strokeWidth="6"/>
      <g className="mission-prop">
        <path d="M207 174L267 246" strokeWidth="30"/>
        <path d="M207 174L267 246" stroke={sun} strokeWidth="19"/>
        <circle cx="179" cy="127" r="57" fill={paper} strokeWidth="9" />
        <ellipse cx="174" cy="125" rx="16" ry="32" fill={ink}/>
        <path d="M194 91Q212 99 215 120" stroke={violet} fill="none" strokeWidth="7"/>
      </g>
    </g>
  </>;
}

function Build() {
  return <>
    <path fill={violet} d="M-15 308L22 215Q50 167 150 169Q258 162 281 222L320 308Z"/>
    <path fill={paper} d="M59 115Q59 72 151 72Q241 72 241 115V158Q241 220 151 220Q59 220 59 158Z"/>
    <g transform="translate(0 11)"><Eyes /><Smile /></g>
    <g className="mission-prop" transform="rotate(-6 150 90)">
      <path fill="var(--mint)" d="M52 94Q58 7 150 7Q235 7 245 96Z"/>
      <path fill="none" d="M89 72Q91 40 109 25M215 72Q211 40 195 25"/>
      <path fill="var(--mint)" d="M135 83L130 13Q130 3 140 3H158Q168 3 168 13L164 83Z"/>
      <rect x="28" y="78" width="244" height="26" rx="12" fill="var(--mint)" />
    </g>
    <path fill={ink} d="M53 201L79 194L97 254H206L222 195L248 207L234 269V300H65V262Z"/>
    <circle cx="85" cy="266" r="8" fill={sun}/><circle cx="218" cy="266" r="8" fill={sun}/>
  </>;
}

function Blitz() {
  return <g transform="rotate(7 150 150)">
    <path fill={sun} d="M3 284L54 210L-19 178L56 147L12 71L89 89L84 12L144 67L198 3L201 75L281 41L246 119L315 134L251 180L324 237L241 235L266 316L190 274L176 339L110 291L51 333L81 253Z"/>
    <g className="mission-prop">
      <path fill={ink} d="M36 114H269L251 174Q216 199 171 166L153 135L132 166Q92 200 54 174Z"/>
      <path stroke={paper} strokeWidth="7" d="M82 128L68 150M101 128L87 150M205 128L191 150M224 128L210 150"/>
    </g>
    <path fill={paper} d="M109 198Q152 213 192 198Q181 239 153 239Q123 239 109 198Z"/>
  </g>;
}

function Strategy() {
  return <>
    <path d="M8 309Q23 211 88 185H217Q284 215 293 309Z" fill={ink}/>
    <path d="M40 143C40 30 261 30 261 143C261 250 40 250 40 143Z" fill="var(--mint)"/>
    <g transform="translate(0 22)"><Eyes/><Smile/></g>
    <g className="mission-prop" transform="translate(0 10) rotate(8 150 90)">
      <path d="M69 101L43 28L102 54L151 11L194 54L256 28L230 101Z" fill={sun}/>
      <rect x="61" y="88" rx="12" width="180" height="23" fill={sun}/>
      <path d="M151 47L165 64L151 81L137 64Z" fill={violet}/>
    </g>
    <path d="M81 211L150 244L219 211L190 285L150 244L109 285Z" fill={paper}/>
    <path d="M150 241L170 262L150 283L130 262Z" fill={sun}/>
  </>;
}

const portraits = { maze: Maze, build: Build, blitz: Blitz, strategy: Strategy };

export function MissionArt({ mission }: { mission: Mission }) {
  const Portrait = portraits[mission];
  return <svg viewBox="0 0 300 280" aria-hidden="true" focusable="false" className="mission-portrait"
    stroke={ink} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">
    <Portrait/>
  </svg>;
}
