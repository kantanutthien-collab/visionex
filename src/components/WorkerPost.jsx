import React from 'react';
import { ArrowLeft, ArrowRight, MapPin, Video, Repeat, Map as MapIcon, PawPrint, CheckCircle2, AlertTriangle, ChevronRight } from 'lucide-react';
import { photoOf, focusOf } from '../data/photos.js';
import CamFeed from './CamFeed.jsx';
import Photo from './Photo.jsx';
import { EmotionPill } from './ui.jsx';
import { BOX_STYLE, boxStatus, hColor } from '../lib/analysis.js';
import { ZOO_ZONES, zoneOf } from '../data/zones.js';
import ZooMap, { ZONE_LOOK } from './ZooMap.jsx';

const POST_KEY = 'visionex-worker-post';
export function loadPost() { try { return JSON.parse(localStorage.getItem(POST_KEY)) || {}; } catch { return {}; } }
function savePost(p) { try { localStorage.setItem(POST_KEY, JSON.stringify(p)); } catch { /* private window */ } }
const WORST = { danger: 0, watch: 1, ok: 2 };

// Worker Home: 1) pick your zone on the zoo map  2) pick the animal you look after  3) see only that animal's camera
export default function WorkerPost({ t, L, tx, animals, cameras, alerts, openProfile, go, selectCamera, post, setPost }) {
  const set = p => { setPost(p); savePost(p); };
  const statusOf = a => boxStatus(a, alerts);
  const zones = ZOO_ZONES.map(z => ({ ...z, list: animals.filter(a => zoneOf(a) === z.id) })).filter(z => z.list.length).map(z => {
    const sts = z.list.map(statusOf); return { ...z, statusOf, worst: [...sts].sort((x, y) => WORST[x] - WORST[y])[0], bad: sts.filter(x => x !== 'ok').length };
  });
  const zone = zones.find(z => z.id === post.zone);
  const animal = zone && zone.list.find(a => a.id === post.animal);
  const [pick, setPick] = React.useState(null);
  const panelRef = React.useRef(null);
  const camRef = React.useRef(null); const [camH, setCamH] = React.useState(null);
  React.useLayoutEffect(() => { // step 3: the camera card fills exactly what is left of the screen
    const fit = () => { const el = camRef.current; if (!el) return; const top = el.getBoundingClientRect().top + window.scrollY; const nav = document.querySelector('nav.fixed'); setCamH(Math.max(320, window.innerHeight - top - (nav ? nav.offsetHeight : 0) - 16)); };
    fit(); const t1 = setTimeout(fit, 300); window.addEventListener('resize', fit); return () => { clearTimeout(t1); window.removeEventListener('resize', fit); };
  }, [post.zone, post.animal]);
  const rowRef = React.useRef(null); const [rowH, setRowH] = React.useState(null);
  React.useLayoutEffect(() => {
    const fit = () => { const el = rowRef.current; if (!el || window.innerWidth < 1024) { setRowH(null); return; } const top = el.getBoundingClientRect().top + window.scrollY; setRowH(Math.max(400, window.innerHeight - top - 16)); };
    fit(); window.addEventListener('resize', fit); return () => window.removeEventListener('resize', fit);
  }, [post.zone]);
  const enter = z => set({ zone: z.id, animal: z.list.length === 1 ? z.list[0].id : null });
  const Steps = () => (
    <div className="flex items-center gap-1.5 md:gap-2.5 text-[12px] md:text-[16px] font-bold flex-wrap">
      {[t.postStep1, t.postStep2, t.postStep3].map((s, i) => { const at = animal ? 2 : zone ? 1 : 0, on = i === at, done = i < at; return (
        <React.Fragment key={i}>{i > 0 && <span className="text-[#9AB3D6] text-[18px]">›</span>}<span className={`flex items-center gap-1.5 md:gap-2 pl-1.5 pr-3 md:pr-4 py-1.5 rounded-full shadow-card ${on ? 'bg-[#1565D8] text-white' : 'bg-white text-ink'}`}><b className={`w-5 h-5 md:w-7 md:h-7 rounded-full grid place-items-center text-[11px] md:text-[14px] ${on ? 'bg-white text-[#1565D8]' : done ? 'bg-[#27AE60] text-white' : 'bg-[#3D8BF2] text-white'}`}>{done ? '✓' : i + 1}</b>{s}</span></React.Fragment>); })}
    </div>);

  // Step 1: summary cards, zoo map and a side panel listing the selected zone's animals
  if (!zone) {
    const z = zones.find(x => x.id === pick) || [...zones].sort((x, y) => WORST[x.worst] - WORST[y.worst])[0];
    const choose = x => { setPick(x.id); if (window.innerWidth < 1024) setTimeout(() => panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50); };
    const other = L === 'th' ? 'en' : 'th';
    const all = zones.flatMap(x => x.list), okAll = all.filter(a => statusOf(a) === 'ok').length, badAll = all.length - okAll;
    const pct = n => all.length ? Math.round(n / all.length * 100) : 0;
    const zOk = z.list.filter(a => statusOf(a) === 'ok').length;
    const look = ZONE_LOOK[z.id] || ZONE_LOOK.other, ZIcon = look.Icon;
    const STATUS = { ok: t.boxOk, watch: t.boxWatch, danger: t.boxDanger };
    const Pill = ({ s }) => <span className="flex-none inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[12px] font-bold" style={{ background: BOX_STYLE[s].bg, color: BOX_STYLE[s].color }}><span className="w-1.5 h-1.5 rounded-full" style={{ background: BOX_STYLE[s].color }} />{STATUS[s]}</span>;
    const cards = [
      { Icon: PawPrint, value: all.length, label: t.postTotal, color: '#168DE2', soft: '#E4F2FD' },
      { Icon: MapIcon, value: zones.length, label: t.postZones, color: '#0F2942', soft: '#EAF0F7', extra: <span className="flex gap-1">{zones.map(x => { const lk = ZONE_LOOK[x.id] || ZONE_LOOK.other; return <span key={x.id} title={x.name[L]} className="w-5 h-5 rounded-md grid place-items-center" style={{ background: lk.soft, color: lk.color }}><lk.Icon size={12} strokeWidth={2.5} /></span>; })}</span> },
      { Icon: CheckCircle2, value: okAll, label: t.postNormal, color: '#27AE60', soft: '#E8F8EF', bar: pct(okAll) },
      { Icon: AlertTriangle, value: badAll, label: t.postAttention, color: badAll ? '#E74C3C' : '#64748B', soft: badAll ? '#FDEAEA' : '#EEF2F7', bar: pct(badAll) },
    ];
    return (
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-3 md:gap-4 flex-wrap">
          <span className="w-10 h-10 md:w-11 md:h-11 rounded-xl grid place-items-center bg-white border border-[#DCE7F2] text-[#168DE2] shadow-[0_2px_8px_rgba(15,41,66,.06)] flex-none"><MapIcon size={22} strokeWidth={2.2} /></span>
          <div className="flex-1 min-w-[200px]"><div className="text-[20px] md:text-[24px] font-extrabold text-[#0F2942] leading-tight">{t.postMapBig}</div><div className="text-[12px] md:text-[14px] text-[#64748B] font-semibold">{t.postPickToday}</div></div>
          <Steps />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 md:gap-3">
          {cards.map(c => (
            <div key={c.label} className="rounded-2xl bg-white border border-[#E3EBF5] shadow-[0_2px_10px_rgba(15,41,66,.05)] px-3.5 md:px-4 py-2.5 md:py-3 flex items-center gap-3 min-w-0">
              <span className="w-10 h-10 md:w-11 md:h-11 rounded-xl grid place-items-center flex-none" style={{ background: c.soft, color: c.color }}><c.Icon size={21} strokeWidth={2.3} /></span>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2"><span className="text-[22px] md:text-[26px] font-extrabold leading-none" style={{ color: c.color === '#0F2942' ? c.color : c.color }}>{c.value}</span>{c.bar != null && <span className="text-[12px] font-bold text-[#94A3B8]">{c.bar}%</span>}</div>
                <div className="text-[12px] md:text-[13px] font-semibold text-[#64748B] truncate">{c.label}</div>
              </div>
              {c.extra && <div className="hidden xl:block">{c.extra}</div>}
              {c.bar != null && <div className="hidden xl:block w-16 h-1.5 rounded-full bg-[#EEF2F7] overflow-hidden"><div className="h-full rounded-full" style={{ width: `${c.bar}%`, background: c.color }} /></div>}
            </div>))}
        </div>
        <div ref={rowRef} className="flex flex-col lg:flex-row gap-3 md:gap-4 items-stretch" style={rowH ? { height: rowH } : undefined}>
          <div className="w-full min-w-0 lg:flex-1">
            <ZooMap fill={!!rowH} h={rowH} zones={zones} t={t} L={L} tx={tx} sel={z.id} onSelect={choose} onOpen={enter} onAnimal={(x, a) => set({ zone: x.id, animal: a.id })} />
          </div>
          <div ref={panelRef} className="w-full lg:flex-none lg:w-[clamp(320px,27%,460px)] flex flex-col rounded-[22px] bg-white border border-[#E3EBF5] shadow-[0_8px_24px_rgba(15,41,66,.08)] overflow-hidden scroll-mt-4">
            <div className="px-4 pt-4 pb-3 flex items-center gap-3 border-b border-[#EEF2F7]">
              <span className="w-11 h-11 rounded-xl grid place-items-center flex-none" style={{ background: look.soft, color: look.color }}><ZIcon size={22} strokeWidth={2.3} /></span>
              <div className="min-w-0 flex-1"><div className="text-[18px] md:text-[20px] font-extrabold text-[#0F2942] leading-tight truncate">{z.name[L]}</div><div className="text-[12px] text-[#64748B] font-semibold truncate">{z.name[other]}</div></div>
              <Pill s={z.worst} />
            </div>
            <div className="px-4 py-2.5 flex items-center flex-wrap gap-x-2 gap-y-1 text-[12px] font-bold text-[#64748B] border-b border-[#EEF2F7] [&>span]:whitespace-nowrap">
              <span className="flex items-center gap-1.5"><PawPrint size={14} className="text-[#168DE2]" />{z.list.length} {t.postAnimals}</span><span className="text-[#CBD5E1]">•</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-[#27AE60]" />{zOk} {t.boxOk}</span><span className="text-[#CBD5E1]">•</span>
              <span className="flex items-center gap-1.5"><AlertTriangle size={14} style={{ color: z.bad ? '#E74C3C' : '#94A3B8' }} />{z.bad} {t.postAttention}</span>
            </div>
            <div className="px-4 pt-3 pb-1.5 text-[12px] font-extrabold tracking-wide uppercase text-[#94A3B8]">{t.postInZone}</div>
            <div className="flex-1 min-h-0 overflow-y-auto [scrollbar-width:thin] px-2 pb-2">
              {[...z.list].sort((x, y) => WORST[statusOf(x)] - WORST[statusOf(y)]).map(a => { const s = statusOf(a); return (
                <button key={a.id} onClick={() => set({ zone: z.id, animal: a.id })} className="group w-full flex items-center gap-3 px-2 py-2 rounded-xl text-left hover:bg-[#F3F8FD] transition">
                  <span className="relative flex-none"><img src={photoOf(a)} alt={tx(a.name)} className="w-12 h-12 rounded-xl object-cover" style={{ objectPosition: focusOf(a) }} /><span className="absolute -right-1 -bottom-1 w-3.5 h-3.5 rounded-full border-2 border-white" style={{ background: BOX_STYLE[s].color }} /></span>
                  <span className="min-w-0 flex-1"><span className="block text-[15px] font-extrabold text-[#0F2942] truncate">{tx(a.name)}</span><span className="block text-[12px] text-[#64748B] font-semibold truncate">{tx(a.species)}</span></span>
                  <Pill s={s} />
                  <ChevronRight size={18} className="flex-none text-[#94A3B8] group-hover:text-[#168DE2] group-hover:translate-x-0.5 transition" />
                </button>); })}
            </div>
            <div className="p-3 border-t border-[#EEF2F7]">
              <button onClick={() => enter(z)} className="w-full py-2.5 md:py-3 rounded-xl bg-[#168DE2] hover:bg-[#1279C4] text-white text-[15px] md:text-[16px] font-extrabold shadow-[0_6px_16px_rgba(22,141,226,.3)] flex items-center justify-center gap-2 transition active:scale-[.98]">{t.postChoose} <ArrowRight size={18} strokeWidth={2.8} /></button>
            </div>
          </div>
        </div>
      </div>);
  }
  // Step 2: pick the animal in that zone
  if (!animal) return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3 flex-wrap">
        <button onClick={() => set({})} className="flex-none flex items-center gap-2 pl-2 pr-4 py-2 rounded-xl bg-[#E53935] text-white font-extrabold text-[14px] md:text-[16px] shadow-lg ring-4 ring-[#E53935]/25 hover:bg-[#C62828] hover:scale-105 active:scale-95 transition"><span className="w-7 h-7 rounded-lg grid place-items-center bg-white/25"><ArrowLeft size={18} strokeWidth={3} /></span>{t.postBackMap}</button>
        <div className="flex-1 min-w-[200px]"><div className="text-[20px] md:text-[22px] font-bold">{zone.emoji} {zone.name[L]}</div><div className="text-[13px] text-muted">{t.postPickSub}</div></div><Steps />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {zone.list.map(a => { const cam = cameras.find(c => c.id === a.camera), st = statusOf(a), bs = BOX_STYLE[st]; return (
          <button key={a.id} onClick={() => set({ zone: zone.id, animal: a.id })} className="rounded-2xl overflow-hidden border-[4px] bg-white shadow-card text-left transition hover:-translate-y-1 hover:shadow-lift" style={{ borderColor: bs.color }}>
            <div className="aspect-[4/3]">{cam ? <CamFeed fill cam={cam} animals={[a]} label={() => ({ color: bs.color, node: null })} /> : <Photo a={a} className="w-full h-full" />}</div>
            <div className="flex items-center gap-2 px-3 py-2 text-white" style={{ background: bs.color }}><span className="text-[18px]">{a.emoji}</span><div className="flex-1 min-w-0"><div className="font-bold text-[15px] truncate">{tx(a.name)}</div><div className="text-[11px] opacity-90 truncate">{tx(a.species)} · CAM {cam ? cam.id : '—'}</div></div><span className="text-[12px] font-bold px-2 py-0.5 rounded-full bg-white/25">{t.postPick}</span></div>
          </button>); })}
      </div>
    </div>);

  // Step 3: just my animal's camera
  const cam = cameras.find(c => c.id === animal.camera), st = statusOf(animal), bs = BOX_STYLE[st], word = t[st === 'ok' ? 'boxOk' : st === 'watch' ? 'boxWatch' : 'boxDanger'];
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2 flex-wrap">
        <button onClick={() => set(zone.list.length > 1 ? { zone: zone.id, animal: null } : {})} className="flex-none flex items-center gap-2 pl-2 pr-4 py-2 rounded-xl bg-[#E53935] text-white font-extrabold text-[14px] md:text-[16px] shadow-lg ring-4 ring-[#E53935]/25 hover:bg-[#C62828] hover:scale-105 active:scale-95 transition"><span className="w-7 h-7 rounded-lg grid place-items-center bg-white/25"><ArrowLeft size={18} strokeWidth={3} /></span>{zone.list.length > 1 ? t.postBack : t.postBackMap}</button>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#E8F8EF] text-[#1F8A4C] text-[13px] font-bold"><MapPin size={15} />{t.postMine}: {zone.emoji} {zone.name[L]} › {animal.emoji} {tx(animal.name)}</div>
        <div className="flex-1" />
        {zone.list.length > 1 && <button onClick={() => set({ zone: zone.id, animal: null })} className="flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] bg-white text-ink text-[13px] font-semibold shadow-card"><Repeat size={14} />{t.postChangeAnimal}</button>}
        <button onClick={() => set({})} className="flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] bg-white text-ink text-[13px] font-semibold shadow-card"><MapIcon size={14} />{t.postChangeZone}</button>
      </div>
      <div ref={camRef} className="rounded-[20px] overflow-hidden border-[5px] bg-white shadow-card animate-fadeIn flex flex-col" style={{ borderColor: bs.color, height: camH || undefined }}>
        <div className="flex items-center gap-3 px-3 md:px-4 py-2.5 text-white" style={{ background: bs.color }}>
          <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-black/30 text-[11px] font-mono"><span className="w-1.5 h-1.5 rounded-full bg-[#FF5252] animate-pulse2" />CAM {cam ? cam.id : '—'}</span>
          <span className="text-[24px]">{animal.emoji}</span>
          <div className="flex-1 min-w-0"><div className="font-bold text-[18px] leading-tight truncate">{tx(animal.name)} <span className="font-normal text-[13px] opacity-90">· {tx(animal.species)} · {tx(animal.enclosure)}</span></div></div>
          <span className="text-[13px] font-bold px-2.5 py-1 rounded-full bg-white/25 whitespace-nowrap">{word}</span>
        </div>
        <div className="flex-1 min-h-0" style={camH ? undefined : { height: 'min(58vh, 56.25vw)' }}>{cam ? <CamFeed fill cam={cam} animals={[animal]} label={() => ({ color: bs.color, node: null })} /> : <Photo a={animal} className="w-full h-full" />}</div>
        <div className="px-4 py-3 flex items-center gap-3 flex-wrap">
          <EmotionPill emotion={animal.emotion} L={L} size="text-sm px-3 py-1.5" />
          <span className="text-[13px] text-muted">{t.healthScore} <b className="font-mono text-[15px]" style={{ color: hColor(animal.health) }}>{animal.health}</b></span>
          <div className="flex-1" />
          <button onClick={() => openProfile(animal.id)} className="px-3.5 py-2 rounded-[10px] bg-[#E8F1FC] text-ocean text-sm font-semibold">{t.viewProfile}</button>
          <button onClick={() => { if (cam) selectCamera(cam.id); go('live'); }} className="flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] bg-ocean text-white text-sm font-semibold"><Video size={15} />{t.navLive}</button>
        </div>
      </div>
    </div>);
}
