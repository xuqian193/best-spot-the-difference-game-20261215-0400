// The 36 loads: 12 customers x 3 shifts in one daylight laundromat.
// Totals in the HUD and atlas are computed from this table, never typed in.
export const CUSTOMERS = [
  { name: 'Morning Wash', who: 'Mrs. Alvarez, everyday cottons', garment: 'shirt', palette: ['#2e86ab', '#f2b705', '#e4572e', '#7fb069', '#f6f0e6', '#9b5de5'], sign: 'SUDS & SONS' },
  { name: 'Football Kits', who: 'the Sunday league, mud and all', garment: 'jersey', palette: ['#d90429', '#ffffff', '#023e8a', '#ffb703', '#2a9d8f', '#111111'], sign: 'WASH · DRY · WIN' },
  { name: 'Circus Costumes', who: 'the magician and his capes', garment: 'cape', palette: ['#9b2226', '#ee9b00', '#005f73', '#ae2012', '#e9d8a6', '#6a4c93'], sign: 'NO RABBITS, PLEASE' },
  { name: 'Wedding Linens', who: '300 napkins for Saturday', garment: 'sheet', palette: ['#ffffff', '#a8dadc', '#e9d8a6', '#cb997e', '#7fb069', '#e63946'], sign: 'WHITES WHITER' },
  { name: 'Night-Shift Uniforms', who: 'the bakery crew at 5 a.m.', garment: 'apron', palette: ['#457b9d', '#f1faee', '#e63946', '#a8dadc', '#1d3557', '#f4a261'], sign: 'OPEN ALL HOURS' },
  { name: 'Astronaut Suits', who: 'training suits, Houston run', garment: 'suit', palette: ['#ffffff', '#e4572e', '#2e86ab', '#c0c8d0', '#f2b705', '#16324f'], sign: 'ZERO-G RINSE' },
  { name: "Grandma's Quilts", who: 'patchwork, handle with care', garment: 'quilt', palette: ['#bc4749', '#386641', '#f2cc8f', '#6a994e', '#a7c957', '#7f5539'], sign: 'GENTLE CYCLE' },
  { name: 'Sailors\' Shore Leave', who: 'stripes, more stripes', garment: 'stripe', palette: ['#16324f', '#ffffff', '#e63b2e', '#7fb3d5', '#f2b705', '#2e86ab'], sign: 'SEA SALT SPECIAL' },
  { name: 'Ballet Company', who: 'tutus and rehearsal tights', garment: 'tutu', palette: ['#f7cad9', '#f4acb7', '#ffffff', '#9d8189', '#ffe5d9', '#d8e2dc'], sign: 'DELICATES ONLY' },
  { name: 'Fire Brigade', who: 'turnout gear after the drill', garment: 'jacket', palette: ['#e63b2e', '#f2b705', '#222222', '#f6f0e6', '#8d0801', '#fb8b24'], sign: 'HOT WASH' },
  { name: 'The Whole Street', who: 'every basket on the block', garment: 'mixed', palette: ['#2e86ab', '#e4572e', '#7fb069', '#f2b705', '#9b5de5', '#f15bb5'], sign: 'SPIN CYCLE' },
  { name: 'Grand Reopening', who: 'bunting, balloons, best whites', garment: 'bunting', palette: ['#e63b2e', '#f2b705', '#2e86ab', '#7fb069', '#ffffff', '#f15bb5'], sign: 'GRAND REOPENING' },
];
export const SHIFTS = [
  { name: 'Morning', wall: '#fdf6e3', tile: '#e8dcc0', floor: '#c9b48a', band: '#16324f' },
  { name: 'Noon', wall: '#fffaf0', tile: '#dfe8dd', floor: '#b7c4ad', band: '#0a3f3d' },
  { name: 'Closing', wall: '#fdeeda', tile: '#ecd9bd', floor: '#c8a97e', band: '#5c2e1f' },
];
export function differencesInLoad(loadIndex) { return Math.min(13, 7 + Math.floor(loadIndex / 3)); }
export function kindsUnlocked(loadIndex) {
  if (loadIndex < 3) return ['VANISH', 'COLOUR'];
  if (loadIndex < 6) return ['VANISH', 'COLOUR', 'COUNT'];
  if (loadIndex < 9) return ['VANISH', 'COLOUR', 'COUNT', 'TURN'];
  if (loadIndex < 12) return ['VANISH', 'COLOUR', 'COUNT', 'TURN', 'TEXT'];
  return ['VANISH', 'COLOUR', 'COUNT', 'TURN', 'TEXT', 'SWAP'];
}
export const LOADS = [];
for (let shift = 0; shift < 3; shift++) {
  for (let c = 0; c < 12; c++) {
    const i = LOADS.length;
    LOADS.push({
      index: i, number: i + 1, customer: CUSTOMERS[c], shift: SHIFTS[shift],
      name: CUSTOMERS[c].name, who: CUSTOMERS[c].who,
      differences: differencesInLoad(i), kinds: kindsUnlocked(i),
      seconds: 45 + differencesInLoad(i) * 4, hints: i < 12 ? 3 : i < 24 ? 2 : 1,
    });
  }
}
export const TOTALS = {
  loads: LOADS.length,
  differences: LOADS.reduce((a, l) => a + l.differences, 0),
  customers: CUSTOMERS.length, shifts: SHIFTS.length, kinds: 6, modes: 3,
  stars: LOADS.length * 3,
};
export const MODES = [
  { id: 'story', name: 'STORY', blurb: '36 loads, one street' },
  { id: 'remix', name: 'REMIX', blurb: 'same wall, new lies' },
  { id: 'rush', name: 'RUSH', blurb: '90 seconds, chain loads' },
];
