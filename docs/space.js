// مساحتي: تحميل صورة / PDF / SVG، معايرة المقاس، وتصحيح المنظور
const MAX_SIDE = 3500;

const readAsDataURL = (file) => new Promise((res, rej) => {
  const r = new FileReader();
  r.onload = () => res(r.result);
  r.onerror = rej;
  r.readAsDataURL(file);
});
const readAsText = (file) => new Promise((res, rej) => {
  const r = new FileReader();
  r.onload = () => res(r.result);
  r.onerror = rej;
  r.readAsText(file);
});
const loadImage = (url) => new Promise((res, rej) => {
  const i = new Image();
  i.onload = () => res(i);
  i.onerror = () => rej(new Error('image'));
  i.src = url;
});

function canvasResult(src, w, h) {
  const sc = Math.min(1, MAX_SIDE / Math.max(w, h));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * sc));
  c.height = Math.max(1, Math.round(h * sc));
  const g = c.getContext('2d');
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, c.width, c.height);
  g.drawImage(src, 0, 0, c.width, c.height);
  return { url: c.toDataURL('image/png'), w: c.width, h: c.height };
}

async function rasterToImage(file) {
  const img = await loadImage(await readAsDataURL(file));
  return canvasResult(img, img.naturalWidth, img.naturalHeight);
}

async function svgToImage(file) {
  let txt = await readAsText(file);
  const m = txt.match(/<svg[^>]*>/i);
  if (!m) throw new Error('svg');
  const tag = m[0];
  const vb = tag.match(/viewBox\s*=\s*["']\s*([-\d.eE]+)[ ,]+([-\d.eE]+)[ ,]+([-\d.eE]+)[ ,]+([-\d.eE]+)/i);
  const num = (n) => { const x = tag.match(new RegExp(`\\s${n}\\s*=\\s*["']([\\d.]+)`, 'i')); return x ? parseFloat(x[1]) : 0; };
  let w = num('width'), h = num('height');
  if ((!w || !h) && vb) { w = parseFloat(vb[3]); h = parseFloat(vb[4]); }
  if (!w || !h) { w = 2000; h = 1400; }
  let newTag = tag.replace(/\swidth\s*=\s*["'][^"']*["']/i, '').replace(/\sheight\s*=\s*["'][^"']*["']/i, '');
  newTag = newTag.replace(/<svg/i, `<svg width="${w}" height="${h}"`);
  txt = txt.replace(tag, newTag);
  const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(txt);
  const img = await loadImage(url);
  return canvasResult(img, w, h);
}

async function pdfToImage(file) {
  const pdfjs = await import('./vendor/pdf.min.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc = new URL('./vendor/pdf.worker.min.mjs', import.meta.url).href;
  const data = new Uint8Array(await file.arrayBuffer());
  const doc = await pdfjs.getDocument({ data }).promise;
  const page = await doc.getPage(1);
  const v1 = page.getViewport({ scale: 1 });
  const sc = Math.min(4, MAX_SIDE / Math.max(v1.width, v1.height));
  const vp = page.getViewport({ scale: sc });
  const c = document.createElement('canvas');
  c.width = Math.round(vp.width); c.height = Math.round(vp.height);
  const g = c.getContext('2d');
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, c.width, c.height);
  await page.render({ canvasContext: g, viewport: vp, canvas: c }).promise;
  return { url: c.toDataURL('image/png'), w: c.width, h: c.height, pages: doc.numPages };
}

export async function fileToImage(file) {
  const name = (file.name || '').toLowerCase();
  if (file.type === 'application/pdf' || name.endsWith('.pdf')) return pdfToImage(file);
  if (file.type === 'image/svg+xml' || name.endsWith('.svg')) return svgToImage(file);
  if ((file.type || '').startsWith('image/')) return rasterToImage(file);
  throw new Error('unsupported');
}
export { loadImage };

/* ---------- تصحيح المنظور (Homography) ---------- */
function solveHomography(dst, src) {
  // يجيب H بحيث src = H(dst)
  const A = [], b = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = dst[i], [u, v] = src[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
  }
  const n = 8;
  for (let i = 0; i < n; i++) {
    let mx = i;
    for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[mx][i])) mx = r;
    [A[i], A[mx]] = [A[mx], A[i]]; [b[i], b[mx]] = [b[mx], b[i]];
    const d = A[i][i] || 1e-12;
    for (let r = i + 1; r < n; r++) {
      const f = A[r][i] / d;
      for (let c = i; c < n; c++) A[r][c] -= f * A[i][c];
      b[r] -= f * b[i];
    }
  }
  const h = new Array(n);
  for (let i = n - 1; i >= 0; i--) {
    let s = b[i];
    for (let c = i + 1; c < n; c++) s -= A[i][c] * h[c];
    h[i] = s / (A[i][i] || 1e-12);
  }
  return h;
}

export function warpPerspective(img, quad, outW, outH) {
  const sc = document.createElement('canvas');
  sc.width = img.naturalWidth || img.width; sc.height = img.naturalHeight || img.height;
  const sg = sc.getContext('2d');
  sg.drawImage(img, 0, 0);
  const sd = sg.getImageData(0, 0, sc.width, sc.height);
  const dc = document.createElement('canvas');
  dc.width = outW; dc.height = outH;
  const dg = dc.getContext('2d');
  const dd = dg.createImageData(outW, outH);
  const h = solveHomography([[0, 0], [outW, 0], [outW, outH], [0, outH]], quad);
  const W = sc.width, Hh = sc.height;
  for (let y = 0; y < outH; y++) {
    for (let x = 0; x < outW; x++) {
      const w = h[6] * x + h[7] * y + 1;
      const u = (h[0] * x + h[1] * y + h[2]) / w, v = (h[3] * x + h[4] * y + h[5]) / w;
      const o = (y * outW + x) * 4;
      if (u < 0 || v < 0 || u >= W - 1 || v >= Hh - 1) { dd.data[o] = dd.data[o + 1] = dd.data[o + 2] = 255; dd.data[o + 3] = 255; continue; }
      const x0 = u | 0, y0 = v | 0, fx = u - x0, fy = v - y0;
      const i00 = (y0 * W + x0) * 4, i10 = i00 + 4, i01 = i00 + W * 4, i11 = i01 + 4;
      for (let c = 0; c < 3; c++) {
        dd.data[o + c] = sd.data[i00 + c] * (1 - fx) * (1 - fy) + sd.data[i10 + c] * fx * (1 - fy) + sd.data[i01 + c] * (1 - fx) * fy + sd.data[i11 + c] * fx * fy;
      }
      dd.data[o + 3] = 255;
    }
  }
  dg.putImageData(dd, 0, 0);
  return { url: dc.toDataURL('image/png'), w: outW, h: outH };
}

/* ---------- نافذة الأدوات: معايرة / منظور ---------- */
const el = (t, cls, html) => { const e = document.createElement(t); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

export function openTool({ img, mode, onDone }) {
  const bg = el('div', 'modal-bg');
  const box = el('div', 'modal');
  const need = mode === 'calibrate' ? 2 : 4;
  const title = mode === 'calibrate' ? 'معايرة المقاس (Scale)' : 'تصحيح المنظور';
  box.append(el('h3', '', title));
  if (mode === 'calibrate') {
    box.append(el('p', '', 'الهدف: نعرّف البرنامج مقاس حقيقي على الرسمة، فيكبّر أو يصغّر الرسمة كلها على قدّه.'));
    const ol = el('ol', 'msteps', '<li>دوّر على مسافة مكتوب مقاسها على الرسمة (مثلاً خط العرض الكلي المكتوب عليه 860).</li><li>اضغط على <b>بداية</b> المسافة دي بالظبط، وبعدها على <b>نهايتها</b> (كبّر بالعجلة عشان تظبط النقطة).</li><li>اكتب المقاس المكتوب (860) واختار الوحدة (سم)، واضغط تأكيد.</li>');
    box.append(ol);
  } else {
    box.append(el('p', '', 'اضغط على الأركان الأربعة لمستطيل مقاسه معروف: فوق شمال، فوق يمين، تحت يمين، تحت شمال. وبعدها اكتب عرضه وطوله الحقيقي.'));
  }
  box.append(el('p', 'muted', 'العجلة = تكبير · كليك يمين + سحب (أو Shift + سحب) = تحريك الصورة'));
  const cv = el('canvas', 'mcv');
  const maxW = Math.min(window.innerWidth - 120, 980), maxH = Math.min(window.innerHeight - 340, 520);
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  const fit = Math.min(maxW / iw, maxH / ih, 1);
  cv.width = Math.round(Math.min(maxW, iw * fit + 40)); cv.height = Math.round(Math.min(maxH, ih * fit + 40));
  box.append(cv);
  const vw = { s: fit, ox: (cv.width - iw * fit) / 2, oy: (cv.height - ih * fit) / 2 };
  const pts = [];   // نقط بإحداثيات الصورة الأصلية
  const g = cv.getContext('2d');
  const toScr = (p) => [p[0] * vw.s + vw.ox, p[1] * vw.s + vw.oy];
  const draw = () => {
    g.clearRect(0, 0, cv.width, cv.height);
    g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, cv.width, cv.height);
    g.imageSmoothingEnabled = vw.s < 2;
    g.drawImage(img, vw.ox, vw.oy, iw * vw.s, ih * vw.s);
    g.lineWidth = 2; g.strokeStyle = '#ff7a1a'; g.fillStyle = '#ff7a1a'; g.font = 'bold 14px sans-serif';
    pts.forEach((p, i) => {
      const s = toScr(p);
      g.beginPath(); g.arc(s[0], s[1], 5, 0, 7); g.fill();
      g.fillText(String(i + 1), s[0] + 8, s[1] - 8);
      if (i > 0) { const a = toScr(pts[i - 1]); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(s[0], s[1]); g.stroke(); }
    });
    if (mode === 'perspective' && pts.length === 4) { const a = toScr(pts[3]), b = toScr(pts[0]); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
  };
  draw();
  const pos = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * (cv.width / r.width), (e.clientY - r.top) * (cv.height / r.height)]; };
  let pan = null, moved = false;
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  cv.addEventListener('wheel', (e) => {
    e.preventDefault();
    const m = pos(e), k = e.deltaY < 0 ? 1.2 : 1 / 1.2;
    const ns = Math.max(0.05, Math.min(12, vw.s * k));
    vw.ox = m[0] - ((m[0] - vw.ox) / vw.s) * ns; vw.oy = m[1] - ((m[1] - vw.oy) / vw.s) * ns; vw.s = ns;
    draw();
  }, { passive: false });
  cv.addEventListener('pointerdown', (e) => {
    cv.setPointerCapture(e.pointerId);
    moved = false;
    if (e.button === 2 || e.button === 1 || e.shiftKey) { const m = pos(e); pan = { x: m[0], y: m[1], ox: vw.ox, oy: vw.oy }; }
    else pan = { x: pos(e)[0], y: pos(e)[1], ox: vw.ox, oy: vw.oy, click: true };
  });
  cv.addEventListener('pointermove', (e) => {
    if (!pan) return;
    const m = pos(e);
    if (Math.abs(m[0] - pan.x) + Math.abs(m[1] - pan.y) > 4) moved = true;
    if (!pan.click || moved) { vw.ox = pan.ox + (m[0] - pan.x); vw.oy = pan.oy + (m[1] - pan.y); draw(); }
  });
  cv.addEventListener('pointerup', (e) => {
    const was = pan; pan = null;
    if (was && was.click && !moved && pts.length < need) {
      const m = pos(e);
      pts.push([(m[0] - vw.ox) / vw.s, (m[1] - vw.oy) / vw.s]);
      draw(); upd();
    }
  });

  const form = el('div', 'mform');
  const unit = el('select', '', '<option value="1">مم</option><option value="10">سم</option><option value="1000">متر</option>');
  unit.value = '10';
  const f1 = el('input'); f1.type = 'number'; f1.min = '1'; f1.step = 'any';
  const f2 = el('input'); f2.type = 'number'; f2.min = '1'; f2.step = 'any';
  if (mode === 'calibrate') {
    form.append(el('label', '', 'المقاس المكتوب على الرسمة بين النقطتين'), f1, unit);
  } else {
    form.append(el('label', '', 'العرض الحقيقي'), f1, el('label', '', 'الطول الحقيقي'), f2, unit);
  }
  const err = el('div', 'err'); err.hidden = true;
  const bar = el('div', 'mbar');
  const ok = el('button', 'btn', 'تأكيد'), reset = el('button', 'btn', 'إعادة النقط'), cancel = el('button', 'btn', 'إلغاء');
  bar.append(ok, reset, cancel);
  const status = el('span', 'muted');
  const upd = () => { status.textContent = pts.length < need ? `حدد النقطة ${pts.length + 1} من ${need}` : 'تمام، اكتب المقاس واضغط تأكيد'; };
  upd();
  const mrow = el('div', 'mrow'); mrow.append(status);
  box.append(form, err, mrow, bar);
  bg.append(box);
  document.body.append(bg);

  const close = () => bg.remove();
  cancel.onclick = close;
  reset.onclick = () => { pts.length = 0; draw(); upd(); };
  ok.onclick = () => {
    err.hidden = true;
    if (pts.length < need) { err.textContent = `لازم تحدد ${need} نقط الأول.`; err.hidden = false; return; }
    const u = Number(unit.value), a = Number(f1.value) * u, b = Number(f2.value) * u;
    if (mode === 'calibrate') {
      if (!(a > 0)) { err.textContent = 'اكتب المقاس المكتوب على الرسمة.'; err.hidden = false; return; }
      const px = Math.hypot(pts[0][0] - pts[1][0], pts[0][1] - pts[1][1]);
      if (px < 2) { err.textContent = 'النقطتين قريبين جدًا.'; err.hidden = false; return; }
      close(); onDone({ mmPerPx: a / px });
    } else {
      if (!(a > 0) || !(b > 0)) { err.textContent = 'اكتب العرض والطول الحقيقيين.'; err.hidden = false; return; }
      close(); onDone({ quad: pts.map((p) => [p[0], p[1]]), realW: a, realH: b });
    }
  };
}
