import React, { useState, useRef, useEffect } from 'react';
import { MapPin, VolumeX, Camera, Sparkles, Home, ArrowLeft, Volume2, Ban, HeartPulse, ScanLine, Upload, RefreshCw } from 'lucide-react';
import { identifyAnimal, preloadModels } from '../lib/identify.js';
import { loadAiKey } from '../lib/ai.js';
import { soundKind, playAnimalSound } from '../lib/sounds.js';
import { SOUNDS } from '../data/mock.js';
import Photo from '../components/Photo.jsx';
import { photoOf } from '../data/photos.js';
import { statusOf, hColor, pctOf, avg6 } from '../lib/analysis.js';
import { Card, HealthBar, EmptyState } from '../components/ui.jsx';
import CamFeed from '../components/CamFeed.jsx';

// Visitor-friendly wording. Clinical states (stressed / agitated) become a polite "needs quiet" so guests know how to behave.
const MOOD = {
  calm:     { th: 'ผ่อนคลาย',     en: 'Relaxed',         emoji: '😊', color: '#27AE60', bg: '#E8F8EF' },
  playful:  { th: 'กำลังสนุก',     en: 'Feeling playful', emoji: '😄', color: '#2E86DE', bg: '#E8F1FC' },
  stressed: { th: 'ขอพักเงียบ ๆ', en: 'Needs some quiet', emoji: '🤫', color: '#B35C0F', bg: '#FDF1E6' },
  agitated: { th: 'ขอพักเงียบ ๆ', en: 'Needs some quiet', emoji: '🤫', color: '#B35C0F', bg: '#FDF1E6' },
};
export const DOING = {
  eating:   { th: 'กำลังกินอาหาร', en: 'Having a meal',    emoji: '🍃' },
  walking:  { th: 'กำลังเดินเล่น', en: 'Out for a stroll', emoji: '🚶' },
  resting:  { th: 'กำลังพักผ่อน',  en: 'Taking a nap',     emoji: '💤' },
  pacing:   { th: 'เดินไปเดินมา',  en: 'Walking around',   emoji: '🔄' },
  playing:  { th: 'กำลังเล่น',     en: 'Playing',          emoji: '🎉' },
  drinking: { th: 'กำลังดื่มน้ำ',  en: 'Having a drink',   emoji: '💧' },
};
const FACTS = {
  giraffe:  { th: 'ลิ้นของยีราฟยาวถึง 45 ซม. และมีสีม่วงเข้มเพื่อกันแดด', en: 'A giraffe\'s tongue is about 45 cm long and dark purple to protect it from sunburn.' },
  elephant: { th: 'ช้างเอเชียกินพืชได้มากถึง 150 กก. ต่อวัน', en: 'An Asian elephant can eat up to 150 kg of plants a day.' },
  lion:     { th: 'สิงโตนอนพักได้ถึง 20 ชั่วโมงต่อวัน', en: 'Lions rest for up to 20 hours a day.' },
  monkey:   { th: 'ลิงแสมมีหางยาวกว่าลำตัว และว่ายน้ำเก่งมาก', en: 'Long-tailed macaques have tails longer than their bodies and are strong swimmers.' },
  penguin:  { th: 'เพนกวินฮัมโบลต์มาจากชายฝั่งเปรูและชิลี จุดสีชมพูบนหน้าช่วยระบายความร้อน', en: 'Humboldt penguins come from the coasts of Peru and Chile. The pink patches on their faces help them cool down.' },
  tiger:    { th: 'ลายของเสือแต่ละตัวไม่ซ้ำกัน เหมือนลายนิ้วมือของคน', en: 'Every tiger\'s stripes are unique, like a human fingerprint.' },
  zebra:    { th: 'ม้าลายแต่ละตัวมีลายไม่เหมือนกันเลย ลูกม้าลายจำแม่ได้จากลาย', en: 'No two zebras have the same stripes. Foals recognise their mother by her pattern.' },
  otter:    { th: 'นากเล็กเล็บสั้นเป็นนากที่ตัวเล็กที่สุดในโลก และใช้มือคลำหาอาหารใต้น้ำ', en: 'The small-clawed otter is the world\'s smallest otter and feels for food underwater with its paws.' },
  hippo:    { th: 'ฮิปโปอยู่ในน้ำได้ทั้งวันเพื่อกันแดด และขึ้นมากินหญ้าตอนกลางคืนได้ถึง 40 กก.', en: 'Hippos stay in water all day to keep cool, then graze up to 40 kg of grass at night.' },
  flamingo: { th: 'ฟลามิงโกมีสีชมพูเพราะกินกุ้งและสาหร่ายที่มีสารสีแดง ถ้าไม่ได้กินขนจะซีดเป็นสีขาว', en: 'Flamingos are pink because of the shrimp and algae they eat. Without them their feathers fade to white.' },
  crocodile: { th: 'จระเข้น้ำเค็มเป็นสัตว์เลื้อยคลานที่ใหญ่ที่สุดในโลก และอยู่ได้หลายเดือนโดยไม่กินอาหาร', en: 'Saltwater crocodiles are the largest reptiles on Earth and can go months without eating.' },
  kangaroo: { th: 'จิงโจ้แดงกระโดดได้ไกลถึง 8 เมตรในครั้งเดียว และเดินถอยหลังไม่ได้', en: 'A red kangaroo can jump 8 metres in one hop, but it cannot walk backwards.' },
};
const GENERIC_SOUNDS = [ { emoji: '🎵', name: { th: 'เสียงเรียก', en: 'Contact call' }, meaning: { th: 'ใช้ติดต่อกับพวกเดียวกัน', en: 'Used to keep in touch with its group' } }, { emoji: '⚠️', name: { th: 'เสียงเตือน', en: 'Alarm call' }, meaning: { th: 'เตือนภัย', en: 'Warns of danger' }, avoid: true } ];


// ---------- Scanner: phone/computer camera (or a photo) -> which animal is it? ----------
function Scanner({ t, L, tx, animals, onFound }) {
  const videoRef = useRef(null), fileRef = useRef(null), streamRef = useRef(null);
  const [camOn, setCamOn] = useState(false), [busy, setBusy] = useState(false), [shot, setShot] = useState(null), [msg, setMsg] = useState(null), [found, setFound] = useState(null);
  const stop = () => { streamRef.current?.getTracks().forEach(x => x.stop()); streamRef.current = null; setCamOn(false); };
  useEffect(() => stop, []);
  const start = async () => {
    setMsg(null); setShot(null); setFound(null);
    if (!loadAiKey()) preloadModels(); // start downloading the in-browser models while the camera opens
    try {
      const st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } }, audio: false });
      streamRef.current = st; setCamOn(true);
      setTimeout(() => { if (videoRef.current) { videoRef.current.srcObject = st; videoRef.current.play().catch(() => {}); } }, 0);
    } catch { setMsg({ kind: 'err', text: t.gScanNoCam }); }
  };
  const run = async canvas => {
    const url = canvas.toDataURL('image/jpeg', 0.85); setShot(url); setBusy(true); setMsg(null);
    try {
      const r = await identifyAnimal({ img: canvas, base64: url.split(',')[1], animals });
      if (r.animal) { setFound(r.animal); stop(); setTimeout(() => onFound(r.animal), 1300); }
      else setMsg({ kind: 'warn', text: `${t.gScanNotSure}${r.seen ? ` (${t.gScanSeen} “${r.seen}”)` : ''}` });
    } catch { setMsg({ kind: 'err', text: t.gScanFail }); }
    setBusy(false);
  };
  const toCanvas = (src, w, h) => { const sc = Math.min(1, 640 / w), c = document.createElement('canvas'); c.width = Math.round(w * sc); c.height = Math.round(h * sc); c.getContext('2d').drawImage(src, 0, 0, c.width, c.height); return c; };
  const snap = () => { const v = videoRef.current; if (!v || !v.videoWidth) return; run(toCanvas(v, v.videoWidth, v.videoHeight)); };
  const upload = e => { const f = e.target.files?.[0]; if (!f) return; const img = new Image(); img.onload = () => { stop(); run(toCanvas(img, img.naturalWidth, img.naturalHeight)); URL.revokeObjectURL(img.src); }; img.src = URL.createObjectURL(f); e.target.value = ''; };
  return (
    <div className="rounded-[24px] overflow-hidden bg-white shadow-lift border border-[#DCEBF8]">
      <div className="relative aspect-[4/3] sm:aspect-video max-h-[max(240px,calc(100vh-330px))] w-full bg-[#0F2942] overflow-hidden">
        {camOn && !shot && <video ref={videoRef} playsInline muted className="absolute inset-0 w-full h-full object-cover" />}
        {shot && <img src={shot} alt="" className="absolute inset-0 w-full h-full object-cover" />}
        {!camOn && !shot && <div className="absolute inset-0 grid place-items-center text-center px-6" style={{ background: 'radial-gradient(circle at 50% 40%, #1E5FA8 0%, #0F2942 70%)' }}>
          <div className="flex flex-col items-center gap-3 text-white">
            <div className="text-[56px] md:text-[72px] leading-none">📷</div>
            <div className="text-[18px] md:text-[22px] font-extrabold">{t.gScanReady}</div>
            <div className="text-[13px] md:text-[14px] text-white/75 max-w-[420px]">{t.gScanReadySub}</div>
          </div>
        </div>}
        {/* scan frame */}
        {(camOn || shot) && <div className="absolute inset-[10%] pointer-events-none">
          {['left-0 top-0 border-l-4 border-t-4 rounded-tl-2xl', 'right-0 top-0 border-r-4 border-t-4 rounded-tr-2xl', 'left-0 bottom-0 border-l-4 border-b-4 rounded-bl-2xl', 'right-0 bottom-0 border-r-4 border-b-4 rounded-br-2xl'].map(c => <i key={c} className={`absolute w-10 h-10 md:w-14 md:h-14 ${c}`} style={{ borderColor: found ? '#27AE60' : '#20C5EB' }} />)}
          {(busy || (camOn && !shot)) && <i className="absolute left-0 right-0 h-[3px] rounded-full bg-[#20C5EB] shadow-[0_0_16px_#20C5EB] animate-scanline" />}
        </div>}
        {busy && <div className="absolute inset-x-0 bottom-4 flex justify-center"><span className="flex items-center gap-2 px-4 py-2 rounded-full bg-black/65 text-white text-[14px] font-bold"><ScanLine size={16} className="animate-pulse" />{t.gScanBusy}</span></div>}
        {found && <div className="absolute inset-0 grid place-items-center bg-black/40 animate-fadeIn"><div className="px-6 py-5 rounded-3xl bg-white text-center shadow-2xl"><div className="text-[52px] leading-none">{found.emoji}</div><div className="text-[13px] font-bold text-[#27AE60] mt-2">{t.gScanFound}</div><div className="text-[24px] font-extrabold text-[#0F2942]">{tx(found.name)}</div><div className="text-[13px] text-muted">{tx(found.species)}</div></div></div>}
      </div>
      <div className="p-4 md:p-5 flex flex-col gap-3">
        {msg && <div className={`px-4 py-3 rounded-xl text-[14px] font-semibold ${msg.kind === 'err' ? 'bg-[#FDEAEA] text-[#C0392B]' : 'bg-[#FEF3C7] text-[#92400E]'}`}>{msg.text}</div>}
        <div className="flex gap-2.5 flex-wrap">
          {!camOn ? <button onClick={start} className="flex-1 min-w-[180px] flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-[#168DE2] hover:bg-[#1279C4] text-white text-[17px] font-extrabold shadow-lg transition active:scale-[.98]"><Camera size={22} />{shot ? t.gScanAgain : t.gScanStart}</button>
            : <button onClick={snap} disabled={busy} className="flex-1 min-w-[180px] flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-[#E53935] hover:bg-[#C62828] disabled:opacity-60 text-white text-[17px] font-extrabold shadow-lg transition active:scale-[.98]"><span className="w-5 h-5 rounded-full border-[3px] border-white" />{t.gScanSnap}</button>}
          <button onClick={() => fileRef.current?.click()} disabled={busy} className="flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-[#EAF6FE] text-[#168DE2] text-[15px] font-bold"><Upload size={18} />{t.gScanUpload}</button>
          <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={upload} />
        </div>
        <div className="text-[12px] text-muted">{loadAiKey() ? t.gScanByClaude : t.gScanByBrowser}</div>
      </div>
    </div>);
}

export default function Guest({ t, L, tx, animals, cameras, camera, selectCamera, current, clock }) {
  const [view, setView] = useState(null);      // null = choose an animal, otherwise animal id
  const [playing, setPlaying] = useState(null);
  const quiet = animals.filter(a => a.emotion === 'stressed' || a.emotion === 'agitated');
  const open = a => { setView(a.id); selectCamera(a.camera); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const home = () => { setView(null); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const a = view && animals.find(x => x.id === view);

  const QuietNotice = () => quiet.length > 0 ? (
    <div className="flex items-center gap-4 px-5 py-4 rounded-[14px] bg-[#FDF1E6] border border-[#F5C9A0] flex-wrap">
      <div className="w-11 h-11 rounded-xl bg-[#E67E22] grid place-items-center flex-none"><VolumeX size={22} color="#fff" /></div>
      <div className="flex-1 min-w-[200px]">
        <div className="text-[17px] font-bold text-[#9A4E0C]">{t.guestQuietTitle} 🤫</div>
        <div className="text-sm text-[#9A4E0C]/85 mt-0.5">{quiet.map(x => L === 'th' ? `${tx(x.name)} (${tx(x.species)}) ${t.guestQuietSub} ${tx(x.enclosure)}` : `${tx(x.name)} the ${tx(x.species).toLowerCase()} ${t.guestQuietSub} ${tx(x.enclosure)}.`).join(' · ')}</div>
      </div>
    </div>) : (
    <div className="flex items-center gap-3 px-5 py-3.5 rounded-[14px] bg-[#E8F8EF] border border-[#BDE8CF] text-[#1F8A4C] font-semibold text-sm">😊 {t.guestAllHappy}</div>);

  // ---------------- landing: scan an animal (or pick one) ----------------
  if (!a) return (
    <div className="flex flex-col gap-5 animate-fadeIn max-w-[1000px] w-full mx-auto">
      <div className="text-center pt-1">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EAF6FE] text-[#168DE2] text-[13px] font-bold"><Sparkles size={14} />{t.gScanBadge}</div>
        <div className="text-[28px] md:text-[40px] font-extrabold text-[#0F2942] leading-tight mt-2">{t.gScanTitle}</div>
        <div className="flex items-center justify-center gap-2 md:gap-4 mt-3 flex-wrap text-[13px] md:text-[15px] font-bold text-[#0F2942]">
          {[['📷', t.gScanStep1], ['👆', t.gScanStep2], ['🔊', t.gScanStep3]].map(([e, l], i) => <React.Fragment key={i}>{i > 0 && <span className="text-[#9AB3D6]">→</span>}<span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white shadow-card"><span className="text-[18px]">{e}</span>{l}</span></React.Fragment>)}
        </div>
      </div>
      <Scanner t={t} L={L} tx={tx} animals={animals} onFound={open} />
      <QuietNotice />
      {animals.length === 0 && <EmptyState title={t.emptyTitle} sub={t.emptySub} />}
      <div>
        <div className="text-[17px] font-extrabold text-[#0F2942] mb-2.5">{t.gScanOrPick}</div>
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
          {animals.map(x => <button key={x.id} onClick={() => open(x)} className="rounded-2xl overflow-hidden bg-white shadow-card text-left hover:-translate-y-1 transition"><Photo a={x} className="aspect-square w-full" /><div className="px-2 py-1.5 text-[13px] font-bold truncate">{x.emoji} {tx(x.name)}</div></button>)}
        </div>
      </div>
      <div className="text-center text-xs text-muted pb-2">{t.guestFooter}</div>
    </div>
  );

  // ---------------- animal page: camera, health, sounds ----------------
  const m = MOOD[a.emotion], cur = current[a.id], d = DOING[cur?.behavior || 'resting'];
  const cam = cameras.find(c => c.id === a.camera) || cameras.find(c => c.id === camera) || cameras[0];
  const st = statusOf(a.health), hc = hColor(a.health);
  const statusWord = st === 'healthy' ? t.guestDoingWell : st === 'watch' ? t.guestWatched : t.guestExtraCare;
  const eat = pctOf(a.eating), drink = pctOf(a.drinking), playT = pctOf(a.playing), rest = pctOf(a.resting), pa = avg6(a.pacing), paceUp = pa > 0 ? a.pacing[6] >= pa * 1.5 : a.pacing[6] > 1;
  const checks = [[eat > -8, t.guestEatOk, t.guestEatLess, '🍃'], [drink > -10, t.guestDrinkOk, t.guestDrinkLess, '💧'], [Math.abs(rest) < 20, t.guestRestOk, t.guestRestOff, '💤'], [playT > -15, t.guestPlayOk, t.guestPlayLess, '🎾'], [!paceUp, t.guestPaceOk, t.guestPaceMore, '🔄']];
  const sounds = SOUNDS[a.id] || GENERIC_SOUNDS;
  const play = (i, snd) => { const ms = playAnimalSound(soundKind(snd.name.en, a.id)) || 1500; setPlaying(i); setTimeout(() => setPlaying(p => p === i ? null : p), ms); };
  const label = (x, b) => { const dd = DOING[current[x.id]?.behavior || 'resting']; return { color: '#ffffff', node: <span className="px-2.5 py-1 rounded-full bg-white/95 text-[12px] font-semibold text-navy shadow-md">{tx(x.name)} · {dd.emoji} {dd[L]}</span> }; };
  const Section = ({ icon: Icon, title, sub, children }) => (
    <Card className="!rounded-[18px] overflow-hidden">
      <div className="px-5 py-4 border-b border-[#EEF2F7]"><div className="flex items-center gap-2 text-[17px] font-bold"><Icon size={18} className="text-ocean" />{title}</div>{sub && <div className="text-[13px] text-muted mt-0.5">{sub}</div>}</div>
      {children}
    </Card>);

  return (
    <div className="flex flex-col gap-5 animate-fadeIn">
      <div className="flex items-center gap-2 flex-wrap">
        <button onClick={home} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#E53935] text-white text-sm font-extrabold shadow"><ArrowLeft size={16} strokeWidth={3} />{t.gScanAgainShort}</button>
        <button onClick={home} className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-[#168DE2] text-sm font-bold hover:bg-[#EAF6FE]"><ScanLine size={16} />{t.guestOtherAnimals}</button>
      </div>
      <Card className="!rounded-[22px] overflow-hidden">
        <div className="grid md:grid-cols-[minmax(0,440px)_1fr]">
          <Photo a={a} alt={tx(a.species)} className="aspect-[4/3] md:aspect-auto md:min-h-[300px]" />
          <div className="p-5 md:p-6 flex flex-col gap-4">
            <div>
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div><div className="font-mono text-[11px] tracking-[.12em] uppercase text-muted">{t.guestMeet}</div><div className="text-[30px] font-bold leading-tight">{a.emoji} {tx(a.name)}</div><div className="text-sm text-muted">{tx(a.species)} · {t.guestAgeYears} {a.age} {t.years}</div></div>
                <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[14px] font-semibold" style={{ background: m.bg, color: m.color }}>{m.emoji} {m[L]}</span>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-ground"><span className="text-[24px]">{d.emoji}</span><div><div className="text-[11px] text-muted">{t.guestNow}</div><div className="text-sm font-semibold">{d[L]}</div></div></div>
              <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-ground"><MapPin size={20} className="text-ocean" /><div><div className="text-[11px] text-muted">{t.guestWhere}</div><div className="text-sm font-semibold">{tx(a.enclosure)}</div></div></div>
            </div>
            {FACTS[a.id] && <div className="px-3.5 py-3 rounded-xl bg-[#E8F1FC]"><div className="font-mono text-[10px] tracking-[.1em] text-ocean uppercase">{t.guestFact}</div><div className="text-[13px] text-[#2B3A50] leading-snug mt-0.5">{tx(FACTS[a.id])}</div></div>}
          </div>
        </div>
      </Card>

      <Section icon={Volume2} title={`${t.guestFunSounds} ${a.emoji}`} sub={t.guestFunSoundsSub}>
        <div className="p-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {sounds.map((s, i) => { const on = playing === i; return (
            <button key={i} onClick={() => !s.avoid && play(i, s)} disabled={s.avoid} className={`relative text-left rounded-2xl border-2 p-4 flex items-center gap-3 transition ${s.avoid ? 'border-[#F5C9A0] bg-[#FFFBF7] cursor-not-allowed' : on ? 'border-[#168DE2] bg-[#EAF6FE] scale-[1.02] shadow-lg' : 'border-[#DCEBF8] bg-white hover:border-[#168DE2] hover:-translate-y-0.5 shadow-card'}`}>
              <span className={`w-14 h-14 rounded-2xl grid place-items-center text-[30px] flex-none ${on ? 'bg-[#168DE2] animate-bounce' : 'bg-[#EAF6FE]'}`}>{s.emoji}</span>
              <span className="flex-1 min-w-0"><span className="block text-[17px] font-extrabold text-[#0F2942]">{tx(s.name)}</span><span className="block text-[12px] text-muted leading-snug">{tx(s.meaning)}</span>
                {s.avoid ? <span className="mt-1 flex items-center gap-1 text-[11px] font-bold text-[#B35C0F]"><Ban size={12} />{t.guestAvoidWhy}</span>
                  : <span className="mt-1.5 flex items-end gap-[3px] h-4">{[6, 12, 8, 16, 10, 14, 7].map((hh, k) => <i key={k} className={`w-[4px] rounded-full ${on ? 'bg-[#168DE2] animate-pulse' : 'bg-[#C9DDF0]'}`} style={{ height: on ? hh : 4, animationDelay: `${k * 80}ms`, transition: 'height .2s' }} />)}</span>}
              </span>
              {!s.avoid && <span className={`w-11 h-11 rounded-full grid place-items-center flex-none ${on ? 'bg-[#168DE2] text-white' : 'bg-[#0F2942] text-white'}`}><Volume2 size={20} /></span>}
            </button>); })}
        </div>
      </Section>

      <Section icon={Camera} title={`${t.guestMonitor} · ${cam ? tx(cam.name) : ''}`}>
        {cam && <CamFeed cam={cam} animals={animals} label={label}>
          <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/90 text-navy text-xs font-semibold shadow"><span className="w-2 h-2 rounded-full bg-[#E74C3C] animate-pulse2" />{t.live}</div>
          <div className="absolute bottom-4 right-4 px-3 py-1.5 rounded-full bg-navy/75 text-white text-[11px] font-mono tabular-nums">{clock} · {t.simFeed}</div>
        </CamFeed>}
      </Section>

      <Section icon={HeartPulse} title={t.guestHealth} sub={t.guestHealthSub}>
        <div className="p-5 grid gap-4 md:grid-cols-[220px_1fr]">
          <div className="px-4 py-4 rounded-2xl text-center" style={{ background: hc + '14' }}>
            <div className="font-mono text-[44px] font-semibold leading-none" style={{ color: hc }}>{a.health}</div>
            <div className="text-[11px] text-muted mt-1">{t.guestScore} / 100</div>
            <div className="mt-3"><HealthBar value={a.health} color={hc} /></div>
            <div className="mt-3 text-[15px] font-bold" style={{ color: hc }}>{statusWord}</div>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 content-start">
            {checks.map(([ok, okText, badText, emoji], i) => <div key={i} className={`flex items-center gap-3 px-3.5 py-3 rounded-xl text-[14px] font-semibold ${ok ? 'bg-[#E8F8EF] text-[#1F8A4C]' : 'bg-[#FDF1E6] text-[#9A4E0C]'}`}><span className="text-xl">{emoji}</span>{ok ? okText : badText}<span className="ml-auto">{ok ? '✅' : '👀'}</span></div>)}
          </div>
        </div>
      </Section>

      <div className="flex justify-center"><button onClick={home} className="flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#168DE2] text-white text-[16px] font-extrabold shadow-lg"><Camera size={20} />{t.gScanAgain}</button></div>
      <div className="text-center text-xs text-muted pb-2">{t.guestFooter}</div>
    </div>
  );
}
