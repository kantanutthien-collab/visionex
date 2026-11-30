import React from 'react';
import { ArrowLeft, MapPin, Video, Repeat, Map as MapIcon } from 'lucide-react';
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
  const zones = ZOO_ZONES.map(z => ({ ...z, list: animals.filter(a => zoneOf(a) === z.id) })).filter(z => z.list.length);
  const zone = zones.find(z => z.id === post.zone);
  const animal = zone && zone.list.find(a => a.id === post.animal);
  const statusOf = a => boxStatus(a, alerts);
  const Steps = () => (
    <div className="flex items-center gap-2 text-[12px] md:text-[13px] font-semibold flex-wrap">
      {[t.postStep1, t.postStep2, t.postStep3].map((s, i) => { const on = i === (animal ? 2 : zone ? 1 : 0), done = i < (animal ? 2 : zone ? 1 : 0); return (
        <React.Fragment key={i}>{i > 0 && <span className="text-muted">›</span>}<span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full ${on ? 'bg-[#1F8A4C] text-white' : done ? 'bg-[#E8F8EF] text-[#1F8A4C]' : 'bg-white/70 text-muted'}`}><b className="font-mono">{i + 1}</b>{s}</span></React.Fragment>); })}
    </div>);

  // Step 1: zoo map
  if (!zone) return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3 flex-wrap"><div className="flex-1 min-w-[200px]"><div className="text-[20px] md:text-[22px] font-bold flex items-center gap-2"><MapIcon size={22} className="text-[#1F8A4C]" />{t.postMapTitle}</div><div className="text-[13px] text-muted">{t.postMapSub}</div></div><Steps /></div>
      <ZooMap zones={zones} statusOf={statusOf} L={L} entrance={t.postEntrance} onPick={z => set({ zone: z.id, animal: z.list.length === 1 ? z.list[0].id : null })} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        {zones.map(z => { const worst = z.list.map(statusOf).sort((x, y) => WORST[x] - WORST[y])[0], bs = BOX_STYLE[worst]; return (
          <button key={z.id} onClick={() => set({ zone: z.id, animal: z.list.length === 1 ? z.list[0].id : null })} className="flex items-center gap-2 px-3 py-2 rounded-xl border-2 text-left shadow-card hover:-translate-y-0.5 transition" style={{ background: z.bg, borderColor: z.border, color: z.ink }}>
            <span className="relative flex-none w-3 h-3 rounded-full bg-[#E53935] border-2 border-white shadow" />
            <span className="text-[20px]">{z.emoji}</span>
            <span className="flex-1 min-w-0"><span className="block font-extrabold text-[13px] md:text-[14px] truncate">{z.name[L]}</span><span className="block text-[11px] opacity-80 truncate">{z.list.map(a => a.emoji).join(' ')} · {z.list.length} {t.postAnimals}</span></span>
            <span className="w-2.5 h-2.5 rounded-full flex-none" style={{ background: bs.color }} />
          </button>); })}
      </div>
    </div>);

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
      <div className="rounded-[20px] overflow-hidden border-[5px] bg-white shadow-card animate-fadeIn" style={{ borderColor: bs.color }}>
        <div className="flex items-center gap-3 px-3 md:px-4 py-2.5 text-white" style={{ background: bs.color }}>
          <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-black/30 text-[11px] font-mono"><span className="w-1.5 h-1.5 rounded-full bg-[#FF5252] animate-pulse2" />CAM {cam ? cam.id : '—'}</span>
          <span className="text-[24px]">{animal.emoji}</span>
          <div className="flex-1 min-w-0"><div className="font-bold text-[18px] leading-tight truncate">{tx(animal.name)} <span className="font-normal text-[13px] opacity-90">· {tx(animal.species)} · {tx(animal.enclosure)}</span></div></div>
          <span className="text-[13px] font-bold px-2.5 py-1 rounded-full bg-white/25 whitespace-nowrap">{word}</span>
        </div>
        <div style={{ height: 'min(58vh, 56.25vw)' }}>{cam ? <CamFeed fill cam={cam} animals={[animal]} label={() => ({ color: bs.color, node: null })} /> : <Photo a={animal} className="w-full h-full" />}</div>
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
