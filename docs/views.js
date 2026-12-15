// بناء HTML لقوائم التقطيع والتسعير وأمر التشغيل
import { profileFor, profilePM, catPrice, allAccessories } from './catalog.js';
import { KITCHEN_KINDS, APPL } from './model.js?v=22';
export const fmt = (n, d = 0) => Number(n).toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: d });
const pct = (x) => `${Math.round(x * 100)}٪`;

const DEF_PRICES = {
  'sheet:MDF 18': 3000, 'sheet:MDF 16': 2600, 'sheet:MDF 12': 1900, 'sheet:HDF 8': 700, 'sheet:HDF 6': 600, 'sheet:HDF 3': 350,
  band: 15, carousel: 3500, tleg: 250, hinge: 150, lift: 900, slide: 450, leg: 25, bracket: 40,
  'alu:frame': 1400, 'alu:track': 1800, 'alu:rod': 500, 'alu:handle': 900, 'alu:led': 600, 'alu:plinth': 700,
  'glass:مراية 5 مم': 450, 'glass:زجاج 6 مم': 550, 'glass:زجاج مضلع 6 مم': 750,
  laborWood: 30, laborAlu: 25, profit: 15
};
export const priceOf = (P, key) => {
  if (P.prices[key] != null) return P.prices[key];
  const cp = catPrice(key);
  return cp != null ? cp : DEF_PRICES[key] != null ? DEF_PRICES[key] : 500;
};

export function priceCalc(P, A, hw) {
  const lines = [];
  A.woodGroups.forEach((g) => lines.push({ sec: 'wood', key: `sheet:${g.mat}`, label: `لوح ${g.mat} (${P.wood.sheetL}×${P.wood.sheetW})`, qty: g.nSheets, unit: 'لوح' }));
  if (A.edgeMM > 0) lines.push({ sec: 'wood', key: 'band', label: 'تكسية حروف PVC (+10٪ هالك)', qty: Math.ceil((A.edgeMM / 1000) * 11) / 10, unit: 'م' });
  if (hw.hinges) lines.push({ sec: 'wood', key: 'hinge', label: 'مفصلات 35 مم سوفت كلوز', qty: hw.hinges, unit: 'قطعة' });
  if (hw.lifts) lines.push({ sec: 'wood', key: 'lift', label: 'رافعة غاز للضلف اللي بتفتح لفوق (طقم)', qty: hw.lifts, unit: 'طقم' });
  if (hw.handles && hw.handleKey) { const hit = allAccessories().find((x) => x.key === hw.handleKey); lines.push({ sec: 'wood', key: hw.handleKey, label: hit ? hit.name : 'مقابض', qty: hw.handles, unit: 'قطعة' }); }
  if (hw.slides) lines.push({ sec: 'wood', key: 'slide', label: 'سكك درج (طقم)', qty: hw.slides, unit: 'طقم' });
  if (hw.carousels) lines.push({ sec: 'wood', key: 'carousel', label: 'كاروسيل دوّار للركنة (طقم صينيتين)', qty: hw.carousels, unit: 'طقم' });
  if (hw.tableLegs) lines.push({ sec: 'wood', key: 'tleg', label: 'أرجل طرابيزة', qty: hw.tableLegs, unit: 'قطعة' });
  if (hw.legs) lines.push({ sec: 'wood', key: 'leg', label: 'أرجل قابلة للضبط', qty: hw.legs, unit: 'قطعة' });
  (P.extras || []).forEach((e) => { const it = allAccessories().find((x) => x.key === e.key); if (it && e.qty > 0) lines.push({ sec: 'wood', key: e.key, label: it.name + ' (مضاف)', qty: e.qty, unit: it.unit }); });
  A.aluGroups.forEach((g) => {
    const pf = profileFor(g.fam, g.profile);
    const bar = P.alu.barL / 1000;
    lines.push(pf
      ? { sec: 'alu', key: `prof:${pf.id}:${g.profile}`, def: Math.round(profilePM(pf) * bar), label: `${g.profile} · ${pf.size} مم (عود ${fmt(bar, 1)} م)`, qty: g.nBars, unit: 'عود' }
      : { sec: 'alu', key: `alu:${g.fam}`, label: `${g.profile} (عود ${fmt(bar, 1)} م)`, qty: g.nBars, unit: 'عود' });
  });
  if (hw.brackets) lines.push({ sec: 'alu', key: 'bracket', label: 'حوامل سيخ الشماعة', qty: hw.brackets, unit: 'قطعة' });
  A.glass.forEach((g) => lines.push({ sec: 'alu', key: `glass:${g.mat}`, label: g.mat, qty: Math.round(g.m2 * 100) / 100, unit: 'م²' }));
  lines.forEach((l) => { l.price = P.prices[l.key] != null ? P.prices[l.key] : (l.def != null ? l.def : priceOf(P, l.key)); l.total = l.qty * l.price; });
  const wood = lines.filter((l) => l.sec === 'wood').reduce((s, l) => s + l.total, 0);
  const alu = lines.filter((l) => l.sec === 'alu').reduce((s, l) => s + l.total, 0);
  const lw = priceOf(P, 'laborWood') / 100, la = priceOf(P, 'laborAlu') / 100, pr = priceOf(P, 'profit') / 100;
  const laborW = wood * lw, laborA = alu * la;
  const cost = wood + alu + laborW + laborA;
  const profit = cost * pr;
  return { lines, wood, alu, laborW, laborA, cost, profit, total: cost + profit };
}

export function priceHTML(P, A, hw) {
  const c = priceCalc(P, A, hw);
  const rows = (sec) =>
    c.lines.filter((l) => l.sec === sec).map((l) => `
      <tr><td>${l.label}</td><td>${fmt(l.qty, l.unit === 'م²' || l.unit === 'م' ? 2 : 0)} ${l.unit}</td>
      <td><input class="pin" type="number" min="0" step="10" data-k="${l.key}" value="${l.price}"></td>
      <td class="num">${fmt(l.total)}</td></tr>`).join('');
  const pctRow = (k, label) => `<tr><td>${label}</td><td colspan="2"><input class="pin" type="number" min="0" max="200" step="1" data-k="${k}" value="${priceOf(P, k)}"> ٪</td><td class="num">${fmt(k === 'laborWood' ? c.laborW : k === 'laborAlu' ? c.laborA : c.profit)}</td></tr>`;
  return `
  <div class="doc">
    <p class="note">الأسعار دي تقريبية ومحطوطة كبداية. عدّلها بأسعار مورّدك والحسابات هتتحدث على طول.</p>
    <h3>الخشب</h3>
    <table class="tb"><tr><th>البند</th><th>الكمية</th><th>سعر الوحدة</th><th>الإجمالي</th></tr>${rows('wood')}
      ${pctRow('laborWood', 'مصنعية الخشب (٪ من الخامات)')}
      <tr class="sub"><td colspan="3">إجمالي الخشب</td><td class="num">${fmt(c.wood + c.laborW)}</td></tr></table>
    <h3>الألوميتال</h3>
    <table class="tb"><tr><th>البند</th><th>الكمية</th><th>سعر الوحدة</th><th>الإجمالي</th></tr>${rows('alu') || '<tr><td colspan="4" class="muted">مفيش قطاعات ألوميتال في المشروع.</td></tr>'}
      ${pctRow('laborAlu', 'مصنعية الألوميتال (٪ من الخامات)')}
      <tr class="sub"><td colspan="3">إجمالي الألوميتال</td><td class="num">${fmt(c.alu + c.laborA)}</td></tr></table>
    <table class="tb tot">
      <tr><td>التكلفة</td><td class="num">${fmt(c.cost)} ج.م</td></tr>
      ${pctRow('profit', 'هامش الربح')}
      <tr class="grand"><td>الإجمالي للعميل</td><td class="num">${fmt(c.total)} ج.م</td></tr>
    </table>
  </div>`;
}

function sheetSVG(sh, P, n, mat) {
  const L = P.wood.sheetL, Wd = P.wood.sheetW, tr = P.wood.trim;
  const rects = sh.items.map((i) => {
    const x = i.x + tr, y = i.y + tr;
    const small = Math.min(i.w, i.h) < 70;
    const fs = Math.max(26, Math.min(i.h * 0.4, 60));
    // حروف متكسية: الخط الأحمر على الحرف الطويل (nL) والقصير (nW). لو القطعة اتلفت 90° بتتبدل الجهات
    const lh = i.rot ? 'v' : 'h', ln = i.nL || 0, wn = i.nW || 0;
    const seg = (side) => side === 't' ? [x, y, x + i.w, y] : side === 'b' ? [x, y + i.h, x + i.w, y + i.h] : side === 'l' ? [x, y, x, y + i.h] : [x + i.w, y, x + i.w, y + i.h];
    const longSides = lh === 'h' ? ['t', 'b'] : ['l', 'r'], shortSides = lh === 'h' ? ['l', 'r'] : ['t', 'b'];
    const marks = [...longSides.slice(0, ln), ...shortSides.slice(0, wn)].map((sd) => { const q = seg(sd); return `<line class="eb" x1="${q[0]}" y1="${q[1]}" x2="${q[2]}" y2="${q[3]}"/>`; }).join('');
    // المقاس (طول×عرض) جوه القطعة لو كبيرة كفاية، والرقم لوحده لو صغيرة
    const dims = !small && i.w >= 260 && i.h >= 110 ? `<text x="${x + i.w / 2}" y="${y + i.h / 2 + fs * 0.35 + fs * 0.9}" font-size="${fs * 0.55}" text-anchor="middle" class="pd">${Math.max(i.w, i.h)}×${Math.min(i.w, i.h)}</text>` : '';
    return `<rect class="pc" x="${x}" y="${y}" width="${i.w}" height="${i.h}"/>${marks}` +
      (small ? '' : `<text x="${x + i.w / 2}" y="${y + i.h / 2 + fs * 0.35 - (dims ? fs * 0.25 : 0)}" font-size="${fs}" text-anchor="middle" class="pt">${i.id}</text>${dims}`);
  }).join('');
  return `<figure class="sheet"><svg viewBox="0 0 ${L} ${Wd}"><rect class="sh" width="${L}" height="${Wd}"/>${rects}</svg><figcaption>لوح ${n} · ${mat} · ${sh.items.length} قطعة · استغلال ${pct(sh.eff || 0)} <span class="muted">(الخط الأحمر = تكسية حروف)</span></figcaption></figure>`;
}

function drillSVG(r) {
  const [W, H] = r.ax, door = r.ops.some((o) => o.t === 'cup');
  const sc = 1;
  const parts = r.ops.map((o) => {
    if (o.t === 'groove') return `<rect class="op" x="${o.u}" y="${o.v - o.w / 2}" width="${o.l}" height="${o.w}"/>`;
    return `<circle class="op" cx="${o.u}" cy="${o.v}" r="${o.dia / 2}"/>`;
  }).join('');
  const fs = Math.max(W, H) / 22;
  const edge = door
    ? `<line x1="0" y1="0" x2="0" y2="${H}" class="edge"/><text x="${fs * 0.4}" y="${H / 2}" font-size="${fs}" class="pt" transform="rotate(-90 ${fs * 0.4} ${H / 2})" text-anchor="middle">حرف المفصلة</text>`
    : `<line x1="0" y1="0" x2="${W}" y2="0" class="edge"/><text x="${W / 2}" y="${fs * 1.2}" font-size="${fs}" class="pt" text-anchor="middle">الحرف الأمامي</text>`;
  return `<svg viewBox="${-W * 0.03} ${-H * 0.03} ${W * 1.06 * sc} ${H * 1.06 * sc}" class="drill-svg"><rect class="sh" x="0" y="0" width="${W}" height="${H}"/>${edge}${parts}</svg>`;
}
function opText(o, door) {
  const ref = door ? 'العلوي' : 'الأمامي';
  if (o.t === 'groove') return `${o.note}: عرض ${o.w} × عمق ${o.d} مم، طول ${Math.round(o.l)} مم، بتبدأ ${Math.round(o.u)} مم من الحرف الأيسر وعلى بعد ${o.v} مم من الحرف ${ref}`;
  return `${o.note}: Ø${o.dia} × عمق ${o.d} مم، على بعد ${Math.round(o.u * 10) / 10} مم من ${door ? 'حرف المفصلة' : 'الحرف الأيسر'} و${Math.round(o.v)} مم من الحرف ${ref}`;
}
function drillHTML(g) {
  const rows = g.rows.filter((r) => r.ops && r.ops.length && r.ax);
  if (!rows.length) return '';
  return `<h4 class="dh">خريطة التخريم والفرز (Drilling and Routing)</h4><div class="drills">` + rows.map((r) => {
    const door = r.ops.some((o) => o.t === 'cup');
    return `<figure class="drill"><figcaption><b>${r.name}</b> ${r.len}×${r.wid} · عدد ${r.qty} · رقم ${r.id0}${r.qty > 1 ? '–' + (r.id0 + r.qty - 1) : ''}</figcaption>${drillSVG(r)}<ul>${r.ops.map((o) => `<li>${opText(o, door)}</li>`).join('')}</ul></figure>`;
  }).join('') + '</div>';
}

export function woodHTML(P, A) {
  if (!A.woodGroups.length) return '<p class="muted">مفيش قطع خشب.</p>';
  const W = P.wood;
  const sum = `<section class="grp"><h3>ملخص الخشب <span class="tag">لوح ${W.sheetL}×${W.sheetW}</span> <span class="tag">شفرة ${W.kerf} · تشذيب ${W.trim}</span> <span class="tag">${{ none: 'التدوير مسموح', fronts: 'عرق الضلف والأدراج مع الطول', all: 'عرق كل القطع مع الطول' }[A.grain] || ''}</span>${A.ebT ? ` <span class="tag">تكسية ${A.ebT} مم (مخصومة من مقاس القص)</span>` : ''}</h3>
    <table class="tb"><tr><th>الخامة</th><th>عدد القطع</th><th>عدد الألواح</th><th>الاستغلال</th><th>الحروف (م)</th></tr>
    ${A.woodGroups.map((g) => `<tr><td>${g.mat}</td><td class="num">${g.count}</td><td class="num"><b>${g.nSheets}</b></td><td class="num">${pct(g.nest.eff)}</td><td class="num">${fmt(g.edgeMM / 1000, 1)}</td></tr>`).join('')}
    </table></section>`;
  return sum + A.woodGroups.map((g) => `
    <section class="grp">
      <h3>${g.mat} <span class="tag">${g.nSheets} لوح</span> <span class="tag">${g.count} قطعة</span> <span class="tag ${g.nest.eff < 0.6 ? 'warn' : ''}">استغلال ${pct(g.nest.eff)}</span></h3>
      <table class="tb"><tr><th>رقم</th><th>القطعة</th><th>الطول</th><th>العرض</th><th>عدد</th><th>حروف</th>${A.ebT ? '<th>مقاس القص</th>' : ''}<th>الوحدة</th></tr>
      ${g.rows.map((r) => `<tr><td>${r.id0}${r.qty > 1 ? `–${r.id0 + r.qty - 1}` : ''}</td><td>${r.name}${r.lock ? ' <span class="muted">↔ عرق</span>' : ''}</td><td class="num">${r.len}</td><td class="num">${r.wid}</td><td class="num">${r.qty}</td>
        <td>${r.edgeMM ? `${r.nL ? `طول×${r.nL} ` : ''}${r.nW ? `عرض×${r.nW}` : ''}` : '—'}</td>${A.ebT ? `<td class="num"><b>${r.cutLen}×${r.cutWid}</b></td>` : ''}<td class="muted">${(r.units || []).join('، ') || '—'}</td></tr>`).join('')}
      </table>
      <p class="muted">إجمالي القطع: ${g.count} · إجمالي الحروف: ${fmt(g.edgeMM / 1000, 1)} م · الطول والعرض بالمللي (الطول = الأكبر)</p>
      ${drillHTML(g)}
      <div class="sheets">${g.nest.sheets.map((s, i) => sheetSVG(s, P, i + 1, g.mat)).join('')}</div>
    </section>`).join('') + leftoverTable(A);
}

// جدول مبسط في آخر التقطيع: لكل سمك، القطع بمقاسها (سم) وعددها، عشان اللي شغال يشوف يطلّعها من بواقي ألواح عنده بدل ما يجيب لوح كامل
const cm = (mm) => String(Math.round(mm) / 10);
function leftoverTable(A) {
  const rows = A.woodGroups.map((g) => {
    const m = new Map();
    g.rows.forEach((r) => { const L = r.cutLen != null ? r.cutLen : r.len, Wd = r.cutWid != null ? r.cutWid : r.wid, k = `${L}x${Wd}`; if (!m.has(k)) m.set(k, { L, W: Wd, q: 0 }); m.get(k).q += r.qty; });
    const list = [...m.values()].sort((a, b) => b.L * b.W - a.L * a.W);
    const m2 = list.reduce((s, x) => s + (x.L * x.W * x.q) / 1e6, 0);
    const txt = list.map((x) => `<span class="lo">${x.q} ${x.q === 1 || x.q > 10 ? 'قطعة' : 'قطع'} ${cm(x.L)}×${cm(x.W)}</span>`).join(' + ');
    return `<tr><td><b>${g.mat}</b></td><td>${txt}</td><td class="num">${fmt(m2, 2)}</td><td class="num">${g.nSheets}</td></tr>`;
  }).join('');
  return `<section class="grp"><h3>ملخص مبسط للقطع (للقص من بواقي الألواح) <span class="tag">المقاسات بالسنتيمتر (الطول×العرض)</span></h3>
    <table class="tb"><tr><th>الخامة</th><th>القطع</th><th>م²</th><th>ألواح لو من جديد</th></tr>${rows}</table>
    ${A.ebT ? '<p class="muted">المقاسات هنا هي مقاسات القص (بعد خصم سمك التكسية).</p>' : ''}</section>`;
}

function barSVG(bar, barL, kerf = 4) {
  let x = 0;
  const segs = bar.items.map((i) => {
    const r = `<rect class="pc" x="${x}" y="0" width="${i.len}" height="60"/><text class="pt" x="${x + i.len / 2}" y="40" font-size="30" text-anchor="middle">${i.len}</text>`;
    x += i.len + kerf;
    return r;
  }).join('');
  return `<svg viewBox="0 0 ${barL} 60" class="bar"><rect class="sh" width="${barL}" height="60"/>${segs}</svg>`;
}

export function aluHTML(P, A) {
  const prof = A.aluGroups.map((g) => {
    const pf = profileFor(g.fam, g.profile);
    const kg = pf ? g.rows.reduce((s, r) => s + r.len * r.qty, 0) / 1000 * pf.kgm : 0;
    g.spec = pf ? ` <span class="tag">مقطع ${pf.size} مم</span> <span class="tag">${Math.round(kg * 10) / 10} كجم</span>` : '';
    return `
    <section class="grp">
      <h3>${g.profile}${g.spec} <span class="tag">${g.nBars} عود</span> <span class="tag">${g.count} قطعة</span> <span class="tag">استغلال ${pct(g.nest.eff)}</span></h3>
      <table class="tb"><tr><th>رقم</th><th>القطعة</th><th>الطول (مم)</th><th>عدد</th></tr>
      ${g.rows.map((r) => `<tr><td>${r.id0}${r.qty > 1 ? `–${r.id0 + r.qty - 1}` : ''}</td><td>${r.name}</td><td class="num">${r.len}</td><td class="num">${r.qty}</td></tr>`).join('')}</table>
      <div class="bars">${g.nest.bars.map((b, i) => `<div class="barrow"><span>عود ${i + 1}</span>${barSVG(b, P.alu.barL, P.alu.kerf)}</div>`).join('')}</div>
    </section>`;
  }).join('');
  const glass = A.glass.map((g) => `
    <section class="grp">
      <h3>${g.mat} <span class="tag">${fmt(g.m2, 2)} م²</span></h3>
      <table class="tb"><tr><th>القطعة</th><th>الطول</th><th>العرض</th><th>عدد</th></tr>
      ${g.rows.map((r) => `<tr><td>${r.name}</td><td class="num">${r.len}</td><td class="num">${r.wid}</td><td class="num">${r.qty}</td></tr>`).join('')}</table>
    </section>`).join('');
  if (!prof && !glass) return '<p class="muted">مفيش قطاعات ألوميتال في المشروع.</p>';
  return prof + glass;
}

export function orderHTML(P, A, hw, warnings) {
  const d = P.type === 'kitchen'
    ? `مطبخ · طول الحائط ${P.kitchen.wallLen} مم`
    : `دريسينج · ${P.dressing.W}×${P.dressing.H}×${P.dressing.D} مم`;
  const hwl = [
    hw.hinges ? `مفصلات: ${hw.hinges}` : '', hw.lifts ? `رافعات: ${hw.lifts}` : '', hw.slides ? `سكك درج: ${hw.slides} طقم` : '',
    hw.legs ? `أرجل: ${hw.legs}` : '', hw.handles ? `مقابض: ${hw.handles}` : '', hw.brackets ? `حوامل سيخ: ${hw.brackets}` : '',
    ...(P.extras || []).filter((e) => e.qty > 0).map((e) => { const it = allAccessories().find((x) => x.key === e.key); return it ? `${it.name}: ${e.qty}` : ''; })
  ].filter(Boolean).join(' · ');
  return `
  <div class="doc print-doc">
    ${BRAND}
    <h1>أمر تشغيل: ${P.name}</h1>
    ${clientBlock(P)}
    <p>${d} · ${new Date().toLocaleDateString('ar-EG')}</p>
    ${hwl ? `<p>${hwl}</p>` : ''}
    ${warnings.length ? `<h3>تنبيهات</h3><ul>${warnings.map((w) => `<li>${w.msg}</li>`).join('')}</ul>` : ''}
    ${elevationSVG(P)}
    ${scheduleHTML(P)}
    <h2>قسم الخشب</h2>${woodHTML(P, A)}
    <h2>قسم الألوميتال والزجاج</h2>${aluHTML(P, A)}
  </div>`;
}

// لوجو كيتشو (الكلمة) أعلى الورق والمطبوعات
export const BRAND = '<div class="docbrand"><img src="kitchu-wordmark.svg" alt="Kitchu"></div>';
const clientBlock = (P) => {
  const c = P.client || {};
  if (!c.name && !c.phone && !c.address && !c.date) return '';
  return `<table class="tb client"><tr><th>العميل</th><td>${c.name || '—'}</td><th>التليفون</th><td>${c.phone || '—'}</td></tr>
    <tr><th>العنوان</th><td>${c.address || '—'}</td><th>تاريخ التسليم</th><td>${c.date || '—'}</td></tr></table>`;
};

// مسقط أمامي للمطبخ بالمقاسات (سفلي وعلوي ولوفت)
export function elevationSVG(P) {
  if (P.type !== 'kitchen') return '';
  const k = P.kitchen, H = k.ceilingH, X0 = -150, Wt = k.wallLen + 300, Y0 = -260, Ht = H + 560;
  const fy = (y) => H - y;
  let body = '';
  const baseTop = k.plinth + k.baseH;
  const drawRow = (list, row) => {
    let x = 0, n = 0;
    list.forEach((u) => {
      if (u.abs) return;
      n++;
      x += u.gap || 0;
      const sp = APPL[u.k];
      const h = u.h != null ? u.h : sp ? sp.h : row === 'base' ? k.baseH : k.wallH;
      const y0 = u.y != null ? u.y : row === 'base' ? (sp ? 0 : k.plinth) : k.wallBottom;
      const cls = sp ? 'el app' : 'el';
      body += `<rect class="${cls}" x="${x}" y="${fy(y0 + h)}" width="${u.w}" height="${h}"/>`;
      const mid = x + u.w / 2;
      if (u.k === 'drawers' || u.k === 'drawers2' || u.k === 'drawers4') { const nn = u.k === 'drawers2' ? 2 : u.k === 'drawers4' ? 4 : 3; for (let q = 1; q < nn; q++) body += `<line class="el" x1="${x}" x2="${x + u.w}" y1="${fy(y0 + (h * q) / nn)}" y2="${fy(y0 + (h * q) / nn)}"/>`; }
      else if (!sp && u.w > 600 && !u.single) body += `<line class="el" x1="${mid}" x2="${mid}" y1="${fy(y0)}" y2="${fy(y0 + h)}"/>`;
      body += `<text class="eln" x="${mid}" y="${fy(y0 + h / 2)}" text-anchor="middle">${row === 'base' ? 'س' : 'ع'}${n}</text>`;
      body += `<text class="eld" x="${mid}" y="${fy(row === 'base' ? 0 : y0) + (row === 'base' ? 90 : 90 + 0)}" text-anchor="middle">${u.w}</text>`;
      const L = u.loft;
      if (row === 'wall' && L && L.on) {
        const ly0 = L.y != null ? L.y : y0 + h, lh = L.toCeiling ? Math.max(100, H - ly0 - 5) : L.h;
        body += `<rect class="el lo" x="${x}" y="${fy(ly0 + lh)}" width="${u.w}" height="${lh}"/><text class="eld" x="${mid}" y="${fy(ly0 + lh / 2)}" text-anchor="middle">${Math.round(lh)}</text>`;
      }
      x += u.w;
    });
    return x;
  };
  const xb = drawRow(k.base, 'base');
  drawRow(k.wall, 'wall');
  body += `<line class="el" x1="0" x2="${Math.max(xb, k.wallLen)}" y1="${fy(baseTop)}" y2="${fy(baseTop)}" stroke-dasharray="20 14"/>`;
  body += `<line class="dm" x1="0" x2="${k.wallLen}" y1="${Y0 + 80}" y2="${Y0 + 80}"/><text class="eld" x="${k.wallLen / 2}" y="${Y0 + 60}" text-anchor="middle">${k.wallLen} مم</text>`;
  body += `<line class="dm" x1="${X0 + 60}" x2="${X0 + 60}" y1="${fy(0)}" y2="${fy(H)}"/><text class="eld" transform="translate(${X0 + 40} ${H / 2}) rotate(-90)" text-anchor="middle">${H}</text>`;
  return `<figure class="elev"><figcaption>مسقط أمامي (س = وحدة سفلية، ع = وحدة علوية، بالمم)</figcaption>
    <svg viewBox="${X0} ${Y0} ${Wt} ${Ht}" class="elsvg"><rect x="${X0}" y="${Y0}" width="${Wt}" height="${Ht}" fill="none"/>${body}</svg></figure>`;
}

// جدول الوحدات: النوع والمقاسات
export function scheduleHTML(P) {
  if (P.type !== 'kitchen') return '';
  const k = P.kitchen, rows = [];
  const add = (list, row, tag) => list.forEach((u, i) => {
    const sp = APPL[u.k];
    const h = u.h != null ? u.h : sp ? sp.h : row === 'base' ? k.baseH : k.wallH, d = u.d != null ? u.d : sp ? sp.d : row === 'base' ? k.depth : k.wallD;
    const notes = [u.single ? 'ضلفة واحدة' : '', u.up ? 'بتفتح لفوق' : '', u.loft && u.loft.on ? 'طبقة تانية فوقها' : '', u.abs ? 'جناح/جزيرة' : ''].filter(Boolean).join('، ');
    rows.push(`<tr><td>${tag}${i + 1}</td><td>${row === 'base' ? 'سفلي' : 'علوي'}</td><td>${KITCHEN_KINDS[u.k] || u.k}</td><td class="num">${u.w}</td><td class="num">${h}</td><td class="num">${d}</td><td>${notes || '—'}</td></tr>`);
  });
  add(k.base, 'base', 'س'); add(k.wall, 'wall', 'ع');
  return `<h3>جدول الوحدات</h3><table class="tb"><tr><th>#</th><th>الصف</th><th>النوع</th><th>العرض</th><th>الارتفاع</th><th>العمق</th><th>ملاحظات</th></tr>${rows.join('')}</table>`;
}

// تقرير المشتريات: كل البنود بكمياتها وأسعارها
export function purchasesHTML(P, A, hw) {
  const c = priceCalc(P, A, hw);
  const sec = (name, key) => {
    const ls = c.lines.filter((l) => l.sec === key);
    if (!ls.length) return '';
    return `<h3>${name}</h3><table class="tb"><tr><th>البند</th><th>الكمية</th><th>سعر الوحدة</th><th>الإجمالي</th></tr>${ls.map((l) => `<tr><td>${l.label}</td><td class="num">${fmt(l.qty, l.unit === 'م²' || l.unit === 'م' ? 2 : 0)} ${l.unit}</td><td class="num">${fmt(l.price)}</td><td class="num">${fmt(l.total)}</td></tr>`).join('')}
      <tr class="sub"><td colspan="3">إجمالي ${name}</td><td class="num">${fmt(ls.reduce((s, l) => s + l.total, 0))}</td></tr></table>`;
  };
  return `<div class="doc print-doc">${BRAND}<h1>قائمة المشتريات: ${P.name}</h1>${clientBlock(P)}<p>${new Date().toLocaleDateString('ar-EG')} · الأسعار من مكتبة الاكسسوارات وتبويب التسعير</p>
    ${sec('الخشب والاكسسوارات', 'wood')}${sec('الألوميتال والزجاج', 'alu')}
    <table class="tb tot"><tr class="grand"><td>إجمالي الخامات والاكسسوارات</td><td class="num">${fmt(c.wood + c.alu)} ج.م</td></tr></table></div>`;
}





