// التصميم الافتراضي: يرص مطبخ على حائط من الحوائط المرسومة (باب/شباك/مصدر مياه) ومعاه جناح L اختياري
import { APPL, newUnit } from './model.js?v=19';

const len = (w) => Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]);
const r10 = (v) => Math.round(v / 10) * 10;

// إطار الحائط: بنفس منطق لزق المنتج (applyPlace) عشان المقاسات المحلية تطابق بالظبط
function frame(P, w) {
  const pl = P.plan, cen = [0, 0];
  pl.walls.forEach((x) => { cen[0] += (x.a[0] + x.b[0]) / 2; cen[1] += (x.a[1] + x.b[1]) / 2; });
  cen[0] /= pl.walls.length; cen[1] /= pl.walls.length;
  const mid = [(w.a[0] + w.b[0]) / 2, (w.a[1] + w.b[1]) / 2], L = len(w) || 1;
  const ux = (w.b[0] - w.a[0]) / L, uz = (w.b[1] - w.a[1]) / L;
  const interiorLeft = (-uz * (cen[0] - mid[0]) + ux * (cen[1] - mid[1])) > 0;
  const fromB = !interiorLeft, t = w.t || pl.t;
  // نطاق فتحة (من بداية الحائط a) -> مدى محلي
  const loc = (o) => { const s0 = fromB ? L - o.off - o.w : o.off, s1 = fromB ? L - o.off : o.off + o.w; return [s0 - t / 2, s1 - t / 2]; };
  return { L, t, fromB, clear: L - t, loc, start: fromB ? w.b : w.a, end: fromB ? w.a : w.b };
}

// يدّي أي مسافة n أبواب بعرض متساوي تقريبًا
function fill(n, kind = 'door') {
  if (n < 50) return [];
  const cnt = Math.max(1, Math.ceil(n / 800 - 0.001)), w = Math.floor(n / cnt / 10) * 10, out = [];
  for (let i = 0; i < cnt - 1; i++) out.push({ k: kind, w });
  out.push({ k: kind, w: n - w * (cnt - 1) });
  return out;
}

export function autoDesign(P, o = {}) {
  const pl = P.plan, k = P.kitchen;
  if (!pl.walls.length) return { ok: false, msg: 'ارسم الحوائط الأول من Draw My Space.' };
  const water = pl.ops.find((q) => q.kind === 'water');
  let wall = o.wall != null ? pl.walls.find((x) => x.id === o.wall) : null;
  if (!wall && P.place && P.place.on) wall = pl.walls.find((x) => x.id === P.place.wall);
  if (!wall && water) wall = pl.walls.find((x) => x.id === water.wall);
  if (!wall) wall = [...pl.walls].sort((a, b) => len(b) - len(a))[0];
  const F = frame(P, wall), ops = pl.ops.filter((q) => q.wall === wall.id && q.kind !== 'water');
  const doors = ops.filter((q) => q.kind === 'door').map((q) => { const [a, b] = F.loc(q); return [a - 100, b + 100]; }).sort((x, y) => x[0] - y[0]);
  const wins = ops.filter((q) => q.kind === 'window').map((q) => F.loc(q));
  // أطول جزء حر من غير أبواب
  let segs = [], cur = 0;
  doors.forEach(([a, b]) => { if (a > cur) segs.push([cur, a]); cur = Math.max(cur, b); });
  if (cur < F.clear) segs.push([cur, F.clear]);
  segs = segs.map(([a, b]) => [Math.max(0, Math.ceil(a / 10) * 10), Math.min(F.clear, Math.floor(b / 10) * 10)]).filter(([a, b]) => b - a >= 1200);
  if (!segs.length) return { ok: false, msg: 'مفيش جزء حر في الحائط ده طوله 120 سم على الأقل (غير الأبواب). جرّب حائط تاني.' };
  const [a, b] = segs.sort((x, y) => (y[1] - y[0]) - (x[1] - x[0]))[0], rl = b - a;

  // مصدر المياه: لو على نفس الحائط، وإلا جنب الشباك، وإلا نص المطبخ
  let xw = null, wnote = '';
  if (water && water.wall === wall.id) { const [s0, s1] = F.loc(water); xw = (s0 + s1) / 2; }
  else if (water) wnote = ' (مصدر المياه على حائط تاني فاتحطّ الحوض في النص)';
  if (xw == null) { const w0 = wins.find(([s0, s1]) => s1 > a && s0 < b); xw = w0 ? (w0[0] + w0[1]) / 2 : (a + b) / 2; if (!water) wnote = ' (من غير مصدر مياه محدد: الحوض اتحط عند الشباك أو في النص)'; }
  xw = Math.max(a, Math.min(b, xw)) - a;

  const sinkW = 800, dishW = rl >= 1800 ? APPL.dishwasher.w : 0, cw = APPL.cooker.w, fw = APPL.fridge.w;
  const dishFirst = xw > rl - xw, blockW = sinkW + dishW;
  let sb = dishFirst ? xw - sinkW / 2 - dishW : xw - sinkW / 2;
  sb = r10(Math.max(0, Math.min(rl - blockW, sb)));
  // جزء صغير (أقل من 30 سم) بيتضم للجزء الكبير بدل ما نعمل وحدة ضيقة
  if (sb < 300) sb = 0;
  if (rl - sb - blockW < 300) sb = rl - blockW;
  const leftLen = sb, rightLen = rl - sb - blockW;
  const bigIsLeft = leftLen >= rightLen;
  const hasW = (c0, c1) => wins.some(([s0, s1]) => s1 - a > c0 + 120 && s0 - a < c1 - 120);
  const block = [{ k: 'sink', w: sinkW }, ...(dishW ? [{ k: 'dishwasher', w: dishW }] : [])];
  if (dishFirst) block.reverse();
  // ترتيب الجزء الكبير بعيد عن الحوض: أدراج / بوتاجاز / فاصل / تلاجة (والبوتاجاز مش تحت الشباك لو أمكن)
  const compose = (n, big, order) => {
    if (!big || n < cw) return fill(n);
    const hasDr = n >= cw + 600, hasFr = n >= cw + 600 + fw;
    let mid = n - (hasDr ? 600 : 0) - cw - (hasFr ? fw : 0);
    const dr = { k: 'drawers', w: 600 };
    if (hasDr && mid > 0 && mid < 300) { dr.w += mid; mid = 0; }
    const f = fill(mid), ck = { k: 'cooker', w: cw };
    const parts = order === 0 ? [hasDr && dr, ck, ...f] : order === 1 ? [hasDr && dr, ...f, ck] : [...f, hasDr && dr, ck];
    if (hasFr) parts.push({ k: 'fridge', w: fw });
    return parts.filter(Boolean);
  };
  const build = (order) => {
    const L2 = compose(leftLen, bigIsLeft, order).reverse(), R2 = compose(rightLen, !bigIsLeft, order);
    const s = [...L2, ...block, ...R2];
    let x1 = 0, cx = null;
    s.forEach((q) => { if (q.k === 'cooker') cx = [x1, x1 + q.w]; x1 += q.w; });
    return { s, ok: !cx || !hasW(cx[0], cx[1]) };
  };
  const cand = [0, 1, 2].map(build), pick = cand.find((c) => c.ok) || cand[0];
  const seq = pick.s;

  // وحدات سفلية + مواقعها
  let x = 0;
  const base = seq.map((s) => { const u = newUnit(s.k, s.w); u.x0 = x; x += s.w; return u; });
  // علوية: على نفس المواقع، بدون اللي قدام الشباك
  const ceil = pl.h || k.ceilingH, wall2 = [];
  let prev = 0;
  base.forEach((u) => {
    const x0 = u.x0, x1 = u.x0 + u.w;
    if (wins.some(([s0, s1]) => s1 - a > x0 + 120 && s0 - a < x1 - 120)) return;
    const kd = u.k === 'cooker' ? 'hood' : 'door', wu = newUnit(kd, u.w);
    wu.gap = x0 - prev; if (!wu.gap) delete wu.gap;
    if (u.k === 'fridge') { const y = Math.round((APPL.fridge.h + 60) / 10) * 10; wu.y = y; wu.h = Math.max(300, ceil - y - 10); }
    wall2.push(wu); prev = x1;
  });
  base.forEach((u) => { delete u.x0; });
  k.base = base; k.wall = wall2; k.wallLen = rl; k.ceilingH = ceil;
  P.place = { on: true, wall: wall.id, off: a, flip: false };
  pl.built = true; if (pl.mode === 'none') pl.mode = 'all';

  // جناح L على الحائط اللي جنب لو المطبخ ماسك الركن
  let wing = '';
  if (o.L) {
    const adj = (pt) => pl.walls.find((q) => q.id !== wall.id && (Math.hypot(q.a[0] - pt[0], q.a[1] - pt[1]) < F.t * 1.5 || Math.hypot(q.b[0] - pt[0], q.b[1] - pt[1]) < F.t * 1.5));
    const sides = [];
    if (a <= 60) { const q = adj(F.start); if (q) sides.push(['L', q]); }
    if (b >= F.clear - 60) { const q = adj(F.end); if (q) sides.push(['R', q]); }
    sides.forEach(([side, q]) => {
      // الجناح بيبدأ من الركن على الحائط الجنبي، فبنقف قبل أول باب عليه
      const qF = frame(P, q), atA = Math.hypot(q.a[0] - (side === 'L' ? F.start : F.end)[0], q.a[1] - (side === 'L' ? F.start : F.end)[1]) < F.t * 1.5;
      let room = len(q) - (q.t || pl.t) - k.depth;
      pl.ops.filter((p) => p.wall === q.id && p.kind === 'door').forEach((p) => {
        const d0 = atA ? p.off : qF.L - p.off - p.w;
        room = Math.min(room, d0 - (q.t || pl.t) / 2 - k.depth - 100);
      });
      const n = Math.min(3, Math.floor(room / 600));
      if (n < 1) return;
      const isL = side === 'L';
      for (let j = 0; j < n; j++) {
        const u = newUnit('door', 600);
        u.grp = 'wing' + side; u.ry = isL ? 90 : -90;
        u.abs = { x: isL ? k.depth / 2 : k.wallLen - k.depth / 2, z: k.depth + j * 600 + 300 }; u.chain = { axis: 'z', s0: k.depth };
        k.base.push(u);
        const v = newUnit('door', 600);
        v.grp = 'wing' + side; v.ry = isL ? 90 : -90;
        v.abs = { x: isL ? k.wallD / 2 : k.wallLen - k.wallD / 2, z: k.wallD + j * 600 + 300 }; v.chain = { axis: 'z', s0: k.wallD };
        k.wall.push(v);
      }
      wing += ` + جناح L ${isL ? 'شمال' : 'يمين'} (${n} وحدات)`;
    });
  }
  const names = { sink: 'حوض', dishwasher: 'غسالة أطباق', cooker: 'بوتاجاز', fridge: 'تلاجة', drawers: 'أدراج', door: 'ضلف' };
  const sum = seq.reduce((m, s) => { m[s.k] = (m[s.k] || 0) + 1; return m; }, {});
  return { ok: true, msg: `اتعمل تصميم على حائط ${Math.round(rl / 10)} سم: ` + Object.entries(sum).map(([q, c]) => `${names[q]} ×${c}`).join('، ') + wing + wnote + '.' };
}


