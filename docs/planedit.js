// درو ماي سبيس: محرر 2D لرسم الحوائط والشبابيك والأبواب فوق المخطط
import { loadImage } from './space.js';

const el = (t, cls, html) => { const e = document.createElement(t); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const cm = (mm) => `${Math.round(mm / 10)} سم`;

export function openPlanEditor(api, wiz) {
  const root = el('div', 'pe');
  root.innerHTML = `
    <div class="pe-top">
      <b>${wiz ? 'صمّم مطبخ تلقائي' : 'Draw My Space'}</b>
      <div class="seg" id="peTools">
        <button data-t="select" class="on">تحديد</button><button data-t="wall">حائط</button><button data-t="rect">غرفة</button><button data-t="window">شباك</button><button data-t="door">باب</button><button data-t="water">💧 مصدر مياه</button><button data-t="gas">🔥 مصدر غاز</button>${wiz ? '<button data-t="kwall">🧱 حائط المطبخ</button>' : ''}
      </div>
      <label class="pe-f">سمك الحائط <input id="peT" type="number" min="60" max="400" step="10"> مم</label>
      <label class="pe-f">ارتفاع الحائط <input id="peH" type="number" min="2000" max="4000" step="50"> مم</label>
      <span class="sp"></span>
      <label class="chk"><input type="checkbox" id="peImg" checked> المخطط</label>
      <button class="btn" id="peMake">ابنِ الحوائط (Make it walls)</button>
      <button class="btn" id="peClose">إغلاق</button>
    </div>
    <div class="pe-body"><canvas id="peCv"></canvas><aside class="pe-side" id="peSide"></aside></div>
    <div class="pe-hint" id="peHint"></div>`;
  document.body.append(root);
  const q = (s) => root.querySelector(s);
  const cv = q('#peCv'), g = cv.getContext('2d'), side = q('#peSide'), hint = q('#peHint');
  let open = true, tool = 'select', sel = null, drag = null, drawing = null, rectA = null, typed = '', mouse = [0, 0], space = false, imgEl = null, imgUrl = null;
  const guides = { x: null, z: null };
  const dim = { len: 300, rw: 400, rl: 300 };
  const view = { cx: 2000, cz: 1500, k: 0.15 };
  const P = () => api.get();
  const plan = () => P().plan;

  const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const toW = (px, py) => [(px - cv.clientWidth / 2) / view.k + view.cx, (py - cv.clientHeight / 2) / view.k + view.cz];
  const toS = (x, z) => [(x - view.cx) * view.k + cv.clientWidth / 2, (z - view.cz) * view.k + cv.clientHeight / 2];

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    cv.width = Math.max(1, cv.clientWidth * dpr);
    cv.height = Math.max(1, cv.clientHeight * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }
  new ResizeObserver(resize).observe(cv);

  function fit() {
    const pl = plan(), sp = P().space;
    const pts = [];
    pl.walls.forEach((w) => { pts.push(w.a, w.b); });
    if (sp.has && api.imgUrl()) {
      const hw = (sp.w * sp.mmPerPx) / 2, hh = (sp.h * sp.mmPerPx) / 2;
      pts.push([sp.x - hw, sp.z - hh], [sp.x + hw, sp.z + hh]);
    }
    if (!pts.length) { view.cx = 2000; view.cz = 1500; view.k = 0.15; return; }
    const xs = pts.map((p) => p[0]), zs = pts.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
    view.cx = (x0 + x1) / 2; view.cz = (z0 + z1) / 2;
    view.k = Math.min(cv.clientWidth / Math.max(500, x1 - x0), cv.clientHeight / Math.max(500, z1 - z0)) * 0.85;
  }

  const wallById = (id) => plan().walls.find((w) => w.id === id);
  const wallLen = (w) => dist(w.a, w.b);

  function snapPt(p, ref, alt) {
    guides.x = null; guides.z = null;
    if (alt) return p;
    const pl = plan();
    let best = null, bd = 12 / view.k;
    pl.walls.forEach((w) => [w.a, w.b].forEach((e) => { const d = dist(e, p); if (d < bd) { bd = d; best = e; } }));
    if (best) { guides.x = best[0]; guides.z = best[1]; return [best[0], best[1]]; }
    let [x, z] = p;
    let sx = false, sz = false;
    if (ref) {
      const dx = x - ref[0], dz = z - ref[1];
      if (Math.abs(dz) < Math.abs(dx) * 0.1) { z = ref[1]; sz = true; guides.z = ref[1]; }
      else if (Math.abs(dx) < Math.abs(dz) * 0.1) { x = ref[0]; sx = true; guides.x = ref[0]; }
    }
    // محاذاة مع نقط تانية على الرسم (خط إرشاد)
    const tol = 10 / view.k;
    const cands = [];
    pl.walls.forEach((w) => cands.push(w.a, w.b));
    if (ref) cands.push(ref);
    if (rectA) cands.push(rectA);
    cands.forEach((v) => {
      if (!sx && Math.abs(x - v[0]) < tol) { x = v[0]; sx = true; guides.x = v[0]; }
      if (!sz && Math.abs(z - v[1]) < tol) { z = v[1]; sz = true; guides.z = v[1]; }
    });
    if (!sx) x = Math.round(x / 50) * 50;
    if (!sz) z = Math.round(z / 50) * 50;
    return [x, z];
  }
  const endCut = (pt, w) => {
    const o = plan().walls.find((x) => x !== w && (dist(x.a, pt) < 1 || dist(x.b, pt) < 1));
    return o ? (o.t || plan().t) / 2 : 0;
  };
  const clearLen = (w) => wallLen(w) - endCut(w.a, w) - endCut(w.b, w);

  function projWall(w, p) {
    const dx = w.b[0] - w.a[0], dz = w.b[1] - w.a[1], L = Math.hypot(dx, dz) || 1;
    const u = ((p[0] - w.a[0]) * dx + (p[1] - w.a[1]) * dz) / L;
    const uc = Math.max(0, Math.min(L, u));
    const qx = w.a[0] + (dx / L) * uc, qz = w.a[1] + (dz / L) * uc;
    return { u: uc, d: Math.hypot(p[0] - qx, p[1] - qz), L };
  }
  function hitWall(p) {
    let best = null;
    plan().walls.forEach((w) => {
      const r = projWall(w, p);
      const lim = (w.t || plan().t) / 2 + 8 / view.k;
      if (r.d <= lim && (!best || r.d < best.d)) best = { w, ...r };
    });
    return best;
  }
  function hitOp(p) {
    for (const o of plan().ops) {
      const w = wallById(o.wall);
      if (!w) continue;
      const r = projWall(w, p);
      if (r.d <= (w.t || plan().t) / 2 + 8 / view.k && r.u >= o.off && r.u <= o.off + o.w) return o;
    }
    return null;
  }
  function hitVtx(p) {
    let best = null, bd = 10 / view.k;
    plan().walls.forEach((w) => ['a', 'b'].forEach((k) => { const d = dist(w[k], p); if (d < bd) { bd = d; best = { w, k }; } }));
    return best;
  }

  /* ---------- الرسم ---------- */
  function wallPoly(w) {
    const t = w.t || plan().t, dx = w.b[0] - w.a[0], dz = w.b[1] - w.a[1], L = Math.hypot(dx, dz) || 1;
    const ux = dx / L, uz = dz / L, nx = -uz, nz = ux;
    const e = t / 2;
    const A = [w.a[0] - ux * e, w.a[1] - uz * e], B = [w.b[0] + ux * e, w.b[1] + uz * e];
    return [[A[0] + nx * e, A[1] + nz * e], [B[0] + nx * e, B[1] + nz * e], [B[0] - nx * e, B[1] - nz * e], [A[0] - nx * e, A[1] - nz * e]];
  }
  function polyPath(pts) { g.beginPath(); pts.forEach((p, i) => { const s = toS(p[0], p[1]); if (i) g.lineTo(s[0], s[1]); else g.moveTo(s[0], s[1]); }); g.closePath(); }

  function draw() {
    if (!open) return;
    const W = cv.clientWidth, H = cv.clientHeight;
    const accent = css('--accent'), text = css('--text'), muted = css('--muted'), border = css('--border2');
    g.clearRect(0, 0, W, H);
    g.fillStyle = css('--bg'); g.fillRect(0, 0, W, H);
    // الصورة
    const sp = P().space;
    if (q('#peImg').checked && sp.has && imgEl) {
      const c = toS(sp.x, sp.z), th = (sp.ry * Math.PI) / 180, s = view.k * sp.mmPerPx;
      g.save();
      g.globalAlpha = sp.opacity / 100;
      g.setTransform((window.devicePixelRatio || 1) * s * Math.cos(th), (window.devicePixelRatio || 1) * -s * Math.sin(th), (window.devicePixelRatio || 1) * s * Math.sin(th), (window.devicePixelRatio || 1) * s * Math.cos(th), (window.devicePixelRatio || 1) * c[0], (window.devicePixelRatio || 1) * c[1]);
      g.drawImage(imgEl, -sp.w / 2, -sp.h / 2, sp.w, sp.h);
      g.restore();
    }
    // الشبكة
    const step = view.k > 0.5 ? 100 : view.k > 0.12 ? 500 : 1000;
    const tl = toW(0, 0), br = toW(W, H);
    g.lineWidth = 1; g.strokeStyle = border; g.globalAlpha = 0.35;
    for (let x = Math.floor(tl[0] / step) * step; x <= br[0]; x += step) { const s = toS(x, 0); g.beginPath(); g.moveTo(s[0], 0); g.lineTo(s[0], H); g.stroke(); }
    for (let z = Math.floor(tl[1] / step) * step; z <= br[1]; z += step) { const s = toS(0, z); g.beginPath(); g.moveTo(0, s[1]); g.lineTo(W, s[1]); g.stroke(); }
    g.globalAlpha = 1;
    // الحوائط
    const pl = plan();
    pl.walls.forEach((w) => {
      polyPath(wallPoly(w));
      const isSel = sel && sel.type === 'wall' && sel.id === w.id;
      const isK = wiz && wiz.opts.wall === w.id;
      g.fillStyle = isSel || isK ? accent : (css('--surface2') || '#ccc'); g.globalAlpha = isSel || isK ? 0.9 : 0.95; g.fill(); g.globalAlpha = 1;
      g.strokeStyle = isSel ? accent : text; g.lineWidth = 1.5; g.stroke();
    });
    // الفتحات
    pl.ops.forEach((o) => {
      const w = wallById(o.wall);
      if (!w) return;
      const t = w.t || pl.t, L = wallLen(w) || 1, ux = (w.b[0] - w.a[0]) / L, uz = (w.b[1] - w.a[1]) / L, nx = -uz, nz = ux;
      const p0 = [w.a[0] + ux * o.off, w.a[1] + uz * o.off], p1 = [w.a[0] + ux * (o.off + o.w), w.a[1] + uz * (o.off + o.w)];
      if (o.kind === 'water' || o.kind === 'gas') {
        const c = toS((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2), sel0 = sel && sel.type === 'op' && sel.id === o.id;
        g.beginPath(); g.arc(c[0], c[1], wiz ? 13 : 9, 0, Math.PI * 2); g.fillStyle = o.kind === 'gas' ? '#e8772e' : '#3d8bd9'; g.fill(); g.lineWidth = sel0 ? 3 : 1.5; g.strokeStyle = sel0 ? accent : '#fff'; g.stroke();
        g.fillStyle = '#fff'; g.font = '11px sans-serif'; g.textAlign = 'center'; g.fillText(o.kind === 'gas' ? '🔥' : '💧', c[0], c[1] + 4);
        return;
      }
      const quad = [[p0[0] + nx * t / 2, p0[1] + nz * t / 2], [p1[0] + nx * t / 2, p1[1] + nz * t / 2], [p1[0] - nx * t / 2, p1[1] - nz * t / 2], [p0[0] - nx * t / 2, p0[1] - nz * t / 2]];
      polyPath(quad); g.fillStyle = css('--bg'); g.fill();
      const isSel = sel && sel.type === 'op' && sel.id === o.id;
      g.strokeStyle = isSel ? accent : (o.kind === 'door' ? text : '#3d8bd9'); g.lineWidth = isSel ? 3 : 2;
      const s0 = toS(p0[0], p0[1]), s1 = toS(p1[0], p1[1]);
      if (o.kind === 'window') {
        [-0.2, 0.2].forEach((f) => { const a = toS(p0[0] + nx * t * f, p0[1] + nz * t * f), b = toS(p1[0] + nx * t * f, p1[1] + nz * t * f); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); });
      } else {
        const hinge = s0, tip = toS(p0[0] + nx * o.w, p0[1] + nz * o.w);
        g.beginPath(); g.moveTo(hinge[0], hinge[1]); g.lineTo(tip[0], tip[1]); g.stroke();
        const a0 = Math.atan2(s1[1] - s0[1], s1[0] - s0[0]), a1 = Math.atan2(tip[1] - s0[1], tip[0] - s0[0]);
        let dlt = a1 - a0;
        while (dlt > Math.PI) dlt -= 2 * Math.PI;
        while (dlt < -Math.PI) dlt += 2 * Math.PI;
        g.beginPath(); g.arc(s0[0], s0[1], dist(s0, s1), a0, a1, dlt < 0); g.lineWidth = 1; g.stroke();
      }
    });
    // الأبعاد
    g.font = '12px sans-serif'; g.fillStyle = muted; g.textAlign = 'center';
    pl.walls.forEach((w) => {
      const m = toS((w.a[0] + w.b[0]) / 2, (w.a[1] + w.b[1]) / 2);
      g.fillText(cm(clearLen(w)), m[0], m[1] - (w.t || pl.t) * view.k / 2 - 6);
    });
    // نقط الأطراف
    pl.walls.forEach((w) => [w.a, w.b].forEach((e) => { const s = toS(e[0], e[1]); g.fillStyle = accent; g.beginPath(); g.arc(s[0], s[1], 3.5, 0, 7); g.fill(); }));
    // المعاينة
    if (tool === 'wall' && drawing) {
      const cur = curPoint();
      const a = toS(drawing.last[0], drawing.last[1]), b = toS(cur[0], cur[1]);
      g.strokeStyle = accent; g.lineWidth = 2; g.setLineDash([6, 4]); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.setLineDash([]);
      g.fillStyle = accent; g.font = '14px sans-serif';
      g.fillText(typed ? `${typed} سم` : cm(dist(drawing.last, cur)), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 10);
    }
    if (tool === 'rect' && rectA) {
      const cur = snapPt(toW(mouse[0], mouse[1]), null, false);
      const a = toS(rectA[0], rectA[1]), b = toS(cur[0], cur[1]);
      g.strokeStyle = accent; g.lineWidth = 2; g.setLineDash([6, 4]); g.strokeRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); g.setLineDash([]);
      g.fillStyle = accent; g.font = '14px sans-serif';
      g.fillText(`${cm(Math.abs(cur[0] - rectA[0]))} × ${cm(Math.abs(cur[1] - rectA[1]))}`, (a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 8);
    }
    if (tool === 'wall' || tool === 'rect') {
      const c0 = snapPt(toW(mouse[0], mouse[1]), tool === 'wall' && drawing ? drawing.last : null, mouse.alt);
      const s0 = toS(c0[0], c0[1]);
      g.strokeStyle = accent; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(s0[0] - 9, s0[1]); g.lineTo(s0[0] + 9, s0[1]); g.moveTo(s0[0], s0[1] - 9); g.lineTo(s0[0], s0[1] + 9); g.stroke();
    }
    if (guides.x !== null || guides.z !== null) {
      g.save(); g.strokeStyle = '#e040fb'; g.lineWidth = 1; g.setLineDash([5, 5]);
      if (guides.x !== null) { const sx = toS(guides.x, 0)[0]; g.beginPath(); g.moveTo(sx, 0); g.lineTo(sx, H); g.stroke(); }
      if (guides.z !== null) { const sz = toS(0, guides.z)[1]; g.beginPath(); g.moveTo(0, sz); g.lineTo(W, sz); g.stroke(); }
      g.restore();
    }
    if (sel && sel.type === 'vtx') {
      const w = wallById(sel.id), e = w && w[sel.k];
      if (e) { const s = toS(e[0], e[1]); g.strokeStyle = accent; g.lineWidth = 2; g.beginPath(); g.arc(s[0], s[1], 8, 0, 7); g.stroke(); }
    }
  }

  function curPoint() {
    const raw = toW(mouse[0], mouse[1]);
    const ref = drawing ? drawing.last : null;
    let p = snapPt(raw, ref, mouse.alt);
    if (typed && drawing) {
      const len = Number(typed) * 10;
      if (len > 0) {
        const dx = p[0] - drawing.last[0], dz = p[1] - drawing.last[1], L = Math.hypot(dx, dz) || 1;
        p = [drawing.last[0] + (dx / L) * len, drawing.last[1] + (dz / L) * len];
      }
    }
    return p;
  }

  /* ---------- تعديل ---------- */
  const commit = () => { api.commit(); renderSide(); draw(); };
  const newId = () => plan().nid++;
  function addWall(a, b) {
    if (dist(a, b) < 50) return null;
    const w = { id: newId(), a: [a[0], a[1]], b: [b[0], b[1]], t: plan().t };
    plan().walls.push(w);
    return w;
  }
  function delSel() {
    if (!sel) return;
    const pl = plan();
    if (sel.type === 'wall' || sel.type === 'vtx') {
      pl.walls = pl.walls.filter((w) => w.id !== sel.id);
      pl.ops = pl.ops.filter((o) => o.wall !== sel.id);
    } else if (sel.type === 'op') pl.ops = pl.ops.filter((o) => o.id !== sel.id);
    sel = null; commit();
  }
  function moveVertex(w, k, to) {
    const old = [w[k][0], w[k][1]];
    plan().walls.forEach((x) => ['a', 'b'].forEach((kk) => { if (dist(x[kk], old) < 1) { x[kk] = [to[0], to[1]]; } }));
  }

  /* ---------- لوحة الخصائص ---------- */
  function field(label, val, unit, onChange, step = 10) {
    const w = el('label', 'pe-f2');
    w.append(el('span', '', label));
    const i = el('input'); i.type = 'number'; i.step = String(step); i.value = String(Math.round(val * 100) / 100);
    i.onchange = () => { const v = Number(i.value); if (Number.isFinite(v)) onChange(v); };
    w.append(i, el('i', '', unit));
    return w;
  }
  let wizMsg = '';
  function wizPanel() {
    const pl = plan(), o = wiz.opts, box = el('div', 'pe-wiz');
    const has = (k) => pl.ops.some((x) => x.kind === k);
    box.append(el('h4', '', 'خطوات التصميم التلقائي'));
    if (!pl.walls.length) { box.append(el('p', 'muted', 'مفيش حوائط. ارسم الحوائط الأول (أداة حائط أو غرفة) وبعدها حدد المصادر.')); }
    const step = (n, label, kind, tl) => {
      const b = el('button', 'btn' + (tool === tl ? ' on' : ''), `${n}) ${label}: ${has(kind) ? '✔ اتحدد (غيّره)' : 'اضغط هنا وبعدها اضغط على الحائط'}`);
      b.style.width = '100%'; b.style.marginBottom = '6px'; b.onclick = () => setTool(tl); box.append(b);
    };
    step(1, '💧 مصدر المياه', 'water', 'water');
    step(2, '🔥 مصدر الغاز', 'gas', 'gas');
    const kb = el('button', 'btn' + (tool === 'kwall' ? ' on' : ''), `3) 🧱 حائط المطبخ: ${o.wall != null && pl.walls.some((x) => x.id === o.wall) ? '✔ اتحدد (غيّره)' : 'تلقائي (اضغط لو عايز تحدده)'}`);
    kb.style.width = '100%'; kb.style.marginBottom = '6px'; kb.onclick = () => setTool('kwall'); box.append(kb);
    if (o.wall != null) { const rb = el('button', 'btn sm', 'رجّع الاختيار تلقائي'); rb.onclick = () => { o.wall = null; renderSide(); draw(); }; box.append(rb); }
    box.append(el('h4', '', 'المكونات'));
    const sel1 = el('select'); sel1.innerHTML = '<option value="5">بوتاجاز 5 عيون (90 سم)</option><option value="4">بوتاجاز 4 عيون (60 سم)</option>'; sel1.value = String(o.cooker); sel1.onchange = () => { o.cooker = Number(sel1.value); };
    const l1 = el('label', 'pe-f2'); l1.append(el('span', '', 'البوتاجاز'), sel1); box.append(l1);
    [['fridge', 'تلاجة'], ['dish', 'غسالة أطباق'], ['washer', 'غسالة ملابس'], ['micro', 'ميكروويف'], ['L', 'جناح L لو في حائط جنب']].forEach(([k, t]) => {
      const l = el('label', 'chk'), c = el('input'); c.type = 'checkbox'; c.checked = !!o[k]; c.onchange = () => { o[k] = c.checked; };
      l.append(c, document.createTextNode(' ' + t)); l.style.display = 'block'; l.style.margin = '4px 0'; box.append(l);
    });
    const go = el('button', 'btn pri', '✨ صمّم المطبخ'); go.style.cssText = 'width:100%;margin-top:10px;font-weight:700'; go.disabled = !pl.walls.length;
    go.onclick = () => { const r = wiz.run(); if (r) { wizMsg = r; renderSide(); } };
    box.append(go, el('p', 'muted', 'لو مفيش غاز (كهربا) اتخطى الخطوة 2: البوتاجاز هيتحط في مكان مناسب.'));
    if (wizMsg) {
      const m = el('p', '', wizMsg); m.style.cssText = 'background:rgba(80,160,90,.15);border:1px solid rgba(80,160,90,.5);border-radius:8px;padding:8px;font-size:12px;line-height:1.6;margin-top:8px';
      const sh = el('button', 'btn pri', '👁 شوف التصميم في الـ3D (إغلاق)'); sh.style.cssText = 'width:100%;margin-top:6px'; sh.onclick = () => close();
      box.append(m, sh, el('p', 'muted', 'تقدر تغيّر المكونات أو أماكن المياه والغاز وتضغط "صمّم المطبخ" تاني.'));
    }
    return box;
  }
  function renderSide() { renderSide0(); const old = side.querySelector('.pe-wiz'); if (old) old.remove(); if (wiz) side.append(wizPanel()); }
  function renderSide0() {
    side.innerHTML = '';
    const pl = plan();
    if (sel && sel.type === 'wall') {
      const w = wallById(sel.id);
      if (!w) { sel = null; return renderSide(); }
      side.append(el('h4', '', 'حائط'));
      side.append(el('p', 'muted', `الطول الصافي (بين الأوجه الداخلية): ${cm(clearLen(w))}`));
      side.append(field('الطول (من المنتصف)', wallLen(w) / 10, 'سم', (v) => { const L = wallLen(w) || 1; w.b = [w.a[0] + ((w.b[0] - w.a[0]) / L) * v * 10, w.a[1] + ((w.b[1] - w.a[1]) / L) * v * 10]; commit(); }, 1));
      side.append(field('السمك', w.t || pl.t, 'مم', (v) => { w.t = Math.max(60, v); commit(); }));
      side.append(field('ارتفاع هذا الحائط', w.h || pl.h, 'مم', (v) => { w.h = Math.max(100, v); commit(); }, 10));
      const rb = el('button', 'btn', 'رجّع للارتفاع العام'); rb.onclick = () => { delete w.h; commit(); }; side.append(rb);
      const b = el('button', 'btn', 'حذف الحائط'); b.onclick = delSel; side.append(b);
    } else if (sel && sel.type === 'op') {
      const o = pl.ops.find((x) => x.id === sel.id);
      if (!o) { sel = null; return renderSide(); }
      side.append(el('h4', '', o.kind === 'door' ? 'باب' : o.kind === 'water' ? 'مصدر مياه' : o.kind === 'gas' ? 'مصدر غاز' : 'شباك'));
      if (o.kind === 'water' || o.kind === 'gas') {
        side.append(field('مكانه من بداية الحائط (المنتصف)', Math.round(o.off + o.w / 2), 'مم', (v) => { o.off = Math.max(0, v - o.w / 2); commit(); }));
        const b0 = el('button', 'btn', 'حذف'); b0.onclick = delSel; side.append(b0);
        return;
      }
      side.append(field('العرض', o.w, 'مم', (v) => { o.w = Math.max(200, v); commit(); }));
      side.append(field('الارتفاع', o.h, 'مم', (v) => { o.h = Math.max(200, v); commit(); }));
      side.append(field('بداية من الأرض', o.sill, 'مم', (v) => { o.sill = Math.max(0, v); commit(); }));
      side.append(field('بُعده عن بداية الحائط', o.off, 'مم', (v) => { o.off = Math.max(0, v); commit(); }));
      const b = el('button', 'btn', 'حذف'); b.onclick = delSel; side.append(b);
    } else if (sel && sel.type === 'vtx') {
      const w = wallById(sel.id), e = w && w[sel.k];
      if (!e) { sel = null; return renderSide(); }
      side.append(el('h4', '', 'نقطة'));
      side.append(field('X', e[0], 'مم', (v) => { moveVertex(w, sel.k, [v, e[1]]); commit(); }));
      side.append(field('Z', e[1], 'مم', (v) => { moveVertex(w, sel.k, [e[0], v]); commit(); }));
    } else {
      if (tool === 'wall' || tool === 'rect') dimPanel();
      const total = pl.walls.reduce((s, w) => s + wallLen(w), 0);
      side.append(el('h4', '', 'مساحتك'));
      side.append(el('p', 'muted', `${pl.walls.length} حائط · ${pl.ops.length} فتحة · إجمالي أطوال ${cm(total)}`));
      side.append(el('p', 'muted', 'حائط: اضغط لنقطة بداية، وبعدها لكل نقطة. اكتب الطول بالسم واضغط Enter لتثبيته. Enter أو Esc أو دبل كليك لإنهاء السلسلة.'));
      side.append(el('p', 'muted', 'غرفة: اضغط على ركنين متقابلين. شباك وباب: اضغط على الحائط. تحديد: اسحب النقط أو الفتحات. Delete للحذف. الدوران: Space + سحب أو كليك يمين. العجلة للتكبير.'));
    }
  }

  function lastPoint() {
    if (drawing) return drawing.last;
    const ws = plan().walls;
    return ws.length ? ws[ws.length - 1].b : [0, 0];
  }
  function addTypedWall() {
    const L = dim.len * 10;
    if (!(L > 0)) return;
    const st = lastPoint();
    let dir = [1, 0];
    const m = toW(mouse[0], mouse[1]), dx = m[0] - st[0], dz = m[1] - st[1];
    if (Math.hypot(dx, dz) > 100) dir = Math.abs(dx) >= Math.abs(dz) ? [Math.sign(dx) || 1, 0] : [0, Math.sign(dz) || 1];
    const en = [st[0] + dir[0] * L, st[1] + dir[1] * L];
    if (addWall(st, en)) { drawing = { last: en }; commit(); }
  }
  function addTypedRect() {
    const W = dim.rw * 10, Lz = dim.rl * 10;
    if (!(W > 0 && Lz > 0)) return;
    const pl = plan(), t = pl.t;
    let x0 = 0, z0 = 0;
    if (rectA) { x0 = rectA[0]; z0 = rectA[1]; rectA = null; }
    else if (pl.walls.length) {
      x0 = Math.max(...pl.walls.flatMap((w) => [w.a[0], w.b[0]])) + 1000;
      z0 = Math.min(...pl.walls.flatMap((w) => [w.a[1], w.b[1]]));
    }
    const e = (pl.ref || 'inner') === 'inner' ? t / 2 : 0;
    const a = [x0 - e, z0 - e], c = [x0 + W + e, z0 + Lz + e];
    addWall([a[0], a[1]], [c[0], a[1]]); addWall([c[0], a[1]], [c[0], c[1]]); addWall([c[0], c[1]], [a[0], c[1]]); addWall([a[0], c[1]], [a[0], a[1]]);
    commit();
  }
  function dimPanel() {
    const pl = plan();
    const mkIn = (label, key, unit) => {
      const w = el('label', 'pe-f2');
      w.append(el('span', '', label));
      const i = el('input'); i.type = 'number'; i.step = '1'; i.value = String(dim[key]);
      i.oninput = () => { const v = Number(i.value); if (Number.isFinite(v)) dim[key] = v; };
      i.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); (tool === 'wall' ? addTypedWall : addTypedRect)(); } };
      w.append(i, el('i', '', unit));
      return w;
    };
    if (tool === 'wall') {
      side.append(el('h4', '', 'حائط جديد'), mkIn('الطول (من منتصف الحائط)', 'len', 'سم'));
    } else {
      side.append(el('h4', '', 'غرفة جديدة'), mkIn('العرض', 'rw', 'سم'), mkIn('الطول', 'rl', 'سم'));
    }
    side.append(field('السمك', pl.t, 'مم', (v) => { pl.t = Math.max(60, v); tIn.value = pl.t; api.commit(); }, 10));
    side.append(field('الارتفاع', pl.h, 'مم', (v) => { pl.h = Math.max(2000, v); hIn.value = pl.h; api.commit(); }, 50));
    if (tool === 'rect') {
      const lab = el('label', 'pe-f2');
      lab.append(el('span', '', 'المقاس المكتوب هو'));
      const s = el('select');
      s.innerHTML = '<option value="inner">المقاس الصافي (من الداخل)</option><option value="center">منتصف الحائط</option>';
      s.value = pl.ref || 'inner';
      s.onchange = () => { pl.ref = s.value; api.commit(); };
      lab.append(s);
      side.append(lab);
    }
    const b = el('button', 'btn', tool === 'wall' ? 'إضافة الحائط  ↵' : 'إضافة الغرفة  ↵');
    b.onclick = () => (tool === 'wall' ? addTypedWall() : addTypedRect());
    side.append(b);
    side.append(el('p', 'muted', tool === 'wall'
      ? 'اكتب الطول واضغط Enter: الحائط بيبدأ من آخر نقطة (أو من الصفر) وبيمشي ناحية الماوس أو يمين. بعدها اكتب طول الحائط اللي بعده. أو اضغط على الرسم بالماوس.'
      : 'اكتب عرض وطول الغرفة واضغط Enter. بتتحط في مكان فاضي. أو اضغط على ركنين على الرسم.'));
  }

  function setTool(t) {
    tool = t; drawing = null; rectA = null; typed = '';
    root.querySelectorAll('#peTools button').forEach((b) => b.classList.toggle('on', b.dataset.t === t));
    cv.style.cursor = t === 'select' ? 'default' : 'crosshair';
    guides.x = null; guides.z = null;
    renderSide();
    hint.textContent = { select: 'تحديد وتحريك', wall: 'ارسم الحائط: اضغط للنقط، واكتب الطول بالسم وEnter', rect: 'اضغط على ركنين متقابلين للغرفة', window: 'اضغط على حائط لوضع شباك', door: 'اضغط على حائط لوضع باب', water: 'اضغط على الحائط عند مكان مصدر المياه (للتصميم الافتراضي)', gas: 'اضغط على الحائط عند مكان مصدر الغاز (البوتاجاز)', kwall: 'اضغط على الحائط اللي المطبخ هيتركب عليه' }[t];
    draw();
  }
  root.querySelectorAll('#peTools button').forEach((b) => { b.onclick = () => setTool(b.dataset.t); });

  /* ---------- الماوس ---------- */
  const evPos = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  cv.addEventListener('wheel', (e) => {
    e.preventDefault();
    const p = evPos(e), before = toW(p[0], p[1]);
    view.k = Math.max(0.02, Math.min(3, view.k * (e.deltaY < 0 ? 1.15 : 1 / 1.15)));
    const after = toW(p[0], p[1]);
    view.cx += before[0] - after[0]; view.cz += before[1] - after[1];
    draw();
  }, { passive: false });

  cv.addEventListener('pointerdown', (e) => {
    cv.setPointerCapture(e.pointerId);
    const sp = evPos(e); mouse = [sp[0], sp[1]]; mouse.alt = e.altKey;
    const w = toW(sp[0], sp[1]);
    if (e.button === 1 || e.button === 2 || space) { drag = { type: 'pan', sx: sp[0], sy: sp[1], cx: view.cx, cz: view.cz }; return; }
    if (e.button !== 0) return;
    if (tool === 'wall') {
      const p = curPoint();
      if (!drawing) { drawing = { last: p }; typed = ''; }
      else { if (addWall(drawing.last, p)) commit(); drawing.last = p; typed = ''; }
      draw(); return;
    }
    if (tool === 'rect') {
      const p = snapPt(w, null, e.altKey);
      if (!rectA) rectA = p;
      else {
        if (Math.abs(p[0] - rectA[0]) > 200 && Math.abs(p[1] - rectA[1]) > 200) {
          const e = (plan().ref || 'inner') === 'inner' ? plan().t / 2 : 0;
          const X0 = Math.min(rectA[0], p[0]) - e, X1 = Math.max(rectA[0], p[0]) + e, Z0 = Math.min(rectA[1], p[1]) - e, Z1 = Math.max(rectA[1], p[1]) + e;
          addWall([X0, Z0], [X1, Z0]); addWall([X1, Z0], [X1, Z1]); addWall([X1, Z1], [X0, Z1]); addWall([X0, Z1], [X0, Z0]);
          commit();
        }
        rectA = null;
      }
      draw(); return;
    }
    if (tool === 'kwall') {
      const hk = hitWall(w);
      if (hk) { wiz.opts.wall = hk.w.id; setTool('select'); }
      return;
    }
    if (tool === 'window' || tool === 'door' || tool === 'water' || tool === 'gas') {
      if (tool === 'water' || tool === 'gas') {
        const hw0 = hitWall(w);
        if (hw0) {
          const kd = tool;
          plan().ops = plan().ops.filter((q) => q.kind !== kd);
          const o = { id: newId(), wall: hw0.w.id, w: 100, h: 100, sill: 500, kind: kd };
          o.off = Math.max(0, Math.min(hw0.L - o.w, hw0.u - o.w / 2));
          plan().ops.push(o); sel = { type: 'op', id: o.id }; commit();
          if (wiz) { sel = null; setTool(kd === 'water' ? 'gas' : 'select'); }
        }
        return;
      }
      const h = hitWall(w);
      if (h) {
        const isDoor = tool === 'door';
        const o = { id: newId(), wall: h.w.id, w: isDoor ? 900 : 1200, h: isDoor ? 2100 : 1200, sill: isDoor ? 0 : 900, kind: tool };
        o.off = Math.max(0, Math.min(h.L - o.w, h.u - o.w / 2));
        plan().ops.push(o); sel = { type: 'op', id: o.id }; commit();
      }
      return;
    }
    // تحديد
    const v = hitVtx(w);
    if (v) { sel = { type: 'vtx', id: v.w.id, k: v.k }; drag = { type: 'vtx', w: v.w, k: v.k }; renderSide(); draw(); return; }
    const o = hitOp(w);
    if (o) { sel = { type: 'op', id: o.id }; drag = { type: 'op', o, moved: false }; renderSide(); draw(); return; }
    const hw = hitWall(w);
    if (hw) { sel = { type: 'wall', id: hw.w.id }; renderSide(); draw(); return; }
    sel = null; renderSide();
    drag = { type: 'pan', sx: sp[0], sy: sp[1], cx: view.cx, cz: view.cz };
    draw();
  });
  cv.addEventListener('pointermove', (e) => {
    const sp = evPos(e); mouse = [sp[0], sp[1]]; mouse.alt = e.altKey;
    if (drag) {
      if (drag.type === 'pan') { view.cx = drag.cx - (sp[0] - drag.sx) / view.k; view.cz = drag.cz - (sp[1] - drag.sy) / view.k; }
      else if (drag.type === 'vtx') {
        const p = snapPt(toW(sp[0], sp[1]), null, e.altKey);
        moveVertex(drag.w, drag.k, p); drag.moved = true;
      } else if (drag.type === 'op') {
        const w = wallById(drag.o.wall), r = projWall(w, toW(sp[0], sp[1]));
        drag.o.off = Math.max(0, Math.min(r.L - drag.o.w, Math.round((r.u - drag.o.w / 2) / 10) * 10)); drag.moved = true;
      }
    }
    draw();
  });
  const up = (e) => {
    if (drag && drag.moved) { renderSide(); api.commit(); }
    drag = null;
    try { cv.releasePointerCapture(e.pointerId); } catch (err) { /* تجاهل */ }
  };
  cv.addEventListener('pointerup', up);
  cv.addEventListener('dblclick', () => { if (tool === 'wall' && drawing) { drawing = null; typed = ''; draw(); } });

  /* ---------- الكيبورد ---------- */
  function onKey(e) {
    if (!open) return;
    const tg = e.target && e.target.tagName;
    if (tg === 'INPUT' || tg === 'SELECT') return;
    if (e.code === 'Space') { space = e.type === 'keydown'; if (space) e.preventDefault(); return; }
    if (e.type !== 'keydown') return;
    if ((e.ctrlKey || e.metaKey) && (e.code === 'KeyZ' || e.code === 'KeyY')) return;
    if (e.key === 'Escape') { if (drawing || rectA) { drawing = null; rectA = null; typed = ''; draw(); } else if (sel) { sel = null; renderSide(); draw(); } else close(); e.stopPropagation(); return; }
    if (e.key === 'Delete' || (e.key === 'Backspace' && !typed)) { delSel(); e.stopPropagation(); return; }
    if (tool === 'wall' && drawing) {
      if (/^[0-9.]$/.test(e.key)) { typed += e.key; draw(); e.preventDefault(); return; }
      if (e.key === 'Backspace') { typed = typed.slice(0, -1); draw(); return; }
      if (e.key === 'Enter') {
        if (typed) { const p = curPoint(); if (addWall(drawing.last, p)) commit(); drawing.last = p; typed = ''; }
        else drawing = null;
        draw(); e.preventDefault(); return;
      }
    }
    if (e.code === 'KeyV') setTool('select');
    else if (e.code === 'KeyW') setTool('wall');
    else if (e.code === 'KeyR') setTool('rect');
  }
  window.addEventListener('keydown', onKey, true);
  window.addEventListener('keyup', onKey, true);

  /* ---------- الأزرار ---------- */
  const tIn = q('#peT'), hIn = q('#peH');
  tIn.value = plan().t; hIn.value = plan().h;
  tIn.onchange = () => { plan().t = Math.max(60, Number(tIn.value) || 120); api.commit(); };
  hIn.onchange = () => { plan().h = Math.max(2000, Number(hIn.value) || 2700); api.commit(); };
  q('#peImg').onchange = draw;
  q('#peMake').onclick = () => { api.make(); close(); };
  q('#peClose').onclick = () => close();
  function close() { if (!open) return; open = false; window.removeEventListener('keydown', onKey, true); window.removeEventListener('keyup', onKey, true); root.remove(); api.onClose(); }

  async function loadBg() {
    const url = api.imgUrl();
    if (!url) { imgEl = null; imgUrl = null; return; }
    if (url === imgUrl) return;
    imgUrl = url;
    try { imgEl = await loadImage(url); } catch (e) { imgEl = null; }
    draw();
  }

  resize();
  fit();
  loadBg();
  if (wiz) { q('#peMake').style.display = 'none'; root.querySelectorAll('#peTools button').forEach((b) => { if (!['select', 'wall', 'rect', 'window', 'door', 'water', 'gas', 'kwall'].includes(b.dataset.t)) b.style.display = 'none'; }); }
  setTool(wiz ? 'water' : 'select');
  renderSide();
  return {
    isOpen: () => open,
    redraw: () => { if (!open) return; tIn.value = plan().t; hIn.value = plan().h; loadBg(); renderSide(); draw(); },
    close
  };
}


