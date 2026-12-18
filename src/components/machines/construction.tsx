import type { Machine } from "./types";
import { Beacon, C, F, Glass, Ground, Lamp, Louvres, Pin, Rail, Ram, range, Seam, Stack, Track, Wheel } from "./kit";

/*
 * The six construction machines. Each faces right on a 300 × 184 stage, shaded by the shared
 * gradients. Classes such as eq-arm mark the parts that move while a card is hovered.
 */

/** An operator cab: amber frame, two windows, door seam, roof with a beacon. */
function OperatorCab({ x, y, w, h, lean = 6 }: { x: number; y: number; w: number; h: number; lean?: number }) {
  const r = x + w;
  return (
    <g>
      <path d={`M${x} ${y + h} V${y + 6} Q${x} ${y} ${x + 6} ${y} H${r - 4} Q${r} ${y} ${r + 1} ${y + 5} L${r + lean} ${y + h}Z`} fill={F.amber} />
      <path d={`M${x} ${y + h} V${y + 6} Q${x} ${y} ${x + 6} ${y} H${x + 8} V${y + h}Z`} fill="#000" opacity=".12" />
      <Glass d={`M${x + 6} ${y + 7} H${x + w * 0.55} V${y + h * 0.62} H${x + 6}Z`} />
      <Glass d={`M${x + w * 0.55 + 4} ${y + 7} H${r - 3} L${r + lean * 0.6} ${y + h * 0.62} H${x + w * 0.55 + 4}Z`} />
      <Seam d={`M${x + w * 0.55 + 2} ${y + 6} V${y + h - 2}`} />
      <path d={`M${x + w * 0.55 + 7} ${y + h * 0.72} h7`} stroke="#1b2532" strokeWidth="2.4" strokeLinecap="round" />
      <path d={`M${x - 3} ${y - 3} H${r + 3} V${y + 3} H${x - 3}Z`} fill={F.dark} />
      <path d={`M${x - 3} ${y - 3} H${r + 3}`} stroke="#fff" strokeOpacity=".3" strokeWidth="1" />
      <Beacon x={x + 8} y={y - 3} />
    </g>
  );
}

function Excavator() {
  return (
    <>
      <Ground rx={130} />
      <Track x={36} w={160} y={136} h={36} />
      <path d="M78 138 H172 V126 H78Z" fill={F.dark} />
      {/* house: counterweight, engine bay, walkway */}
      <path d="M40 130 V102 Q40 92 52 92 H72 V130Z" fill={F.dark} />
      <path d="M44 100 Q44 96 52 96 H68" stroke="#fff" strokeOpacity=".25" strokeWidth="1.5" fill="none" />
      <path d="M70 130 V96 Q70 90 76 90 H124 V130Z" fill={F.amber} />
      <path d="M70 96 Q70 90 76 90 H124 V96 H70Z" fill="#ffe08f" opacity=".7" />
      <Louvres x={80} y={104} w={32} n={4} gap={5} />
      <Seam d="M76 124 H122" />
      <Stack x={98} y={74} h={16} />
      <Rail d="M76 90 V83 H112 V90" />
      <OperatorCab x={118} y={62} w={42} h={68} />
      <path d="M114 128 H176 V136 H114Z" fill={F.amberDark} />
      {/* boom, stick and bucket */}
      <g className="eq-arm" style={{ transformOrigin: "164px 118px" }}>
        <path d="M156 124 L200 52 Q206 42 217 45 L258 58 L254 71 L216 61 Q211 60 209 64 L172 128Z" fill={F.amber} />
        <path d="M158 120 L200 52 Q206 43 216 46 L257 59" fill="none" stroke="#ffe08f" strokeWidth="2" strokeLinejoin="round" />
        <path d="M172 128 L209 64 Q211 60 216 61 L254 71" fill="none" stroke="#000" strokeOpacity=".25" strokeWidth="2" strokeLinejoin="round" />
        <path d="M168 114 L203 56 L246 66" fill="none" stroke="#1b2532" strokeWidth="1.6" strokeLinejoin="round" />
        <Ram a={[170, 132]} b={[195, 86]} w={8} />
        <Ram a={[214, 44]} b={[248, 50]} w={6} />
        <g className="eq-stick" style={{ transformOrigin: "252px 64px" }}>
          <path d="M245 58 L259 58 L272 124 L261 128Z" fill={F.amber} />
          <path d="M259 58 L272 124" stroke="#000" strokeOpacity=".25" strokeWidth="2" />
          <path d="M252 132 L283 118 Q294 147 269 163 L243 159 Q258 148 252 132Z" fill={F.dark} />
          <path d="M283 118 Q294 147 269 163 L262 162 Q282 146 276 121Z" fill="#5c7188" />
          <path d="M243 159 l-7 6 h11Z M252 161 l-5 7 l10 -1Z M261 162 l-3 7 l9 -2Z" fill={F.chrome} />
          <path d="M263 120 L274 126" stroke="#1b2532" strokeWidth="4" strokeLinecap="round" />
          <Pin x={264} y={124} r={3.2} />
        </g>
        <Pin x={252} y={64} r={3.6} />
        <Pin x={207} y={52} r={3.6} />
      </g>
      <Pin x={164} y={118} r={4.2} />
    </>
  );
}

function Bulldozer() {
  return (
    <>
      <Ground rx={132} />
      <Track x={62} w={168} y={132} h={40} />
      <path d="M68 132 V100 Q68 92 76 92 H152 V132Z" fill={F.amber} />
      <path d="M68 98 Q68 92 76 92 H152 V98 H68Z" fill="#ffe08f" opacity=".7" />
      <path d="M68 100 H76 V132 H68Z" fill={F.dark} />
      <g stroke="#9aabbd" strokeWidth="1.2">{range(5).map((i) => <path key={i} d={`M69 ${105 + i * 5} h6`} />)}</g>
      <Louvres x={86} y={104} w={26} n={4} gap={5} />
      <Seam d="M118 96 V130" />
      <Stack x={122} y={74} h={18} />
      <rect x="132" y="80" width="8" height="12" rx="3" fill={F.steelH} />
      <OperatorCab x={150} y={52} w={52} h={80} lean={0} />
      <path d="M202 100 H222 V132 H202Z" fill={F.amber} />
      <Seam d="M202 112 H222" />
      {/* ripper */}
      <path d="M220 118 H246 V126 H220Z" fill={F.dark} />
      <path d="M238 122 L246 126 L252 162 L244 172 L240 132Z" fill={F.dark} />
      <path d="M244 172 l2 4 l5 -5Z" fill={F.chrome} />
      <Ram a={[226, 110]} b={[242, 122]} w={5} />
      {/* blade */}
      <g className="eq-blade">
        <path d="M42 156 H102 V146 H48Z" fill={F.amberDark} />
        <path d="M48 147 H102" stroke="#ffe08f" strokeOpacity=".6" strokeWidth="1" />
        <Ram a={[96, 104]} b={[52, 118]} w={6} />
        <path d="M20 94 Q6 134 20 174 L50 174 Q40 134 50 94Z" fill={F.steelH} />
        <path d="M50 94 Q40 134 50 174" fill="none" stroke="#3d4f63" strokeWidth="3" />
        <path d="M20 94 H50 V100 H22Z" fill={F.dark} />
        <path d="M19 166 H50 V174 H20Z" fill="#1b2532" />
        <g stroke="#000" strokeOpacity=".18" strokeWidth="1">{range(4).map((i) => <path key={i} d={`M${16 + (i === 0 || i === 3 ? 3 : 0)} ${108 + i * 16} H${44 + (i === 0 || i === 3 ? 2 : 0)}`} />)}</g>
      </g>
    </>
  );
}

function WheelLoader() {
  return (
    <>
      <Ground rx={128} />
      <path d="M150 140 V98 Q150 90 158 90 H250 Q264 90 264 104 V140Z" fill={F.amber} />
      <path d="M150 96 Q150 90 158 90 H250 Q260 90 262 96Z" fill="#ffe08f" opacity=".7" />
      <path d="M252 100 H264 V136 H252Z" fill={F.dark} />
      <g stroke="#9aabbd" strokeWidth="1.2">{range(6).map((i) => <path key={i} d={`M253 ${104 + i * 5} h10`} />)}</g>
      <Louvres x={214} y={100} w={32} n={4} gap={5} />
      <Seam d="M206 94 V136" />
      <Stack x={236} y={72} h={18} />
      <rect x="224" y="78" width="7" height="12" rx="3" fill={F.steelH} />
      <Rail d="M190 90 V82 H246 V90" />
      <path d="M74 140 V114 H156 V140Z" fill={F.amberDark} />
      <path d="M74 114 H156" stroke="#ffd36b" strokeOpacity=".7" strokeWidth="1.2" />
      <circle cx="156" cy="128" r="7" fill={F.dark} />
      <Pin x={156} y={128} r={3} />
      <OperatorCab x={140} y={42} w={46} h={72} lean={0} />
      <path d="M140 114 L134 132 M140 120 h-8 M138 126 h-7" stroke="#1b2532" strokeWidth="2" strokeLinecap="round" />
      <path d="M194 128 Q222 98 252 128" fill="none" stroke={F.amberDark} strokeWidth="6" />
      <path d="M72 128 Q102 98 132 128" fill="none" stroke={F.amberDark} strokeWidth="6" />
      <Wheel x={102} y={146} r={27} rim="amber" />
      <Wheel x={222} y={146} r={27} rim="amber" />
      <g className="eq-lift" style={{ transformOrigin: "146px 106px" }}>
        <path d="M150 101 L102 92 Q94 91 90 97 L62 124 L70 132 L96 106 Q99 102 104 103 L146 112Z" fill={F.amber} />
        <path d="M150 101 L102 92 Q94 91 90 97 L62 124" fill="none" stroke="#ffe08f" strokeWidth="1.6" />
        <Ram a={[132, 126]} b={[104, 108]} w={8} />
        <path d="M112 86 L100 112" stroke={F.amberDark} strokeWidth="6" strokeLinecap="round" />
        <Ram a={[132, 92]} b={[112, 86]} w={6} />
        <path d="M22 106 L64 100 L72 152 L28 156 Q14 132 22 106Z" fill={F.dark} />
        <path d="M64 100 L72 152 L64 153 L57 102Z" fill="#5c7188" />
        <path d="M28 156 L72 152 L72 157 L29 161Z" fill={F.chrome} />
        <path d="M24 112 L58 106" stroke="#fff" strokeOpacity=".2" strokeWidth="1.5" />
        <Pin x={66} y={128} r={3.4} />
      </g>
      <Pin x={146} y={106} r={3.8} />
    </>
  );
}

function MotorGrader() {
  return (
    <>
      <Ground rx={134} />
      <path d="M150 110 H246 Q262 110 268 118 L278 132 H264 L258 124 H150Z" fill={F.amber} />
      <path d="M150 110 H246 Q258 110 264 115 H150Z" fill="#ffe08f" opacity=".7" />
      <Seam d="M152 122 H256" />
      <path d="M262 122 H276 V152 H262Z" fill={F.dark} />
      <path d="M276 124 h6 v12 h-6Z" fill={F.dark} />
      <Lamp x={270} y={116} r={2.6} />
      <path d="M26 140 V100 Q26 92 34 92 H112 V140Z" fill={F.amber} />
      <path d="M26 98 Q26 92 34 92 H112 V98 H26Z" fill="#ffe08f" opacity=".7" />
      <path d="M26 100 H34 V138 H26Z" fill={F.dark} />
      <Louvres x={44} y={104} w={30} n={4} gap={5} />
      <Stack x={62} y={74} h={18} />
      <path d="M38 140 H118 V150 H38Z" fill={F.dark} />
      <OperatorCab x={106} y={44} w={48} h={94} lean={0} />
      <Wheel x={52} y={152} r={21} rim="amber" />
      <Wheel x={104} y={152} r={21} rim="amber" />
      <Wheel x={268} y={152} r={21} rim="amber" />
      <g className="eq-grade">
        <path d="M258 126 L204 146" stroke={F.dark} strokeWidth="6" strokeLinecap="round" />
        <ellipse cx="196" cy="150" rx="26" ry="5" fill="none" stroke="#1b2532" strokeWidth="4" />
        <Ram a={[184, 114]} b={[182, 146]} w={5} />
        <Ram a={[214, 114]} b={[212, 146]} w={5} />
        <path d="M162 170 Q164 146 196 142 Q216 142 228 147 L226 172Z" fill={F.steelH} />
        <path d="M162 166 H226 V172 H162Z" fill="#1b2532" />
        <path d="M168 150 Q182 144 200 144" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="1.5" />
      </g>
    </>
  );
}

function RoadRoller() {
  return (
    <>
      <Ground rx={130} />
      <path d="M108 142 V104 Q108 96 116 96 H230 Q242 96 244 108 L250 142Z" fill={F.amber} />
      <path d="M108 102 Q108 96 116 96 H230 Q240 96 243 102Z" fill="#ffe08f" opacity=".7" />
      <Louvres x={196} y={108} w={36} n={4} gap={5} />
      <Seam d="M186 100 V140" />
      <path d="M140 96 V40 M204 96 V40" stroke={F.dark} strokeWidth="6" strokeLinecap="round" />
      <path d="M128 32 H216 V42 H128Z" fill={F.dark} />
      <path d="M128 32 H216" stroke="#fff" strokeOpacity=".3" strokeWidth="1" />
      <Beacon x={208} y={32} />
      <path d="M150 96 V78 Q150 70 158 70 H170 V96Z" fill={F.steel} />
      <path d="M154 84 H170" stroke="#000" strokeOpacity=".2" strokeWidth="1.2" />
      <path d="M176 82 L188 70" stroke="#1b2532" strokeWidth="3.5" strokeLinecap="round" />
      <ellipse cx="190" cy="68" rx="9" ry="3" fill="none" stroke="#1b2532" strokeWidth="2.5" />
      <path d="M188 132 Q208 104 230 132" fill="none" stroke={F.amberDark} strokeWidth="6" />
      <Wheel x={208} y={146} r={28} rim="amber" />
      <path d="M104 116 H124 V128 H104Z" fill={F.dark} />
      <Pin x={112} y={122} r={3} />
      {/* drum */}
      <circle cx="68" cy="136" r="38" fill={F.steelH} />
      <circle cx="68" cy="136" r="38" fill="none" stroke="#3d4f63" strokeWidth="2" />
      <circle cx="68" cy="136" r="31" fill={F.steel} />
      <g className="eq-roll" style={{ transformOrigin: "68px 136px" }}>
        {range(8).map((i) => <path key={i} d="M68 136 L68 109" transform={`rotate(${i * 45} 68 136)`} stroke="#5e7288" strokeWidth="3.4" strokeLinecap="round" />)}
        {range(8).map((i) => <circle key={i} cx="68" cy="111" r="1.6" fill="#2a3a4e" transform={`rotate(${i * 45 + 22.5} 68 136)`} />)}
      </g>
      <circle cx="68" cy="136" r="10" fill={F.chrome} />
      <circle cx="68" cy="136" r="4" fill={C.amber} />
      <path d="M20 136 Q20 86 68 86 Q116 86 116 136 L106 136 Q106 96 68 96 Q30 96 30 136Z" fill={F.amber} />
      <path d="M22 130 Q24 88 68 88 Q112 88 114 130" fill="none" stroke="#ffe08f" strokeWidth="1.4" />
      <path d="M26 166 L40 156" stroke="#1b2532" strokeWidth="3" strokeLinecap="round" />
    </>
  );
}

function Crane() {
  return (
    <>
      <Ground rx={136} />
      <path d="M30 140 H272 V124 H30Z" fill={F.dark} />
      <path d="M30 124 V110 H212 V124Z" fill={F.amber} />
      <path d="M30 110 H212" stroke="#ffe08f" strokeWidth="1.4" />
      <Seam d="M30 118 H210" />
      {/* outriggers */}
      {[40, 200].map((x) => (
        <g key={x}>
          <rect x={x - 4} y="140" width="8" height="24" fill={F.steelH} />
          <path d={`M${x - 11} 164 h22 v5 h-22Z`} fill={F.dark} />
        </g>
      ))}
      {/* carrier cab */}
      <path d="M212 124 V84 Q212 78 218 78 H252 Q266 78 270 92 L278 124Z" fill={F.amber} />
      <Glass d="M220 86 H250 Q259 86 262 96 L266 110 H220Z" />
      <Seam d="M244 112 V124" />
      <path d="M272 112 h8 v12 h-8Z" fill={F.dark} />
      <Lamp x={276} y={106} r={2.6} />
      {[62, 96, 168, 198, 248].map((x) => <Wheel key={x} x={x} y={152} r={16} rim="amber" />)}
      {/* superstructure */}
      <path d="M90 112 V92 H152 V112Z" fill={F.amberDark} />
      <path d="M78 112 V96 H92 V112Z" fill={F.dark} />
      <path d="M150 112 V88 H168 L174 112Z" fill={F.amber} />
      <Glass d="M154 92 H166 L170 106 H154Z" />
      <g className="eq-boom" style={{ transformOrigin: "140px 104px" }}>
        <Ram a={[122, 112]} b={[106, 76]} w={8} />
        <path d="M150 108 L140 98 L48 20 L40 28Z" fill={F.amber} />
        <path d="M140 98 L48 20" stroke="#ffe08f" strokeWidth="1.6" />
        <path d="M150 108 L40 28" stroke="#000" strokeOpacity=".22" strokeWidth="1.6" />
        <path d="M98 66 L94 60 L46 22 L42 26Z" fill={F.amberDark} />
        <circle cx="42" cy="24" r="6" fill={F.dark} />
        <circle cx="42" cy="24" r="2.5" fill={F.chrome} />
        <g className="eq-hook" style={{ transformOrigin: "40px 24px" }}>
          <path d="M38 26 V82 M44 26 V82" stroke="#1b2532" strokeWidth="1.2" />
          <path d="M34 80 H48 V98 H34Z" fill={F.amber} />
          <path d="M34 86 H48" stroke="#1b2532" strokeWidth="2" />
          <path d="M41 98 V106 Q41 114 34 112" fill="none" stroke={F.chrome} strokeWidth="3.4" strokeLinecap="round" />
        </g>
      </g>
      <Pin x={140} y={104} r={3.4} />
    </>
  );
}

export const EQUIPMENT: Machine[] = [
  { name: "Excavator", use: "Earthmoving, excavation and trenching", art: Excavator },
  { name: "Bulldozer", use: "Pushing, grading and land clearing", art: Bulldozer },
  { name: "Wheel loader", use: "Material handling and bulk loading", art: WheelLoader },
  { name: "Motor grader", use: "Surface levelling and fine grading", art: MotorGrader },
  { name: "Road roller", use: "Soil and asphalt compaction", art: RoadRoller },
  { name: "Crane", use: "Heavy lifting and material hoisting", art: Crane },
];
