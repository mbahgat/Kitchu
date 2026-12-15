// المولّد البارامتري: يحوّل إعدادات المشروع إلى قطع (parts) بأبعاد ومواضع بالمللي
export const WOOD_COLORS = {
  beige: { n: 'بيج', c: '#d6bf9c' },
  oak: { n: 'أوك', c: '#c49a62' },
  walnut: { n: 'جوز', c: '#7a563a' },
  white: { n: 'أبيض', c: '#efede6' },
  grey: { n: 'رمادي', c: '#8d8f92' },
  dark: { n: 'فحمي', c: '#3a3633' },
  matteWhite: { n: 'أبيض مط', c: '#f4f3ee' },
  cream: { n: 'كريمي', c: '#e9ddc4' },
  sand: { n: 'بيج رملي', c: '#c9b79a' },
  lightGrey: { n: 'رمادي فاتح', c: '#bfc0c0' },
  anthracite: { n: 'أنثراسيت', c: '#4a4d51' },
  black: { n: 'أسود مط', c: '#222222' },
  navy: { n: 'أزرق داكن', c: '#2d3e55' },
  olive: { n: 'أخضر زيتي', c: '#5d6246' },
  sage: { n: 'أخضر ميرمية', c: '#9aa58d' },
  terracotta: { n: 'تيراكوتا', c: '#b0644a' },
  lightOak: { n: 'بلوط فاتح', c: '#d9bd8e' },
  goldOak: { n: 'بلوط ذهبي', c: '#b98a4d' },
  wenge: { n: 'ونجي', c: '#3b2a22' },
  ash: { n: 'رماد', c: '#b9b3a6' },
  concrete: { n: 'خرسانة', c: '#9c9c98' },
  marble: { n: 'رخام أبيض', c: '#e6e6e2' }
};
export const ALU_COLORS = {
  black: { n: 'أسود مط', c: '#2b2b2b' },
  champagne: { n: 'شامبانيا', c: '#c9a96b' },
  silver: { n: 'فضي', c: '#c4c7c9' },
  brown: { n: 'بني', c: '#6b4a2f' }
};
export const INFILL = {
  mirror: { n: 'مراية 5 مم', kind: 'glass', t: 5 },
  glass: { n: 'زجاج 6 مم', kind: 'glass', t: 6 },
  ribbed: { n: 'زجاج مضلع 6 مم', kind: 'glass', t: 6 },
  board: { n: 'خشب MDF 12', kind: 'sheet', t: 12 }
};
export const SECTION_TYPES = { shelves: 'رفوف', hang: 'شماعة', hang2: 'شماعتين', drawers: 'أدراج بالكامل', shoes: 'أحذية (رفوف قريبة)', mirror: 'مراية طول كامل', pants: 'سيخ بنطلون سحاب', vanity: 'تسريحة مدمجة (مراية وإضاءة)' };
export const DOOR_MODES = { full: 'كاملة', top: 'نصف علوي فقط', bottom: 'نصف سفلي فقط', none: 'بدون (مفتوح)' };
export const SIDE_MIRROR = { none: 'بدون', left: 'جنب الشمال', right: 'جنب اليمين', both: 'الجنبين' };
export const BACK_FINISH = { hdf: 'عادي (HDF)', mirror: 'مراية', wood: 'كسوة خشب' };
export const KITCHEN_KINDS = {
  door: 'ضلفة خشب',
  drawers: '3 أدراج',
  sink: 'حوض',
  glass: 'ضلفة زجاج',
  fridge: 'ثلاجة',
  cooker: 'بوتاجاز',
  cooker90: 'بوتاجاز 90 سم (5 عيون)',
  dishwasher: 'غسالة أطباق',
  washer: 'غسالة ملابس',
  oven: 'فرن مدمج (تحت الرخامة)',
  microwave: 'ميكروويف',
  microbox: 'علبة ميكروويف (مفتوحة)',
  hood: 'شفاط',
  drawers2: 'درجين',
  drawers4: '4 أدراج',
  drawdoor: 'درج + ضلفة',
  open: 'وحدة مفتوحة (رفوف)',
  pantry: 'عمود تخزين (ضلفتين فوق بعض)',
  ovencol: 'عمود فرن + ميكروويف',
  cornerL: 'زاوية سفلية L (فتحة ناحية الشمال)',
  cornerR: 'زاوية سفلية L (فتحة ناحية اليمين)',
  cornerWL: 'زاوية علوية L (شمال)',
  cornerWR: 'زاوية علوية L (يمين)'
};
export const BASE_KINDS = ['cornerL', 'cornerR', 'door', 'drawers', 'drawers2', 'drawers4', 'drawdoor', 'sink', 'glass', 'open', 'pantry', 'ovencol', 'fridge', 'cooker', 'cooker90', 'oven', 'dishwasher', 'washer'];
export const WALL_KINDS = { cornerWL: 1, cornerWR: 1, door: 1, glass: 1, open: 1, microwave: 1, microbox: 1, hood: 1 };

// مكتبة الوحدات الجاهزة: كل وحدة بنوعها ومقاسها (h = ارتفاع خاص)
export const UNIT_LIB = {
  base: [
    { id: 'cornL', n: 'زاوية سفلية L شمال (90×90)', k: 'cornerL', w: 900 }, { id: 'cornR', n: 'زاوية سفلية L يمين (90×90)', k: 'cornerR', w: 900 },
    { id: 'b60', n: 'ضلفة 60', k: 'door', w: 600 }, { id: 'b80', n: 'ضلفتين 80', k: 'door', w: 800 }, { id: 'b100', n: 'ضلفتين 100', k: 'door', w: 1000 },
    { id: 'bcorner', n: 'ركنة (ضلفة واحدة 90)', k: 'door', w: 900, single: true },
    { id: 'd40', n: 'درجين 40', k: 'drawers2', w: 400 }, { id: 'd60', n: 'درجين 60', k: 'drawers2', w: 600 }, { id: 'd80', n: '3 أدراج 80', k: 'drawers', w: 800 }, { id: 'd60x4', n: '4 أدراج 60', k: 'drawers4', w: 600 },
    { id: 'dd60', n: 'درج + ضلفة 60', k: 'drawdoor', w: 600 }, { id: 'dd80', n: 'درج + ضلفتين 80', k: 'drawdoor', w: 800 },
    { id: 'sink80', n: 'حوض 80', k: 'sink', w: 800 }, { id: 'sink120', n: 'حوض 120', k: 'sink', w: 1200 },
    { id: 'bopen', n: 'مفتوحة (رفوف) 40', k: 'open', w: 400 }, { id: 'bglass', n: 'ضلفة زجاج 60', k: 'glass', w: 600 },
    { id: 'pantry60', n: 'عمود تخزين 60 (210)', k: 'pantry', w: 600, h: 2100 }, { id: 'pantry40', n: 'عمود تخزين 40 (210)', k: 'pantry', w: 400, h: 2100 },
    { id: 'ovencol', n: 'عمود فرن + ميكروويف (210)', k: 'ovencol', w: 600, h: 2100 }
  ],
  appl: [
    { id: 'fridge', n: 'ثلاجة 70', k: 'fridge', w: 700 }, { id: 'cooker', n: 'بوتاجاز 60', k: 'cooker', w: 600 }, { id: 'cooker90', n: 'بوتاجاز 90', k: 'cooker90', w: 900 },
    { id: 'dw', n: 'غسالة أطباق 60', k: 'dishwasher', w: 600 }, { id: 'wm', n: 'غسالة ملابس 60', k: 'washer', w: 600 }, { id: 'oven', n: 'فرن مدمج 60', k: 'oven', w: 600 }
  ],
  wall: [
    { id: 'wcornL', n: 'زاوية علوية L شمال (60×60)', k: 'cornerWL', w: 600 }, { id: 'wcornR', n: 'زاوية علوية L يمين (60×60)', k: 'cornerWR', w: 600 },
    { id: 'w40', n: 'علوي 40', k: 'door', w: 400 }, { id: 'w60', n: 'علوي 60', k: 'door', w: 600 }, { id: 'w80', n: 'علوي 80', k: 'door', w: 800 },
    { id: 'wup', n: 'علوي بيفتح لفوق 80', k: 'door', w: 800, up: true }, { id: 'wglass', n: 'علوي زجاج 60', k: 'glass', w: 600 },
    { id: 'wopen', n: 'علوي مفتوح (رفوف) 60', k: 'open', w: 600 }, { id: 'wmicro', n: 'ميكروويف 50', k: 'microwave', w: 500 }, { id: 'whood', n: 'شفاط 60', k: 'hood', w: 600 }
  ]
};

// الأجهزة: مقاسات افتراضية (مم)
export const APPL = {
  fridge: { n: 'ثلاجة', w: 700, h: 1850, d: 700, c: '#dfe2e5' },
  cooker: { n: 'بوتاجاز', w: 600, h: 900, d: 600, c: '#b4b8bd' },
  cooker90: { n: 'بوتاجاز 90 سم (5 عيون)', w: 900, h: 900, d: 600, c: '#b4b8bd' },
  dishwasher: { n: 'غسالة أطباق', w: 600, h: 820, d: 600, c: '#e8eaec' },
  washer: { n: 'غسالة ملابس', w: 600, h: 820, d: 600, c: '#eceef0' },
  oven: { n: 'فرن مدمج (تحت الرخامة)', w: 600, h: 820, d: 560, c: '#d9d5cd' },
  microwave: { n: 'ميكروويف', w: 500, h: 300, d: 400, c: '#c9ccd0' },
  hood: { n: 'شفاط', w: 600, h: 700, d: 500, c: '#b4b8bd' }
};
export const BARSTOOL = { n: 'كرسي بار', w: 400, h: 750, d: 400, c: '#3a3633' };
// مكتبة الأجسام الحرة
export const LIB = {
  fridge: { ...APPL.fridge }, cooker: { ...APPL.cooker }, cooker90: { ...APPL.cooker90 }, dishwasher: { ...APPL.dishwasher }, washer: { ...APPL.washer },
  oven: { ...APPL.oven }, microwave: { ...APPL.microwave },
  barstool: { ...BARSTOOL },
  hood: { n: 'شفاط فوق البوتاجاز', w: 600, h: 700, d: 500, c: '#b4b8bd', y: 1500 },
  wallhood: { n: 'شفاط حائط (مدخنة)', w: 900, h: 900, d: 480, c: '#b4b8bd', y: 1500 },
  carpet: { n: 'سجادة', w: 2000, h: 10, d: 3000, c: '#9b6b52' },
  pendant: { n: 'إضاءة معلقة (نجفة)', w: 350, h: 700, d: 350, c: '#f4e3b0', top: true },
  spot: { n: 'سبوت سقف', w: 90, h: 20, d: 90, c: '#fff3cf', top: true }
};

const U = (k, w) => ({ k, w, def: { k, w } });
const SEC = (type, shelves, drawers) => ({ type, shelves, drawers, def: { type, shelves, drawers } });

export function defaultProject() {
  return {
    name: 'مشروع جديد',
    type: 'dressing',
    dressing: {
      W: 2400, H: 2400, D: 600, plinth: 100,
      sections: [SEC('hang', 0, 0), SEC('shelves', 4, 3), SEC('shelves', 5, 0), SEC('hang2', 0, 0)],
      topH: 0, backFinish: 'hdf', sideMirror: 'none', wing: { on: false, len: 1200 }, doors: { kind: 'sliding', n: 2, infill: 'mirror', fw: 35, handle: false, modes: [] }
    },
    kitchen: {
      system: 'wood', aluInfill: 'board', ceilingH: 2700,
      wallLen: 3600, baseH: 720, plinth: 100, depth: 560, wallD: 320, wallH: 700, wallBottom: 1400, counterT: 40,
      base: [U('door', 600), U('drawers', 800), U('sink', 800), U('door', 600), U('door', 800)],
      wall: [U('door', 600), U('door', 800), U('glass', 800), U('door', 600), U('door', 800)],
      handle: true, hstyle: 'G', hpos: 'auto', hcolor: '#b9bcc0', led: true, aluPlinth: true
    },
    wood: { T: 18, backT: 8, frontT: 0, color: 'beige', front: '', sheetL: 2440, sheetW: 1220, kerf: 4, trim: 5, rotate: true, grain: 'none', ebT: 0 },
    alu: { color: 'black', barL: 6000, kerf: 4 },
    plan: { walls: [], ops: [], nid: 1, built: false, t: 120, h: 2700, mode: 'all', ref: 'inner' },
    place: { on: false, wall: 0, off: 0, flip: false },
    space: { has: false, show: true, opacity: 60, mmPerPx: 5, w: 0, h: 0, x: 0, z: 0, ry: 0, lock: false, rev: 0 },
    objects: [], nobj: 1,
    prices: {}
  };
}

export const newUnit = U;
export const newSection = SEC;
// خامات الرخامة: اللون (الشكل الواقعي بيتحدد في الرندر)
export const CTR_MATS = { marble: ['رخام أبيض', '#e8e6e1'], granite: ['جرانيت أسود', '#2a2a2c'], beige: ['رخام بيج', '#cdbfa6'], brown: ['جرانيت بني', '#6b4f3a'], green: ['رخام أخضر', '#3f5a4a'], quartz: ['كوارتز رمادي فاتح', '#b9bec2'] };
const ctrCol = (k) => (k.ctrMat && CTR_MATS[k.ctrMat] ? CTR_MATS[k.ctrMat][1] : undefined);
export const LOFT_DEFAULT = () => ({ on: true, toCeiling: false, h: 350, d: 250, k: 'door', single: false, up: false, dx: 0, dy: 0, dz: 0, ry: 0 });

const R = (v) => Math.round(v * 10) / 10;
const sum = (a) => a.reduce((s, v) => s + v, 0);

function mk(parts, o) {
  const size = [R(o.max[0] - o.min[0]), R(o.max[1] - o.min[1]), R(o.max[2] - o.min[2])];
  const pos = [(o.max[0] + o.min[0]) / 2, (o.max[1] + o.min[1]) / 2, (o.max[2] + o.min[2]) / 2];
  const d = [...size].sort((a, b) => b - a);
  const p = {
    name: o.name, group: o.group || 'carcass', cat: o.cat || 'wood', kind: o.kind || 'sheet',
    mat: o.mat, size, pos, len: Math.round(d[0]), wid: Math.round(d[1]), th: Math.round(d[2]),
    edges: o.edges || [], fam: o.fam, profile: o.profile, flag: false, role: o.role,
    color: o.color, shape: o.shape, glow: o.glow, ops: o.ops, ax: o.ax
  };
  parts.push(p);
  return p;
}
const sheet = (name, group, mat, min, max, edges, extra = {}) =>
  ({ name, group, kind: 'sheet', mat, min, max, edges, ...extra });
const hingesFor = (h) => (h <= 1200 ? 2 : h <= 2000 ? 3 : 4);
// كاسات المفصلات على الضلفة: Ø35 عمق 12.5، على بعد 22.5 مم من حرف المفصلة، و100 مم من طرفي الضلفة
function cupOps(lh, up) {
  if (up) return [];
  const n = hingesFor(lh), ops = [];
  for (let i = 0; i < n; i++) ops.push({ t: 'cup', u: 22.5, v: Math.round(100 + ((lh - 200) * i) / (n - 1)), dia: 35, d: 12.5, note: 'كاسة مفصلة' });
  return ops;
}

// أشكال الأجهزة: صناديق (وأسطوانات) بإحداثيات محلية x:0..w ، y:0..h ، z:0..d (الواجهة عند z=d)
const bx = (min, max, c, extra = {}) => ({ min, max, c, ...extra });
export function applBoxes(kind, w, h, d, col) {
  const dark = '#2a2c2f', steel = '#a9adb2', B = [];
  if (kind === 'fridge') {
    B.push(bx([0, 0, 0], [w, h, d], col), bx([0, h * 0.66, d], [w, h * 0.66 + 5, d + 2], dark),
      bx([w - 60, h * 0.69, d + 2], [w - 46, h * 0.69 + 380, d + 32], steel), bx([w - 60, h * 0.38, d + 2], [w - 46, h * 0.38 + 300, d + 32], steel));
  } else if (kind === 'cooker' || kind === 'cooker90') {
    B.push(bx([0, 0, 0], [w, h - 40, d], col), bx([0, h - 40, 0], [w, h, d], '#202226'));
    const five = kind === 'cooker90';
    const burners = five
      ? [[0.18, 0.3, 55], [0.18, 0.72, 55], [0.82, 0.3, 55], [0.82, 0.72, 55], [0.5, 0.5, 75]]
      : [[0.27, 0.3, 60], [0.73, 0.3, 60], [0.27, 0.72, 60], [0.73, 0.72, 60]];
    burners.forEach(([fx, fz, r]) => {
      B.push(bx([w * fx - r, h, d * fz - r], [w * fx + r, h + 16, d * fz + r], '#555a60', { shape: 'cyl' }));
      B.push(bx([w * fx - r * 0.45, h + 16, d * fz - r * 0.45], [w * fx + r * 0.45, h + 22, d * fz + r * 0.45], '#2a2c2f', { shape: 'cyl' }));
    });
    B.push(bx([40, 120, d], [w - 40, h - 200, d + 3], dark), bx([70, h - 185, d + 3], [w - 70, h - 173, d + 30], steel));
    const knobs = five ? [0.14, 0.28, 0.42, 0.58, 0.72, 0.86] : [0.2, 0.4, 0.6, 0.8];
    knobs.forEach((fx) => B.push(bx([w * fx - 18, h - 130, d], [w * fx + 18, h - 94, d + 22], steel, { shape: 'cylz' })));
  } else if (kind === 'oven') {
    // وحدة سفلية فيها فرن مدمج (تحت الرخامة) + درج تحته
    B.push(bx([0, 0, 0], [w, h, d], '#d9d5cd'),
      bx([0, 0, d], [w, 215, d + 3], '#c9c5bd'), bx([w * 0.2, 175, d + 3], [w * 0.8, 187, d + 22], steel),
      bx([20, 235, d], [w - 20, h - 12, d + 4], '#2d3033'),
      bx([60, 300, d + 4], [w - 60, h - 70, d + 6], '#15171a'),
      bx([50, h - 62, d + 4], [w - 50, h - 50, d + 38], steel));
    [0.25, 0.5, 0.75].forEach((fx) => B.push(bx([w * fx - 16, h - 40, d + 4], [w * fx + 16, h - 22, d + 20], steel, { shape: 'cylz' })));
  } else if (kind === 'microwave') {
    B.push(bx([0, 0, 0], [w, h, d], col), bx([18, 18, d], [w * 0.72, h - 18, d + 4], '#15171a'),
      bx([w * 0.78, 40, d], [w - 20, h - 40, d + 3], '#2d3033'), bx([w * 0.8, h - 90, d + 3], [w - 40, h - 70, d + 6], '#6fd1a8', { glow: true }),
      bx([w * 0.84, 60, d + 3], [w * 0.9, 100, d + 18], steel, { shape: 'cylz' }), bx([w * 0.74, 40, d + 4], [w * 0.755, h - 40, d + 30], steel));
  } else if (kind === 'dishwasher') {
    B.push(bx([0, 0, 0], [w, h, d], col), bx([0, h - 90, d], [w, h - 12, d + 3], '#9ea3a8'), bx([w * 0.15, h - 135, d + 3], [w * 0.85, h - 121, d + 22], steel));
  } else if (kind === 'washer') {
    B.push(bx([0, 0, 0], [w, h, d], col), bx([0, h - 110, d], [w, h - 12, d + 2], '#c9ccd0'),
      bx([w / 2 - 210, h * 0.42 - 210, d], [w / 2 + 210, h * 0.42 + 210, d + 8], steel, { shape: 'cylz' }),
      bx([w / 2 - 165, h * 0.42 - 165, d + 8], [w / 2 + 165, h * 0.42 + 165, d + 16], '#26323b', { shape: 'cylz' }));
  } else if (kind === 'hood') {
    B.push(bx([0, 0, 0], [w, 60, d], col), bx([w * 0.3, 60, d * 0.25], [w * 0.7, h, d * 0.75], '#c6c9cd'));
  } else if (kind === 'wallhood') {
    B.push(bx([0, 0, 0], [w, 90, d], col), bx([w * 0.05, 90, d * 0.05], [w * 0.95, 130, d * 0.95], '#202226'),
      bx([w * 0.3, 130, 0], [w * 0.7, h, d * 0.45], '#c6c9cd'));
  } else if (kind === 'barstool') {
    B.push(bx([w * 0.1, 0, d * 0.1], [w * 0.9, 16, d * 0.9], '#2a2c2f', { shape: 'cyl' }),
      bx([w / 2 - 22, 16, d / 2 - 22], [w / 2 + 22, h - 90, d / 2 + 22], steel, { shape: 'cyl' }),
      bx([w * 0.15, h * 0.28, d * 0.15], [w * 0.85, h * 0.28 + 14, d * 0.85], steel, { shape: 'cyl' }),
      bx([0, h - 90, 0], [w, h - 30, d], col, { shape: 'cyl' }),
      bx([w * 0.04, h - 30, d * 0.04], [w * 0.96, h, d * 0.96], '#4a4541', { shape: 'cyl' }));
  } else if (kind === 'carpet') {
    B.push(bx([0, 0, 0], [w, h, d], col), bx([w * 0.06, h, d * 0.06], [w * 0.94, h + 2, d * 0.94], '#d9b99f'));
  } else if (kind === 'pendant') {
    B.push(bx([w / 2 - 3, h * 0.36, d / 2 - 3], [w / 2 + 3, h, d / 2 + 3], dark),
      bx([0, h * 0.12, 0], [w, h * 0.36, d], col, { shape: 'cyl', glow: true }), bx([w * 0.3, 0, d * 0.3], [w * 0.7, h * 0.12, d * 0.7], '#fff6d8', { shape: 'cyl', glow: true }));
  } else if (kind === 'spot') {
    B.push(bx([0, 0, 0], [w, h, d], col, { shape: 'cyl', glow: true }));
  }
  return B;
}
function placeBoxes(parts, boxes, ox, oy, oz, group = 'app') {
  boxes.filter((b) => b.max.every((v, i) => v >= b.min[i])).forEach((b) => mk(parts, {
    name: 'جهاز', group, cat: 'wood', kind: 'visual', mat: 'obj', color: b.c, shape: b.shape, glow: b.glow,
    min: [ox + b.min[0], oy + b.min[1], oz + b.min[2]], max: [ox + b.max[0], oy + b.max[1], oz + b.max[2]]
  }));
}
export function newObject(P, lib, cx, cz) {
  const L = LIB[lib];
  const id = P.nobj || 1;
  P.nobj = id + 1;
  return { id, lib, w: L.w, h: L.h, d: L.d, x: cx, z: cz, y: L.top ? P.kitchen.ceilingH - L.h : (L.y || 0), ry: 0 };
}

// فتحة ضلفة ألوميتال: إطار (قائمين وعارضتين) + حشوة (زجاج/مراية أو خشب)
function aluDoor(parts, o) {
  const { x0, y0, zc, w, h, fw, infill, group, depth = 20, tag = 'ضلفة' } = o;
  const z0 = zc - depth / 2, z1 = zc + depth / 2;
  const base = { group, cat: 'alu', kind: 'alu', fam: 'frame', profile: `إطار ضلفة ${fw} مم` };
  mk(parts, { ...base, name: `${tag} - قائم`, min: [x0, y0, z0], max: [x0 + fw, y0 + h, z1] });
  mk(parts, { ...base, name: `${tag} - قائم`, min: [x0 + w - fw, y0, z0], max: [x0 + w, y0 + h, z1] });
  mk(parts, { ...base, name: `${tag} - عارضة`, min: [x0 + fw, y0, z0], max: [x0 + w - fw, y0 + fw, z1] });
  mk(parts, { ...base, name: `${tag} - عارضة`, min: [x0 + fw, y0 + h - fw, z0], max: [x0 + w - fw, y0 + h, z1] });
  const inf = INFILL[infill] || INFILL.mirror;
  const iw = w - 2 * fw + 18, ih = h - 2 * fw + 18;
  const ix0 = x0 + w / 2 - iw / 2, iy0 = y0 + h / 2 - ih / 2;
  const t = inf.t;
  if (inf.kind === 'glass') {
    mk(parts, {
      name: `حشوة ${tag}`, group, cat: 'alu', kind: 'glass', mat: inf.n,
      min: [ix0, iy0, zc - t / 2], max: [ix0 + iw, iy0 + ih, zc + t / 2], role: infill
    });
  } else {
    mk(parts, {
      ...sheet(`حشوة ${tag}`, group, `MDF ${t}`, [ix0, iy0, zc - t / 2], [ix0 + iw, iy0 + ih, zc + t / 2], [iw, ih, iw, ih]),
      cat: 'alu'
    });
  }
}

function genDressing(P, warn) {
  const d = P.dressing, w = P.wood, T = w.T, bt = w.backT;
  const { W, H, D } = d, pl = d.plinth;
  const parts = [], hw = { hinges: 0, slides: 0, brackets: 0 };
  const GR = 10, zIn = GR + bt;
  const Wi = W - 2 * T, Hi = H - pl - 2 * T;
  const MDF = `MDF ${T}`, FT = w.frontT > 0 ? w.frontT : T, MDFF = `MDF ${FT}`;
  const n = d.sections.length;
  const secW = (Wi - (n - 1) * T) / n;
  const tH = d.topH || 0, yc = H - T, yMain = tH ? yc - tH - T : yc;
  const bfin = d.backFinish || 'hdf';
  const half = (mode, y0, h) => (mode === 'none' ? null : mode === 'top' ? [y0 + h / 2 + 1.5, h / 2 - 1.5] : mode === 'bottom' ? [y0, h / 2 - 1.5] : [y0, h]);

  if (H > w.sheetL - 2 * w.trim) {
    warn.push({ lv: 'warn', msg: `ارتفاع الدولاب ${H} مم أطول من اللوح (${w.sheetL}). الجنب لازم يتقسم لقطعتين (ميزانين).` });
  }
  mk(parts, sheet('جنب', 'carcass', MDF, [0, 0, 0], [T, H, D], [H]));
  mk(parts, sheet('جنب', 'carcass', MDF, [W - T, 0, 0], [W, H, D], [H]));
  mk(parts, sheet('قاعدة', 'carcass', MDF, [T, pl, 0], [W - T, pl + T, D], [Wi]));
  mk(parts, sheet('سقف', 'carcass', MDF, [T, H - T, 0], [W - T, H, D], [Wi]));
  if (pl > 0) {
    mk(parts, sheet('سوكل', 'plinth', MDF, [T, 0, D - 68], [W - T, pl, D - 50], [Wi]));
  }

  // الضهر: يتقسم لألواح لو أكبر من اللوح
  const bx = Wi + 16, by = Hi + 16;
  const UL = w.sheetL - 2 * w.trim, UW = w.sheetW - 2 * w.trim;
  const o1x = Math.ceil(bx / UL), o1y = Math.ceil(by / UW);
  const o2x = Math.ceil(bx / UW), o2y = Math.ceil(by / UL);
  const [nx, ny] = o1x * o1y <= o2x * o2y ? [o1x, o1y] : [o2x, o2y];
  for (let i = 0; i < nx; i++) {
    for (let j = 0; j < ny; j++) {
      const x0 = T - 8 + (bx / nx) * i, y0 = pl + T - 8 + (by / ny) * j;
      mk(parts, sheet(nx * ny > 1 ? `ضهر ${i * ny + j + 1}/${nx * ny}` : 'ضهر', 'back', `HDF ${bt}`,
        [x0, y0, GR], [x0 + bx / nx, y0 + by / ny, zIn], []));
    }
  }

  // الفواصل
  for (let i = 1; i < n; i++) {
    const x = T + i * secW + (i - 1) * T;
    mk(parts, sheet('فاصل', 'carcass', MDF, [x, pl + T, zIn], [x + T, H - T, D], [Hi]));
  }

  // الأقسام
  d.sections.forEach((s, i) => {
    const i0 = parts.length;
    const sx0 = T + i * (secW + T), sx1 = sx0 + secW;
    const y0 = pl + T, y1 = yMain;
    let yBase = y0;
    let zS = zIn;
    if (tH) mk(parts, sheet('رف فاصل علوي', 'carcass', MDF, [sx0, yMain, zIn], [sx1, yMain + T, D - 20], [secW]));
    if (bfin === 'mirror' && s.type !== 'mirror' && s.type !== 'vanity') {
      mk(parts, { name: 'مراية ضهر', group: 'back', cat: 'wood', kind: 'glass', mat: INFILL.mirror.n, role: 'mirror', min: [sx0 + 10, y0, zIn], max: [sx1 - 10, y1, zIn + 5] });
      zS = zIn + 5;
    } else if (bfin === 'wood' && s.type !== 'mirror' && s.type !== 'vanity') {
      mk(parts, sheet('كسوة ضهر', 'back', 'MDF 12', [sx0 + 1, y0, zIn], [sx1 - 1, y1, zIn + 12], []));
      zS = zIn + 12;
    }
    if (secW < 300 || secW > 1000) {
      warn.push({ lv: 'warn', msg: `عرض القسم ${i + 1} (${Math.round(secW)} مم) خارج المعتاد (300 إلى 1000).`, mod: `sec:${i}` });
    }
    // أدراج
    let dr = s.drawers || 0;
    if (s.type === 'drawers') dr = Math.min(12, dr > 0 ? dr : Math.floor((y1 - y0) / 180));
    if (s.type === 'vanity') dr = 0;
    const SL = Math.max(250, Math.min(550, Math.floor((D - zIn - T - 20) / 50) * 50));
    const addDrawer = (yy, fh) => {
      const fw = secW - 3, bh = Math.max(60, fh - 77);
      mk(parts, sheet('واجهة درج', 'drawer', MDFF, [sx0 + 1.5, yy + 1.5, D], [sx1 - 1.5, yy + 1.5 + fh, D + FT], [fw, fh, fw, fh]));
      const zf = D - 4;
      mk(parts, sheet('جنب درج', 'drawer', 'MDF 16', [sx0 + 13, yy + 25, zf - SL], [sx0 + 29, yy + 25 + bh, zf], [bh]));
      mk(parts, sheet('جنب درج', 'drawer', 'MDF 16', [sx1 - 29, yy + 25, zf - SL], [sx1 - 13, yy + 25 + bh, zf], [bh]));
      mk(parts, sheet('ضهر درج', 'drawer', 'MDF 16', [sx0 + 29, yy + 25, zf - SL], [sx1 - 29, yy + 25 + bh, zf - SL + 16], []));
      mk(parts, sheet('قاع درج', 'drawer', 'HDF 8', [sx0 + 21, yy + 25, zf - SL + 8], [sx1 - 21, yy + 33, zf - 8], []));
      hw.slides += 1;
    };
    for (let k = 0; k < dr; k++) addDrawer(y0 + k * 180, 177);
    if (s.type !== 'drawers' && dr * 180 > Hi * 0.6) warn.push({ lv: 'warn', msg: `أدراج القسم ${i + 1} واخدة أكتر من 60٪ من الارتفاع.` });
    if (dr > 0 && secW - 26 > 900) warn.push({ lv: 'warn', msg: `درج عرضه ${Math.round(secW - 26)} مم تقيل. استخدم سكك مقواة.` });
    yBase = y0 + dr * 180;
    if (s.lockDrawer && s.type !== 'vanity' && s.type !== 'mirror') {
      addDrawer(yBase, 147);
      mk(parts, { name: 'قفل درج', group: 'hw', cat: 'alu', kind: 'visual', mat: 'obj', shape: 'cylz', color: '#c9a24a', min: [(sx0 + sx1) / 2 - 8, yBase + 67, D + T], max: [(sx0 + sx1) / 2 + 8, yBase + 83, D + T + 6] });
      yBase += 150;
    }

    const shelfBoard = (y, label) => {
      if (s.glassShelf) {
        mk(parts, { name: 'رف زجاج', group: 'carcass', cat: 'wood', kind: 'glass', mat: 'زجاج 8 مم', role: 'glass', min: [sx0 + 1, y, zS], max: [sx1 - 1, y + 8, D - 20] });
        return;
      }
      const p = mk(parts, sheet(label || 'رف', 'carcass', MDF, [sx0 + 1, y, zS], [sx1 - 1, y + T, D - 20], [secW - 2]));
      if (secW - 2 > 800) {
        p.flag = true;
        warn.push({ lv: 'warn', msg: `رف عرضه ${Math.round(secW - 2)} مم ممكن يتقوس. اعمل سناد أو قلل العرض عن 800.`, mod: `sec:${i}` });
      }
    };
    const rod = (y) => {
      mk(parts, {
        name: 'سيخ شماعة بيضاوي', group: 'hw', cat: 'alu', kind: 'alu', fam: 'rod', profile: 'سيخ شماعة 30×15',
        min: [sx0 + 2, y - 15, (zS + D - 20) / 2 - 7.5], max: [sx1 - 2, y + 15, (zS + D - 20) / 2 + 7.5]
      });
      hw.brackets += 2;
    };

    if (s.type === 'shelves' || s.type === 'shoes') {
      const cnt = s.type === 'shoes' ? Math.max(1, Math.floor((y1 - yBase) / 180) - 1) : (s.shelves || 0);
      const gap = (y1 - yBase) / (cnt + 1);
      for (let k = 1; k <= cnt; k++) shelfBoard(yBase + gap * k - T / 2);
    } else if (s.type === 'hang') {
      const topShelfY = y1 - 300;
      const hasShelf = topShelfY - yBase > 1000;
      if (hasShelf) shelfBoard(topShelfY - T, 'رف علوي');
      const ry = (hasShelf ? topShelfY - T : y1) - 80;
      rod(ry);
      if (ry - yBase < 900) warn.push({ lv: 'warn', msg: `قسم ${i + 1}: مسافة التعليق ${Math.round(ry - yBase)} مم قليلة. تكفي للقمصان بس.` });
    } else if (s.type === 'hang2') {
      const r1 = y1 - 80, r2 = r1 - 1050;
      rod(r1);
      if (r2 < yBase + 850) {
        warn.push({ lv: 'warn', msg: `قسم ${i + 1}: الارتفاع مش كفاية لشماعتين فوق بعض.` });
      } else {
        rod(r2);
      }
    }
    if (s.type === 'pants') {
      const yt = y1 - 120, cnt2 = Math.max(3, Math.floor((D - zS - 140) / 70));
      mk(parts, sheet('جنب سحب سيخ بنطلون', 'carcass', 'MDF 16', [sx0 + 16, yt - 40, zS + 60], [sx0 + 32, yt + 40, D - 30], [D - zS - 90]));
      mk(parts, sheet('جنب سحب سيخ بنطلون', 'carcass', 'MDF 16', [sx1 - 32, yt - 40, zS + 60], [sx1 - 16, yt + 40, D - 30], [D - zS - 90]));
      for (let q = 0; q < cnt2; q++) {
        const zz = zS + 90 + q * 70;
        mk(parts, { name: 'سيخ بنطلون', group: 'hw', cat: 'alu', kind: 'alu', fam: 'rod', profile: 'سيخ بنطلون 12 مم', min: [sx0 + 32, yt - 6, zz - 6], max: [sx1 - 32, yt + 6, zz + 6] });
      }
      hw.slides += 1;
    }
    if (s.led) {
      const led = { group: 'hw', cat: 'alu', kind: 'alu', fam: 'led', profile: 'قطاع إضاءة LED', glow: true, color: '#ffe2a0' };
      mk(parts, { ...led, name: 'قطاع LED داخلي', min: [sx0 + 30, y1 - 14, zS + 30], max: [sx1 - 30, y1, zS + 44] });
      mk(parts, { ...led, name: 'قطاع LED داخلي', min: [sx0 + 2, yBase, D - 45], max: [sx0 + 16, y1, D - 31] });
      mk(parts, { ...led, name: 'قطاع LED داخلي', min: [sx1 - 16, yBase, D - 45], max: [sx1 - 2, y1, D - 31] });
    }
    if (s.type === 'mirror') {
      mk(parts, { name: 'مراية طول كامل', group: 'back', cat: 'wood', kind: 'glass', mat: INFILL.mirror.n, role: 'mirror', min: [sx0 + 20, yBase + 20, zIn], max: [sx1 - 20, y1 - 20, zIn + 5] });
    } else if (s.type === 'vanity') {
      const tbl = Math.max(600, Math.min(900, s.tableH || 750));
      mk(parts, sheet('سطح تسريحة', 'carcass', MDF, [sx0 + 1, tbl, zIn], [sx1 - 1, tbl + T, D], [secW - 2, D - zIn, secW - 2, D - zIn]));
      const vd = Math.min(2, s.drawers || 0);
      for (let k = 0; k < vd; k++) addDrawer(tbl - (k + 1) * 150, 147);
      const my0 = tbl + T + 120, my1 = Math.min(y1 - 160, tbl + T + 1300);
      if (my1 - my0 > 300) {
        mk(parts, { name: 'مراية تسريحة', group: 'back', cat: 'wood', kind: 'glass', mat: INFILL.mirror.n, role: 'mirror', min: [sx0 + 40, my0, zIn], max: [sx1 - 40, my1, zIn + 5] });
        const led = { group: 'hw', cat: 'alu', kind: 'alu', fam: 'led', profile: 'قطاع إضاءة LED', glow: true, color: '#ffe2a0' };
        mk(parts, { ...led, name: 'قطاع LED مراية', min: [sx0 + 40, my1, zIn + 5], max: [sx1 - 40, my1 + 14, zIn + 25] });
        mk(parts, { ...led, name: 'قطاع LED مراية', min: [sx0 + 26, my0, zIn + 5], max: [sx0 + 40, my1, zIn + 25] });
        mk(parts, { ...led, name: 'قطاع LED مراية', min: [sx1 - 40, my0, zIn + 5], max: [sx1 - 26, my1, zIn + 25] });
      }
      if (secW < 600) warn.push({ lv: 'warn', msg: `عرض التسريحة (قسم ${i + 1}) ${Math.round(secW)} مم. الأفضل 600 مم أو أكتر.` });
    }
    if (D < 500 && (s.type === 'hang' || s.type === 'hang2')) {
      warn.push({ lv: 'warn', msg: `عمق ${D} مم قليل للشماعة (المطلوب 500 على الأقل).`, mod: `sec:${i}` });
    }
    for (let q = i0; q < parts.length; q++) parts[q].mod = `sec:${i}`;
  });

  // الضلف
  const dd = d.doors;
  const hingedLeaves = (bounds, yb0, hh0, modeOf, label) => {
    for (let i = 0; i < n; i++) {
      const bx2 = half(modeOf(i), yb0, hh0);
      if (!bx2) continue;
      const [yb, hh] = bx2;
      const span = bounds[i + 1] - bounds[i];
      const leaves = span > 650 ? 2 : 1;
      const lw = (span - 3 - (leaves - 1) * 3) / leaves;
      for (let k = 0; k < leaves; k++) {
        const x0 = bounds[i] + 1.5 + k * (lw + 3);
        const p = mk(parts, sheet(label, 'door', MDFF, [x0, yb, D + 1], [x0 + lw, yb + hh, D + 1 + FT], [lw, hh, lw, hh], { ax: [lw, hh], ops: cupOps(hh, false) }));
        hw.hinges += hingesFor(hh);
        if (lw > 600) { p.flag = true; warn.push({ lv: 'warn', msg: `ضلفة عرضها ${Math.round(lw)} مم أعرض من 600. الأفضل ضلفتين.` }); }
        if (hh > 2000) { p.flag = true; warn.push({ lv: 'warn', msg: `ضلفة ارتفاعها ${Math.round(hh)} مم. فكّر في تقسيمها لضلفتين فوق بعض.` }); }
        if (dd.handle && hh > 500) {
          const hx = k === 0 && leaves === 2 ? x0 + lw - 22 : x0 + 4;
          const hy = modeOf(i) === 'top' ? yb + 60 : yb + 300;
          mk(parts, {
            name: 'هاند G', group: 'door', cat: 'alu', kind: 'alu', fam: 'handle', profile: 'هاند G ألوميتال',
            min: [hx, hy, D + 1 + FT], max: [hx + 18, hy + Math.max(100, Math.min(hh - 400, 1200)), D + 1 + FT + 14]
          });
        }
      }
    }
  };
  const bnds = [0];
  for (let i = 1; i < n; i++) bnds.push(T + i * secW + (i - 1) * T + T / 2);
  bnds.push(W);
  const slidingRun = (xa, xb, nD, modes) => {
    const fw = dd.fw;
    const dw = ((xb - xa) + (nD - 1) * 30) / nD;
    const dh = yMain - (pl + T) - 35;
    if (dw > 1200) {
      warn.push({ lv: 'warn', msg: `ضلفة السحاب عرضها ${Math.round(dw)} مم. زوّد عدد الضلف عشان متبقاش تقيلة.` });
    }
    const y0 = pl + T + 12;
    for (let k = 0; k < nD; k++) {
      const bx2 = half((modes && modes[k]) || 'full', y0, dh);
      if (!bx2) continue;
      const x0 = xa + k * (dw - 30);
      const zc = D - 14 - 22 * (nD - 1 - k);
      aluDoor(parts, { x0, y0: bx2[0], zc, w: dw, h: bx2[1], fw, infill: dd.infill, group: 'sdoor', tag: `ضلفة ${k + 1}` });
    }
    const zmid = D - 14 - 11 * (nD - 1);
    const zlen = 22 * nD + 6;
    mk(parts, {
      name: 'مجرى علوي', group: 'hw', cat: 'alu', kind: 'alu', fam: 'track', profile: `مجرى علوي ${nD} ضلفة`,
      min: [xa, yMain - 22, zmid - zlen / 2], max: [xb, yMain, zmid + zlen / 2]
    });
    mk(parts, {
      name: 'مجرى سفلي', group: 'hw', cat: 'alu', kind: 'alu', fam: 'track', profile: `مجرى سفلي ${nD} ضلفة`,
      min: [xa, pl + T, zmid - zlen / 2], max: [xb, pl + T + 12, zmid + zlen / 2]
    });
  };
  if (dd.kind === 'sliding') {
    slidingRun(T, W - T, dd.n, dd.modes);
  } else if (dd.kind === 'mixed') {
    let i = 0;
    while (i < n) {
      if (d.sections[i].door === 'slide') {
        let j = i;
        while (j + 1 < n && d.sections[j + 1].door === 'slide') j++;
        const xa = T + i * (secW + T), xb = T + j * (secW + T) + secW;
        slidingRun(xa, xb, Math.max(2, Math.ceil((xb - xa) / 900)), null);
        i = j + 1;
      } else i++;
    }
    const ytopM = tH ? yMain + T / 2 - 1.5 : H - 1.5;
    hingedLeaves(bnds, pl + 1.5, ytopM - (pl + 1.5), (i2) => (d.sections[i2].door === 'slide' ? 'none' : (d.sections[i2].door || 'full')), 'ضلفة');
  } else if (dd.kind === 'hinged') {
    const ytop = tH ? yMain + T / 2 - 1.5 : H - 1.5;
    hingedLeaves(bnds, pl + 1.5, ytop - (pl + 1.5), (i) => d.sections[i].door || 'full', 'ضلفة');
  }
  if (tH > 0) {
    if (tH < 250) warn.push({ lv: 'warn', msg: `ارتفاع الجزء العلوي ${tH} مم قليل. الأفضل 300 مم أو أكتر.` });
    const yt = yMain + T / 2 + 1.5;
    hingedLeaves(bnds, yt, H - 1.5 - yt, () => 'full', 'ضلفة علوية');
  }
  const sm = d.sideMirror || 'none';
  const sideM = (x0, x1) => mk(parts, { name: 'مراية جنب', group: 'back', cat: 'wood', kind: 'glass', mat: INFILL.mirror.n, role: 'mirror', min: [x0, pl + 40, 40], max: [x1, H - 40, D - 40] });
  if (sm === 'left' || sm === 'both') sideM(-5, 0);
  if (sm === 'right' || sm === 'both') sideM(W, W + 5);
  let depthExtra = 0;
  if (d.wing && d.wing.on) {
    const wl = Math.max(600, d.wing.len || 1200), s0 = parts.length, Wi2 = wl - 2 * T;
    depthExtra = wl;
    mk(parts, sheet('جنب', 'carcass', MDF, [0, 0, 0], [T, H, D], [H]));
    mk(parts, sheet('جنب', 'carcass', MDF, [wl - T, 0, 0], [wl, H, D], [H]));
    mk(parts, sheet('قاعدة', 'carcass', MDF, [T, pl, 0], [wl - T, pl + T, D], [Wi2]));
    mk(parts, sheet('سقف', 'carcass', MDF, [T, H - T, 0], [wl - T, H, D], [Wi2]));
    if (pl > 0) mk(parts, sheet('سوكل', 'plinth', MDF, [T, 0, D - 68], [wl - T, pl, D - 50], [Wi2]));
    mk(parts, sheet('ضهر ركنة', 'back', `HDF ${bt}`, [T - 8, pl + T - 8, GR], [wl - T + 8, H - T + 8, zIn], []));
    mk(parts, sheet('رف علوي', 'carcass', MDF, [T, H - T - 300, zIn], [wl - T, H - 300, D - 20], [Wi2]));
    mk(parts, { name: 'سيخ شماعة بيضاوي', group: 'hw', cat: 'alu', kind: 'alu', fam: 'rod', profile: 'سيخ شماعة 30×15', min: [T + 2, H - T - 380, (zIn + D - 20) / 2 - 7.5], max: [wl - T - 2, H - T - 350, (zIn + D - 20) / 2 + 7.5] });
    hw.brackets += 2;
    const nl = Math.ceil(wl / 600), lw2 = (wl - 3 - (nl - 1) * 3) / nl, lh2 = H - pl - 3;
    for (let k = 0; k < nl; k++) {
      const x0 = 1.5 + k * (lw2 + 3);
      mk(parts, sheet('ضلفة', 'door', MDFF, [x0, pl + 1.5, D + 1], [x0 + lw2, pl + 1.5 + lh2, D + 1 + FT], [lw2, lh2, lw2, lh2], { ax: [lw2, lh2], ops: cupOps(lh2, false) }));
      hw.hinges += hingesFor(lh2);
    }
    xform(parts, s0, { dx: D, dz: -W, ry: -90, px: 0, pz: 0 });
  }
  // أي قطعة مش تابعة لقسم: الضلف بتتحدد لوحدها (كليك مش بيحدد الدولاب)، والباقي بيتحدد مع الدولاب كله
  parts.forEach((p) => { if (!p.mod) p.mod = (p.group === 'door' || p.group === 'sdoor') ? 'dress:d' : 'dress:0'; });
  // الدولاب كله عنصر واحد ممكن يتحدد ويتحرك ويتدور (القطع اللي مش تابعة لقسم بتتحدد معاه)
  parts.forEach((p) => { if (!p.mod) p.mod = 'dress:0'; });
  const dx = d.dx || 0, dy = d.dy || 0, dz = d.dz || 0, dry = d.ry || 0;
  if (dx || dy || dz || dry) xform(parts, 0, { dx, dy, dz, ry: dry, px: W / 2 + dx, pz: D / 2 + dz });
  return { parts, hw, mods: { 'dress:0': { x: W / 2 + dx, y: H / 2 + dy, z: D / 2 + dz, ry: dry } }, bounds: { w: W, h: H, d: D + depthExtra } };
}

// وحدة زاوية L (سفلية أو علوية): نفس مولّد الوحدة المرسومة، بشكل L مقاسه عرض x عرض وسُمك الذراع = عمق الوحدات
function genCorner(P, parts, hw, o) {
  const k = P.kitchen, cw = o.w, a = Math.min(cw - 100, o.row === 'wall' ? k.wallD : k.depth), mirror = o.kind === 'cornerR' || o.kind === 'cornerWR';
  let pts = [[0, 0], [cw, 0], [cw, a], [a, a], [a, cw], [0, cw]].map((p) => [mirror ? cw - p[0] : p[0], p[1]]);
  pts = pts.map((p) => [p[0] - cw / 2, p[1] - cw / 2]);
  const ob = { id: null, lib: 'custom', x: o.x0 + cw / 2, z: cw / 2, y: o.y0, h: o.h, ry: 0, c: { pts, bul: [0, 0, 0, 0, 0, 0], et: ['side', 'side', 'door', 'door', 'side', 'side'], shelves: o.shelves != null ? o.shelves : 1, counter: o.row !== 'wall', counterT: k.counterT, carousel: !!o.car && o.row !== 'wall', kind: 'base' } };
  const s = parts.length;
  genCustom(P, ob, parts, {}, hw);
  for (let i = s; i < parts.length; i++) parts[i].mod = o.mod;
}

function cabinet(P, parts, hw, warn, o) {
  const k = P.kitchen, w = P.wood, bt = w.backT;
  const alu = k.system === 'alu';
  const T = alu ? 12 : w.T;
  const { x0, w: cw, kind, y0, h, d, row, mod } = o;
  const GR = 10, zIn = GR + bt, Wi = cw - 2 * T, yT = y0 + h, MDF = `MDF ${T}`, FT = w.frontT > 0 ? w.frontT : T, MDFF = `MDF ${FT}`;
  const wr = (msg) => warn.push({ lv: 'warn', msg, mod });
  const spec = APPL[kind];
  if (/^corner/.test(kind)) { genCorner(P, parts, hw, o); return; }
  if (spec) { placeBoxes(parts, applBoxes(kind, cw, h, d, spec.c), x0, y0, 0); return; }
  const ledU = !!o.ledUnder, ledI = !!o.ledInside, spots = o.spots || 0, dep = d - zIn;
  const bottomOps = [], topOps = [];
  if (ledU) bottomOps.push({ t: 'groove', u: 30, v: 30, l: Wi - 60, w: 12, d: 8, note: 'فرزة شريط LED (الوجه السفلي)' });
  for (let i = 0; i < spots; i++) bottomOps.push({ t: 'hole', u: Math.round((Wi * (i + 1)) / (spots + 1)), v: Math.min(120, Math.round(dep / 3)), dia: 55, d: T + 1, note: 'ثقب سبوت' });
  if (ledU || spots > 0) bottomOps.push({ t: 'hole', u: 40, v: dep - 40, dia: 10, d: T + 1, note: 'ثقب سلك' });
  if (ledI && row === 'wall') topOps.push({ t: 'groove', u: 30, v: 40, l: Wi - 60, w: 12, d: 8, note: 'فرزة شريط LED داخل الوحدة (الوجه السفلي للسقف)' });

  mk(parts, sheet('جنب', 'carcass', MDF, [x0, y0, 0], [x0 + T, yT, d], [h]));
  mk(parts, sheet('جنب', 'carcass', MDF, [x0 + cw - T, y0, 0], [x0 + cw, yT, d], [h]));
  mk(parts, sheet('قاعدة', 'carcass', MDF, [x0 + T, y0, zIn], [x0 + cw - T, y0 + T, d], [Wi], { ax: [Wi, dep], ops: bottomOps }));
  if (row === 'wall') {
    mk(parts, sheet('سقف', 'carcass', MDF, [x0 + T, yT - T, zIn], [x0 + cw - T, yT, d], [Wi], { ax: [Wi, dep], ops: topOps }));
  } else {
    mk(parts, sheet('رباط أمامي', 'carcass', MDF, [x0 + T, yT - T, d - 100], [x0 + cw - T, yT, d], [Wi]));
    mk(parts, sheet('رباط خلفي', 'carcass', MDF, [x0 + T, yT - T, zIn], [x0 + cw - T, yT, zIn + 100], []));
  }
  mk(parts, sheet('ضهر', 'back', `HDF ${bt}`, [x0 + T - 8, y0 + T - 8, GR], [x0 + cw - T + 8, yT - T + 8, zIn], []));

  if (alu) {
    // هيكل ألوميتال: 4 قوائم + 8 روابط حوالين الصندوق
    const pf = 25, pr = { group: 'carcass', cat: 'alu', kind: 'alu', fam: 'carcass', profile: 'قطاع هيكل 25×25' };
    for (const px of [x0 - 0.5, x0 + cw - pf + 0.5]) {
      for (const pz of [-0.5, d - pf + 0.5]) {
        mk(parts, { ...pr, name: 'قائم هيكل', min: [px, y0 - 0.5, pz], max: [px + pf, yT + 0.5, pz + pf] });
      }
    }
    for (const yy of [y0 - 0.5, yT - pf + 0.5]) {
      for (const pz of [-0.5, d - pf + 0.5]) {
        mk(parts, { ...pr, name: 'رباط عرضي', min: [x0 + pf, yy, pz], max: [x0 + cw - pf, yy + pf, pz + pf] });
      }
      for (const px of [x0 - 0.5, x0 + cw - pf + 0.5]) {
        mk(parts, { ...pr, name: 'رباط عمق', min: [px, yy, pf], max: [px + pf, yy + pf, d - pf] });
      }
    }
  }

  const innerTop = row === 'wall' ? yT - T : yT;
  const SL = Math.max(250, Math.min(550, Math.floor((d - zIn - T - 20) / 50) * 50));
  const hs = k.hstyle || (k.handle ? 'G' : 'none'), hcol = k.hcolor || '#b9bcc0', hpos = k.hpos || 'auto';
  const addKnobBar = (cx, cy, vertical, grp, zf) => {
    if (hs === 'bar') {
      const L2 = 160, W2 = 12;
      mk(parts, { name: 'مقبض بار', group: grp, cat: 'wood', kind: 'visual', mat: 'obj', color: hcol,
        min: vertical ? [cx - W2 / 2, cy - L2 / 2, zf] : [cx - L2 / 2, cy - W2 / 2, zf], max: vertical ? [cx + W2 / 2, cy + L2 / 2, zf + 26] : [cx + L2 / 2, cy + W2 / 2, zf + 26] });
      hw.handles = (hw.handles || 0) + 1; hw.handleKey = 'acc:bar128';
    } else if (hs === 'knob') {
      mk(parts, { name: 'نوب', group: grp, cat: 'wood', kind: 'visual', mat: 'obj', color: hcol, shape: 'cylz', min: [cx - 15, cy - 15, zf], max: [cx + 15, cy + 15, zf + 24] });
      hw.handles = (hw.handles || 0) + 1; hw.handleKey = 'acc:knob';
    }
  };
  const addDrawer = (yy, fh) => {
    if (alu) {
      aluDoor(parts, { x0: x0 + 1.5, y0: yy, zc: d + 11, w: cw - 3, h: fh, fw: 25, infill: k.aluInfill || 'board', group: 'drawer', depth: 20, tag: 'واجهة درج' });
    } else {
      mk(parts, sheet('واجهة درج', 'drawer', MDFF, [x0 + 1.5, yy, d + 1], [x0 + cw - 1.5, yy + fh, d + 1 + FT], [cw - 3, fh, cw - 3, fh]));
    }
    const bh = Math.max(40, Math.min(150, fh - 60)), zf = d - 4, by = yy + 25;
    mk(parts, sheet('جنب درج', 'drawer', 'MDF 16', [x0 + T + 13, by, zf - SL], [x0 + T + 29, by + bh, zf], [bh]));
    mk(parts, sheet('جنب درج', 'drawer', 'MDF 16', [x0 + cw - T - 29, by, zf - SL], [x0 + cw - T - 13, by + bh, zf], [bh]));
    mk(parts, sheet('ضهر درج', 'drawer', 'MDF 16', [x0 + T + 29, by, zf - SL], [x0 + cw - T - 29, by + bh, zf - SL + 16], []));
    mk(parts, sheet('قاع درج', 'drawer', 'HDF 8', [x0 + T + 21, by, zf - SL + 8], [x0 + cw - T - 21, by + 8, zf - 8], []));
    hw.slides += 1;
    if (hs === 'bar' || hs === 'knob') addKnobBar(x0 + cw / 2, hpos === 'top' ? yy + fh - 40 : hpos === 'bottom' ? yy + 40 : yy + fh / 2, false, 'drawer', d + 1 + FT);
    if (hs === 'G') {
      mk(parts, {
        name: 'هاند G', group: 'drawer', cat: 'alu', kind: 'alu', fam: 'handle', profile: 'هاند G ألوميتال',
        min: [x0 + 10, yy + fh - 24, d + 1 + FT], max: [x0 + cw - 10, yy + fh, d + 1 + FT + 14]
      });
    }
  };
  const shelvesIn = (yb, yt2, n) => {
    const g = (yt2 - yb) / (n + 1);
    for (let q = 1; q <= n; q++) {
      const y = yb + g * q - T / 2;
      const p = mk(parts, sheet('رف', 'carcass', MDF, [x0 + T + 1, y, zIn], [x0 + cw - T - 1, y + T, d - 20], [Wi - 2]));
      if (Wi - 2 > 800) { p.flag = true; wr(`رف عرضه ${Wi - 2} مم ممكن يتقوس.`); }
    }
  };
  const board = (y) => mk(parts, sheet('رف ثابت', 'carcass', MDF, [x0 + T, y, zIn], [x0 + cw - T, y + T, d - 10], [Wi]));
  const leafRow = (yb, hh, glassRow, handleAt) => {
    const leaves = o.single ? 1 : cw > 600 ? 2 : 1;
    const lw = (cw - 3 - (leaves - 1) * 3) / leaves, lh = hh - 3;
    for (let q = 0; q < leaves; q++) {
      const lx = x0 + 1.5 + q * (lw + 3);
      const s0 = parts.length;
      if (glassRow || alu) {
        aluDoor(parts, {
          x0: lx, y0: yb + 1.5, zc: d + 11, w: lw, h: lh, fw: 25,
          infill: glassRow ? 'glass' : (k.aluInfill || 'board'), group: 'door', depth: 20,
          tag: glassRow ? 'ضلفة زجاج' : 'ضلفة'
        });
      } else {
        mk(parts, sheet('ضلفة', 'door', MDFF, [lx, yb + 1.5, d + 1], [lx + lw, yb + 1.5 + lh, d + 1 + FT], [lw, lh, lw, lh], { ax: [lw, lh], ops: cupOps(lh, o.up) }));
      }
      const atBottom = hpos === 'bottom' ? true : hpos === 'top' ? false : handleAt ? handleAt === 'bottom' : row === 'wall';
      if ((hs === 'bar' || hs === 'knob') && !glassRow) {
        const rightHinge = leaves === 2 && q === 1;
        const hx2 = rightHinge ? lx + 30 : lx + lw - 30;
        const hy2 = hpos === 'mid' ? yb + 1.5 + lh / 2 : atBottom ? yb + 1.5 + 110 : yb + 1.5 + lh - 110;
        addKnobBar(hx2, hy2, true, 'door', d + 1 + FT);
      }
      if (hs === 'G' && !glassRow) {
        const hy = atBottom ? yb + 1.5 : yb + 1.5 + lh - 24;
        mk(parts, {
          name: 'هاند G', group: 'door', cat: 'alu', kind: 'alu', fam: 'handle', profile: 'هاند G ألوميتال',
          min: [lx + 10, hy, d + 1 + FT], max: [lx + lw - 10, hy + 24, d + 1 + FT + 14]
        });
      }
      if (!o.up) { const rh = leaves === 2 && q === 1; for (let z = s0; z < parts.length; z++) parts[z].hg = { x: rh ? lx + lw : lx, z: d + 1 + FT / 2, s: rh ? 1 : -1 }; }
      if (o.up) { hw.hinges += 2; hw.lifts = (hw.lifts || 0) + 1; } else hw.hinges += hingesFor(lh);
      if (o.up) { if (lw > 1200) wr(`ضلفة بتفتح لفوق عرضها ${Math.round(lw)} مم. الأقصى المعتاد 1200.`); }
      else if (lw > 600) wr(`ضلفة عرضها ${Math.round(lw)} مم أعرض من 600.`);
    }
  };
  const DR = { drawers: [0.28, 0.28, 0.44], drawers2: [0.5, 0.5], drawers4: [0.25, 0.25, 0.25, 0.25] };
  if (DR[kind]) {
    const fr = DR[kind], n = fr.length, hh = h - 3 * n;
    let yy = y0 + 1.5, used = 0;
    fr.forEach((f, q) => { const fh = q === n - 1 ? hh - used : Math.round(hh * f); used += fh; addDrawer(yy, fh); yy += fh + 3; });
  } else if (kind === 'drawdoor') {
    const dh = Math.min(220, Math.round(h * 0.28)), db = h - dh - 3;
    addDrawer(y0 + h - 1.5 - dh, dh);
    shelvesIn(y0 + T, y0 + db, 1);
    leafRow(y0, db, false);
  } else if (kind === 'microbox') {
    placeBoxes(parts, applBoxes('microwave', Wi - 4, Math.max(100, Math.min(h - 2 * T - 10, 320)), Math.min(400, d - zIn - 20), '#c9ccd0'), x0 + T + 2, y0 + T + 5, 40);
  } else if (kind === 'open') {
    shelvesIn(y0 + T, innerTop, Math.max(1, Math.round(h / 350) - 1));
  } else if (kind === 'pantry') {
    const hl = Math.round(Math.min(h * 0.4, 1000)), y1 = yT - T;
    board(y0 + hl - T / 2);
    shelvesIn(y0 + T, y0 + hl - T / 2, 1);
    shelvesIn(y0 + hl + T / 2, y1, Math.max(2, Math.round((h - hl) / 400) - 1));
    leafRow(y0, hl, false, 'top');
    leafRow(y0 + hl, h - hl, false, 'bottom');
  } else if (kind === 'ovencol') {
    const hb = Math.min(360, Math.round(h * 0.2)), ho = 600, hm = 390;
    const yA = y0 + hb, yB = yA + T + ho, yC = yB + T + hm, y1 = yT - T;
    addDrawer(y0 + 1.5, hb - 3);
    board(yA); board(yB); board(yC);
    placeBoxes(parts, applBoxes('oven', Wi - 4, ho - 10, 540, '#d9d5cd'), x0 + T + 2, yA + T + 5, 40);
    placeBoxes(parts, applBoxes('microwave', Wi - 4, hm - 10, 400, '#c9ccd0'), x0 + T + 2, yB + T + 5, 40);
    if (yT - (yC + T) < 250) wr('ارتفاع عمود الفرن قليل: مفيش مكان للضلفة العلوية. زوّد الارتفاع.');
    else { shelvesIn(yC + T, y1, Math.max(1, Math.round((yT - yC) / 450) - 1)); leafRow(yC + T, yT - yC - T, false, 'bottom'); }
  } else {
    const shelves = kind === 'sink' ? 0 : h < 900 ? 1 : Math.max(2, Math.round(h / 380) - 1);
    shelvesIn(y0 + T, innerTop, shelves);
    leafRow(y0, h, kind === 'glass');
  }
  if (ledI) {
    mk(parts, {
      name: 'قطاع LED داخل الوحدة', group: 'hw', cat: 'alu', kind: 'alu', fam: 'led', profile: 'قطاع إضاءة LED', glow: true, color: '#ffe2a0',
      min: [x0 + T + 10, yT - T - 10, d - 50], max: [x0 + cw - T - 10, yT - T, d - 30]
    });
  }
  if (ledU) {
    mk(parts, {
      name: 'قطاع LED', group: 'hw', cat: 'alu', kind: 'alu', fam: 'led', profile: 'قطاع إضاءة LED', glow: true, color: '#ffe2a0',
      min: [x0 + 10, y0 - 8, d - 40], max: [x0 + cw - 10, y0, d - 20]
    });
  }
  for (let i = 0; i < spots; i++) {
    const cx = x0 + T + Math.round((Wi * (i + 1)) / (spots + 1)), cz = d - Math.min(120, Math.round(dep / 3));
    mk(parts, { name: 'سبوت', group: 'hw', cat: 'alu', kind: 'visual', mat: 'obj', shape: 'cyl', glow: true, color: '#fff3cf', min: [cx - 32, y0 - 8, cz - 32], max: [cx + 32, y0, cz + 32] });
  }
  if (row === 'base' && y0 > 40) hw.legs = (hw.legs || 0) + (cw > 800 ? 5 : 4);
}

// إزاحة ثم دوران (حوالين المحور الرأسي) لكل القطع من الفهرس s
function xform(parts, s, o) {
  const a = ((o.ry || 0) * Math.PI) / 180, c = Math.cos(a), sn = Math.sin(a);
  for (let q = s; q < parts.length; q++) {
    const p = parts[q];
    let x = p.pos[0] + (o.dx || 0), y = p.pos[1] + (o.dy || 0), z = p.pos[2] + (o.dz || 0);
    if (a) {
      const rx = x - o.px, rz = z - o.pz;
      x = o.px + rx * c + rz * sn;
      z = o.pz - rx * sn + rz * c;
      p.rot = (p.rot || 0) + a;
    }
    p.pos = [x, y, z];
    if (p.hg) {
      let hx = p.hg.x + (o.dx || 0), hz = p.hg.z + (o.dz || 0);
      if (a) { const rx = hx - o.px, rz = hz - o.pz; hx = o.px + rx * c + rz * sn; hz = o.pz - rx * sn + rz * c; }
      p.hg = { x: hx, z: hz, s: p.hg.s };
    }
    if (o.mod !== undefined) p.mod = o.mod;
  }
}

function genKitchen(P, warn) {
  const k = P.kitchen, T = k.system === 'alu' ? 12 : P.wood.T;
  // الأجنحة والجزيرة: مواضع الوحدات بتتحسب بالتتابع من عرض كل وحدة (تغيير العرض بيزحزح اللي بعدها)
  const chain = (list) => {
    const g = {};
    list.forEach((u) => {
      if (!(u.abs && u.chain)) return;
      const c = g[u.grp] = g[u.grp] || { cum: 0, s0: u.chain.s0 };
      c.cum += u.gap || 0;
      const center = c.s0 + c.cum + u.w / 2;
      if (u.chain.axis === 'z') u.abs.z = center; else u.abs.x = center;
      c.cum += u.w;
    });
  };
  chain(k.base); chain(k.wall);
  const parts = [], hw = { hinges: 0, slides: 0, legs: 0, brackets: 0, lifts: 0 };
  const mods = {};
  let maxTop = 0, maxD = 0;
  const baseTop = k.plinth + k.baseH;

  let x = 0;
  const runs = [];
  let run = null;
  k.base.forEach((u, i) => {
    if (u.gap && !u.abs) { x += u.gap; run = null; }
    const ax = u.abs ? 0 : x;
    const sp = APPL[u.k];
    const h = u.h != null ? u.h : sp ? sp.h : k.baseH, d = u.d != null ? u.d : sp ? sp.d : /^corner/.test(u.k) ? u.w : k.depth, y0 = u.y != null ? u.y : sp ? 0 : k.plinth;
    const kind = u.k;
    const s = parts.length;
    cabinet(P, parts, hw, warn, { row: 'base', x0: ax, w: u.w, kind, y0, h, d, mod: `base:${i}`, car: !!u.car, shelves: u.shv });
    if (kind === 'sink') {
      // حوض ستانلس + خلاط (شكل بس، فوق الرخامة)
      const top = baseTop + k.counterT, bw = Math.min(u.w - 120, 760), bd = Math.min(d - 200, 400), cx = ax + u.w / 2, z0 = Math.max(90, (d - bd) / 2 + 20);
      const sk = { group: 'counter', cat: 'wood', kind: 'visual', mat: 'obj' };
      mk(parts, { ...sk, name: 'حوض ستانلس', color: '#aeb4ba', min: [cx - bw / 2, top, z0], max: [cx + bw / 2, top + 4, z0 + bd] });
      mk(parts, { ...sk, name: 'حوض ستانلس (قاع)', color: '#6e747a', min: [cx - bw / 2 + 25, top + 4, z0 + 25], max: [cx + bw / 2 - 25, top + 6, z0 + bd - 25] });
      mk(parts, { ...sk, name: 'خلاط', color: '#cfd3d6', min: [cx - 14, top, 25], max: [cx + 14, top + 260, 53] });
      mk(parts, { ...sk, name: 'خلاط (فوهة)', color: '#cfd3d6', min: [cx - 10, top + 235, 53], max: [cx + 10, top + 259, z0 + 90] });
    }
    const moved = !!(u.abs || u.dx || u.dy || u.dz || u.ry);
    const ctrOn = u.ctr !== undefined ? !!u.ctr : !!u.abs;
    if (moved && ctrOn && !sp && y0 + h <= baseTop + 1) {
      mk(parts, { name: 'رخامة (خارج الحساب)', group: 'counter', cat: 'wood', kind: 'visual', mat: 'counter', color: u.ctrColor || ctrCol(k), min: [ax, baseTop, -(u.ov || 0)], max: [ax + u.w, baseTop + k.counterT, d + 20] });
    }
    if (y0 > 40 && !/^corner/.test(kind)) {
      if (k.aluPlinth) {
        mk(parts, {
          name: 'سوكل ألوميتال', group: 'plinth', cat: 'alu', kind: 'alu', fam: 'plinth', profile: `سوكل ألوميتال ${y0} مم`,
          min: [ax, 0, d - 60], max: [ax + u.w, y0, d - 52]
        });
      } else {
        mk(parts, sheet('سوكل', 'plinth', `MDF ${T}`, [ax, 0, d - 70], [ax + u.w, y0, d - 52], [u.w]));
      }
    }
    const bcx = ax + u.w / 2, bcz = d / 2;
    const udx = (u.dx || 0) + (u.abs ? u.abs.x - u.w / 2 : 0), udz = (u.dz || 0) + (u.abs ? u.abs.z - d / 2 : 0);
    xform(parts, s, { dx: udx, dy: u.dy || 0, dz: udz, ry: u.ry || 0, px: bcx + udx, pz: bcz + udz, mod: `base:${i}` });
    mods[`base:${i}`] = { x: bcx + udx, y: y0 + h / 2 + (u.dy || 0), z: bcz + udz, ry: u.ry || 0 };
    maxTop = Math.max(maxTop, y0 + h + (u.dy || 0));
    maxD = Math.max(maxD, d + udz);
    const eligible = !/^corner/.test(kind) && !u.abs && y0 + h <= baseTop + 1 && !u.dx && !u.dy && !u.dz && !u.ry;
    if (eligible) {
      if (!run) { run = { a: x, b: x + u.w, d }; runs.push(run); } else { run.b = x + u.w; run.d = Math.max(run.d, d); }
    } else run = null;
    if (!u.abs) x += u.w;
  });
  const baseLen = x;
  runs.forEach((r) => {
    mk(parts, {
      name: 'رخامة (خارج الحساب)', group: 'counter', cat: 'wood', kind: 'visual', mat: 'counter',
      color: ctrCol(k), min: [r.a, baseTop, 0], max: [r.b, baseTop + k.counterT, r.d + 20]
    });
  });

  x = 0;
  k.wall.forEach((u, i) => {
    if (u.gap && !u.abs) x += u.gap;
    const ax = u.abs ? 0 : x;
    const sp = APPL[u.k];
    const h = u.h != null ? u.h : sp ? sp.h : k.wallH, d = u.d != null ? u.d : sp ? sp.d : /^corner/.test(u.k) ? u.w : k.wallD, y0 = u.y != null ? u.y : k.wallBottom;
    const kind = WALL_KINDS[u.k] || APPL[u.k] ? u.k : 'door';
    const s = parts.length;
    cabinet(P, parts, hw, warn, {
      row: 'wall', x0: ax, w: u.w, kind, y0, h, d, mod: `wall:${i}`, shelves: u.shv, single: !!u.single, up: !!u.up,
      ledUnder: u.lu !== undefined ? !!u.lu : !!k.led, ledInside: u.li !== undefined ? !!u.li : (kind === 'glass' && !!k.led), spots: u.sp || 0
    });
    if (kind === 'hood' && u.hc) {
      // علبة شفاط: جنبين وواجهة خشب بتغطي المدخنة، وبتبدأ من فوق حرف الشفاط المعدن (60 مم) عشان الحرف يفضل باين
      const FTh = P.wood.frontT > 0 ? P.wood.frontT : T, yT2 = y0 + h, yb2 = y0 + 60, hh2 = h - 60;
      mk(parts, sheet('جنب علبة الشفاط', 'carcass', `MDF ${T}`, [ax, yb2, 0], [ax + T, yT2, d - FTh], [hh2]));
      mk(parts, sheet('جنب علبة الشفاط', 'carcass', `MDF ${T}`, [ax + u.w - T, yb2, 0], [ax + u.w, yT2, d - FTh], [hh2]));
      mk(parts, sheet('واجهة علبة الشفاط', 'door', `MDF ${FTh}`, [ax + 2, yb2, d - FTh], [ax + u.w - 2, yT2, d], [u.w - 4, u.w - 4, hh2, hh2]));
    }
        const wcx = ax + u.w / 2, wcz = d / 2;
    const wdx = (u.dx || 0) + (u.abs ? u.abs.x - u.w / 2 : 0), wdz = (u.dz || 0) + (u.abs ? u.abs.z - d / 2 : 0);
    const upx = wcx + wdx, upz = wcz + wdz;
    xform(parts, s, { dx: wdx, dy: u.dy || 0, dz: wdz, ry: u.ry || 0, px: upx, pz: upz, mod: `wall:${i}` });
    mods[`wall:${i}`] = { x: upx, y: y0 + h / 2 + (u.dy || 0), z: upz, ry: u.ry || 0 };
    maxTop = Math.max(maxTop, y0 + h + (u.dy || 0));
    maxD = Math.max(maxD, d + wdz);

    const L = u.loft;
    if (L && L.on && !u.abs) {
      const ly0 = L.y != null ? L.y : y0 + h;
      const topU = ly0;
      const lh = L.toCeiling ? Math.max(100, k.ceilingH - topU - 5) : L.h;
      const ld = L.d;
      if (lh < 150) warn.push({ lv: 'warn', msg: `الطبقة التانية فوق الوحدة العلوية ${i + 1} ارتفاعها ${Math.round(lh)} مم قليل.`, mod: `loft:${i}` });
      const s2 = parts.length;
      cabinet(P, parts, hw, warn, { row: 'wall', x0: x, w: u.w, kind: L.k === 'glass' ? 'glass' : 'door', y0: ly0, h: lh, d: ld, mod: `loft:${i}`, single: !!L.single, up: !!L.up, ledUnder: !!L.lu, ledInside: L.li !== undefined ? !!L.li : (L.k === 'glass' && !!k.led), spots: L.sp || 0 });
      // الطبقة التانية مستقلة: حركتها ودورانها الخاص بس (الوحدة اللي تحتها ما بتحركهاش)
      const lx = x + u.w / 2, lz = ld / 2;
      xform(parts, s2, { dx: L.dx || 0, dy: L.dy || 0, dz: L.dz || 0, ry: L.ry || 0, px: lx + (L.dx || 0), pz: lz + (L.dz || 0), mod: `loft:${i}` });
      mods[`loft:${i}`] = { x: lx + (L.dx || 0), y: topU + lh / 2 + (L.dy || 0), z: lz + (L.dz || 0), ry: L.ry || 0 };
      maxTop = Math.max(maxTop, topU + lh + (L.dy || 0));
      maxD = Math.max(maxD, ld + (L.dz || 0));
      if (topU + lh > k.ceilingH + 1) warn.push({ lv: 'warn', msg: `الطبقة التانية فوق الوحدة ${i + 1} أعلى من السقف (${k.ceilingH} مم).`, mod: `loft:${i}` });
    }
    if (!u.abs) x += u.w;
  });
  const wallLen = x;
  const rem = k.wallLen - k.base.filter((u) => !u.abs).reduce((s, u) => s + u.w, 0);
  if (rem !== 0) warn.push({ lv: 'info', msg: `الوحدات السفلية ${k.wallLen - rem} مم من ${k.wallLen} مم (${rem > 0 ? 'فاضل' : 'زيادة'} ${Math.abs(rem)} مم). ضيف فيلر أو عدّل المقاسات.` });
  const remW = k.wallLen - k.wall.filter((u) => !u.abs).reduce((s, u) => s + u.w, 0);
  if (remW !== 0) warn.push({ lv: 'info', msg: `الوحدات العلوية ${k.wallLen - remW} مم من ${k.wallLen} مم (${remW > 0 ? 'فاضل' : 'زيادة'} ${Math.abs(remW)} مم).` });
  const gap = k.wallBottom - (k.plinth + k.baseH + k.counterT);
  if (gap < 450 || gap > 700) warn.push({ lv: 'warn', msg: `المسافة بين الرخامة والعلوي ${gap} مم. المعتاد 500 إلى 600.` });
  return { parts, hw, mods, bounds: { w: Math.max(baseLen, wallLen), h: Math.max(maxTop, k.wallBottom + k.wallH), d: maxD + 20 } };
}


// حوائط المساحة (من رسم المخطط): كل حائط صناديق بفتحات للشبابيك والأبواب
/* ---------- وحدة مرسومة (خطوط وكيرفات) ---------- */
// c = { pts:[[x,z]...] (مم، حوالين نقطة 0,0), bul:[انحناء كل ضلع بالمم (+ لبرا، - لجوا، 0 مستقيم)], et:['door'|'side'|'open' لكل ضلع], h, shelves, counter }
export const CUSTOM_ET = { door: 'ضلفة', dd: 'درج + ضلفة', dr2: 'درجين', dr3: '3 أدراج', side: 'جنب أو ضهر (مقفول)', open: 'مفتوح' };
export function polyArea(pts) {
  let a = 0;
  pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; });
  return a / 2;
}
// اتجاه "لبرا" لضلع (a→b) حسب اتجاه الرسم
export function edgeOut(a, b, sg) {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1;
  return [(sg * dz) / L, (-sg * dx) / L];
}
// نقط الضلع المنحني (قوس بسهم s مم): بتبدأ من a وتنتهي عند b
export function arcPts(a, b, s, out) {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
  if (!s || L < 1) return [a, b];
  const d = [dx / L, dz / L], sa = Math.abs(s), sgn = s > 0 ? 1 : -1;
  const nb = [out[0] * sgn, out[1] * sgn];
  const th = 4 * Math.atan((2 * sa) / L), R = (L * L / 4 + sa * sa) / (2 * sa);
  const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const C = [m[0] - nb[0] * (R - sa), m[1] - nb[1] * (R - sa)];
  const n = Math.max(4, Math.ceil(th / (Math.PI / 12)));
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const phi = -th / 2 + (th * i) / n;
    pts.push([C[0] + R * (Math.cos(phi) * nb[0] + Math.sin(phi) * d[0]), C[1] + R * (Math.cos(phi) * nb[1] + Math.sin(phi) * d[1])]);
  }
  pts[0] = a; pts[n] = b;
  return pts;
}
export function customEdges(c) {
  const n = c.pts.length, sg = polyArea(c.pts) >= 0 ? 1 : -1;
  return c.pts.map((a, i) => {
    const b = c.pts[(i + 1) % n], out = edgeOut(a, b, sg), s = (c.bul && c.bul[i]) || 0;
    const poly = arcPts(a, b, s, out), L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const th = s ? 4 * Math.atan((2 * Math.abs(s)) / L) : 0, R = s ? (L * L / 4 + s * s) / (2 * Math.abs(s)) : 0;
    return { a, b, out, s, poly, L, arc: !!s, arcL: s ? R * th : L, et: (c.et && c.et[i]) || 'door' };
  });
}

// طرابيزة: سطح بأي شكل مرسوم + أرجل عند الأركان + عارضة (إطار) تحت السطح اختيارية
function genTable(P, ob, c, E, dense, k) {
  const { parts, hw, base, polyPart } = k;
  const topT = c.topT > 0 ? c.topT : 30, y0 = ob.y, h = ob.h, MATT = `MDF ${topT}`;
  const per = E.map((e) => Math.round(e.arcL));
  polyPart('سطح طرابيزة (شكل مخصوص)', 'carcass', 'sheet', MATT, y0 + h - topT, topT, { edges: per });
  const lw = c.legW > 0 ? c.legW : 60, inset = c.legInset >= 0 ? c.legInset : 60, lh = h - topT, round = !!c.legRound;
  // مواضع الأرجل: نقط الرسم الأصلية (لو أكتر من 6 نختار 4 أقرب لأركان المستطيل المحيط)، مزاحة ناحية المركز
  let vs = c.pts.map((p) => [...p]);
  const xs = dense.map((p) => p[0]), zs = dense.map((p) => p[1]);
  const bx0 = Math.min(...xs), bx1 = Math.max(...xs), bz0 = Math.min(...zs), bz1 = Math.max(...zs), gcx = (bx0 + bx1) / 2, gcz = (bz0 + bz1) / 2;
  if (vs.length > 6 || E.every((e) => e.arc)) {
    const corners = [[bx0, bz0], [bx1, bz0], [bx1, bz1], [bx0, bz1]];
    vs = corners.map((cn) => dense.reduce((b, p) => (Math.hypot(p[0] - cn[0], p[1] - cn[1]) < Math.hypot(b[0] - cn[0], b[1] - cn[1]) ? p : b), dense[0]));
  }
  let nl = 0;
  vs.forEach((v) => {
    const dx = gcx - v[0], dz = gcz - v[1], L = Math.hypot(dx, dz) || 1, off = Math.min(inset + lw / 2, L * 0.45);
    const px = v[0] + (dx / L) * off, pz = v[1] + (dz / L) * off;
    parts.push({ ...base, name: 'رجل طرابيزة', group: 'carcass', kind: 'sheet', mat: `رجل ${lw} مم`, nocut: true, shape: round ? 'cyl' : undefined, size: [lw, lh, lw], pos: [px + ob.x, y0 + lh / 2, pz + ob.z], len: 0, wid: 0, th: lw, edges: [] });
    nl++;
  });
  hw.tableLegs = (hw.tableLegs || 0) + nl;
  if (c.apron) {
    const ah = 80, ai = inset + lw / 2 + 10, T18 = 18;
    const sg = polyArea(c.pts) >= 0 ? 1 : -1;
    E.forEach((e) => {
      if (e.arc) return;
      const dx = e.b[0] - e.a[0], dz = e.b[1] - e.a[1], L = Math.hypot(dx, dz) - 2 * ai;
      if (L < 100) return;
      const o = edgeOut(e.a, e.b, sg), mx = (e.a[0] + e.b[0]) / 2 - o[0] * ai, mz = (e.a[1] + e.b[1]) / 2 - o[1] * ai;
      parts.push({ ...base, name: 'عارضة تحت السطح', group: 'carcass', kind: 'sheet', mat: `MDF ${T18}`, size: [R(L), ah, T18], pos: [mx + ob.x, y0 + h - topT - ah / 2, mz + ob.z], rot: -Math.atan2(dz, dx), len: Math.round(L), wid: ah, th: T18, edges: [Math.round(L)] });
    });
  }
}

const FRONT_ET = { door: 1, dd: 1, dr2: 1, dr3: 1 };
// تقسيم الواجهة لشرائح رأسية (ضلفة أو درج): dd = درج فوق وضلفة تحته، dr2/dr3 = درجين/3 أدراج
function frontBands(et, y0, h) {
  const top = y0 + h - 2, bot = y0 + 2, tot = top - bot, gap = 3, dh = Math.min(180, tot / 2);
  if (et === 'door') return [{ yb: bot, ht: tot, kind: 'door' }];
  if (et === 'dd') return [{ yb: top - dh, ht: dh, kind: 'drawer' }, { yb: bot, ht: tot - dh - gap, kind: 'door' }];
  const fr = et === 'dr2' ? [0.5, 0.5] : [0.28, 0.28, 0.44];
  let yt = top;
  return fr.map((f) => { const ht = (tot - gap * (fr.length - 1)) * f; const b = { yb: yt - ht, ht, kind: 'drawer' }; yt -= ht + gap; return b; });
}
// إزاحة مضلع لجوا بمسافة مختلفة لكل ضلع (d[k] للضلع من النقطة k للتالية)
function insetPoly(P, d) {
  const n = P.length, sg = polyArea(P) >= 0 ? 1 : -1, dmax = Math.max(0, ...d);
  if (!dmax) return P.map((p) => [...p]);
  const seg = P.map((p, k) => { const q = P[(k + 1) % n], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, o = edgeOut(p, q, sg); return { u: [(q[0] - p[0]) / L, (q[1] - p[1]) / L], o, k }; });
  return P.map((p, k) => {
    const a = seg[(k + n - 1) % n], b = seg[k], da = d[(k + n - 1) % n], db = d[k];
    const A = [P[(k + n - 1) % n][0] - a.o[0] * da, P[(k + n - 1) % n][1] - a.o[1] * da], B = [p[0] - b.o[0] * db, p[1] - b.o[1] * db];
    const cr = a.u[0] * b.u[1] - a.u[1] * b.u[0];
    if (Math.abs(cr) < 1e-4) return B;
    const s = ((B[0] - A[0]) * b.u[1] - (B[1] - A[1]) * b.u[0]) / cr, r = [A[0] + s * a.u[0], A[1] + s * a.u[1]];
    return Math.hypot(r[0] - p[0], r[1] - p[1]) > 4 * dmax + 2 ? B : r;
  });
}

function genCustom(P, ob, parts, mods, hw) {
  const c = ob.c;
  if (!c || !c.pts || c.pts.length < 3) return;
  const T = P.wood.T, h = ob.h, y0 = ob.y, FT = P.wood.frontT > 0 ? P.wood.frontT : T, MDF = `MDF ${T}`, MDFF = `MDF ${FT}`;
  const s0 = parts.length;
  const E = customEdges(c), isTable = c.kind === 'table';
  const dense = [], segD = [];
  E.forEach((e) => { dense.push(...e.poly.slice(0, -1)); for (let q = 0; q < e.poly.length - 1; q++) segD.push(!isTable && FRONT_ET[e.et] ? FT + 1 : 0); });
  // جسم الوحدة (قاعدة/سقف/رفوف) متراجع عن الواجهات بسمك الضلفة عشان ما يحصلش تداخل أوجه
  const body = insetPoly(dense, segD);
  const bb = (pts) => { const xs = pts.map((p) => p[0]), zs = pts.map((p) => p[1]); return { x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) }; };
  const B0 = bb(dense), cx = (B0.x0 + B0.x1) / 2, cz = (B0.z0 + B0.z1) / 2;
  const base = { cat: 'wood', flag: false, fam: undefined };
  const frontEdges = E.filter((e) => FRONT_ET[e.et]).map((e) => Math.round(e.arcL)).filter((v) => v > 0);
  const polyPart = (name, group, kind, mat, yb, th, extra = {}, pts = body) => {
    const b = bb(pts), w = b.x1 - b.x0, d = b.z1 - b.z0, mx = (b.x0 + b.x1) / 2, mz = (b.z0 + b.z1) / 2;
    const ld = [Math.round(Math.max(w, d)), Math.round(Math.min(w, d))];
    parts.push({
      ...base, name, group, kind, mat, shape: 'poly', poly: pts.map((p) => [R(p[0] - mx), R(p[1] - mz)]),
      size: [R(w), th, R(d)], pos: [mx + ob.x, yb + th / 2, mz + ob.z], len: ld[0], wid: ld[1], th, edges: [], ...extra
    });
  };
  if (isTable) { genTable(P, ob, c, E, dense, { parts, hw, base, polyPart: (n, g, k2, m, yb, th, ex) => polyPart(n, g, k2, m, yb, th, ex, dense), MDF, T, s0 }); xform(parts, s0, { ry: ob.ry || 0, px: ob.x, pz: ob.z, mod: `obj:${ob.id}` }); mods[`obj:${ob.id}`] = { x: ob.x, y: y0 + h / 2, z: ob.z, ry: ob.ry || 0 }; return; }
  polyPart('قاعدة (شكل مخصوص)', 'carcass', 'sheet', MDF, y0, T, { edges: frontEdges });
  polyPart('سقف (شكل مخصوص)', 'carcass', 'sheet', MDF, y0 + h - T, T, { edges: frontEdges });
  if (c.carousel) {
    // كاروسيل دوّار (صينيتين على عمود): مركزه مركز ثقل الشكل، ونصف قطره أقل مسافة للضلع مع هامش
    let A = 0, gx = 0, gz = 0;
    body.forEach((p, i) => { const q = body[(i + 1) % body.length], cr = p[0] * q[1] - q[0] * p[1]; A += cr; gx += (p[0] + q[0]) * cr; gz += (p[1] + q[1]) * cr; });
    const ccx = A ? gx / (3 * A) : cx, ccz = A ? gz / (3 * A) : cz;
    let md = 1e9;
    body.forEach((p, i) => {
      const q = body[(i + 1) % body.length], dx = q[0] - p[0], dz = q[1] - p[1], L2 = dx * dx + dz * dz || 1;
      const t = Math.max(0, Math.min(1, ((ccx - p[0]) * dx + (ccz - p[1]) * dz) / L2));
      md = Math.min(md, Math.hypot(ccx - (p[0] + t * dx), ccz - (p[1] + t * dz)));
    });
    const Rc = Math.max(100, Math.min(450, md - T - 20));
    const vis = (name, shape, yb, th, dia, color) => parts.push({ ...base, name, group: 'hw', kind: 'visual', mat: 'obj', color, shape, size: [dia, th, dia], pos: [ccx + ob.x, yb + th / 2, ccz + ob.z], len: 0, wid: 0, th: 0, edges: [] });
    vis('عمود الكاروسيل', 'cyl', y0 + T, h - 2 * T, 40, '#b8bcc2');
    for (let i = 1; i <= 2; i++) vis('صينية الكاروسيل', 'cyl', y0 + T + ((h - 2 * T) * i) / 3 - 7, 14, Rc * 2, '#c9ccd0');
    hw.carousels = (hw.carousels || 0) + 1;
  }
  const ns = c.carousel ? 0 : Math.max(0, Math.round(c.shelves || 0));
  for (let i = 1; i <= ns; i++) polyPart('رف (شكل مخصوص)', 'carcass', 'sheet', MDF, y0 + T + ((h - 3 * T) * i) / (ns + 1), T, { edges: frontEdges });
  if (c.counter) polyPart('رخامة (شكل مخصوص)', 'counter', 'visual', 'counter', y0 + h + 0.5, c.counterT || 40, { color: '#8e8e8a', len: 0, wid: 0, th: 0 }, dense);
  const hh = h - 2 * T, sg = polyArea(c.pts) >= 0 ? 1 : -1;
  E.forEach((e) => {
    if (e.et === 'open') return;
    const front = !!FRONT_ET[e.et];
    const bands = front ? frontBands(e.et, y0, h) : [{ yb: y0 + T, ht: hh, kind: 'side' }];
    bands.forEach((bd) => {
      const isDoor = bd.kind === 'door', isDr = bd.kind === 'drawer';
      const th = front ? FT : T, mat = front ? MDFF : MDF, group = isDr ? 'drawer' : front ? 'door' : 'carcass', ht = bd.ht, yb = bd.yb;
      const nm = isDr ? 'واجهة درج (ضلع مرسوم)' : isDoor ? 'ضلفة (ضلع مرسوم)' : 'جنب (ضلع مرسوم)';
      const box = (a, b, o) => {
        const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
        if (L < 1) return null;
        const mx = (a[0] + b[0]) / 2 - o[0] * th / 2 + ob.x, mz = (a[1] + b[1]) / 2 - o[1] * th / 2 + ob.z;
        return { L, p: { ...base, name: nm, group, kind: 'sheet', mat, size: [R(L), R(ht), th], pos: [mx, yb + ht / 2, mz], rot: -Math.atan2(dz, dx), len: 0, wid: 0, th, edges: [] } };
      };
      if (!e.arc) {
        const b = box(e.a, e.b, e.out);
        if (!b) return;
        const Lw = b.L - (front ? 4 : 0), L = Math.round(Lw), d = [Math.max(L, Math.round(ht)), Math.min(L, Math.round(ht))];
        Object.assign(b.p, { size: [R(Lw), R(ht), th], len: d[0], wid: d[1], edges: front ? [L, L, Math.round(ht), Math.round(ht)] : [Math.round(ht)] });
        parts.push(b.p);
      } else {
        for (let q = 0; q < e.poly.length - 1; q++) {
          const f = box(e.poly[q], e.poly[q + 1], edgeOut(e.poly[q], e.poly[q + 1], sg));
          if (!f) continue;
          f.p.name = nm + ' (قوس)'; f.p.nocut = true; f.p.size[0] = R(f.L + 1);
          parts.push(f.p);
        }
        const L = Math.round(e.arcL), d = [Math.max(L, Math.round(ht)), Math.min(L, Math.round(ht))];
        parts.push({ ...base, name: nm.replace('(ضلع مرسوم)', 'مقوّسة (لوح مرن أو MDF مقوّس)'), group, kind: 'sheet', mat, noRender: true, size: [1, 1, 1], pos: [ob.x, y0, ob.z], len: d[0], wid: d[1], th, edges: front ? [L, L] : [], mod: undefined });
      }
      if (isDoor) hw.hinges += e.arc ? 3 : ht <= 1200 ? 2 : ht <= 2000 ? 3 : 4;
      if (isDr) hw.slides = (hw.slides || 0) + 1;
    });
  });
  xform(parts, s0, { ry: ob.ry || 0, px: ob.x, pz: ob.z, mod: `obj:${ob.id}` });
  mods[`obj:${ob.id}`] = { x: ob.x, y: y0 + h / 2, z: ob.z, ry: ob.ry || 0 };
}

function genObjects(P, parts, mods, hw) {
  (P.objects || []).forEach((ob) => {
    if (ob.lib === 'custom') { genCustom(P, ob, parts, mods, hw || { hinges: 0, slides: 0, brackets: 0 }); return; }
    const lib = LIB[ob.lib];
    if (!lib) return;
    const s = parts.length;
    placeBoxes(parts, applBoxes(ob.lib, ob.w, ob.h, ob.d, lib.c), ob.x - ob.w / 2, ob.y, ob.z - ob.d / 2, 'obj');
    xform(parts, s, { ry: ob.ry || 0, px: ob.x, pz: ob.z, mod: `obj:${ob.id}` });
    mods[`obj:${ob.id}`] = { x: ob.x, y: ob.y + ob.h / 2, z: ob.z, ry: ob.ry || 0 };
  });
}

function genWalls(P, parts) {
  const pl = P.plan;
  if (!pl || !pl.built || !pl.walls.length) return;
  const box = (w, u0, u1, y0, y1, t, mat, role) => {
    const dx = w.b[0] - w.a[0], dz = w.b[1] - w.a[1];
    const L = Math.hypot(dx, dz) || 1;
    const c = dx / L, sn = dz / L;
    const lu = (u0 + u1) / 2, lz = 0;
    const p = {
      name: 'حائط', group: 'wall', mod: `pw:${w.id}`, cat: 'wood', kind: 'visual', mat, role,
      size: [R(u1 - u0), R(y1 - y0), t], pos: [w.a[0] + lu * c - lz * sn, (y0 + y1) / 2, w.a[1] + lu * sn + lz * c],
      len: 0, wid: 0, th: 0, edges: [], flag: false, rot: -Math.atan2(dz, dx),
      wid_: w.id, wmid: [(w.a[0] + w.b[0]) / 2, (w.a[1] + w.b[1]) / 2]
    };
    parts.push(p);
  };
  pl.walls.forEach((w) => {
    const L = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]);
    if (L < 10) return;
    const t = w.t || pl.t, H = w.h || pl.h;
    const ops = pl.ops.filter((o) => o.wall === w.id && o.kind !== 'water' && o.kind !== 'gas').sort((a, b) => a.off - b.off);
    let cur = -t / 2;
    ops.forEach((o) => {
      const s0 = Math.max(cur, o.off), s1 = Math.min(L, o.off + o.w);
      if (s1 <= s0) return;
      if (s0 > cur) box(w, cur, s0, 0, H, t, 'wall');
      if (o.sill > 0) box(w, s0, s1, 0, Math.min(o.sill, H), t, 'wall');
      if (o.sill + o.h < H) box(w, s0, s1, o.sill + o.h, H, t, 'wall');
      if (o.kind === 'window') box(w, s0 + 20, s1 - 20, o.sill + 20, o.sill + o.h - 20, Math.min(t, 24), 'winglass');
      cur = s1;
    });
    if (cur < L + t / 2) box(w, cur, L + t / 2, 0, H, t, 'wall');
  });
}

// لزق المنتج (مطبخ أو دريسينج) على حائط مرسومة: ضهره على الوش الداخلي للحائط
function applyPlace(P, r) {
  r.placeRy = 0;
  const pc = P.place, pl = P.plan;
  if (!pc || !pc.on) return;
  const w = pl.walls.find((x) => x.id === pc.wall);
  if (!w) return;
  const cen = [0, 0];
  pl.walls.forEach((x) => { cen[0] += (x.a[0] + x.b[0]) / 2; cen[1] += (x.a[1] + x.b[1]) / 2; });
  cen[0] /= pl.walls.length; cen[1] /= pl.walls.length;
  const mid = [(w.a[0] + w.b[0]) / 2, (w.a[1] + w.b[1]) / 2];
  const dx = w.b[0] - w.a[0], dz = w.b[1] - w.a[1], L = Math.hypot(dx, dz) || 1;
  let u = [dx / L, dz / L], start = [w.a[0], w.a[1]];
  let interiorLeft = (-u[1] * (cen[0] - mid[0]) + u[0] * (cen[1] - mid[1])) > 0;
  if (pc.flip) interiorLeft = !interiorLeft;
  if (!interiorLeft) { u = [-u[0], -u[1]]; start = [w.b[0], w.b[1]]; }
  const n = [-u[1], u[0]];
  const t = w.t || pl.t, along = t / 2 + (pc.off || 0);
  const org = [start[0] + u[0] * along + n[0] * (t / 2), start[1] + u[1] * along + n[1] * (t / 2)];
  const ryDeg = (-Math.atan2(u[1], u[0]) * 180) / Math.PI;
  const a = (ryDeg * Math.PI) / 180, c = Math.cos(a), sn = Math.sin(a);
  xform(r.parts, 0, { ry: ryDeg, px: 0, pz: 0 });
  xform(r.parts, 0, { dx: org[0], dz: org[1] });
  if (r.mods) {
    Object.keys(r.mods).forEach((k) => {
      const m = r.mods[k];
      r.mods[k] = { x: m.x * c + m.z * sn + org[0], y: m.y, z: -m.x * sn + m.z * c + org[1], ry: (m.ry || 0) + ryDeg };
    });
  }
  r.placeRy = ryDeg;
}

function partsBox(parts) {
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, h = 0;
  parts.forEach((p) => {
    const c = Math.abs(Math.cos(p.rot || 0)), sn = Math.abs(Math.sin(p.rot || 0));
    const ex = (c * p.size[0] + sn * p.size[2]) / 2, ez = (sn * p.size[0] + c * p.size[2]) / 2;
    x0 = Math.min(x0, p.pos[0] - ex); x1 = Math.max(x1, p.pos[0] + ex);
    z0 = Math.min(z0, p.pos[2] - ez); z1 = Math.max(z1, p.pos[2] + ez);
    h = Math.max(h, p.pos[1] + p.size[1] / 2);
  });
  return { x0, x1, z0, z1, h };
}

export function generate(P) {
  const warn = [];
  const r = P.type === 'kitchen' ? genKitchen(P, warn) : genDressing(P, warn);
  applyPlace(P, r);
  genWalls(P, r.parts);
  r.mods = r.mods || {};
  genObjects(P, r.parts, r.mods, r.hw);
  if (P.plan && P.plan.built && P.plan.walls.length) {
    const ws = P.plan.walls;
    r.mods = r.mods || {};
    r.mods['plan:0'] = {
      x: ws.reduce((t, w) => t + (w.a[0] + w.b[0]) / 2, 0) / ws.length, y: P.plan.h / 2,
      z: ws.reduce((t, w) => t + (w.a[1] + w.b[1]) / 2, 0) / ws.length, ry: 0
    };
  }
  if ((P.plan && P.plan.built && P.plan.walls.length) || (P.place && P.place.on) || (P.objects && P.objects.length) || (P.type === 'kitchen' && (P.kitchen.base.some((u) => u.abs) || P.kitchen.wall.some((u) => u.abs))) || (P.type === 'dressing' && P.dressing && (P.dressing.dx || P.dressing.dz || P.dressing.ry))) r.bounds.box = partsBox(r.parts);
  // إزالة تكرار التحذيرات
  const seen = new Set();
  r.warnings = warn.filter((w) => (seen.has(w.msg) ? false : seen.add(w.msg)));
  return r;
}








