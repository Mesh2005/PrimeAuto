import Link from "next/link";
import type { Machine } from "./types";
import { Beacon, F, Glass, Ground, Lamp, PAINT, Rail, Ram, range, Seam, Stack, Wheel, type Paint } from "./kit";

/*
 * The Heavy Duty page's trucks, vans and coach, facing right on a 300 × 184 stage and shaded by
 * the shared gradients. Classes such as eq-tip mark what moves while a card is hovered.
 */

/** A cab-over truck cab whose front is at `x + w`: windscreen, door, mirror, grille, bumper and lamps. */
function TruckCab({ x, w = 54, top = 74, paint = "white" }: { x: number; w?: number; top?: number; paint?: Paint }) {
  const f = x + w;
  const p = PAINT[paint];
  return (
    <g>
      <path d={`M${x} 148 V${top + 6} Q${x} ${top} ${x + 6} ${top} H${f - 10} Q${f} ${top} ${f + 2} ${top + 14} L${f + 5} 138 V148Z`} fill={p.fill} />
      <path d={`M${x + 4} ${top + 2} H${f - 10}`} stroke={p.edge} strokeOpacity=".8" strokeWidth="1.4" />
      <path d={`M${x} 148 V${top + 6} Q${x} ${top} ${x + 6} ${top} H${x + 9} V148Z`} fill="#000" opacity=".14" />
      <Glass d={`M${x + 12} ${top + 9} H${f - 20} V${top + 36} H${x + 12}Z`} />
      <Glass d={`M${f - 16} ${top + 9} H${f - 7} Q${f + 1} ${top + 13} ${f + 1.5} ${top + 38} H${f - 16}Z`} />
      <Seam d={`M${x + 10} ${top + 6} V140 M${f - 18} ${top + 6} V140`} colour={p.seam} />
      <Seam d={`M${x + 10} ${top + 42} H${f - 18}`} colour={p.seam} />
      <path d={`M${f - 30} ${top + 48} h8`} stroke="#1b2532" strokeWidth="2.6" strokeLinecap="round" />
      {/* mirror */}
      <path d={`M${f} ${top + 12} h7 v4`} fill="none" stroke="#1b2532" strokeWidth="2" strokeLinecap="round" />
      <rect x={f + 5} y={top + 15} width="4" height="12" rx="1.5" fill={F.dark} />
      {/* grille, bumper, lamps, steps */}
      <path d={`M${f - 1} ${top + 42} H${f + 4} V128 H${f - 1}Z`} fill={F.dark} />
      <g stroke="#9aabbd" strokeWidth="0.9">{range(5).map((i) => <path key={i} d={`M${f - 0.5} ${top + 46 + i * 4} h4`} />)}</g>
      <path d={`M${f - 4} 128 H${f + 7} V147 H${f - 4}Z`} fill={F.dark} />
      <path d={`M${f - 4} 128 H${f + 7}`} stroke="#fff" strokeOpacity=".3" strokeWidth="1" />
      <Lamp x={f + 3} y={122} r={2.8} />
      <path d={`M${f + 3} 134 h3`} stroke="#ff9d1a" strokeWidth="2.4" />
      <path d={`M${f - 34} 146 h16 M${f - 32} 138 h12`} stroke="#9aabbd" strokeWidth="3" strokeLinecap="round" />
      <path d={`M${x + 4} ${top - 1} H${f - 12}`} stroke="#1b2532" strokeWidth="2" strokeLinecap="round" />
    </g>
  );
}

function Chassis({ from, to, y = 140 }: { from: number; to: number; y?: number }) {
  return (
    <g>
      <path d={`M${from} ${y} H${to} V${y + 9} H${from}Z`} fill={F.dark} />
      <path d={`M${from} ${y + 1} H${to}`} stroke="#fff" strokeOpacity=".18" strokeWidth="1" />
    </g>
  );
}

/** A chrome fuel tank slung under the chassis. */
function FuelTank({ x, w = 28, y = 140 }: { x: number; w?: number; y?: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height="12" rx="6" fill={F.chrome} />
      <path d={`M${x + 6} ${y} v12 M${x + w - 6} ${y} v12`} stroke="#5e7288" strokeWidth="1.4" />
    </g>
  );
}

/** A mudguard arc over a wheel. */
function Guard({ x, r = 20, y = 156 }: { x: number; r?: number; y?: number }) {
  return <path d={`M${x - r - 3} ${y} Q${x - r - 2} ${y - r - 6} ${x} ${y - r - 6} Q${x + r + 2} ${y - r - 6} ${x + r + 3} ${y}`} fill="none" stroke="#1b2532" strokeWidth="3" />;
}

function Wheels({ xs, y = 156, r = 17, rim = "steel" as const }: { xs: number[]; y?: number; r?: number; rim?: "steel" | "dark" | "amber" }) {
  return <>{xs.map((x) => <Wheel key={x} x={x} y={y} r={r} rim={rim} />)}</>;
}

/** Ribs pressed into a tipping body. */
function Ribs({ x0, x1, y0, y1 }: { x0: number; x1: number; y0: number; y1: number }) {
  const n = Math.round((x1 - x0) / 22);
  return (
    <g>
      {range(n).map((i) => (
        <g key={i}>
          <rect x={x0 + 10 + i * 22} y={y0 + 3} width="5" height={y1 - y0 - 6} fill="#000" opacity=".16" />
          <rect x={x0 + 10 + i * 22} y={y0 + 3} width="1.6" height={y1 - y0 - 6} fill="#fff" opacity=".35" />
        </g>
      ))}
      <path d={`M${x0 + 3} ${(y0 + y1) / 2} H${x1 - 3}`} stroke="#000" strokeOpacity=".22" strokeWidth="3" />
      <path d={`M${x0 + 3} ${(y0 + y1) / 2 - 1.5} H${x1 - 3}`} stroke="#fff" strokeOpacity=".35" strokeWidth="1" />
    </g>
  );
}

function DumpTruck() {
  return (
    <>
      <Ground />
      <Chassis from={28} to={272} />
      <FuelTank x={140} />
      <Ram a={[200, 138]} b={[194, 104]} w={7} />
      <g className="eq-tip" style={{ transformOrigin: "34px 140px" }}>
        <path d="M28 138 L22 94 Q22 86 30 86 H198 L216 70 H224 L212 104 L206 138Z" fill={F.amber} />
        <path d="M22 94 Q22 86 30 86 H198 L216 70 H224 L220 82 H200 L196 92 H26Z" fill="#ffe08f" opacity=".55" />
        <Ribs x0={24} x1={204} y0={92} y1={136} />
        <path d="M24 136 H206" stroke="#000" strokeOpacity=".3" strokeWidth="2" />
      </g>
      <TruckCab x={216} paint="amber" />
      <Beacon x={238} y={73} />
      <Guard x={244} r={17} />
      <Wheels xs={[52, 88, 182, 244]} />
    </>
  );
}

function TipperTruck() {
  return (
    <>
      <Ground />
      <Chassis from={28} to={272} />
      <FuelTank x={140} />
      <Ram a={[200, 138]} b={[196, 100]} w={7} />
      <g className="eq-tip" style={{ transformOrigin: "30px 140px" }}>
        <path d="M22 138 V82 H208 V138Z" fill={F.red} />
        <path d="M22 82 H208 V89 H22Z" fill="#ff9a86" opacity=".7" />
        <path d="M22 82 H31 V138 H22Z" fill="#000" opacity=".2" />
        <Ribs x0={31} x1={206} y0={89} y1={136} />
        <path d="M18 92 h6 M18 128 h6" stroke="#1b2532" strokeWidth="3" />
      </g>
      <TruckCab x={216} paint="red" />
      <Guard x={244} r={17} />
      <Wheels xs={[52, 88, 182, 244]} />
    </>
  );
}

function TractorHead() {
  return (
    <>
      <Ground cx={160} rx={120} />
      <Chassis from={40} to={272} />
      <path d="M52 132 H118 V140 H52Z" fill={F.steel} />
      <ellipse cx="86" cy="132" rx="26" ry="3" fill="#1b2532" />
      <FuelTank x={132} w={34} />
      <rect x="172" y="140" width="16" height="10" rx="4" fill={F.steel} />
      <Stack x={150} y={46} h={84} w={5} />
      <Stack x={158} y={46} h={84} w={5} />
      <g className="eq-drive">
        <path d="M166 148 V62 Q166 50 180 48 L230 46 Q242 46 244 58 V74Z" fill={F.blue} />
        <path d="M170 52 Q172 48 180 48 L230 46" stroke="#7cc0f5" strokeWidth="1.5" fill="none" />
        <TruckCab x={196} w={72} top={68} paint="blue" />
        <path d="M166 62 H196 V148 H166Z" fill={F.blue} />
        <path d="M166 62 H174 V148 H166Z" fill="#000" opacity=".18" />
        <Glass d="M178 72 h14 v18 h-14Z" />
        <Seam d="M196 64 V146" colour="#0a3d75" />
        <Rail d="M190 96 V132" />
      </g>
      <Guard x={248} r={18} />
      <path d="M58 146 V170 h10" stroke="#1b2532" strokeWidth="3" fill="none" />
      <Wheels xs={[70, 106, 248]} r={18} />
    </>
  );
}

function CargoTruck() {
  return (
    <>
      <Ground />
      <Chassis from={28} to={272} />
      <FuelTank x={150} />
      <path d="M22 126 H210 V140 H22Z" fill={F.steel} />
      <path d="M22 126 H210" stroke="#fff" strokeOpacity=".5" strokeWidth="1" />
      <g className="eq-load">
        <path d="M54 126 V92 H110 V126Z" fill={F.amber} />
        <path d="M54 92 H110 V98 H54Z" fill="#ffe08f" opacity=".7" />
        <path d="M82 92 V126" stroke="#a4630a" strokeWidth="1.6" />
        <path d="M54 108 H110" stroke="#000" strokeOpacity=".15" strokeWidth="1" />
        <path d="M116 126 V104 H160 V126Z" fill={F.wood} />
        <path d="M116 111 H160 M116 118 H160" stroke="#7b4c22" strokeOpacity=".5" strokeWidth="1" />
        <path d="M120 104 L156 126 M156 104 L120 126" stroke="#7b4c22" strokeOpacity=".35" strokeWidth="1.2" />
      </g>
      {/* dropsides */}
      <path d="M22 104 H210 V126 H22Z" fill="#fff" opacity=".18" />
      <path d="M22 104 H210" stroke="#c5d2de" strokeWidth="4" />
      <path d="M22 115 H210" stroke="#9fb2c6" strokeWidth="1.6" />
      {[22, 69, 116, 163, 210].map((x) => <path key={x} d={`M${x} 102 V128`} stroke="#c5d2de" strokeWidth="4" />)}
      <TruckCab x={216} />
      <Guard x={244} r={17} />
      <Wheels xs={[56, 92, 244]} />
    </>
  );
}

function MixerTruck() {
  const drum = "M44 122 L66 88 Q120 64 180 78 Q204 84 206 106 Q206 128 180 132 Q120 140 66 132Z";
  return (
    <>
      <Ground />
      <Chassis from={28} to={272} />
      <path d="M44 140 L62 110 M196 140 L190 104" stroke="#1b2532" strokeWidth="6" />
      <rect x="196" y="88" width="16" height="40" rx="4" fill={F.white} />
      <clipPath id="eq-mixer-drum"><path d={drum} /></clipPath>
      <path d={drum} fill={F.white} />
      <g clipPath="url(#eq-mixer-drum)">
        <g className="eq-mix">
          {range(10).map((i) => <path key={i} d={`M${i * 30 - 20} 150 L${i * 30 + 22} 60`} stroke="#2380d4" strokeWidth="9" />)}
        </g>
        <path d="M30 60 Q120 46 220 80 V92 Q120 70 30 80Z" fill="#fff" opacity=".45" />
        <path d="M40 132 Q120 148 214 126 V150 H40Z" fill="#0b2848" opacity=".22" />
      </g>
      <path d={drum} fill="none" stroke="#7f93a8" strokeWidth="1.4" />
      <path d="M44 122 L66 88" stroke="#5e7288" strokeWidth="3" />
      <path d="M40 108 L22 128 L28 133 L46 114Z" fill={F.steel} />
      <path d="M52 84 V70 h8" stroke="#1b2532" strokeWidth="2" fill="none" />
      <Rail d="M36 96 V140" />
      <TruckCab x={216} />
      <Guard x={244} r={17} />
      <Wheels xs={[52, 88, 178, 244]} />
    </>
  );
}

function Coach() {
  return (
    <>
      <Ground rx={136} />
      <g className="eq-drive">
        <path d="M16 150 V64 Q16 50 32 50 H262 Q282 50 284 72 L288 136 Q288 150 274 150Z" fill={F.white} />
        <path d="M16 140 Q120 134 170 112 Q220 90 288 94 L288 112 Q226 108 180 126 Q130 146 16 150Z" fill={F.blue} />
        <path d="M16 150 Q120 146 180 126 Q226 108 288 112 L288 122 Q236 120 200 136 Q160 150 16 150Z" fill="#0b2848" opacity=".35" />
        <Glass d="M24 60 H256 V96 H24Z" />
        <g stroke="#eef3f8" strokeWidth="3.5">{range(7).map((i) => <path key={i} d={`M${54 + i * 30} 60 V96`} />)}</g>
        <Glass d="M260 60 H270 Q282 60 283 74 L285 108 H260Z" />
        <Glass d="M232 102 H252 V146 H232Z" shine={false} />
        <path d="M242 102 V146" stroke="#6b7f95" strokeWidth="1" />
        <path d="M16 54 H272" stroke="#fff" strokeWidth="1.5" />
        <Seam d="M60 104 V132 M110 104 V128 M160 104 V118" colour="#9fb2c6" />
        <path d="M282 128 h8 v8 h-8Z" fill={F.dark} />
        <Lamp x={285} y={120} r={2.8} />
        <path d="M286 64 h6 v14" fill="none" stroke="#1b2532" strokeWidth="2" strokeLinecap="round" />
        <path d="M46 150 Q48 128 70 128 Q92 128 94 150 M196 150 Q198 128 220 128 Q240 128 244 150 M228 150 Q230 128 252 128" fill="#1b2532" opacity=".85" />
      </g>
      <Wheels xs={[70, 220, 252]} r={18} />
    </>
  );
}

function Forklift() {
  return (
    <>
      <Ground cx={170} rx={110} />
      {/* mast */}
      <path d="M200 30 H210 V164 H200Z M212 36 H220 V164 H212Z" fill={F.steelH} />
      <path d="M198 30 H222 V35 H198Z" fill={F.dark} />
      <path d="M215 40 V120" stroke="#1b2532" strokeWidth="1.4" strokeDasharray="2 1.5" />
      <g className="eq-fork">
        <path d="M218 116 V164 H270 V170 H212 V116Z" fill={F.steel} />
        <path d="M212 116 H224 V164 H212Z" fill={F.dark} />
        <path d="M228 134 H282 V164 H228Z" fill={F.wood} />
        <path d="M228 140 H282 M228 158 H282" stroke="#7b4c22" strokeOpacity=".5" strokeWidth="1" />
        <path d="M234 104 H276 V134 H234Z" fill={F.amber} />
        <path d="M255 104 V134 M234 119 H276" stroke="#a4630a" strokeWidth="1.2" />
      </g>
      {/* body */}
      <path d="M110 150 V112 Q110 102 120 102 H196 L202 150Z" fill={F.amber} />
      <path d="M112 108 Q114 104 120 104 H194" stroke="#ffe08f" strokeWidth="1.4" fill="none" />
      <path d="M92 150 V108 Q92 96 106 96 H128 V150Z" fill={F.dark} />
      <path d="M96 104 Q98 100 106 100 H124" stroke="#fff" strokeOpacity=".25" strokeWidth="1.4" fill="none" />
      <rect x="96" y="78" width="30" height="14" rx="7" fill={F.white} />
      <path d="M100 78 v14 M122 78 v14" stroke="#9fb2c6" strokeWidth="1.2" />
      <path d="M128 102 L136 42 M194 102 L190 42" stroke={F.dark} strokeWidth="5" strokeLinecap="round" />
      <path d="M130 38 H198 V44 H130Z" fill={F.dark} />
      <Beacon x={164} y={38} />
      <path d="M148 102 V84 Q148 76 156 76 H164 V102Z" fill="#33445a" />
      <path d="M170 92 L182 80" stroke="#1b2532" strokeWidth="3.4" strokeLinecap="round" />
      <ellipse cx="184" cy="78" rx="7" ry="2.4" fill="none" stroke="#1b2532" strokeWidth="2" />
      <Seam d="M114 124 H196" colour="#a4630a" />
      <Wheel x={180} y={152} r={22} rim="dark" />
      <Wheel x={120} y={156} r={18} rim="dark" />
    </>
  );
}

/** A small side-on car for the carrier's decks, with shaded paint and glass. */
function SmallCar({ x, y, paint }: { x: number; y: number; paint: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 -6 Q0 -12 6 -13 L14 -14 L22 -22 Q26 -25 32 -25 H42 Q48 -25 52 -20 L58 -14 Q66 -13 66 -6 V0 H0Z" fill={paint} />
      <path d="M0 -6 Q0 -12 6 -13 L14 -14 L22 -22 Q26 -25 32 -25 H42 Q48 -25 52 -20 L58 -14 Q66 -13 66 -6 V0 H0Z" fill="url(#m-shade)" />
      <path d="M24 -20 Q27 -22 32 -22 H38 V-15 H18Z M42 -22 Q47 -22 50 -18 L53 -15 H42Z" fill={F.glass} />
      <path d="M4 -9 H62" stroke="#fff" strokeOpacity=".35" strokeWidth="1" />
      <circle cx="14" cy="0" r="5" fill={F.tyre} /><circle cx="14" cy="0" r="2.2" fill={F.chrome} />
      <circle cx="52" cy="0" r="5" fill={F.tyre} /><circle cx="52" cy="0" r="2.2" fill={F.chrome} />
    </g>
  );
}

function CarCarrier() {
  return (
    <>
      <Ground rx={136} />
      <Chassis from={18} to={272} />
      <path d="M18 132 H212" stroke="#0c4583" strokeWidth="5" strokeLinecap="round" />
      {[26, 82, 138, 194].map((x) => <path key={x} d={`M${x} 84 V140`} stroke="#2380d4" strokeWidth="4" />)}
      <path d="M26 84 L82 132 M138 84 L194 132" stroke="#2380d4" strokeOpacity=".5" strokeWidth="2" />
      <SmallCar x={30} y={130} paint="#dfe7ee" />
      <SmallCar x={110} y={130} paint="#54687e" />
      <g className="eq-deck" style={{ transformOrigin: "214px 86px" }}>
        <path d="M16 84 H214" stroke="#0c4583" strokeWidth="5" strokeLinecap="round" />
        <SmallCar x={36} y={81} paint="#f4f7fa" />
        <SmallCar x={118} y={81} paint="#b0101a" />
      </g>
      <TruckCab x={218} w={52} />
      <Guard x={244} r={17} />
      <Wheels xs={[42, 76, 172, 244]} />
    </>
  );
}

function BoxTruck() {
  return (
    <>
      <Ground />
      <Chassis from={28} to={272} />
      <FuelTank x={150} />
      <g className="eq-drive">
        <path d="M22 140 V56 Q22 48 30 48 H210 V140Z" fill={F.white} />
        <path d="M22 140 V56 Q22 48 30 48 H34 V140Z" fill="#000" opacity=".1" />
        <path d="M22 54 H210" stroke="#9fb2c6" strokeWidth="1.4" />
        <path d="M22 134 H210" stroke="#c5d2de" strokeWidth="5" />
        <path d="M210 48 V140" stroke="#9fb2c6" strokeWidth="2" />
        <rect x="44" y="76" width="150" height="40" rx="4" fill="#062a5c" />
        <path d="M44 106 H194 V116 H44Z" fill="#1a6fbf" />
        <text x="119" y="99" textAnchor="middle" className="display" fontSize="17" fill="#fff">PRIMELINES</text>
        <text x="119" y="114" textAnchor="middle" className="display" fontSize="8" fill="#fff">LOGISTICS</text>
        {[48, 96, 144, 192].map((x) => <circle key={x} cx={x} cy="128" r="1.8" fill="#ff9d1a" />)}
        <TruckCab x={216} />
      </g>
      <path d="M26 146 h12 v6 h-12Z" fill={F.dark} />
      <Guard x={244} r={17} />
      <Wheels xs={[58, 94, 244]} />
    </>
  );
}

function CargoVan() {
  return (
    <>
      <Ground rx={130} />
      <g className="eq-drive">
        <path d="M26 150 V64 Q26 52 40 52 H200 Q218 52 228 70 L254 106 Q274 110 278 124 L280 150Z" fill={F.white} />
        <path d="M30 58 Q32 55 40 55 H198" stroke="#fff" strokeWidth="1.5" fill="none" />
        <path d="M26 150 V64 Q26 52 40 52 H50 V150Z" fill="#000" opacity=".08" />
        <Glass d="M206 62 H214 Q221 62 226 70 L246 104 H206Z" />
        <Glass d="M150 62 H200 V100 H150Z" />
        <Seam d="M146 58 V146 M202 104 V146 M98 58 V146" colour="#9fb2c6" />
        <path d="M100 66 H146" stroke="#7f93a8" strokeWidth="1.4" />
        <path d="M188 112 h8" stroke="#1b2532" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M26 130 H280 V150 H26Z" fill="#1b2532" opacity=".85" />
        <path d="M26 130 H280" stroke="#fff" strokeOpacity=".25" strokeWidth="1" />
        <Lamp x={272} y={118} r={2.8} />
        <path d="M244 82 h7 v12" fill="none" stroke="#1b2532" strokeWidth="2" strokeLinecap="round" />
        <path d="M24 98 h4 v14 h-4Z" fill="#d9412b" />
      </g>
      <Wheels xs={[76, 232]} r={19} />
    </>
  );
}

function BuddyTruck() {
  return (
    <>
      <Ground cx={160} rx={112} />
      <Chassis from={40} to={262} y={136} />
      <path d="M40 130 H196 V140 H40Z" fill={F.steel} />
      <g className="eq-load">
        <path d="M66 130 V106 H114 V130Z" fill={F.wood} />
        <path d="M66 114 H114 M66 122 H114" stroke="#7b4c22" strokeOpacity=".5" strokeWidth="1" />
        <path d="M120 130 V114 H150 V130Z" fill={F.amber} />
      </g>
      <path d="M40 110 H196" stroke="#c5d2de" strokeWidth="3.4" />
      {[40, 92, 144, 196].map((x) => <path key={x} d={`M${x} 108 V132`} stroke="#c5d2de" strokeWidth="3.4" />)}
      <TruckCab x={200} w={52} top={78} />
      <Guard x={230} r={15} y={158} />
      <Wheels xs={[84, 230]} r={15} y={158} />
    </>
  );
}

/** Heavy duty and commercial trucks, in the order the company lists them. */
export const HEAVY_VEHICLES: Machine[] = [
  { name: "Dump truck", use: "Bulk material hauling and earthmoving", art: DumpTruck },
  { name: "Tractor head", use: "Prime mover for long-haul semi-trailers", art: TractorHead },
  { name: "Cargo truck", use: "Flatbed and dropside general freight", art: CargoTruck },
  { name: "Tipper", use: "Aggregates and construction material", art: TipperTruck },
  { name: "Concrete mixer truck", use: "Ready-mix concrete in transit", art: MixerTruck },
  { name: "Heavy-duty bus", use: "Intercity and long-distance passengers", art: Coach },
  { name: "Forklift", use: "Material handling and warehouse work", art: Forklift },
  { name: "Carrier", use: "Car carrier for moving several vehicles at once", art: CarCarrier },
  { name: "Logistics truck", use: "Box truck for regional delivery and freight", art: BoxTruck },
  { name: "Cargo van", use: "Last-mile delivery and courier work", art: CargoVan },
  { name: "Mini truck", use: "Compact cab-over light truck for city freight", art: BuddyTruck },
];

const FLEET_USES = ["Warehouse handling", "Last-mile and city delivery", "Regional distribution", "Vehicle transport", "Passenger transport"];

/** The last card on the Heavy Duty page: what a fleet is for, and a way to ask about several vehicles. */
export function FleetCard() {
  return (
    <div className="flex h-full flex-col rounded-2xl bg-navy p-6 text-white">
      <svg viewBox="0 0 48 32" className="w-14 text-cyan" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M2 6 H28 V24 H2Z M28 12 H38 L45 19 V24 H28" />
        <circle cx="11" cy="26" r="3.5" fill="#062a5c" />
        <circle cx="36" cy="26" r="3.5" fill="#062a5c" />
      </svg>
      <h3 className="mt-4 text-2xl display">Building a fleet?</h3>
      <p className="mt-2 text-white/80">Tell us what the vehicles will do and we will put together an order for:</p>
      <ul className="mt-4 space-y-2">
        {FLEET_USES.map((u) => (
          <li key={u} className="flex items-center gap-3"><span className="size-1.5 shrink-0 rounded-full bg-cyan" />{u}</li>
        ))}
      </ul>
      <Link
        href={`/enquire?${new URLSearchParams({ interest: "heavy", note: "I am looking for several commercial vehicles for a fleet." })}`}
        className="btn mt-6 self-start bg-white text-navy hover:bg-ice sm:mt-auto"
      >
        Ask about a fleet
      </Link>
    </div>
  );
}

