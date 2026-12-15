// التصميم الافتراضي: يرص مطبخ حسب مصدر المياه ومصدر الغاز والأبواب والشبابيك على الحوائط المرسومة
// المنطق: الحوض (ومعاه غسالة الأطباق والغسالة) عند مصدر المياه، البوتاجاز عند مصدر الغاز، التلاجة بعيد عنهم وبعيد عن الأبواب
import { APPL, newUnit } from './model.js?v=22';

const len = (w) => Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]);

// إطار الحائط: بنفس منطق لزق المنتج (applyPlace) عشان المقاسات المحلية تطابق بالظبط
function frame(P, w) {
  const pl = P.plan, cen = [0, 0];
  pl.walls.forEach((x) => { cen[0] += (x.a[0] + x.b[0]) / 2; cen[1] += (x.a[1] + x.b[1]) / 2; });
  cen[0] /= pl.walls.length; cen[1] /= pl.walls.length;
  const mid = [(w.a[0] + w.b[0]) / 2, (w.a[1] + w.b[1]) / 2], L = len(w) || 1;
  const ux = (w.b[0] - w.a[0]) / L, uz = (w.b[1] - w.a[1]) / L;
  const interiorLeft = (-uz * (cen[0] - mid[0]) + ux * (cen[1] - mid[1])) > 0;
  const fromB = !interiorLeft, t = w.t || pl.t;
  const loc = (o) => { const s0 = fromB ? L - o.off - o.w : o.off, s1 = fromB ? L - o.off : o.off + o.w; return [s0 - t / 2, s1 - t / 2]; };
  return { L, t, fromB, clear: L - t, loc, start: fromB ? w.b : w.a, end: fromB ? w.a : w.b, cen };
}

// يدّي أي مسافة n أبواب بعرض متساوي تقريبًا
function fill(n, kind = 'door') {
  if (n < 50) return [];
  const cnt = Math.max(1, Math.ceil(n / 800 - 0.001)), w = Math.floor(n / cnt / 10) * 10, out = [];
  for (let i = 0; i < cnt - 1; i++) out.push({ k: kind, w });
  out.push({ k: kind, w: n - w * (cnt - 1) });
  return out;
}

const bbox = (pts) => ({ x0: Math.min(...pts.map((p) => p[0])), x1: Math.max(...pts.map((p) => p[0])), z0: Math.min(...pts.map((p) => p[1])), z1: Math.max(...pts.map((p) => p[1])) });

export function autoDesign(P, o = {}) {
  const pl = P.plan, k = P.kitchen;
  if (!pl.walls.length) return { ok: false, msg: 'ارسم الحوائط الأول من Draw My Space.' };
  const water = pl.ops.find((q) => q.kind === 'water'), gas = pl.ops.find((q) => q.kind === 'gas');
  let wall = o.wall != null ? pl.walls.find((x) => x.id === o.wall) : null;
  if (!wall && P.place && P.place.on) wall = pl.walls.find((x) => x.id === P.place.wall);
  if (!wall && water) wall = pl.walls.find((x) => x.id === water.wall);
  if (!wall) wall = [...pl.walls].sort((a, b) => len(b) - len(a))[0];
  const DEP = k.depth, WD_ = k.wallD, ceil = pl.h || k.ceilingH;
  const wallById = (id) => pl.walls.find((x) => x.id === id);

  // خريطة من العالم لإطار حائط: x على طول الحائط (من بدايته) و z للداخل (من وجه الحائط)
  const mapOf = (w) => {
    const F = frame(P, w), sx = F.start[0], sz = F.start[1], L = Math.hypot(F.end[0] - sx, F.end[1] - sz) || 1;
    const ux = (F.end[0] - sx) / L, uz = (F.end[1] - sz) / L;
    let nx = -uz, nz = ux;
    if ((F.cen[0] - sx) * nx + (F.cen[1] - sz) * nz < 0) { nx = -nx; nz = -nz; }
    const h = F.t / 2;
    return { F, ux, uz, nx, nz, pt: (p) => [(p[0] - sx) * ux + (p[1] - sz) * uz - h, (p[0] - sx) * nx + (p[1] - sz) * nz - h] };
  };
  const opSeg = (q) => {
    const w2 = wallById(q.wall), L2 = len(w2) || 1, dx = (w2.b[0] - w2.a[0]) / L2, dz = (w2.b[1] - w2.a[1]) / L2;
    return { w2, dx, dz, p0: [w2.a[0] + dx * q.off, w2.a[1] + dz * q.off], p1: [w2.a[0] + dx * (q.off + q.w), w2.a[1] + dz * (q.off + q.w)] };
  };
  // مناطق ممنوع تتحط فيها وحدات: قدّام الأبواب (فتحة الباب + مسافة فتحه)
  const doorRects = (M) => pl.ops.filter((q) => q.kind === 'door' && wallById(q.wall)).map((q) => {
    const { dx, dz, p0, p1 } = opSeg(q), mid = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2];
    let nx = -dz, nz = dx;
    if ((M.F.cen[0] - mid[0]) * nx + (M.F.cen[1] - mid[1]) * nz < 0) { nx = -nx; nz = -nz; }
    const C = Math.min(q.w, 900), m = 100, a0 = [p0[0] - dx * m, p0[1] - dz * m], a1 = [p1[0] + dx * m, p1[1] + dz * m];
    return bbox([a0, a1, [a0[0] + nx * C, a0[1] + nz * C], [a1[0] + nx * C, a1[1] + nz * C]].map(M.pt));
  });
  const winRects = (M) => pl.ops.filter((q) => q.kind === 'window' && wallById(q.wall)).map((q) => { const { p0, p1 } = opSeg(q); return bbox([p0, p1].map(M.pt)); });
  // أطول جزء حر من مدى [lo, hi] بعد استبعاد فترات ممنوعة
  const longestFree = (lo, hi, blocks, minLen) => {
    const bl = blocks.map(([x0, x1]) => [Math.max(lo, x0), Math.min(hi, x1)]).filter(([x0, x1]) => x1 > x0).sort((p, q) => p[0] - q[0]);
    let cur = lo; const segs = [];
    bl.forEach(([x0, x1]) => { if (x0 > cur) segs.push([cur, x0]); cur = Math.max(cur, x1); });
    if (cur < hi) segs.push([cur, hi]);
    const ok = segs.map(([x0, x1]) => [Math.ceil(x0 / 10) * 10, Math.floor(x1 / 10) * 10]).filter(([x0, x1]) => x1 - x0 >= minLen);
    return ok.length ? ok.sort((p, q) => (q[1] - q[0]) - (p[1] - p[0]))[0] : null;
  };

  // الحائط الرئيسي: أطول جزء حر
  const calc = (w) => {
    const M = mapOf(w), F = M.F;
    const blocks = doorRects(M).filter((r) => r.z1 > -200 && r.z0 < DEP + 50).map((r) => [r.x0, r.x1]);
    const seg = longestFree(0, F.clear, blocks, 1200);
    return seg ? { w, M, F, a: seg[0], b: seg[1], rl: seg[1] - seg[0] } : null;
  };
  let R = calc(wall);
  // حائط المياه/الغاز قصير (حتة صغيرة): لو المستخدم ما حددش حائط بنفسه ندوّر على أقرب حائط أطول
  if ((!R || R.rl < 1800) && o.wall == null) {
    let pt = [wall.a[0], wall.a[1]];
    if (water && wallById(water.wall)) { const s = opSeg(water); pt = [(s.p0[0] + s.p1[0]) / 2, (s.p0[1] + s.p1[1]) / 2]; }
    const dist = (w) => { const m = [(w.a[0] + w.b[0]) / 2, (w.a[1] + w.b[1]) / 2]; return Math.hypot(m[0] - pt[0], m[1] - pt[1]); };
    const alt = pl.walls.filter((x) => x.id !== wall.id).sort((x, y) => dist(x) - dist(y)).map(calc).find((c) => c && c.rl >= 1800);
    if (alt) { R = alt; wall = alt.w; }
  }
  if (!R) return { ok: false, msg: 'مفيش جزء حر في الحائط ده طوله 120 سم على الأقل (غير قدّام الأبواب). جرّب حائط تاني.' };
  const { M, F, a, b, rl } = R;
  const doorR = doorRects(M), winR = winRects(M);

  /* ---------- مسارات الرص: الحائط الرئيسي + جناحين جنب + الحائط المقابل ---------- */
  const runs = { main: { name: 'main', t0: 0, t1: rl, placed: [] } };
  const dotMain = (w2) => Math.abs(((w2.b[0] - w2.a[0]) * M.ux + (w2.b[1] - w2.a[1]) * M.uz) / (len(w2) || 1));
  // الحايط الجنبي عند الركن: أطول حائط عمودي على الرئيسي ليه طرف قريب من الركن (مش حتة صغيرة)
  const adj = (pt) => pl.walls.filter((q) => q.id !== wall.id && dotMain(q) < 0.3 && (Math.hypot(q.a[0] - pt[0], q.a[1] - pt[1]) < F.t * 1.5 || Math.hypot(q.b[0] - pt[0], q.b[1] - pt[1]) < F.t * 1.5)).sort((x, y) => len(y) - len(x))[0];
  const sideDefs = [];
  if (a <= 60) { const q = adj(F.start); if (q) sideDefs.push(['L', q]); }
  if (b >= F.clear - 60) { const q = adj(F.end); if (q) sideDefs.push(['R', q]); }
  sideDefs.forEach(([side, q]) => {
    const room = len(q) - (q.t || pl.t) - DEP;
    if (room < 500) return;
    const bandX = side === 'L' ? [a - 200, a + DEP + 50] : [b - DEP - 50, b + 200];
    const blocks = doorR.filter((r) => r.x1 > bandX[0] && r.x0 < bandX[1]).map((r) => [r.z0 - DEP, r.z1 - DEP]);
    const seg = longestFree(0, room, blocks, 500);
    if (seg) runs[side] = { name: side, t0: seg[0], t1: seg[1], placed: [], q, room };
  });

  // الحائط المقابل (بس لو في مصدر مياه/غاز عليه ومساحة ممر كفاية)
  let oppInfo = null;
  pl.walls.filter((w2) => w2.id !== wall.id && dotMain(w2) > 0.95).forEach((w2) => {
    const pa = M.pt(w2.a), pb = M.pt(w2.b), zc = (pa[1] + pb[1]) / 2, Dz = zc - (w2.t || pl.t) / 2;
    if (Math.abs(pa[1] - pb[1]) > 50 || Dz - 2 * DEP < 800 || Dz > 6000) return;
    const ov = Math.min(Math.max(pa[0], pb[0]), b) - Math.max(Math.min(pa[0], pb[0]), a);
    if (ov >= 600 && (!oppInfo || ov > oppInfo.ov)) oppInfo = { w2, Dz, ov, lo: Math.max(Math.min(pa[0], pb[0]), a), hi: Math.min(Math.max(pa[0], pb[0]), b) };
  });
  if (oppInfo) {
    const blocks = doorR.filter((r) => r.z1 > oppInfo.Dz - DEP - 50 && r.z0 < oppInfo.Dz + 200).map((r) => [r.x0, r.x1]);
    const seg = longestFree(oppInfo.lo, oppInfo.hi, blocks, 600);
    if (seg) runs.opp = { name: 'opp', t0: seg[0] - a, t1: seg[1] - a, placed: [], Dz: oppInfo.Dz };
  }

  // مصدر (مياه/غاز) -> أي مسار ومكانه على المسار
  const classify = (src) => {
    if (!src || !wallById(src.wall)) return null;
    const { w2, p0, p1 } = opSeg(src), mid = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2], [xs, zs] = M.pt(mid);
    if (src.wall === wall.id || zs < 100) return { run: 'main', t: Math.max(0, Math.min(rl, xs - a)) };
    const dm = dotMain(w2);
    if (dm < 0.3) {
      const side = (xs - a) < rl / 2 ? 'L' : 'R';
      if (runs[side]) return { run: side, t: zs - DEP };
      return { run: 'main', t: Math.max(0, Math.min(rl, xs - a)) };
    }
    if (dm > 0.9 && runs.opp && zs > 1000) return { run: 'opp', t: xs - a };
    return { run: 'main', t: Math.max(0, Math.min(rl, xs - a)) };
  };
  let wC = classify(water), gC = classify(gas);
  const notes = [];
  if (!water) notes.push('من غير مصدر مياه: الحوض اتحط عند الشباك أو في النص');
  if (!gas) notes.push('من غير مصدر غاز: البوتاجاز اتحط في مكان مناسب');

  /* ---------- المكونات ---------- */
  const op = { cooker: o.cooker === 4 ? 4 : 5, fridge: o.fridge !== false, dish: o.dish !== false, washer: !!o.washer, micro: !!o.micro };
  const ckKind = op.cooker === 4 ? 'cooker' : 'cooker90', CW = APPL[ckKind].w, FW = APPL.fridge.w;
  const runLen = (r) => r.t1 - r.t0;
  // الحوض عند المياه (أو الشباك أو نص الحائط الرئيسي)
  let sinkRun = wC ? runs[wC.run] : runs.main, sinkT = wC ? wC.t : null;
  if (sinkT == null) {
    const wi = winR.find((r) => r.x1 > a && r.x0 < b && r.z0 < DEP);
    sinkT = wi ? (wi.x0 + wi.x1) / 2 - a : rl / 2;
  }
  if (runLen(sinkRun) < 800) { sinkRun = runs.main; sinkT = rl / 2; notes.push('مصدر المياه على حائط مفيهوش مكان للحوض'); }
  const cookRun = gC && runLen(runs[gC.run]) >= CW ? runs[gC.run] : null;
  const budget = {}; Object.keys(runs).forEach((n) => { budget[n] = runLen(runs[n]); });
  budget[sinkRun.name] -= 800;
  const cookHome = cookRun || (budget.main >= CW ? runs.main : Object.values(runs).find((r) => budget[r.name] >= CW) || null);
  if (cookHome) budget[cookHome.name] -= CW;
  let fridgeHome = null;
  if (op.fridge) { fridgeHome = [runs.main, ...Object.values(runs)].find((r) => budget[r.name] >= FW) || null; if (fridgeHome) budget[fridgeHome.name] -= FW; }
  const wantDish = op.dish && budget[sinkRun.name] >= 600; if (wantDish) budget[sinkRun.name] -= 600;
  const wantWash = op.washer && budget[sinkRun.name] >= 600; if (wantWash) budget[sinkRun.name] -= 600;
  const overflow = [];
  if (op.dish && !wantDish) overflow.push({ k: 'dishwasher', w: 600, cat: 'block' });
  if (op.washer && !wantWash) overflow.push({ k: 'washer', w: 600, cat: 'block' });
  const pending = [];
  if (!cookHome) pending.push('بوتاجاز');
  if (op.fridge && !fridgeHome) pending.push('تلاجة');

  /* ---------- الرص داخل المسار ---------- */
  const edgesOf = (r) => { const e = [r.t0, r.t1]; r.placed.forEach((p) => e.push(p.s, p.s + p.w)); return e; };
  const okAt = (r, it, s, gm) => s >= r.t0 && s + it.w <= r.t1 && r.placed.every((p) => {
    const need = it.avoid && it.avoid.includes(p.cat) ? gm : 0;
    return s + it.w <= p.s - need || s >= p.s + p.w + need;
  });
  const place = (r, it, desired) => {
    const snap = (s) => { edgesOf(r).forEach((e) => { if (s !== e && Math.abs(s - e) < 150) s = e; if (s + it.w !== e && Math.abs(s + it.w - e) < 150) s = e - it.w; }); return s; };
    const d0 = Math.round(Math.max(r.t0, Math.min(r.t1 - it.w, desired)) / 10) * 10;
    for (const gm of [300, 0]) {
      const cands = [snap(d0), ...edgesOf(r).flatMap((e) => [e, e - it.w])].filter((s) => okAt(r, it, s, gm));
      if (cands.length) {
        const s = cands.sort((x, y) => Math.abs(x - d0) - Math.abs(y - d0))[0];
        r.placed.push({ ...it, s }); return true;
      }
    }
    return false;
  };
  // حوض + غسالة أطباق + غسالة ملابس: كتلة واحدة، والحوض في نص مصدر المياه لو أمكن
  {
    const sr = sinkRun, extra = [];
    if (wantDish) extra.push({ k: 'dishwasher', w: 600, cat: 'block' });
    if (wantWash) extra.push({ k: 'washer', w: 600, cat: 'block' });
    const sink = { k: 'sink', w: 800, cat: 'block' };
    const roomLeft = sinkT - sr.t0, roomRight = sr.t1 - sinkT;
    let seq;
    if (extra.length === 2) seq = [extra[0], sink, extra[1]];
    else if (extra.length === 1) seq = roomLeft >= roomRight ? [extra[0], sink] : [sink, extra[0]];
    else seq = [sink];
    const bw = seq.reduce((s, q) => s + q.w, 0), off = seq.slice(0, seq.indexOf(sink)).reduce((s, q) => s + q.w, 0);
    let s0 = Math.round(Math.max(sr.t0, Math.min(sr.t1 - bw, sinkT - 400 - off)) / 10) * 10;
    seq.forEach((q) => { sr.placed.push({ ...q, s: s0 }); s0 += q.w; });
  }
  const blockC = sinkRun.placed.reduce((s, p) => s + p.s + p.w / 2, 0) / sinkRun.placed.length;
  const farEnd = (r, w) => {
    const cs = r.placed.map((p) => p.s + p.w / 2);
    const m = cs.length ? cs.reduce((x, y) => x + y, 0) / cs.length : (r.t0 + r.t1) / 2;
    return m < (r.t0 + r.t1) / 2 ? r.t1 - w : r.t0;
  };
  const cooker = { k: ckKind, w: CW, cat: 'cooker', avoid: ['block', 'fridge'] }, fridge = { k: 'fridge', w: FW, cat: 'fridge', avoid: ['cooker'] };
  if (cookHome && !gC) {
    // من غير غاز: البوتاجاز بعيد عن الحوض (والتلاجة في الطرف التاني لو في نفس المسار)
    const pr = cookHome === sinkRun ? farEnd(cookHome, CW) + (farEnd(cookHome, CW) === cookHome.t0 ? (fridgeHome === cookHome ? FW : 0) : -(fridgeHome === cookHome ? FW : 0)) : (cookHome.t0 + cookHome.t1) / 2 - CW / 2;
    if (!place(cookHome, cooker, pr)) pending.push('بوتاجاز');
  } else if (cookHome) {
    const dsr = gC && cookRun === cookHome ? gC.t - CW / 2 : farEnd(cookHome, CW);
    if (!place(cookHome, cooker, dsr)) pending.push('بوتاجاز');
  }
  const fridgeDesired = (r) => (r === runs.main && runs.L && !runs.R ? r.t1 - FW : r === runs.main && runs.R && !runs.L ? r.t0 : farEnd(r, FW));
  if (fridgeHome && !place(fridgeHome, fridge, fridgeDesired(fridgeHome))) {
    const alt = Object.values(runs).find((r) => r !== fridgeHome && place(r, fridge, fridgeDesired(r)));
    if (!alt) pending.push('تلاجة');
  }
  overflow.forEach((it) => {
    const near = sinkRun.name === 'L' ? 0 : sinkRun.name === 'R' ? runs.main.t1 : blockC;
    const targets = [runs.main, ...Object.values(runs).filter((r) => r !== runs.main && r !== sinkRun)];
    if (!targets.some((r) => place(r, it, r === runs.main ? near : (r.t0 + r.t1) / 2))) pending.push(it.k === 'washer' ? 'غسالة ملابس' : 'غسالة أطباق');
    else notes.push((it.k === 'washer' ? 'الغسالة' : 'غسالة الأطباق') + ' اتحطت بعيد شوية عن الحوض (مفيش مكان جنبه)');
  });
  if (gas && cookHome && gC && cookRun !== cookHome) notes.push('مصدر الغاز على حائط مفيهوش مكان للبوتاجاز فاتحط في مكان تاني');

  /* ---------- الحشو (ضلف وأدراج) + تحويل لوحدات ---------- */
  const seqOf = (r) => {
    const items = [...r.placed].sort((p, q) => p.s - q.s), out = [];
    let cur = r.t0;
    const gapUnits = (g, leftN, rightN) => {
      const us = fill(g).map((u) => ({ ...u, cat: 'fill' }));
      if (us.length && g >= 600) { const i = leftN && leftN.cat === 'block' ? 0 : rightN && rightN.cat === 'block' ? us.length - 1 : -1; if (i >= 0 && us[i].w >= 500) us[i].k = 'drawers'; }
      return us;
    };
    items.forEach((p, i) => { if (p.s > cur) gapUnits(p.s - cur, items[i - 1], p).forEach((u) => out.push(u)); out.push(p); cur = p.s + p.w; });
    if (r.t1 > cur) gapUnits(r.t1 - cur, items[items.length - 1], null).forEach((u) => out.push(u));
    let t = r.t0; out.forEach((u) => { u.s = t; t += u.w; });
    return out;
  };
  // الأجنحة والحائط المقابل: مفيش حشو غير حوالين الأجهزة (والجناح L لو مفعّل)
  Object.values(runs).forEach((r) => {
    if (r.name === 'main') return;
    if (!r.placed.length) {
      if (o.L && (r.name === 'L' || r.name === 'R')) { r.t1 = Math.min(r.t1, r.t0 + 1800); } else { r.dead = true; }
      return;
    }
    const lo = Math.min(...r.placed.map((p) => p.s)), hi = Math.max(...r.placed.map((p) => p.s + p.w)), pad = r.name === 'opp' ? 600 : (o.L ? 1200 : 0);
    const nlo = Math.max(r.t0, Math.floor((lo - pad) / 10) * 10), nhi = Math.min(r.t1, Math.ceil((hi + pad) / 10) * 10);
    r.t0 = nlo - r.t0 < 300 ? r.t0 : nlo; r.t1 = r.t1 - nhi < 300 ? r.t1 : nhi;
  });
  Object.keys(runs).forEach((n) => { if (runs[n].dead) delete runs[n]; });
  const seqs = {}; Object.values(runs).forEach((r) => { seqs[r.name] = seqOf(r); });
  // الشبابيك قدّام الوحدات العلوية (بتتخطى)
  const bandOf = (name) => name === 'main' ? { ax: 'x', lo: -200, hi: WD_ + 100, pos: (u) => [a + u.s, a + u.s + u.w] }
    : name === 'L' ? { ax: 'z', lo: a - 200, hi: a + WD_ + 100, pos: (u) => [DEP + u.s, DEP + u.s + u.w] }
      : name === 'R' ? { ax: 'z', lo: b - WD_ - 100, hi: b + 200, pos: (u) => [DEP + u.s, DEP + u.s + u.w] }
        : { ax: 'x', lo: runs.opp.Dz - WD_ - 100, hi: runs.opp.Dz + 200, pos: (u) => [a + u.s, a + u.s + u.w] };
  const winBlocked = (name, u) => {
    const bd = bandOf(name), [p0, p1] = bd.pos(u);
    return winR.some((r) => {
      if (bd.ax === 'x') return r.z1 > bd.lo && r.z0 < bd.hi && r.x1 - p0 > 120 && p1 - r.x0 > 120;
      return r.x1 > bd.lo && r.x0 < bd.hi && r.z1 - p0 > 120 && p1 - r.z0 > 120;
    });
  };
  const upperOf = (u) => {
    const kd = (u.k === 'cooker' || u.k === 'cooker90') ? 'hood' : 'door', wu = newUnit(kd, u.w);
    if (u.k === 'fridge') { const y = Math.round((APPL.fridge.h + 60) / 10) * 10; wu.y = y; wu.h = Math.max(300, ceil - y - 10); }
    return wu;
  };

  k.base = []; k.wall = [];
  // الحائط الرئيسي: وحدات بالتتابع
  let prev = 0, microDone = false;
  seqs.main.forEach((u) => {
    k.base.push(newUnit(u.k, u.w));
    if (winBlocked('main', u)) return;
    const wu = upperOf(u); wu.gap = u.s - prev; if (!wu.gap) delete wu.gap;
    if (op.micro && !microDone && wu.k === 'door' && u.k !== 'fridge' && u.k !== 'sink' && u.w >= 500 && u.w <= 700) {
      const m = newUnit('microbox', u.w); m.y = 1000; m.h = 400; if (wu.gap) m.gap = wu.gap;
      const dd = newUnit('door', u.w); dd.gap = -u.w;
      k.wall.push(m, dd); microDone = true;
    } else k.wall.push(wu);
    prev = u.s + u.w;
  });
  if (op.micro && !microDone) notes.push('الميكروويف ما لقاش وحدة علوية مناسبة');
  // الأجنحة والحائط المقابل: وحدات بمواقع مطلقة
  const absUnits = (name, side) => {
    const r = runs[name], seq = seqs[name], isL = side === 'L';
    seq.forEach((u) => {
      const bu = newUnit(u.k, u.w);
      if (name === 'opp') { bu.grp = 'opp'; bu.ry = 180; bu.abs = { x: u.s + u.w / 2, z: r.Dz - DEP / 2 }; bu.chain = { axis: 'x', s0: r.t0 }; }
      else { bu.grp = 'wing' + name; bu.ry = isL ? 90 : -90; bu.abs = { x: isL ? DEP / 2 : rl - DEP / 2, z: DEP + u.s + u.w / 2 }; bu.chain = { axis: 'z', s0: DEP + r.t0 }; }
      k.base.push(bu);
    });
    // العلوي: مقاطع متصلة (كل مقطع له مجموعته)
    let segN = 0, inSeg = false;
    seq.forEach((u) => {
      if (winBlocked(name, u)) { inSeg = false; return; }
      if (!inSeg) { segN++; inSeg = true; }
      const wu = upperOf(u), g = (name === 'opp' ? 'opp' : 'wing' + name) + 'u' + segN;
      wu.grp = g;
      if (name === 'opp') { wu.ry = 180; wu.abs = { x: u.s + u.w / 2, z: r.Dz - WD_ / 2 }; wu.chain = { axis: 'x', s0: segStart(seq, u, name) }; }
      else { wu.ry = isL ? 90 : -90; wu.abs = { x: isL ? WD_ / 2 : rl - WD_ / 2, z: DEP + u.s + u.w / 2 }; wu.chain = { axis: 'z', s0: DEP + segStart(seq, u, name) }; }
      k.wall.push(wu);
    });
  };
  // بداية المقطع المتصل اللي فيه الوحدة u
  function segStart(seq, u, name) {
    let s = u.s; const idx = seq.indexOf(u);
    for (let i = idx - 1; i >= 0; i--) { if (winBlocked(name, seq[i])) break; s = seq[i].s; }
    return s;
  }
  Object.keys(runs).filter((n) => n !== 'main').forEach((n) => absUnits(n, n));
  k.wallLen = rl; k.ceilingH = ceil;
  P.place = { on: true, wall: wall.id, off: a, flip: false };
  pl.built = true; if (pl.mode === 'none') pl.mode = 'all';

  const names = { sink: 'حوض', dishwasher: 'غسالة أطباق', washer: 'غسالة ملابس', cooker: 'بوتاجاز 4 عيون', cooker90: 'بوتاجاز 5 عيون', fridge: 'تلاجة', drawers: 'أدراج', door: 'ضلف' };
  const sum = {};
  Object.values(seqs).flat().forEach((u) => { sum[u.k] = (sum[u.k] || 0) + 1; });
  const where = { main: 'الحائط الرئيسي', L: 'جناح شمال', R: 'جناح يمين', opp: 'الحائط المقابل' };
  const used = Object.keys(runs).filter((n) => seqs[n].length).map((n) => where[n]).join(' + ');
  let msg = `اتعمل تصميم (${used}): ` + Object.entries(sum).map(([q, c]) => `${names[q] || q} ×${c}`).join('، ') + '.';
  if (water) msg += ` الحوض عند المياه (${where[sinkRun.name]}).`;
  if (gas && cookRun) msg += ` البوتاجاز عند الغاز (${where[cookRun.name]}).`;
  if (pending.length) msg += ` ما اتسعتش: ${[...new Set(pending)].join('، ')}.`;
  if (notes.length) msg += ' (' + notes.join('، ') + ')';
  return { ok: true, msg };
}
