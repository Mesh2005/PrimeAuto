/*
 * Shared parts for the machine and truck drawings: shading gradients, wheels, tracks, glass,
 * hydraulic rams and small fittings. The gradients live in <MachineDefs />, rendered once per grid,
 * and every drawing refers to them by id, so each panel is shaded to its own size.
 */

export const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Fill references for the shared gradients. */
export const F = {
  amber: "url(#m-amber)",
  amberDark: "url(#m-amber-dark)",
  white: "url(#m-white)",
  blue: "url(#m-blue)",
  red: "url(#m-red)",
  steel: "url(#m-steel)",
  steelH: "url(#m-steel-h)",
  dark: "url(#m-dark)",
  glass: "url(#m-glass)",
  chrome: "url(#m-chrome)",
  tyre: "url(#m-tyre)",
  wood: "url(#m-wood)",
};
export const C = {
  ink: "#0b1018",
  iron: "#26364a",
  steel: "#54687e",
  light: "#8fa3b8",
  pale: "#dfe7ee",
  amber: "#f5a91b",
  amberLight: "#ffd36b",
  amberDark: "#b8700a",
  lamp: "#ffe9a8",
};
export type Paint = "amber" | "white" | "blue" | "red";
export const PAINT: Record<Paint, { fill: string; seam: string; edge: string }> = {
  amber: { fill: F.amber, seam: "#a4630a", edge: "#ffe08f" },
  white: { fill: F.white, seam: "#9fb2c6", edge: "#ffffff" },
  blue: { fill: F.blue, seam: "#0a3d75", edge: "#7cc0f5" },
  red: { fill: F.red, seam: "#8a2214", edge: "#ff9a86" },
};

function V({ id, stops }: { id: string; stops: [number, string][] }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
      {stops.map(([o, c]) => <stop key={o} offset={o} stopColor={c} />)}
    </linearGradient>
  );
}

/** The gradients and filters every drawing uses. Render once, before the drawings. */
export function MachineDefs() {
  return (
    <svg width="0" height="0" aria-hidden className="absolute">
      <defs>
        <V id="m-amber" stops={[[0, "#ffd877"], [0.18, "#fbbd35"], [0.6, "#f2a316"], [1, "#c27709"]]} />
        <V id="m-amber-dark" stops={[[0, "#e29613"], [1, "#9c5d06"]]} />
        <V id="m-white" stops={[[0, "#ffffff"], [0.55, "#eef3f8"], [1, "#b6c5d4"]]} />
        <V id="m-blue" stops={[[0, "#5aa7ef"], [0.25, "#2380d4"], [0.7, "#1a6fbf"], [1, "#0c4583"]]} />
        <V id="m-red" stops={[[0, "#ff8a73"], [0.25, "#e85039"], [0.7, "#d9412b"], [1, "#952414"]]} />
        <V id="m-steel" stops={[[0, "#dbe4ec"], [0.45, "#9fb1c3"], [1, "#5e7288"]]} />
        <linearGradient id="m-steel-h" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6d8197" /><stop offset="0.35" stopColor="#e3eaf1" /><stop offset="0.6" stopColor="#a9b9c9" /><stop offset="1" stopColor="#5b6f85" />
        </linearGradient>
        <V id="m-dark" stops={[[0, "#475a70"], [0.4, "#2a3a4e"], [1, "#111a26"]]} />
        <linearGradient id="m-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3f78ad" /><stop offset="0.45" stopColor="#0f3157" /><stop offset="1" stopColor="#061427" />
        </linearGradient>
        <V id="m-chrome" stops={[[0, "#ffffff"], [0.35, "#c9d5e0"], [0.55, "#7f93a8"], [0.75, "#e9eff5"], [1, "#9aabbd"]]} />
        <radialGradient id="m-tyre" cx="0.42" cy="0.38" r="0.65">
          <stop offset="0" stopColor="#3a4654" /><stop offset="0.7" stopColor="#151c25" /><stop offset="1" stopColor="#07090d" />
        </radialGradient>
        <radialGradient id="m-rim-amber" cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#ffe39a" /><stop offset="0.55" stopColor="#f2a316" /><stop offset="1" stopColor="#a8670a" />
        </radialGradient>
        <radialGradient id="m-rim-steel" cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#ffffff" /><stop offset="0.5" stopColor="#c2cfdb" /><stop offset="1" stopColor="#6b7f95" />
        </radialGradient>
        <radialGradient id="m-rim-dark" cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#6c7f94" /><stop offset="0.6" stopColor="#33445a" /><stop offset="1" stopColor="#141d29" />
        </radialGradient>
        <V id="m-wood" stops={[[0, "#d9a066"], [1, "#9b6430"]]} />
        <radialGradient id="m-glow">
          <stop offset="0" stopColor="#fff3c4" stopOpacity="0.95" /><stop offset="1" stopColor="#ffcb62" stopOpacity="0" />
        </radialGradient>
        <filter id="m-blur" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="3" /></filter>
      </defs>
    </svg>
  );
}

/** A soft contact shadow on a faint floor line. */
export function Ground({ cx = 150, rx = 128 }: { cx?: number; rx?: number }) {
  return (
    <>
      <path d="M8 175 H292" stroke="#d3e1ee" strokeWidth="2" strokeLinecap="round" />
      <ellipse cx={cx} cy="174" rx={rx} ry="6" fill="#0b2848" opacity=".32" filter="url(#m-blur)" />
    </>
  );
}

/** A tyre with tread blocks, a shaded rim, lug nuts and a highlight. The rim turns while hovered. */
export function Wheel({ x, y = 152, r = 20, rim = "steel" }: { x: number; y?: number; r?: number; rim?: "amber" | "steel" | "dark" }) {
  const blocks = Math.max(14, Math.round(r * 0.9));
  const nuts = r > 22 ? 8 : 6;
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={F.tyre} />
      <g fill="#1d2632">
        {range(blocks).map((i) => (
          <rect key={i} x={x - r * 0.09} y={y - r - 0.6} width={r * 0.18} height={r * 0.16} rx="0.8" transform={`rotate(${(i * 360) / blocks} ${x} ${y})`} />
        ))}
      </g>
      <circle cx={x} cy={y} r={r * 0.78} fill="none" stroke="#2c3846" strokeWidth={r * 0.06} />
      <g className="eq-roll" style={{ transformOrigin: `${x}px ${y}px` }}>
        <circle cx={x} cy={y} r={r * 0.6} fill={`url(#m-rim-${rim})`} />
        <circle cx={x} cy={y} r={r * 0.6} fill="none" stroke="#000" strokeOpacity=".25" strokeWidth="1" />
        <circle cx={x} cy={y} r={r * 0.45} fill="none" stroke="#000" strokeOpacity=".18" strokeWidth={r * 0.05} />
        {range(nuts).map((i) => {
          const a = (i * 2 * Math.PI) / nuts;
          return <circle key={i} cx={+(x + Math.cos(a) * r * 0.32).toFixed(2)} cy={+(y + Math.sin(a) * r * 0.32).toFixed(2)} r={r * 0.055} fill="#1d2632" opacity=".7" />;
        })}
        <circle cx={x} cy={y} r={r * 0.17} fill={F.chrome} />
      </g>
      <path d={`M${x - r * 0.72} ${y - r * 0.2} A${r * 0.76} ${r * 0.76} 0 0 1 ${x - r * 0.15} ${y - r * 0.74}`} fill="none" stroke="#fff" strokeOpacity=".22" strokeWidth={r * 0.07} strokeLinecap="round" />
    </g>
  );
}

/** A crawler track: shoes round the outside, a frame with rollers, a toothed sprocket and an idler. */
export function Track({ x, w, y = 136, h = 36 }: { x: number; w: number; y?: number; h?: number }) {
  const rad = h / 2;
  const rollers = Math.max(3, Math.floor((w - h * 1.8) / 20));
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={rad} fill={F.dark} />
      <rect x={x + 1} y={y + 1} width={w - 2} height={h - 2} rx={rad - 1} fill="none" stroke="#4b5c70" strokeWidth="5" strokeDasharray="6 2.5" className="eq-track" />
      <rect x={x} y={y} width={w} height={h} rx={rad} fill="none" stroke="#0a0f16" strokeWidth="1.2" />
      <rect x={x + 7} y={y + 7} width={w - 14} height={h - 14} rx={rad - 7} fill="#18212d" />
      <path d={`M${x + rad} ${y + 9} H${x + w - rad}`} stroke="#c27709" strokeWidth="5" />
      <path d={`M${x + rad} ${y + 7.5} H${x + w - rad}`} stroke="#ffd877" strokeOpacity=".5" strokeWidth="1" />
      {/* idler and sprocket */}
      <circle cx={x + rad} cy={y + rad} r={rad - 6} fill={F.steel} />
      <circle cx={x + rad} cy={y + rad} r={rad - 11} fill="#2a3a4e" />
      <g className="eq-roll" style={{ transformOrigin: `${x + w - rad}px ${y + rad}px` }}>
        {range(10).map((i) => (
          <rect key={i} x={x + w - rad - 2} y={y + 4} width="4" height="5" rx="1" fill="#6d8197" transform={`rotate(${i * 36} ${x + w - rad} ${y + rad})`} />
        ))}
        <circle cx={x + w - rad} cy={y + rad} r={rad - 8} fill={F.steel} />
        <circle cx={x + w - rad} cy={y + rad} r={rad - 12} fill="#33445a" />
      </g>
      {range(rollers).map((i) => {
        const cx = x + h * 0.95 + (i * (w - h * 1.9)) / Math.max(1, rollers - 1);
        return (
          <g key={i}>
            <circle cx={cx} cy={y + h - 9} r="5.5" fill={F.steel} />
            <circle cx={cx} cy={y + h - 9} r="2" fill="#1d2632" />
          </g>
        );
      })}
    </g>
  );
}

/** A window: shaded glass with a soft diagonal reflection. */
export function Glass({ d, shine = true }: { d: string; shine?: boolean }) {
  return (
    <g>
      <path d={d} fill={F.glass} />
      {shine && <path d={d} fill="url(#m-shine)" />}
      <path d={d} fill="none" stroke="#06101d" strokeOpacity=".6" strokeWidth="1" />
    </g>
  );
}

/** A hydraulic ram: barrel from `a`, chrome rod to `b`. */
export function Ram({ a, b, w = 7 }: { a: [number, number]; b: [number, number]; w?: number }) {
  const mx = a[0] + (b[0] - a[0]) * 0.55;
  const my = a[1] + (b[1] - a[1]) * 0.55;
  return (
    <g strokeLinecap="round">
      <path d={`M${a[0]} ${a[1]} L${b[0]} ${b[1]}`} stroke="#c5d2de" strokeWidth={w * 0.45} />
      <path d={`M${a[0]} ${a[1]} L${b[0]} ${b[1]}`} stroke="#fff" strokeOpacity=".6" strokeWidth={w * 0.15} />
      <path d={`M${a[0]} ${a[1]} L${mx} ${my}`} stroke="#1b2532" strokeWidth={w} />
      <path d={`M${a[0]} ${a[1]} L${mx} ${my}`} stroke="#5c7188" strokeWidth={w * 0.25} transform={`translate(0 ${-w * 0.2})`} />
      <circle cx={a[0]} cy={a[1]} r={w * 0.55} fill={F.chrome} />
      <circle cx={b[0]} cy={b[1]} r={w * 0.45} fill={F.chrome} />
    </g>
  );
}

/** A chrome pivot pin. */
export function Pin({ x, y, r = 4 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r + 1.2} fill="#1b2532" />
      <circle cx={x} cy={y} r={r} fill={F.chrome} />
      <circle cx={x} cy={y} r={r * 0.35} fill="#2a3a4e" />
    </g>
  );
}

/** Embossed louvres: a dark slot with a light lip under it. */
export function Louvres({ x, y, w, n, gap = 5 }: { x: number; y: number; w: number; n: number; gap?: number }) {
  return (
    <g strokeLinecap="round">
      {range(n).map((i) => (
        <g key={i}>
          <path d={`M${x} ${y + i * gap} h${w}`} stroke="#000" strokeOpacity=".5" strokeWidth="2.2" />
          <path d={`M${x} ${y + i * gap + 1.6} h${w}`} stroke="#fff" strokeOpacity=".35" strokeWidth="1" />
        </g>
      ))}
    </g>
  );
}

/** A panel seam: a dark groove with a highlight beside it. */
export function Seam({ d, colour = "#000" }: { d: string; colour?: string }) {
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={colour} strokeOpacity=".35" strokeWidth="1.4" />
      <path d={d} stroke="#fff" strokeOpacity=".3" strokeWidth="0.8" transform="translate(1 1)" />
    </g>
  );
}

/** A warning beacon on a roof. */
export function Beacon({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x - 4} y={y - 2} width="8" height="3" rx="1" fill="#1b2532" />
      <path d={`M${x - 3} ${y - 2} V${y - 7} Q${x} ${y - 10} ${x + 3} ${y - 7} V${y - 2}Z`} fill="#ff9d1a" />
      <path d={`M${x - 1.5} ${y - 3} V${y - 7}`} stroke="#fff" strokeOpacity=".6" strokeWidth="1" />
    </g>
  );
}

/** A headlamp or marker lamp with a soft glow. */
export function Lamp({ x, y, r = 3.2, glow = true }: { x: number; y: number; r?: number; glow?: boolean }) {
  return (
    <g>
      {glow && <circle cx={x} cy={y} r={r * 3} fill="url(#m-glow)" />}
      <circle cx={x} cy={y} r={r} fill={C.lamp} stroke="#9a7a2a" strokeWidth="0.8" />
      <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.35} fill="#fff" />
    </g>
  );
}

/** An exhaust stack with a rain cap. */
export function Stack({ x, y, h, w = 5 }: { x: number; y: number; h: number; w?: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={F.steelH} />
      <path d={`M${x - 1} ${y} h${w + 3} l-1 -2 h-${w + 1}Z`} fill="#1b2532" />
    </g>
  );
}

/** A grab rail along a path. */
export function Rail({ d }: { d: string }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke="#1b2532" strokeWidth="2.6" />
      <path d={d} stroke="#fff" strokeOpacity=".35" strokeWidth="0.8" transform="translate(-0.5 -0.6)" />
    </g>
  );
}

/** The soft reflection laid over glass, defined beside the other gradients. */
export function ShineDef() {
  return (
    <svg width="0" height="0" aria-hidden className="absolute">
      <defs>
        <linearGradient id="m-shine" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.28" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.3" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="0.42" stopColor="#fff" stopOpacity="0.12" />
          <stop offset="0.44" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.52" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.54" stopColor="#fff" stopOpacity="0.14" />
          <stop offset="0.6" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="m-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.45" />
          <stop offset="0.4" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.3" />
        </linearGradient>
      </defs>
    </svg>
  );
}
