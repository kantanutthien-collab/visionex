// Fun animal-style sounds made in the browser (Web Audio), so the guest page needs no sound files.
let ctx = null;
const ac = () => { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return ctx; };

function noise(c, dur) { const b = c.createBuffer(1, c.sampleRate * dur, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = c.createBufferSource(); s.buffer = b; return s; }
function env(c, g, t, a, hold, r, peak = .6) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.setValueAtTime(peak, t + a + hold); g.gain.exponentialRampToValueAtTime(0.0001, t + a + hold + r); }

const KINDS = {
  roar(c, t) { const n = noise(c, 2.2), f = c.createBiquadFilter(), g = c.createGain(), o = c.createOscillator(), og = c.createGain(); f.type = 'lowpass'; f.frequency.setValueAtTime(300, t); f.frequency.linearRampToValueAtTime(900, t + .5); f.frequency.linearRampToValueAtTime(180, t + 2); n.connect(f).connect(g).connect(c.destination); env(c, g, t, .25, .9, 1, .9); o.type = 'sawtooth'; o.frequency.setValueAtTime(90, t); o.frequency.linearRampToValueAtTime(70, t + 2); o.connect(og).connect(c.destination); env(c, og, t, .3, .8, .9, .25); n.start(t); n.stop(t + 2.2); o.start(t); o.stop(t + 2.2); return 2.2; },
  trumpet(c, t) { const o = c.createOscillator(), o2 = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(); o.type = 'sawtooth'; o2.type = 'square'; [o, o2].forEach((x, i) => { x.frequency.setValueAtTime(320 + i * 3, t); x.frequency.exponentialRampToValueAtTime(780 + i * 5, t + .35); x.frequency.setValueAtTime(760, t + .9); x.frequency.exponentialRampToValueAtTime(520, t + 1.4); x.connect(f); }); f.type = 'bandpass'; f.frequency.value = 1200; f.Q.value = 1.5; f.connect(g).connect(c.destination); env(c, g, t, .08, 1, .35, .5); o.start(t); o2.start(t); o.stop(t + 1.5); o2.stop(t + 1.5); return 1.5; },
  chirp(c, t) { for (let i = 0; i < 4; i++) { const o = c.createOscillator(), g = c.createGain(), s = t + i * .18; o.type = 'sine'; o.frequency.setValueAtTime(1800, s); o.frequency.exponentialRampToValueAtTime(3200, s + .08); o.connect(g).connect(c.destination); env(c, g, s, .01, .04, .06, .35); o.start(s); o.stop(s + .14); } return .9; },
  honk(c, t) { for (let i = 0; i < 2; i++) { const o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(), s = t + i * .45; o.type = 'square'; o.frequency.setValueAtTime(420, s); o.frequency.linearRampToValueAtTime(360, s + .3); f.type = 'bandpass'; f.frequency.value = 900; o.connect(f).connect(g).connect(c.destination); env(c, g, s, .02, .2, .12, .4); o.start(s); o.stop(s + .4); } return 1; },
  hum(c, t) { const o = c.createOscillator(), l = c.createOscillator(), lg = c.createGain(), g = c.createGain(); o.type = 'sine'; o.frequency.value = 95; l.frequency.value = 6; lg.gain.value = 8; l.connect(lg).connect(o.frequency); o.connect(g).connect(c.destination); env(c, g, t, .3, 1.2, .6, .6); o.start(t); l.start(t); o.stop(t + 2.2); l.stop(t + 2.2); return 2.2; },
  grunt(c, t) { for (let i = 0; i < 3; i++) { const n = noise(c, .3), f = c.createBiquadFilter(), g = c.createGain(), s = t + i * .32; f.type = 'lowpass'; f.frequency.value = 400; n.connect(f).connect(g).connect(c.destination); env(c, g, s, .03, .08, .15, .8); n.start(s); n.stop(s + .3); } return 1.1; },
  squeak(c, t) { for (let i = 0; i < 3; i++) { const o = c.createOscillator(), g = c.createGain(), s = t + i * .22; o.type = 'triangle'; o.frequency.setValueAtTime(1200, s); o.frequency.linearRampToValueAtTime(1700, s + .06); o.frequency.linearRampToValueAtTime(1100, s + .14); o.connect(g).connect(c.destination); env(c, g, s, .01, .08, .05, .3); o.start(s); o.stop(s + .16); } return .8; },
  hiss(c, t) { const n = noise(c, 1.4), f = c.createBiquadFilter(), g = c.createGain(); f.type = 'highpass'; f.frequency.value = 2500; n.connect(f).connect(g).connect(c.destination); env(c, g, t, .15, .7, .5, .35); n.start(t); n.stop(t + 1.4); return 1.4; },
  splash(c, t) { const n = noise(c, 1), f = c.createBiquadFilter(), g = c.createGain(); f.type = 'bandpass'; f.frequency.setValueAtTime(600, t); f.frequency.exponentialRampToValueAtTime(2500, t + .3); n.connect(f).connect(g).connect(c.destination); env(c, g, t, .01, .1, .7, .7); n.start(t); n.stop(t + 1); return 1; },
  whoop(c, t) { for (let i = 0; i < 3; i++) { const o = c.createOscillator(), g = c.createGain(), s = t + i * .3; o.type = 'sine'; o.frequency.setValueAtTime(500, s); o.frequency.exponentialRampToValueAtTime(1100, s + .22); o.connect(g).connect(c.destination); env(c, g, s, .02, .12, .1, .45); o.start(s); o.stop(s + .27); } return 1; },
};

// pick a sound style from the sound's English name (and the animal), so every button makes a fitting noise
export function soundKind(name = '', animalId = '') {
  const n = name.toLowerCase();
  const rules = [[/roar|growl|chuff|snarl/, 'roar'], [/trumpet/, 'trumpet'], [/rumble|hum|purr|moan/, 'hum'], [/chirp|whistle|tweet|peep|squeal|call/, 'chirp'], [/honk|bray|bark|bellow|bleat/, 'honk'], [/grunt|snort|wheeze/, 'grunt'], [/squeak|chatter|scream|alarm/, 'squeak'], [/hiss/, 'hiss'], [/splash|water/, 'splash'], [/whoop|hoot/, 'whoop']];
  const hit = rules.find(([re]) => re.test(n)); if (hit) return hit[1];
  return { lion: 'roar', tiger: 'roar', elephant: 'trumpet', giraffe: 'hum', zebra: 'honk', monkey: 'whoop', penguin: 'honk', otter: 'squeak', hippo: 'grunt', flamingo: 'honk', crocodile: 'hiss', kangaroo: 'grunt' }[animalId] || 'chirp';
}

// plays the sound, returns how long it lasts in ms
export function playAnimalSound(kind) {
  try { const c = ac(); return Math.round((KINDS[kind] || KINDS.chirp)(c, c.currentTime + .02) * 1000); } catch { return 0; }
}
