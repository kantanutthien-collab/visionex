import React from 'react';
import { ArrowRight, Camera, Cpu, Radio, LayoutDashboard, Video, Map as MapIcon, Bell, Sparkles, Search, Lightbulb, HardHat, Stethoscope, Leaf, School } from 'lucide-react';
import { Card } from '../components/ui.jsx';
import Photo from '../components/Photo.jsx';
import { photoOf, CREDITS } from '../data/photos.js';
import { ANIMALS } from '../data/mock.js';
import logoMark from '../assets/logo-mark.png';

export default function About({ t, tx }) {
  const steps = [
    { n: '01', Icon: Camera, title: t.stepCamera, sub: t.stepCameraSub, color: '#168DE2', bg: '#E4F2FD' },
    { n: '02', Icon: Cpu, title: 'Raspberry Pi 5', sub: t.stepPiSub, color: '#1F9D55', bg: '#E8F8EF' },
    { n: '03', Icon: Radio, title: t.stepEsp, sub: t.stepEspSub, color: '#D9822B', bg: '#FDF1E6' },
    { n: '04', Icon: LayoutDashboard, title: t.stepDash, sub: t.stepDashSub, color: '#0F2942', bg: '#EAF0F7' },
  ];
  const who = [[HardHat, t.bKeeper, t.bKeeperSub, '#168DE2', '#E4F2FD'], [Stethoscope, t.bVet, t.bVetSub, '#E5483B', '#FDECEA'], [Leaf, t.bSanct, t.bSanctSub, '#1F9D55', '#E8F8EF'], [School, t.bSchool, t.bSchoolSub, '#7A5AF0', '#F0ECFE']];
  const chips = [[Video, t.aboutChip1], [MapIcon, t.aboutChip2], [Bell, t.aboutChip3], [Sparkles, t.aboutChip4]];
  return (
    <>
      {/* hero */}
      <div className="relative overflow-hidden rounded-[22px] text-white shadow-[0_8px_24px_rgba(15,41,66,.12)]" style={{ background: 'linear-gradient(110deg,#0F2942 0%,#124A82 50%,#168DE2 100%)' }}>
        <svg viewBox="0 0 380 60" className="hidden md:block absolute right-8 bottom-0 h-[70px] w-auto pointer-events-none opacity-[.12]" aria-hidden fill="#fff">
          <ellipse cx="20" cy="33" rx="30" ry="7" /><path d="M20 60 V40" stroke="#fff" strokeWidth="3" />
          <path d="M150 60 l3 -22 M168 60 l2 -22 M178 60 l2 -20 M196 60 l-1 -21" stroke="#fff" strokeWidth="4" strokeLinecap="round" /><ellipse cx="174" cy="36" rx="28" ry="10" /><path d="M192 34 L206 4 L214 2 L222 6 L216 9 L211 8 L200 38Z" />
          <ellipse cx="340" cy="28" rx="38" ry="9" /><path d="M340 60 V36" stroke="#fff" strokeWidth="3.5" />
        </svg>
        <div className="relative z-[1] flex flex-col md:flex-row items-center gap-5 md:gap-8 p-6 md:p-9">
          <div className="w-28 h-28 md:w-36 md:h-36 rounded-[28px] bg-white grid place-items-center shadow-[0_10px_30px_rgba(0,0,0,.25)] flex-none"><img src={logoMark} alt="VisionEx" className="w-[84%] h-auto" /></div>
          <div className="flex-1 min-w-0 text-center md:text-left">
            <div className="text-[34px] md:text-[44px] font-extrabold leading-none tracking-tight">Vision<span className="text-[#7FDBFF]">Ex</span></div>
            <div className="text-[16px] md:text-[20px] font-bold mt-2 text-[#CFEFFF]">{t.tagline}</div>
            <p className="text-[14px] md:text-[15px] leading-relaxed mt-2 text-white/85 max-w-[640px]">{t.aboutLead}</p>
            <div className="flex flex-wrap gap-2 mt-4 justify-center md:justify-start">{chips.map(([Ic, l]) => <span key={l} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/12 border border-white/20 text-[13px] font-bold"><Ic size={15} className="text-[#9FD8FF]" />{l}</span>)}</div>
          </div>
        </div>
      </div>

      {/* how it works: 4 equal steps */}
      <Card className="!rounded-[20px] p-5 md:p-7">
        <div className="text-[20px] md:text-[22px] font-extrabold text-[#0F2942]">{t.howItWorks}</div>
        <div className="text-[13px] text-muted mt-0.5">{t.aboutStepsSub}</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 mt-5">
          {steps.map((s, i) => (
            <div key={s.n} className="relative">
              <div className="h-full rounded-[18px] p-5 border border-[#E3EBF5] bg-white flex flex-col gap-2.5 shadow-[0_2px_10px_rgba(15,41,66,.05)]" style={{ borderTop: `4px solid ${s.color}` }}>
                <div className="flex items-center justify-between"><div className="w-12 h-12 rounded-xl grid place-items-center" style={{ background: s.bg, color: s.color }}><s.Icon size={24} strokeWidth={2.2} /></div><span className="text-[13px] font-extrabold text-[#94A3B8]">{t.aboutStep} {i + 1}</span></div>
                <div className="text-[17px] font-extrabold text-[#0F2942] mt-1">{s.title}</div>
                <div className="text-[13px] text-[#4A5A70] leading-snug">{s.sub}</div>
              </div>
              {i < steps.length - 1 && <span className="hidden lg:grid absolute top-1/2 -right-[22px] -translate-y-1/2 z-[1] w-8 h-8 rounded-full bg-white shadow-card place-items-center text-[#168DE2]"><ArrowRight size={18} strokeWidth={3} /></span>}
            </div>))}
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="!rounded-[20px] p-5 md:p-6"><div className="flex items-center gap-2 text-[17px] font-extrabold text-[#0F2942]"><span className="w-10 h-10 rounded-xl bg-[#E4F2FD] text-[#168DE2] grid place-items-center"><Search size={20} strokeWidth={2.3} /></span>{t.whatDetects}</div><p className="mt-2 text-[15px] text-[#2B3A50] leading-relaxed">{t.aboutP1}</p></Card>
        <Card className="!rounded-[20px] p-5 md:p-6"><div className="flex items-center gap-2 text-[17px] font-extrabold text-[#0F2942]"><span className="w-10 h-10 rounded-xl bg-[#FEF3C7] text-[#C98A12] grid place-items-center"><Lightbulb size={20} strokeWidth={2.3} /></span>{t.notMindReading}</div><p className="mt-2 text-[15px] text-[#2B3A50] leading-relaxed">{t.aboutP2}</p></Card>
      </div>

      <Card className="!rounded-[20px] p-5 md:p-7">
        <div className="text-[20px] md:text-[22px] font-extrabold text-[#0F2942]">{t.whoBenefits}</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
          {who.map(([Ic, title, sub, c, bg]) => <div key={title} className="p-5 rounded-[18px] bg-white border border-[#E3EBF5] shadow-[0_2px_10px_rgba(15,41,66,.05)]"><div className="w-12 h-12 rounded-xl grid place-items-center" style={{ background: bg, color: c }}><Ic size={24} strokeWidth={2.2} /></div><div className="text-[16px] font-extrabold mt-3 text-[#0F2942]">{title}</div><div className="text-[13px] text-[#4A5A70] mt-1 leading-snug">{sub}</div></div>)}
        </div>
      </Card>
      <Card className="!rounded-[20px] p-5 md:p-7">
        <div className="text-[17px] font-extrabold text-[#0F2942]">{t.photoCredits}</div><div className="text-[13px] text-muted mt-1">{t.photoCreditsSub}</div>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-3 mt-4">
          {ANIMALS.filter(a => CREDITS[a.id]).map(a => { const c = CREDITS[a.id]; return (
            <a key={a.id} href={c.page} target="_blank" rel="noreferrer" className="flex items-center gap-3 p-2.5 rounded-xl bg-ground hover:bg-[#E8F1FC] transition">
              <Photo a={a} className="w-14 h-14 rounded-lg flex-none" />
              <div className="min-w-0 text-xs"><div className="font-semibold text-sm truncate">{tx(a.species)}</div><div className="text-muted truncate">{c.artist}</div><div className="font-mono text-[10px] text-ocean">{c.license} · Wikimedia Commons</div></div>
            </a>); })}
        </div>
      </Card>
      <div className="text-center py-2.5 text-sm text-muted">{t.credit}</div>
    </>
  );
}
