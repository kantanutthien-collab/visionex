import React from 'react';
import { BOX_STYLE } from '../lib/analysis.js';
import { photoOf, focusOf } from '../data/photos.js';

// Top-down illustrated zoo map (SVG 1000 x 640). Tap a zone (or its pin) to select it.
const rnd = i => { const x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x); }; // fixed "random" so the map never changes
const RECT = { savanna: [150, 140, 330, 165], forest: [520, 140, 330, 165], desert: [150, 355, 330, 160], water: [520, 355, 330, 160] };
const rr = ([x, y, w, h]) => `M${x + 44} ${y} H${x + w - 44} Q${x + w} ${y} ${x + w} ${y + 44} V${y + h - 44} Q${x + w} ${y + h} ${x + w - 44} ${y + h} H${x + 44} Q${x} ${y + h} ${x} ${y + h - 44} V${y + 44} Q${x} ${y} ${x + 44} ${y}Z`;
const SHAPES = { ...Object.fromEntries(Object.entries(RECT).map(([k, v]) => [k, rr(v)])), other: 'M446 330 A54 54 0 1 1 554 330 A54 54 0 1 1 446 330Z' };
// where the pin points (percent of the map) and where the animal photos sit
export const PIN = { savanna: [27, 41], forest: [63, 41], desert: [27, 76], water: [63, 76], other: [50, 51] };
const PICS = { savanna: [[42, 35], [45, 45], [37, 46]], forest: [[78, 35], [81, 45], [73, 46]], desert: [[42, 68], [45, 77], [37, 78]], water: [[78, 68], [81, 77], [73, 78]], other: [[56, 46]] };

function Trees({ n, x0, x1, y0, y1, rMin = 12, rMax = 22, seed = 1, dark = '#2F7A2B', light = '#5DB04A' }) {
  return Array.from({ length: n }, (_, i) => { const x = x0 + rnd(seed + i) * (x1 - x0), y = y0 + rnd(seed + i * 7.1) * (y1 - y0), r = rMin + rnd(seed + i * 3.3) * (rMax - rMin); return (
    <g key={i}><circle cx={x + 3} cy={y + 5} r={r} fill="#000" opacity=".16" /><circle cx={x} cy={y} r={r} fill={dark} /><circle cx={x - r * .25} cy={y - r * .3} r={r * .62} fill={light} /><circle cx={x - r * .4} cy={y - r * .45} r={r * .22} fill="#8FD46F" opacity=".7" /></g>); });
}
const Acacia = ({ x, y, s = 1 }) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M0 0 L-3 26 M0 8 L10 -2 M0 10 L-10 0" stroke="#6B4A2A" strokeWidth="4" strokeLinecap="round" /><ellipse cx="2" cy="-3" rx="34" ry="11" fill="#000" opacity=".14" /><ellipse cx="0" cy="-6" rx="34" ry="11" fill="#4E8A2C" /><ellipse cx="-8" cy="-9" rx="16" ry="5" fill="#77B347" /></g>;
const Bush = ({ x, y, c = '#5DA344' }) => <g><circle cx={x - 7} cy={y} r="7" fill={c} /><circle cx={x + 6} cy={y} r="8" fill={c} /><circle cx={x} cy={y - 6} r="8" fill={c} /></g>;
const Rock = ({ x, y, w = 26, h = 16, c = '#B5683E', d = '#8A4A2A' }) => <g><ellipse cx={x + 2} cy={y + 4} rx={w} ry={h * .7} fill="#000" opacity=".15" /><path d={`M${x - w} ${y + h * .5} Q${x - w * .8} ${y - h} ${x} ${y - h} Q${x + w * .9} ${y - h * .9} ${x + w} ${y + h * .5}Z`} fill={c} stroke={d} strokeWidth="3" /><path d={`M${x - w * .4} ${y - h * .6} Q${x} ${y - h * .9} ${x + w * .3} ${y - h * .5}`} stroke="#fff" strokeOpacity=".35" strokeWidth="3" fill="none" /></g>;

function MapArt({ sel }) {
  const glow = id => sel === id ? { stroke: '#5AB2FF', strokeWidth: 9 } : { stroke: '#fff', strokeWidth: 5, strokeOpacity: .55 };
  return (
    <svg viewBox="0 0 1000 640" className="absolute inset-0 w-full h-full" aria-hidden>
      <defs>
        <pattern id="zgrass" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#67A84C" /><path d="M3 13 l2 -5 M12 6 l2 -4 M15 17 l1 -4" stroke="#7DBB5D" strokeWidth="1.6" /></pattern>
        <linearGradient id="zsav" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F7DE8E" /><stop offset="1" stopColor="#E8B95E" /></linearGradient>
        <linearGradient id="zfor" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7CC25A" /><stop offset="1" stopColor="#3F8C36" /></linearGradient>
        <linearGradient id="zdes" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F5C57A" /><stop offset="1" stopColor="#E0954E" /></linearGradient>
        <linearGradient id="zwat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#E8F3F8" /><stop offset="1" stopColor="#C6DCE6" /></linearGradient>
        <radialGradient id="zlake" cx=".45" cy=".4" r=".7"><stop offset="0" stopColor="#7FD3FF" /><stop offset="1" stopColor="#2F8FD8" /></radialGradient>
        <pattern id="zpave" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#E5D3B3" /><path d="M0 8 H16 M8 0 V8 M4 8 V16 M12 8 V16" stroke="#CDB892" strokeWidth="1" /></pattern>
      </defs>
      <rect width="1000" height="640" fill="url(#zgrass)" />
      <Trees n={40} x0={0} x1={1000} y0={0} y1={95} seed={1} />
      <Trees n={18} x0={0} x1={95} y0={80} y1={560} seed={50} />
      <Trees n={18} x0={905} x1={1000} y0={80} y1={640} seed={90} />
      <Trees n={8} x0={620} x1={900} y0={575} y1={640} seed={130} rMax={18} />
      {/* path: grey road with a brown border and white dashes */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <rect x="112" y="108" width="776" height="440" rx="70" stroke="#8B6A4A" strokeWidth="44" />
        <path d="M500 108 V640 M112 330 H888" stroke="#8B6A4A" strokeWidth="40" />
        <rect x="112" y="108" width="776" height="440" rx="70" stroke="#A8A29A" strokeWidth="34" />
        <path d="M500 108 V640 M112 330 H888" stroke="#A8A29A" strokeWidth="30" />
        <rect x="112" y="108" width="776" height="440" rx="70" stroke="#fff" strokeWidth="2.5" strokeDasharray="12 12" opacity=".85" />
        <path d="M500 108 V560 M112 330 H888" stroke="#fff" strokeWidth="2.5" strokeDasharray="12 12" opacity=".85" />
      </g>
      {/* savanna */}
      <path d={SHAPES.savanna} fill="url(#zsav)" {...glow('savanna')} />
      <ellipse cx="400" cy="270" rx="52" ry="20" fill="url(#zlake)" stroke="#BFE8FF" strokeWidth="4" />
      <Acacia x={200} y={185} s={1.2} /><Acacia x={300} y={170} /><Acacia x={430} y={180} s={.9} />
      {[[180, 260], [250, 290], [330, 215], [455, 240]].map(([x, y], i) => <Bush key={i} x={x} y={y} c="#8CB04A" />)}
      <Rock x={205} y={290} w={18} h={11} c="#B9A07A" d="#8C7550" />
      {/* forest */}
      <path d={SHAPES.forest} fill="url(#zfor)" {...glow('forest')} />
      <rect x="800" y="150" width="22" height="70" rx="6" fill="#6EC6FF" /><path d="M804 156 V214 M811 156 V214 M818 156 V214" stroke="#fff" strokeWidth="2" opacity=".8" />
      <path d="M812 220 Q780 255 730 262 T600 290" fill="none" stroke="#5AB8F0" strokeWidth="12" strokeLinecap="round" />
      <Trees n={22} x0={545} x1={780} y0={160} y1={290} rMin={12} rMax={22} seed={200} dark="#2A6E26" light="#64B850" />
      <rect x="640" y="262" width="80" height="14" rx="7" fill="#8A5A34" stroke="#5E3B20" strokeWidth="3" transform="rotate(-8 680 269)" />
      {/* desert */}
      <path d={SHAPES.desert} fill="url(#zdes)" {...glow('desert')} />
      {[0, 1].map(i => <path key={i} d={`M${175 + i * 20} ${410 + i * 55} q55 -22 110 0 t110 0`} fill="none" stroke="#C97B3A" strokeWidth="4" strokeLinecap="round" opacity=".7" />)}
      <Rock x={225} y={460} w={40} h={30} /><Rock x={265} y={470} w={24} h={18} /><Rock x={430} y={420} w={22} h={14} />
      {[[190, 400], [420, 490], [330, 500], [455, 385]].map(([x, y], i) => <g key={i} stroke="#6E9A3A" strokeWidth="3" strokeLinecap="round"><path d={`M${x} ${y} l-8 -14 M${x} ${y} l0 -16 M${x} ${y} l8 -14`} /></g>)}
      {/* water & ice */}
      <path d={SHAPES.water} fill="url(#zwat)" {...glow('water')} />
      <path d="M555 395 Q620 370 700 392 Q780 372 822 410 Q838 465 800 492 Q730 508 680 490 Q610 505 568 478 Q540 440 555 395Z" fill="url(#zlake)" stroke="#E6F7FF" strokeWidth="6" />
      {[[560, 380, 30, 18], [835, 470, 26, 18], [600, 495, 24, 14], [810, 380, 22, 14]].map(([x, y, w, h], i) => <Rock key={i} x={x} y={y} w={w} h={h} c="#B9C6CF" d="#8796A1" />)}
      <ellipse cx="745" cy="470" rx="40" ry="14" fill="#fff" stroke="#D6E6EF" strokeWidth="3" />
      {[[640, 420], [720, 410], [770, 440]].map(([x, y], i) => <path key={i} d={`M${x} ${y} q7 -5 14 0`} fill="none" stroke="#fff" strokeWidth="2.5" />)}
      {/* fountain plaza */}
      <circle cx="500" cy="330" r="56" fill="url(#zpave)" stroke={sel === 'other' ? '#5AB2FF' : '#CDB892'} strokeWidth={sel === 'other' ? 8 : 4} />
      <circle cx="500" cy="330" r="30" fill="url(#zlake)" stroke="#fff" strokeWidth="6" /><circle cx="500" cy="330" r="8" fill="#E6F7FF" />
      <path d="M500 322 q-10 -16 -18 -6 M500 322 q10 -16 18 -6 M500 322 v-14" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* car park */}
      <rect x="60" y="570" width="270" height="62" rx="12" fill="#9AA5B1" stroke="#7C8794" strokeWidth="3" />
      {Array.from({ length: 10 }, (_, i) => <line key={i} x1={80 + i * 26} y1="580" x2={74 + i * 26} y2="622" stroke="#fff" strokeWidth="3" />)}
      <rect x="182" y="584" width="30" height="34" rx="6" fill="#1E6FE0" /><text x="197" y="611" textAnchor="middle" fontSize="24" fontWeight="900" fill="#fff">P</text>
      {/* hedges + entrance gate */}
      <rect x="340" y="586" width="110" height="20" rx="10" fill="#3F8C36" /><rect x="550" y="586" width="110" height="20" rx="10" fill="#3F8C36" />
      <rect x="455" y="600" width="90" height="40" fill="url(#zpave)" />
      <rect x="440" y="570" width="20" height="56" rx="3" fill="#D9C7A6" stroke="#A89574" strokeWidth="3" /><rect x="540" y="570" width="20" height="56" rx="3" fill="#D9C7A6" stroke="#A89574" strokeWidth="3" />
      <path d="M428 574 Q500 528 572 574 L566 584 Q500 546 434 584Z" fill="#D63A2F" stroke="#9E2A22" strokeWidth="3" />
      <rect x="680" y="580" width="54" height="40" rx="5" fill="#F4F8FB" stroke="#1E6FE0" strokeWidth="4" /><rect x="688" y="588" width="38" height="8" fill="#1E6FE0" /><path d="M690 604 H724 M690 611 H716" stroke="#9AA5B1" strokeWidth="3" /><path d="M697 620 V632 M717 620 V632" stroke="#1E6FE0" strokeWidth="4" />
    </svg>);
}

// status words for a zone label
export function zoneLine(z, t) {
  if (z.worst === 'danger') return { text: `${z.bad} ${t.postAlerts}`, color: BOX_STYLE.danger.color };
  if (z.worst === 'watch') return { text: t.postWatch, color: BOX_STYLE.watch.color };
  return { text: t.boxOk, color: BOX_STYLE.ok.color };
}

export default function ZooMap({ zones, t, L, sel, onSelect, onOpen }) {
  const [hover, setHover] = React.useState(null);
  return (
    <div className="relative w-full aspect-[1000/640] rounded-[26px] overflow-hidden border-[6px] border-white shadow-lift select-none bg-[#67A84C]">
      <MapArt sel={sel} />
      <svg viewBox="0 0 1000 640" className="absolute inset-0 w-full h-full">
        {zones.map(z => <path key={z.id} d={SHAPES[z.id]} fill={hover === z.id && sel !== z.id ? 'rgba(255,255,255,.12)' : 'transparent'} className="cursor-pointer" onMouseEnter={() => setHover(z.id)} onMouseLeave={() => setHover(null)} onClick={() => onSelect(z)} onDoubleClick={() => onOpen(z)} />)}
      </svg>
      {/* animal photos standing in their zone */}
      {zones.flatMap(z => z.list.slice(0, (PICS[z.id] || []).length).map((a, i) => { const [x, y] = PICS[z.id][i]; return (
        <button key={a.id} onClick={() => onSelect(z)} className="absolute -translate-x-1/2 -translate-y-1/2 w-[5.2%] aspect-square rounded-full overflow-hidden border-2 md:border-[3px] border-white shadow-[0_3px_8px_rgba(0,0,0,.35)] hover:scale-110 transition" style={{ left: `${x}%`, top: `${y}%`, outline: `2px solid ${BOX_STYLE[z.statusOf(a)].color}` }} aria-label={a.name?.[L]}>
          <img src={photoOf(a)} alt="" className="w-full h-full object-cover" style={{ objectPosition: focusOf(a) }} />
        </button>); }))}
      <div className="absolute left-1/2 -translate-x-1/2 bottom-[3.2%] px-2 md:px-4 py-0.5 md:py-1 rounded-md bg-[#7A4A2A] border-2 border-[#5E3B20] text-white text-[8px] md:text-[14px] font-extrabold shadow">{t.postEntrance}</div>
      {/* label bubble + pin per zone */}
      {zones.map(z => { const [x, y] = PIN[z.id], line = zoneLine(z, t), pin = BOX_STYLE[z.worst].color, on = sel === z.id; return (
        <button key={z.id} onClick={() => onSelect(z)} onDoubleClick={() => onOpen(z)} onMouseEnter={() => setHover(z.id)} onMouseLeave={() => setHover(null)} className="absolute -translate-x-1/2 -translate-y-full flex flex-col items-center" style={{ left: `${x}%`, top: `${y}%`, zIndex: on ? 3 : 2 }} aria-label={z.name[L]}>
          <span className={`relative flex items-center gap-1 md:gap-2.5 px-1.5 md:px-3.5 py-1 md:py-2 rounded-lg md:rounded-2xl bg-white whitespace-nowrap transition ${on ? 'ring-2 md:ring-4 ring-[#5AB2FF] scale-105' : ''} ${hover === z.id ? 'scale-105' : ''}`} style={{ boxShadow: '0 6px 18px rgba(15,42,74,.25)' }}>
            <span className="text-[12px] md:text-[28px] leading-none">{z.emoji}</span>
            <span className="text-left leading-tight">
              <span className="block text-[8px] md:text-[17px] font-extrabold text-ink">{z.name[L]}</span>
              <span className="hidden sm:flex items-center gap-1 text-[10px] md:text-[13px] font-semibold text-muted">{z.list.length} {t.postAnimals} · <span style={{ color: line.color }}>{line.text}</span><span className="w-2 h-2 rounded-full" style={{ background: line.color }} /></span>
            </span>
            <span className="absolute left-1/2 -bottom-[5px] md:-bottom-2 -translate-x-1/2 w-2.5 h-2.5 md:w-4 md:h-4 bg-white rotate-45" />
          </span>
          <span className="relative mt-1 md:mt-2 flex flex-col items-center">
            <svg viewBox="0 0 24 32" className="w-4 h-5 md:w-8 md:h-10 drop-shadow-[0_3px_3px_rgba(0,0,0,.35)] relative z-[1]"><path d="M12 0C5.4 0 0 5.4 0 12c0 9 12 20 12 20s12-11 12-20C24 5.4 18.6 0 12 0z" fill={pin} stroke="#fff" strokeWidth="1.5" /><circle cx="12" cy="12" r="4.6" fill="#fff" /></svg>
            <span className="absolute -bottom-1 md:-bottom-1.5 w-5 h-2 md:w-10 md:h-3.5 rounded-[50%] animate-ping" style={{ background: pin, opacity: .45 }} />
            <span className="absolute -bottom-1 md:-bottom-1.5 w-5 h-2 md:w-10 md:h-3.5 rounded-[50%]" style={{ background: pin, opacity: .35 }} />
          </span>
        </button>); })}
    </div>);
}
