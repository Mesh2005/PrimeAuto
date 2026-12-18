import { ShipArt } from "./ShipArt";

/** Pictures for the Services page. All but the ship are plain SVG: light to load and moved only by CSS. */

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const polar = (r: number, deg: number): [number, number] => {
  const a = (deg * Math.PI) / 180;
  return [+(Math.cos(a) * r).toFixed(2), +(Math.sin(a) * r).toFixed(2)];
};

const CAR_BODY =
  "M-230 -84 C-229 -92 -226 -95 -219 -96 C-196 -98 -178 -103 -160 -109 C-128 -120 -92 -131 -55 -135 C-30 -138 2 -138 22 -133 C48 -126 72 -110 96 -100 C122 -93 160 -91 192 -82 C214 -76 230 -68 231 -56 C231 -42 229 -30 222 -23 L180 -20 A41 41 0 1 0 104 -20 L-98 -20 A41 41 0 1 0 -174 -20 L-206 -27 C-226 -34 -231 -60 -230 -84Z";

function Wheel({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} -35)`}>
      <circle r="35" fill="#0b0f16" />
      <circle r="27" fill="#1c2532" />
      <circle r="18" fill="none" stroke="#7d90a5" strokeWidth="5" strokeDasharray="2 3" />
      <path d="M13 -15 A20 20 0 0 1 20 4 L12 2 A12 12 0 0 0 8 -9Z" fill="#3eb6e8" />
      <g className="art-spin">
        {range(5).map((i) => (
          <path key={i} transform={`rotate(${i * 72})`} d="M-4.5 -4 L-6.5 -25 L-2.5 -25.6 L0 -7 L2.5 -25.6 L6.5 -25 L4.5 -4Z" fill="#dfe7ee" />
        ))}
        <circle r="6.5" fill="#dfe7ee" />
        <circle r="3" fill="#0b4f9c" />
      </g>
      <circle r="27" fill="none" stroke="#dfe7ee" strokeWidth="2.4" />
    </g>
  );
}

/** Side view of the site's car. One unit is a centimetre; the origin is on the ground at its middle. */
function SideCar({ paint, shade }: { paint: string; shade: string }) {
  return (
    <g>
      <path d="M-176 -20 H182 V-60 H-176Z" fill="#04080f" />
      <path d={CAR_BODY} fill={paint} />
      <path d="M-229 -62 C-160 -52 -60 -46 60 -48 C130 -50 190 -54 231 -54 C231 -42 229 -30 222 -23 L180 -20 A41 41 0 1 0 104 -20 L-98 -20 A41 41 0 1 0 -174 -20 L-206 -27 C-222 -33 -228 -48 -229 -62Z" fill={shade} opacity=".6" />
      <path d="M-228 -88 C-150 -96 -40 -92 60 -90 C120 -89 180 -82 224 -68" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="2" />
      <path d="M-158 -98 C-138 -108 -110 -119 -84 -124 C-40 -131 2 -131 20 -126 C42 -120 64 -108 92 -95 C40 -93 -80 -92 -158 -98Z" fill="#081526" />
      <path d="M-84 -124 C-60 -128 -46 -129 -34 -129.6 L-30 -93.4 L-96 -94Z" fill="#fff" opacity=".1" />
      <path d="M-33 -130 L-25 -93 H-30 L-38 -130Z" fill={paint} />
      <path d="M-158 -98 C-80 -92 40 -93 92 -95" fill="none" stroke="#dfe7ee" strokeWidth="1.8" />
      <path d="M93 -93 L88 -24 M-27 -93 L-25 -24 M-96 -94 C-98 -84 -92 -74 -88 -62" fill="none" stroke="#020712" strokeOpacity=".65" strokeWidth="1.6" />
      <path d="M-20 -79 H-1 M-92 -80 H-75" stroke="#dfe7ee" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M78 -101 C84 -108 96 -107 97 -100 L92 -96 H80Z" fill={shade} />
      <path d="M190 -70 C206 -70 222 -66 230 -60 L229 -55 C214 -60 200 -62 190 -62Z" fill="#f3faff" />
      <path d="M-230 -84 L-200 -82 L-202 -76 L-230 -76Z" fill="#e0222e" />
      <path d="M-98 -20 H104 L100 -13 H-94Z" fill="#05090f" />
      <Wheel x={142} />
      <Wheel x={-136} />
    </g>
  );
}

/** Point on the car, then where its label sits. */
const CHECKS = [
  { label: "Body", at: [300, 262], to: [196, 116] },
  { label: "Engine", at: [520, 300], to: [420, 168] },
  { label: "Tyres", at: [170, 392], to: [92, 238] },
];

function UsedArt() {
  return (
    <svg viewBox="0 0 720 520" className="art" role="img" aria-label="A car being checked, with its body, engine, tyres and documents ticked off">
      <path d="M40 452 H680" stroke="#3eb6e8" strokeOpacity=".5" strokeWidth="2" />
      {range(17).map((i) => <path key={i} d={`M${40 + i * 40} 452 v${i % 4 ? 8 : 16}`} stroke="#3eb6e8" strokeOpacity=".5" strokeWidth="2" />)}
      {/* paperwork */}
      <g transform="rotate(7 612 130)">
        <rect x="556" y="46" width="124" height="162" rx="8" fill="#fff" />
        <rect x="592" y="36" width="52" height="20" rx="6" fill="#3eb6e8" />
        {range(4).map((i) => (
          <g key={i} transform={`translate(574 ${82 + i * 28})`}>
            <rect width="14" height="14" rx="3" fill="none" stroke="#0b4f9c" strokeWidth="2.4" />
            <path className="art-tick" style={{ animationDelay: `${0.5 + i * 0.25}s` }} pathLength="1" d="M2.5 7.5 L6.5 11.5 L14 1" fill="none" stroke="#12813f" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
            <path d={`M24 7 h${[60, 44, 54, 36][i]}`} stroke="#a9c3d9" strokeWidth="6" strokeLinecap="round" />
          </g>
        ))}
      </g>
      <ellipse cx="352" cy="450" rx="310" ry="13" fill="#020b1c" opacity=".7" />
      <g transform="translate(350 450) scale(1.3)"><SideCar paint="#2f8fd6" shade="#0b4f9c" /></g>
      <path className="art-scan" d="M350 236 V452" stroke="#bfeaff" strokeWidth="5" strokeLinecap="round" />
      {CHECKS.map(({ label, at, to }, i) => (
        <g key={label} className="art-pop" style={{ animationDelay: `${0.3 + i * 0.3}s` }}>
          <path d={`M${at[0]} ${at[1]} L${to[0]} ${to[1] + 22}`} stroke="#fff" strokeWidth="2" />
          <circle cx={at[0]} cy={at[1]} r="7" fill="#fff" stroke="#062a5c" strokeWidth="3" />
          <rect x={to[0] - 66} y={to[1] - 22} width="132" height="44" rx="22" fill="#fff" />
          <circle cx={to[0] - 44} cy={to[1]} r="13" fill="#12813f" />
          <path d={`M${to[0] - 50} ${to[1]} l4.5 5 l8 -9.5`} fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <text x={to[0] - 22} y={to[1] + 7} fontSize="20" fontWeight="650" fill="#062a5c">{label}</text>
        </g>
      ))}
    </svg>
  );
}

function gearPath(teeth: number, r: number, depth: number) {
  const step = 360 / teeth;
  return (
    range(teeth)
      .flatMap((i) => [[r, 0], [r, 0.22], [r + depth, 0.34], [r + depth, 0.66], [r, 0.78]].map(([rad, f]) => polar(rad, (i + f) * step)))
      .map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`)
      .join("") + "Z"
  );
}

function SparesArt() {
  return (
    <svg viewBox="0 0 720 520" className="art art-live" role="img" aria-label="Car parts laid out: brake disc, gears, spring, spark plug, oil filter and piston">
      {/* brake disc and caliper: the disc spins up, then the calliper clamps and brings it to a stop */}
      <g transform="translate(190 188)">
        <circle r="152" fill="#062a5c" opacity=".1" cx="8" cy="12" />
        <g className="sp-disc">
          <circle r="150" fill="#b9c8d6" />
          <circle r="142" fill="#d9e3ec" />
          {range(6).map((i) => <circle key={i} r={92 + i * 9} fill="none" stroke="#b4c4d3" strokeWidth="1.2" />)}
          {range(16).map((i) => range(4).map((k) => {
            const [x, y] = polar(92 + k * 14, i * 22.5 + k * 6);
            return <circle key={`${i}${k}`} cx={x} cy={y} r="4" fill="#5b7288" />;
          }))}
          <circle r="78" fill="#7c91a6" />
          <circle r="72" fill="#93a7ba" />
          <circle r="26" fill="#e8f4fc" />
          {range(5).map((i) => {
            const [x, y] = polar(49, i * 72 - 90);
            return <g key={i}><circle cx={x} cy={y} r="9" fill="#506780" /><circle cx={x} cy={y} r="5" fill="#e8f4fc" /></g>;
          })}
        </g>
        <g className="sp-caliper">
          <path d="M97 -129 A162 162 0 0 1 97 129 L58 78 A98 98 0 0 0 58 -78Z" fill="#0b4f9c" />
          <path d="M106 -106 A150 150 0 0 1 106 106" fill="none" stroke="#3eb6e8" strokeWidth="5" />
          <path className="sp-glow" d="M106 -106 A150 150 0 0 1 106 106" fill="none" stroke="#9be4ff" strokeWidth="12" strokeLinecap="round" />
          {[-32, 0, 32].map((a) => { const [x, y] = polar(124, a); return <g key={a}><circle cx={x} cy={y} r="15" fill="#083a75" /><circle cx={x} cy={y} r="7" fill="#b9d9ee" /></g>; })}
        </g>
      </g>
      {/* meshing gears: 20 and 12 teeth, turned at the matching speeds */}
      <g transform="translate(500 124)">
        <g className="sp-gear"><path d={gearPath(20, 78, 13)} fill="#0c1b33" /><circle r="60" fill="#1d3350" />{range(6).map((i) => { const [x, y] = polar(40, i * 60); return <circle key={i} cx={x} cy={y} r="12" fill="#e8f4fc" />; })}<circle r="19" fill="#3eb6e8" /><circle r="9" fill="#e8f4fc" /></g>
      </g>
      <g transform="translate(637 124)">
        <g className="sp-gear-fast"><path d={gearPath(12, 43, 13)} fill="#1a6fbf" /><circle r="30" fill="#0b4f9c" /><circle r="13" fill="#e8f4fc" /></g>
      </g>
      {/* coil spring: squashes and springs back in time with the piston */}
      <g transform="translate(418 250)">
        <path d="M-8 232 H108" stroke="#0c1b33" strokeWidth="12" strokeLinecap="round" />
        <g className="sp-spring">
        <path d="M-8 0 H108" stroke="#0c1b33" strokeWidth="12" strokeLinecap="round" />
        {range(7).map((i) => <path key={i} d={`M4 ${24 + i * 30} L96 ${9 + i * 30}`} stroke="#1a6fbf" strokeWidth="9" strokeLinecap="round" />)}
        {range(7).map((i) => <path key={i} d={`M4 ${24 + i * 30} C-8 ${38 + i * 30} 108 ${27 + i * 30} 96 ${39 + i * 30}`} fill="none" stroke="#3eb6e8" strokeWidth="13" strokeLinecap="round" />)}
        </g>
      </g>
      {/* spark plug */}
      <g transform="translate(602 246)">
        <path d="M-7 0 h14 v16 h-14Z" fill="#7c91a6" />
        <path d="M-12 16 h24 l4 84 h-32Z" fill="#fff" />
        {range(4).map((i) => <path key={i} d={`M${-13 - i * 0.6} ${30 + i * 15} h${26 + i * 1.2}`} stroke="#b9c8d6" strokeWidth="4" />)}
        <path d="M-30 100 h60 l5 10 v24 l-5 10 h-60 l-5 -10 v-24Z" fill="#93a7ba" />
        <path d="M-11 100 v44 M11 100 v44" stroke="#62798f" strokeWidth="2.5" />
        <path d="M-20 144 h40 v56 h-40Z" fill="#7c91a6" />
        {range(7).map((i) => <path key={i} d={`M-22 ${149 + i * 7.6} l44 4`} stroke="#4a6077" strokeWidth="3" />)}
        <path d="M-4 200 h8 v12 h-8Z M14 200 v24 h-20" fill="none" stroke="#4a6077" strokeWidth="5" />
        <g transform="translate(1 218)">
          <g className="sp-spark">
            <circle r="22" fill="#3eb6e8" opacity=".35" />
            <path d="M0 -20 L4 -5 L19 -8 L7 2 L15 15 L1 7 L-9 18 L-5 3 L-19 -2 L-5 -5Z" fill="#ffcb62" />
            <circle r="5" fill="#fff" />
          </g>
        </g>
      </g>
      {/* oil filter */}
      <g transform="translate(60 372)">
        <rect width="118" height="128" rx="14" fill="#0b4f9c" />
        <path d="M0 14 A14 14 0 0 1 14 0 H30 V128 H14 A14 14 0 0 1 0 114Z" fill="#fff" opacity=".14" />
        <path d="M0 44 H118 V92 H0Z" fill="#fff" />
        <text x="59" y="76" textAnchor="middle" className="display" fontSize="22" fill="#062a5c">PRIME</text>
        <clipPath id="sp-filter"><rect width="118" height="128" rx="14" /></clipPath>
        <g clipPath="url(#sp-filter)"><path className="sp-shine" d="M-70 -10 h34 l-40 148 h-34Z" fill="#fff" opacity=".35" /></g>
        {range(11).map((i) => <path key={i} d={`M${10 + i * 9.8} 4 v20`} stroke="#062a5c" strokeWidth="4" />)}
      </g>
      {/* piston and rod */}
      <g transform="translate(292 372)">
        <g className="sp-piston">
        <g className="sp-rod">
          <path d="M-12 50 L-16 112 A26 26 0 1 0 16 112 L12 50Z" fill="#7c91a6" transform="rotate(-8 0 40)" />
          <circle cx="13" cy="124" r="14" fill="#e8f4fc" />
        </g>
        <rect x="-52" width="104" height="66" rx="7" fill="#b9c8d6" />
        <path d="M-52 12 h104 M-52 22 h104 M-52 32 h104" stroke="#506780" strokeWidth="4" />
        <circle cy="49" r="10" fill="#506780" />
        <rect x="-52" width="20" height="66" rx="7" fill="#fff" opacity=".45" />
        </g>
      </g>
    </svg>
  );
}

const AMBER = { base: "#f5a91b", light: "#ffd36b", dark: "#b8700a" };

/** A hydraulic ram between two points: a shaded barrel, a chrome rod with a highlight, and pins at both ends. */
function Ram({ from, to, w = 15 }: { from: [number, number]; to: [number, number]; w?: number }) {
  const mid = [from[0] + (to[0] - from[0]) * 0.58, from[1] + (to[1] - from[1]) * 0.58];
  const line = (a: number[], b: number[]) => `M${a[0]} ${a[1]} L${b[0]} ${b[1]}`;
  return (
    <g strokeLinecap="round">
      <path d={line(from, to)} stroke="#7f93a8" strokeWidth={w * 0.5} />
      <path d={line(from, to)} stroke="#eef3f8" strokeWidth={w * 0.3} />
      <path d={line(from, to)} stroke="#fff" strokeWidth={w * 0.1} transform={`translate(0 ${-w * 0.08})`} />
      <path d={line(from, mid)} stroke="#0f1722" strokeWidth={w} />
      <path d={line(from, mid)} stroke="#33455b" strokeWidth={w * 0.62} />
      <path d={line(from, mid)} stroke="#6d8197" strokeWidth={w * 0.14} transform={`translate(0 ${-w * 0.2})`} />
      <circle cx={mid[0]} cy={mid[1]} r={w * 0.55} fill="#1b2532" />
      {[from, to].map(([x, y]) => (
        <g key={`${x}${y}`}>
          <circle cx={x} cy={y} r={w * 0.62} fill="#1b2532" />
          <circle cx={x} cy={y} r={w * 0.48} fill="url(#ma-chrome)" />
          <circle cx={x} cy={y} r={w * 0.16} fill="#1b2532" />
        </g>
      ))}
    </g>
  );
}

/** A pivot boss: dark collar, chrome pin, bolt in the middle. */
function Pivot({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#1b2532" />
      <circle cx={x} cy={y} r={r * 0.75} fill="url(#ma-steel)" />
      <circle cx={x} cy={y} r={r * 0.35} fill="#1b2532" />
      <circle cx={x - r * 0.25} cy={y - r * 0.3} r={r * 0.15} fill="#fff" opacity=".7" />
    </g>
  );
}

function MachineryArt() {
  return (
    <svg viewBox="0 0 720 520" className="art" role="img" aria-label="An excavator digging on a building site at dusk">
      <defs>
        <linearGradient id="ma-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#030f22" /><stop offset="0.55" stopColor="#0a2a52" /><stop offset="0.88" stopColor="#1d5591" /><stop offset="1" stopColor="#3a7cb8" />
        </linearGradient>
        <radialGradient id="ma-sun" cx="0.82" cy="0.92" r="0.55">
          <stop offset="0" stopColor="#ffb85c" stopOpacity=".55" /><stop offset="0.4" stopColor="#ff8a3d" stopOpacity=".15" /><stop offset="1" stopColor="#ff8a3d" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ma-amber" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffdf8a" /><stop offset="0.15" stopColor="#fbbd35" /><stop offset="0.65" stopColor="#f0a014" /><stop offset="1" stopColor="#b8700a" />
        </linearGradient>
        <linearGradient id="ma-amber-h" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#c98210" /><stop offset="0.3" stopColor="#ffc548" /><stop offset="0.7" stopColor="#f3a516" /><stop offset="1" stopColor="#a8660a" />
        </linearGradient>
        <linearGradient id="ma-dark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a5d73" /><stop offset="0.35" stopColor="#2a3a4e" /><stop offset="1" stopColor="#0e1621" />
        </linearGradient>
        <linearGradient id="ma-steel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e3eaf1" /><stop offset="0.45" stopColor="#9fb1c3" /><stop offset="1" stopColor="#4e6177" />
        </linearGradient>
        <linearGradient id="ma-chrome" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" /><stop offset="0.35" stopColor="#c9d5e0" /><stop offset="0.55" stopColor="#71859b" /><stop offset="0.8" stopColor="#e3eaf1" /><stop offset="1" stopColor="#8fa3b8" />
        </linearGradient>
        <linearGradient id="ma-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4f8cc4" /><stop offset="0.4" stopColor="#123a66" /><stop offset="1" stopColor="#05101f" />
        </linearGradient>
        <linearGradient id="ma-shine" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0.25" stopColor="#fff" stopOpacity="0" /><stop offset="0.3" stopColor="#fff" stopOpacity=".3" /><stop offset="0.42" stopColor="#fff" stopOpacity=".1" /><stop offset="0.45" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.52" stopColor="#fff" stopOpacity="0" /><stop offset="0.55" stopColor="#fff" stopOpacity=".16" /><stop offset="0.62" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="ma-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5b4128" /><stop offset="0.25" stopColor="#3e2c1b" /><stop offset="1" stopColor="#1c140d" />
        </linearGradient>
        <linearGradient id="ma-soil" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b7834a" /><stop offset="0.5" stopColor="#8a5a28" /><stop offset="1" stopColor="#5a3a1a" />
        </linearGradient>
        <radialGradient id="ma-lamp">
          <stop offset="0" stopColor="#fff3c4" stopOpacity=".9" /><stop offset="1" stopColor="#ffcb62" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ma-beam" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff3c4" stopOpacity=".35" /><stop offset="1" stopColor="#fff3c4" stopOpacity="0" />
        </linearGradient>
        <filter id="ma-blur" x="-20%" y="-300%" width="140%" height="700%"><feGaussianBlur stdDeviation="7" /></filter>
      </defs>

      {/* dusk sky, a few stars and a distant skyline */}
      <rect width="720" height="470" fill="url(#ma-sky)" />
      <rect width="720" height="470" fill="url(#ma-sun)" />
      <g fill="#fff">
        {[[40, 30, 1.2], [160, 54, 0.9], [230, 22, 1.1], [380, 40, 1.3], [470, 18, 0.9], [560, 60, 1], [650, 28, 1.3], [700, 90, 0.8], [330, 96, 0.8]].map(([x, y, r]) => (
          <circle key={`${x}`} cx={x} cy={y} r={r} opacity=".7" />
        ))}
      </g>
      <path d="M0 470 V420 H28 V392 H52 V410 H74 V370 H112 V404 H150 V386 H176 V430 H330 V398 H352 V376 H392 V408 H420 V360 H452 V340 H470 V360 H498 V396 H532 V380 H566 V412 H600 V388 H640 V402 H676 V372 H708 V396 H720 V470Z" fill="#0c2647" />
      <g fill="#ffd36b" opacity=".55">
        {[[82, 380], [96, 392], [120, 412], [360, 386], [374, 398], [428, 372], [440, 388], [456, 350], [482, 372], [510, 404], [576, 398], [614, 398], [686, 382], [690, 396]].map(([x, y]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="4" height="5" />
        ))}
      </g>

      {/* tower crane in the distance */}
      <g stroke="#3d78b4" strokeWidth="2.5" fill="none" opacity=".8">
        <path d="M86 462 V70 M106 462 V70 M40 70 H330 M40 86 H330 M86 70 L96 30 L106 70 M96 30 L300 70 M96 30 L46 70" />
        <path d={range(20).map((i) => `M${i % 2 ? 106 : 86} ${462 - i * 20} L${i % 2 ? 86 : 106} ${442 - i * 20}`).join("")} />
        <path d={range(18).map((i) => `M${40 + i * 16} ${i % 2 ? 70 : 86} L${56 + i * 16} ${i % 2 ? 86 : 70}`).join("")} />
        <path d="M112 64 H140 V82 H112Z" fill="#163e6b" />
        <path d="M40 86 H70 V108 H40Z" fill="#163e6b" />
        <g className="art-sway"><path d="M270 86 V168 M256 168 H284 M256 168 L244 186 M284 168 L296 186" /><path d="M236 186 H304 V200 H236Z" fill="#2a6ba8" /></g>
      </g>
      <circle cx="96" cy="28" r="3.5" fill="#ff4d4d" className="art-beacon" />

      {/* earth, a dug pit and a spoil heap */}
      <path d="M0 462 H720 V520 H0Z" fill="url(#ma-ground)" />
      <path d="M0 462 H720" stroke="#8a6a44" strokeWidth="2" opacity=".7" />
      <g stroke="#1c140d" strokeWidth="2" opacity=".5" strokeLinecap="round">
        {range(14).map((i) => <path key={i} d={`M${20 + i * 52} ${480 + (i % 3) * 10} h${18 + (i % 4) * 6}`} />)}
      </g>
      <path d="M470 462 C500 452 520 470 548 486 C580 504 640 496 660 462Z" fill="#120c07" />
      <path d="M480 462 C506 458 524 472 548 484" fill="none" stroke="#7a5a36" strokeWidth="2" opacity=".6" />
      <path d="M620 462 C636 424 662 404 690 400 C708 398 716 404 720 410 V462Z" fill="url(#ma-soil)" />
      <path d="M640 462 C656 438 680 426 720 428 V462Z" fill="#6b4520" opacity=".6" />
      <path d="M646 438 C664 416 686 406 708 404" fill="none" stroke="#e0b07a" strokeWidth="2" opacity=".5" />
      <g fill="#4a3018">
        {[[648, 452, 5], [670, 440, 4], [694, 446, 6], [706, 424, 4], [662, 458, 3]].map(([x, y, r]) => <ellipse key={`${x}`} cx={x} cy={y} rx={r} ry={r * 0.7} />)}
      </g>

      {/* contact shadow */}
      <ellipse cx="238" cy="468" rx="200" ry="10" fill="#000" opacity=".55" filter="url(#ma-blur)" />

      {/* tracks: shoes, frame, sprocket, idler and rollers */}
      <rect x="74" y="386" width="324" height="78" rx="39" fill="#0b1018" />
      <rect x="77" y="389" width="318" height="72" rx="36" fill="none" stroke="#45566b" strokeWidth="9" strokeDasharray="14 4" className="art-track" />
      <rect x="77" y="389" width="318" height="72" rx="36" fill="none" stroke="#6d8197" strokeWidth="2" strokeDasharray="14 4" className="art-track" transform="translate(0 -3)" opacity=".6" />
      <rect x="74" y="386" width="324" height="78" rx="39" fill="none" stroke="#05080c" strokeWidth="1.5" />
      <rect x="94" y="402" width="284" height="46" rx="23" fill="url(#ma-dark)" />
      <path d="M128 404 H344 L332 424 H140Z" fill="url(#ma-amber)" />
      <path d="M128 404 H344" stroke="#ffdf8a" strokeWidth="1.5" />
      {range(6).map((i) => <circle key={i} cx={152 + i * 34} cy="414" r="2.4" fill="#7a4a06" />)}
      {/* idler */}
      <circle cx="115" cy="425" r="27" fill="url(#ma-steel)" />
      <circle cx="115" cy="425" r="20" fill="none" stroke="#2a3a4e" strokeWidth="3" />
      <circle cx="115" cy="425" r="11" fill="#2a3a4e" />
      <circle cx="115" cy="425" r="5" fill="url(#ma-chrome)" />
      {/* drive sprocket */}
      {range(12).map((i) => (
        <rect key={i} x="353" y="396" width="8" height="9" rx="2" fill="#6d8197" transform={`rotate(${i * 30} 357 425)`} />
      ))}
      <circle cx="357" cy="425" r="24" fill="url(#ma-steel)" />
      <circle cx="357" cy="425" r="15" fill="#2a3a4e" />
      {range(6).map((i) => <circle key={i} cx={357 + Math.cos((i * Math.PI) / 3) * 10} cy={425 + Math.sin((i * Math.PI) / 3) * 10} r="2" fill="#8fa3b8" />)}
      <circle cx="357" cy="425" r="5" fill={AMBER.base} />
      {/* track rollers */}
      {range(5).map((i) => (
        <g key={i}>
          <circle cx={160 + i * 38} cy="442" r="13" fill="url(#ma-steel)" />
          <circle cx={160 + i * 38} cy="442" r="8" fill="none" stroke="#2a3a4e" strokeWidth="2" />
          <circle cx={160 + i * 38} cy="442" r="3.5" fill="#1b2532" />
        </g>
      ))}
      {/* slew ring */}
      <path d="M176 366 H300 V392 H176Z" fill="url(#ma-dark)" />
      <path d="M160 360 H316 V372 H160Z" fill="url(#ma-steel)" />
      <g fill="#2a3a4e">{range(9).map((i) => <circle key={i} cx={170 + i * 17} cy="366" r="1.8" />)}</g>

      {/* boom, stick and bucket, drawn behind the cab */}
      <g className="art-boom">
        <path d="M296 344 L318 326 L418 160 C426 146 436 138 452 138 L590 154 L586 184 L466 182 C456 182 450 186 445 194 L346 354 C334 368 300 364 296 344Z" fill="url(#ma-amber)" />
        <path d="M306 340 L428 150 C434 142 442 138 452 138 L590 154 L589 160 L456 148 C446 147 440 151 435 158 L320 344Z" fill="#ffe7a6" opacity=".8" />
        <path d="M346 354 L445 194 C450 186 456 182 466 182 L586 184 L587 176 L462 172 C450 172 444 177 438 186 L334 352Z" fill="#8f5606" opacity=".7" />
        {/* weld seams and side plate */}
        <path d="M322 336 L424 168 C430 160 440 156 452 157 L572 168" fill="none" stroke="#9a5f08" strokeWidth="1.6" />
        <path d="M324 338 L426 170 C432 162 440 159 452 159 L572 170" fill="none" stroke="#ffe08f" strokeWidth="0.8" opacity=".7" />
        {/* hydraulic hoses along the boom */}
        <path d="M300 352 C320 334 380 238 416 178 C428 158 440 150 458 152 L566 162" fill="none" stroke="#0b1018" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M304 356 C324 338 384 242 420 182 C432 162 444 156 460 157 L566 167" fill="none" stroke="#1b2532" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M300 351 C320 333 380 237 416 177" fill="none" stroke="#5c7188" strokeWidth="1" strokeLinecap="round" />
        {range(4).map((i) => <rect key={i} x={340 + i * 50} y={i < 2 ? 280 - i * 82 : 154} width="8" height="12" rx="2" fill="#54687e" transform={`rotate(${i < 2 ? 32 : 5} ${344 + i * 50} ${i < 2 ? 286 - i * 82 : 160})`} />)}
        <text transform="translate(456 174) rotate(5)" className="display" fontSize="10" fill="#062a5c">PRIMELINES AUTO</text>
        <Ram from={[338, 372]} to={[426, 224]} w={18} />
        <Ram from={[448, 132]} to={[582, 122]} w={15} />
        <g className="art-stick">
          <path d="M570 112 L592 110 L606 168 L628 322 L606 328 L574 190Z" fill="url(#ma-amber-h)" />
          <path d="M592 110 L606 168 L628 322 L620 324 L597 172 L583 111Z" fill="#8f5606" opacity=".75" />
          <path d="M572 114 L580 188 L608 326" fill="none" stroke="#ffe08f" strokeWidth="1.4" opacity=".8" />
          <path d="M586 132 L614 296" stroke="#9a5f08" strokeWidth="1.4" />
          <path d="M596 140 C604 190 612 240 618 290" fill="none" stroke="#0b1018" strokeWidth="3.5" strokeLinecap="round" />
          <Pivot x={588} y={170} r={13} />
          <Ram from={[612, 156]} to={[640, 284]} w={13} />
          <g className="art-bucket">
            {/* linkage */}
            <path d="M640 284 L652 306 L636 336 M618 296 L640 284" fill="none" stroke="#2a3a4e" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M640 284 L652 306 L636 336 M618 296 L640 284" fill="none" stroke="#8fa3b8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" transform="translate(-1 -1.5)" />
            {/* bucket shell, inside and wear plate */}
            <path d="M600 318 L650 326 C664 350 656 388 622 404 C592 416 560 408 546 390 L586 376 C598 366 602 344 600 318Z" fill="url(#ma-dark)" />
            <path d="M600 318 L612 320 C614 348 608 370 592 382 L560 394 L546 390 L586 376 C598 366 602 344 600 318Z" fill="#0b1018" opacity=".7" />
            <path d="M650 326 C664 350 656 388 622 404 C616 406 610 408 604 408 C636 390 646 356 638 324Z" fill="url(#ma-steel)" />
            <path d="M640 330 C650 352 646 380 624 396" fill="none" stroke="#fff" strokeWidth="1.5" opacity=".5" />
            {/* soil in the bucket */}
            <path d="M556 388 C566 378 580 374 594 374 C604 372 610 366 612 356 C620 368 614 388 596 396 C580 402 566 400 556 388Z" fill="url(#ma-soil)" />
            <circle cx="586" cy="384" r="3" fill="#5a3a1a" /><circle cx="600" cy="378" r="2.2" fill="#5a3a1a" />
            {/* teeth */}
            <path d="M552 384 L530 392 L550 400Z M566 380 L546 396 L568 402Z M580 378 L564 398 L584 402Z" fill="url(#ma-chrome)" />
            <path d="M552 384 L530 392 M566 380 L546 396 M580 378 L564 398" stroke="#fff" strokeWidth="1" opacity=".6" />
            <Pivot x={616} y={322} r={9} />
          </g>
        </g>
        <Pivot x={318} y={346} r={16} />
      </g>

      {/* upper house: counterweight, engine hood, rails and exhaust */}
      <path d="M62 262 C62 246 72 238 88 238 H214 V360 H88 C72 360 62 350 62 336Z" fill="url(#ma-amber)" />
      <path d="M62 262 C62 246 72 238 88 238 H128 V360 H88 C72 360 62 350 62 336Z" fill="url(#ma-dark)" />
      <path d="M70 262 C70 252 78 246 88 246 H120" fill="none" stroke="#8fa3b8" strokeWidth="3" strokeLinecap="round" opacity=".8" />
      <path d="M66 336 C66 348 74 356 88 356 H124" fill="none" stroke="#000" strokeWidth="3" opacity=".4" />
      <rect x="82" y="300" width="30" height="12" rx="3" fill="#0b1018" opacity=".6" />
      <path d="M128 238 H214 V248 H128Z" fill="#ffe7a6" opacity=".85" />
      <path d="M128 340 H330 V364 H128Z" fill="url(#ma-amber)" />
      <path d="M128 340 H330 V364 H128Z" fill="#7a4a06" opacity=".45" />
      <path d="M128 341 H330" stroke="#ffd36b" strokeWidth="1.4" />
      {/* louvres with lips */}
      <rect x="138" y="262" width="58" height="66" rx="4" fill="#9a5f08" opacity=".35" />
      {range(6).map((i) => (
        <g key={i} strokeLinecap="round">
          <path d={`M144 ${270 + i * 10} h46`} stroke="#0b1018" strokeWidth="4.5" />
          <path d={`M144 ${273 + i * 10} h46`} stroke="#ffe08f" strokeWidth="1.2" opacity=".8" />
        </g>
      ))}
      <path d="M204 252 V338" stroke="#9a5f08" strokeWidth="2" />
      <path d="M206 252 V338" stroke="#ffe08f" strokeWidth="1" opacity=".6" />
      {range(4).map((i) => <circle key={i} cx={134 + i * 24} cy="352" r="2.4" fill="#7a4a06" />)}
      {/* exhaust and air intake */}
      <rect x="150" y="204" width="16" height="36" fill="url(#ma-chrome)" />
      <path d="M146 204 L170 196 V206 H146Z" fill="#2a3a4e" />
      <path d="M150 214 h16 M150 226 h16" stroke="#54687e" strokeWidth="1.4" />
      <rect x="176" y="222" width="20" height="16" rx="4" fill="url(#ma-dark)" />
      {/* grab rail */}
      <path d="M88 236 V214 H140 V236 M114 214 V236" fill="none" stroke="#1b2532" strokeWidth="4.5" strokeLinejoin="round" />
      <path d="M88 236 V214 H140 V236 M114 214 V236" fill="none" stroke="#c5d2de" strokeWidth="1.5" strokeLinejoin="round" transform="translate(-0.6 -0.8)" />

      {/* cab */}
      <path d="M214 348 V186 C214 174 222 166 234 166 H296 C306 166 312 172 315 182 L340 268 V348Z" fill="url(#ma-amber)" />
      <path d="M214 348 V186 C214 174 222 166 234 166 H240 V348Z" fill="#000" opacity=".12" />
      <path d="M208 170 C210 158 220 154 232 154 H298 C310 154 318 160 322 172 L322 178 H208Z" fill="url(#ma-dark)" />
      <path d="M214 160 H316" stroke="#8fa3b8" strokeWidth="1.5" opacity=".6" />
      {/* windows with an operator inside */}
      <path d="M226 190 H262 V286 H226Z" fill="url(#ma-glass)" />
      <path d="M270 190 H302 L326 272 V318 H270Z" fill="url(#ma-glass)" />
      <g fill="#03080f" opacity=".85">
        <circle cx="250" cy="226" r="11" />
        <path d="M232 286 V258 C232 244 242 238 252 238 C262 238 262 246 262 252 V286Z" />
        <path d="M238 212 C240 202 260 202 262 214 Z" fill="#f5a91b" opacity=".9" />
      </g>
      <path d="M296 318 V286 l8 -10" fill="none" stroke="#2a4b70" strokeWidth="5" strokeLinecap="round" />
      <path d="M226 190 H262 V286 H226Z" fill="url(#ma-shine)" />
      <path d="M270 190 H302 L326 272 V318 H270Z" fill="url(#ma-shine)" />
      <path d="M226 190 H262 V286 H226Z M270 190 H302 L326 272 V318 H270Z" fill="none" stroke="#1b2532" strokeWidth="3" strokeLinejoin="round" />
      <path d="M276 304 L304 220" stroke="#1b2532" strokeWidth="1.5" opacity=".7" />
      <path d="M266 186 V346" stroke="#8f5606" strokeWidth="4" />
      <path d="M268 186 V346" stroke="#ffe08f" strokeWidth="1" opacity=".6" />
      <path d="M272 330 h16" stroke="#0b1018" strokeWidth="5" strokeLinecap="round" />
      <path d="M273 328 h14" stroke="#8fa3b8" strokeWidth="1.2" strokeLinecap="round" />
      {/* mirror */}
      <path d="M332 246 V208 h10" fill="none" stroke="#1b2532" strokeWidth="3.5" />
      <rect x="336" y="196" width="10" height="26" rx="3" fill="url(#ma-dark)" />
      <rect x="338" y="199" width="3" height="18" rx="1.5" fill="#8fa3b8" opacity=".6" />
      {/* work light with its beam, and the beacon */}
      <path d="M320 150 L560 120 L560 230 Z" fill="url(#ma-beam)" opacity=".5" />
      <circle cx="310" cy="150" r="20" fill="url(#ma-lamp)" />
      <rect x="300" y="144" width="20" height="11" rx="3" fill="#fff4c9" stroke="#9a7a2a" strokeWidth="1" />
      <rect x="236" y="143" width="16" height="11" rx="5" className="art-beacon" fill="#ff7a1a" />
      <path d="M240 145 v7" stroke="#fff" strokeWidth="1.5" opacity=".6" />
    </svg>
  );
}

const ART = { new: ShipArt, used: UsedArt, spares: SparesArt, machinery: MachineryArt };

export function ServiceArt({ service }: { service: keyof typeof ART }) {
  const Art = ART[service];
  return <Art />;
}
