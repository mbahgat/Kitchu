// أيقونات خطية بسيطة للمكتبة (مقاس 32×32) بدل الأزرار النصية
const P = (d) => `<path d="${d}"/>`;
const R = (x, y, w, h, r = 1.5) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;
const L = (x1, y1, x2, y2) => `<path d="M${x1} ${y1}L${x2} ${y2}"/>`;
const C = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
const rows = (n, x = 6, y = 5, w = 20, h = 22) => R(x, y, w, h) + Array.from({ length: n - 1 }, (_, i) => L(x, y + (h / n) * (i + 1), x + w, y + (h / n) * (i + 1))).join('')
  + Array.from({ length: n }, (_, i) => L(x + w / 2 - 3, y + (h / n) * (i + 0.5), x + w / 2 + 3, y + (h / n) * (i + 0.5))).join('');

const ICONS = {
  fridge: R(9, 3, 14, 26) + L(9, 12, 23, 12) + L(20, 6, 20, 9) + L(20, 15, 20, 21),
  cooker: R(5, 5, 22, 22) + C(11, 11, 3) + C(21, 11, 3) + C(11, 21, 3) + C(21, 21, 3),
  cooker90: R(2, 8, 28, 17) + C(8, 13, 2.4) + C(8, 20, 2.4) + C(24, 13, 2.4) + C(24, 20, 2.4) + C(16, 16.5, 3),
  dishwasher: R(6, 4, 20, 24) + L(6, 10, 26, 10) + L(11, 7, 21, 7) + R(10, 14, 12, 10, 1),
  washer: R(6, 4, 20, 24) + C(16, 17, 6) + C(16, 17, 3) + L(9, 8, 13, 8) + C(21, 8, 1),
  oven: R(5, 6, 22, 20) + R(8, 12, 16, 10, 1) + C(10, 9, 1) + C(16, 9, 1) + C(22, 9, 1),
  microwave: R(4, 9, 24, 15) + R(7, 12, 13, 9, 1) + L(23, 12, 25, 12) + L(23, 16, 25, 16) + L(23, 20, 25, 20),
  barstool: `<ellipse cx="16" cy="9" rx="8" ry="3"/>` + L(16, 12, 16, 26) + `<ellipse cx="16" cy="27" rx="7" ry="2"/>` + `<ellipse cx="16" cy="19" rx="5" ry="1.5"/>`,
  hood: P('M6 21L26 21L20 13L12 13Z') + R(13, 3, 6, 10, 0.5) + L(6, 24, 26, 24),
  wallhood: P('M3 22L29 22L21 14L11 14Z') + R(12, 3, 8, 11, 0.5) + L(3, 25, 29, 25),
  carpet: P('M7 10L29 10L25 24L3 24Z') + P('M10 13L26 13L23 21L6 21Z'),
  pendant: L(16, 2, 16, 10) + P('M7 21Q16 6 25 21Z') + C(16, 25, 2),
  spot: C(16, 16, 9) + C(16, 16, 4) + L(16, 3, 16, 5),
  // وحدات سفلية
  door1: R(7, 4, 18, 24) + L(21, 14, 21, 20),
  door2: R(5, 4, 22, 24) + L(16, 4, 16, 28) + L(13, 14, 13, 20) + L(19, 14, 19, 20),
  corner: P('M4 6H28V15H15V28H4Z') + L(4, 15, 15, 15) + P('M20 20a5 5 0 0 1 5 5'),
  drawers: rows(3), drawers2: rows(2), drawers4: rows(4),
  drawdoor: R(6, 4, 20, 24) + L(6, 11, 26, 11) + L(13, 7.5, 19, 7.5) + L(21, 17, 21, 23),
  sink: R(5, 14, 22, 14) + L(16, 14, 16, 28) + P('M4 14H28') + R(8, 6, 16, 5, 1) + P('M16 6V3H20'),
  glass: R(7, 4, 18, 24) + L(11, 22, 20, 9) + L(11, 15, 15, 10) + L(17, 23, 21, 18),
  open: R(6, 4, 20, 24) + L(6, 12, 26, 12) + L(6, 20, 26, 20),
  pantry: R(8, 2, 16, 28) + L(8, 16, 24, 16) + L(12, 12, 12, 15) + L(12, 17, 12, 20) + L(12, 6, 20, 6) + L(12, 24, 20, 24),
  ovencol: R(8, 2, 16, 28) + R(10, 7, 12, 8, 1) + R(10, 17, 12, 5, 1) + L(10, 25, 22, 25) + L(12, 4.5, 20, 4.5),
  // علوية
  w1: R(6, 6, 20, 16) + L(21, 14, 21, 17) + L(10, 3, 10, 6) + L(22, 3, 22, 6),
  wup: R(6, 6, 20, 16) + P('M12 17L16 12L20 17') + L(10, 3, 10, 6) + L(22, 3, 22, 6),
  wglass: R(6, 6, 20, 16) + L(10, 18, 17, 9) + L(15, 18, 21, 11) + L(10, 3, 10, 6) + L(22, 3, 22, 6),
  wopen: R(6, 6, 20, 16) + L(6, 14, 26, 14) + L(10, 3, 10, 6) + L(22, 3, 22, 6)
};
const BY_KIND = { door: 'door1', drawers: 'drawers', drawers2: 'drawers2', drawers4: 'drawers4', drawdoor: 'drawdoor', sink: 'sink', glass: 'glass', open: 'open', pantry: 'pantry', ovencol: 'ovencol' };

export function iconSVG(name, size = 34) {
  const body = ICONS[name] || R(6, 6, 20, 20);
  return `<svg viewBox="0 0 32 32" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}
// أيقونة وحدة المطبخ حسب النوع والصف وعدد الضلف
export function unitIcon(it, row) {
  if (row === 'wall') return it.up ? 'wup' : it.k === 'glass' ? 'wglass' : it.k === 'open' ? 'wopen' : ICONS[it.k] ? it.k : 'w1';
  if (it.k === 'door') return it.single && it.w >= 900 ? 'corner' : it.w > 600 ? 'door2' : 'door1';
  return ICONS[it.k] ? it.k : BY_KIND[it.k] || 'door1';
}
