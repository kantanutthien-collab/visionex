import React from 'react';
import { camSrc, camAspect } from '../data/photos.js';

const FEED = 16 / 9;
// The photo is letter-boxed inside the 16:9 feed; this returns the photo's rectangle in feed percent.
export function fitRect(aspect, feed = FEED) {
  if (aspect >= feed) { const h = feed / aspect * 100; return { left: 0, top: (100 - h) / 2, width: 100, height: h }; }
  const w = aspect / feed * 100; return { left: (100 - w) / 2, top: 0, width: w, height: 100 };
}
// fill mode: zoom the photo in so it fills more of the box, but never so far that the animals' boxes get cut off
function zoomRect(aspect, feed, boxes) {
  const base = fitRect(aspect, feed); if (!boxes.length) return base;
  const x0 = Math.min(...boxes.map(b => b.x)), y0 = Math.min(...boxes.map(b => b.y)), x1 = Math.max(...boxes.map(b => b.x + b.w)), y1 = Math.max(...boxes.map(b => b.y + b.h));
  const cover = aspect < feed ? feed / aspect : aspect / feed, pad = 1.08;
  const z = Math.max(1, Math.min(cover, 100 / ((x1 - x0 + 4) * base.width / 100) * pad, 100 / ((y1 - y0 + 4) * base.height / 100) * pad));
  const w = base.width * z, h = base.height * z;
  const place = (size, c) => size <= 100 ? (100 - size) / 2 : Math.min(0, Math.max(100 - size, 50 - c / 100 * size));
  return { left: place(w, (x0 + x1) / 2), top: place(h, (y0 + y1) / 2), width: w, height: h };
}
// fill mode: the feed takes whatever size its parent gives it, so measure its real shape
function useAspect(on) {
  const ref = React.useRef(null); const [a, setA] = React.useState(FEED);
  React.useEffect(() => { if (!on || !ref.current) return; const ro = new ResizeObserver(([e]) => { const { width, height } = e.contentRect; if (width > 0 && height > 0) setA(width / height); }); ro.observe(ref.current); return () => ro.disconnect(); }, [on]);
  return [ref, a];
}

// cam: entry from CAMERAS. label(animal, box) -> { color, node }. children render on top (overlays, scan HUD).
export default function CamFeed({ cam, animals, label, children, className = '', fill = false }) {
  const [ref, feed] = useAspect(fill);
  const r = fill ? zoomRect(camAspect(cam), feed, cam.boxes.filter(b => animals.some(x => x.id === b.animalId))) : fitRect(camAspect(cam), FEED), src = camSrc(cam);
  return (
    <div ref={ref} className={`relative ${fill ? 'w-full h-full' : 'aspect-video'} overflow-hidden bg-[#0B1A2E] ${className}`}>
      {cam.stream ? <>
        <div className="absolute inset-0 bg-[#0B1A2E]" />
        <img src={cam.stream} alt={cam.name.en} className="absolute inset-0 w-full h-full object-contain" />
      </> : <>
        <img src={src} alt="" aria-hidden className={`absolute inset-0 w-full h-full object-cover scale-110 ${fill ? 'blur-md opacity-90 brightness-90' : 'blur-2xl opacity-50'}`} />
        {fill ? <img src={src} alt={cam.name.en} className="absolute max-w-none" style={{ left: `${r.left}%`, top: `${r.top}%`, width: `${r.width}%`, height: `${r.height}%` }} />
          : <img src={src} alt={cam.name.en} className="absolute inset-0 w-full h-full object-contain" />}
      </>}
      <div className="absolute inset-0 pointer-events-none bg-[repeating-linear-gradient(0deg,rgba(0,0,0,.07)_0_1px,transparent_1px_3px)]" />
      {cam.boxes.map(b => {
        const a = animals.find(x => x.id === b.animalId); if (!a) return null; const { color, node } = label(a, b);
        const st = { left: `${r.left + b.x * r.width / 100}%`, top: `${r.top + b.y * r.height / 100}%`, width: `${b.w * r.width / 100}%`, height: `${b.h * r.height / 100}%` };
        return (
          <div key={b.tag} className="absolute rounded-[4px] border-2 transition-all duration-300" style={{ ...st, borderColor: color, boxShadow: `0 0 0 1px rgba(255,255,255,.35), 0 0 16px ${color}99` }}>
            {['-left-0.5 -top-0.5 border-l-[3px] border-t-[3px]', '-right-0.5 -top-0.5 border-r-[3px] border-t-[3px]', '-left-0.5 -bottom-0.5 border-l-[3px] border-b-[3px]', '-right-0.5 -bottom-0.5 border-r-[3px] border-b-[3px]'].map(c => <i key={c} className={`absolute w-3 h-3 ${c}`} style={{ borderColor: color }} />)}
            <div className="absolute left-0 whitespace-nowrap" style={{ top: r.top + b.y * r.height / 100 < 9 ? 6 : -30 }}>{node}</div>
          </div>);
      })}
      {children}
    </div>
  );
}

// Thumbnail strip for choosing a camera. status(cam) -> color of the dot (e.g. emotion of the animal on it).
export function CamPicker({ cams, value, onChange, tx, status }) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:thin] -mb-1">
      {cams.map(c => (
        <button key={c.id} onClick={() => onChange(c.id)} className={`relative flex-none w-[112px] md:w-[124px] rounded-xl overflow-hidden text-left transition border-2 ${value === c.id ? 'border-ocean shadow-lift' : 'border-transparent hover:border-[#B9D6EE]'} ${status && ['#E67E22', '#E74C3C'].includes(status(c)) ? 'ring-2 ring-[#E74C3C] ring-offset-1' : ''}`}>
          <img src={camSrc(c)} alt="" className="w-full h-[58px] object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-navy/85 via-navy/20 to-transparent" />
          <div className="absolute left-2 bottom-1.5 right-2 text-white"><div className="font-mono text-[9px] tracking-[.12em] opacity-80">{c.live ? <span className="text-[#FF8A80] font-bold">● LIVE · PI</span> : `CAM ${c.id}`}</div><div className="text-[12px] font-semibold leading-tight truncate">{tx(c.name)}</div></div>
          {status && <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full ring-2 ring-white/80" style={{ background: status(c) }} />}
        </button>))}
    </div>
  );
}
