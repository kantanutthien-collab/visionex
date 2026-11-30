import React from 'react';
import { X, Camera, ArrowLeft, HardHat, Shield, Settings, Download, AlertTriangle, Video, Activity, Bell, FileText, ClipboardCheck, TrendingUp, Thermometer, Sparkles, ArrowRight, Siren, Clock, CheckCircle2 } from 'lucide-react';
import { EMOTIONS, HABITATS, SENSOR_LABELS } from '../data/mock.js';
import Photo from '../components/Photo.jsx';
import { photoOf } from '../data/photos.js';
import { hColor, CODES, sensorStatus, earlyWarnings, boxStatus, BOX_STYLE } from '../lib/analysis.js';
import CamFeed from '../components/CamFeed.jsx';
import { recordRows, recordCSV, downloadCSV } from '../lib/record.js';
import { loadAiKey } from '../lib/ai.js';
import { Card, HealthBar, EmptyState, EmotionPill } from '../components/ui.jsx';
import ScanCard from '../components/ScanCard.jsx';
import WorkerPost, { loadPost } from '../components/WorkerPost.jsx';

export default function Overview({ t, L, tx, animals, cameras, alerts, openProfile, go, selectCamera, mode, tasksPending, tasks, piUrl, setPiUrl, live, startScan, addExample, record = {} }) {
  const ORDER = { danger: 0, watch: 1, ok: 2 };
  const wall = animals.map(a => ({ a, cam: cameras.find(c => c.id === a.camera), st: boxStatus(a, alerts) })).sort((x, y) => (x.cam?.id ?? 99) - (y.cam?.id ?? 99) || ORDER[x.st] - ORDER[y.st]); // CAM 1 → 9 in order
  const HABITATS_ACTIVE = HABITATS.filter(h => h.animals.some(id => animals.some(a => a.id === id)));
  const [showAll, setShowAll] = React.useState(false);
  const [post, setPost] = React.useState(loadPost); // worker's chosen zone + animal
  const [open, setOpen] = React.useState(null); // id of the camera box that is enlarged (click in / click out)
  React.useEffect(() => { const k = e => e.key === 'Escape' && setOpen(null); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, []);
  const big = open ? wall.find(w => w.a.id === open) : null;
  // Exact fit: the 3x3 wall takes exactly the screen height left below the menus (and above the phone tab bar)
  const bigRef = React.useRef(null); const [bigH, setBigH] = React.useState(null);
  React.useLayoutEffect(() => { // enlarged camera: the picture takes what is left of the screen (minus the button row under it)
    if (!open) return; const fit = () => { const el = bigRef.current; if (!el) return; const top = el.getBoundingClientRect().top + window.scrollY; const nav = document.querySelector('nav.fixed'); setBigH(Math.max(240, window.innerHeight - top - (nav ? nav.offsetHeight : 0) - 84)); };
    fit(); const t1 = setTimeout(fit, 300); window.addEventListener('resize', fit); return () => { clearTimeout(t1); window.removeEventListener('resize', fit); };
  }, [open]);
  const wallRef = React.useRef(null); const [wallH, setWallH] = React.useState(null); const [wallCols, setWallCols] = React.useState(4);
  React.useLayoutEffect(() => {
    const fit = () => { const el = wallRef.current; if (!el) return; const top = el.getBoundingClientRect().top + window.scrollY; const nav = document.querySelector('nav.fixed'); const bottom = (nav ? nav.offsetHeight : 0) + (window.innerWidth < 768 ? 12 : 20); const cols = window.innerWidth >= 768 ? 4 : 3, rows = 12 / cols, gap = cols === 4 ? 12 : 8, cellW = (el.clientWidth - (cols - 1) * gap) / cols; /* never flatter than 2.5:1, even on very short windows (the page scrolls a little instead) */ const minH = rows * (cellW / 2.5 + 40) + (rows - 1) * gap; setWallH(Math.max(Math.min(minH, 3 * 130), 3 * 110, window.innerHeight - top - bottom)); setWallCols(cols); };
    // 12 boxes: 4 x 3 on computers, 3 x 4 on phones; a box's picture is at most 2.2x as wide as it is tall
    fit(); window.addEventListener('resize', fit); return () => window.removeEventListener('resize', fit);
  }, [big, animals.length, mode]);
  const attention = animals.filter(a => a.emotion === 'stressed' || a.emotion === 'agitated');
  const count = e => animals.filter(a => a.emotion === e).length;
  const openAlerts = alerts.filter(a => !a.handled).length;
  const sensorsOut = HABITATS_ACTIVE.flatMap(h => h.sensors).filter(s => sensorStatus(s) === 'out').length;
  const warnings = earlyWarnings(animals, L).length;
  // "Needs you now": everything a keeper must act on, most urgent first
  const byId = id => animals.find(a => a.id === id);
  const items = [];
  alerts.filter(al => !al.handled && al.severity !== 'info').forEach(al => { const a = byId(al.animalId); if (a) items.push({ aid: [a.id], sev: al.severity === 'urgent' ? 0 : 1, emoji: a.emoji, title: `${tx(a.name)} · ${t[al.severity]}`, sub: `${tx(al.reason)} · ${al.time}`, label: t.viewProfile, run: () => openProfile(a.id) }); });
  animals.filter(a => (a.emotion === 'stressed' || a.emotion === 'agitated') && !alerts.some(al => !al.handled && al.animalId === a.id)).forEach(a => items.push({ aid: [a.id], sev: 1, emoji: a.emoji, title: `${tx(a.name)} · ${t.prAnimal}`, sub: `${EMOTIONS[a.emotion][L]} · ${tx(a.enclosure)}`, label: t.viewProfile, run: () => openProfile(a.id) }));
  HABITATS_ACTIVE.forEach(h => h.sensors.filter(x => sensorStatus(x) === 'out').forEach(x => items.push({ aid: h.animals, sev: 1, emoji: '🌡️', title: `${tx(h.name)} · ${t.prSensor}`, sub: `${SENSOR_LABELS[x.key][L]} ${x.value}${x.unit} (${t.habRange} ${x.range[0]}–${x.range[1]})`, label: t.prCheck, run: () => go('habitat') })));
  (tasks?.routine || []).filter(x => x.overdue && !x.done).forEach(x => { const a = x.animalId ? byId(x.animalId) : null; items.push({ aid: x.animalId ? [x.animalId] : null, sev: 2, emoji: a ? a.emoji : '📋', title: `${tx(x.title)} · ${t.prOverdue}`, sub: `${x.time}${a ? ' · ' + tx(a.name) : ''}`, label: t.prDoTask, run: () => go('tasks') }); });
  if (mode === 'worker' && post.animal) { const keep = items.filter(it => !it.aid || it.aid.includes(post.animal)); items.length = 0; items.push(...keep); } // workers only see what is about their own animal
  items.sort((x, y) => x.sev - y.sev);
  const SEV = [{ bg: '#FDEAEA', border: '#F2B8B5', color: '#C0392B', Icon: Siren }, { bg: '#FDF1E6', border: '#F5C9A0', color: '#B35C0F', Icon: AlertTriangle }, { bg: '#EEF2F7', border: '#DDE4EE', color: '#4A5A70', Icon: Clock }];
  const shown = showAll ? items : items.slice(0, 4);
  const tiles = [{ label: t.total, value: animals.length, color: '#0F2A4A', bg: '#EEF2F7', emoji: '🐾' }, ...['calm', 'playful', 'stressed', 'agitated'].map(e => ({ label: EMOTIONS[e][L], value: count(e), color: EMOTIONS[e].color, bg: EMOTIONS[e].bg, emoji: EMOTIONS[e].emoji }))];
  // "Find it fast" shortcuts: one per main function, with a live number so keepers see where attention is needed
  const shortcuts = [
    { k: 'live', Icon: Video, title: t.navLive, sub: t.subLive, n: null, color: '#2E86DE' },
    { k: 'alerts', Icon: Bell, title: t.navAlerts, sub: t.subAlerts, n: openAlerts, color: openAlerts ? '#E74C3C' : '#27AE60' },
    { k: 'health', Icon: Activity, title: t.navInsights, sub: t.subInsights, n: warnings, color: warnings ? '#E67E22' : '#27AE60' },
    { k: 'tasks', Icon: ClipboardCheck, title: t.navTasks, sub: t.subTasks, n: tasksPending, color: tasksPending ? '#E67E22' : '#27AE60' },
    { k: 'habitat', Icon: Thermometer, title: t.navHabitat, sub: t.subHabitat, n: sensorsOut, color: sensorsOut ? '#E74C3C' : '#27AE60' },
    { k: 'reports', Icon: FileText, title: t.navReports, sub: t.subReports, n: null, color: '#0F2A4A' },
    { k: 'history', Icon: TrendingUp, title: t.navHistory, sub: t.subHistory, n: null, color: '#0F2A4A' },
    { k: 'enrich', Icon: Sparkles, title: t.navEnrich, sub: t.subEnrich, n: null, color: '#27AE60' },
  ];
  // Role panel: workers see their shift, admins see the system and edit shortcuts
  const RolePanel = () => mode === 'admin' ? (
    <Card className="!rounded-[18px] p-4 md:p-5 border-l-[6px] flex flex-col gap-3" style={{ borderColor: '#4C3FB8' }}>
      <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl grid place-items-center text-white bg-gradient-to-br from-navy to-[#4C3FB8] flex-none"><Shield size={20} /></div><div><div className="text-[17px] font-bold leading-tight">{t.adminTitle}</div><div className="text-[12px] text-muted">{t.adminSub}</div></div></div>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-[13px]">
        {[[t.adminAnimals, animals.length, '#0F2A4A'], [t.adminCams, cameras.length, '#0F2A4A'], ['Raspberry Pi', live?.status === 'online' ? t.setYes : t.setNo, live?.status === 'online' ? '#27AE60' : '#6B7A90'], [t.adminAi, loadAiKey() ? t.setYes : t.setNo, loadAiKey() ? '#27AE60' : '#6B7A90'], [t.adminRecDays, Math.max(0, ...animals.map(a => recordRows(record, a.id, 3650).length)), '#0F2A4A']].map(([l, v, c]) => <div key={l} className="px-3 py-2 rounded-xl bg-ground"><div className="text-[11px] text-muted">{l}</div><div className="font-bold font-mono text-[15px]" style={{ color: c }}>{v}</div></div>)}
      </div>
      <div className="flex gap-2 flex-wrap">
        <button onClick={() => go('manage')} className="flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] bg-navy text-white text-sm font-semibold"><Settings size={15} />{t.adminEdit}</button>
        <button onClick={() => go('manage')} className="flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] bg-[#EFEEFF] text-[#4C3FB8] text-sm font-semibold">{t.adminSetup}</button>
        {animals.length > 0 && <button onClick={() => downloadCSV('visionex-records.csv', animals.map(a => `# ${a.id}\n` + recordCSV(record, a)).join('\n\n'))} className="flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] bg-[#EEF2F7] text-ink text-sm font-semibold"><Download size={15} />{t.adminDownloadAll}</button>}
      </div>
    </Card>) : (
    <Card className="!rounded-[18px] p-4 md:p-5 border-l-[6px] flex flex-col gap-3" style={{ borderColor: '#1F8A4C' }}>
      <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl grid place-items-center text-white bg-gradient-to-br from-[#1F8A4C] to-[#0EA5A4] flex-none"><HardHat size={20} /></div><div><div className="text-[17px] font-bold leading-tight">{t.shiftTitle}</div><div className="text-[12px] text-muted">{t.shiftSub}</div></div></div>
      <div className="grid grid-cols-3 gap-2 text-[13px]">
        <div className="px-3 py-2 rounded-xl bg-ground"><div className="text-[11px] text-muted">{t.shiftTasks}</div><div className="font-bold font-mono text-[18px] text-[#1F8A4C]">{tasks?.done ?? 0}<span className="text-muted text-[13px]">/{tasks?.all?.length ?? 0}</span></div><HealthBar value={tasks?.all?.length ? tasks.done / tasks.all.length * 100 : 0} color="#27AE60" h="h-1.5" /></div>
        <div className="px-3 py-2 rounded-xl bg-ground"><div className="text-[11px] text-muted">{t.shiftAlerts}</div><div className="font-bold font-mono text-[18px]" style={{ color: openAlerts ? '#E74C3C' : '#1F8A4C' }}>{openAlerts}</div></div>
        <div className="px-3 py-2 rounded-xl bg-ground"><div className="text-[11px] text-muted">{t.shiftAttention}</div><div className="font-bold font-mono text-[18px]" style={{ color: attention.length ? '#E67E22' : '#1F8A4C' }}>{attention.length}</div></div>
      </div>
      <div className="flex gap-2 flex-wrap">
        <button onClick={() => go('tasks')} className="flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] bg-[#1F8A4C] text-white text-sm font-semibold"><ClipboardCheck size={15} />{t.shiftOpenTasks}</button>
        <button onClick={() => go('alerts')} className="flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] bg-[#FDEAEA] text-[#C0392B] text-sm font-semibold"><Bell size={15} />{t.shiftOpenAlerts}</button>
      </div>
    </Card>);
  return (
    <>
      {mode === 'worker' && animals.length > 0 && <WorkerPost t={t} L={L} tx={tx} animals={animals} cameras={cameras} alerts={alerts} openProfile={openProfile} go={go} selectCamera={selectCamera} post={post} setPost={setPost} />}
      {mode !== 'worker' && animals.length > 0 && <div className="flex items-center gap-3 md:gap-4 flex-wrap -mb-2 md:-mb-3 -mt-1">
        <div className="flex items-center gap-2.5 md:gap-3"><Camera size={26} strokeWidth={2.2} className="text-[#0F2942] hidden sm:block" /><span className="text-[20px] md:text-[24px] font-extrabold text-[#0F2942] leading-none">{t.wallTitle}</span><span className="px-2.5 py-0.5 rounded-lg bg-[#EAF6FE] text-[#168DE2] font-extrabold text-[15px] md:text-[17px]">{animals.length}</span></div>
        <span className="hidden lg:block w-px h-8 bg-[#C9DDF0]" />
        <span className="hidden lg:block flex-1 min-w-0 text-[13px] text-muted truncate" title={t.wallSub}>{t.wallSub}</span>
        <div className="flex gap-2 ml-auto">{['ok', 'watch', 'danger'].map(k => <span key={k} className="flex items-center gap-2 px-2.5 md:px-3 py-1 md:py-1.5 rounded-xl bg-white shadow-[0_2px_8px_rgba(15,41,66,.08)] text-[12px] md:text-[14px] font-bold text-[#0F2942]"><span className="w-4 h-4 md:w-5 md:h-5 rounded-[5px] border-[3px]" style={{ borderColor: BOX_STYLE[k].color }} />{t[k === 'ok' ? 'boxOk' : k === 'watch' ? 'boxWatch' : 'boxDanger']}</span>)}</div>
      </div>}
      {animals.length === 0 && <EmptyState title={t.emptyTitle} sub={mode === 'admin' ? t.emptySub : t.emptyAskAdmin} action={mode === 'admin' ? t.emptyAdd : undefined} onAction={() => go('manage')} action2={mode === 'admin' ? t.addExample : undefined} onAction2={addExample} />}
      {mode !== 'worker' && big && (() => { const { a, cam, st } = big, bs = BOX_STYLE[st], word = t[st === 'ok' ? 'boxOk' : st === 'watch' ? 'boxWatch' : 'boxDanger']; return (
        <Card className="!rounded-[20px] overflow-hidden border-[5px] animate-fadeIn" style={{ borderColor: bs.color }}>
          <div className="flex items-center gap-3 px-3 md:px-4 py-2.5 text-white" style={{ background: bs.color }}>
            <button onClick={() => setOpen(null)} className="group flex-none flex items-center gap-2 pl-2.5 pr-4 py-2 rounded-xl bg-white font-extrabold text-[14px] md:text-[16px] shadow-lg ring-4 ring-white/40 hover:scale-105 active:scale-95 transition" style={{ color: bs.color }}><span className="w-7 h-7 rounded-lg grid place-items-center text-white" style={{ background: bs.color }}><ArrowLeft size={18} strokeWidth={3} className="group-hover:-translate-x-0.5 transition" /></span><span className="hidden sm:inline">{t.wallClose}</span><span className="sm:hidden">{t.wallBack}</span></button>
            <span className="text-[22px]">{a.emoji}</span>
            <div className="flex-1 min-w-0"><div className="font-bold text-[17px] leading-tight truncate">{tx(a.name)} <span className="font-normal text-[13px] opacity-90">· {tx(a.species)} · {tx(a.enclosure)}</span></div></div>
            <span className="text-[13px] font-bold px-2.5 py-1 rounded-full bg-white/25 whitespace-nowrap">{word}</span>
            <button onClick={() => setOpen(null)} title={t.wallClose} className="w-9 h-9 rounded-full bg-white/25 hover:bg-white/40 grid place-items-center"><X size={18} /></button>
          </div>
          <div ref={bigRef} onClick={() => setOpen(null)} className="cursor-zoom-out" style={{ height: bigH || 'min(62vh, 56.25vw)' }}>
            {cam ? <CamFeed fill cam={cam} animals={[a]} label={() => ({ color: bs.color, node: null })} /> : <div className="h-full relative"><Photo a={a} className="w-full h-full" /></div>}
          </div>
          <div className="px-4 py-3 flex items-center gap-3 flex-wrap">
            <EmotionPill emotion={a.emotion} L={L} size="text-sm px-3 py-1.5" />
            <span className="text-[13px] text-muted">{t.healthScore} <b className="font-mono text-[15px]" style={{ color: hColor(a.health) }}>{a.health}</b></span>
            <span className="text-[12px] text-muted font-mono">CAM {cam ? cam.id : '—'}</span>
            <div className="flex-1" />
            <button onClick={() => setOpen(null)} className="flex items-center gap-1.5 px-4 py-2 rounded-[10px] text-white text-sm font-bold shadow" style={{ background: bs.color }}><ArrowLeft size={16} strokeWidth={3} />{t.wallClose}</button>
            <button onClick={() => openProfile(a.id)} className="px-3.5 py-2 rounded-[10px] bg-[#E8F1FC] text-ocean text-sm font-semibold">{t.viewProfile}</button>
            {mode === 'admin' && <button onClick={() => go('manage')} className="flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] bg-[#EFEEFF] text-[#4C3FB8] text-sm font-semibold"><Settings size={15} />{t.editAnimal}</button>}
            <button onClick={() => { if (cam) selectCamera(cam.id); go('live'); }} className="flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] bg-ocean text-white text-sm font-semibold"><Video size={15} />{t.navLive}</button>
          </div>
        </Card>); })()}
      {mode !== 'worker' && <>
      <div ref={big ? null : wallRef} className={`grid ${big ? 'gap-3 md:gap-4 grid-cols-3 md:grid-cols-6' : 'wall9 gap-2 md:gap-3 grid-cols-3 grid-rows-4 md:grid-cols-4 md:grid-rows-3'}`} style={!big && wallH ? { height: wallH } : undefined}>
        {wall.map(({ a, cam, st }) => { const bs = BOX_STYLE[st], word = t[st === 'ok' ? 'boxOk' : st === 'watch' ? 'boxWatch' : 'boxDanger']; return (
          <button key={a.id} onClick={() => setOpen(open === a.id ? null : a.id)} className={`relative rounded-[18px] overflow-hidden text-left border-[3px] bg-white shadow-[0_4px_14px_rgba(15,41,66,.10)] transition hover:-translate-y-1 hover:shadow-lift ${big ? '' : 'flex flex-col min-h-0'} ${st === 'danger' ? 'ring-4 ring-[#E74C3C]/20' : ''} ${open === a.id ? 'ring-4 ring-[#168DE2]/40' : ''}`} style={{ borderColor: bs.color, opacity: open && open !== a.id ? 0.7 : 1 }}>
            {big ? (cam ? <CamFeed cam={cam} animals={[a]} label={() => ({ color: bs.color, node: null })} /> : <div className="aspect-video relative"><Photo a={a} className="w-full h-full" /></div>)
              : <div className="flex-1 min-h-0">{cam ? <CamFeed fill cam={cam} animals={[a]} label={() => ({ color: bs.color, node: null })} /> : <Photo a={a} className="w-full h-full" />}</div>}
            {!big && <div className="absolute top-1 left-1 md:top-2 md:left-2 flex items-center gap-1 md:gap-1.5 px-1.5 md:px-2.5 py-0.5 md:py-1 rounded-full bg-black/70 text-white text-[8px] md:text-[11px] font-extrabold tracking-wide"><span className="w-1.5 h-1.5 rounded-full bg-[#FF5252] animate-pulse2" />CAM {cam ? cam.id : '—'}</div>}
            <div className={`flex-none flex items-center gap-1.5 md:gap-2 text-[#0F2942] bg-white ${big ? 'px-2 py-1' : 'px-1.5 md:px-3 py-1 md:py-1.5'}`} style={{ background: st === 'ok' ? '#fff' : bs.bg }}>
              <span className={big ? 'text-[13px]' : 'text-[12px] md:text-[16px]'}>{a.emoji}</span>
              <span className={`font-bold truncate flex-1 min-w-0 ${big ? 'text-[11px]' : 'text-[11px] md:text-[15px]'}`}>{tx(a.name)}</span>
              {!big && <span className="hidden lg:inline shrink-0 text-[12px] font-extrabold px-2.5 py-0.5 rounded-full whitespace-nowrap" style={{ color: bs.color, background: st === 'ok' ? '#E8F7EE' : '#fff' }}>{word}</span>}
            </div>
          </button>); })}
      </div>
      </>}
      <RolePanel />
      <Card className="!rounded-[18px] overflow-hidden border-2" style={{ borderColor: items.length ? SEV[items[0].sev].border : '#BDE8CF' }}>
        <div className="px-4 md:px-5 py-3.5 flex items-center gap-3 border-b border-[#EEF2F7]">
          <div className="w-10 h-10 rounded-xl grid place-items-center text-white flex-none" style={{ background: items.length ? SEV[items[0].sev].color : '#27AE60' }}>{items.length ? <Siren size={20} /> : <CheckCircle2 size={20} />}</div>
          <div className="flex-1 min-w-0"><div className="text-[18px] font-bold leading-tight">{t.prTitle} {items.length > 0 && <span className="font-mono text-base ml-1" style={{ color: SEV[items[0].sev].color }}>({items.length})</span>}</div><div className="text-[13px] text-muted">{t.prSub}</div></div>
        </div>
        <div className="p-3 md:p-4 flex flex-col gap-2.5">
          {shown.map((it, i) => { const sv = SEV[it.sev]; return (
            <div key={i} className="flex items-center gap-3 px-3.5 py-3 rounded-xl border-l-[6px] flex-wrap" style={{ background: sv.bg, borderColor: sv.color }}>
              <span className="text-[26px] flex-none">{it.emoji}</span>
              <div className="flex-1 min-w-[160px]"><div className="text-[15px] md:text-[16px] font-bold leading-tight" style={{ color: sv.color }}>{it.title}</div><div className="text-[13px] text-[#2B3A50] mt-0.5 leading-snug">{it.sub}</div></div>
              <button onClick={it.run} className="w-full sm:w-auto px-4 py-2.5 rounded-[10px] text-white text-sm font-bold shadow" style={{ background: sv.color }}>{it.label} →</button>
            </div>); })}
          {items.length === 0 && <div className="px-4 py-3 rounded-xl bg-[#E8F8EF] text-[#1F8A4C] font-semibold text-[15px]">{t.prNone}</div>}
          {items.length > 4 && <button onClick={() => setShowAll(!showAll)} className="self-start text-ocean text-sm font-semibold px-2 py-1">{showAll ? '▲' : `${t.prMore} ${items.length - 4} ${t.prItems} ▼`}</button>}
        </div>
      </Card>
      <ScanCard t={t} piUrl={piUrl} setPiUrl={setPiUrl} live={live} startScan={startScan} go={go} />
    </>
  );
}
