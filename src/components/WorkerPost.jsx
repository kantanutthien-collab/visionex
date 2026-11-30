import React from 'react';
import { ArrowLeft, ArrowRight, MapPin, Video, Repeat, Map as MapIcon } from 'lucide-react';
import { photoOf, focusOf } from '../data/photos.js';
import CamFeed from './CamFeed.jsx';
import Photo from './Photo.jsx';
import { EmotionPill } from './ui.jsx';
import { BOX_STYLE, boxStatus, hColor } from '../lib/analysis.js';
import { ZOO_ZONES, zoneOf } from '../data/zones.js';
import ZooMap from './ZooMap.jsx';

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

  // Step 1: zoo map + side panel for the selected zone
  if (!zone) {
    const z = zones.find(x => x.id === pick) || [...zones].sort((x, y) => WORST[x.worst] - WORST[y.worst])[0];
    const choose = x => { setPick(x.id); if (window.innerWidth < 1024) setTimeout(() => panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50); };
    const ok = z.list.filter(a => statusOf(a) === 'ok').length;
    const camA = [...z.list].sort((x, y) => WORST[statusOf(x)] - WORST[statusOf(y)])[0], cam = cameras.find(c => c.id === camA.camera);
    const other = L === 'th' ? 'en' : 'th';
    return (
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-3 md:gap-5 flex-wrap">
          <div className="flex items-center gap-3 md:gap-4">
            <span className="w-11 h-11 md:w-14 md:h-14 rounded-2xl grid place-items-center bg-white shadow-card text-[#1565D8]"><MapIcon size={30} strokeWidth={2.2} /></span>
            <span className="text-[26px] md:text-[34px] font-extrabold text-ink leading-none">{t.postMapBig}</span>
          </div>
          <span className="hidden md:block w-px h-12 bg-[#C9D6E6]" />
          <div className="flex-1 min-w-[200px]"><div className="text-[15px] md:text-[20px] font-bold text-ink">{t.postPickToday}</div><div className="text-[12px] md:text-[14px] text-muted">{t.roleWorkerSub}</div></div>
          <Steps />
        </div>
        <div ref={rowRef} className="flex flex-col lg:flex-row gap-4 items-stretch lg:justify-center" style={rowH ? { height: rowH } : undefined}>
          <div className="w-full min-w-0 lg:flex-none lg:self-start" style={rowH ? { width: `min(${rowH * 1000 / 640}px, calc(100% - 336px))` } : undefined}>
            <ZooMap zones={zones} t={t} L={L} sel={z.id} onSelect={choose} onOpen={enter} />
          </div>
          <div ref={panelRef} className="w-full lg:flex-1 lg:min-w-[320px] lg:max-w-[440px] flex flex-col rounded-[24px] bg-white shadow-lift overflow-hidden lg:overflow-y-auto [scrollbar-width:thin] border border-[#E3EBF5] scroll-mt-4">
            <div className="relative h-[96px] lg:h-[15%] lg:min-h-[66px] lg:max-h-[120px] flex-none overflow-hidden" style={{ background: z.bg }}>
              <img src={photoOf(z.list[0])} alt="" className="absolute right-0 top-0 h-full w-[70%] object-cover" style={{ objectPosition: focusOf(z.list[0]) }} />
              <div className="absolute inset-0" style={{ background: `linear-gradient(90deg, ${z.ink} 0%, ${z.ink}EE 35%, ${z.ink}55 70%, transparent 100%)` }} />
              <div className="relative h-full flex items-center gap-3 px-4">
                <span className="w-14 h-14 rounded-full bg-white grid place-items-center text-[30px] shadow-lg flex-none">{z.emoji}</span>
                <div className="min-w-0 text-white drop-shadow"><div className="text-[24px] md:text-[26px] font-extrabold leading-tight truncate">{z.name[L]}</div><div className="text-[14px] opacity-90 truncate">{z.name[other]}</div></div>
              </div>
            </div>
            <div className="p-3.5 flex-1 flex flex-col gap-3 min-h-0">
              <div className="grid grid-cols-3 gap-2">
                {[['🐾', z.list.length, t.postTotal, '#1565D8', '#EEF4FD'], ['✅', ok, t.boxOk, '#1F8A4C', '#EAF7EF'], ['⚠️', z.bad, t.postAlerts, z.bad ? '#D63A2F' : '#6B7A90', z.bad ? '#FDECEA' : '#F1F4F8']].map(([e, n, l, c, bg]) => (
                  <div key={l} className="rounded-xl px-2 py-1.5 text-center" style={{ background: bg }}><div className="flex items-center justify-center gap-1.5 text-[22px] font-extrabold leading-none" style={{ color: c }}><span className="text-[17px]">{e}</span>{n}</div><div className="text-[12px] font-semibold mt-1" style={{ color: c }}>{l}</div></div>))}
              </div>
              <div>
                <div className="flex items-center mb-1.5"><span className="font-bold text-[14px] text-ink flex-1">{t.postInZone}</span><button onClick={() => set({ zone: z.id, animal: null })} className="text-[13px] font-bold text-[#1565D8]">{t.postSeeAll} →</button></div>
                <div className="flex gap-1.5">
                  {z.list.slice(0, z.list.length > 5 ? 4 : 5).map(a => <button key={a.id} onClick={() => set({ zone: z.id, animal: a.id })} title={tx(a.name)} className="w-[18%] max-w-[64px] aspect-square rounded-xl overflow-hidden border-[3px] hover:scale-105 transition" style={{ borderColor: BOX_STYLE[statusOf(a)].color }}><img src={photoOf(a)} alt={tx(a.name)} className="w-full h-full object-cover" style={{ objectPosition: focusOf(a) }} /></button>)}
                  {z.list.length > 5 && <button onClick={() => set({ zone: z.id, animal: null })} className="w-[18%] max-w-[64px] aspect-square rounded-xl bg-[#EEF2F7] grid place-items-center font-extrabold text-[18px] text-muted">+{z.list.length - 4}</button>}
                </div>
              </div>
              <div className={rowH && rowH < 440 ? 'hidden' : ''}>
                <div className="font-bold text-[14px] text-ink mb-1.5 flex items-center gap-1.5">{t.postLatestCam} <Video size={15} className="text-[#1565D8]" /></div>
                <button onClick={() => set({ zone: z.id, animal: camA.id })} className="w-full flex items-center gap-3 text-left">
                  <div className="relative w-[42%] max-w-[170px] aspect-video rounded-xl overflow-hidden flex-none">
                    {cam ? <CamFeed fill cam={cam} animals={[camA]} label={() => ({ color: BOX_STYLE[statusOf(camA)].color, node: null })} /> : <Photo a={camA} className="w-full h-full" />}
                    <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-[#E53935] text-white text-[10px] font-extrabold tracking-wide">LIVE</span>
                    <span className="absolute bottom-1.5 right-1.5 w-7 h-7 rounded-full bg-black/55 grid place-items-center text-white text-[11px]">▶</span>
                  </div>
                  <div className="min-w-0 text-[13px]"><div className="font-extrabold text-ink flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full" style={{ background: BOX_STYLE[statusOf(camA)].color }} />CAM {cam ? cam.id : '—'}</div><div className="text-muted truncate">{camA.emoji} {tx(camA.name)}</div><div className="text-muted mt-1">{t.postUpdated}</div><div className="text-muted">{camA.minutesAgo ?? 0} {t.postMinAgo}</div></div>
                </button>
              </div>
              <button onClick={() => enter(z)} className="mt-auto w-full py-3 rounded-2xl bg-[#1565D8] hover:bg-[#0F55BA] text-white text-[17px] font-extrabold shadow-lg flex items-center justify-center gap-2 transition active:scale-[.98]">{t.postChoose} <ArrowRight size={20} strokeWidth={3} /></button>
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
