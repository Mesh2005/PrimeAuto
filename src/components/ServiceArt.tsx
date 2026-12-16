/** Illustrations for the Services page. Plain SVG: light to load and moved only by CSS. */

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

const CONTAINERS = ["#0b4f9c", "#3eb6e8", "#f2a51c", "#062a5c", "#1a6fbf", "#e8f4fc"];

function ImportArt() {
  return (
    <svg viewBox="0 0 720 520" className="art" role="img" aria-label="A cargo ship carrying cars and containers">
      <circle cx="560" cy="130" r="64" fill="#fff" />
      <g fill="#fff">
        <path className="art-drift" d="M70 130 h120 a22 22 0 0 0 -8 -42 a36 36 0 0 0 -66 -8 a26 26 0 0 0 -36 18 a17 17 0 0 0 -10 32Z" />
        <path className="art-drift-slow" d="M430 84 h92 a17 17 0 0 0 -6 -32 a28 28 0 0 0 -52 -6 a20 20 0 0 0 -28 14 a13 13 0 0 0 -6 24Z" />
      </g>
      <path d="M0 392 H720 V520 H0Z" fill="#8fcdeb" />
      <path className="art-wave-back" d="M-80 396 q20 -12 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 V440 H-80Z" fill="#5fb5dd" />
      <g className="art-bob">
        {/* accommodation block and funnel */}
        <path d="M86 172 h92 v132 h-92Z" fill="#fff" />
        <path d="M70 160 h124 v16 h-124Z" fill="#dbe9f3" />
        <path d="M98 128 h66 v34 h-66Z" fill="#fff" />
        <path d="M94 136 h74 v14 h-74Z" fill="#0c2c50" />
        {range(4).map((r) => range(5).map((c) => <rect key={`${r}${c}`} x={95 + c * 16} y={190 + r * 25} width="9" height="11" rx="2" fill="#1a6fbf" />))}
        <path d="M92 128 V84 M92 96 h16 M92 108 h22 M150 128 V104" stroke="#4a5f78" strokeWidth="3" />
        <path d="M52 196 h32 v108 h-32Z" fill="#0b4f9c" />
        <path d="M52 212 h32 v14 h-32Z" fill="#3eb6e8" />
        <path d="M54 186 h28 v10 h-28Z" fill="#062a5c" />
        {/* stacked containers, cars riding on top */}
        {range(7).map((c) =>
          range(4).map((r) => {
            const x = 206 + c * 54;
            const y = 278 - r * 27;
            const fill = CONTAINERS[(c * 5 + r * 3 + (c % 2)) % CONTAINERS.length];
            return (
              <g key={`${c}${r}`}>
                <rect x={x} y={y} width="52" height="26" fill={fill} />
                <path d={range(7).map((i) => `M${x + 8 + i * 6} ${y + 4} v18`).join("")} stroke="#03132b" strokeOpacity=".22" strokeWidth="2" />
                <path d={`M${x} ${y + 1} h52`} stroke="#fff" strokeOpacity=".4" strokeWidth="2" />
              </g>
            );
          })
        )}
        {[["#c21f2b", "#7b0e17"], ["#dfe5ea", "#93a4b3"], ["#0b4f9c", "#062a5c"]].map(([paint, shade], i) => (
          <g key={paint} transform={`translate(${264 + i * 126} 194)`}>
            <path d="M-56 3 H56 M-56 3 V-10 M56 3 V-10" stroke="#4a5f78" strokeWidth="4" strokeLinecap="round" />
            <g transform="scale(.235)"><SideCar paint={paint} shade={shade} /></g>
          </g>
        ))}
        {/* hull */}
        <path d="M34 304 H596 L684 280 C676 330 662 372 640 420 H78 C52 420 38 400 36 372Z" fill="#062a5c" />
        <path d="M37 384 H655 L640 420 H78 C54 420 41 404 37 384Z" fill="#c2342f" />
        <path d="M35 318 H592 L680 296" fill="none" stroke="#3eb6e8" strokeWidth="4" />
        <path d="M596 304 V268 M620 298 V264 M644 291 V260 M666 285 V254 M596 270 L668 252" stroke="#4a5f78" strokeWidth="2.5" fill="none" />
        <circle cx="628" cy="330" r="6" fill="#041a3a" />
        <path d="M628 334 v18 m-9 -7 q9 10 18 0" stroke="#8fa9c4" strokeWidth="3" fill="none" strokeLinecap="round" />
        <text x="110" y="358" className="display" fontSize="27" fill="#fff" letterSpacing="1">PRIME AUTO</text>
      </g>
      <path className="art-wave" d="M-80 412 q20 -14 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 V520 H-80Z" fill="#1a6fbf" />
      <path className="art-wave-back" d="M-80 452 q20 -12 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 V520 H-80Z" fill="#0b4f9c" />
    </svg>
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
    <svg viewBox="0 0 720 520" className="art" role="img" aria-label="Car parts laid out: brake disc, gears, spring, spark plug, oil filter and piston">
      {/* brake disc and caliper */}
      <g transform="translate(190 188)">
        <circle r="152" fill="#062a5c" opacity=".1" cx="8" cy="12" />
        <g className="art-spin-slow">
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
        <path d="M97 -129 A162 162 0 0 1 97 129 L58 78 A98 98 0 0 0 58 -78Z" fill="#0b4f9c" />
        <path d="M106 -106 A150 150 0 0 1 106 106" fill="none" stroke="#3eb6e8" strokeWidth="5" />
        {[-32, 0, 32].map((a) => { const [x, y] = polar(124, a); return <g key={a}><circle cx={x} cy={y} r="15" fill="#083a75" /><circle cx={x} cy={y} r="7" fill="#b9d9ee" /></g>; })}
      </g>
      {/* meshing gears: 20 and 12 teeth, turned at the matching speeds */}
      <g transform="translate(500 124)">
        <g className="art-gear"><path d={gearPath(20, 78, 13)} fill="#0c1b33" /><circle r="60" fill="#1d3350" />{range(6).map((i) => { const [x, y] = polar(40, i * 60); return <circle key={i} cx={x} cy={y} r="12" fill="#e8f4fc" />; })}<circle r="19" fill="#3eb6e8" /><circle r="9" fill="#e8f4fc" /></g>
      </g>
      <g transform="translate(637 124)">
        <g className="art-gear-fast"><path d={gearPath(12, 43, 13)} fill="#1a6fbf" /><circle r="30" fill="#0b4f9c" /><circle r="13" fill="#e8f4fc" /></g>
      </g>
      {/* coil spring */}
      <g transform="translate(418 250)">
        <path d="M-8 0 H108 M-8 232 H108" stroke="#0c1b33" strokeWidth="12" strokeLinecap="round" />
        {range(7).map((i) => <path key={i} d={`M4 ${24 + i * 30} L96 ${9 + i * 30}`} stroke="#1a6fbf" strokeWidth="9" strokeLinecap="round" />)}
        {range(7).map((i) => <path key={i} d={`M4 ${24 + i * 30} C-8 ${38 + i * 30} 108 ${27 + i * 30} 96 ${39 + i * 30}`} fill="none" stroke="#3eb6e8" strokeWidth="13" strokeLinecap="round" />)}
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
      </g>
      {/* oil filter */}
      <g transform="translate(60 372)">
        <rect width="118" height="128" rx="14" fill="#0b4f9c" />
        <path d="M0 14 A14 14 0 0 1 14 0 H30 V128 H14 A14 14 0 0 1 0 114Z" fill="#fff" opacity=".14" />
        <path d="M0 44 H118 V92 H0Z" fill="#fff" />
        <text x="59" y="76" textAnchor="middle" className="display" fontSize="22" fill="#062a5c">PRIME</text>
        {range(11).map((i) => <path key={i} d={`M${10 + i * 9.8} 4 v20`} stroke="#062a5c" strokeWidth="4" />)}
      </g>
      {/* piston and rod */}
      <g transform="translate(292 372)">
        <path d="M-12 50 L-16 112 A26 26 0 1 0 16 112 L12 50Z" fill="#7c91a6" transform="rotate(-8 0 40)" />
        <circle cx="13" cy="124" r="14" fill="#e8f4fc" />
        <rect x="-52" width="104" height="66" rx="7" fill="#b9c8d6" />
        <path d="M-52 12 h104 M-52 22 h104 M-52 32 h104" stroke="#506780" strokeWidth="4" />
        <circle cy="49" r="10" fill="#506780" />
        <rect x="-52" width="20" height="66" rx="7" fill="#fff" opacity=".45" />
      </g>
    </svg>
  );
}

const AMBER = { base: "#f5a91b", light: "#ffcb62", dark: "#c67a0a" };

/** A hydraulic ram between two points. */
function Ram({ from, to, w = 15 }: { from: [number, number]; to: [number, number]; w?: number }) {
  const mid = [from[0] + (to[0] - from[0]) * 0.58, from[1] + (to[1] - from[1]) * 0.58];
  return (
    <g strokeLinecap="round">
      <path d={`M${from[0]} ${from[1]} L${to[0]} ${to[1]}`} stroke="#dfe7ee" strokeWidth={w * 0.48} />
      <path d={`M${from[0]} ${from[1]} L${mid[0]} ${mid[1]}`} stroke="#1a2636" strokeWidth={w} />
      <path d={`M${from[0]} ${from[1] - w * 0.2} L${mid[0]} ${mid[1] - w * 0.2}`} stroke="#5c7188" strokeWidth={w * 0.16} />
      {[from, to].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={w * 0.56} fill="#8fa3b8" />)}
    </g>
  );
}

function MachineryArt() {
  return (
    <svg viewBox="0 0 720 520" className="art" role="img" aria-label="An excavator digging on a building site">
      {/* tower crane and frame in the distance */}
      <g stroke="#2a6ba8" strokeWidth="2.5" fill="none" opacity=".75">
        <path d="M86 452 V70 M106 452 V70 M40 70 H330 M40 86 H330 M86 70 L96 30 L106 70 M96 30 L300 70 M96 30 L46 70" />
        <path d={range(19).map((i) => `M${i % 2 ? 106 : 86} ${452 - i * 20} L${i % 2 ? 86 : 106} ${432 - i * 20}`).join("")} />
        <path d={range(18).map((i) => `M${40 + i * 16} ${i % 2 ? 70 : 86} L${56 + i * 16} ${i % 2 ? 86 : 70}`).join("")} />
        <g className="art-sway"><path d="M270 86 V168 M256 168 H284 M256 168 L244 186 M284 168 L296 186" /><path d="M236 186 H304 V200 H236Z" fill="#2a6ba8" /></g>
      </g>
      <path d="M0 462 H720 V520 H0Z" fill="#0c3566" />
      <path d="M0 462 H720" stroke="#3eb6e8" strokeWidth="3" />
      <path d="M470 462 C500 452 520 470 548 486 C580 504 640 496 660 462Z" fill="#041a3a" />
      <path d="M636 462 C650 428 672 412 694 408 C708 406 716 412 720 418 V462Z" fill="#8a5a24" />
      <path d="M650 462 C664 440 684 430 720 432 V462Z" fill="#a5713a" />

      {/* tracks */}
      <rect x="74" y="386" width="324" height="78" rx="39" fill="#0b1018" />
      <rect x="74" y="386" width="324" height="78" rx="39" fill="none" stroke="#3a4a5e" strokeWidth="7" strokeDasharray="13 5" className="art-track" />
      <rect x="92" y="402" width="288" height="46" rx="23" fill="#1c2736" />
      <path d="M128 406 H344 L330 424 H142Z" fill={AMBER.dark} />
      {[115, 357].map((x) => <g key={x}><circle cx={x} cy="425" r="27" fill="#54687e" /><circle cx={x} cy="425" r="18" fill="#2a3a4d" /><circle cx={x} cy="425" r="7" fill={AMBER.base} /></g>)}
      {range(5).map((i) => <g key={i}><circle cx={160 + i * 38} cy="440" r="13" fill="#54687e" /><circle cx={160 + i * 38} cy="440" r="5" fill="#1c2736" /></g>)}
      <path d="M176 368 H300 V390 H176Z" fill="#1c2736" />
      <path d="M160 362 H316 V372 H160Z" fill="#54687e" />

      {/* boom, stick and bucket, drawn behind the cab */}
      <g className="art-boom">
        <path d="M296 344 L318 326 L418 160 C426 146 436 138 452 138 L590 154 L586 184 L466 182 C456 182 450 186 445 194 L346 354 C334 368 300 364 296 344Z" fill={AMBER.base} />
        <path d="M306 340 L428 150 C434 142 442 138 452 138 L590 154 L589 162 L456 150 C446 149 440 153 435 160 L322 346Z" fill={AMBER.light} />
        <path d="M346 354 L445 194 C450 186 456 182 466 182 L586 184 L587 177 L462 173 C450 173 444 178 438 187 L336 350Z" fill={AMBER.dark} />
        <path d="M330 320 L428 168 C434 158 444 158 452 159 L566 168" fill="none" stroke="#0b1018" strokeWidth="3.5" />
        <text transform="translate(464 170) rotate(5)" className="display" fontSize="15" fill="#062a5c">PRIME AUTO</text>
        <Ram from={[338, 372]} to={[426, 224]} w={18} />
        <Ram from={[448, 132]} to={[582, 122]} w={15} />
        <g className="art-stick">
          <path d="M570 112 L592 110 L606 168 L628 322 L606 328 L574 190Z" fill={AMBER.base} />
          <path d="M592 110 L606 168 L628 322 L620 324 L596 172 L582 111Z" fill={AMBER.dark} />
          <circle cx="588" cy="170" r="12" fill="#54687e" /><circle cx="588" cy="170" r="5" fill="#0b1018" />
          <Ram from={[612, 156]} to={[640, 284]} w={13} />
          <g className="art-bucket">
            <path d="M640 284 L652 306 L636 336 M618 296 L640 284" fill="none" stroke="#54687e" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M600 318 L650 326 C664 350 656 388 622 404 C592 416 560 408 546 390 L586 376 C598 366 602 344 600 318Z" fill="#2b3b4f" />
            <path d="M650 326 C664 350 656 388 622 404 C616 406 610 408 604 408 C636 390 646 356 638 324Z" fill="#54687e" />
            <path d="M554 382 L534 392 L552 398Z M566 378 L548 394 L568 400Z" fill="#dfe7ee" />
            <circle cx="616" cy="322" r="9" fill="#8fa3b8" />
          </g>
        </g>
        <circle cx="318" cy="346" r="15" fill="#54687e" /><circle cx="318" cy="346" r="6" fill="#0b1018" />
      </g>

      {/* upper body */}
      <path d="M62 262 C62 246 72 238 88 238 H214 V360 H88 C72 360 62 350 62 336Z" fill={AMBER.base} />
      <path d="M62 262 C62 246 72 238 88 238 H128 V360 H88 C72 360 62 350 62 336Z" fill="#26364a" />
      <path d="M70 262 C70 252 78 246 88 246 H120" fill="none" stroke="#5c7188" strokeWidth="4" strokeLinecap="round" />
      <path d="M128 238 H214 V250 H128Z" fill={AMBER.light} />
      <path d="M128 340 H330 V362 H128Z" fill={AMBER.dark} />
      <g stroke="#0b1018" strokeWidth="5" strokeLinecap="round">{range(5).map((i) => <path key={i} d={`M144 ${270 + i * 11} h46`} />)}</g>
      <path d="M204 252 V338" stroke={AMBER.dark} strokeWidth="2.5" />
      <path d="M150 238 V206 H166 V238Z" fill="#26364a" /><path d="M148 204 L168 198 V208 H148Z" fill="#54687e" />
      <path d="M88 236 V214 H140 V236 M114 214 V236" fill="none" stroke="#8fa3b8" strokeWidth="3.5" />
      {/* cab */}
      <path d="M214 348 V186 C214 174 222 166 234 166 H296 C306 166 312 172 315 182 L340 268 V348Z" fill={AMBER.base} />
      <path d="M208 170 C210 158 220 154 232 154 H298 C310 154 318 160 322 172 L322 178 H208Z" fill="#26364a" />
      <path d="M226 190 H262 V286 H226Z" fill="#0b2848" />
      <path d="M270 190 H302 L326 272 V318 H270Z" fill="#0b2848" />
      <path d="M238 296 V262 C238 254 252 254 252 262 V284 H262" fill="none" stroke="#4c6c8e" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M296 318 V286 l8 -10" fill="none" stroke="#4c6c8e" strokeWidth="5" strokeLinecap="round" />
      <path d="M280 190 H292 L270 250 V218Z M244 190 H254 L226 262 V236Z" fill="#fff" opacity=".2" />
      <path d="M266 186 V346" stroke={AMBER.dark} strokeWidth="4" />
      <path d="M272 330 h16" stroke="#0b1018" strokeWidth="5" strokeLinecap="round" />
      <path d="M332 246 V208 h10" fill="none" stroke="#8fa3b8" strokeWidth="3.5" /><rect x="336" y="196" width="9" height="26" rx="3" fill="#26364a" />
      <rect x="300" y="144" width="20" height="11" rx="3" fill="#fff4c9" />
      <rect x="236" y="143" width="16" height="11" rx="5" className="art-beacon" fill="#ff7a1a" />
    </svg>
  );
}

const ART = { new: ImportArt, used: UsedArt, spares: SparesArt, machinery: MachineryArt };

export function ServiceArt({ service }: { service: keyof typeof ART }) {
  const Art = ART[service];
  return <Art />;
}
