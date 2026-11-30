// Big areas of the zoo, used by Worker mode: a worker picks their area on the map, then their animal.
export const ZOO_ZONES = [
  { id: 'savanna', emoji: '🌾', name: { th: 'ทุ่งหญ้าแอฟริกา', en: 'African Savanna' }, sub: { th: 'ยีราฟ ม้าลาย สิงโต ฮิปโป', en: 'Giraffe, zebra, lion, hippo' }, bg: 'linear-gradient(135deg,#FCEFC7,#F6DC97)', border: '#E9C46A', ink: '#7A5200' },
  { id: 'forest', emoji: '🌳', name: { th: 'ป่าเอเชีย', en: 'Asian Forest' }, sub: { th: 'ช้าง เสือ ลิง', en: 'Elephant, tiger, monkeys' }, bg: 'linear-gradient(135deg,#D7F0D2,#AEDDA4)', border: '#6DBE5C', ink: '#1E5E1A' },
  { id: 'water', emoji: '🌊', name: { th: 'โซนน้ำและบึง', en: 'Water & Wetlands' }, sub: { th: 'เพนกวิน นาก ฟลามิงโก จระเข้', en: 'Penguin, otter, flamingo, crocodile' }, bg: 'linear-gradient(135deg,#D6EEFA,#A9D8F2)', border: '#4FA8D8', ink: '#0B4A70' },
  { id: 'desert', emoji: '🏜️', name: { th: 'ทะเลทรายออสเตรเลีย', en: 'Outback Desert' }, sub: { th: 'จิงโจ้', en: 'Kangaroo' }, bg: 'linear-gradient(135deg,#FBE0CC,#F2BC96)', border: '#E08A4E', ink: '#7A3410' },
  { id: 'other', emoji: '📍', name: { th: 'โซนอื่น ๆ', en: 'Other areas' }, sub: { th: 'สัตว์ที่เพิ่มเข้ามาใหม่', en: 'Newly added animals' }, bg: 'linear-gradient(135deg,#EEF2F7,#DDE4EE)', border: '#A9B6C8', ink: '#2B3A50' },
];
const BY_ID = { giraffe: 'savanna', zebra: 'savanna', lion: 'savanna', hippo: 'savanna', elephant: 'forest', tiger: 'forest', monkey: 'forest', penguin: 'water', otter: 'water', flamingo: 'water', crocodile: 'water', kangaroo: 'desert' };
const WORDS = [['savanna', /giraffe|zebra|lion|hippo|rhino|cheetah|ยีราฟ|ม้าลาย|สิงโต|ฮิปโป|แรด/i], ['forest', /elephant|tiger|monkey|macaque|bear|deer|ช้าง|เสือ|ลิง|หมี|กวาง/i], ['water', /penguin|otter|flamingo|crocodile|seal|turtle|fish|bird|เพนกวิน|นาก|ฟลามิงโก|จระเข้|เต่า|นก|ปลา/i], ['desert', /kangaroo|camel|meerkat|emu|lizard|จิงโจ้|อูฐ|เมียร์แคต/i]];
export function zoneOf(a) {
  if (a.zone) return a.zone;
  if (BY_ID[a.id]) return BY_ID[a.id];
  const s = `${a.species?.en || ''} ${a.species?.th || ''} ${a.name?.en || ''}`;
  return (WORDS.find(([, re]) => re.test(s)) || ['other'])[0];
}
