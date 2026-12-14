// التقطيع: ألواح (2D) للخشب، وأعواد (1D) للألوميتال
export function nest2D(pieces, L, Wd, kerf, trim, rotate) {
  const UL = L - 2 * trim, UW = Wd - 2 * trim;
  const sheets = [], unplaced = [];
  // p.lock = قطعة عرقها لازم يمشي مع طول اللوح (ممنوع تدويرها)
  const items = pieces.map((p) => ({ p, a: Math.max(p.len, p.wid), b: Math.min(p.len, p.wid) }));
  items.sort((x, y) => y.b - x.b || y.a - x.a);

  const placeIn = (sh, a, b, rot, it) => {
    for (const st of sh.strips) {
      if (b <= st.h && st.x + a <= UL) {
        sh.items.push({ id: it.p.id, name: it.p.name, x: st.x, y: st.y, w: a, h: b, rot, nL: it.p.nL, nW: it.p.nW });
        st.x += a + kerf;
        return true;
      }
    }
    if (sh.nextY + b <= UW && a <= UL) {
      const st = { y: sh.nextY, h: b, x: 0 };
      sh.strips.push(st);
      sh.nextY += b + kerf;
      sh.items.push({ id: it.p.id, name: it.p.name, x: 0, y: st.y, w: a, h: b, rot, nL: it.p.nL, nW: it.p.nW });
      st.x += a + kerf;
      return true;
    }
    return false;
  };
  const tryAll = (a, b, rot, it) => sheets.some((sh) => placeIn(sh, a, b, rot, it));

  for (const it of items) {
    const { a, b } = it;
    const fits = a <= UL && b <= UW;
    const fitsR = rotate && !it.p.lock && b <= UL && a <= UW;
    if (!fits && !fitsR) { unplaced.push(it.p); continue; }
    if (fits && tryAll(a, b, false, it)) continue;
    if (fitsR && tryAll(b, a, true, it)) continue;
    const sh = { items: [], strips: [], nextY: 0 };
    sheets.push(sh);
    if (fits) placeIn(sh, a, b, false, it);
    else placeIn(sh, b, a, true, it);
  }
  // نسبة استغلال كل لوح لوحده (مساحة القطع / مساحة اللوح)
  sheets.forEach((sh) => { sh.used = sh.items.reduce((s, i) => s + i.w * i.h, 0); sh.eff = sh.used / (L * Wd); });
  const area = pieces.reduce((s, p) => s + p.len * p.wid, 0);
  const eff = sheets.length ? area / (sheets.length * L * Wd) : 0;
  return { sheets, unplaced, eff };
}

export function nest1D(items, barL, kerf, trim) {
  const U = barL - 2 * trim;
  const bars = [], unplaced = [];
  const sorted = [...items].sort((a, b) => b.len - a.len);
  for (const it of sorted) {
    if (it.len > U) { unplaced.push(it); continue; }
    let bar = bars.find((b) => b.used + it.len <= U);
    if (!bar) { bar = { items: [], used: 0 }; bars.push(bar); }
    bar.items.push(it);
    bar.used += it.len + kerf;
  }
  const total = items.reduce((s, i) => s + i.len, 0);
  const eff = bars.length ? total / (bars.length * barL) : 0;
  return { bars, unplaced, eff };
}

// اسم الوحدة اللي القطعة تابعة لها (من حقل mod) عشان النجار يعرف القطعة بتتركّب فين
export function modLabel(m) {
  if (!m) return '';
  const [k, n] = String(m).split(':'), i = Number(n);
  if (k === 'base') return `سفلي ${i + 1}`;
  if (k === 'wall') return `علوي ${i + 1}`;
  if (k === 'loft') return `دور تاني ${i + 1}`;
  if (k === 'sec') return `قسم ${i + 1}`;
  if (k === 'dress') return 'الدولاب';
  if (k === 'obj') return 'قطعة مرسومة';
  return '';
}

const edgeCount = (edges, len) => {
  let nL = 0, nW = 0, mm = 0;
  edges.forEach((e) => { mm += e; if (Math.abs(e - len) < 3) nL++; else nW++; });
  return { nL, nW, mm };
};

export function analyze(P, parts) {
  const W = P.wood, A = P.alu;
  const out = { woodGroups: [], aluGroups: [], glass: [], edgeMM: 0, problems: [] };
  // اتجاه العرق: none = التدوير مسموح، fronts = الضلف والأدراج بس عرقها مع طول اللوح، all = كل القطع
  const grain = W.grain || (W.rotate === false ? 'all' : 'none');
  const ebT = Math.max(0, Number(W.ebT) || 0);
  const isFront = (g) => g === 'door' || g === 'drawer' || g === 'sdoor';
  out.grain = grain; out.ebT = ebT;

  // خشب
  const byMat = {};
  parts.filter((p) => p.kind === 'sheet' && !p.nocut).forEach((p) => { (byMat[p.mat] = byMat[p.mat] || []).push(p); });
  Object.keys(byMat).sort().forEach((mat) => {
    const map = new Map();
    byMat[mat].forEach((p) => {
      const key = `${p.name}|${p.len}|${p.wid}|${p.edges.map(Math.round).join(',')}|${JSON.stringify(p.ops || [])}|${isFront(p.group) ? 'f' : ''}`;
      if (!map.has(key)) map.set(key, { name: p.name, len: p.len, wid: p.wid, qty: 0, edges: p.edges, cat: p.cat, ops: p.ops || [], ax: p.ax, units: new Set(), lock: grain === 'all' || (grain === 'fronts' && isFront(p.group)) });
      const r = map.get(key);
      r.qty++;
      const lb = modLabel(p.mod);
      if (lb) r.units.add(lb);
    });
    let idn = 1;
    const rows = [...map.values()].sort((a, b) => b.len * b.wid - a.len * a.wid);
    const pieces = [];
    let edgeMM = 0;
    rows.forEach((r) => {
      r.id0 = idn;
      r.units = [...r.units];
      const ec = edgeCount(r.edges, r.len);
      r.nL = ec.nL; r.nW = ec.nW; r.edgeMM = ec.mm * r.qty;
      edgeMM += r.edgeMM;
      // مقاس القص = المقاس النهائي - سمك شريط التكسية على كل حرف متكسي
      r.cutLen = r.len - ebT * r.nW; r.cutWid = r.wid - ebT * r.nL;
      for (let q = 0; q < r.qty; q++) pieces.push({ id: idn++, name: r.name, len: r.cutLen, wid: r.cutWid, nL: r.nL, nW: r.nW, lock: r.lock });
    });
    const nest = nest2D(pieces, W.sheetL, W.sheetW, W.kerf, W.trim, true);
    nest.unplaced.forEach((p) => out.problems.push({ lv: 'warn', msg: `القطعة "${p.name}" (${p.len}×${p.wid}) أكبر من اللوح ${W.sheetL}×${W.sheetW}. لازم تتقسم.` }));
    // رقم اللوح ومكان كل قطعة، للتصدير (CSV)
    const where = new Map();
    nest.sheets.forEach((sh, si) => sh.items.forEach((i) => where.set(i.id, { sheet: si + 1, x: i.x + W.trim, y: i.y + W.trim, rot: !!i.rot })));
    out.woodGroups.push({ mat, rows, nest, where, nSheets: nest.sheets.length, edgeMM, count: pieces.length });
    out.edgeMM += edgeMM;
  });

  // ألوميتال
  const byProf = {};
  parts.filter((p) => p.kind === 'alu').forEach((p) => { (byProf[p.profile] = byProf[p.profile] || []).push(p); });
  Object.keys(byProf).sort().forEach((profile) => {
    const ps = byProf[profile];
    const map = new Map();
    ps.forEach((p) => {
      const key = `${p.name}|${p.len}`;
      if (!map.has(key)) map.set(key, { name: p.name, len: p.len, qty: 0 });
      map.get(key).qty++;
    });
    const rows = [...map.values()].sort((a, b) => b.len - a.len);
    let idn = 1;
    const items = [];
    rows.forEach((r) => { r.id0 = idn; for (let q = 0; q < r.qty; q++) items.push({ id: idn++, name: r.name, len: r.len }); });
    const nest = nest1D(items, A.barL, A.kerf, 10);
    nest.unplaced.forEach((i) => out.problems.push({ lv: 'warn', msg: `قطاع "${profile}" طوله ${i.len} مم أطول من العود ${A.barL}.` }));
    out.aluGroups.push({ profile, fam: ps[0].fam, rows, nest, nBars: nest.bars.length, count: items.length });
  });

  // زجاج / مراية
  const byG = {};
  parts.filter((p) => p.kind === 'glass').forEach((p) => { (byG[p.mat] = byG[p.mat] || []).push(p); });
  Object.keys(byG).sort().forEach((mat) => {
    const map = new Map();
    byG[mat].forEach((p) => {
      const key = `${p.name}|${p.len}|${p.wid}`;
      if (!map.has(key)) map.set(key, { name: p.name, len: p.len, wid: p.wid, qty: 0 });
      map.get(key).qty++;
    });
    const rows = [...map.values()];
    const m2 = rows.reduce((s, r) => s + (r.len * r.wid * r.qty) / 1e6, 0);
    out.glass.push({ mat, rows, m2 });
  });
  return out;
}
