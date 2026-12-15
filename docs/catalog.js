// مكتبة الخامات والقطاعات: أسعار وأوزان افتراضية تقريبية (مش من كتالوج مورّد معين). عدّلها بأسعار مورّدك.
const LSK = 'dk_catalog_v1';

export const PROFILES = [
  // إطارات الضلف
  { id: 'frame25', fam: 'frame', name: 'إطار ضلفة 25 مم', size: '25×18', kgm: 0.34, pm: 200, use: 'ضلف ألوميتال رفيعة (مطبخ ألوميتال)' },
  { id: 'frame30', fam: 'frame', name: 'إطار ضلفة 30 مم', size: '30×20', kgm: 0.40, pm: 215, use: 'ضلف ألوميتال متوسطة' },
  { id: 'frame35', fam: 'frame', name: 'إطار ضلفة 35 مم', size: '35×20', kgm: 0.46, pm: 233, use: 'ضلف سحاب ومطابخ (الأشهر)' },
  { id: 'frame45', fam: 'frame', name: 'إطار ضلفة 45 مم', size: '45×22', kgm: 0.58, pm: 270, use: 'ضلف كبيرة وثقيلة' },
  // هيكل
  { id: 'carcass25', fam: 'carcass', name: 'قطاع هيكل مربع 25×25', size: '25×25', kgm: 0.30, pm: 90, use: 'قوائم وروابط هيكل المطبخ الألوميتال' },
  { id: 'carcass40', fam: 'carcass', name: 'قطاع هيكل مربع 40×40', size: '40×40', kgm: 0.55, pm: 150, use: 'هياكل تقيلة وأعمدة' },
  { id: 'angle20', fam: 'carcass', name: 'زاوية L 20×20', size: '20×20', kgm: 0.18, pm: 60, use: 'تقوية وتثبيت' },
  // هاندلات
  { id: 'handleG', fam: 'handle', name: 'هاند G ألوميتال', size: '18×40', kgm: 0.30, pm: 150, use: 'هاند حرف G مدفون' },
  { id: 'handleJ', fam: 'handle', name: 'هاند J / Gola', size: '25×45', kgm: 0.38, pm: 190, use: 'مسك مخفي بين الدرج والضلفة' },
  { id: 'handleC', fam: 'handle', name: 'هاند C', size: '22×35', kgm: 0.28, pm: 130, use: 'هاند حرف C مفتوح' },
  // سوكل
  { id: 'plinth', fam: 'plinth', name: 'سوكل ألوميتال', size: '100×16', kgm: 0.35, pm: 117, use: 'سوكل المطبخ (100 إلى 150 مم)' },
  // مجاري سحاب
  { id: 'trackTop', fam: 'track', name: 'مجرى علوي سحاب', size: '45×30', kgm: 0.60, pm: 300, use: 'مجرى علوي للضلف السحاب' },
  { id: 'trackBot', fam: 'track', name: 'مجرى سفلي سحاب', size: '45×15', kgm: 0.42, pm: 260, use: 'مجرى سفلي للضلف السحاب' },
  // سيوخ
  { id: 'rod3015', fam: 'rod', name: 'سيخ شماعة بيضاوي 30×15', size: '30×15', kgm: 0.22, pm: 83, use: 'سيخ الشماعة' },
  { id: 'pants12', fam: 'rod', name: 'سيخ بنطلون 12 مم', size: '12×12', kgm: 0.10, pm: 60, use: 'سيخ بنطلون سحاب' },
  // إضاءة
  { id: 'led17', fam: 'led', name: 'قطاع LED مدفون 17×7', size: '17×7', kgm: 0.12, pm: 100, use: 'إضاءة تحت العلوي وجوه الدريسينج' },
  { id: 'led16c', fam: 'led', name: 'قطاع LED ركن 16×16', size: '16×16', kgm: 0.15, pm: 120, use: 'إضاءة في الأركان' },
  // إضافية للتقطيع اليدوي
  { id: 'uGlass', fam: 'extra', name: 'قطاع U للزجاج', size: '12×10', kgm: 0.10, pm: 70, use: 'تثبيت حواف الزجاج والمراية' },
  { id: 'tTrim', fam: 'extra', name: 'قطاع T للتشطيب', size: '18×12', kgm: 0.12, pm: 75, use: 'تشطيب فواصل الألواح' }
];

export const HARDWARE = [
  { key: 'hinge', name: 'مفصلة 35 مم سوفت كلوز (165°)', unit: 'قطعة', price: 150 },
  { key: 'hingeCorner', name: 'مفصلة ركنة 135°', unit: 'قطعة', price: 190 },
  { key: 'slide', name: 'سكة درج بول بيرنج سوفت كلوز (طقم)', unit: 'طقم', price: 450 },
  { key: 'slideUnder', name: 'سكة مخفية Undermount (طقم)', unit: 'طقم', price: 700 },
  { key: 'lift', name: 'رافعة غاز للضلفة (طقم)', unit: 'طقم', price: 900 },
  { key: 'leg', name: 'رجل بلاستيك قابلة للضبط', unit: 'قطعة', price: 25 },
  { key: 'bracket', name: 'حامل سيخ شماعة', unit: 'قطعة', price: 40 },
  { key: 'wheels', name: 'طقم عجل سحاب لضلفة', unit: 'طقم', price: 180 },
  { key: 'lock', name: 'قفل درج', unit: 'قطعة', price: 120 },
  { key: 'ledDriver', name: 'محول LED 12V', unit: 'قطعة', price: 250 },
  { key: 'ledStrip', name: 'شريط LED (للمتر)', unit: 'م', price: 90 },
  { key: 'basket', name: 'سلة سلك للوحدة (طقم)', unit: 'طقم', price: 650 },
  { key: 'pantsRack', name: 'سيخ بنطلون سحاب (طقم متحرك)', unit: 'طقم', price: 400 },
  // مقابض
  { key: 'acc:bar128', grp: 'مقابض', name: 'مقبض بار 128 مم', unit: 'قطعة', price: 60 },
  { key: 'acc:bar192', grp: 'مقابض', name: 'مقبض بار 192 مم', unit: 'قطعة', price: 80 },
  { key: 'acc:bar320', grp: 'مقابض', name: 'مقبض بار 320 مم', unit: 'قطعة', price: 110 },
  { key: 'acc:bar480', grp: 'مقابض', name: 'مقبض بار 480 مم (أدراج كبيرة)', unit: 'قطعة', price: 150 },
  { key: 'acc:knob', grp: 'مقابض', name: 'نوب (مقبض زرار)', unit: 'قطعة', price: 35 },
  { key: 'acc:push', grp: 'مقابض', name: 'فتح بالضغط (Push Opener)', unit: 'قطعة', price: 90 },
  // مفصلات وتخميد
  { key: 'acc:hinge110', grp: 'مفصلات وتخميد', name: 'مفصلة 110° عادية', unit: 'قطعة', price: 60 },
  { key: 'acc:hingeHalf', grp: 'مفصلات وتخميد', name: 'مفصلة نص تغطية', unit: 'قطعة', price: 120 },
  { key: 'acc:hingeGlass', grp: 'مفصلات وتخميد', name: 'مفصلة ضلفة زجاج', unit: 'قطعة', price: 120 },
  { key: 'acc:damper', grp: 'مفصلات وتخميد', name: 'مخمد ضلفة (ديمبر)', unit: 'قطعة', price: 45 },
  { key: 'acc:cabHinge', grp: 'مفصلات وتخميد', name: 'مفصلة بيانو (للمتر)', unit: 'م', price: 120 },
  // سكك وأدراج
  { key: 'acc:slide45', grp: 'سكك وأدراج', name: 'سكة درج عادية 45 سم', unit: 'طقم', price: 150 },
  { key: 'acc:slideTouch', grp: 'سكك وأدراج', name: 'سكة تاتش (فتح بالضغط)', unit: 'طقم', price: 650 },
  { key: 'acc:tandem', grp: 'سكك وأدراج', name: 'درج جانب معدن مزدوج (Tandem) 50 سم', unit: 'طقم', price: 1100 },
  // تنظيم داخلي
  { key: 'acc:cutlery', grp: 'تنظيم داخلي', name: 'منظم أدوات مائدة 60', unit: 'قطعة', price: 350 },
  { key: 'acc:dishRack', grp: 'تنظيم داخلي', name: 'حامل أطباق سلك داخل الدرج', unit: 'قطعة', price: 450 },
  { key: 'acc:dishRackTop', grp: 'تنظيم داخلي', name: 'نشافة أطباق علوية ستانلس', unit: 'قطعة', price: 1200 },
  { key: 'acc:bottle', grp: 'تنظيم داخلي', name: 'سلة زجاجات سحب 15 سم', unit: 'قطعة', price: 1400 },
  { key: 'acc:bin', grp: 'تنظيم داخلي', name: 'سلة مهملات سحب (مزدوجة)', unit: 'قطعة', price: 1500 },
  { key: 'acc:carousel', grp: 'تنظيم داخلي', name: 'ركنة دوارة (Carousel)', unit: 'طقم', price: 2800 },
  { key: 'acc:lemans', grp: 'تنظيم داخلي', name: 'ركنة سحب (Le Mans)', unit: 'طقم', price: 5500 },
  { key: 'acc:tallPull', grp: 'تنظيم داخلي', name: 'سلة سحب عمودية للعمود', unit: 'طقم', price: 4500 },
  { key: 'acc:shelfWire', grp: 'تنظيم داخلي', name: 'رف سلك إضافي', unit: 'قطعة', price: 250 },
  // سوكل وأرجل
  { key: 'acc:legAlu', grp: 'سوكل وأرجل', name: 'رجل ألومنيوم 100 مم', unit: 'قطعة', price: 45 },
  { key: 'acc:plinthPVC', grp: 'سوكل وأرجل', name: 'سوكل PVC (للمتر)', unit: 'م', price: 60 },
  { key: 'acc:plinthSeal', grp: 'سوكل وأرجل', name: 'جلدة سوكل مطاط (للمتر)', unit: 'م', price: 25 },
  // إضاءة وكهرباء
  { key: 'acc:spot', grp: 'إضاءة وكهرباء', name: 'سبوت LED 3 وات', unit: 'قطعة', price: 80 },
  { key: 'acc:sensor', grp: 'إضاءة وكهرباء', name: 'سنسور فتح وقفل ضلفة', unit: 'قطعة', price: 140 },
  { key: 'acc:wire', grp: 'إضاءة وكهرباء', name: 'سلك توصيل (للمتر)', unit: 'م', price: 12 },
  { key: 'acc:socket', grp: 'إضاءة وكهرباء', name: 'بريزة مخفية (للمطبخ)', unit: 'قطعة', price: 450 },
  // أحواض وأجهزة
  { key: 'acc:sink1', grp: 'أحواض وخلاطات', name: 'حوض ستانلس مفرد', unit: 'قطعة', price: 2500 },
  { key: 'acc:sink2', grp: 'أحواض وخلاطات', name: 'حوض ستانلس مزدوج', unit: 'قطعة', price: 4000 },
  { key: 'acc:mixer', grp: 'أحواض وخلاطات', name: 'خلاط مطبخ', unit: 'قطعة', price: 1800 },
  { key: 'acc:hoodUnit', grp: 'أحواض وخلاطات', name: 'شفاط (حسب الاختيار)', unit: 'قطعة', price: 6000 },
  // مواد تشطيب
  { key: 'acc:silicone', grp: 'مواد تشطيب', name: 'سيليكون ومواد تثبيت', unit: 'مشروع', price: 300 },
  { key: 'acc:screws', grp: 'مواد تشطيب', name: 'مسامير ومشدات (مشروع)', unit: 'مشروع', price: 400 },
  { key: 'acc:packing', grp: 'مواد تشطيب', name: 'تغليف ونقل', unit: 'مشروع', price: 800 }
];

export const BOARDS = [
  { key: 'sheet:MDF 18', name: 'لوح MDF 18 مم', unit: 'لوح', price: 3000 },
  { key: 'sheet:MDF 16', name: 'لوح MDF 16 مم', unit: 'لوح', price: 2600 },
  { key: 'sheet:MDF 12', name: 'لوح MDF 12 مم', unit: 'لوح', price: 1900 },
  { key: 'sheet:HDF 8', name: 'لوح HDF 8 مم (ضهر)', unit: 'لوح', price: 700 },
  { key: 'sheet:HDF 6', name: 'لوح HDF 6 مم', unit: 'لوح', price: 600 },
  { key: 'sheet:HDF 3', name: 'لوح HDF 3 مم', unit: 'لوح', price: 350 },
  { key: 'band', name: 'تكسية حروف PVC', unit: 'م', price: 15 },
  { key: 'glass:مراية 5 مم', name: 'مراية 5 مم', unit: 'م²', price: 450 },
  { key: 'glass:زجاج 6 مم', name: 'زجاج 6 مم', unit: 'م²', price: 550 },
  { key: 'glass:زجاج مضلع 6 مم', name: 'زجاج مضلع 6 مم', unit: 'م²', price: 750 },
  { key: 'glass:زجاج 8 مم', name: 'زجاج 8 مم (رفوف)', unit: 'م²', price: 800 }
];

let cat = null;
function fresh() { return { prices: {}, custom: [], sel: {}, decors: [], customHw: [] }; }
export function getCatalog() {
  if (cat) return cat;
  try { cat = Object.assign(fresh(), JSON.parse(localStorage.getItem(LSK) || '{}')); } catch (e) { cat = fresh(); }
  return cat;
}
// ملحقات إضافية يضيفها المستخدم بنفسه (اسم وسعر ووحدة)
export const allAccessories = () => [...HARDWARE, ...getCatalog().customHw.map((c, i) => ({ key: 'cx:' + i, grp: 'مضاف', custom: true, idx: i, ...c }))];
export function saveCatalog() { try { localStorage.setItem(LSK, JSON.stringify(getCatalog())); } catch (e) { /* تجاهل */ } }
export function importCatalog(obj) { cat = Object.assign(fresh(), obj || {}); saveCatalog(); }
export const allProfiles = () => [...PROFILES, ...getCatalog().custom.map((c, i) => ({ id: 'c' + i, fam: c.fam || 'extra', custom: true, idx: i, ...c }))];
export const profilePM = (p) => { const c = getCatalog(); return c.prices['prof:' + p.id] != null ? c.prices['prof:' + p.id] : p.pm; };
export const catPrice = (key) => { const c = getCatalog(); if (c.prices[key] != null) return c.prices[key]; const x = [...allAccessories(), ...BOARDS].find((i) => i.key === key); return x ? x.price : null; };

// أنهي قطاع من المكتبة بيمثّل مجموعة قطع التقطيع دي؟
export function profileFor(fam, name) {
  const c = getCatalog(), list = allProfiles();
  const byId = (id) => list.find((p) => p.id === id);
  const chosen = (f, def) => byId(c.sel[f]) || byId(def);
  if (fam === 'frame') { const m = /(\d+)\s*مم/.exec(name || ''); return byId('frame' + (m ? m[1] : '35')) || byId('frame35'); }
  if (fam === 'track') return /سفلي/.test(name || '') ? byId('trackBot') : byId('trackTop');
  if (fam === 'rod') return /بنطلون/.test(name || '') ? byId('pants12') : chosen('rod', 'rod3015');
  if (fam === 'handle') return chosen('handle', 'handleG');
  if (fam === 'led') return chosen('led', 'led17');
  if (fam === 'carcass') return chosen('carcass', 'carcass25');
  if (fam === 'plinth') return byId('plinth');
  return null;
}

// ألوان وخامات المستخدم (من كود لون أو صورة عينة)
export const decorOf = (key) => { const id = String(key || '').replace(/^u:/, ''); return getCatalog().decors.find((d) => d.id === id) || null; };
export function addDecor(d) { const c = getCatalog(); c.decors.push({ id: 'd' + Date.now().toString(36), ...d }); saveCatalog(); return 'u:' + c.decors[c.decors.length - 1].id; }
export function removeDecor(key) { const c = getCatalog(); const id = String(key).replace(/^u:/, ''); c.decors = c.decors.filter((d) => d.id !== id); saveCatalog(); }
