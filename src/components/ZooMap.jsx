import React from 'react';
import { BOX_STYLE } from '../lib/analysis.js';

// Top-down illustrated zoo map (SVG, 1000 x 700). Each zone has a red pin; tapping a zone or its pin picks it.
const r = i => { const x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x); }; // fixed "random" so the map never changes

const SHAPES = {
  savanna: 'M170 165 Q300 138 452 168 Q482 245 456 318 Q320 340 176 318 Q146 240 170 165Z',
  forest: 'M548 168 Q700 138 832 168 Q860 245 838 318 Q690 340 552 318 Q524 240 548 168Z',
  desert: 'M170 388 Q320 366 454 392 Q480 468 452 540 Q310 560 176 540 Q148 462 170 388Z',
  water: 'M548 392 Q700 366 832 388 Q862 466 838 540 Q690 560 552 540 Q524 462 548 392Z',
  other: 'M448 352 A52 52 0 1 1 552 352 A52 52 0 1 1 448 352Z',
};
export const PIN = { savanna: [31, 38], forest: [69, 38], desert: [31, 71], water: [66, 72], other: [50, 52] };

function Trees({ n, x0, x1, y0, y1, rMin = 12, rMax = 20, seed = 1, dark = '#2F6B2B', light = '#4C9A3F' }) {
  return Array.from({ length: n }, (_, i) => { const x = x0 + r(seed + i) * (x1 - x0), y = y0 + r(seed + i * 7.1) * (y1 - y0), rr = rMin + r(seed + i * 3.3) * (rMax - rMin); return (
    <g key={i}><circle cx={x + 3} cy={y + 4} r={rr} fill="#000" opacity=".18" /><circle cx={x} cy={y} r={rr} fill={dark} /><circle cx={x - rr * .3} cy={y - rr * .3} r={rr * .55} fill={light} /></g>); });
}

function MapArt({ hover }) {
  const hi = id => hover === id ? { stroke: '#fff', strokeWidth: 6 } : { stroke: 'rgba(0,0,0,.18)', strokeWidth: 3 };
  return (
    <svg viewBox="0 0 1000 700" className="absolute inset-0 w-full h-full" aria-hidden>
      <defs>
        <pattern id="grass" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="#5E9E48" /><path d="M3 12 l2 -5 M11 6 l2 -4 M14 15 l1 -4" stroke="#71B257" strokeWidth="1.6" /></pattern>
        <pattern id="sand" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="#EEC27A" /><circle cx="5" cy="6" r="1.2" fill="#D9A55A" /><circle cx="15" cy="16" r="1" fill="#D9A55A" /></pattern>
        <pattern id="dry" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#E3CB86" /><path d="M4 14 l1 -4 M6 14 l2 -3 M14 7 l1 -4 M16 7 l2 -3" stroke="#B99A4E" strokeWidth="1.3" /></pattern>
        <pattern id="pave" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#C9B08A" /><path d="M0 8 H16 M8 0 V8 M0 16 M4 8 V16 M12 8 V16" stroke="#B0946B" strokeWidth="1" /></pattern>
      </defs>
      <rect width="1000" height="700" fill="url(#grass)" />
      {/* trees around the edge */}
      <Trees n={34} x0={0} x1={1000} y0={0} y1={70} seed={1} />
      <Trees n={16} x0={0} x1={70} y0={60} y1={600} seed={50} />
      <Trees n={16} x0={930} x1={1000} y0={60} y1={690} seed={90} />
      <Trees n={10} x0={600} x1={920} y0={615} y1={690} seed={130} />
      {/* car park */}
      <rect x="40" y="612" width="250" height="80" rx="8" fill="#8E9AA6" />
      {Array.from({ length: 9 }, (_, i) => <line key={i} x1={60 + i * 26} y1="618" x2={60 + i * 26} y2="644" stroke="#fff" strokeWidth="2.5" />)}
      {Array.from({ length: 9 }, (_, i) => <line key={i} x1={60 + i * 26} y1="660" x2={60 + i * 26} y2="686" stroke="#fff" strokeWidth="2.5" />)}
      <text x="165" y="655" textAnchor="middle" fontSize="22" fontWeight="800" fill="#fff" opacity=".9">P</text>
      {/* paths */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <rect x="112" y="122" width="776" height="460" rx="46" stroke="#7A5232" strokeWidth="40" />
        <path d="M500 122 V700 M112 352 H888" stroke="#7A5232" strokeWidth="34" />
        <path d="M290 650 H470" stroke="#7A5232" strokeWidth="30" />
        <rect x="112" y="122" width="776" height="460" rx="46" stroke="#A9774C" strokeWidth="3" strokeDasharray="10 12" />
        <path d="M500 122 V700 M112 352 H888" stroke="#A9774C" strokeWidth="3" strokeDasharray="10 12" />
      </g>
      {/* savanna */}
      <path d={SHAPES.savanna} fill="url(#dry)" {...hi('savanna')} />
      <ellipse cx="398" cy="285" rx="34" ry="15" fill="#4AA3DF" stroke="#9AD3F3" strokeWidth="4" />
      {[[215, 205], [290, 185], [360, 215], [240, 280], [420, 200]].map(([x, y], i) => <g key={i}><line x1={x} y1={y} x2={x} y2={y + 18} stroke="#6B4A2A" strokeWidth="4" /><ellipse cx={x + 2} cy={y + 3} rx="26" ry="9" fill="#000" opacity=".15" /><ellipse cx={x} cy={y} rx="26" ry="9" fill="#5B8A2E" /><ellipse cx={x - 6} cy={y - 3} rx="12" ry="4" fill="#7DB043" /></g>)}
      {/* forest */}
      <path d={SHAPES.forest} fill="#2F6B2B" {...hi('forest')} />
      <path d="M560 300 Q640 250 700 290 T830 230" fill="none" stroke="#4AA3DF" strokeWidth="9" strokeLinecap="round" />
      <Trees n={26} x0={575} x1={815} y0={175} y1={305} rMin={13} rMax={21} seed={200} dark="#255A22" light="#56A848" />
      <ellipse cx="630" cy="200" rx="22" ry="14" fill="#9AA3A8" stroke="#6E777C" strokeWidth="3" />
      {/* desert */}
      <path d={SHAPES.desert} fill="url(#sand)" {...hi('desert')} />
      {[0, 1, 2].map(i => <path key={i} d={`M${195 + i * 15} ${425 + i * 38} q60 -24 120 0 t120 0`} fill="none" stroke="#D29A4E" strokeWidth="4" strokeLinecap="round" />)}
      {[[230, 500], [400, 430], [330, 515]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="20" ry="13" fill="#B4876A" stroke="#8A624A" strokeWidth="3" />)}
      {[[275, 455], [420, 505], [195, 420]].map(([x, y], i) => <g key={i} fill="#4F8F3A"><rect x={x - 4} y={y - 20} width="8" height="28" rx="4" /><rect x={x - 14} y={y - 12} width="6" height="14" rx="3" /><rect x={x + 8} y={y - 16} width="6" height="12" rx="3" /></g>)}
      {/* water & wetlands */}
      <path d={SHAPES.water} fill="#7CC36A" {...hi('water')} />
      <path d="M575 420 Q640 395 700 425 Q760 400 812 430 Q835 480 800 515 Q735 535 690 510 Q630 535 585 505 Q560 465 575 420Z" fill="#3E9BDB" stroke="#A8DCF5" strokeWidth="6" />
      <ellipse cx="700" cy="465" rx="34" ry="18" fill="#7CC36A" stroke="#E9D7A8" strokeWidth="3" />
      <Trees n={3} x0={685} x1={715} y0={455} y1={470} rMin={7} rMax={9} seed={300} />
      <path d="M598 470 H650" stroke="#8B5E3C" strokeWidth="8" /><path d="M598 470 H650" stroke="#C49A6C" strokeWidth="3" strokeDasharray="4 4" />
      {[[620, 440], [770, 445], [760, 500]].map(([x, y], i) => <path key={i} d={`M${x} ${y} q6 -5 12 0`} fill="none" stroke="#fff" strokeWidth="2.5" />)}
      {/* centre plaza with fountain (also "other" animals) */}
      <circle cx="500" cy="352" r="52" fill="url(#pave)" stroke={hover === 'other' ? '#fff' : '#7A5232'} strokeWidth={hover === 'other' ? 6 : 4} />
      <circle cx="500" cy="352" r="24" fill="#4AA3DF" stroke="#E8EEF3" strokeWidth="5" /><circle cx="500" cy="352" r="7" fill="#BFE6FA" />
      {/* entrance */}
      <rect x="440" y="628" width="120" height="60" fill="url(#pave)" />
      <rect x="432" y="610" width="18" height="40" rx="3" fill="#7A4A2A" /><rect x="550" y="610" width="18" height="40" rx="3" fill="#7A4A2A" />
      <path d="M432 612 Q500 580 568 612" fill="none" stroke="#C0392B" strokeWidth="10" strokeLinecap="round" />
      <rect x="600" y="636" width="46" height="34" rx="4" fill="#E9EEF3" stroke="#7A8794" strokeWidth="3" /><rect x="606" y="642" width="34" height="10" fill="#4AA3DF" />
    </svg>);
}

export default function ZooMap({ zones, statusOf, L, onPick, entrance }) {
  const [hover, setHover] = React.useState(null);
  return (
    <div className="relative w-full mx-auto aspect-[10/7] rounded-[22px] overflow-hidden border-[5px] border-[#2E5E2A] shadow-lift select-none" style={{ maxWidth: 'max(340px, calc((100vh - 250px) * 10 / 7))' }}>
      <MapArt hover={hover} />
      {/* invisible click areas over each zone */}
      <svg viewBox="0 0 1000 700" className="absolute inset-0 w-full h-full">
        {zones.map(z => <path key={z.id} d={SHAPES[z.id]} fill="transparent" className="cursor-pointer" onMouseEnter={() => setHover(z.id)} onMouseLeave={() => setHover(null)} onClick={() => onPick(z)} />)}
      </svg>
      <div className="absolute left-1/2 -translate-x-1/2 bottom-[1.5%] px-2 md:px-3 py-0.5 md:py-1 rounded-full bg-[#C0392B] text-white text-[9px] md:text-[13px] font-extrabold shadow">{entrance}</div>
      {zones.map(z => { const [x, y] = PIN[z.id], st = z.list.map(statusOf).sort((a, b) => ({ danger: 0, watch: 1, ok: 2 }[a] - { danger: 0, watch: 1, ok: 2 }[b]))[0], bs = BOX_STYLE[st]; return (
        <button key={z.id} onClick={() => onPick(z)} onMouseEnter={() => setHover(z.id)} onMouseLeave={() => setHover(null)} className="absolute -translate-x-1/2 -translate-y-full flex flex-col items-center group" style={{ left: `${x}%`, top: `${y}%` }} aria-label={z.name[L]}>
          <span className={`flex items-center gap-1 md:gap-1.5 px-1.5 md:px-3 py-0.5 md:py-1.5 rounded-lg md:rounded-xl bg-white shadow-lg text-[9px] md:text-[14px] font-extrabold whitespace-nowrap transition ${hover === z.id ? 'scale-110' : ''}`} style={{ color: z.ink }}>
            <span className="text-[11px] md:text-[18px]">{z.emoji}</span>{z.name[L]}
            <span className="hidden md:inline text-[12px] font-semibold opacity-70">· {z.list.map(a => a.emoji).join('')}</span>
            <span className="w-2 h-2 md:w-2.5 md:h-2.5 rounded-full" style={{ background: bs.color }} title={st} />
          </span>
          <span className="relative mt-0.5 md:mt-1 grid place-items-center">
            <span className="absolute w-6 h-6 md:w-9 md:h-9 rounded-full bg-[#E53935]/50 animate-ping" />
            <span className="relative w-4 h-4 md:w-6 md:h-6 rounded-full bg-[#E53935] border-[3px] border-white shadow-[0_2px_6px_rgba(0,0,0,.4)]" />
          </span>
        </button>); })}
    </div>);
}
