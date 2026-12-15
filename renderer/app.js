import { lang, setLang, t as tr } from './i18n.js?v=5';
import { defaultProject, generate, CTR_MATS, WOOD_COLORS, ALU_COLORS, INFILL, SECTION_TYPES, DOOR_MODES, BACK_FINISH, SIDE_MIRROR, KITCHEN_KINDS, BASE_KINDS, WALL_KINDS, UNIT_LIB, newUnit, LOFT_DEFAULT, LIB, APPL, newObject } from './model.js?v=22';
import { analyze } from './cut.js?v=3';
import { parseDXF, unitScale } from './dxf.js';
import { iconSVG, unitIcon } from './icons.js';
import { PROFILES, HARDWARE, BOARDS, allAccessories, getCatalog, saveCatalog, importCatalog, allProfiles, profilePM, decorOf, addDecor, removeDecor } from './catalog.js';
import { createView } from './view3d.js?v=14';
import { woodHTML, aluHTML, priceHTML, orderHTML, purchasesHTML, BRAND } from './views.js?v=4';
import { sketchupDAE } from './skp.js?v=2';
import { partsCSV, sheetsDXF, labelsHTML, download, fileName } from './export.js?v=3';
import { fileToImage, loadImage, warpPerspective, openTool } from './space.js';
import { openPlanEditor } from './planedit.js?v=4';
import { openUnitDraw } from './unitdraw.js?v=2';
import { autoDesign } from './autodesign.js?v=6';

const $ = (s) => document.querySelector(s);

/* ---------- أيقونات ---------- */
const ICONS = {
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  folder: '<path d="M3 7h6l2 2h10v10H3z"/>',
  save: '<path d="M5 3h12l2 2v16H5zM8 3v5h8M8 21v-7h8v7"/>',
  printer: '<path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M7 14h10v7H7z"/>',
  box: '<path d="M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8"/>',
  alu: '<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M12 3v18M8 8v8M16 8v8"/>',
  reset: '<path d="M4 4v6h6M20 20v-6h-6M5 14a8 8 0 0 0 14 3M19 10A8 8 0 0 0 5 7"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-8 9"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM4 4l16 16"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  pick: '<circle cx="12" cy="12" r="3"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  move: '<path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  undo: '<path d="M9 14L4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3"/>',
  redo: '<path d="M15 14l5-5-5-5M20 9H9a5 5 0 0 0 0 10h3"/>'
};
const ico = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;
const hydrateIcons = (root = document) => root.querySelectorAll('.ic[data-i]').forEach((e) => { e.innerHTML = ico(e.dataset.i); });
$('#logo').innerHTML = '<img src="logo.png" alt="Kitchu" width="28" height="28">';

/* ---------- حالة ---------- */
const LS = 'dk_project_v1', LT = 'dk_theme';
function deepMerge(base, src) {
  if (Array.isArray(base) || typeof base !== 'object' || base === null) return src === undefined ? base : src;
  const out = { ...base };
  if (src && typeof src === 'object') for (const k of Object.keys(src)) out[k] = k in base ? deepMerge(base[k], src[k]) : src[k];
  return out;
}
function loadProject() {
  try {
    const s = localStorage.getItem(LS);
    if (s) return deepMerge(defaultProject(), JSON.parse(s));
  } catch (e) { /* تجاهل */ }
  return defaultProject();
}
let P = loadProject();
let tab = 'wood', step = 1, view = 'design', hideDoors = false, openDoors = 0, openTo = 0, warnOpen = false, sel = null;
let gen = null, A = null, warnings = [];
let spaceEdit = false, savedRev = 0, pe = null, showObjs = true;
const spaceImgs = new Map();
let theme = 'light';
try { theme = localStorage.getItem(LT) || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); } catch (e) { /* تجاهل */ }

const save = () => {
  try { localStorage.setItem(LS, JSON.stringify(P)); } catch (e) { /* تجاهل */ }
  try {
    if (P.space.has) {
      const u = spaceImgs.get(P.space.rev);
      if (u && savedRev !== P.space.rev) { localStorage.setItem('dk_space_img', JSON.stringify({ rev: P.space.rev, url: u })); savedRev = P.space.rev; }
    } else if (savedRev) { localStorage.removeItem('dk_space_img'); savedRev = 0; }
  } catch (e) { /* حجم الصورة أكبر من المتاح: هتتحفظ في ملف المشروع بس */ }
};

/* ---------- 3D ---------- */
const v3 = createView($('#canvas'));

function applyTheme() {
  document.documentElement.dataset.theme = theme;
  $('#btnTheme').innerHTML = `<span class="ic" data-i="${theme === 'dark' ? 'sun' : 'moon'}"></span>`;
  hydrateIcons($('#btnTheme'));
  try { localStorage.setItem(LT, theme); } catch (e) { /* تجاهل */ }
}

function render3D(refit) {
  v3.setParts(gen.parts, {
    wallMode: P.plan.mode, hideObjs: !showObjs,
    mode: P.type === 'kitchen' && P.kitchen.system === 'alu' ? 'all' : tab, hideDoors, openDoors, theme, bounds: gen.bounds, refit, selected: sel, selectedSet: new Set(selKeys()),
    accent: getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#e3a458',
    woodColor: woodDecor(P.wood.color).c, aluColor: ALU_COLORS[P.alu.color].c,
    woodTex: woodDecor(P.wood.color).tex || null, frontColor: P.wood.front ? woodDecor(P.wood.front).c : null, frontTex: P.wood.front ? (woodDecor(P.wood.front).tex || null) : null
  });
  syncSpace();
  syncGizmo();
}
// التحديد المتعدد: sel هو الأساسي، و selSet كل المحدد (Ctrl / Shift + كليك)
let selSet = new Set();
function selKeys() {
  if (!sel) return [];
  if (!selSet.has(sel)) selSet = new Set([sel]);
  return [...selSet].filter((k) => parseSel(k));
}
const multiKeys = () => selKeys().filter((k) => /^(base|wall|loft|obj|dress):/.test(k));
function syncGizmo() {
  const s = parseSel(sel);
  let info = s && s.t !== 'sec' && gen && gen.mods ? gen.mods[sel] : null;
  const mk2 = multiKeys();
  if (info && mk2.length > 1 && gen.mods) {
    const ms = mk2.map((k) => gen.mods[k]).filter(Boolean);
    if (ms.length) info = { x: ms.reduce((a, m) => a + m.x, 0) / ms.length, y: ms.reduce((a, m) => a + m.y, 0) / ms.length, z: ms.reduce((a, m) => a + m.z, 0) / ms.length };
  }
  if (spaceEdit && P.space.has && !P.space.lock) info = { x: P.space.x, y: 0, z: P.space.z };
  v3.setGizmo(info || null);
}

function update(refit = false) {
  if (sel && !parseSel(sel)) { sel = null; syncSel(); }
  gen = generate(P);
  A = analyze(P, gen.parts);
  warnings = [...gen.warnings, ...A.problems];
  render3D(refit);
  renderWarnings();
  if (view === 'cut') renderCut();
  if (view === 'price') renderPrice();
  if (!histBusy && !gStart) pushHist();
  save();
  syncWallBtn();
  syncObjBtn();
  if (pe && pe.isOpen()) pe.redraw();
}

/* ---------- تنبيهات ---------- */
function renderWarnings() {
  const box = $('#warns');
  box.innerHTML = '';
  const n = warnings.length;
  const b = document.createElement('button');
  b.className = 'wbtn' + (n ? '' : ' ok');
  b.textContent = n ? `${n} تنبيه` : 'مفيش تنبيهات';
  b.onclick = () => { warnOpen = !warnOpen; renderWarnings(); };
  box.append(b);
  if (n && warnOpen) {
    const l = document.createElement('div');
    l.className = 'wlist';
    warnings.forEach((w) => {
      const i = document.createElement('div');
      i.className = 'wi ' + (w.lv === 'info' ? 'info' : '');
      i.innerHTML = '<span class="dot"></span><span></span>';
      i.lastChild.textContent = w.msg;
      if (w.mod) { i.style.cursor = 'pointer'; i.title = 'اضغط لتحديد الوحدة'; i.onclick = () => { warnOpen = false; setSel(w.mod); }; }
      l.append(i);
    });
    box.append(l);
  }
}

/* ---------- أدوات بناء الواجهة ---------- */
const h = (tag, props = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') e.className = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) e.setAttribute(k, v);
  }
  kids.flat(9).forEach((c) => { if (c !== false && c != null) e.append(c.nodeType ? c : document.createTextNode(String(c))); });
  return e;
};

function fNum(label, obj, key, o = {}) {
  const inp = h('input', { type: 'number', min: o.min, max: o.max, step: o.step || 1, value: obj[key] });
  inp.addEventListener('change', () => {
    let v = Number(inp.value);
    if (!Number.isFinite(v)) v = obj[key];
    if (o.min != null) v = Math.max(o.min, v);
    if (o.max != null) v = Math.min(o.max, v);
    inp.value = v; obj[key] = v;
    if (o.rebuild) buildPanel();
    update();
  });
  return h('label', { class: 'f' + (o.full ? ' full' : '') }, h('span', {}, label), h('span', { class: 'inp' }, inp, o.unit === null ? null : h('i', {}, o.unit || 'مم')));
}
// ارتفاع الطبقة التانية: بيظهر دايمًا، وأي تعديل فيه بيلغي "ارتفاع كامل" تلقائي
const unitTop = (u) => (u.y != null ? u.y : P.kitchen.wallBottom) + (u.h != null ? u.h : P.kitchen.wallH);
// الطبقة التانية مستقلة بشكل افتراضي (قاعدتها ثابتة)، أو مربوطة بالوحدة اللي تحتها
function loftLink(L, u) {
  const c = h('input', { type: 'checkbox' });
  c.checked = L.y == null;
  c.onchange = () => { if (c.checked) delete L.y; else L.y = unitTop(u); buildPanel(); update(); };
  return h('label', { class: 'chk' }, c, 'مربوطة بالوحدة اللي تحتها (بتتحرك معاها)');
}
function loftH(label, L, u) {
  const k = P.kitchen;
  if (L.toCeiling && u) L.h = Math.max(100, Math.round(k.ceilingH - unitTop(u) - 5));
  const f = fNum(label, L, 'h', { min: 100, max: 2000, rebuild: true });
  f.addEventListener('change', () => { L.toCeiling = false; }, true);
  return f;
}
function fSel(label, obj, key, opts, o = {}) {
  const sel = h('select', {}, opts.map(([v, t]) => h('option', { value: v }, t)));
  sel.value = obj[key] == null ? String(opts[0][0]) : String(obj[key]);
  sel.addEventListener('change', () => {
    obj[key] = o.num ? Number(sel.value) : sel.value;
    if (o.rebuild) buildPanel();
    update(o.refit);
  });
  return h('label', { class: 'f' + (o.full ? ' full' : '') }, h('span', {}, label), sel);
}
function fChk(label, obj, key, o = {}) {
  const inp = h('input', { type: 'checkbox' });
  inp.checked = !!obj[key];
  inp.addEventListener('change', () => { obj[key] = inp.checked; if (o.rebuild) buildPanel(); update(); });
  return h('label', { class: 'chk f full' }, inp, label);
}
const woodDecor = (k) => WOOD_COLORS[k] || decorOf(k) || WOOD_COLORS.beige;
function decorSwatches(obj, key, allowSame) {
  const all = { ...WOOD_COLORS };
  getCatalog().decors.forEach((d) => { all['u:' + d.id] = { n: d.n, c: d.c, tex: d.tex, custom: true }; });
  const mkSw = (k, v) => {
    const b = h('button', { class: 'sw' + ((obj[key] || '') === k ? ' on' : ''), title: v.n + (v.custom ? ' (كليك يمين للحذف)' : ''), 'aria-label': v.n, style: `background:${v.c}${v.tex ? ` url(${v.tex}) center/cover` : ''}` });
    b.onclick = () => { obj[key] = k; buildPanel(); update(); };
    if (v.custom) b.oncontextmenu = (e) => { e.preventDefault(); if (confirm(`حذف "${v.n}" من المكتبة؟`)) { removeDecor(k); if (obj[key] === k) obj[key] = allowSame ? '' : 'beige'; buildPanel(); update(); } };
    return b;
  };
  const same = allowSame ? [h('button', { class: 'sw' + (!obj[key] ? ' on' : ''), title: 'نفس لون الهيكل', 'aria-label': 'نفس لون الهيكل', style: 'background:repeating-linear-gradient(45deg,var(--surface),var(--surface) 4px,var(--border2) 4px,var(--border2) 5px)', onclick: () => { obj[key] = ''; buildPanel(); update(); } })] : [];
  return h('div', { class: 'sws' }, same, Object.entries(all).map(([k, v]) => mkSw(k, v)));
}
function openDecorModal(target) {
  const bg = h('div', { class: 'modal-bg' }), box = h('div', { class: 'modal', style: 'width:420px' });
  bg.append(box);
  let tex = null, col = '#c49a62';
  const nm = h('input', { type: 'text', placeholder: 'اسم اللون أو الخامة (مثال: بلوط كاتالوج X)', style: 'width:100%' });
  const cp = h('input', { type: 'color', value: col });
  const prev = h('div', { style: 'height:90px;border-radius:10px;border:1px solid var(--border2);margin:10px 0;background:' + col });
  const upd = () => { prev.style.background = tex ? `url(${tex}) center/cover` : col; };
  cp.oninput = () => { col = cp.value; tex = null; upd(); };
  const fi = h('input', { type: 'file', accept: 'image/*' });
  fi.onchange = () => {
    const f = fi.files[0]; if (!f) return;
    const img = new Image();
    img.onload = () => {
      const s = Math.min(1, 512 / Math.max(img.width, img.height)), cv = document.createElement('canvas');
      cv.width = Math.round(img.width * s); cv.height = Math.round(img.height * s);
      const g = cv.getContext('2d'); g.drawImage(img, 0, 0, cv.width, cv.height);
      const px = g.getImageData(0, 0, cv.width, cv.height).data; let r = 0, gg = 0, b = 0, n = 0;
      for (let i = 0; i < px.length; i += 16) { r += px[i]; gg += px[i + 1]; b += px[i + 2]; n++; }
      col = '#' + [r, gg, b].map((v) => Math.round(v / n).toString(16).padStart(2, '0')).join('');
      cp.value = col; tex = cv.toDataURL('image/jpeg', 0.85); upd();
    };
    img.src = URL.createObjectURL(f);
  };
  const close = () => bg.remove();
  box.append(h('h3', {}, 'إضافة لون أو خامة'),
    h('p', { class: 'muted' }, 'اختار لون بالكود، أو ارفع صورة عينة من كتالوج المصنع (صورة الخشب). الصورة بتتكرر على الألواح بمقاس حقيقي.'),
    nm, h('div', { class: 'fl', style: 'margin-top:8px;align-items:center' }, h('span', {}, 'اللون'), cp, h('span', {}, 'أو صورة'), fi), prev,
    h('div', { class: 'fl', style: 'grid-template-columns:auto auto;justify-content:start' },
      h('button', { class: 'btn sm', onclick: () => { const key = addDecor({ n: nm.value.trim() || 'خامة مضافة', c: col, tex }); target.obj[target.key] = key; close(); buildPanel(); update(); } }, 'حفظ واستخدام'),
      h('button', { class: 'btn sm', onclick: close }, 'إلغاء')));
  document.body.append(bg);
}
// تغيير عرض وحدة ما بيحركش اللي بعدها: الفرق بيروح فراغ قبل الوحدة التالية
const CTR_COLORS = [['', 'رمادي (الافتراضي)'], ['#e8e6e1', 'أبيض رخام'], ['#2a2a2c', 'أسود'], ['#cdbfa6', 'بيج'], ['#6b4f3a', 'بني'], ['#3f5a4a', 'أخضر غامق'], ['#8f979c', 'رمادي فاتح']];
const extraF = [];
// خيارات رخامة الوحدة اللي اتحركت من مكانها: إظهار أو إخفاء ولون
function ctrFields(u) {
  const moved = !!(u.abs || u.dx || u.dy || u.dz || u.ry);
  if (!moved) return [];
  const on = { get v() { return u.ctr !== undefined ? !!u.ctr : !!u.abs; }, set v(x) { u.ctr = !!x; } };
  const col = { get v() { return u.ctrColor || ''; }, set v(x) { if (x) u.ctrColor = x; else delete u.ctrColor; } };
  return [fChk('رخامة فوق الوحدة', on, 'v', { rebuild: true }), on.v ? fSel('لون الرخامة', col, 'v', CTR_COLORS, { full: true }) : null].filter(Boolean);
}
function setUnitW(u, v) {
  const k = P.kitchen, list = k.base.includes(u) ? k.base : k.wall.includes(u) ? k.wall : null;
  const d = u.w - v;
  u.w = v;
  if (!list || !d) return;
  const nx = list[list.indexOf(u) + 1];
  if (nx && ((!nx.abs && !u.abs) || (nx.abs && u.abs && nx.grp === u.grp))) nx.gap = (nx.gap || 0) + d;
}
const wProxy = (u) => ({ get w() { return u.w; }, set w(v) { setUnitW(u, v); } });
function swatches(map, obj, key) {
  return h('div', { class: 'sws' }, Object.entries(map).map(([k, v]) => {
    const b = h('button', { class: 'sw' + (obj[key] === k ? ' on' : ''), title: v.n, 'aria-label': v.n, style: `background:${v.c}` });
    b.onclick = () => { obj[key] = k; buildPanel(); update(); };
    return b;
  }));
}
const group = (title, stepNo, ...kids) => h('section', { class: 'grp', 'data-step': stepNo }, h('h4', {}, h('span', { class: 'n' }, stepNo), title), kids);
const fl = (...k) => h('div', { class: 'fl' }, k);
const miniBtn = (icon, label, fn) => h('button', { class: 'mini', 'aria-label': label, title: label, html: `<span class="ic" data-i="${icon}"></span>`, onclick: fn });

/* ---------- التحديد والتحويل (Transform) ---------- */
function parseSel(key) {
  if (!key) return null;
  const [t, i] = key.split(':');
  const n = Number(i);
  if ((t === 'base' || t === 'wall') && P.type === 'kitchen') {
    const u = P.kitchen[t][n];
    return u ? { t, n, u, obj: u } : null;
  }
  if (t === 'loft' && P.type === 'kitchen') {
    const u = P.kitchen.wall[n];
    return u && u.loft && u.loft.on ? { t, n, u, obj: u.loft } : null;
  }
  if (t === 'plan' && P.plan.built && P.plan.walls.length) return { t, n: 0, obj: P.plan };
  if (t === 'pw' && P.plan.built) { const w = P.plan.walls.find((x) => x.id === n); return w ? { t, n, obj: w } : null; }
  if (t === 'obj') { const ob = (P.objects || []).find((x) => x.id === n); return ob ? { t, n, obj: ob } : null; }
  if (t === 'dress' && P.type === 'dressing') return { t, n: 0, obj: P.dressing };
  if (t === 'sec' && P.type === 'dressing') {
    const sc = P.dressing.sections[n];
    return sc ? { t, n, obj: sc } : null;
  }
  return null;
}
function syncSel() {
  const on = !!sel, s = parseSel(sel);
  ['btnRT', 'btnRD', 'btnDes'].forEach((id) => { $('#' + id).hidden = !on; });
  const rt = $('#btnRT');
  rt.disabled = !s || s.t === 'sec' || s.t === 'plan' || s.t === 'pw' || (s.t === 'obj' && multiKeys().length < 2);
  rt.style.opacity = rt.disabled ? 0.45 : 1;
  const rd = $('#btnRD');
  rd.disabled = !s || s.t === 'plan' || s.t === 'pw';
  rd.style.opacity = rd.disabled ? 0.45 : 1;
  const nm = multiKeys().length;
  $('#selhint').hidden = !(s && s.t !== 'sec' && s.t !== 'pw');
  $('#selhint').textContent = nm > 1 ? `محدد ${nm} عناصر · اسحب الأسهم أو الدوائر لتحريكهم مع بعض · Ctrl أو Shift + كليك لإضافة أو إزالة عنصر` : 'اسحب الأسهم لتحريك الوحدة والدائرة لتدويرها · Ctrl أو Shift + كليك لتحديد أكتر من عنصر · Alt (أو Ctrl) أثناء السحب = نسخ · Esc لإلغاء التحديد';
  $('#gmode').hidden = !((s && s.t !== 'sec') || spaceEdit);
}
function setSel(key, add) {
  popOff = null;
  if (key && spaceEdit) { spaceEdit = false; updateSpaceUI(); }
  if (add && key && sel && /^(base|wall|loft|obj|dress):/.test(key) && /^(base|wall|loft|obj|dress):/.test(sel)) {
    const cur = new Set(selKeys());
    if (cur.has(key)) { cur.delete(key); sel = cur.has(sel) ? sel : ([...cur].pop() || null); } else { cur.add(key); sel = key; }
    selSet = cur;
    if (!sel) selSet = new Set();
    buildPanel(); render3D(false); syncSel();
    return;
  }
  selSet = new Set(key ? [key] : []);
  sel = key || null;
  buildPanel();
  render3D(false);
  syncSel();
  $('#panelBody').scrollTop = 0;
}
function resetTransform() {
  const ks = multiKeys();
  if (!ks.length) return;
  ks.map(parseSel).forEach((q) => { if (q.t !== 'obj') { q.obj.dx = 0; q.obj.dy = 0; q.obj.dz = 0; q.obj.ry = 0; } });
  buildPanel(); update();
}
function resetDefault() {
  const s = parseSel(sel);
  if (!s || s.t === 'plan') return;
  const o = s.obj;
  if (s.t === 'dress') { o.dx = 0; o.dy = 0; o.dz = 0; o.ry = 0; buildPanel(); update(); return; }
  if (s.t === 'obj') {
    const L = LIB[o.lib];
    if (!L) return;
    Object.assign(o,{ w: L.w, h: L.h, d: L.d, ry: 0, y: L.top ? P.kitchen.ceilingH - L.h : (L.y || 0) });
    buildPanel(); update();
    return;
  }
  if (s.t === 'base' || s.t === 'wall') {
    const d = o.def || { k: o.k, w: o.w };
    o.k = d.k; o.w = d.w;
    ['h', 'd', 'y', 'loft'].forEach((q) => delete o[q]);
    o.dx = 0; o.dy = 0; o.dz = 0; o.ry = 0;
  } else if (s.t === 'loft') {
    Object.assign(o, LOFT_DEFAULT(), { dx: 0, dy: 0, dz: 0, ry: 0 });
  } else if (s.t === 'sec') {
    const d = o.def || { type: o.type, shelves: o.shelves, drawers: o.drawers };
    o.type = d.type; o.shelves = d.shelves; o.drawers = d.drawers;
  }
  buildPanel(); update();
}
function nudge(dx, dy, dz) {
  const ks = multiKeys();
  if (!ks.length) return;
  ks.map(parseSel).forEach((q) => {
    if (q.t === 'obj') { q.obj.x += dx; q.obj.y = Math.max(0, q.obj.y + dy); q.obj.z += dz; return; }
    q.obj.dx = (q.obj.dx || 0) + dx; q.obj.dy = (q.obj.dy || 0) + dy; q.obj.dz = (q.obj.dz || 0) + dz;
  });
  buildPanel(); update();
}
const snap10 = (v) => Math.round(v / 10) * 10;
let gStart = null, gMode = 'translate', altDown = false;
let ctrlDown = false;
window.addEventListener('keydown', (e) => { if (e.key === 'Alt') altDown = true; if (e.key === 'Control') ctrlDown = true; });
window.addEventListener('keyup', (e) => { if (e.key === 'Alt') altDown = false; if (e.key === 'Control') ctrlDown = false; });
window.addEventListener('blur', () => { altDown = false; ctrlDown = false; });
// نسخ العناصر المحددة (للنسخ بالسحب مع Alt أو Ctrl): الأصل يفضل مكانه والنسخة هي اللي بتتحرك
function copyUnitAt(row, n) {
  const list = P.kitchen[row], cl = structuredClone(list[n]);
  cl.gap = 0; list.splice(n + 1, 0, cl); update(); setSel(`${row}:${n + 1}`);
}
function cloneSelection(keys) {
  const k = P.kitchen, out = [], rows = { base: [], wall: [] };
  keys.forEach((key) => {
    const q = parseSel(key);
    if (!q) return;
    if (q.t === 'obj') { const c = structuredClone(q.obj); c.id = P.nobj++; P.objects.push(c); out.push(`obj:${c.id}`); }
    else if (q.t === 'base' || q.t === 'wall') rows[q.t].push(q.n);
    else if (q.t === 'loft') out.push(key);
  });
  ['base', 'wall'].forEach((row) => {
    const idx = [...new Set(rows[row])].sort((a, b) => a - b);
    idx.forEach((i, j) => out.push(`${row}:${i + 1 + j}`));
    [...idx].reverse().forEach((i) => {
      const u = k[row][i], cl = structuredClone(u);
      cl.gap = u.abs ? 0 : -u.w;
      k[row].splice(i + 1, 0, cl);
    });
  });
  return out;
}
// سناب الوحدة: حروف الوحدات اللي جنبها، والالتصاق بالحائط (z=0) والارتفاع الأصلي
// صناديق كل العناصر (بإحداثيات العالم) من القطع المولّدة، عشان السناب يشتغل على الوحدات والأجهزة مع بعض
function boxMap(g) {
  const m = {};
  g.parts.forEach((p) => {
    if (!p.mod || p.group === 'wall' || p.mod === 'plan:0' || !p.size) return;
    const r = p.rot || 0, c = Math.abs(Math.cos(r)), sn = Math.abs(Math.sin(r));
    const hx = (c * p.size[0] + sn * p.size[2]) / 2, hz = (sn * p.size[0] + c * p.size[2]) / 2;
    const b = m[p.mod] || (m[p.mod] = { x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 });
    b.x0 = Math.min(b.x0, p.pos[0] - hx); b.x1 = Math.max(b.x1, p.pos[0] + hx);
    b.z0 = Math.min(b.z0, p.pos[2] - hz); b.z1 = Math.max(b.z1, p.pos[2] + hz);
  });
  return m;
}
// إزاحة بقيمة عالم (wx, wz) على عنصر: الأجهزة الحرة بالعالم، والوحدات بإحداثيات المطبخ المحلية
function shiftWorld(q, wx, wz) {
  if (q.t === 'obj') { q.obj.x += wx; q.obj.z += wz; return; }
  const th = ((gen && gen.placeRy) || 0) * Math.PI / 180, c = Math.cos(th), sn = Math.sin(th);
  q.obj.dx = (q.obj.dx || 0) + (wx * c - wz * sn); q.obj.dz = (q.obj.dz || 0) + (wx * sn + wz * c);
}
// سناب عام: حروف أي وحدة أو جهاز جنبه (التصاق ومحاذاة)، والحائط للأجهزة الحرة
function snapItem(q, others) {
  if (altDown) return;
  const key = `${q.t}:${q.n}`;
  const bm = boxMap(generate(P));
  const me = bm[key];
  if (!me) return;
  const T = 50, near = (a0, a1, b0, b1) => a0 < b1 + 100 && b0 < a1 + 100;
  let bx = null, bz = null;
  const upd = (cur, d) => (Math.abs(d) <= T && (cur === null || Math.abs(d) < Math.abs(cur)) ? d : cur);
  Object.keys(bm).forEach((k2) => {
    if (k2 === key || others.has(k2)) return;
    const o = bm[k2];
    if (near(me.z0, me.z1, o.z0, o.z1)) [[me.x0, o.x1], [me.x1, o.x0], [me.x0, o.x0], [me.x1, o.x1]].forEach(([a, b]) => { bx = upd(bx, b - a); });
    if (near(me.x0, me.x1, o.x0, o.x1)) [[me.z0, o.z1], [me.z1, o.z0], [me.z0, o.z0], [me.z1, o.z1]].forEach(([a, b]) => { bz = upd(bz, b - a); });
  });
  if (q.t === 'obj' && !(gen && gen.placeRy) && !(P.place && P.place.on)) bz = upd(bz, 0 - me.z0);
  if (q.t !== 'obj' && !(q.obj.dz || 0)) bz = null;
  if (bx !== null || bz !== null) shiftWorld(q, bx || 0, bz || 0);
}
function snapUnit(s, o) {
  if (altDown || (s.t !== 'base' && s.t !== 'wall' && s.t !== 'loft')) return;
  if (Math.abs(o.dz || 0) <= 40) o.dz = 0;
  if (Math.abs(o.dy || 0) <= 40) o.dy = 0;
}
const normDeg = (v) => { let r = Math.round(v) % 360; if (r > 180) r -= 360; if (r <= -180) r += 360; return r; };
v3.on({
  canDrag: () => false,
  onPick: (part, add) => {
    let m = part ? part.mod : null;
    if (m === 'dress:d') m = null;
    if (add && m) { setSel(m, true); return; }
    if (m !== sel || selKeys().length > 1) setSel(m);
  },
  onDbl: (part) => {
    const m = part ? part.mod : null;
    if (!m) return;
    const t = m.split(':')[0];
    if (t === 'dress' || t === 'sec') { setSel('dress:0'); return; }
    if (t === 'pw') { setSel('plan:0'); return; }
    if (t === 'base' || t === 'wall' || t === 'loft') {
      const row = t === 'loft' ? 'wall' : t;
      const keys = P.kitchen[row].map((u, i) => (t === 'loft' ? (u.loft && u.loft.on ? `loft:${i}` : null) : `${row}:${i}`)).filter(Boolean);
      if (!keys.length) return;
      selSet = new Set(keys); sel = keys[0];
      buildPanel(); render3D(false); syncSel();
    }
  },
  onGizmo: (phase, d) => {
    if (d && d.mode) gMode = d.mode;
    if (spaceEdit) {
      const sp = P.space;
      if (phase === 'start') gStart = { x: sp.x, z: sp.z, ry: sp.ry };
      else if (phase === 'move' && gStart) {
        if (gMode === 'translate') { sp.x = snap10(gStart.x + d.dx); sp.z = snap10(gStart.z + d.dz); }
        else sp.ry = normDeg(gStart.ry + d.dry);
        update();
      } else if (phase === 'end') { gStart = null; update(); }
      return;
    }
    const s = parseSel(sel);
    if (!s || s.t === 'sec') return;
    if (s.t === 'plan') {
      const pl = P.plan;
      if (phase === 'start') {
        const m = gen.mods['plan:0'];
        gStart = { walls: pl.walls.map((w) => ({ a: [...w.a], b: [...w.b] })), c: [m.x, m.z] };
      } else if (phase === 'move' && gStart) {
        const th = gMode === 'rotate' ? (d.dry * Math.PI) / 180 : 0, c = Math.cos(th), sn = Math.sin(th);
        pl.walls.forEach((w, i) => {
          const o0 = gStart.walls[i];
          ['a', 'b'].forEach((kk) => {
            let x = o0[kk][0], z = o0[kk][1];
            if (gMode === 'translate') { x += snap10(d.dx); z += snap10(d.dz); }
            else { const rx = x - gStart.c[0], rz = z - gStart.c[1]; x = gStart.c[0] + rx * c + rz * sn; z = gStart.c[1] - rx * sn + rz * c; }
            w[kk] = [Math.round(x * 10) / 10, Math.round(z * 10) / 10];
          });
        });
        update();
      } else if (phase === 'end') { gStart = null; update(); buildPanel(); }
      return;
    }
    let keys = multiKeys();
    if (phase === 'start') {
      if (d.mode) gMode = d.mode;
      if (gMode === 'translate' && (altDown || ctrlDown)) {
        const nk = cloneSelection(keys);
        if (nk.length) { keys = nk; selSet = new Set(nk); sel = nk[0]; update(); }
      }
      gStart = {
        items: keys.map((k) => {
          const q = parseSel(k), o = q.obj;
          return q.t === 'obj' ? { k, t: 'obj', x: o.x, y: o.y, z: o.z, ry: o.ry || 0 } : { k, t: q.t, dx: o.dx || 0, dy: o.dy || 0, dz: o.dz || 0, ry: o.ry || 0 };
        })
      };
    } else if (phase === 'move' && gStart) {
      if (d.mode) gMode = d.mode;
      const th = ((gen && gen.placeRy) || 0) * Math.PI / 180, c = Math.cos(th), sn = Math.sin(th);
      const ldx = d.dx * c - d.dz * sn, ldz = d.dx * sn + d.dz * c;
      gStart.items.forEach((it) => {
        const q = parseSel(it.k);
        if (!q) return;
        const o = q.obj;
        if (gMode === 'translate') {
          if (it.t === 'obj') { o.x = snap10(it.x + d.dx); o.y = Math.max(0, snap10(it.y + d.dy)); o.z = snap10(it.z + d.dz); }
          else { o.dx = snap10(it.dx + ldx); o.dy = snap10(it.dy + d.dy); o.dz = snap10(it.dz + ldz); snapUnit(q, o); }
        } else o.ry = normDeg(it.ry + d.dry);
      });
      if (gMode === 'translate' && gStart.items.length === 1) snapItem(parseSel(gStart.items[0].k), new Set());
      update();
    } else if (phase === 'end') { gStart = null; buildPanel(); update(); }
  }
});
function setGMode(m) {
  gMode = m;
  v3.setMode(m);
}
/* ---------- تراجع / إعادة / حذف ---------- */
const hist = [];
let hi = -1, histBusy = false;
function syncHistBtns() {
  const u = $('#btnUndo'), r = $('#btnRedo');
  if (!u || !r) return;
  u.disabled = hi <= 0; r.disabled = hi >= hist.length - 1;
  u.style.opacity = u.disabled ? 0.4 : 1; r.style.opacity = r.disabled ? 0.4 : 1;
}
function pushHist() {
  const s = JSON.stringify(P);
  if (hist[hi] === s) return;
  hist.splice(hi + 1);
  hist.push(s);
  if (hist.length > 100) hist.shift();
  hi = hist.length - 1;
  syncHistBtns();
}
function restoreHist(i) {
  if (i < 0 || i >= hist.length) return;
  hi = i;
  histBusy = true;
  P = deepMerge(defaultProject(), JSON.parse(hist[i]));
  $('#pname').value = P.name;
  if (!parseSel(sel)) sel = null;
  syncSel(); buildPanel(); renderSteps();
  update();
  updateSpaceUI();
  histBusy = false;
  syncHistBtns();
}
const undo = () => restoreHist(hi - 1);
const redo = () => restoreHist(hi + 1);
// حذف وحدة من الصف من غير ما باقي الوحدات تتحرك: الفراغ بيتنقل للوحدة اللي بعدها
function removeUnit(row, n) {
  const list = P.kitchen[row], u = list[n], nx = list[n + 1];
  if (nx && ((!nx.abs && !u.abs) || (nx.abs && u.abs && nx.grp === u.grp))) nx.gap = (nx.gap || 0) + (u.gap || 0) + u.w;
  list.splice(n, 1);
}
function deleteSel() {
  const s = parseSel(sel);
  if (!s) return;
  const mk3 = multiKeys();
  if (mk3.length > 1) {
    const units = mk3.map(parseSel).filter((q) => q.t === 'base' || q.t === 'wall').sort((a, b) => b.n - a.n);
    units.forEach((q) => removeUnit(q.t, q.n));
    mk3.map(parseSel).filter((q) => q.t === 'loft').forEach((q) => { if (q.u) q.u.loft.on = false; });
    const ids = new Set(mk3.map(parseSel).filter((q) => q.t === 'obj').map((q) => q.obj.id));
    if (ids.size) P.objects = P.objects.filter((x) => !ids.has(x.id));
    sel = null; selSet = new Set(); syncSel(); buildPanel(); update();
    return;
  }
  if (s.t === 'obj') { P.objects = P.objects.filter((x) => x.id !== s.obj.id); sel = null; syncSel(); buildPanel(); update(); }
  else if (s.t === 'base' || s.t === 'wall') { removeUnit(s.t, s.n); sel = null; syncSel(); buildPanel(); update(); }
  else if (s.t === 'loft') { s.obj.on = false; setSel(`wall:${s.n}`); update(); }
  else if (s.t === 'sec' && P.dressing.sections.length > 1) { P.dressing.sections.splice(s.n, 1); sel = null; syncSel(); buildPanel(); update(); }
}
window.addEventListener('keydown', (e) => {
  const t = e.target && e.target.tagName;
  if (t === 'INPUT' || t === 'SELECT' || t === 'TEXTAREA') return;
  const mod = e.ctrlKey || e.metaKey;
  if (pe && pe.isOpen() && !(mod && (e.code === 'KeyZ' || e.code === 'KeyY'))) return;
  if (mod && e.code === 'KeyZ' && !e.shiftKey) { e.preventDefault(); undo(); return; }
  if (mod && (e.code === 'KeyY' || (e.code === 'KeyZ' && e.shiftKey))) { e.preventDefault(); redo(); return; }
  if (!sel) return;
  if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); deleteSel(); return; }
  if (e.key === 'Escape') { setSel(null); return; }
  if (e.code === 'KeyW') { setGMode('translate'); return; }
  if (e.code === 'KeyE') { setGMode('rotate'); return; }
  const st = e.shiftKey ? 50 : 10;
  const map = { ArrowLeft: [-st, 0, 0], ArrowRight: [st, 0, 0], ArrowUp: [0, st, 0], ArrowDown: [0, -st, 0], PageUp: [0, 0, st], PageDown: [0, 0, -st] };
  if (map[e.key]) { e.preventDefault(); nudge(...map[e.key]); }
});

function fOver(label, u, key, def, o = {}) {
  const inp = h('input', { type: 'number', min: o.min, max: o.max, step: 10, value: u[key] != null ? u[key] : def });
  inp.addEventListener('change', () => {
    let v = Number(inp.value);
    if (!Number.isFinite(v)) v = def;
    v = Math.max(o.min, Math.min(o.max, v));
    if (v === def) delete u[key]; else u[key] = v;
    update(); buildPanel();
  });
  return h('label', { class: 'f' }, h('span', {}, label + (u[key] != null ? ' •' : '')), h('span', { class: 'inp' }, inp, h('i', {}, 'مم')));
}
function fT(label, obj, key, unit = 'مم', lim = 3000) {
  const rot = key === 'ry';
  const inp = h('input', { type: 'number', min: rot ? -180 : -lim, max: rot ? 180 : lim, step: rot ? 15 : 10, value: obj[key] || 0 });
  inp.addEventListener('change', () => { let v = Number(inp.value); v = Number.isFinite(v) ? v : 0; obj[key] = rot ? normDeg(v) : v; inp.value = obj[key]; update(); });
  return h('label', { class: 'f' }, h('span', {}, label), h('span', { class: 'inp' }, inp, h('i', {}, unit)));
}
function nudgePad() {
  const b = (t, dx, dy, dz, tip) => h('button', { class: 'mini', title: tip, 'aria-label': tip, onclick: (e) => { const m = e.shiftKey ? 5 : 1; nudge(dx * m, dy * m, dz * m); } }, t);
  return h('div', { class: 'pad' }, b('→', 10, 0, 0, 'يمين'), b('←', -10, 0, 0, 'شمال'), b('↑', 0, 10, 0, 'فوق'), b('↓', 0, -10, 0, 'تحت'), b('أمام', 0, 0, 10, 'ناحية الأمام'), b('خلف', 0, 0, -10, 'ناحية الحائط'));
}

function wallsToOrigin() {
  const pl = P.plan;
  if (!pl.walls.length) return;
  const mx = Math.min(...pl.walls.flatMap((w) => [w.a[0], w.b[0]])), mz = Math.min(...pl.walls.flatMap((w) => [w.a[1], w.b[1]]));
  pl.walls.forEach((w) => { w.a = [w.a[0] - mx, w.a[1] - mz]; w.b = [w.b[0] - mx, w.b[1] - mz]; });
  update(true); buildPanel();
}
function kindSel(u, kinds) {
  const sel2 = h('select', {}, Object.entries(kinds).map(([v, t]) => h('option', { value: v }, t)));
  sel2.value = u.k;
  sel2.onchange = () => { u.k = sel2.value; if (APPL[u.k]) setUnitW(u, APPL[u.k].w); buildPanel(); update(); };
  return h('label', { class: 'f full' }, h('span', {}, 'النوع'), sel2);
}
function triSel(label, obj, key) {
  const sel2 = h('select', {}, [h('option', { value: '' }, 'تلقائي'), h('option', { value: '1' }, 'شغّال'), h('option', { value: '0' }, 'مقفول')]);
  sel2.value = obj[key] === undefined ? '' : obj[key] ? '1' : '0';
  sel2.onchange = () => { if (sel2.value === '') delete obj[key]; else obj[key] = sel2.value === '1'; update(); };
  return h('label', { class: 'f' }, h('span', {}, label), sel2);
}
function ledFields(o) {
  if (o.sp == null) o.sp = 0;
  return [
    h('h4', { style: 'margin:12px 0 6px' }, 'الإضاءة (LED وسبوتات)'),
    fl(triSel('LED تحت الوحدة', o, 'lu'), triSel('LED داخل الوحدة', o, 'li'), fNum('سبوتات في القاعدة', o, 'sp', { min: 0, max: 8, unit: 'سبوت' })),
    h('p', { class: 'note', style: 'margin-top:6px' }, 'مكان فرزة الـ LED وثقوب السبوتات في الخشب بيظهر في قائمة التقطيع تحت "خريطة التخريم والفرز".')
  ];
}
function addObject(lib) {
  const pl = P.plan;
  let cx = 1500, cz = 1500;
  if (pl.walls.length) {
    cx = pl.walls.reduce((t, w) => t + (w.a[0] + w.b[0]) / 2, 0) / pl.walls.length;
    cz = pl.walls.reduce((t, w) => t + (w.a[1] + w.b[1]) / 2, 0) / pl.walls.length;
  } else if (gen) { cx = gen.bounds.w / 2; cz = gen.bounds.d + 600; }
  const o = newObject(P, lib, Math.round(cx / 10) * 10, Math.round(cz / 10) * 10);
  P.objects.push(o);
  update();
  setSel(`obj:${o.id}`);
}
// وحدة مرسومة بإيد المستخدم (خطوط وكيرفات)
function drawCustom(ob) {
  openUnitDraw({
    initial: ob ? { ...ob.c, h: ob.h, y: ob.y, name: ob.cname } : null,
    kit: { baseH: P.kitchen.baseH, plinth: P.kitchen.plinth, wallH: P.kitchen.wallH, wallBottom: P.kitchen.wallBottom },
    onSave: (c) => {
      const { h: ch, y: cy, name, ...shape } = c;
      if (ob) { ob.c = shape; ob.h = ch; ob.y = cy; ob.cname = name; ob.w = Math.round(Math.max(...shape.pts.map((p) => p[0])) - Math.min(...shape.pts.map((p) => p[0]))); ob.d = Math.round(Math.max(...shape.pts.map((p) => p[1])) - Math.min(...shape.pts.map((p) => p[1]))); buildPanel(); update(); return; }
      const pl = P.plan;
      let cx = 1500, cz = 1500;
      if (pl.walls.length) {
        cx = pl.walls.reduce((t, w) => t + (w.a[0] + w.b[0]) / 2, 0) / pl.walls.length;
        cz = pl.walls.reduce((t, w) => t + (w.a[1] + w.b[1]) / 2, 0) / pl.walls.length;
      } else if (gen) { cx = gen.bounds.w / 2; cz = gen.bounds.d + 600; }
      const w = Math.round(Math.max(...shape.pts.map((p) => p[0])) - Math.min(...shape.pts.map((p) => p[0])));
      const d = Math.round(Math.max(...shape.pts.map((p) => p[1])) - Math.min(...shape.pts.map((p) => p[1])));
      const o = { id: P.nobj || 1, lib: 'custom', c: shape, cname: name, w, d, h: ch, y: cy, x: Math.round(cx / 10) * 10, z: Math.round(cz / 10) * 10, ry: 0 };
      P.nobj = o.id + 1;
      P.objects.push(o);
      update();
      setSel(`obj:${o.id}`);
    }
  });
}
const objName = (ob) => (ob.lib === 'custom' ? (ob.cname || 'وحدة مرسومة') : (LIB[ob.lib] ? LIB[ob.lib].n : 'جهاز'));
function libraryGroup() {
  const items = Object.entries(LIB).map(([k, v]) => h('button', { class: 'tile ico', title: v.n, 'aria-label': v.n, html: iconSVG(k, 36), onclick: () => addObject(k) }));
  return h('section', { class: 'grp' },
    h('h4', {}, 'المكتبة (Library)'),
    h('div', { class: 'libgrid' }, items),
    h('button', { class: 'btn sm', style: 'margin-top:10px', title: 'ارسم شكل الوحدة بنفسك بخطوط مستقيمة وكيرفات', onclick: () => drawCustom(null) }, '✏️ ارسم وحدة بإيدك (خطوط وكيرفات)'));
}
function selectionGroup() {
  const s = parseSel(sel);
  if (!s) return null;
  if (s.t === 'pw') return null;
  const mks = multiKeys();
  if (mks.length > 1) {
    return h('section', { class: 'grp selcard' },
      h('h4', {}, h('span', { class: 'n' }, '●'), `محدد ${mks.length} عناصر`, h('button', { class: 'mini', style: 'margin-inline-start:auto', title: 'إلغاء التحديد', 'aria-label': 'إلغاء التحديد', html: '<span class="ic" data-i="x"></span>', onclick: () => setSel(null) })),
      h('p', { class: 'note' }, 'اسحب الأسهم أو الدايرة لتحريكهم مع بعض، أو استخدم الأسهم (الكيبورد) للإزاحة. Ctrl أو Shift + كليك بيضيف أو بيشيل عنصر.'),
      nudgePad(),
      h('div', { class: 'fl', style: 'margin-top:8px' }, h('button', { class: 'btn sm', onclick: resetTransform }, 'ريسيت ترانسفورم'), h('button', { class: 'btn sm', onclick: deleteSel }, 'حذف المحدد')));
  }
  if (s.t === 'obj') {
    const ob = s.obj;
    if (ob.lib === 'custom') {
      return h('section', { class: 'grp selcard' },
        h('h4', {}, h('span', { class: 'n' }, '●'), objName(ob), h('button', { class: 'mini', style: 'margin-inline-start:auto', title: 'إلغاء التحديد', 'aria-label': 'إلغاء التحديد', html: '<span class="ic" data-i="x"></span>', onclick: () => setSel(null) })),
        h('button', { class: 'btn sm', onclick: () => drawCustom(ob) }, '✏️ تعديل الرسم'),
        h('div', { style: 'height:8px' }),
        fl(fNum('الارتفاع', ob, 'h', { min: 100, max: 3500 }), fNum('ارتفاعه عن الأرض', ob, 'y', { min: 0, max: 3500 }),
          fT('مكان X', ob, 'x', 'مم', 50000), fT('مكان Z', ob, 'z', 'مم', 50000), fT('دوران', ob, 'ry', '°')),
        h('p', { class: 'note', style: 'margin-top:8px' }, 'حرّكه ودوّره بالأداة في الـ 3D. كل ضلع في الرسم بيتحسب في قائمة التقطيع والتسعير.'),
        h('div', { class: 'fl', style: 'margin-top:8px' },
          h('button', { class: 'btn sm', onclick: () => { const c = structuredClone(ob); c.id = P.nobj++; c.x += 300; P.objects.push(c); update(); setSel(`obj:${c.id}`); } }, 'نسخ'),
          h('button', { class: 'btn sm', onclick: deleteSel }, 'حذف')));
    }
    const L = LIB[ob.lib];
    return h('section', { class: 'grp selcard' },
      h('h4', {}, h('span', { class: 'n' }, '●'), L.n, h('button', { class: 'mini', style: 'margin-inline-start:auto', title: 'إلغاء التحديد', 'aria-label': 'إلغاء التحديد', html: '<span class="ic" data-i="x"></span>', onclick: () => setSel(null) })),
      fl(fNum('العرض', ob, 'w', { min: 20, max: 8000 }), fNum('العمق', ob, 'd', { min: 20, max: 8000 }),
        fNum('الارتفاع', ob, 'h', { min: 5, max: 3500 }), fNum('ارتفاعه عن الأرض', ob, 'y', { min: 0, max: 3500 }),
        fT('مكان X', ob, 'x', 'مم', 50000), fT('مكان Z', ob, 'z', 'مم', 50000), fT('دوران', ob, 'ry', '°')),
      h('p', { class: 'note', style: 'margin-top:8px' }, 'حرّكه ودوّره بالأداة في الـ 3D. ريسيت للديفولت بيرجّع المقاس الأصلي.'),
      h('div', { class: 'fl', style: 'margin-top:8px' },
        h('button', { class: 'btn sm', onclick: () => { const c = structuredClone(ob); c.id = P.nobj++; c.x += 300; P.objects.push(c); update(); setSel(`obj:${c.id}`); } }, 'نسخ'),
        h('button', { class: 'btn sm', onclick: deleteSel }, 'حذف')));
  }
  if (s.t === 'plan') {
    return h('section', { class: 'grp selcard' },
      h('h4', {}, h('span', { class: 'n' }, '●'), 'الحوائط (الغرفة كلها)', h('button', { class: 'mini', style: 'margin-inline-start:auto', title: 'إلغاء التحديد', 'aria-label': 'إلغاء التحديد', html: '<span class="ic" data-i="x"></span>', onclick: () => setSel(null) })),
      h('p', { class: 'note' }, 'حرّك أو دوّر الحوائط كلها بالأداة اللي ظاهرة. المطبخ أو الدريسينج الملزوق على حائط بيتحرك معاها.'),
      h('button', { class: 'btn sm', onclick: wallsToOrigin }, 'ضع ركن الغرفة عند نقطة الأصل (0,0)'));
  }
  if (s.t === 'dress') {
    const d = P.dressing;
    ['dx', 'dy', 'dz', 'ry'].forEach((q) => { if (d[q] == null) d[q] = 0; });
    return h('section', { class: 'grp selcard' },
      h('h4', {}, h('span', { class: 'n' }, '●'), 'الدولاب كله', h('button', { class: 'mini', style: 'margin-inline-start:auto', title: 'إلغاء التحديد', 'aria-label': 'إلغاء التحديد', html: '<span class="ic" data-i="x"></span>', onclick: () => setSel(null) })),
      h('p', { class: 'note' }, 'حرّك أو دوّر الدولاب كله بالأداة اللي عليه، أو اكتب الأرقام، أو استخدم الأسهم. كليك على قسم بيحدد القسم بس، ودبل كليك على أي حتة بيحدد الدولاب كله.'),
      fl(fT('إزاحة يمين / شمال', d, 'dx'), fT('إزاحة أمام / خلف', d, 'dz'), fT('دوران', d, 'ry', '°')), nudgePad());
  }
  const k = P.kitchen;
  const titles = { base: 'وحدة سفلية', wall: 'وحدة علوية', loft: 'الطبقة التانية', sec: 'قسم' };
  const closeB = h('button', { class: 'mini', style: 'margin-inline-start:auto', title: 'إلغاء التحديد', 'aria-label': 'إلغاء التحديد', html: '<span class="ic" data-i="x"></span>', onclick: () => setSel(null) });
  const head = h('h4', {}, h('span', { class: 'n' }, '●'), `${titles[s.t]} ${s.n + 1}`, closeB);
  const acts = (...extra) => (extra.length ? h('div', { class: 'fl', style: 'margin-top:10px' }, ...extra) : null);
  const tf = (o) => [h('p', { class: 'note', style: 'margin-top:10px' }, 'حرّك أو دوّر الوحدة بالأداة اللي ظاهرة عليها في الـ 3D، أو اكتب الأرقام، أو استخدم الأسهم. ريسيت ترانسفورم وريسيت للديفولت فوق على الشمال.'),
    fl(fT('إزاحة يمين / شمال', o, 'dx'), fT('إزاحة فوق / تحت', o, 'dy'), fT('إزاحة أمام / خلف', o, 'dz'), fT('دوران', o, 'ry', '°')), nudgePad()];

  if (s.t === 'base' || s.t === 'wall') {
    const u = s.u;
    ['dx', 'dy', 'dz', 'ry', 'gap'].forEach((q) => { if (u[q] == null) u[q] = 0; });
    const e = s.t === 'base' ? { h: k.baseH, d: k.depth, y: k.plinth } : { h: k.wallH, d: k.wallD, y: k.wallBottom };
    const kinds = s.t === 'base'
      ? kindsOf(BASE_KINDS)
      : kindsOf(Object.keys(WALL_KINDS));
    const list = k[s.t];
    const parts = [
      head,
      fl(kindSel(u, kinds),
        fNum('العرض', wProxy(u), 'w', { min: 300, max: 1200, rebuild: true }),
        fOver('الارتفاع', u, 'h', e.h, { min: 200, max: 2600 }),
        fOver('العمق', u, 'd', e.d, { min: 150, max: 800 }),
        fOver('بداية من الأرض', u, 'y', e.y, { min: 0, max: 2400 }),
        fNum('فراغ قبل الوحدة', u, 'gap', { min: 0, max: 20000, rebuild: true })),
      s.t === 'base' ? fl(...ctrFields(u)) : null,
      tf(u)
    ];
    if (s.t === 'wall') {
      const L = u.loft;
      const on = h('input', { type: 'checkbox' });
      on.checked = !!(L && L.on);
      on.addEventListener('change', () => {
        if (on.checked) { if (!u.loft) u.loft = LOFT_DEFAULT(); u.loft.on = true; if (u.loft.y == null) u.loft.y = unitTop(u); } else if (u.loft) u.loft.on = false;
        buildPanel(); update();
      });
      if (u.k === 'hood' && s.t === 'wall') parts.push(fl(fChk('علبة شفاط (تغطية المدخنة بخشب)', u, 'hc', { rebuild: true })), h('p', { class: 'note' }, 'بتعمل جنبين وواجهة وبتغطي الشفاط، وبتدخل في التقطيع والأسعار.'));
      if (!APPL[u.k]) parts.push(fl(fChk('ضلفة واحدة بالعرض', u, 'single'), fChk('تفتح لفوق', u, 'up')), ...ledFields(u));
      parts.push(h('label', { class: 'chk', style: 'margin-top:8px' }, on, 'طبقة تانية فوقها (لوفت / تخزين)'));
      if (L && L.on) {
        parts.push(fl(
          fChk('ارتفاع كامل', L, 'toCeiling', { rebuild: true }),
          loftH('ارتفاعها', L, u),
          fNum('عمقها', L, 'd', { min: 150, max: 600 }),
          fSel('نوعها', L, 'k', [['door', 'ضلفة'], ['glass', 'زجاج']]),
          fChk('ضلفة واحدة بالعرض', L, 'single'),
          fChk('تفتح لفوق', L, 'up')),
          ...ledFields(L),
        h('button', { class: 'btn sm', onclick: () => setSel(`loft:${s.n}`) }, 'تحديد الطبقة التانية'));
      }
    }
    parts.push(acts(
      h('button', { class: 'btn sm', onclick: () => { const cl = structuredClone(u); cl.gap = 0; list.splice(s.n + 1, 0, cl); update(); setSel(`${s.t}:${s.n + 1}`); } }, 'نسخ الوحدة'),
      h('button', { class: 'btn sm', onclick: () => { removeUnit(s.t, s.n); sel = null; syncSel(); buildPanel(); update(); } }, 'حذف الوحدة')));
    return h('section', { class: 'grp selcard' }, parts);
  }
  if (s.t === 'loft') {
    const L = s.obj;
    ['dx', 'dy', 'dz', 'ry'].forEach((q) => { if (L[q] == null) L[q] = 0; });
    return h('section', { class: 'grp selcard' },
      head,
      fl(fSel('النوع', L, 'k', [['door', 'ضلفة'], ['glass', 'زجاج']], { full: true }),
        fChk('ارتفاع كامل', L, 'toCeiling', { rebuild: true }),
        loftH('الارتفاع', L, k.wall[s.n]),
        fNum('العمق', L, 'd', { min: 150, max: 600 }),
        loftLink(L, k.wall[s.n]),
        fChk('ضلفة واحدة بالعرض', L, 'single'),
        fChk('تفتح لفوق', L, 'up')),
      ...ledFields(L),
      tf(L),
      acts(h('button', { class: 'btn sm', onclick: () => copyUnitAt('wall', s.n) }, 'نسخ (الوحدة مع طبقتها)'),
        h('button', { class: 'btn sm', onclick: () => { L.on = false; setSel(`wall:${s.n}`); update(); } }, 'حذف الطبقة')));
  }
  return h('section', { class: 'grp selcard' },
    head,
    fl(fSel('النوع', s.obj, 'type', Object.entries(SECTION_TYPES), { rebuild: true, full: true }),
      s.obj.type === 'shelves' ? fNum('عدد الرفوف', s.obj, 'shelves', { min: 0, max: 12, unit: 'رف' }) : null,
      fNum('أدراج', s.obj, 'drawers', { min: 0, max: 4, unit: 'درج' })),
    h('p', { class: 'note', style: 'margin-top:10px' }, 'القسم جزء من الهيكل فمفيش تحريك. زرار ريسيت للديفولت (فوق على الشمال) بيرجّع نوعه وعدد رفوفه.'),
    acts());
}

/* ---------- لوحة الخصائص ---------- */
function materialsGroup(stepNo) {
  return group('الخامات والألواح', stepNo,
    h('div', { class: 'note', style: 'margin:0 0 4px' }, 'سمك اللوح (الهيكل والرفوف). اختار سريع أو اكتب أي سمك.'),
    h('div', { class: 'sws', style: 'margin-bottom:8px' }, [12, 15, 16, 18, 19, 22, 25].map((t) =>
      h('button', { class: 'btn sm', style: `width:auto;margin:0;padding:3px 10px${P.wood.T === t ? ';border-color:var(--accent);color:var(--accent);font-weight:600' : ''}`, onclick: () => { P.wood.T = t; buildPanel(); update(); } }, String(t)))),
    fl(
      fNum('سمك الهيكل', P.wood, 'T', { min: 8, max: 40, step: 0.5, rebuild: true }),
      fNum('سمك الضهر', P.wood, 'backT', { min: 2, max: 20, step: 0.5, rebuild: true }),
      fNum('سمك الضلف والأدراج (0 = زي الهيكل)', P.wood, 'frontT', { min: 0, max: 40, step: 0.5, rebuild: true, full: true })
    ),
    h('div', { style: 'height:8px' }),
    sheetSizeFields(),
    h('div', { style: 'height:8px' }),
    h('div', { class: 'note', style: 'margin:0 0 4px' }, 'لون الهيكل'),
    decorSwatches(P.wood, 'color', false),
    h('div', { class: 'note', style: 'margin:8px 0 4px' }, 'لون الضلف والأدراج'),
    decorSwatches(P.wood, 'front', true),
    h('button', { class: 'btn sm', style: 'margin-top:8px', onclick: () => openDecorModal({ obj: P.wood, key: 'color' }) }, '+ لون أو خامة من صورة'),
    h('div', { style: 'height:8px' }),
    fl(fNum('سمك الشفرة', P.wood, 'kerf', { min: 0, max: 10 }), fNum('تشذيب الحواف', P.wood, 'trim', { min: 0, max: 30 })),
    (() => { if (!P.wood.grain) P.wood.grain = P.wood.rotate === false ? 'all' : 'none'; return fSel('اتجاه العرق', P.wood, 'grain', [['none', 'مفيش عرق (التدوير مسموح)'], ['fronts', 'الضلف والأدراج بس مع طول اللوح'], ['all', 'كل القطع مع طول اللوح']], { full: true }); })(),
    (() => { if (P.wood.ebT == null) P.wood.ebT = 0; return fl(fNum('سمك شريط التكسية (0 = بدون خصم)', P.wood, 'ebT', { min: 0, max: 5, step: 0.1 }), h('span', {})); })(),
    P.type === 'kitchen' ? h('div', { style: 'margin-top:10px' }, h('div', { class: 'note', style: 'margin:0 0 4px' }, 'خامة الرخامة (سطح المطبخ)'), fSel('الخامة', P.kitchen, 'ctrMat', [['', 'رمادي (الافتراضي)'], ...Object.entries(CTR_MATS).map(([id, v]) => [id, v[0]])], { full: true, rebuild: true })) : null,
    h('div', { style: 'height:10px' }),
    h('div', { class: 'note', style: 'margin:0 0 4px' }, hasStd() ? 'عندك ستاندرد محفوظ: كل مشروع "جديد" بيبدأ بيه.' : 'الستاندرد: احفظ الألوان والمقبض والسمك والمقاسات والأسعار عشان كل مشروع جديد يبدأ بيها.'),
    h('div', { class: 'fl', style: 'grid-template-columns:repeat(2,auto);justify-content:start' },
      h('button', { class: 'btn sm', onclick: () => { saveStd(); buildPanel(); alert('اتحفظ الستاندرد. أي مشروع جديد هيبدأ بالألوان والمقبض والمقاسات دي.'); } }, 'حفظ الحالي كستاندرد'),
      hasStd() ? h('button', { class: 'btn sm', onclick: () => { if (confirm('مسح الستاندرد المحفوظ؟')) { clearStd(); buildPanel(); } } }, 'مسح الستاندرد') : null)
  );
}
// ستاندرد المشروع: إعدادات بتتحفظ وبتتطبق على كل مشروع جديد
const STD_KEY = 'dk_standard_v1';
const STD_K = ['system', 'ceilingH', 'baseH', 'depth', 'plinth', 'wallD', 'wallH', 'wallBottom', 'counterT', 'handle', 'hstyle', 'hpos', 'hcolor', 'led', 'aluPlinth', 'aluInfill'];
function hasStd() { try { return !!localStorage.getItem(STD_KEY); } catch (e) { return false; } }
function loadStd() { try { return JSON.parse(localStorage.getItem(STD_KEY) || 'null'); } catch (e) { return null; } }
function clearStd() { try { localStorage.removeItem(STD_KEY); } catch (e) { /* تجاهل */ } }
function saveStd() {
  const k = {};
  STD_K.forEach((q) => { if (P.kitchen[q] !== undefined) k[q] = P.kitchen[q]; });
  const std = { wood: structuredClone(P.wood), alu: structuredClone(P.alu), prices: structuredClone(P.prices || {}), kitchen: k };
  try { localStorage.setItem(STD_KEY, JSON.stringify(std)); } catch (e) { /* تجاهل */ }
}
function freshProject() { const s = loadStd(); return s ? deepMerge(defaultProject(), s) : defaultProject(); }
// مقاسات الألواح الشائعة حسب البلد (طول × عرض بالمم)
const SHEET_PRESETS = [
  [2440, 1220, 'مصر والشرق الأوسط وأمريكا وآسيا'],
  [2800, 2070, 'ألمانيا وأوروبا (ألواح كبيرة)'],
  [2750, 1830, 'روسيا وشرق أوروبا وتركيا'],
  [2500, 1250, 'أوروبا (مقاس بديل)'],
  [3050, 1220, 'أمريكا (10 قدم)'],
  [3050, 1310, 'إيطاليا'],
  [3660, 1830, 'ألواح كبيرة (12 × 6 قدم)']
];
function sheetSizeFields() {
  const W = P.wood, cur = SHEET_PRESETS.findIndex((p) => p[0] === W.sheetL && p[1] === W.sheetW);
  const sel = h('select', {}, [...SHEET_PRESETS.map((p, i) => h('option', { value: i }, `${p[0]} × ${p[1]} — ${p[2]}`)), h('option', { value: 'c' }, 'مقاس مخصص (اكتبه تحت)')]);
  sel.value = cur >= 0 ? String(cur) : 'c';
  sel.addEventListener('change', () => {
    if (sel.value !== 'c') { const p = SHEET_PRESETS[Number(sel.value)]; W.sheetL = p[0]; W.sheetW = p[1]; }
    buildPanel(); update();
  });
  return h('div', {},
    h('label', { class: 'f full' }, h('span', {}, 'مقاس اللوح (حسب البلد)'), sel),
    h('div', { style: 'height:6px' }),
    fl(fNum('طول اللوح', W, 'sheetL', { min: 600, max: 6000, step: 10, rebuild: true }), fNum('عرض اللوح', W, 'sheetW', { min: 300, max: 3000, step: 10, rebuild: true })));
}

function dressingWood() {
  const d = P.dressing;
  d.wing = d.wing || { on: false, len: 1200 };
  const sec = d.sections.map((s, i) => (s.tableH == null && (s.tableH = 750), h('div', { class: 'card' },
    h('div', { class: 'ch' }, `القسم ${i + 1}`, d.sections.length > 1 ? miniBtn('trash', 'حذف القسم', () => { d.sections.splice(i, 1); buildPanel(); update(); }) : null),
    fl(
      fSel('النوع', s, 'type', Object.entries(SECTION_TYPES), { rebuild: true, full: true }),
      s.type === 'shelves' ? fNum('عدد الرفوف', s, 'shelves', { min: 0, max: 12, unit: 'رف' }) : null,
      s.type === 'vanity' ? fNum('ارتفاع سطح التسريحة', s, 'tableH', { min: 600, max: 900, step: 10 }) : null,
      s.type === 'mirror' ? null : fNum(s.type === 'vanity' ? 'أدراج تحت السطح' : s.type === 'drawers' ? 'عدد الأدراج (0 = تلقائي)' : 'أدراج', s, 'drawers', { min: 0, max: s.type === 'vanity' ? 2 : s.type === 'drawers' ? 12 : 4, unit: 'درج' }),
      d.doors.kind === 'hinged' || d.doors.kind === 'mixed' ? fSel('الضلفة', s, 'door', Object.entries(d.doors.kind === 'mixed' ? { slide: 'سحاب', ...DOOR_MODES } : DOOR_MODES), { full: true }) : null,
      s.type === 'shelves' || s.type === 'shoes' ? fChk('رفوف زجاج', s, 'glassShelf') : null,
      s.type === 'vanity' || s.type === 'mirror' ? null : fChk('درج مخفي بقفل', s, 'lockDrawer'),
      fChk('إضاءة LED داخلية', s, 'led')
    )
  )));
  return [
    group('المقاس', 1, fl(
      fNum('العرض', d, 'W', { min: 600, max: 8000 }), fNum('الارتفاع', d, 'H', { min: 1000, max: 3000 }),
      fNum('العمق', d, 'D', { min: 300, max: 900 }), fNum('السوكل', d, 'plinth', { min: 0, max: 200 })
    ), fl(
      fNum('جزء علوي بضلف (0 = بدون)', d, 'topH', { min: 0, max: 900, step: 50, rebuild: true }),
      fSel('ضهر الدولاب', d, 'backFinish', Object.entries(BACK_FINISH)),
      fSel('مراية على الجنب', d, 'sideMirror', Object.entries(SIDE_MIRROR)),
      fChk('ركنة L (جناح جانبي)', d.wing, 'on', { rebuild: true }),
      d.wing.on ? fNum('طول الجناح', d.wing, 'len', { min: 600, max: 3000, step: 50 }) : null
    )),
    group('الأقسام', 2, sec, d.sections.length < 8 ? h('button', { class: 'addbtn', onclick: () => { d.sections.push({ type: 'shelves', shelves: 4, drawers: 0 }); buildPanel(); update(); } }, '+ إضافة قسم') : null),
    group('الضلف', 3,
      fSel('نوع الضلف', d.doors, 'kind', [['sliding', 'سحاب (ألوميتال)'], ['hinged', 'مفصلات (خشب)'], ['mixed', 'مختلط (سحاب + مفصلات)'], ['none', 'بدون ضلف']], { rebuild: true }),
      d.doors.kind === 'sliding' ? h('p', { class: 'note info' }, 'تفاصيل الضلف السحاب (العدد والحشوة والإطار) في تبويب الألوميتال.') : null,
      d.doors.kind === 'hinged' || d.doors.kind === 'mixed' ? fl(fChk('هاند ألوميتال G على الضلف', d.doors, 'handle')) : null
    ),
    materialsGroup(4)
  ];
}
function dressingAlu() {
  const d = P.dressing, dd = d.doors;
  const sl = dd.kind === 'sliding' || dd.kind === 'mixed';
  return [
    group('الضلف السحاب', 3,
      sl ? fl(
        dd.kind === 'sliding' ? fNum('عدد الضلف', dd, 'n', { min: 2, max: 4, unit: 'ضلفة' }) : null,
        fSel('قطاع الإطار', dd, 'fw', [[25, '25 مم'], [30, '30 مم'], [35, '35 مم'], [45, '45 مم']], { num: true }),
        fSel('الحشوة', dd, 'infill', Object.entries(INFILL).map(([k, v]) => [k, v.n]), { full: true }),
        ...(dd.modes = dd.modes || [], dd.kind !== 'sliding' ? [] : Array.from({ length: dd.n }, (_, k) => fSel(`ضلفة ${k + 1}`, dd.modes, k, Object.entries(DOOR_MODES), { full: true })))
      ) : h('p', { class: 'note' }, 'الضلف حاليًا مش سحاب. غيّر نوع الضلف من تبويب الخشب لو عايز ضلف ألوميتال.'),
      dd.kind === 'hinged' || dd.kind === 'mixed' ? fChk('هاند ألوميتال G على الضلف المفصلات', dd, 'handle') : null,
      h('p', { class: 'note' }, 'سيخ الشماعة والمجاري العلوية والسفلية بتتحسب تلقائي هنا.')
    ),
    group('اللون والأعواد', 4,
      swatches(ALU_COLORS, P.alu, 'color'), h('div', { style: 'height:8px' }),
      fl(fSel('طول العود', P.alu, 'barL', [[6000, '6 م'], [5800, '5.8 م'], [4000, '4 م']], { num: true }), fNum('سمك الشفرة', P.alu, 'kerf', { min: 0, max: 10 }))
    )
  ];
}

/* ---------- أشكال المطبخ: جناح L وجزيرة ---------- */
const layoutOpt = { n: 3, w: 600, upper: true, islandN: 3 };
function addWing(side) {
  const k = P.kitchen, L = side === 'L', n = layoutOpt.n, w = layoutOpt.w;
  for (let j = 0; j < n; j++) {
    const u = newUnit('door', w);
    u.grp = 'wing' + side; u.ry = L ? 90 : -90;
    u.abs = { x: L ? k.depth / 2 : k.wallLen - k.depth / 2, z: k.depth + j * w + w / 2 }; u.chain = { axis: 'z', s0: k.depth };
    k.base.push(u);
    if (layoutOpt.upper) {
      const v = newUnit('door', w);
      v.grp = 'wing' + side; v.ry = L ? 90 : -90;
      v.abs = { x: L ? k.wallD / 2 : k.wallLen - k.wallD / 2, z: k.wallD + j * w + w / 2 }; v.chain = { axis: 'z', s0: k.wallD };
      k.wall.push(v);
    }
  }
  sel = null; syncSel(); buildPanel(); update(true);
}
function addIsland() {
  const k = P.kitchen, n = layoutOpt.islandN, w = layoutOpt.w, tot = n * w;
  for (let j = 0; j < n; j++) {
    const u = newUnit(j === 1 ? 'drawers' : 'door', w);
    u.grp = 'island'; u.ry = 180; u.ov = 250;
    u.abs = { x: k.wallLen / 2 - tot / 2 + j * w + w / 2, z: k.depth + 1000 + k.depth / 2 }; u.chain = { axis: 'x', s0: k.wallLen / 2 - tot / 2 };
    k.base.push(u);
  }
  sel = null; syncSel(); buildPanel(); update(true);
}
function clearExtras() {
  const k = P.kitchen;
  k.base = k.base.filter((u) => !u.grp);
  k.wall = k.wall.filter((u) => !u.grp);
  sel = null; syncSel(); buildPanel(); update(true);
}
function layoutGroup() {
  const has = P.kitchen.base.some((u) => u.grp) || P.kitchen.wall.some((u) => u.grp);
  return h('div', {},
    h('p', { class: 'note' }, 'ضيف جناح L (على الشمال أو اليمين) أو جزيرة جاهزة، بعدين اضبط كل وحدة في الجناح أو الجزيرة زي أي وحدة. الجزيرة فيها بروز رخامة للكراسي.'),
    fl(fNum('عرض الوحدة', layoutOpt, 'w', { min: 300, max: 1200, step: 50 }), fNum('وحدات الجناح', layoutOpt, 'n', { min: 1, max: 8, unit: 'وحدة' }),
      fNum('وحدات الجزيرة', layoutOpt, 'islandN', { min: 1, max: 8, unit: 'وحدة' }), fChk('علوي كمان للجناح', layoutOpt, 'upper')),
    h('div', { class: 'fl', style: 'margin-top:8px' },
      h('button', { class: 'btn sm', onclick: () => addWing('L') }, '+ جناح L شمال'), h('button', { class: 'btn sm', onclick: () => addWing('R') }, '+ جناح L يمين'),
      h('button', { class: 'btn sm', onclick: addIsland }, '+ جزيرة'), has ? h('button', { class: 'btn sm', onclick: clearExtras }, 'إزالة الأجنحة والجزيرة') : null));
}

const kindsOf = (keys) => Object.fromEntries(keys.map((q) => [q, KITCHEN_KINDS[q]]));
// إضافة وحدة جاهزة من المكتبة: بعد الوحدة المحددة لو في نفس الصف، وإلا في آخر الصف
function addLibUnit(row, it) {
  const k = P.kitchen, list = k[row], u = newUnit(it.k, it.w);
  if (it.h) u.h = it.h;
  if (it.single) u.single = true;
  if (it.up) u.up = true;
  const q = parseSel(sel);
  const at = q && q.t === row && !q.u.abs ? q.n + 1 : list.length;
  list.splice(at, 0, u);
  buildPanel(); update(); setSel(`${row}:${at}`);
}
function unitLibGroup() {
  const sec = (title, row, items) => h('div', {},
    h('div', { class: 'ch', style: 'font-size:12px;font-weight:600;margin:8px 0 4px' }, title),
    h('div', { class: 'libgrid' }, items.map((it) => h('button', { class: 'tile ico', title: `${it.n} · ${it.w} مم`, 'aria-label': it.n, onclick: () => addLibUnit(row, it), html: `${iconSVG(unitIcon(it, row), 34)}<span class="tl">${Math.round(it.w / 10)}</span>` }))));
  return h('div', {},
    h('p', { class: 'note' }, 'دوس على أي وحدة تتضاف جنب الوحدة المحددة (أو في آخر الصف). بعدها عدّل مقاسها زي أي وحدة. الأعمدة (210 سم) بتتحط في الصف السفلي.'),
    sec('وحدات سفلية', 'base', UNIT_LIB.base), sec('أجهزة', 'base', UNIT_LIB.appl), sec('وحدات علوية', 'wall', UNIT_LIB.wall));
}
function modList(title, rowKey, kinds) {
  const k = P.kitchen, list = k[rowKey];
  const rows = list.map((u, i) => {
    const sel2 = h('select', {}, Object.entries(kinds).map(([v, t]) => h('option', { value: v }, t)));
    sel2.value = u.k;
    sel2.onchange = () => { u.k = sel2.value; if (APPL[u.k]) setUnitW(u, APPL[u.k].w); buildPanel(); update(); };
    const inp = h('input', { type: 'number', min: 300, max: 1200, step: 50, value: u.w });
    inp.onchange = () => { setUnitW(u, Math.max(300, Math.min(1200, Number(inp.value) || u.w))); inp.value = u.w; buildPanel(); update(); };
    const key = `${rowKey}:${i}`;
    return h('div', { class: 'row' + (sel === key ? ' on' : '') + (u.abs ? ' extra' : '') }, sel2, inp,
      miniBtn('pick', 'تحديد الوحدة', () => setSel(key)),
      miniBtn('trash', 'حذف', () => { removeUnit(rowKey, i); sel = null; syncSel(); buildPanel(); update(); }));
  });
  const total = list.filter((u) => !u.abs).reduce((s2, u) => s2 + u.w, 0), rem = k.wallLen - total;
  return h('div', {},
    h('div', { class: 'ch', style: 'font-size:12px;font-weight:600;margin:6px 0' }, `${title} · ${total} مم`),
    rows,
    h('button', { class: 'addbtn', onclick: () => { list.push(newUnit('door', rem >= 300 && rem <= 1200 ? rem : 600)); buildPanel(); update(); } }, '+ إضافة وحدة'),
    h('p', { class: 'note' + (rem === 0 ? '' : ' info'), style: 'margin-top:6px' }, rem === 0 ? 'المقاسات بتطابق طول الحائط.' : `${rem > 0 ? 'فاضل' : 'زيادة'} ${Math.abs(rem)} مم عن طول الحائط.`)
  );
}
function kitchenWood() {
  const k = P.kitchen;
  return [
    group('المقاس', 1, fl(
      fSel('نظام المطبخ', k, 'system', [['wood', 'خشب (MDF)'], ['alu', 'ألوميتال كامل']], { rebuild: true, full: true }),
      fNum('ارتفاع السقف', k, 'ceilingH', { min: 2200, max: 3500 }), h('span', {}),
      fNum('طول الحائط', k, 'wallLen', { min: 1000, max: 8000, rebuild: true }), fNum('ارتفاع السفلي', k, 'baseH', { min: 600, max: 900 }),
      fNum('عمق السفلي', k, 'depth', { min: 450, max: 700 }), fNum('السوكل', k, 'plinth', { min: 0, max: 200 }),
      fNum('عمق العلوي', k, 'wallD', { min: 250, max: 450 }), fNum('ارتفاع العلوي', k, 'wallH', { min: 400, max: 1100 }),
      fNum('بداية العلوي من الأرض', k, 'wallBottom', { min: 1000, max: 1700 }), fNum('سمك الرخامة', k, 'counterT', { min: 20, max: 60 })
    )),
    group('الوحدات', 2,
      modList('وحدات سفلية', 'base', kindsOf(BASE_KINDS)),
      h('div', { style: 'height:10px' }),
      modList('وحدات علوية', 'wall', kindsOf(Object.keys(WALL_KINDS))),
      h('p', { class: 'note', style: 'margin-top:8px' }, 'اضغط على أي وحدة في الـ 3D، أو زرار التحديد جنبها، عشان تعدّل مقاسها وعمقها وتحرّكها وتضيف لها طبقة تانية.')
    ),
    group('مكتبة الوحدات الجاهزة', '+', unitLibGroup()),
    group('شكل المطبخ (L / جزيرة)', '+', layoutGroup()),
    group('الضلف والمقابض', 3,
      h('p', { class: 'note' }, 'ضلف الخشب MDF بمفصلات 35 مم سوفت كلوز، والأدراج بسكك بول بيرنج.'),
      handleFields()),
    materialsGroup(4)
  ];
}
// خيارات المقبض (مشتركة بين تبويب الخشب والألوميتال)
function handleFields() {
  const k = P.kitchen;
  return fl(fSel('شكل المقبض', { get v() { return k.hstyle || (k.handle ? 'G' : 'none'); }, set v(x) { k.hstyle = x; k.handle = x === 'G'; } }, 'v', [['none', 'بدون (فتح بالضغط)'], ['G', 'هاند G ألوميتال مدفون'], ['bar', 'مقبض بار'], ['knob', 'نوب']], { rebuild: true, full: true }),
        fSel('مكان المقبض', k, 'hpos', [['auto', 'تلقائي'], ['top', 'فوق'], ['mid', 'في النص'], ['bottom', 'تحت']], { full: true }),
        (k.hstyle === 'bar' || k.hstyle === 'knob') ? fSel('لون المقبض', k, 'hcolor', [['#b9bcc0', 'ستانلس'], ['#2a2c2f', 'أسود'], ['#c9a45c', 'دهبي'], ['#d8d4cc', 'أبيض'], ['#8b5a2b', 'نحاسي']], { full: true }) : null);
}
function kitchenAlu() {
  const k = P.kitchen;
  return [
    group('قطاعات المطبخ', 3,
      k.system === 'alu' ? fl(fSel('حشوة الضلف والأدراج', k, 'aluInfill', [['board', 'MDF 12'], ['glass', 'زجاج 6 مم'], ['mirror', 'مراية 5 مم'], ['ribbed', 'زجاج مضلع']], { full: true })) : h('p', { class: 'note' }, 'لمطبخ ألوميتال بالكامل (هيكل وضلف قطاعات ألوميتال) غيّر "نظام المطبخ" من تبويب الخشب.'),
      handleFields(),
      fChk('قطاع إضاءة LED تحت العلوي', k, 'led'),
      fChk('سوكل ألوميتال بدل الخشب', k, 'aluPlinth'),
      h('p', { class: 'note' }, 'الضلف الزجاج (إطار ألوميتال 25 مم) بتتحدد من قائمة الوحدات العلوية في تبويب الخشب.')
    ),
    group('اللون والأعواد', 4,
      swatches(ALU_COLORS, P.alu, 'color'), h('div', { style: 'height:8px' }),
      fl(fSel('طول العود', P.alu, 'barL', [[6000, '6 م'], [5800, '5.8 م'], [4000, '4 م']], { num: true }), fNum('سمك الشفرة', P.alu, 'kerf', { min: 0, max: 10 }))
    )
  ];
}

let lastAutoMsg = '', autoDone = false;
const autoOpt = { wall: null, L: true, cooker: 5, fridge: true, dish: true, washer: false, micro: false };
function runAutoDesign() {
  if (pe && pe.isOpen()) return;
  autoDone = false;
  if (autoOpt.wall != null && !P.plan.walls.some((w) => w.id === autoOpt.wall)) autoOpt.wall = null;
  // نافذة (منظر علوي) تسأل عن مصدر المياه والغاز والمكونات
  pe = openPlanEditor({
    get: () => P,
    commit: () => update(),
    imgUrl: () => { const si = spaceInfo(); return si ? si.url : null; },
    make: () => {},
    onClose: () => { pe = null; buildPanel(); }
  }, {
    opts: autoOpt,
    run: () => {
      if (!autoDone && P.kitchen.base.length > 0 && !confirm('ده هيستبدل وحدات المطبخ الحالية بتصميم جديد. تكمل؟')) return false;
      const r = autoDesign(P, { ...autoOpt });
      if (!r.ok) { alert(r.msg); return false; }
      P.kitchen.ceilingH = P.plan.h || P.kitchen.ceilingH;
      sel = null; syncSel(); buildPanel(); update(true);
      lastAutoMsg = r.msg; autoDone = true;
      return r.msg;
    }
  });
}
function placeGroup() {
  const pl = P.plan, pc = P.place;
  const kids = [h('h4', {}, 'مكان المنتج في الغرفة')];
  if (!pl.walls.length) {
    kids.push(h('p', { class: 'note' }, 'ارسم الحوائط الأول من "Draw My Space"، وبعدها ألزق المطبخ أو الدريسينج على أي حائط.'));
    return h('section', { class: 'grp' }, kids);
  }
  const sel2 = h('select', {}, [h('option', { value: '' }, 'حر (من غير حائط)'),
    ...pl.walls.map((w, i) => h('option', { value: String(w.id) }, `حائط ${i + 1} · ${Math.round(Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]) / 10)} سم`))]);
  sel2.value = pc.on ? String(pc.wall) : '';
  sel2.onchange = () => { if (sel2.value === '') pc.on = false; else { pc.on = true; pc.wall = Number(sel2.value); } buildPanel(); update(true); };
  kids.push(h('label', { class: 'f full' }, h('span', {}, 'الزق على'), sel2));
  if (pc.on) {
    kids.push(fl(fNum('بُعد من الركن', pc, 'off', { min: -2000, max: 8000 }), h('span', {})));
    kids.push(fChk('اعكس اتجاه الغرفة (لو الضهر ناحية الغرفة)', pc, 'flip', { rebuild: true }));
    kids.push(h('p', { class: 'note' }, 'المنتج بيتلزق بضهره على الوش الداخلي للحائط ويلف معاها. بعد كده تقدر تحرّك أي وحدة بحرية.'));
  }
  if (P.type === 'kitchen') {
    kids.push(h('h4', { style: 'margin-top:14px' }, 'تصميم افتراضي'));
    kids.push(h('p', { class: 'note' }, 'بيرص مطبخ كامل على الحائط (حوض عند مصدر المياه، بوتاجاز بعيد عنه، تلاجة، وعلوي بيتفادى الشباك والباب). لما تضغط الزرار هيفتح منظر علوي تحدد فيه مصدر المياه والغاز والمكونات.'));
    kids.push(fChk('ضيف جناح L لو في حائط جنب', autoOpt, 'L'));
    kids.push(h('button', { class: 'btn', onclick: runAutoDesign }, '✨ صمّم لي مطبخ تلقائي'));
    kids.push(h('p', { class: 'note', id: 'adMsg' }, lastAutoMsg));
  }
  return h('section', { class: 'grp' }, kids);
}

/* ---------- نافذة المقاسات المنبثقة ---------- */
let popOff = null, popPos = null;
function buildPop() {
  const pop = $('#dimpop');
  if (!pop) return;
  const s = parseSel(sel), ks = multiKeys();
  if (!s || s.t === 'plan' || view !== 'design' || popOff === sel) { pop.hidden = true; return; }
  if (s.t === 'pw') {
    const w = s.obj, pl = P.plan;
    const prox = { get h() { return w.h != null ? w.h : pl.h; }, set h(v) { w.h = v; } };
    const px2 = { get t() { return w.t != null ? w.t : pl.t; }, set t(v) { w.t = v; } };
    const close2 = h('button', { class: 'mini', title: 'إغلاق', 'aria-label': 'إغلاق', html: '<span class="ic" data-i="x"></span>', onclick: () => { popOff = sel; pop.hidden = true; } });
    pop.innerHTML = '';
    pop.append(h('div', { class: 'dph' }, h('b', {}, 'حائط'), close2),
      h('div', { class: 'fl' }, fNum('الارتفاع', prox, 'h', { min: 100, max: 5000, step: 10 }), fNum('السمك', px2, 't', { min: 60, max: 600, step: 10 })),
      h('div', { class: 'dpa' }, h('button', { class: 'btn sm', onclick: () => { delete w.h; buildPanel(); update(); } }, 'رجّع للارتفاع العام'), h('button', { class: 'btn sm', onclick: () => { w.h = 700; buildPanel(); update(); } }, '70 سم (للبار)')),
      h('p', { class: 'muted', style: 'font-size:11px;margin:6px 0 0' }, 'دبل كليك على الحائط يحدد كل الحوائط'));
    hydrateIcons(pop);
    pop.hidden = false;
    return;
  }
  const k = P.kitchen;
  let title = '', fields = [], acts = [];
  const copyUnit = () => { const cl = structuredClone(s.u); cl.gap = 0; k[s.t].splice(s.n + 1, 0, cl); update(); setSel(`${s.t}:${s.n + 1}`); };
  if (ks.length > 1) {
    title = `محدد ${ks.length} عناصر`;
    acts = [['ريسيت ترانسفورم', resetTransform], ['حذف المحدد', deleteSel]];
  } else if (s.t === 'base' || s.t === 'wall') {
    const u = s.u, e = s.t === 'base' ? { h: k.baseH, d: k.depth, y: k.plinth } : { h: k.wallH, d: k.wallD, y: k.wallBottom };
    ['ry', 'gap'].forEach((q) => { if (u[q] == null) u[q] = 0; });
    title = `${s.t === 'base' ? 'وحدة سفلية' : 'وحدة علوية'} ${s.n + 1} · ${KITCHEN_KINDS[u.k] || ''}`;
    if (s.t === 'base') ctrFields(u).forEach((q) => extraF.push(q));
    fields = [fNum('العرض', wProxy(u), 'w', { min: 300, max: 1200, rebuild: true }), fOver('الارتفاع', u, 'h', e.h, { min: 200, max: 2600 }),
      fOver('العمق', u, 'd', e.d, { min: 150, max: 800 }), fOver('من الأرض', u, 'y', e.y, { min: 0, max: 2400 }),
      fT('دوران', u, 'ry', '°'), fNum('فراغ قبلها', u, 'gap', { min: 0, max: 20000, rebuild: true }), u.k === 'hood' && s.t === 'wall' ? fChk('علبة شفاط (تغطية بخشب)', u, 'hc', { rebuild: true }) : null, ...extraF.splice(0)];
    acts = [['نسخ', copyUnit], ['ريسيت', resetDefault], ['حذف', deleteSel]];
  } else if (s.t === 'loft') {
    const L = s.obj;
    if (L.ry == null) L.ry = 0;
    title = `الطبقة التانية ${s.n + 1}`;
    fields = [fChk('ارتفاع كامل', L, 'toCeiling', { rebuild: true }), loftH('الارتفاع', L, k.wall[s.n]), fNum('العمق', L, 'd', { min: 150, max: 600 }), fT('دوران', L, 'ry', '°'), loftLink(L, k.wall[s.n])];
    acts = [['نسخ', () => copyUnitAt('wall', s.n)], ['ريسيت', resetDefault], ['حذف', deleteSel]];
  } else if (s.t === 'obj') {
    const ob = s.obj;
    title = objName(ob);
    const cu = ob.lib === 'custom';
    fields = cu ? [fNum('الارتفاع', ob, 'h', { min: 100, max: 3500 }), fNum('من الأرض', ob, 'y', { min: 0, max: 3500 }), fT('دوران', ob, 'ry', '°')]
      : [fNum('العرض', ob, 'w', { min: 20, max: 8000 }), fNum('العمق', ob, 'd', { min: 20, max: 8000 }), fNum('الارتفاع', ob, 'h', { min: 5, max: 3500 }),
        fNum('من الأرض', ob, 'y', { min: 0, max: 3500 }), fT('دوران', ob, 'ry', '°')];
    acts = [['نسخ', () => { const c = structuredClone(ob); c.id = P.nobj++; c.x += 300; P.objects.push(c); update(); setSel(`obj:${c.id}`); }], cu ? ['تعديل الرسم', () => drawCustom(ob)] : ['ريسيت', resetDefault], ['حذف', deleteSel]];
  } else if (s.t === 'dress') {
    const d = P.dressing;
    if (d.ry == null) d.ry = 0;
    title = 'الدولاب كله';
    fields = [fNum('العرض', d, 'W', { min: 600, max: 8000 }), fNum('الارتفاع', d, 'H', { min: 1000, max: 3000 }), fNum('العمق', d, 'D', { min: 300, max: 900 }),
      fNum('السوكل', d, 'plinth', { min: 0, max: 200 }), fT('دوران', d, 'ry', '°')];
    acts = [['ريسيت ترانسفورم', resetTransform]];
  } else if (s.t === 'sec') {
    const sc = s.obj;
    title = `قسم ${s.n + 1}`;
    fields = [fSel('النوع', sc, 'type', Object.entries(SECTION_TYPES), { rebuild: true, full: true }),
      sc.type === 'shelves' ? fNum('عدد الرفوف', sc, 'shelves', { min: 0, max: 12 }) : null, fNum('أدراج', sc, 'drawers', { min: 0, max: 12 })];
  } else { pop.hidden = true; return; }
  const close = h('button', { class: 'mini', title: 'إغلاق', 'aria-label': 'إغلاق', html: '<span class="ic" data-i="x"></span>', onclick: () => { popOff = sel; pop.hidden = true; } });
  const head = h('div', { class: 'dph' }, h('b', {}, title), close);
  pop.innerHTML = '';
  pop.append(head);
  if (fields.length) pop.append(h('div', { class: 'fl' }, ...fields.filter(Boolean)));
  if (acts.length) pop.append(h('div', { class: 'dpa' }, ...acts.map(([t, fn]) => h('button', { class: 'btn sm', onclick: fn }, t))));
  hydrateIcons(pop);
  if (popPos) { pop.style.left = popPos.x + 'px'; pop.style.top = popPos.y + 'px'; }
  pop.hidden = false;
  head.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    const r = pop.getBoundingClientRect(), pr = pop.offsetParent.getBoundingClientRect();
    const ox = e.clientX - r.left, oy = e.clientY - r.top;
    head.setPointerCapture(e.pointerId);
    const mv = (ev) => { popPos = { x: Math.max(0, Math.min(pr.width - 60, ev.clientX - pr.left - ox)), y: Math.max(0, Math.min(pr.height - 40, ev.clientY - pr.top - oy)) }; pop.style.left = popPos.x + 'px'; pop.style.top = popPos.y + 'px'; };
    const up = () => { head.removeEventListener('pointermove', mv); head.removeEventListener('pointerup', up); };
    head.addEventListener('pointermove', mv); head.addEventListener('pointerup', up);
  });
}

function buildPanel() {
  const body = $('#panelBody');
  const sc = body.scrollTop;
  body.innerHTML = '';
  const list = P.type === 'kitchen' ? (tab === 'wood' ? kitchenWood() : kitchenAlu()) : (tab === 'wood' ? dressingWood() : dressingAlu());
  const card = selectionGroup();
  if (card) body.append(card);
  if (tab === 'wood') { body.append(placeGroup()); body.append(libraryGroup()); }
  body.append(...list);
  makeCollapsible(body);
  hydrateIcons(body);
  buildPop();
  body.scrollTop = sc;
  $('#tabWood').classList.toggle('on', tab === 'wood');
  $('#tabAlu').classList.toggle('on', tab === 'alu');
  document.querySelectorAll('#typeSeg button').forEach((b) => b.classList.toggle('on', b.dataset.t === P.type));
  // مقاس اللوح: مزامنة العرض
  const selSheet = [...body.querySelectorAll('select')].find((s) => [...s.options].some((o) => o.value === '2800'));
  if (selSheet) selSheet.addEventListener('change', () => { _fSelSheet(); update(); });
}

/* ---------- مكتبة القطاعات والخامات ---------- */
function openCatalog(startTab = 'alu') {
  const cat = getCatalog();
  let tabC = startTab;
  const bg = h('div', { class: 'modal-bg' });
  const box = h('div', { class: 'modal', style: 'width:880px' });
  bg.append(box);
  const close = () => { bg.remove(); update(); if (view === 'price') renderPrice(); };
  bg.addEventListener('pointerdown', (e) => { if (e.target === bg) close(); });
  const priceInp = (key, val, step = 5) => {
    const i = h('input', { type: 'number', min: 0, step, value: val, style: 'width:90px' });
    i.onchange = () => { cat.prices[key] = Math.max(0, Number(i.value) || 0); saveCatalog(); };
    return i;
  };
  const draw = () => {
    box.innerHTML = '';
    const tabs = h('div', { class: 'seg', style: 'margin-bottom:10px' },
      ...[['alu', 'قطاعات الألوميتال'], ['hw', 'الاكسسوارات'], ['boards', 'الألواح والزجاج']].map(([k, t]) => h('button', { class: k === tabC ? 'on' : '', onclick: () => { tabC = k; draw(); } }, t)));
    box.append(h('h3', {}, 'مكتبة الخامات والقطاعات'),
      h('p', { class: 'muted' }, 'الأسعار والأوزان افتراضية تقريبية ومش من كتالوج مورّد معين. عدّلها بأسعار مورّدك، وهتتطبق على أي مشروع جديد في التسعير.'), tabs);
    if (tabC === 'alu') {
      const fams = { handle: 'الهاند المستخدم', led: 'قطاع الإضاءة', carcass: 'قطاع هيكل المطبخ الألوميتال', rod: 'سيخ الشماعة' };
      const list = allProfiles();
      const selRow = h('div', { class: 'fl', style: 'margin-bottom:10px' }, ...Object.entries(fams).map(([f, label]) => {
        const opts = list.filter((p) => p.fam === f);
        const s = h('select', {}, opts.map((p) => h('option', { value: p.id }, p.name)));
        s.value = cat.sel[f] || (f === 'handle' ? 'handleG' : f === 'led' ? 'led17' : f === 'carcass' ? 'carcass25' : 'rod3015');
        s.onchange = () => { cat.sel[f] = s.value; saveCatalog(); };
        return h('label', { class: 'f' }, h('span', {}, label), s);
      }));
      const famName = { frame: 'إطار ضلفة', carcass: 'هيكل', handle: 'هاند', plinth: 'سوكل', track: 'مجرى سحاب', rod: 'سيخ', led: 'إضاءة', extra: 'إضافي' };
      const rows = list.map((p) => h('tr', {}, h('td', {}, p.name), h('td', {}, famName[p.fam] || p.fam), h('td', {}, p.size + ' مم'), h('td', {}, String(p.kgm)),
        h('td', {}, priceInp('prof:' + p.id, profilePM(p))), h('td', { class: 'muted' }, p.use || ''),
        h('td', {}, p.custom ? h('button', { class: 'btn sm', onclick: () => { cat.custom.splice(p.idx, 1); saveCatalog(); draw(); } }, 'حذف') : '')));
      const nm = h('input', { type: 'text', placeholder: 'اسم القطاع', style: 'width:170px' }), sz = h('input', { type: 'text', placeholder: 'المقاس 30×20', style: 'width:100px' });
      const kg = h('input', { type: 'number', placeholder: 'كجم/م', step: 0.01, style: 'width:80px' }), pm = h('input', { type: 'number', placeholder: 'سعر/م', style: 'width:90px' });
      const fm = h('select', {}, Object.entries(famName).map(([k, t]) => h('option', { value: k }, t)));
      box.append(selRow,
        h('table', { class: 'tb' }, h('tr', {}, h('th', {}, 'القطاع'), h('th', {}, 'النوع'), h('th', {}, 'المقطع'), h('th', {}, 'كجم/م'), h('th', {}, 'سعر المتر ج.م'), h('th', {}, 'الاستخدام'), h('th', {}, '')), rows),
        h('div', { class: 'fl', style: 'margin-top:10px;grid-template-columns:repeat(6,auto);align-items:end' }, nm, fm, sz, kg, pm,
          h('button', { class: 'btn sm', onclick: () => { if (!nm.value.trim()) return; cat.custom.push({ name: nm.value.trim(), fam: fm.value, size: sz.value || '-', kgm: Number(kg.value) || 0, pm: Number(pm.value) || 0, use: 'قطاع مضاف' }); saveCatalog(); draw(); } }, '+ إضافة قطاع')));
    } else {
      const items = tabC === 'hw' ? allAccessories() : BOARDS;
      const dflt = (it) => (cat.prices[it.key] != null ? cat.prices[it.key] : it.price);
      const rows2 = [];
      let lastG = null;
      items.forEach((it) => {
        const g = it.grp || (tabC === 'hw' ? 'أساسي (بيتحسب تلقائي من التصميم)' : null);
        if (g && g !== lastG) { rows2.push(h('tr', {}, h('td', { colspan: 4, style: 'font-weight:700;background:var(--surface2)' }, g))); lastG = g; }
        rows2.push(h('tr', {}, h('td', {}, it.name), h('td', {}, it.unit), h('td', {}, priceInp(it.key, dflt(it), 10)),
          h('td', {}, it.custom ? h('button', { class: 'btn sm', onclick: () => { cat.customHw.splice(it.idx, 1); saveCatalog(); draw(); } }, 'حذف') : '')));
      });
      box.append(h('table', { class: 'tb' }, h('tr', {}, h('th', {}, 'البند'), h('th', {}, 'الوحدة'), h('th', {}, 'السعر ج.م'), h('th', {}, '')), rows2));
      if (tabC === 'hw') {
        const nm = h('input', { type: 'text', placeholder: 'اسم البند', style: 'width:200px' }), un = h('input', { type: 'text', placeholder: 'الوحدة (قطعة)', style: 'width:100px' }), pr = h('input', { type: 'number', placeholder: 'السعر', style: 'width:90px' });
        box.append(h('p', { class: 'muted', style: 'margin-top:8px' }, 'البنود دي بتتضاف لأي مشروع من تبويب التسعير ("ملحقات إضافية") بكمية تختارها، وبتظهر في أمر التشغيل.'),
          h('div', { class: 'fl', style: 'margin-top:6px;grid-template-columns:repeat(4,auto);align-items:end;justify-content:start' }, nm, un, pr,
            h('button', { class: 'btn sm', onclick: () => { if (!nm.value.trim()) return; cat.customHw.push({ name: nm.value.trim(), unit: un.value.trim() || 'قطعة', price: Number(pr.value) || 0 }); saveCatalog(); draw(); } }, '+ إضافة بند')));
      }
    }
    const imp = h('input', { type: 'file', accept: '.json', hidden: true });
    imp.onchange = () => { const f = imp.files[0]; if (!f) return; f.text().then((t) => { try { importCatalog(JSON.parse(t)); draw(); } catch (e) { alert('الملف مش مكتبة صحيحة.'); } }); };
    box.append(h('div', { class: 'fl', style: 'margin-top:14px;grid-template-columns:repeat(4,auto);justify-content:start' },
      h('button', { class: 'btn sm', onclick: () => { const b = new Blob([JSON.stringify(cat, null, 1)], { type: 'application/json' }); const a2 = document.createElement('a'); a2.href = URL.createObjectURL(b); a2.download = 'dk-catalog.json'; a2.click(); } }, 'تصدير المكتبة'),
      h('button', { class: 'btn sm', onclick: () => imp.click() }, 'استيراد مكتبة'), imp,
      h('button', { class: 'btn sm', onclick: () => { if (confirm('الرجوع للأسعار الافتراضية؟')) { importCatalog({}); draw(); } } }, 'رجوع للافتراضي'),
      h('button', { class: 'btn sm', onclick: close }, 'إغلاق')));
  };
  draw();
  document.body.append(bg);
}
$('#btnCat').onclick = () => openCatalog();

/* ---------- استيراد DXF ---------- */
function openDxfImport(text, fname) {
  let res;
  try { res = parseDXF(text); } catch (e) {
    alert(e.message === 'dwg' ? 'ده ملف DWG. احفظه من الأوتوكاد كـ DXF (Save As ثم DXF) وجرب تاني.' : e.message === 'binary' ? 'الملف DXF ثنائي. احفظه كـ DXF نصي (ASCII) من الكاد.' : 'الملف مش مقروء.');
    return;
  }
  if (!res.segs.length) { alert('مفيش خطوط في الملف. جرب تحفظه بنسخة تانية من الكاد (R12 أو 2000 ASCII).'); return; }
  const bg = h('div', { class: 'modal-bg' }), box = h('div', { class: 'modal', style: 'width:760px' });
  bg.append(box);
  const names = Object.keys(res.layers).sort((x, y) => res.layers[y] - res.layers[x]);
  const wallish = names.filter((n) => /wall|حائط|حيط|جدار|A-WALL|mur|walls/i.test(n));
  const on = new Set(wallish.length ? wallish : names.slice(0, 1));
  let mult = unitScale(res.units, res.bbox), thick = 20, minLen = 150;
  const glazNames = names.filter((n) => /glaz|window|win\b|شباك|glass/i.test(n));
  const crop = { x0: res.bbox[0], x1: res.bbox[2], y0: res.bbox[1], y1: res.bbox[3] };
  let makeWin = glazNames.length > 0;
  const inCrop = (s) => [s.a, s.b].every((p) => p[0] >= crop.x0 - 0.01 && p[0] <= crop.x1 + 0.01 && p[1] >= crop.y0 - 0.01 && p[1] <= crop.y1 + 0.01);
  const cv = h('canvas', { width: 480, height: 340, style: 'width:480px;height:340px;border:1px solid var(--border2);border-radius:8px;background:var(--bg)' });
  const info = h('div', { class: 'muted', style: 'font-size:12px;margin-top:6px' });
  const picked = () => res.segs.filter((s) => on.has(s.layer) && inCrop(s) && Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]) * mult >= minLen);
  const draw = () => {
    const g = cv.getContext('2d'); g.clearRect(0, 0, 480, 340);
    const [x0, y0, x1, y1] = res.bbox, sc = Math.min(460 / (x1 - x0 || 1), 320 / (y1 - y0 || 1));
    const P2 = (p) => [10 + (p[0] - x0) * sc, 330 - (p[1] - y0) * sc];
    g.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--text').trim() || '#888'; g.lineWidth = 1;
    const sel2 = picked();
    g.beginPath(); sel2.forEach((s) => { const a2 = P2(s.a), b2 = P2(s.b); g.moveTo(a2[0], a2[1]); g.lineTo(b2[0], b2[1]); }); g.stroke();
    if (makeWin) { g.strokeStyle = '#2f7de1'; g.beginPath(); res.segs.filter((s) => glazNames.includes(s.layer) && inCrop(s)).forEach((s) => { const a2 = P2(s.a), b2 = P2(s.b); g.moveTo(a2[0], a2[1]); g.lineTo(b2[0], b2[1]); }); g.stroke(); }
    const c1 = P2([crop.x0, crop.y1]), c2 = P2([crop.x1, crop.y0]);
    g.setLineDash([5, 4]); g.strokeStyle = '#e07b1a'; g.lineWidth = 1.5; g.strokeRect(c1[0], c1[1], c2[0] - c1[0], c2[1] - c1[1]); g.setLineDash([]);
    const w = (x1 - x0) * mult, hh = (y1 - y0) * mult;
    info.textContent = `${sel2.length} خط · أبعاد الرسمة ${Math.round(w / 10) / 100} × ${Math.round(hh / 10) / 100} متر (راجع الوحدة لو الرقم مش منطقي)`;
  };
  const toDraw = (e) => { const r = cv.getBoundingClientRect(), [x0, y0, x1, y1] = res.bbox, sc = Math.min(460 / (x1 - x0 || 1), 320 / (y1 - y0 || 1)); const px = (e.clientX - r.left) * (480 / r.width), py = (e.clientY - r.top) * (340 / r.height); return [x0 + (px - 10) / sc, y0 + (330 - py) / sc]; };
  let dragA = null;
  const cropInputs = {};
  const syncCrop = () => Object.entries(cropInputs).forEach(([k, i]) => { i.value = Math.round(crop[k] * 10) / 10; });
  cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); dragA = toDraw(e); });
  cv.addEventListener('pointermove', (e) => { if (!dragA) return; const p = toDraw(e); crop.x0 = Math.min(dragA[0], p[0]); crop.x1 = Math.max(dragA[0], p[0]); crop.y0 = Math.min(dragA[1], p[1]); crop.y1 = Math.max(dragA[1], p[1]); syncCrop(); draw(); });
  cv.addEventListener('pointerup', () => { dragA = null; });
  const layerBoxes = names.map((n) => {
    const cb = h('input', { type: 'checkbox' }); cb.checked = on.has(n);
    cb.onchange = () => { if (cb.checked) on.add(n); else on.delete(n); draw(); };
    return h('label', { class: 'chk', style: 'display:flex;gap:6px;font-size:12px' }, cb, `${n} (${res.layers[n]})`);
  });
  const us = h('select', {}, [['1', 'ملّي (مم)'], ['10', 'سنتي (سم)'], ['1000', 'متر'], ['25.4', 'بوصة'], ['304.8', 'قدم']].map(([v, t]) => h('option', { value: v }, t)));
  us.value = String(mult); us.onchange = () => { mult = Number(us.value); draw(); };
  const th = h('input', { type: 'number', value: thick, style: 'width:80px' }); th.onchange = () => { thick = Math.max(5, Number(th.value) || 20); };
  const ml = h('input', { type: 'number', value: minLen, style: 'width:80px' }); ml.onchange = () => { minLen = Math.max(0, Number(ml.value) || 0); draw(); };
  const close = () => bg.remove();
  box.append(h('h3', {}, `استيراد من الكاد: ${fname}`),
    h('p', { class: 'muted' }, 'اختار الطبقات (Layers) اللي فيها الحوائط بس، وراجع الوحدة. الأبواب والشبابيك مش بتتستورد، ضيفها في المحرر بعد كده. السمك هو سمك كل خط (لو الرسم خطين للحيطة يبقى 20 مم تقريبًا، ولو خط واحد في المنتصف خليه 120).'),
    h('div', { style: 'display:flex;gap:14px;align-items:flex-start' },
      h('div', {}, cv, info),
      h('div', { style: 'flex:1;max-height:340px;overflow:auto' }, h('b', { style: 'font-size:12px' }, 'الطبقات'), layerBoxes)),
    h('p', { class: 'muted', style: 'margin:8px 0 4px' }, 'اسحب مربع على المعاينة عشان تستورد المطبخ بس (أو اكتب الحدود). اللي برة المربع مش هيتستورد.'),
    h('div', { class: 'fl', style: 'grid-template-columns:repeat(4,auto);justify-content:start' }, ...[['x0', 'من X'], ['x1', 'إلى X'], ['y0', 'من Y'], ['y1', 'إلى Y']].map(([k, t]) => {
      const i = h('input', { type: 'number', value: Math.round(crop[k] * 10) / 10, style: 'width:90px' }); i.onchange = () => { crop[k] = Number(i.value); draw(); }; cropInputs[k] = i;
      return h('label', { class: 'f' }, h('span', {}, t), i);
    })),
    ...(glazNames.length ? [h('label', { class: 'chk', style: 'display:flex;gap:6px;margin-top:8px' }, (() => { const c = h('input', { type: 'checkbox' }); c.checked = makeWin; c.onchange = () => { makeWin = c.checked; draw(); }; return c; })(), `حوّل خطوط الزجاج (${glazNames.join(', ')}) لشبابيك بنفس مقاسها في الكاد`) ] : []),
    h('div', { class: 'fl', style: 'margin-top:10px;grid-template-columns:repeat(3,auto);justify-content:start;align-items:end' },
      h('label', { class: 'f' }, h('span', {}, 'الوحدة'), us), h('label', { class: 'f' }, h('span', {}, 'سمك الخط مم'), th), h('label', { class: 'f' }, h('span', {}, 'تجاهل خطوط أقصر من مم'), ml)),
    h('div', { class: 'fl', style: 'margin-top:12px;grid-template-columns:auto auto;justify-content:start' },
      h('button', { class: 'btn sm', onclick: () => {
        const segs = picked();
        if (!segs.length) { alert('اختار طبقة فيها خطوط.'); return; }
        if (segs.length > 4000) { alert(`${segs.length} خط كتير. اختار طبقة الحوائط بس أو زوّد "تجاهل الخطوط الأقصر".`); return; }
        if (P.plan.walls.length && !confirm('هيتم استبدال حوائط المساحة الحالية. متأكد؟')) return;
        const [x0, , , y1] = res.bbox;
        const pl = P.plan; pl.walls = []; pl.ops = []; pl.built = false;
        const toPlan = (p) => [Math.round((p[0] - x0) * mult), Math.round((y1 - p[1]) * mult)];
        segs.forEach((s) => { pl.walls.push({ id: pl.nid++, a: toPlan(s.a), b: toPlan(s.b), t: thick }); });
        if (makeWin) {
          const gl = res.segs.filter((s) => glazNames.includes(s.layer) && inCrop(s)), tol = 6;
          const par = gl.map((_, i) => i), find = (i) => (par[i] === i ? i : (par[i] = find(par[i])));
          const bb = gl.map((s) => ({ x0: Math.min(s.a[0], s.b[0]) - tol, x1: Math.max(s.a[0], s.b[0]) + tol, y0: Math.min(s.a[1], s.b[1]) - tol, y1: Math.max(s.a[1], s.b[1]) + tol }));
          for (let i = 0; i < gl.length; i++) for (let j = i + 1; j < gl.length; j++) if (bb[i].x0 <= bb[j].x1 && bb[j].x0 <= bb[i].x1 && bb[i].y0 <= bb[j].y1 && bb[j].y0 <= bb[i].y1) par[find(i)] = find(j);
          const groups = {};
          gl.forEach((s, i) => { (groups[find(i)] = groups[find(i)] || []).push(s); });
          const sched = {};
          res.texts.forEach((t) => { const m = /^(\w+)\s+.*?(\d+(?:\.\d+)?)\s*x\s*(\d+(?:\.\d+)?)\s*\(sill\s*(\d+(?:\.\d+)?)\)/i.exec(t.s); if (m) sched[m[1].toUpperCase()] = { w: +m[2], h: +m[3], sill: +m[4] }; });
          Object.values(groups).forEach((g) => {
            let ax0 = 1e18, ax1 = -1e18, ay0 = 1e18, ay1 = -1e18;
            g.forEach((s) => [s.a, s.b].forEach((p) => { ax0 = Math.min(ax0, p[0]); ax1 = Math.max(ax1, p[0]); ay0 = Math.min(ay0, p[1]); ay1 = Math.max(ay1, p[1]); }));
            const horiz = ax1 - ax0 >= ay1 - ay0, len = (horiz ? ax1 - ax0 : ay1 - ay0) * mult, tk = Math.max(100, Math.min(300, (horiz ? ay1 - ay0 : ax1 - ax0) * mult));
            if (len < 300) return;
            const cx = (ax0 + ax1) / 2, cy = (ay0 + ay1) / 2;
            const a1 = horiz ? [ax0, cy] : [cx, ay0], b1 = horiz ? [ax1, cy] : [cx, ay1];
            const w = { id: pl.nid++, a: toPlan(a1), b: toPlan(b1), t: Math.round(tk) };
            pl.walls.push(w);
            let best = null, bd = 1e18;
            res.texts.forEach((t) => { if (!sched[t.s.toUpperCase()]) return; const dd = Math.hypot(t.x - cx, t.y - cy); if (dd < bd && dd < 200) { bd = dd; best = sched[t.s.toUpperCase()]; } });
            pl.ops.push({ id: pl.nid++, wall: w.id, off: 0, w: Math.round(len), h: best ? Math.round(best.h * mult) : 1200, sill: best ? Math.round(best.sill * mult) : 900, kind: 'window' });
          });
        }
        close(); update(true);
        $('#sDraw').click();
      } }, 'استيراد كحوائط'),
      h('button', { class: 'btn sm', onclick: close }, 'إلغاء')));
  document.body.append(bg);
  draw();
}
$('#sDxf').onclick = () => $('#dxfFile').click();
$('#dxfFile').onchange = (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) f.text().then((t) => openDxfImport(t, f.name)); };

/* ---------- عرض للعميل: صورة عالية الجودة وفيديو 360 ---------- */
function openClientModal() {
  const bg = h('div', { class: 'modal-bg' }), box = h('div', { class: 'modal', style: 'width:440px' });
  bg.append(box);
  const size = h('select', {}, [['1920x1080', 'HD 1920×1080'], ['3840x2160', '4K 3840×2160'], ['1080x1080', 'مربع 1080 (إنستجرام)']].map(([v, t]) => h('option', { value: v }, t)));
  const bgc = h('select', {}, [['#efede8', 'فاتح دافي'], ['#ffffff', 'أبيض'], ['#2a2a2e', 'داكن']].map(([v, t]) => h('option', { value: v }, t)));
  const style = h('select', {}, [['cat', 'كتالوج (سريع ونظيف)'], ['real', 'واقعي (ظلال أنعم وحواف أنضف · أبطأ)']].map(([v, t]) => h('option', { value: v }, t)));
  const R = P.render = Object.assign({ ev: 0, it: 100, k: 6500 }, P.render || {});
  const slider = (label, key, min, max, step, fmt) => { const o = h('output', {}, fmt(R[key])); const i = h('input', { type: 'range', min, max, step, value: R[key] }); i.oninput = () => { R[key] = Number(i.value); o.textContent = fmt(R[key]); save(); }; return { i, row: h('div', { class: 'f', style: 'display:grid;grid-template-columns:96px 1fr 64px;align-items:center;gap:8px;margin-top:6px' }, h('span', { class: 'muted' }, label), i, o) }; };
  const sEv = slider('إكسبوجر', 'ev', -2, 2, 0.1, (v) => (v > 0 ? '+' : '') + Number(v).toFixed(1) + ' EV'), sIt = slider('شدة الإضاءة', 'it', 0, 200, 5, (v) => Math.round(v) + '%'), sK = slider('حرارة اللون', 'k', 3000, 9000, 100, (v) => Math.round(v) + ' K');
  const hdriBox = h('div', { style: 'margin-top:10px' }, h('b', { style: 'font-size:13px' }, 'إضاءة HDRI (للواقعي فقط)'), sEv.row, sIt.row, sK.row,
    h('button', { class: 'btn sm', style: 'margin-top:8px', onclick: () => { R.ev = 0; R.it = 100; R.k = 6500; sEv.i.value = 0; sIt.i.value = 100; sK.i.value = 6500; [sEv, sIt, sK].forEach((s) => s.i.dispatchEvent(new Event('input'))); } }, 'رجّع الافتراضي'));
  const syncHdri = () => { hdriBox.style.opacity = style.value === 'real' ? 1 : 0.4; hdriBox.style.pointerEvents = style.value === 'real' ? '' : 'none'; };
  style.addEventListener('change', syncHdri); syncHdri();
  const hasDrawnRoom = !!(P.plan && P.plan.built && P.plan.walls.length);
  const roomChk = h('input', { type: 'checkbox' }); roomChk.checked = !hasDrawnRoom; roomChk.disabled = hasDrawnRoom;
  const cap = h('input', { type: 'text', value: P.name || '', placeholder: 'عنوان على الصورة', style: 'width:100%' });
  const status = h('div', { class: 'muted', style: 'font-size:12px;min-height:18px;margin-top:8px' });
  const wh = () => size.value.split('x').map(Number);
  const dl = (blob, name) => { const a2 = document.createElement('a'); a2.href = URL.createObjectURL(blob); a2.download = name; document.body.append(a2); a2.click(); setTimeout(() => { a2.remove(); URL.revokeObjectURL(a2.href); }, 2000); };
  const safe = () => (P.name || 'dk-design').replace(/[\/:*?"<>|]/g, '_');
  const busy = (b) => box.querySelectorAll('button').forEach((x) => { x.disabled = b; });
  const shot = async () => {
    busy(true); status.textContent = 'بيتم تجهيز الصورة…';
    try {
      const [w, hh] = wh();
      const blob = await v3.captureImage(w, hh, bgc.value, style.value === 'real', roomChk.checked && !hasDrawnRoom, { ev: R.ev, it: R.it / 100, k: R.k });
      let out = blob;
      if (cap.value.trim()) {
        const img = await createImageBitmap(blob), cv = document.createElement('canvas');
        cv.width = w; cv.height = hh;
        const g = cv.getContext('2d'); g.drawImage(img, 0, 0);
        const fs = Math.round(hh / 30), dark = bgc.value === '#2a2a2e';
        g.fillStyle = dark ? 'rgba(255,255,255,.85)' : 'rgba(40,36,30,.85)'; g.font = `500 ${fs}px sans-serif`; g.textAlign = 'right'; g.direction = 'rtl';
        g.fillText(cap.value.trim(), w - fs, hh - fs * 0.9);
        g.textAlign = 'left'; g.direction = 'ltr'; g.font = `500 ${Math.round(fs * 0.7)}px sans-serif`; g.globalAlpha = 0.6; g.fillText('Kitchu', fs, hh - fs * 0.9);
        out = await new Promise((r) => cv.toBlob(r, 'image/png'));
      }
      dl(out, safe() + '.png'); status.textContent = 'اتحفظت الصورة في مجلد التنزيلات.';
    } catch (e) { status.textContent = 'حصل خطأ في التصدير.'; }
    busy(false);
  };
  const vid = async () => {
    busy(true);
    try {
      const [w, hh] = wh();
      const blob = await v3.recordTurntable(8, Math.min(w, 1920), Math.min(hh, 1080), bgc.value, (f) => { status.textContent = `بيتسجل الفيديو… ${Math.round(f * 100)}٪`; });
      dl(blob, safe() + '.webm'); status.textContent = 'اتحفظ الفيديو (WebM) في مجلد التنزيلات.';
    } catch (e) { status.textContent = 'التسجيل مش مدعوم هنا.'; }
    busy(false);
  };
  box.append(h('h3', {}, 'عرض للعميل'),
    h('p', { class: 'muted' }, 'بيصوّر الزاوية الحالية بإضاءة استوديو وخلفية نظيفة. لف المشهد للزاوية اللي عايزها قبل ما تحفظ.'),
    h('div', { class: 'fl' }, h('label', { class: 'f' }, h('span', {}, 'الحجم'), size), h('label', { class: 'f' }, h('span', {}, 'الخلفية'), bgc)),
    h('label', { class: 'f', style: 'margin-top:8px' }, h('span', {}, 'نوع الريندر'), style),
    hdriBox,
    h('label', { class: 'chk', style: 'margin-top:8px' }, roomChk, (hasDrawnRoom ? ' الغرفة اللي رسمتها بتظهر، فمفيش غرفة تلقائية' : ' ضيف غرفة حوالين المطبخ (أرضية وحائط وباكسبلاش وشباك)')),
    h('label', { class: 'f', style: 'margin-top:8px' }, h('span', {}, 'العنوان'), cap),
    h('div', { class: 'fl', style: 'margin-top:12px;grid-template-columns:auto auto auto;justify-content:start' },
      h('button', { class: 'btn sm', onclick: shot }, 'حفظ صورة'), h('button', { class: 'btn sm', onclick: vid }, 'فيديو 360° (8 ث)'), h('button', { class: 'btn sm', onclick: () => bg.remove() }, 'إغلاق')),
    status);
  document.body.append(bg);
}
$('#btnClient').onclick = openClientModal;

/* ---------- المراحل والعروض ---------- */
function renderSteps() {
  const names = P.type === 'kitchen'
    ? ['المقاس', 'الوحدات', 'الضلف', 'الخامات', 'التقطيع', 'التسعير']
    : ['المقاس', 'الأقسام', 'الضلف', 'الخامات', 'التقطيع', 'التسعير'];
  const nav = $('#steps');
  nav.innerHTML = '';
  names.forEach((nm, i) => {
    const b = h('button', { class: 'step' + (step === i + 1 ? ' on' : ''), onclick: () => setStep(i + 1) }, h('span', { class: 'n' }, i + 1), nm);
    nav.append(b);
  });
}
function showView() {
  $('#vDesign').classList.toggle('hidden', view !== 'design');
  $('#vCut').classList.toggle('hidden', view !== 'cut');
  $('#vPrice').classList.toggle('hidden', view !== 'price');
  if (view === 'design') v3.resize();
  if (view === 'cut') renderCut();
  if (view === 'price') renderPrice();
}
function setStep(i) {
  step = i;
  if (i === 5) view = 'cut';
  else if (i === 6) view = 'price';
  else {
    view = 'design';
    const want = i === 3 && (P.type === 'kitchen' ? P.kitchen.system === 'alu' : P.dressing.doors.kind === 'sliding') ? 'alu' : i === 4 && tab === 'alu' ? 'alu' : 'wood';
    if (want !== tab) { tab = want; buildPanel(); render3D(false); }
  }
  renderSteps();
  showView();
  if (i <= 4) {
    const g = document.querySelector(`#panelBody [data-step="${i}"]`);
    if (g) g.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
}
function renderCut() {
  const title = tab === 'wood' ? 'قائمة تقطيع الخشب' : 'قائمة تقطيع الألوميتال والزجاج';
  $('#cutBody').innerHTML = `<div class="doc"><h1>${title}</h1><p class="muted">اختار تبويب خشب أو ألوميتال من اللوحة الجانبية للتبديل.</p>${tab === 'wood' ? woodHTML(P, A) : aluHTML(P, A)}</div>`;
}
function renderPrice() {
  const el = $('#priceBody');
  const sc = el.scrollTop;
  el.innerHTML = priceHTML(P, A, gen.hw);
  el.querySelectorAll('.pin').forEach((i) => i.addEventListener('change', () => {
    const v = Number(i.value);
    if (Number.isFinite(v) && v >= 0) P.prices[i.dataset.k] = v;
    update();
  }));
  el.append(extrasBlock());
  el.scrollTop = sc;
}
// ملحقات إضافية على المشروع: بنود من مكتبة الاكسسوارات بكمية يحددها المستخدم
function extrasBlock() {
  P.extras = P.extras || [];
  const all = allAccessories();
  const sel2 = h('select', { style: 'max-width:260px' });
  let lastG = null, og = null;
  all.forEach((it) => {
    const g = it.grp || 'أساسي';
    if (g !== lastG) { og = h('optgroup', { label: g }); sel2.append(og); lastG = g; }
    og.append(h('option', { value: it.key }, `${it.name} (${it.unit})`));
  });
  const qty = h('input', { type: 'number', min: 1, value: 1, style: 'width:70px' });
  const rows = P.extras.map((e, i) => {
    const it = all.find((x) => x.key === e.key);
    const q = h('input', { type: 'number', min: 0, value: e.qty, style: 'width:70px' });
    q.onchange = () => { e.qty = Math.max(0, Number(q.value) || 0); update(); };
    return h('tr', {}, h('td', {}, it ? it.name : e.key), h('td', {}, q, ' ', it ? it.unit : ''), h('td', {}, h('button', { class: 'btn sm', onclick: () => { P.extras.splice(i, 1); update(); } }, 'حذف')));
  });
  return h('div', { class: 'doc' },
    h('h3', {}, 'ملحقات إضافية'),
    h('p', { class: 'muted' }, 'ضيف اكسسوارات من المكتبة (مقابض، سكك، تنظيم داخلي، أحواض...) بالعدد اللي محتاجه. بتتحسب في التسعير وبتظهر في أمر التشغيل.'),
    rows.length ? h('table', { class: 'tb' }, h('tr', {}, h('th', {}, 'البند'), h('th', {}, 'الكمية'), h('th', {}, '')), rows) : null,
    h('div', { class: 'fl', style: 'margin-top:8px;grid-template-columns:auto auto auto;justify-content:start;align-items:end' }, sel2, qty,
      h('button', { class: 'btn sm', onclick: () => {
        const ex = P.extras.find((e) => e.key === sel2.value), n = Math.max(1, Number(qty.value) || 1);
        if (ex) ex.qty += n; else P.extras.push({ key: sel2.value, qty: n });
        update();
      } }, '+ إضافة')));
}

/* ---------- الصورة المرجعية ---------- */
(function refImage() {
  const f = $('#reffile'), drop = $('#drop'), ov = $('#refov'), th = $('#refthumb'), ctl = $('#refctl'), err = $('#referr'), on = $('#refon'), op = $('#refop');
  const upd = () => { ov.style.opacity = on.checked ? op.value / 100 : 0; };
  function load(file) {
    err.hidden = true;
    if (!file || !file.type.startsWith('image/')) { err.hidden = false; return; }
    const r = new FileReader();
    r.onload = (e) => { ov.src = e.target.result; th.src = e.target.result; drop.hidden = true; ctl.hidden = false; upd(); };
    r.readAsDataURL(file);
  }
  drop.onclick = () => f.click();
  f.onchange = () => load(f.files[0]);
  drop.ondragover = (e) => { e.preventDefault(); drop.classList.add('over'); };
  drop.ondragleave = () => drop.classList.remove('over');
  drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove('over'); load(e.dataTransfer.files[0]); };
  on.onchange = upd; op.oninput = upd;
  $('#refrm').onclick = () => { ov.removeAttribute('src'); th.removeAttribute('src'); ctl.hidden = true; drop.hidden = false; f.value = ''; ov.style.opacity = 0; };
})();

/* ---------- My Space ---------- */
try {
  const raw = localStorage.getItem('dk_space_img');
  if (raw) { const o = JSON.parse(raw); if (o.rev === P.space.rev) { spaceImgs.set(o.rev, o.url); savedRev = o.rev; } }
} catch (e) { /* تجاهل */ }
const spaceInfo = () => { const sp = P.space; const url = sp.has ? spaceImgs.get(sp.rev) : null; return url ? { sp, url } : null; };
function syncSpace() {
  const si = spaceInfo();
  if (!si) { v3.setSpace(null); return; }
  const sp = si.sp;
  v3.setSpace({ url: si.url, key: sp.rev, w: sp.w * sp.mmPerPx, h: sp.h * sp.mmPerPx, x: sp.x, z: sp.z, ry: sp.ry, opacity: sp.opacity / 100, show: sp.show });
}
function updateSpaceUI() {
  const si = spaceInfo(), sp = P.space;
  $('#sdrop').hidden = !!si;
  $('#sctl').hidden = !si;
  if (!si) return;
  if ($('#sthumb').getAttribute('src') !== si.url) $('#sthumb').src = si.url;
  $('#son').checked = sp.show;
  $('#sop').value = sp.opacity;
  $('#sMove').classList.toggle('on', spaceEdit);
  $('#sLock').textContent = sp.lock ? 'فك القفل' : 'قفل';
  $('#sLock').classList.toggle('on', !!sp.lock);
  $('#sinfo').textContent = `${Math.round(sp.w * sp.mmPerPx)} × ${Math.round(sp.h * sp.mmPerPx)} مم`;
}
function setSpaceEdit(on) {
  spaceEdit = !!on && !!spaceInfo() && !P.space.lock;
  if (spaceEdit && sel) { sel = null; buildPanel(); }
  updateSpaceUI(); syncSel(); syncGizmo();
}
async function runTool(mode) {
  const si = spaceInfo();
  if (!si) return;
  const img = await loadImage(si.url);
  openTool({
    img, mode,
    onDone: (r) => {
      const sp = P.space;
      if (mode === 'calibrate') sp.mmPerPx = r.mmPerPx;
      else {
        const big = 2400;
        const outW = r.realW >= r.realH ? big : Math.max(200, Math.round(big * r.realW / r.realH));
        const outH = r.realW >= r.realH ? Math.max(200, Math.round(big * r.realH / r.realW)) : big;
        const res = warpPerspective(img, r.quad, outW, outH);
        const rev = Date.now();
        spaceImgs.set(rev, res.url);
        Object.assign(sp, { rev, w: res.w, h: res.h, mmPerPx: r.realW / res.w });
      }
      update(); updateSpaceUI();
    }
  });
}
async function loadSpaceFile(file) {
  const err = $('#serr');
  err.hidden = true;
  if (!file) return;
  try {
    const r = await fileToImage(file);
    const rev = Date.now();
    spaceImgs.set(rev, r.url);
    const sp = P.space;
    Object.assign(sp, { has: true, show: true, rev, w: r.w, h: r.h, mmPerPx: 6000 / r.w, ry: 0, lock: false });
    sp.x = gen ? Math.round(gen.bounds.w / 2) : 0;
    sp.z = Math.round((r.h * sp.mmPerPx) / 2);
    update(true); updateSpaceUI();
    runTool('calibrate');
  } catch (e) {
    err.textContent = e.message === 'unsupported' ? 'نوع الملف مش مدعوم. استخدم صورة أو PDF أو SVG.' : 'مقدرتش أقرا الملف.';
    err.hidden = false;
  }
}
$('#sdrop').onclick = () => $('#sfile').click();
$('#sfile').onchange = (e) => { loadSpaceFile(e.target.files[0]); e.target.value = ''; };
$('#sdrop').ondragover = (e) => { e.preventDefault(); $('#sdrop').classList.add('over'); };
$('#sdrop').ondragleave = () => $('#sdrop').classList.remove('over');
$('#sdrop').ondrop = (e) => { e.preventDefault(); $('#sdrop').classList.remove('over'); loadSpaceFile(e.dataTransfer.files[0]); };
$('#son').onchange = (e) => { P.space.show = e.target.checked; update(); };
$('#sop').oninput = (e) => { P.space.opacity = Number(e.target.value); syncSpace(); };
$('#sop').onchange = () => update();
$('#sCal').onclick = () => runTool('calibrate');
$('#sPersp').onclick = () => runTool('perspective');
$('#sMove').onclick = () => setSpaceEdit(!spaceEdit);
$('#sLock').onclick = () => { P.space.lock = !P.space.lock; if (P.space.lock) setSpaceEdit(false); update(); updateSpaceUI(); };
$('#sRot').onclick = () => { P.space.ry = normDeg(P.space.ry + 90); update(); };
$('#sRm').onclick = () => { P.space.has = false; spaceEdit = false; syncSel(); update(); updateSpaceUI(); };

/* ---------- أزرار ---------- */
function doorsLabel() {
  $('#btnDoors').innerHTML = `<span class="ic" data-i="${hideDoors ? 'eye' : 'eyeoff'}"></span>${hideDoors ? 'إظهار الضلف' : 'إخفاء الضلف'}`;
  hydrateIcons($('#btnDoors'));
}
$('#btnDoors').onclick = () => { hideDoors = !hideDoors; doorsLabel(); render3D(false); };
function openLabel() {
  $('#btnDoorOpen').textContent = openTo ? 'قفل الضلف' : 'فتح الضلف';
}
function animOpen() {
  const step2 = () => {
    const dlt = openTo - openDoors;
    if (Math.abs(dlt) < 0.04) { openDoors = openTo; render3D(false); return; }
    openDoors += dlt * 0.25; render3D(false); requestAnimationFrame(step2);
  };
  requestAnimationFrame(step2);
}
$('#btnDoorOpen').onclick = () => { openTo = openTo ? 0 : 1; openLabel(); animOpen(); };
openLabel();
$('#btnFit').onclick = () => v3.fit();
const WALL_MODES = ['all', 'ghost', 'auto', 'none'];
const WALL_LABEL = { all: 'الحوائط: ظاهرة', ghost: 'الحوائط: شفافة', auto: 'الحوائط: إخفاء القريب', none: 'الحوائط: مخفية' };
function syncWallBtn() {
  const b = $('#btnWalls');
  if (!b) return;
  b.hidden = !P.plan.built;
  b.textContent = WALL_LABEL[P.plan.mode] || WALL_LABEL.all;
}
function syncObjBtn() {
  const b = $('#btnObjs');
  if (!b) return;
  b.hidden = !(P.objects && P.objects.length);
  b.textContent = showObjs ? 'المكتبة: ظاهرة' : 'المكتبة: مخفية';
}
$('#btnObjs').onclick = () => { showObjs = !showObjs; syncObjBtn(); render3D(false); };
$('#btnWalls').onclick = () => { P.plan.mode = WALL_MODES[(WALL_MODES.indexOf(P.plan.mode) + 1) % WALL_MODES.length]; update(); };
$('#sDraw').onclick = () => {
  if (pe && pe.isOpen()) return;
  pe = openPlanEditor({
    get: () => P,
    commit: () => update(),
    imgUrl: () => { const si = spaceInfo(); return si ? si.url : null; },
    make: () => { if (!P.place.on && P.plan.walls.length) { const lw = [...P.plan.walls].sort((a, b) => Math.hypot(b.b[0] - b.a[0], b.b[1] - b.a[1]) - Math.hypot(a.b[0] - a.a[0], a.b[1] - a.a[1]))[0]; P.place = { on: true, wall: lw.id, off: 0, flip: false }; } P.plan.built = true; P.plan.mode = P.plan.mode === 'none' ? 'all' : P.plan.mode; P.kitchen.ceilingH = P.plan.h; update(true); buildPanel(); },
    onClose: () => { pe = null; buildPanel(); }
  });
};
$('#btnUndo').onclick = undo;
$('#btnRedo').onclick = redo;
let gScale = 1;
try { gScale = Number(localStorage.getItem('dk_gz')) || 1; } catch (e) { /* تجاهل */ }
const setGScale = (k) => { gScale = Math.max(0.4, Math.min(3, k)); v3.setGizmoScale(gScale); try { localStorage.setItem('dk_gz', String(gScale)); } catch (e) { /* تجاهل */ } };
setGScale(gScale);
$('#gzP').onclick = () => setGScale(gScale * 1.25);
$('#gzM').onclick = () => setGScale(gScale / 1.25);
window.addEventListener('keydown', (e) => {
  const t = e.target && e.target.tagName;
  if (t === 'INPUT' || t === 'SELECT' || t === 'TEXTAREA' || e.ctrlKey || e.metaKey || !sel) return;
  if (e.key === '+' || e.key === '=') setGScale(gScale * 1.25);
  else if (e.key === '-' || e.key === '_') setGScale(gScale / 1.25);
});
// أقسام اللوحة تتقفل وتتفتح، وصناديق الصورة المرجعية و My Space، وحدود اللوحة تتسحب
function collapsedLoad() { try { return new Set(JSON.parse(localStorage.getItem('dk_collapsed') || '[]')); } catch (e) { return new Set(); } }
const collapsed = collapsedLoad();
const collapsedSave = () => { try { localStorage.setItem('dk_collapsed', JSON.stringify([...collapsed])); } catch (e) { /* تجاهل */ } };
function makeCollapsible(root) {
  root.querySelectorAll(':scope > section.grp:not(.selcard)').forEach((sec) => {
    const h4 = sec.querySelector(':scope > h4');
    if (!h4) return;
    const id = h4.textContent.replace(/[0-9٠-٩]/g, '').trim();
    sec.classList.add('collapsible');
    sec.classList.toggle('collapsed', collapsed.has(id));
    const chev = document.createElement('span');
    chev.className = 'chev'; chev.textContent = '▾';
    h4.append(chev);
    h4.onclick = (e) => {
      if (e.target.closest('button')) return;
      const c = sec.classList.toggle('collapsed');
      if (c) collapsed.add(id); else collapsed.delete(id);
      collapsedSave();
    };
  });
}
document.querySelectorAll('.refbox').forEach((bx) => {
  const rt = bx.querySelector('.rt');
  if (!rt) return;
  const id = 'box:' + bx.id;
  rt.style.cursor = 'pointer';
  const chev = document.createElement('span'); chev.className = 'chev'; chev.textContent = '▾'; rt.append(chev);
  bx.classList.toggle('collapsed', collapsed.has(id));
  rt.onclick = () => { const c = bx.classList.toggle('collapsed'); if (c) collapsed.add(id); else collapsed.delete(id); collapsedSave(); };
});
(function splitter() {
  const sp = $('#splitter'), main = document.querySelector('.main'), panel = document.querySelector('.panel');
  try { const w = Number(localStorage.getItem('dk_pw')); if (w) main.style.setProperty('--pw', w + 'px'); } catch (e) { /* تجاهل */ }
  sp.addEventListener('pointerdown', (e) => {
    sp.setPointerCapture(e.pointerId); sp.classList.add('on');
    const mv = (ev) => {
      const r = panel.getBoundingClientRect();
      const rtl = getComputedStyle(document.documentElement).direction === 'rtl';
      const w = Math.max(260, Math.min(700, Math.round(rtl ? r.right - ev.clientX : ev.clientX - r.left)));
      main.style.setProperty('--pw', w + 'px');
      window.dispatchEvent(new Event('resize'));
    };
    const up = () => {
      sp.classList.remove('on'); sp.removeEventListener('pointermove', mv); sp.removeEventListener('pointerup', up);
      try { localStorage.setItem('dk_pw', String(parseInt(main.style.getPropertyValue('--pw')) || 350)); } catch (e) { /* تجاهل */ }
    };
    sp.addEventListener('pointermove', mv); sp.addEventListener('pointerup', up);
  });
})();
$('#btnRT').onclick = resetTransform;
$('#btnRD').onclick = resetDefault;
$('#btnDes').onclick = () => setSel(null);
$('#tabWood').onclick = () => { tab = 'wood'; buildPanel(); render3D(false); if (view !== 'design') showView(); };
$('#tabAlu').onclick = () => { tab = 'alu'; buildPanel(); render3D(false); if (view !== 'design') showView(); };
$('#btnLang').textContent = lang === 'en' ? 'ع' : 'EN'; $('#btnLang').onclick = () => setLang(lang === 'en' ? 'ar' : 'en');
$('#btnTheme').onclick = () => { theme = theme === 'dark' ? 'light' : 'dark'; applyTheme(); render3D(false); };
document.querySelectorAll('#typeSeg button').forEach((b) => {
  b.onclick = () => { if (P.type === b.dataset.t) return; P.type = b.dataset.t; sel = null; syncSel(); tab = 'wood'; step = 1; view = 'design'; buildPanel(); renderSteps(); showView(); update(true); };
});
$('#pname').value = P.name;
$('#pname').onchange = (e) => { P.name = e.target.value.trim() || 'مشروع جديد'; save(); };

$('#btnSave').onclick = () => {
  const out = { ...P };
  if (P.space.has && spaceImgs.get(P.space.rev)) out._spaceImg = spaceImgs.get(P.space.rev);
  const blob = new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${P.name.replace(/[\\/:*?"<>|]/g, '_')}.dkd.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};
$('#btnOpen').onclick = () => $('#fileOpen').click();
$('#fileOpen').onchange = (e) => {
  const f = e.target.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const raw = JSON.parse(r.result);
      const img = raw._spaceImg;
      delete raw._spaceImg;
      P = deepMerge(defaultProject(), raw);
      if (P.space.has && img) spaceImgs.set(P.space.rev, img); else P.space.has = false;
      spaceEdit = false;
      $('#pname').value = P.name;
      tab = 'wood'; step = 1; view = 'design';
      buildPanel(); renderSteps(); showView(); update(true); updateSpaceUI();
    } catch (err) { alert('الملف مش مشروع صالح.'); }
  };
  r.readAsText(f);
  e.target.value = '';
};
$('#btnNew').onclick = () => {
  if (!confirm('مشروع جديد؟ المشروع الحالي هيتمسح لو ما كنتش حفظته.')) return;
  P = freshProject();
  spaceEdit = false; sel = null; selSet = new Set();
  $('#pname').value = P.name;
  tab = 'wood'; step = 1; view = 'design';
  syncSel(); buildPanel(); renderSteps(); showView(); update(true); updateSpaceUI();
};
// تقارير وتصدير: بيانات العميل، المشتريات، ملصقات الباركود، CSV وDXF للـ CNC
function openOutputs() {
  P.client = P.client || { name: '', phone: '', address: '', date: '' };
  const bg = h('div', { class: 'modal-bg' }), box = h('div', { class: 'modal', style: 'width:560px' });
  bg.append(box);
  const close = () => bg.remove();
  const printDoc = (html) => { $('#printRoot').innerHTML = html; close(); window.print(); };
  const inp = (label, key, type = 'text') => {
    const i = h('input', { type, value: P.client[key] || '' });
    i.oninput = () => { P.client[key] = i.value; try { pushHist(); } catch (e) { /* تجاهل */ } };
    return h('label', { class: 'f' }, h('span', {}, label), i);
  };
  const btn = (t, fn, hint) => h('button', { class: 'btn', style: 'justify-content:flex-start;width:100%', onclick: fn, title: hint || '' }, t);
  box.append(
    h('h3', {}, 'تقارير وتصدير'),
    h('div', { class: 'note', style: 'margin-bottom:4px' }, 'بيانات العميل (بتظهر في أمر التشغيل وقائمة المشتريات)'),
    fl(inp('اسم العميل', 'name'), inp('التليفون', 'phone'), inp('العنوان', 'address'), inp('تاريخ التسليم', 'date', 'date')),
    h('div', { class: 'note', style: 'margin:12px 0 4px' }, 'طباعة / PDF (اختار "Save as PDF" من نافذة الطباعة)'),
    h('div', { style: 'display:grid;gap:6px' },
      btn('أمر التشغيل (مسقط أمامي + جدول الوحدات + قوائم التقطيع وخرائط التخريم)', () => printDoc(orderHTML(P, A, gen.hw, warnings))),
      btn('قائمة المشتريات (خامات واكسسوارات بالكميات والأسعار)', () => printDoc(purchasesHTML(P, A, gen.hw))),
      btn('ملصقات باركود للقطع (ملصق لكل قطعة)', () => printDoc(`<div class="doc print-doc">${BRAND}<h1>ملصقات القطع: ${P.name}</h1>${labelsHTML(P, A)}</div>`))),
    h('div', { class: 'note', style: 'margin:12px 0 4px' }, 'ملفات للماكينات والإكسل'),
    h('div', { style: 'display:grid;gap:6px' },
      btn('قائمة القطع CSV (إكسل وبرامج التقطيع)', () => download(partsCSV(P, A), fileName(P, 'csv'), 'text/csv;charset=utf-8')),
      btn('ألواح التقطيع DXF (للـ CNC والراوتر)', () => download(sheetsDXF(P, A), fileName(P, 'dxf'), 'application/dxf')),
      btn('موديل 3D لـ SketchUp (ملف DAE)', () => { const r = sketchupDAE(P, gen.parts, { wood: woodDecor(P.wood.color).c, front: P.wood.front ? woodDecor(P.wood.front).c : null, alu: ALU_COLORS[P.alu.color].c }); download(r.dae, fileName(P, 'dae'), 'model/vnd.collada+xml'); })),
    h('p', { class: 'muted', style: 'font-size:11px;margin-top:8px' }, 'ملف SketchUp: افتح SketchUp واعمل File > Import واختار ملف DAE. الوحدة بالمللي، وكل وحدة Group باسمها، والألوان بتتنقل (الخامات المصورة لأ).'),
    h('p', { class: 'muted', style: 'font-size:11px;margin-top:8px' }, 'الـ DXF فيه حدود كل لوح والقطع ورقمها بالمم. خريطة التخريم (المفصلات والفرزات) في أمر التشغيل.'),
    h('div', { class: 'fl', style: 'margin-top:12px;grid-template-columns:auto;justify-content:start' }, h('button', { class: 'btn sm', onclick: close }, 'إغلاق'))
  );
  bg.addEventListener('click', (e) => { if (e.target === bg) close(); });
  document.body.append(bg);
}
$('#btnOut').onclick = openOutputs;
$('#btnPrint').onclick = () => {
  $('#printRoot').innerHTML = orderHTML(P, A, gen.hw, warnings);
  window.print();
};

/* ---------- تشغيل ---------- */
applyTheme();
hydrateIcons();
syncSel();
doorsLabel();
buildPanel();
renderSteps();
showView();
update(true);
updateSpaceUI();






























