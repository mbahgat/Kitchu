// قراءة ملفات DXF النصية: خطوط (LINE) وخطوط متعددة (LWPOLYLINE / POLYLINE) وبلوكات (INSERT)
export function parseDXF(text) {
  if (/^AutoCAD Binary DXF/.test(text)) throw new Error('binary');
  if (/^AC10/.test(text)) throw new Error('dwg');
  const L = text.split(/\r?\n/);
  const pairs = [];
  for (let i = 0; i + 1 < L.length; i += 2) pairs.push([parseInt(L[i].trim(), 10), L[i + 1].trim()]);
  let units = 0, section = '', block = null, poly = null;
  const blocks = {}, ents = [];
  let cur = null;
  const flush = () => {
    if (!cur) return;
    const target = block ? block.ents : ents;
    if (cur.type === 'POLYLINE') poly = { layer: '', flag: 0, pts: [], p: cur.p };
    else if (cur.type === 'VERTEX' && poly) { const x = cur.p.find((q) => q[0] === 10), y = cur.p.find((q) => q[0] === 20); if (x && y) poly.pts.push([+x[1], +y[1]]); }
    else if (cur.type === 'SEQEND' && poly) {
      const lay = poly.p.find((q) => q[0] === 8), fl = poly.p.find((q) => q[0] === 70);
      target.push({ type: 'PLINE', layer: lay ? lay[1] : '0', pts: poly.pts, closed: !!(fl && (+fl[1] & 1)) });
      poly = null;
    } else if (cur.type === 'BLOCK') { const nm = cur.p.find((q) => q[0] === 2), bx = cur.p.find((q) => q[0] === 10), by = cur.p.find((q) => q[0] === 20); block = { name: nm ? nm[1] : '', base: [bx ? +bx[1] : 0, by ? +by[1] : 0], ents: [] }; blocks[block.name] = block; }
    else if (cur.type === 'ENDBLK') block = null;
    else target.push(cur);
    cur = null;
  };
  for (let i = 0; i < pairs.length; i++) {
    const [c, v] = pairs[i];
    if (c === 9 && v === '$INSUNITS' && pairs[i + 1]) units = parseInt(pairs[i + 1][1], 10) || 0;
    if (c === 0) {
      flush();
      if (v === 'SECTION') { section = pairs[i + 1] ? pairs[i + 1][1] : ''; continue; }
      if (v === 'ENDSEC') { section = ''; continue; }
      if (v === 'EOF') break;
      if (section === 'ENTITIES' || section === 'BLOCKS') cur = { type: v, p: [] };
    } else if (cur) cur.p.push([c, v]);
  }
  flush();
  const segs = [];
  const get = (e, code, k = 0) => { let n = 0; for (const q of e.p) if (q[0] === code) { if (n === k) return +q[1]; n++; } return null; };
  const layerOf = (e) => { const q = e.p.find((z) => z[0] === 8); return q ? q[1] : '0'; };
  const emit = (e, T, depth) => {
    if (e.type === 'LINE') {
      const x1 = get(e, 10), y1 = get(e, 20), x2 = get(e, 11), y2 = get(e, 21);
      if ([x1, y1, x2, y2].every((q) => q != null)) segs.push({ a: T([x1, y1]), b: T([x2, y2]), layer: layerOf(e) });
    } else if (e.type === 'LWPOLYLINE') {
      const pts = []; let flag = 0, pend = null;
      e.p.forEach((q) => { if (q[0] === 70) flag = +q[1]; else if (q[0] === 10) pend = +q[1]; else if (q[0] === 20 && pend != null) { pts.push([pend, +q[1]]); pend = null; } });
      for (let i = 0; i + 1 < pts.length; i++) segs.push({ a: T(pts[i]), b: T(pts[i + 1]), layer: layerOf(e) });
      if ((flag & 1) && pts.length > 2) segs.push({ a: T(pts[pts.length - 1]), b: T(pts[0]), layer: layerOf(e) });
    } else if (e.type === 'PLINE') {
      for (let i = 0; i + 1 < e.pts.length; i++) segs.push({ a: T(e.pts[i]), b: T(e.pts[i + 1]), layer: e.layer });
      if (e.closed && e.pts.length > 2) segs.push({ a: T(e.pts[e.pts.length - 1]), b: T(e.pts[0]), layer: e.layer });
    } else if (e.type === 'INSERT' && depth < 3) {
      const b = blocks[(e.p.find((q) => q[0] === 2) || [0, ''])[1]];
      if (!b) return;
      const ix = get(e, 10) || 0, iy = get(e, 20) || 0, sx = get(e, 41) != null ? get(e, 41) : 1, sy = get(e, 42) != null ? get(e, 42) : sx;
      const a = ((get(e, 50) || 0) * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
      const T2 = (pt) => { const x = (pt[0] - b.base[0]) * sx, y = (pt[1] - b.base[1]) * sy; return T([ix + x * c - y * s, iy + x * s + y * c]); };
      b.ents.forEach((en) => emit(en, T2, depth + 1));
    }
  };
  ents.forEach((e) => emit(e, (p) => p, 0));
  const texts = [];
  ents.forEach((e) => {
    if (e.type === 'TEXT' || e.type === 'MTEXT') {
      const s = e.p.find((q) => q[0] === 1), x = get(e, 10), y = get(e, 20);
      if (s && x != null && y != null) texts.push({ s: s[1], x, y });
    }
  });
  const layers = {};
  segs.forEach((s) => { layers[s.layer] = (layers[s.layer] || 0) + 1; });
  let x0 = 1e18, x1 = -1e18, y0 = 1e18, y1 = -1e18;
  segs.forEach((s) => [s.a, s.b].forEach((p) => { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }));
  return { segs, layers, units, bbox: [x0, y0, x1, y1], texts };
}

// معامل التحويل لمم من كود $INSUNITS، أو تخمين من حجم الرسمة
export function unitScale(units, bbox) {
  const map = { 1: 25.4, 2: 304.8, 4: 1, 5: 10, 6: 1000 };
  if (map[units]) return map[units];
  const span = Math.max(bbox[2] - bbox[0], bbox[3] - bbox[1]);
  return span < 200 ? 1000 : span < 3000 ? 10 : 1;
}
