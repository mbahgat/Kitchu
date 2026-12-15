import { t as tr } from './i18n.js?v=5';
// تصدير للتصنيع: CSV للقطع، DXF للألواح (CNC)، وملصقات باركود
const PAT = '212222,222122,222221,121223,121322,131222,122213,122312,132212,221213,221312,231212,112232,122132,122231,113222,123122,123221,223211,221132,221231,213212,223112,312131,311222,321122,321221,312212,322112,322211,212123,212321,232121,111323,131123,131321,112313,132113,132311,211313,231113,231311,112133,112331,132131,113123,113321,133121,313121,211331,231131,213113,213311,213131,311123,311321,331121,312113,312311,332111,314111,221411,431111,111224,111422,121124,121421,141122,141221,112214,112412,122114,122411,142112,142211,241211,221114,413111,241112,134111,111242,121142,121241,114212,124112,124211,411212,421112,421211,212141,214121,412121,111143,111341,131141,114113,114311,411113,411311,113141,114131,311141,411131,211412,211214,211232,2331112'.split(',');
export const CODE128_PATTERNS = PAT;

// باركود Code128 (مجموعة B) كـ SVG
export function code128SVG(text, height = 38, mod = 1.6) {
  const codes = [104];
  let sum = 104;
  [...String(text)].forEach((ch, i) => {
    const v = ch.charCodeAt(0) - 32;
    const val = v >= 0 && v < 95 ? v : 0;
    codes.push(val);
    sum += val * (i + 1);
  });
  codes.push(sum % 103, 106);
  let x = 10 * mod, bars = '';
  codes.forEach((c) => {
    const p = PAT[c];
    for (let i = 0; i < p.length; i++) {
      const w = Number(p[i]) * mod;
      if (i % 2 === 0) bars += `<rect x="${x.toFixed(2)}" y="0" width="${w.toFixed(2)}" height="${height}"/>`;
      x += w;
    }
  });
  const W = x + 10 * mod;
  return `<svg class="bc" viewBox="0 0 ${W.toFixed(1)} ${height}" width="${W.toFixed(0)}" height="${height}" fill="#000">${bars}</svg>`;
}

const esc = (s) => String(s == null ? '' : s).replace(/"/g, '""');
const eachPiece = (A, fn) => A.woodGroups.forEach((g, gi) => g.rows.forEach((r) => { for (let q = 0; q < r.qty; q++) fn(g, gi, r, r.id0 + q); }));
const slug = (s) => String(s || 'dk').replace(/[\\/:*?"<>|\s]+/g, '_');

// CSV: متوافق مع إكسل وبرامج التقطيع. UTF-8 مع BOM عشان العربي يظهر صح
export function partsCSV(P, A) {
  const rows = [['الخامة', 'رقم القطعة', 'اسم القطعة', 'الطول مم', 'العرض مم', 'العدد', 'حروف طول', 'حروف عرض', 'تكسية مم', 'الوحدة', 'رقم اللوح', 'مكان القطعة (س,ص) مم']];
  A.woodGroups.forEach((g) => g.rows.forEach((r) => {
    const loc = [];
    for (let q = 0; q < r.qty; q++) { const w = g.where && g.where.get(r.id0 + q); if (w) loc.push({ s: w.sheet, t: `${Math.round(w.x)},${Math.round(w.y)}${w.rot ? ' (مدوّرة)' : ''}` }); }
    const sheets = [...new Set(loc.map((l) => l.s))].join('+');
    rows.push([g.mat, r.qty > 1 ? `${r.id0}-${r.id0 + r.qty - 1}` : r.id0, r.name, r.len, r.wid, r.qty, r.nL || 0, r.nW || 0, Math.round(r.edgeMM || 0), (r.units || []).join(' + '), sheets, loc.map((l) => `ل${l.s}: ${l.t}`).join(' | ')]);
  }));
  A.aluGroups.forEach((g) => g.rows.forEach((r) => rows.push([`ألوميتال: ${g.profile}`, r.qty > 1 ? `${r.id0}-${r.id0 + r.qty - 1}` : r.id0, r.name, r.len, '', r.qty, '', '', '', '', '', ''])));
  A.glass.forEach((g) => g.rows.forEach((r) => rows.push([g.mat, '', r.name, r.len, r.wid, r.qty, '', '', '', '', '', ''])));
  return '﻿' + rows.map((r) => r.map((c) => `"${esc(c)}"`).join(',')).join('\r\n');
}

// DXF نصي: كل لوح مستطيل وعليه القطع (للـ CNC أو الراوتر). الألواح جنب بعض بمسافة
export function sheetsDXF(P, A) {
  const L = P.wood.sheetL, W = P.wood.sheetW, tr = P.wood.trim;
  const out = [];
  const add = (...a) => out.push(...a);
  const line = (layer, x1, y1, x2, y2) => add('0', 'LINE', '8', layer, '10', x1, '20', y1, '30', 0, '11', x2, '21', y2, '31', 0);
  const rect = (layer, x, y, w, h) => { line(layer, x, y, x + w, y); line(layer, x + w, y, x + w, y + h); line(layer, x + w, y + h, x, y + h); line(layer, x, y + h, x, y); };
  const text = (layer, x, y, hgt, s) => add('0', 'TEXT', '8', layer, '10', x, '20', y, '30', 0, '40', hgt, '1', s);
  add('0', 'SECTION', '2', 'HEADER', '9', '$INSUNITS', '70', 4, '0', 'ENDSEC', '0', 'SECTION', '2', 'ENTITIES');
  let oy = 0;
  A.woodGroups.forEach((g) => {
    g.nest.sheets.forEach((sh, si) => {
      text("INFO", 0, oy + W + 40, 50, `${g.mat} sheet ${si + 1}`);
      rect('SHEET', 0, oy, L, W);
      sh.items.forEach((i) => {
        rect('PIECES', tr + i.x, oy + tr + i.y, i.w, i.h);
        text('LABELS', tr + i.x + 20, oy + tr + i.y + i.h / 2, Math.max(20, Math.min(i.h * 0.3, 60)), String(i.id));
      });
      oy += W + 300;
    });
  });
  add('0', 'ENDSEC', '0', 'EOF');
  return out.join('\r\n');
}

// ملصقات باركود: ملصق لكل قطعة
export function labelsHTML(P, A) {
  const cells = [];
  const prj = slug(P.name).slice(0, 10);
  eachPiece(A, (g, gi, r, id) => {
    const code = `${gi + 1}-${id}`;
    cells.push(`<div class="lbl"><div class="lb1"><b>${P.name}</b><span>${g.mat}</span></div>
      <div class="lb2">${r.name}</div>
      <div class="lb3">${r.len} × ${r.wid} مم · رقم ${id}${r.edgeMM ? ' · حروف' : ''}</div>
      ${code128SVG(code, 34, 1.4)}<div class="lb4">${code}</div></div>`);
  });
  if (!cells.length) return '<p class="muted">مفيش قطع خشب.</p>';
  return `<div class="labels">${cells.join('')}</div>`;
}

export function download(text, name, type) {
  const blob = new Blob([typeof text === 'string' ? tr(text) : text], { type });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.append(a);
  a.click();
  setTimeout(() => { a.remove(); URL.revokeObjectURL(a.href); }, 2000);
}
export const fileName = (P, ext) => `${slug(P.name)}.${ext}`;




