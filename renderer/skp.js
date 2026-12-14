// تصدير موديل ثلاثي الأبعاد لـ SketchUp (وبرامج 3D تانية): Collada .dae بالمللي
// كل وحدة = مجموعة (Group) باسمها، وكل قطعة جواها باسمها ولونها
import { ShapeUtils, Vector2 } from 'three';
import { modLabel } from './cut.js?v=3';

const r2 = (v) => Math.round(v * 100) / 100;
const xe = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const hex = (c) => { const n = parseInt(String(c || '#888888').replace('#', ''), 16) || 0; return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255); };

// مثلثات محلية (حوالين مركز القطعة)، كل مثلث 9 أرقام
function boxTris(sx, sy, sz) {
  const hx = sx / 2, hy = sy / 2, hz = sz / 2, T = [];
  const quad = (a, b, c, d) => T.push(...a, ...b, ...c, ...a, ...c, ...d);
  quad([hx, -hy, -hz], [hx, hy, -hz], [hx, hy, hz], [hx, -hy, hz]);
  quad([-hx, -hy, hz], [-hx, hy, hz], [-hx, hy, -hz], [-hx, -hy, -hz]);
  quad([-hx, hy, -hz], [-hx, hy, hz], [hx, hy, hz], [hx, hy, -hz]);
  quad([-hx, -hy, hz], [-hx, -hy, -hz], [hx, -hy, -hz], [hx, -hy, hz]);
  quad([-hx, -hy, hz], [hx, -hy, hz], [hx, hy, hz], [-hx, hy, hz]);
  quad([hx, -hy, -hz], [-hx, -hy, -hz], [-hx, hy, -hz], [hx, hy, -hz]);
  return T;
}
function cylTris(r, h, alongZ) {
  const n = 24, T = [], hy = h / 2;
  const pt = (a, y) => [r * Math.cos(a), y, r * Math.sin(a)];
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2;
    const b0 = pt(a0, -hy), b1 = pt(a1, -hy), t0 = pt(a0, hy), t1 = pt(a1, hy);
    T.push(...b0, ...t0, ...t1, ...b0, ...t1, ...b1);
    T.push(0, hy, 0, ...t1, ...t0);
    T.push(0, -hy, 0, ...b0, ...b1);
  }
  if (!alongZ) return T;
  const o = []; // دوران 90° حوالين X: y' = -z ، z' = y
  for (let i = 0; i < T.length; i += 3) o.push(T[i], -T[i + 2], T[i + 1]);
  return o;
}
function polyTris(poly, th) {
  const hy = th / 2, T = [];
  const pts = poly.map((q) => new Vector2(q[0], -q[1]));
  const faces = ShapeUtils.triangulateShape(pts, []);
  let A = 0;
  poly.forEach((q, i) => { const p = poly[(i + 1) % poly.length]; A += q[0] * p[1] - p[0] * q[1]; });
  faces.forEach(([i, j, k]) => {
    const a = poly[i], b = poly[j], c = poly[k];
    const ny = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]);
    const up = ny >= 0 ? [a, b, c] : [a, c, b];
    T.push(up[0][0], hy, up[0][1], up[1][0], hy, up[1][1], up[2][0], hy, up[2][1]);
    T.push(up[0][0], -hy, up[0][1], up[2][0], -hy, up[2][1], up[1][0], -hy, up[1][1]);
  });
  poly.forEach((q, i) => {
    let p0 = q, p1 = poly[(i + 1) % poly.length];
    if (A > 0) [p0, p1] = [p1, p0];
    T.push(p0[0], -hy, p0[1], p0[0], hy, p0[1], p1[0], hy, p1[1], p0[0], -hy, p0[1], p1[0], hy, p1[1], p1[0], -hy, p1[1]);
  });
  return T;
}

// col = { wood, front, alu } ألوان hex من إعدادات المشروع
export function sketchupDAE(P, parts, col) {
  const mats = new Map();
  const matId = (hexc, alpha) => { const k = `${hexc}|${alpha}`; if (!mats.has(k)) mats.set(k, { id: `m${mats.size}`, hex: hexc, alpha }); return mats.get(k).id; };
  const woodC = col.wood || '#d9c7a3', frontC = col.front || woodC, aluC = col.alu || '#2b2b2b';
  const shade = (c, f) => '#' + hex(c).map((v) => Math.max(0, Math.min(255, Math.round(v * f * 255))).toString(16).padStart(2, '0')).join('');
  const groups = new Map();
  let gi = 0, tris = 0, geos = [];
  parts.forEach((p) => {
    if (p.noRender || !p.size) return;
    let T;
    if (p.shape === 'cyl') T = cylTris(p.size[0] / 2, p.size[1], false);
    else if (p.shape === 'cylz') T = cylTris(p.size[0] / 2, p.size[2], true);
    else if (p.shape === 'poly' && p.poly && p.poly.length > 2) T = polyTris(p.poly, p.size[1]);
    else T = boxTris(p.size[0], p.size[1], p.size[2]);
    // ترانسفورم: دوران حوالين Y ثم نقل لمكان القطعة
    const c = Math.cos(p.rot || 0), s = Math.sin(p.rot || 0), V = [];
    for (let i = 0; i < T.length; i += 3) {
      const x = T[i], y = T[i + 1], z = T[i + 2];
      V.push(r2(x * c + z * s + p.pos[0]), r2(y + p.pos[1]), r2(-x * s + z * c + p.pos[2]));
    }
    // اللون
    let hc, alpha = 1;
    const isFront = p.group === 'door' || p.group === 'drawer';
    if (p.kind === 'alu') hc = aluC;
    else if (p.kind === 'glass') { hc = p.role === 'mirror' ? '#bcd2dc' : p.role === 'ribbed' ? '#cfe3e0' : '#d8ecf0'; alpha = p.role === 'mirror' ? 0.75 : 0.35; }
    else if (p.kind === 'visual') {
      if (p.mat === 'wall') hc = '#e3dfd6'; else if (p.mat === 'winglass') { hc = '#bfe0ef'; alpha = 0.35; } else hc = p.color || (p.mat === 'counter' ? '#8e8e8a' : '#77767a');
    } else if (p.group === 'back') hc = shade(woodC, 0.82);
    else hc = isFront ? frontC : woodC;
    if (p.kind !== 'sheet' && p.kind !== 'visual' && p.color) hc = p.color;
    const lab = modLabel(p.mod) || (p.group === 'counter' ? 'الرخامة' : p.group === 'plinth' ? 'السوكل' : p.group === 'wall' ? 'الحوائط' : p.group === 'hw' ? 'إكسسوارات' : 'أخرى');
    if (!groups.has(lab)) groups.set(lab, []);
    const id = `g${gi++}`;
    tris += V.length / 9;
    geos.push(`<geometry id="${id}" name="${xe(p.name)}"><mesh><source id="${id}p"><float_array id="${id}pa" count="${V.length}">${V.join(' ')}</float_array><technique_common><accessor source="#${id}pa" count="${V.length / 3}" stride="3"><param name="X" type="float"/><param name="Y" type="float"/><param name="Z" type="float"/></accessor></technique_common></source><vertices id="${id}v"><input semantic="POSITION" source="#${id}p"/></vertices><triangles material="mat" count="${V.length / 9}"><input semantic="VERTEX" source="#${id}v" offset="0"/><p>${Array.from({ length: V.length / 3 }, (_, i) => i).join(' ')}</p></triangles></mesh></geometry>`);
    groups.get(lab).push({ id, name: p.name, mat: matId(hc, alpha) });
  });
  const effects = [...mats.values()].map((m) => { const [r, g, b] = hex(m.hex).map((v) => r2(v * 1000) / 1000); return `<effect id="${m.id}e"><profile_COMMON><technique sid="common"><lambert><diffuse><color>${r} ${g} ${b} 1</color></diffuse>${m.alpha < 1 ? `<transparent opaque="A_ONE"><color>1 1 1 ${m.alpha}</color></transparent><transparency><float>1</float></transparency>` : ''}</lambert></technique></profile_COMMON></effect>`; }).join('');
  const materials = [...mats.values()].map((m) => `<material id="${m.id}" name="${xe(m.hex)}"><instance_effect url="#${m.id}e"/></material>`).join('');
  let ni = 0;
  const nodes = [...groups.entries()].map(([lab, list]) => `<node id="n${ni++}" name="${xe(lab)}" type="NODE">${list.map((q) => `<node id="n${ni++}" name="${xe(q.name)}" type="NODE"><instance_geometry url="#${q.id}"><bind_material><technique_common><instance_material symbol="mat" target="#${q.mat}"/></technique_common></bind_material></instance_geometry></node>`).join('')}</node>`).join('');
  const dae = `<?xml version="1.0" encoding="UTF-8"?>\n<COLLADA xmlns="http://www.collada.org/2005/11/COLLADASchema" version="1.4.1"><asset><contributor><authoring_tool>Kitchu</authoring_tool></contributor><unit name="millimeter" meter="0.001"/><up_axis>Y_UP</up_axis></asset><library_effects>${effects}</library_effects><library_materials>${materials}</library_materials><library_geometries>${geos.join('')}</library_geometries><library_visual_scenes><visual_scene id="scene" name="${xe(P.name || 'Kitchu')}">${nodes}</visual_scene></library_visual_scenes><scene><instance_visual_scene url="#scene"/></scene></COLLADA>`;
  return { dae, tris, parts: gi, groups: groups.size };
}

