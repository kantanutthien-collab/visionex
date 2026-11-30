// Guest scanner: work out which zoo animal is in a photo.
// 1) If an admin saved a Claude API key on this device, Claude looks at the photo (best, also works with toy animals).
// 2) Otherwise two small image models run in the browser (MobileNet + COCO-SSD, downloaded the first time).
import Anthropic from '@anthropic-ai/sdk';
import { loadAiKey } from './ai.js';

// words the in-browser models use, per animal id in the starter zoo
const WORDS = {
  giraffe: ['giraffe'], zebra: ['zebra'], elephant: ['elephant', 'tusker'], tiger: ['tiger'], lion: ['lion'],
  monkey: ['macaque', 'baboon', 'monkey', 'guenon', 'capuchin', 'gibbon', 'chimpanzee', 'langur', 'marmoset'],
  penguin: ['penguin'], otter: ['otter'], hippo: ['hippopotamus', 'hippo'], flamingo: ['flamingo', 'spoonbill'],
  crocodile: ['crocodile', 'alligator'], kangaroo: ['wallaby', 'kangaroo'],
};
// starter animals use the hand-made word list; animals an admin adds use the words of their English species name
const GENERIC = ['african', 'asian', 'indian', 'american', 'common', 'great', 'greater', 'lesser', 'small', 'giant', 'plains', 'clawed', 'tailed', 'long'];
const wordsFor = a => WORDS[a.id] || String(a.species?.en || '').toLowerCase().split(/[^a-z]+/).filter(w => w.length > 3 && !GENERIC.includes(w));

export function matchLabel(label, animals) {
  const l = label.toLowerCase();
  return animals.find(a => wordsFor(a).some(w => new RegExp(`\\b${w}`).test(l))) || null;
}

async function withClaude(apiKey, base64, animals) {
  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true });
  const list = animals.map(a => `${a.id}: ${a.species?.en || a.id}`).join('\n');
  const res = await client.beta.messages.create({
    model: 'claude-opus-5-5',
    max_tokens: 1000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'low' },
    messages: [{ role: 'user', content: [
      { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: base64 } },
      { type: 'text', text: `This photo was taken by a zoo visitor. It may show a real animal, a toy, a picture or a statue. Which of these zoo animals is it?\n${list}\nReply with only JSON: {"id": "<one id from the list, or none>", "seen": "<what you see in 3-6 words>"}` },
    ] }],
  });
  if (res.stop_reason === 'refusal') throw new Error('refused');
  const text = res.content.filter(b => b.type === 'text').map(b => b.text).join('');
  const m = text.match(/\{[\s\S]*\}/); const j = m ? JSON.parse(m[0]) : {};
  return { animal: animals.find(a => a.id === j.id) || null, seen: j.seen || '', by: 'claude' };
}

let models = null;
async function loadModels() {
  if (!models) models = (async () => {
    const [tf, mobilenet, coco] = await Promise.all([import('@tensorflow/tfjs'), import('@tensorflow-models/mobilenet'), import('@tensorflow-models/coco-ssd')]);
    await tf.ready();
    const [m, c] = await Promise.all([mobilenet.load({ version: 2, alpha: 1.0 }), coco.load({ base: 'lite_mobilenet_v2' })]);
    return { m, c };
  })().catch(e => { models = null; throw e; });
  return models;
}
export const preloadModels = () => loadModels().catch(() => {});

async function inBrowser(img, animals) {
  const { m, c } = await loadModels();
  const [cls, det] = await Promise.all([m.classify(img, 5), c.detect(img)]);
  // add up the evidence per animal: MobileNet knows specific species (tiger, wallaby...), COCO-SSD only a few (giraffe, zebra, elephant)
  // and often calls any striped animal "zebra", so its votes count half
  const votes = new Map();
  const vote = (name, p) => { const a = matchLabel(name, animals); if (a) votes.set(a, (votes.get(a) || 0) + p); };
  cls.forEach(x => vote(x.className, x.probability));
  det.filter(d => d.score > 0.35).forEach(d => vote(d.class, d.score * 0.5));
  const best = [...votes.entries()].sort((x, y) => y[1] - x[1])[0];
  const labels = [...cls.map(x => ({ name: x.className, p: x.probability })), ...det.map(d => ({ name: d.class, p: d.score * 0.5 }))].sort((a, b) => b.p - a.p);
  if (best && best[1] >= 0.12) return { animal: best[0], seen: labels[0]?.name.split(',')[0] || '', by: 'browser' };
  return { animal: null, seen: labels[0]?.name.split(',')[0] || '', by: 'browser' };
}

// img: an <img> or <canvas> with the photo, base64: the same photo as JPEG base64 (no data: prefix)
export async function identifyAnimal({ img, base64, animals }) {
  const key = loadAiKey();
  if (key) { try { return await withClaude(key, base64, animals); } catch { /* fall back to the browser models */ } }
  return inBrowser(img, animals);
}
