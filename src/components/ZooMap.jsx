import React from 'react';
import { Sun, Trees as TreesIcon, Waves, Mountain, MapPin, Plus, Minus, Maximize2 } from 'lucide-react';
import { BOX_STYLE } from '../lib/analysis.js';
import { photoOf, focusOf } from '../data/photos.js';

// Top-down illustrated zoo map (SVG 1000 x 640). Tap a zone to select it, tap an animal marker to open its camera.
const rnd = i => { const x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x); }; // fixed "random" so the map never changes
const RECT = { savanna: [150, 140, 330, 165], forest: [520, 140, 330, 165], desert: [150, 355, 330, 160], water: [520, 355, 330, 160] };
const rr = ([x, y, w, h]) => `M${x + 40} ${y} H${x + w - 40} Q${x + w} ${y} ${x + w} ${y + 40} V${y + h - 40} Q${x + w} ${y + h} ${x + w - 40} ${y + h} H${x + 40} Q${x} ${y + h} ${x} ${y + h - 40} V${y + 40} Q${x} ${y} ${x + 40} ${y}Z`;
const SHAPES = { ...Object.fromEntries(Object.entries(RECT).map(([k, v]) => [k, rr(v)])), other: 'M446 330 A54 54 0 1 1 554 330 A54 54 0 1 1 446 330Z' };
// where the zone marker points (percent of the map) and where the animal markers sit
const PIN = { savanna: [27, 41], forest: [63, 41], desert: [27, 76], water: [63, 76], other: [50, 51] };
const PICS = { savanna: [[42, 35], [45, 45], [37, 46]], forest: [[78, 35], [81, 45], [73, 46]], desert: [[42, 68], [45, 77], [37, 78]], water: [[78, 68], [81, 77], [73, 78]], other: [[56, 46]] };
// one Lucide icon + accent colour per zone (used on the map and in the side panel)
export const ZONE_LOOK = {
  savanna: { Icon: Sun, color: '#C98A12', soft: '#FFF4DB' },
  forest: { Icon: TreesIcon, color: '#2E8B57', soft: '#E6F4EC' },
  water: { Icon: Waves, color: '#168DE2', soft: '#E4F2FD' },
  desert: { Icon: Mountain, color: '#C2683A', soft: '#FBEBDF' },
  other: { Icon: MapPin, color: '#5B6B82', soft: '#EEF2F7' },
};

function Trees({ n, x0, x1, y0, y1, rMin = 11, rMax = 20, seed = 1, dark = '#5E9E58', light = '#86BE76' }) {
  return Array.from({ length: n }, (_, i) => { const x = x0 + rnd(seed + i) * (x1 - x0), y = y0 + rnd(seed + i * 7.1) * (y1 - y0), r = rMin + rnd(seed + i * 3.3) * (rMax - rMin); return (
    <g key={i}><circle cx={x + 2} cy={y + 4} r={r} fill="#24502A" opacity=".12" /><circle cx={x} cy={y} r={r} fill={dark} /><circle cx={x - r * .22} cy={y - r * .26} r={r * .64} fill={light} /></g>); });
}
const Acacia = ({ x, y, s = 1 }) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M0 0 L-2 24 M0 8 L9 -2 M0 10 L-9 0" stroke="#8A6A4A" strokeWidth="3.5" strokeLinecap="round" /><ellipse cx="0" cy="-6" rx="32" ry="10" fill="#7FA757" /><ellipse cx="-8" cy="-9" rx="15" ry="4.5" fill="#9DC274" /></g>;
const Bush = ({ x, y, c = '#9DBE78' }) => <g><circle cx={x - 6} cy={y} r="6.5" fill={c} /><circle cx={x + 6} cy={y} r="7.5" fill={c} /><circle cx={x} cy={y - 6} r="7.5" fill={c} /></g>;
const Rock = ({ x, y, w = 26, h = 16, c = '#C79B78', d = '#A57E5E' }) => <path d={`M${x - w} ${y + h * .5} Q${x - w * .8} ${y - h} ${x} ${y - h} Q${x + w * .9} ${y - h * .9} ${x + w} ${y + h * .5}Z`} fill={c} stroke={d} strokeWidth="2" />;

function MapArt({ sel }) {
  const edge = id => sel === id ? { stroke: '#168DE2', strokeWidth: 6 } : { stroke: '#fff', strokeWidth: 4, strokeOpacity: .8 };
  return (
    <svg viewBox="0 0 1000 640" className="absolute inset-0 w-full h-full" aria-hidden>
      <defs>
        <linearGradient id="zsav" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FBEDC4" /><stop offset="1" stopColor="#F1D89A" /></linearGradient>
        <linearGradient id="zfor" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#CBE6BE" /><stop offset="1" stopColor="#A7D296" /></linearGradient>
        <linearGradient id="zdes" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F8DFC4" /><stop offset="1" stopColor="#EDC29E" /></linearGradient>
        <linearGradient id="zwat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#EEF7FC" /><stop offset="1" stopColor="#D5E9F4" /></linearGradient>
        <radialGradient id="zlake" cx=".45" cy=".4" r=".7"><stop offset="0" stopColor="#A9DDF7" /><stop offset="1" stopColor="#5FB2E4" /></radialGradient>
      </defs>
      <rect width="1000" height="640" fill="#B5D8A0" />
      <Trees n={34} x0={0} x1={1000} y0={0} y1={92} seed={1} />
      <Trees n={16} x0={0} x1={92} y0={80} y1={560} seed={50} />
      <Trees n={16} x0={908} x1={1000} y0={80} y1={640} seed={90} />
      <Trees n={7} x0={620} x1={900} y0={578} y1={640} seed={130} rMax={16} />
      {/* clean walking paths */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <rect x="112" y="108" width="776" height="440" rx="70" stroke="#E4D9C3" strokeWidth="36" />
        <path d="M500 108 V640 M112 330 H888" stroke="#E4D9C3" strokeWidth="32" />
        <rect x="112" y="108" width="776" height="440" rx="70" stroke="#F6F1E6" strokeWidth="28" />
        <path d="M500 108 V640 M112 330 H888" stroke="#F6F1E6" strokeWidth="24" />
      </g>
      {/* savanna */}
      <path d={SHAPES.savanna} fill="url(#zsav)" {...edge('savanna')} />
      <ellipse cx="400" cy="270" rx="50" ry="18" fill="url(#zlake)" stroke="#fff" strokeWidth="3" />
      <Acacia x={200} y={185} s={1.1} /><Acacia x={300} y={172} s={.9} /><Acacia x={430} y={182} s={.85} />
      {[[180, 262], [250, 290], [330, 218], [455, 240]].map(([x, y], i) => <Bush key={i} x={x} y={y} c="#C4C98A" />)}
      {/* forest */}
      <path d={SHAPES.forest} fill="url(#zfor)" {...edge('forest')} />
      <path d="M812 160 Q800 220 730 262 T600 290" fill="none" stroke="#8CCBEE" strokeWidth="10" strokeLinecap="round" />
      <Trees n={20} x0={548} x1={790} y0={162} y1={288} rMin={11} rMax={19} seed={200} dark="#4F9150" light="#77B46B" />
      {/* desert */}
      <path d={SHAPES.desert} fill="url(#zdes)" {...edge('desert')} />
      {[0, 1].map(i => <path key={i} d={`M${175 + i * 20} ${410 + i * 55} q55 -20 110 0 t110 0`} fill="none" stroke="#DCA57C" strokeWidth="3" strokeLinecap="round" />)}
      <Rock x={225} y={462} w={36} h={26} /><Rock x={265} y={472} w={22} h={16} /><Rock x={430} y={420} w={20} h={13} />
      {/* water & wetlands */}
      <path d={SHAPES.water} fill="url(#zwat)" {...edge('water')} />
      <path d="M555 395 Q620 370 700 392 Q780 372 822 410 Q838 465 800 492 Q730 508 680 490 Q610 505 568 478 Q540 440 555 395Z" fill="url(#zlake)" stroke="#fff" strokeWidth="4" />
      {[[560, 380, 24, 14], [835, 470, 22, 14], [600, 496, 20, 12]].map(([x, y, w, h], i) => <Rock key={i} x={x} y={y} w={w} h={h} c="#C9D3DA" d="#A9B5BE" />)}
      {/* central plaza */}
      <circle cx="500" cy="330" r="54" fill="#F6F1E6" stroke={sel === 'other' ? '#168DE2' : '#E4D9C3'} strokeWidth={sel === 'other' ? 6 : 3} />
      <circle cx="500" cy="330" r="26" fill="url(#zlake)" stroke="#fff" strokeWidth="5" />
      {/* car park + entrance */}
      <rect x="60" y="572" width="270" height="58" rx="12" fill="#D9DEE5" />
      {Array.from({ length: 10 }, (_, i) => <line key={i} x1={80 + i * 26} y1="582" x2={76 + i * 26} y2="620" stroke="#fff" strokeWidth="2.5" />)}
      <rect x="182" y="586" width="28" height="30" rx="6" fill="#168DE2" /><text x="196" y="609" textAnchor="middle" fontSize="20" fontWeight="800" fill="#fff" fontFamily="Nunito, sans-serif">P</text>
      <rect x="340" y="588" width="110" height="16" rx="8" fill="#8DBE7E" /><rect x="550" y="588" width="110" height="16" rx="8" fill="#8DBE7E" />
      <rect x="440" y="574" width="16" height="52" rx="3" fill="#fff" stroke="#CBD5E1" strokeWidth="2" /><rect x="544" y="574" width="16" height="52" rx="3" fill="#fff" stroke="#CBD5E1" strokeWidth="2" />
      <path d="M432 578 Q500 540 568 578" fill="none" stroke="#0F2942" strokeWidth="8" strokeLinecap="round" />
    </svg>);
}

const STATUS_KEY = { ok: 'boxOk', watch: 'boxWatch', danger: 'boxDanger' };
// status words for a zone label
function zoneLine(z, t) {
  if (z.bad && z.worst === 'danger') return { text: `${z.bad} ${t.postAlerts}`, color: BOX_STYLE.danger.color };
  if (z.worst === 'watch') return { text: t.postWatch, color: BOX_STYLE.watch.color };
  return { text: t.boxOk, color: BOX_STYLE.ok.color };
}

// grass + trees tile used to extend the map sideways on wide screens
const tree = (x, y, r) => `<circle cx='${x}' cy='${y}' r='${r}' fill='%235E9E58'/><circle cx='${x - r * .22}' cy='${y - r * .26}' r='${r * .64}' fill='%2386BE76'/>`;
const GRASS = `url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='220'>${tree(34, 30, 18)}${tree(140, 46, 21)}${tree(210, 120, 14)}${tree(80, 118, 15)}${tree(160, 190, 17)}${tree(22, 196, 12)}</svg>")`;
const FADE = 'linear-gradient(90deg, transparent 0, #000 2.5%, #000 97.5%, transparent 100%)';

export default function ZooMap({ fill, h, t, ...p }) {
  const [zoom, setZoomS] = React.useState(1), [pan, setPan] = React.useState([0, 0]);
  const zr = React.useRef(1), setZoom = z => { zr.current = z; setZoomS(z); };
  const box = React.useRef(null), drag = React.useRef(null), pts = React.useRef(new globalThis.Map()), pinch = React.useRef(null);
  const clamp = (z, [x, y]) => { const el = box.current; if (!el || z <= 1) return [0, 0]; const mx = el.offsetWidth * (z - 1) / 2, my = el.offsetHeight * (z - 1) / 2; return [Math.max(-mx, Math.min(mx, x)), Math.max(-my, Math.min(my, y))]; };
  const zoomTo = z => { z = Math.max(1, Math.min(2.5, z)); const old = zr.current; setZoom(z); setPan(pp => clamp(z, pp.map(v => v * z / old))); };
  const dist = () => { const [a, b] = [...pts.current.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  // mouse/one finger: drag when zoomed in · two fingers: pinch to zoom
  const down = e => {
    pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.current.size === 2) { pinch.current = { d: dist(), z: zr.current }; drag.current = { ...(drag.current || { p: pan }), moved: true }; return; }
    if (zr.current > 1) drag.current = { x: e.clientX, y: e.clientY, p: pan, moved: false };
  };
  const move = e => {
    if (!pts.current.has(e.pointerId)) return;
    pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch.current && pts.current.size === 2) { zoomTo(pinch.current.z * dist() / pinch.current.d); return; }
    const d = drag.current; if (!d || d.x == null) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (Math.abs(dx) + Math.abs(dy) > 6) d.moved = true; setPan(clamp(zr.current, [d.p[0] + dx, d.p[1] + dy]));
  };
  const up = e => { pts.current.delete(e.pointerId); if (pts.current.size < 2) pinch.current = null; if (!pts.current.size) setTimeout(() => { drag.current = null; }, 0); };
  const stopClick = e => { if (drag.current?.moved) { e.stopPropagation(); e.preventDefault(); } };
  const ctl = 'w-9 h-9 [@media(pointer:coarse)]:w-12 [@media(pointer:coarse)]:h-12 grid place-items-center text-[#0F2942] hover:bg-[#EAF6FE] active:bg-[#D6ECFD] disabled:opacity-35 transition';
  return (
    <div className={`relative overflow-hidden rounded-[22px] border border-[#DCE7F2] bg-[#B5D8A0] shadow-[0_8px_24px_rgba(15,41,66,.08)] ${fill ? 'w-full h-full flex items-center justify-center' : 'w-full'}`} style={{ backgroundImage: fill ? GRASS : undefined }}>
      <div ref={box} className="relative w-full" style={fill ? { width: `min(100%, ${(h - 4) * 1000 / 640}px)`, ...(zoom === 1 ? { WebkitMaskImage: FADE, maskImage: FADE } : null) } : undefined}>
        <div onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={e => e.pointerType === 'mouse' && up(e)} onClickCapture={stopClick}
          className={zoom > 1 ? 'cursor-grab active:cursor-grabbing touch-none' : 'touch-pan-y'}
          style={{ transform: `translate(${pan[0]}px, ${pan[1]}px) scale(${zoom})`, transition: drag.current ? 'none' : 'transform .25s ease' }}><Map {...p} t={t} /></div>
      </div>
      {/* zoom controls */}
      <div className="absolute right-3 bottom-3 flex flex-col rounded-xl bg-white shadow-[0_4px_14px_rgba(15,41,66,.15)] overflow-hidden divide-y divide-[#E6EDF5] z-[5]">
        <button onClick={() => zoomTo(zoom + .5)} disabled={zoom >= 2.5} className={ctl} title={t.postZoomIn} aria-label={t.postZoomIn}><Plus size={18} strokeWidth={2.5} /></button>
        <button onClick={() => zoomTo(zoom - .5)} disabled={zoom <= 1} className={ctl} title={t.postZoomOut} aria-label={t.postZoomOut}><Minus size={18} strokeWidth={2.5} /></button>
        <button onClick={() => { setZoom(1); setPan([0, 0]); }} disabled={zoom === 1} className={ctl} title={t.postZoomReset} aria-label={t.postZoomReset}><Maximize2 size={16} strokeWidth={2.5} /></button>
      </div>
      {zoom === 1 && <span className="absolute left-3 top-3 px-2.5 py-1 rounded-full bg-white/90 text-[11px] md:text-[12px] font-bold text-[#0F2942] shadow z-[5] pointer-events-none">{t.postTapHint}</span>}
      {zoom > 1 && <span className="absolute left-3 bottom-3 px-2.5 py-1 rounded-full bg-white/90 text-[11px] font-bold text-[#0F2942] shadow z-[5]">{Math.round(zoom * 100)}% · {t.postDragHint}</span>}
    </div>);
}

function Map({ zones, t, L, tx, sel, onSelect, onOpen, onAnimal }) {
  const [hover, setHover] = React.useState(null), [tip, setTip] = React.useState(null);
  const last = React.useRef({ id: null, at: 0 });
  const tap = z => { const now = Date.now(), twice = last.current.id === z.id && now - last.current.at < 450; last.current = { id: twice ? null : z.id, at: now }; twice ? onOpen(z) : onSelect(z); };
  return (
    <div className="relative w-full aspect-[1000/640] select-none bg-[#B5D8A0]">
      <MapArt sel={sel} />
      <svg viewBox="0 0 1000 640" className="absolute inset-0 w-full h-full">
        {zones.map(z => <path key={z.id} d={SHAPES[z.id]} fill={hover === z.id && sel !== z.id ? 'rgba(22,141,226,.08)' : 'transparent'} className="cursor-pointer" onMouseEnter={() => setHover(z.id)} onMouseLeave={() => setHover(null)} onClick={() => tap(z)} />)}
        {/* selected zone: soft blue glow + moving dashed outline */}
        {sel && SHAPES[sel] && <g pointerEvents="none"><path d={SHAPES[sel]} fill="rgba(22,141,226,.07)" stroke="#168DE2" strokeOpacity=".25" strokeWidth="16" /><path d={SHAPES[sel]} fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="10 9" className="animate-dash" /></g>}
      </svg>
      {/* animal markers: tap to open that animal's camera */}
      {zones.flatMap(z => z.list.slice(0, (PICS[z.id] || []).length).map((a, i) => { const [x, y] = PICS[z.id][i], st = z.statusOf(a), c = BOX_STYLE[st].color; return (
        <button key={a.id} onClick={() => onAnimal(z, a)} onMouseEnter={() => setTip(a.id)} onMouseLeave={() => setTip(null)} onFocus={() => setTip(a.id)} onBlur={() => setTip(null)}
          className="absolute -translate-x-1/2 -translate-y-1/2 w-[4.8%] aspect-square rounded-full bg-white p-[2px] shadow-[0_3px_10px_rgba(15,41,66,.25)] hover:scale-110 focus-visible:scale-110 transition outline-none" style={{ left: `${x}%`, top: `${y}%`, zIndex: tip === a.id ? 6 : 2 }} aria-label={tx(a.name)}>
          <span className="block w-full h-full rounded-full overflow-hidden border-2" style={{ borderColor: c }}><img src={photoOf(a)} alt="" draggable={false} className="w-full h-full object-cover" style={{ objectPosition: focusOf(a) }} /></span>
          <span className="absolute -right-0.5 -bottom-0.5 w-[30%] h-[30%] rounded-full border-2 border-white" style={{ background: c }} />
          {tip === a.id && <span className="absolute left-1/2 -translate-x-1/2 bottom-[115%] px-2.5 py-1.5 rounded-lg bg-[#0F2942] text-white text-left whitespace-nowrap shadow-lg pointer-events-none">
            <span className="block text-[12px] font-extrabold leading-tight">{tx(a.name)}</span>
            <span className="flex items-center gap-1 text-[11px] font-semibold leading-tight opacity-90"><span className="w-1.5 h-1.5 rounded-full" style={{ background: c }} />{t[STATUS_KEY[st]]} · {t.postOpenCam}</span>
          </span>}
        </button>); }))}
      <div className="absolute left-1/2 -translate-x-1/2 bottom-[2.6%] px-2 md:px-3 py-0.5 rounded-md bg-[#0F2942] text-white text-[8px] md:text-[12px] font-bold shadow">{t.postEntrance}</div>
      {/* zone label + marker */}
      {zones.map(z => { const [x, y] = PIN[z.id], line = zoneLine(z, t), pin = BOX_STYLE[z.worst].color, on = sel === z.id, { Icon, color, soft } = ZONE_LOOK[z.id] || ZONE_LOOK.other; return (
        <button key={z.id} onClick={() => tap(z)} onMouseEnter={() => setHover(z.id)} onMouseLeave={() => setHover(null)} className="absolute -translate-x-1/2 -translate-y-full flex flex-col items-center" style={{ left: `${x}%`, top: `${y}%`, zIndex: on ? 4 : 3 }} aria-label={z.name[L]}>
          <span className={`relative flex items-center gap-1.5 md:gap-2 pl-1 pr-2 md:pl-1.5 md:pr-3 py-1 md:py-1.5 rounded-lg md:rounded-xl bg-white whitespace-nowrap transition border ${on ? 'border-[#168DE2] ring-2 md:ring-4 ring-[#168DE2]/20' : 'border-transparent'} ${hover === z.id ? '-translate-y-0.5' : ''}`} style={{ boxShadow: '0 4px 14px rgba(15,41,66,.16)' }}>
            <span className="w-5 h-5 md:w-8 md:h-8 rounded-md md:rounded-lg grid place-items-center flex-none" style={{ background: soft, color }}><Icon className="w-3 h-3 md:w-[18px] md:h-[18px]" strokeWidth={2.4} /></span>
            <span className="text-left leading-tight">
              <span className="block text-[8px] md:text-[14px] font-extrabold text-[#0F2942]">{z.name[L]}</span>
              <span className="hidden sm:flex items-center gap-1 text-[10px] md:text-[12px] font-semibold text-[#64748B]">{z.list.length} {t.postAnimals} · <span className="w-1.5 h-1.5 rounded-full" style={{ background: line.color }} /><span style={{ color: line.color }}>{line.text}</span></span>
            </span>
          </span>
          <span className="relative mt-0.5 md:mt-1 flex flex-col items-center">
            <span className="w-0.5 h-1.5 md:h-3 bg-white" />
            <span className="relative w-2.5 h-2.5 md:w-4 md:h-4 rounded-full border-2 md:border-[3px] border-white shadow-[0_2px_6px_rgba(15,41,66,.35)]" style={{ background: pin }}>
              {z.worst !== 'ok' && <span className="absolute -inset-[3px] rounded-full animate-ping" style={{ background: pin, opacity: .45 }} />}
            </span>
          </span>
        </button>); })}
    </div>);
}
