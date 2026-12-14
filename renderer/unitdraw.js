// رسم وحدة خاصة: خطوط مستقيمة وكيرفات (أقواس) بشكل حر، وكل ضلع نحدد نوعه (واجهة بضلفة / جنب مقفول / مفتوح)
import { customEdges, polyArea, CUSTOM_ET } from './model.js?v=19';

const el = (t, cls, html) => { const e = document.createElement(t); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const cm = (mm) => `${Math.round(mm / 10)} سم`;

// أشكال جاهزة (مقاسات بالمم). الواجهة (الأمام) ناحية z الكبيرة = أسفل الشاشة.
export const UNIT_SHAPES = {
  rect: { n: 'مستطيل', make: (w, d) => ({ pts: [[0, 0], [w, 0], [w, d], [0, d]], bul: [0, 0, 0, 0], et: ['side', 'side', 'door', 'side'] }) },
  L: { n: 'ركنة L (زاوية)', make: (w, d) => { const a = Math.round(Math.min(w, d) * 0.62 / 10) * 10; return { pts: [[0, 0], [w, 0], [w, a], [a, a], [a, d], [0, d]], bul: [0, 0, 0, 0, 0, 0], et: ['side', 'side', 'door', 'door', 'side', 'side'] }; } },
  diag: { n: 'ركنة بواجهة مائلة', make: (w, d) => { const a = Math.round(Math.min(w, d) * 0.33 / 10) * 10; return { pts: [[0, 0], [w, 0], [w, d - a], [w - a, d], [0, d]], bul: [0, 0, 0, 0, 0], et: ['side', 'side', 'door', 'door', 'side'] }; } },
  quarter: { n: 'ركنة بواجهة مقوّسة', make: (w) => ({ pts: [[0, 0], [w, 0], [0, w]], bul: [0, Math.round(w * 0.2929), 0], et: ['side', 'door', 'side'] }) },
  round: { n: 'نهاية نصف دايرة', make: (w, d) => ({ pts: [[0, 0], [w, 0], [w, d], [0, d]], bul: [0, 0, 0, 0], et: ['side', 'side', 'door', 'side'], _round: true }) },
  circle: { n: 'دايرة (قطر = العرض)', make: (w) => { const R = w / 2; return { pts: [[R, 0], [w, R], [R, w], [0, R]], bul: [0, 0, 0, 0].map(() => Math.round(R * 0.2929)), et: ['door', 'door', 'door', 'door'] }; } },
  stadium: { n: 'كبسولة / بيضاوي', make: (w, d) => ({ pts: [[0, 0], [w, 0], [w, d], [0, d]], bul: [0, Math.round(d / 2), 0, Math.round(d / 2)], et: ['side', 'door', 'door', 'door'] }) },
  curve: { n: 'واجهة مقوّسة', make: (w, d) => ({ pts: [[0, 0], [w, 0], [w, d], [0, d]], bul: [0, 0, Math.round(d * 0.25 / 10) * 10, 0], et: ['side', 'side', 'door', 'side'] }) }
};

// api: { initial (أو null), woodT, onSave(c), onClose() }
export function openUnitDraw(api) {
  const root = el('div', 'pe');
  root.innerHTML = `
    <div class="pe-top">
      <b>رسم وحدة خاصة</b>
      <label class="pe-f">الاسم <input id="udName" type="text" style="width:130px"></label>
      <label class="pe-f">النوع <select id="udType"><option value="base">وحدة سفلية (أرضي)</option><option value="wall">وحدة علوية (حائط)</option><option value="table">طرابيزة (سطح وأرجل)</option><option value="free">حرة (شكل آخر)</option></select></label>
      <label class="pe-f">الارتفاع <input id="udH" type="number" min="100" max="3000" step="10"> مم</label>
      <label class="pe-f">من الأرض <input id="udY" type="number" min="0" max="3000" step="10"> مم</label>
      <label class="pe-f">رفوف <input id="udSh" type="number" min="0" max="10" step="1"></label>
      <label class="chk"><input type="checkbox" id="udCt"> رخامة</label>
      <label class="chk" id="udCaL"><input type="checkbox" id="udCa"> كاروسيل دوّار</label>
      <span class="sp"></span>
      <button class="btn" id="udSave">حفظ الوحدة</button>
      <button class="btn" id="udClose">إلغاء</button>
    </div>
    <div class="pe-body"><canvas id="udCv"></canvas><aside class="pe-side" id="udSide"></aside></div>
    <div class="pe-hint" id="udHint"></div>`;
  document.body.append(root);
  const q = (s) => root.querySelector(s);
  const cv = q('#udCv'), g = cv.getContext('2d'), side = q('#udSide'), hint = q('#udHint');
  const init = api.initial;
  const S = {
    pts: init ? init.pts.map((p) => [...p]) : [], bul: init ? [...(init.bul || [])] : [], et: init ? [...(init.et || [])] : [],
    closed: !!init, h: init ? init.h : 720, y: init ? init.y : 100, shelves: init ? init.shelves || 0 : 1, counter: init ? !!init.counter : false, name: init ? init.name || '' : 'وحدة مرسومة',
    kind: init ? init.kind || 'free' : 'base', carousel: init ? !!init.carousel : false,
    tbl: { topT: 30, legW: 60, legInset: 60, legRound: false, apron: true, ...(init && init.kind === 'table' ? { topT: init.topT, legW: init.legW, legInset: init.legInset, legRound: init.legRound, apron: init.apron } : {}) }
  };
  const view = { cx: 450, cz: 300, k: 0.4 };
  let lenAnchor = 'a', selE = null, selV = null, drag = null, typed = '', mouse = [0, 0], space = false, open = true;
  q('#udName').value = S.name; q('#udH').value = S.h; q('#udY').value = S.y; q('#udSh').value = S.shelves; q('#udCt').checked = S.counter;
  const kit = api.kit || { baseH: 720, plinth: 100, wallH: 700, wallBottom: 1400 };
  const syncTop = () => {
    q('#udH').value = S.h; q('#udY').value = S.y; q('#udCt').checked = S.counter; q('#udSh').value = S.shelves; q('#udCa').checked = S.carousel;
    q('#udCaL').style.display = S.kind === 'base' ? '' : 'none';
    q('#udCt').closest('label').style.display = S.kind === 'table' ? 'none' : '';
    q('#udSh').closest('label').style.display = S.kind === 'table' ? 'none' : '';
  };
  const setType = (v) => {
    S.kind = v;
    if (v === 'base') { S.h = kit.baseH; S.y = kit.plinth; S.counter = true; } else if (v === 'wall') { S.h = kit.wallH; S.y = kit.wallBottom; S.counter = false; S.carousel = false; }
    else if (v === 'table') { S.h = 750; S.y = 0; S.counter = false; S.shelves = 0; S.carousel = false; if (!S.pts.length) S.name = 'طرابيزة'; q('#udName').value = S.name; }
    else { S.h = 750; S.y = 0; S.counter = false; S.shelves = 0; S.carousel = false; }
    syncTop(); renderSide(); draw();
  };
  q('#udType').value = S.kind;
  if (!init) { S.h = kit.baseH; S.y = kit.plinth; S.counter = true; }
  q('#udType').onchange = (e) => setType(e.target.value);
  q('#udCa').onchange = (e) => { S.carousel = e.target.checked; };  q('#udName').oninput = (e) => { S.name = e.target.value; };
  q('#udH').onchange = (e) => { S.h = Math.max(100, Number(e.target.value) || 720); };
  q('#udY').onchange = (e) => { S.y = Math.max(0, Number(e.target.value) || 0); };
  q('#udSh').onchange = (e) => { S.shelves = Math.max(0, Math.round(Number(e.target.value) || 0)); };
  q('#udCt').onchange = (e) => { S.counter = e.target.checked; };

  const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const toW = (px, py) => [(px - cv.clientWidth / 2) / view.k + view.cx, (py - cv.clientHeight / 2) / view.k + view.cz];
  const toS = (x, z) => [(x - view.cx) * view.k + cv.clientWidth / 2, (z - view.cz) * view.k + cv.clientHeight / 2];
  const cur = () => ({ pts: S.pts, bul: S.bul, et: S.et });
  const edges = () => (S.closed && S.pts.length >= 3 ? customEdges(cur()) : []);

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    cv.width = Math.max(1, cv.clientWidth * dpr); cv.height = Math.max(1, cv.clientHeight * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0); draw();
  }
  new ResizeObserver(resize).observe(cv);
  function fit() {
    if (!S.pts.length) { view.cx = 450; view.cz = 300; view.k = Math.min(cv.clientWidth / 1500, cv.clientHeight / 1100); return; }
    const all = [];
    edges().forEach((e) => all.push(...e.poly));
    if (!all.length) all.push(...S.pts);
    const xs = all.map((p) => p[0]), zs = all.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
    view.cx = (x0 + x1) / 2; view.cz = (z0 + z1) / 2;
    view.k = Math.min(cv.clientWidth / Math.max(500, x1 - x0), cv.clientHeight / Math.max(400, z1 - z0)) * 0.6;
  }

  function snap(p, ref, alt) {
    if (alt) return p;
    let best = null, bd = 12 / view.k;
    S.pts.forEach((e) => { const d = dist(e, p); if (d < bd) { bd = d; best = e; } });
    if (best) return [best[0], best[1]];
    let [x, z] = p;
    if (ref) {
      const dx = x - ref[0], dz = z - ref[1];
      if (Math.abs(dz) < Math.abs(dx) * 0.12) z = ref[1];
      else if (Math.abs(dx) < Math.abs(dz) * 0.12) x = ref[0];
    }
    return [Math.round(x / 10) * 10, Math.round(z / 10) * 10];
  }
  function curPoint() {
    const w = toW(mouse[0], mouse[1]), last = S.pts[S.pts.length - 1];
    let p = snap(w, last, mouse.alt);
    if (typed && last) {
      const len = Number(typed) * 10;
      let dx = p[0] - last[0], dz = p[1] - last[1];
      if (Math.abs(dz) < Math.abs(dx) * 0.4) dz = 0; else if (Math.abs(dx) < Math.abs(dz) * 0.4) dx = 0;
      const L = Math.hypot(dx, dz) || 1;
      p = [last[0] + (dx / L) * len, last[1] + (dz / L) * len];
    }
    return p;
  }

  /* ---------- الرسم ---------- */
  function draw() {
    const W = cv.clientWidth, H = cv.clientHeight;
    g.clearRect(0, 0, W, H);
    g.fillStyle = css('--bg') || '#eee'; g.fillRect(0, 0, W, H);
    // شبكة: كل 10 سم وكل 50 سم
    const a0 = toW(0, 0), a1 = toW(W, H);
    [[100, 0.35, 0.12], [500, 0.7, 0.3]].forEach(([st, lw, al]) => {
      if (st * view.k < 6) return;
      g.strokeStyle = css('--border2') || '#bbb'; g.globalAlpha = al; g.lineWidth = lw;
      g.beginPath();
      for (let x = Math.floor(a0[0] / st) * st; x <= a1[0]; x += st) { const s = toS(x, 0); g.moveTo(s[0], 0); g.lineTo(s[0], H); }
      for (let z = Math.floor(a0[1] / st) * st; z <= a1[1]; z += st) { const s = toS(0, z); g.moveTo(0, s[1]); g.lineTo(W, s[1]); }
      g.stroke();
    });
    g.globalAlpha = 1;
    const acc = css('--accent') || '#a8651c', txt = css('--text') || '#222', mut = css('--muted') || '#777';
    const E = edges();
    if (E.length) {
      g.beginPath();
      E.forEach((e, i) => e.poly.forEach((p, j) => { const s = toS(p[0], p[1]); if (!i && !j) g.moveTo(s[0], s[1]); else g.lineTo(s[0], s[1]); }));
      g.closePath(); g.fillStyle = css('--accent-bg') || '#f8ebd9'; g.globalAlpha = 0.7; g.fill(); g.globalAlpha = 1;
      E.forEach((e, i) => {
        g.beginPath();
        e.poly.forEach((p, j) => { const s = toS(p[0], p[1]); if (!j) g.moveTo(s[0], s[1]); else g.lineTo(s[0], s[1]); });
        g.setLineDash(e.et === 'open' ? [6, 5] : []);
        const fr = e.et !== 'side' && e.et !== 'open';
        g.lineWidth = selE === i ? 6 : fr ? 4 : 3;
        g.strokeStyle = selE === i ? '#d9534f' : fr ? acc : e.et === 'side' ? txt : mut;
        g.stroke(); g.setLineDash([]);
        // مقاس الضلع
        const mid = e.poly[Math.floor(e.poly.length / 2)], s = toS(mid[0], mid[1]);
        const ox = e.out[0] * 16, oz = e.out[1] * 16;
        g.fillStyle = txt; g.font = '12px sans-serif'; g.textAlign = 'center';
        g.fillText(cm(e.arcL) + (e.arc ? ' (قوس)' : ''), s[0] + ox, s[1] + oz + 4);
      });
    } else if (S.pts.length) {
      g.beginPath(); S.pts.forEach((p, i) => { const s = toS(p[0], p[1]); if (i) g.lineTo(s[0], s[1]); else g.moveTo(s[0], s[1]); });
      const last = S.pts[S.pts.length - 1], cp = curPoint(), sc = toS(cp[0], cp[1]);
      const sl = toS(last[0], last[1]); g.lineTo(sl[0], sl[1]); g.lineTo(sc[0], sc[1]);
      g.lineWidth = 3; g.strokeStyle = acc; g.stroke();
      g.fillStyle = txt; g.font = '13px sans-serif'; g.textAlign = 'left';
      g.fillText(typed ? `${typed} سم` : cm(dist(last, cp)), sc[0] + 12, sc[1] - 10);
    }
    // النقط
    S.pts.forEach((p, i) => {
      const s = toS(p[0], p[1]);
      g.beginPath(); g.arc(s[0], s[1], selV === i ? 7 : (i === 0 && !S.closed && S.pts.length >= 3 ? 8 : 5), 0, Math.PI * 2);
      g.fillStyle = selV === i ? '#d9534f' : (i === 0 && !S.closed ? acc : txt); g.fill();
    });
    // مفتاح الأنواع
    g.font = '12px sans-serif'; g.textAlign = 'right';
    [[acc, 'واجهة (ضلفة أو أدراج)'], [txt, 'جنب أو ضهر'], [mut, 'مفتوح']].forEach(([c, t], i) => { g.fillStyle = c; g.fillRect(W - 24, 14 + i * 20, 16, 5); g.fillStyle = txt; g.fillText(t, W - 30, 20 + i * 20); });
    g.textAlign = 'left'; g.fillStyle = mut; g.fillText('↓ الواجهة (قدام الوحدة)', 14, H - 14);
    hint.textContent = S.closed ? 'اضغط على ضلع لاختياره وتغيير نوعه أو تقويسه · اسحب النقط لتعديل الشكل · دبل كليك على ضلع يضيف نقطة' : (S.pts.length ? (S.pts.length >= 3 ? 'كليك على النقطة الأولى (أو زرار "اقفل الشكل") لإنهاء الرسم · اكتب رقم بالسم واضغط Enter لطول محدد' : 'كمّل رسم الأضلاع · اكتب رقم بالسم واضغط Enter لطول محدد') : 'اختار شكل جاهز من اللوحة الجانبية، أو كليك على الشاشة لبدء الرسم نقطة نقطة');
  }

  /* ---------- اللوحة الجانبية ---------- */
  function norm() {
    // يرجّع الرسم حوالين (0,0)
    const E = edges(), all = [];
    E.forEach((e) => all.push(...e.poly));
    const xs = (all.length ? all : S.pts).map((p) => p[0]), zs = (all.length ? all : S.pts).map((p) => p[1]);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cz = (Math.min(...zs) + Math.max(...zs)) / 2;
    S.pts = S.pts.map((p) => [Math.round((p[0] - cx) * 10) / 10, Math.round((p[1] - cz) * 10) / 10]);
  }
  function setShape(sh) {
    const w = Number(side.querySelector('#udW') ? side.querySelector('#udW').value : 900) || 900, d = Number(side.querySelector('#udD') ? side.querySelector('#udD').value : 600) || 600;
    const o = sh.make(w, d);
    S.pts = o.pts; S.bul = o.bul; S.et = o.et; S.closed = true; selE = null; selV = null;
    if (o._round) { S.bul[1] = Math.round(d / 2); S.et[1] = 'door'; }
    norm(); fit(); renderSide(); draw();
  }
  function renderSide() {
    side.innerHTML = '';
    const E = edges();
    if (selE != null && E[selE]) {
      const e = E[selE], i = selE;
      side.append(el('h4', null, `ضلع ${i + 1}`));
      const sel = el('select'); Object.entries(CUSTOM_ET).forEach(([k, t]) => { const o = el('option', null, t); o.value = k; sel.append(o); }); sel.value = e.et;
      sel.onchange = () => { S.et[i] = sel.value; renderSide(); draw(); };
      const f1 = el('label', 'pe-f2'); f1.append(el('span', null, 'نوع الضلع'), sel);
      const j = (i + 1) % S.pts.length;
      // طول الضلع (سم) مع اختيار النقطة اللي تفضل ثابتة
      const len = el('input'); len.type = 'number'; len.min = 5; len.step = 1; len.value = Math.round(e.L) / 10;
      const anc = el('select');
      [['a', 'ثبّت البداية (النهاية هي اللي تتحرك)'], ['b', 'ثبّت النهاية (البداية هي اللي تتحرك)'], ['m', 'ثبّت النص (يمتد من الجهتين)']].forEach(([v, t]) => { const o = el('option', null, t); o.value = v; anc.append(o); });
      anc.value = lenAnchor; anc.onchange = () => { lenAnchor = anc.value; };
      len.onchange = () => {
        const L2 = Math.max(50, (Number(len.value) || e.L / 10) * 10), a = S.pts[i], b = S.pts[j];
        const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / d, uz = (b[1] - a[1]) / d;
        if (lenAnchor === 'a') S.pts[j] = [a[0] + ux * L2, a[1] + uz * L2];
        else if (lenAnchor === 'b') S.pts[i] = [b[0] - ux * L2, b[1] - uz * L2];
        else { const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; S.pts[i] = [mx - ux * L2 / 2, mz - uz * L2 / 2]; S.pts[j] = [mx + ux * L2 / 2, mz + uz * L2 / 2]; }
        renderSide(); draw();
      };
      const f2 = el('label', 'pe-f2'); f2.append(el('span', null, 'طول الضلع (الوتر)'), len, el('i', null, 'سم'));
      const f2b = el('label', 'pe-f2'); f2b.append(el('span', null, 'تغيير الطول من'), anc);
      // حرّك الضلع كله بمسافة (سم): موجب لبرا، سالب لجوا، من غير ما يتغير طوله أو اتجاهه
      const mv = el('input'); mv.type = 'number'; mv.step = 1; mv.value = 0;
      mv.onchange = () => {
        const dmm = (Number(mv.value) || 0) * 10;
        if (!dmm) return;
        const a = S.pts[i], b = S.pts[j], o = e.out;
        S.pts[i] = [a[0] + o[0] * dmm, a[1] + o[1] * dmm]; S.pts[j] = [b[0] + o[0] * dmm, b[1] + o[1] * dmm];
        renderSide(); draw();
      };
      const f2c = el('label', 'pe-f2'); f2c.append(el('span', null, 'حرّك الضلع (موجب لبرا، سالب لجوا)'), mv, el('i', null, 'سم'));
      const bu = el('input'); bu.type = 'number'; bu.step = 1; bu.value = Math.round(e.s) / 10;
      bu.onchange = () => { S.bul[i] = Math.round((Number(bu.value) || 0) * 10); renderSide(); draw(); };
      const f3 = el('label', 'pe-f2'); f3.append(el('span', null, 'ارتفاع القوس (0 = مستقيم، موجب لبرا، سالب لجوا)'), bu, el('i', null, 'سم'));      const row = el('div', 'fl'); row.style.marginBottom = '10px';
      [['مستقيم', 0], ['قوس خفيف', e.L / 8], ['قوس', e.L / 4], ['نصف دايرة', e.L / 2], ['قوس لجوا', -e.L / 6]].forEach(([t, v]) => {
        const b = el('button', 'btn sm', t); b.onclick = () => { S.bul[i] = Math.round(v / 10) * 10; renderSide(); draw(); }; row.append(b);
      });
      if (S.kind !== 'table') side.append(f1);
      side.append(f2, f2b, f2c, f3, row, el('p', 'muted', e.arc ? `طول القوس الفعلي: ${Math.round(e.arcL)} مم. القوس بيتقطع كلوح مرن أو MDF مقوّس وبيظهر في قائمة التقطيع.` : 'الضلع المستقيم بيتحسب لوح عادي في قائمة التقطيع.'));
      const del = el('button', 'btn sm', 'حذف النقطة الأولى من الضلع'); del.onclick = () => delVertex(i); side.append(del);
      const ok = el('button', 'btn sm', 'تم'); ok.onclick = () => { selE = null; renderSide(); draw(); }; side.append(ok);
      return;
    }
    side.append(el('h4', null, S.closed ? 'الشكل' : 'ابدأ الرسم'));
    if (!S.closed && S.pts.length >= 3) { const b = el('button', 'btn sm', 'اقفل الشكل'); b.onclick = closeShape; side.append(b); }
    if (!S.closed && S.pts.length) { const b = el('button', 'btn sm', 'امسح آخر نقطة'); b.onclick = () => { S.pts.pop(); S.bul.pop(); S.et.pop(); renderSide(); draw(); }; side.append(b); }
    if (S.kind === 'table') {
      side.append(el('p', null, 'إعدادات الطرابيزة:'));
      const tf = (label, key, min, max) => { const f = el('label', 'pe-f2'); const i = el('input'); i.type = 'number'; i.min = min; i.max = max; i.step = 5; i.value = S.tbl[key]; i.onchange = () => { S.tbl[key] = Math.max(min, Number(i.value) || min); }; f.append(el('span', null, label), i, el('i', null, 'مم')); return f; };
      const ck = (label, key) => { const l = el('label', 'chk'); const i = el('input'); i.type = 'checkbox'; i.checked = !!S.tbl[key]; i.onchange = () => { S.tbl[key] = i.checked; }; l.append(i, label); return l; };
      side.append(tf('سمك السطح', 'topT', 10, 80), tf('عرض الرجل', 'legW', 30, 150), tf('بعد الرجل عن الحرف', 'legInset', 0, 300), ck('رجل دايرية', 'legRound'), ck('عارضة (إطار) تحت السطح', 'apron'));
      side.append(el('p', 'muted', 'الأرجل بتتحط عند أركان الرسم. الشكل الدايري أو الكبسولة بياخد 4 أرجل. ارتفاع الطرابيزة من الخانة اللي فوق.'));
    }
    side.append(el('p', null, 'أشكال جاهزة (اكتب المقاس الأول):'));
    const dims = el('div', 'fl');
    dims.innerHTML = '<label class="pe-f2"><span>عرض</span><input id="udW" type="number" value="900" step="10"><i>مم</i></label><label class="pe-f2"><span>عمق</span><input id="udD" type="number" value="600" step="10"><i>مم</i></label>';
    side.append(dims);
    const shapes = el('div', 'fl'); shapes.style.gridTemplateColumns = '1fr 1fr';
    Object.values(UNIT_SHAPES).forEach((sh) => { const b = el('button', 'btn sm', sh.n); b.style.margin = '0'; b.onclick = () => setShape(sh); shapes.append(b); });
    side.append(shapes);
    if (S.closed) {
      side.append(el('p', null, 'كليك على أي ضلع في الرسم عشان تغيّر نوعه (ضلفة / درج + ضلفة / أدراج / جنب / مفتوح) أو تحوّله لقوس.'));
      const b = el('button', 'btn sm', 'مسح الرسم والبدء من جديد'); b.onclick = () => { S.pts = []; S.bul = []; S.et = []; S.closed = false; selE = null; selV = null; fit(); renderSide(); draw(); }; side.append(b);
    }
    const st = el('p', 'muted', 'كل ضلع بيتحوّل لقطعة خشب في التقطيع، والقاعدة والسقف والرفوف بياخدوا نفس شكل الرسم.');
    st.style.marginTop = '12px'; side.append(st);
  }
  function closeShape() { if (S.pts.length < 3) return; S.closed = true; norm(); fit(); renderSide(); draw(); }
  function delVertex(i) {
    if (S.pts.length <= 3) return;
    S.pts.splice(i, 1); S.bul.splice(i, 1); S.et.splice(i, 1); selE = null; selV = null; norm(); renderSide(); draw();
  }

  /* ---------- الماوس واللمس ---------- */
  const evPos = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const hitV = (w) => { let b = null, bd = 12 / view.k; S.pts.forEach((p, i) => { const d = dist(p, w); if (d < bd) { bd = d; b = i; } }); return b; };
  function hitE(w) {
    let b = null, bd = 10 / view.k;
    edges().forEach((e, i) => e.poly.forEach((p, j) => {
      if (!j) return;
      const a = e.poly[j - 1], dx = p[0] - a[0], dz = p[1] - a[1], L2 = dx * dx + dz * dz || 1;
      const t = Math.max(0, Math.min(1, ((w[0] - a[0]) * dx + (w[1] - a[1]) * dz) / L2)), d = Math.hypot(w[0] - (a[0] + t * dx), w[1] - (a[1] + t * dz));
      if (d < bd) { bd = d; b = { i, t, j }; }
    }));
    return b;
  }
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  cv.addEventListener('wheel', (e) => {
    e.preventDefault();
    const p = evPos(e), before = toW(p[0], p[1]);
    view.k = Math.max(0.03, Math.min(4, view.k * (e.deltaY < 0 ? 1.15 : 1 / 1.15)));
    const after = toW(p[0], p[1]); view.cx += before[0] - after[0]; view.cz += before[1] - after[1]; draw();
  }, { passive: false });
  cv.addEventListener('pointerdown', (e) => {
    cv.setPointerCapture(e.pointerId);
    const sp = evPos(e); mouse = [sp[0], sp[1]]; mouse.alt = e.altKey;
    const w = toW(sp[0], sp[1]);
    if (e.button === 1 || e.button === 2 || space) { drag = { type: 'pan', sx: sp[0], sy: sp[1], cx: view.cx, cz: view.cz }; return; }
    if (e.button !== 0) return;
    if (!S.closed) {
      if (S.pts.length >= 3 && dist(S.pts[0], w) < 14 / view.k) { closeShape(); return; }
      const p = curPoint();
      S.pts.push(p); S.bul.push(0); S.et.push(S.pts.length === 1 ? 'side' : 'door'); typed = ''; renderSide(); draw(); return;
    }
    const v = hitV(w);
    if (v != null) { selV = v; selE = null; drag = { type: 'vtx', i: v }; renderSide(); draw(); return; }
    const he = hitE(w);
    if (he) { selE = he.i; selV = null; renderSide(); draw(); return; }
    selE = null; selV = null; renderSide();
    drag = { type: 'pan', sx: sp[0], sy: sp[1], cx: view.cx, cz: view.cz }; draw();
  });
  cv.addEventListener('pointermove', (e) => {
    const sp = evPos(e); mouse = [sp[0], sp[1]]; mouse.alt = e.altKey;
    if (drag) {
      if (drag.type === 'pan') { view.cx = drag.cx - (sp[0] - drag.sx) / view.k; view.cz = drag.cz - (sp[1] - drag.sy) / view.k; }
      else if (drag.type === 'vtx') { S.pts[drag.i] = snap(toW(sp[0], sp[1]), null, e.altKey); drag.moved = true; }
    }
    draw();
  });
  cv.addEventListener('pointerup', (e) => {
    if (drag && drag.moved) { norm(); renderSide(); draw(); }
    drag = null; try { cv.releasePointerCapture(e.pointerId); } catch (er) { /* تجاهل */ }
  });
  cv.addEventListener('dblclick', (e) => {
    if (!S.closed) return;
    const w = toW(...evPos(e)), he = hitE(w);
    if (!he) return;
    const E = edges()[he.i], j = (he.i + 1) % S.pts.length;
    const a = S.pts[he.i], b = S.pts[j], p = snap(w, null, false);
    if (E.arc) return;
    S.pts.splice(j, 0, p); S.bul.splice(j, 0, 0); S.et.splice(j, 0, S.et[he.i]); selE = null; renderSide(); draw();
  });

  function onKey(e) {
    if (!open) return;
    const tg = e.target && e.target.tagName;
    if (tg === 'INPUT' || tg === 'SELECT') return;
    if (e.code === 'Space') { space = e.type === 'keydown'; if (space) e.preventDefault(); return; }
    if (e.type !== 'keydown') return;
    if (e.key === 'Escape') { if (!S.closed && S.pts.length) { S.pts = []; S.bul = []; S.et = []; typed = ''; renderSide(); draw(); } else close(); e.stopPropagation(); return; }
    if (e.key === 'Delete' || (e.key === 'Backspace' && !typed)) {
      if (selV != null) delVertex(selV);
      else if (!S.closed && S.pts.length) { S.pts.pop(); S.bul.pop(); S.et.pop(); renderSide(); draw(); }
      e.stopPropagation(); return;
    }
    if (!S.closed) {
      if (/^[0-9.]$/.test(e.key)) { typed += e.key; draw(); e.preventDefault(); return; }
      if (e.key === 'Backspace') { typed = typed.slice(0, -1); draw(); return; }
      if (e.key === 'Enter') {
        if (typed && S.pts.length) { const p = curPoint(); S.pts.push(p); S.bul.push(0); S.et.push('door'); typed = ''; renderSide(); }
        else if (S.pts.length >= 3) closeShape();
        draw(); e.preventDefault();
      }
    }
  }
  window.addEventListener('keydown', onKey, true);
  window.addEventListener('keyup', onKey, true);

  function close() { open = false; window.removeEventListener('keydown', onKey, true); window.removeEventListener('keyup', onKey, true); root.remove(); api.onClose && api.onClose(); }
  q('#udClose').onclick = close;
  q('#udSave').onclick = () => {
    if (!S.closed || S.pts.length < 3) { alert('اقفل الشكل الأول (3 نقط على الأقل) قبل الحفظ.'); return; }
    if (!(Math.abs(polyArea(S.pts)) > 1000)) { alert('الشكل صغير جدًا.'); return; }
    norm();
    api.onSave({ pts: S.pts, bul: S.bul.slice(0, S.pts.length), et: S.et.slice(0, S.pts.length), h: S.h, y: S.y, shelves: S.shelves, counter: S.counter, name: S.name || 'وحدة مرسومة', kind: S.kind, carousel: S.kind === 'base' && S.carousel, ...(S.kind === 'table' ? S.tbl : {}) });
    close();
  };
  syncTop(); resize(); fit(); renderSide(); draw();
}










