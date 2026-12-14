import * as THREE from 'three';
import { OrbitControls } from 'three/addons/OrbitControls.js';
import { TransformControls } from 'three/addons/TransformControls.js';

const S = 0.001;

export function createView(container) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.setClearColor(0x000000, 0);
  container.appendChild(renderer.domElement);
  renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.05, 100);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = false;
  controls.maxPolarAngle = Math.PI * 0.52;

  scene.add(new THREE.HemisphereLight(0xffffff, 0x9a9a9a, 1.15));
  const sun = new THREE.DirectionalLight(0xffffff, 1.4);
  sun.position.set(3, 6, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 0.5, far: 20 });
  sun.shadow.bias = -0.0004;
  scene.add(sun);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.18 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const grid = new THREE.GridHelper(12, 24, 0x888888, 0x888888);
  grid.material.transparent = true;
  grid.material.opacity = 0.18;
  scene.add(grid);

  const group = new THREE.Group();
  scene.add(group);

  let lineColor = 0x333333;
  let lastBounds = null;
  let picks = [];
  let curCx = 0, cxSet = false;
  let wallMode = 'all', wallEntries = [], wallCentroid = [0, 0];
  let handlers = {};
  let selected = null, selSet = new Set();
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  const render = () => { applyWalls(); renderer.render(scene, camera); };
  function applyWalls() {
    if (!wallEntries.length) return;
    if (wallMode !== 'auto') { wallEntries.forEach((e) => e.objs.forEach((o) => { o.visible = true; })); return; }
    wallEntries.forEach((e) => {
      const vx = e.mid[0] - wallCentroid[0], vz = e.mid[1] - wallCentroid[1];
      const dot = (camera.position.x - e.mid[0]) * vx + (camera.position.z - e.mid[1]) * vz;
      e.objs.forEach((o) => { o.visible = !(dot > 0); });
    });
  }
  controls.addEventListener('change', render);

  const resize = () => {
    const w = container.clientWidth, h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    render();
  };
  new ResizeObserver(resize).observe(container);

  function fit(b) {
    let cx = 0, cy = (b.h * S) / 2, cz = (b.d * S) / 2;
    let r = Math.sqrt(b.w * b.w + b.h * b.h + b.d * b.d) * S * 0.5;
    if (b.box) {
      const bx = b.box;
      cx = ((bx.x0 + bx.x1) / 2 - b.w / 2) * S; cy = (bx.h * S) / 2; cz = ((bx.z0 + bx.z1) / 2) * S;
      r = Math.sqrt((bx.x1 - bx.x0) ** 2 + bx.h ** 2 + (bx.z1 - bx.z0) ** 2) * S * 0.5;
    }
    controls.target.set(cx, cy, cz);
    const dist = (r / Math.sin((camera.fov * Math.PI) / 360)) * 1.05;
    const dir = new THREE.Vector3(0.45, 0.28, 1).normalize();
    camera.position.copy(dir.multiplyScalar(dist).add(controls.target));
    camera.near = dist / 100;
    camera.far = dist * 20;
    camera.updateProjectionMatrix();
    controls.update();
    render();
  }

  function setParts(parts, o) {
    // o: { mode, hideDoors, woodColor, aluColor, theme, bounds, refit }
    while (group.children.length) {
      const c = group.children.pop();
      c.traverse((n) => {
        if (n.geometry) n.geometry.dispose();
        if (n.material) (Array.isArray(n.material) ? n.material : [n.material]).forEach((m) => m.dispose());
      });
    }
    picks = [];
    wallEntries = [];
    wallMode = o.wallMode || 'all';
    const wallMap = new Map();
    selected = o.selected || null;
    selSet = o.selectedSet || new Set(selected ? [selected] : []);
    const accent = new THREE.Color(o.accent || '#e3a458');
    lineColor = o.theme === 'dark' ? 0xcfcac0 : 0x2a2825;
    grid.material.color.set(o.theme === 'dark' ? 0xffffff : 0x000000);
    ground.material.opacity = o.theme === 'dark' ? 0.35 : 0.18;
    const wood = new THREE.Color(o.woodColor), alu = new THREE.Color(o.aluColor), frontCol = new THREE.Color(o.frontColor || o.woodColor);
    const back = wood.clone().multiplyScalar(0.82);
    const dimW = o.mode === 'alu' ? 0.3 : 1, dimA = o.mode === 'wood' ? 0.3 : 1;
    // مركز المشهد ثابت (بيتغير بس عند إعادة الضبط) عشان تغيير المقاسات ما يحركش المخطط
    if (o.refit || !cxSet) { curCx = o.bounds.w / 2; cxSet = true; }
    const cx = curCx;

    parts.forEach((p) => {
      if (p.noRender) return;
      if (p.group === 'wall' && wallMode === 'none') return;
      if (p.group === 'obj' && o.hideObjs) return;
      if (o.hideDoors && (p.group === 'door' || p.group === 'sdoor')) return;
      let color = wood, opacity = p.cat === 'alu' ? dimA : dimW, rough = 0.65, metal = 0, trans = false;
      if (p.kind === 'alu') { color = alu; rough = 0.4; metal = 0.35; }
      else if (p.kind === 'glass') {
        trans = true;
        color = new THREE.Color(p.role === 'mirror' ? 0xbcd2dc : p.role === 'ribbed' ? 0xcfe3e0 : 0xd8ecf0);
        opacity = Math.min(opacity, p.role === 'mirror' ? 0.75 : 0.35);
        rough = 0.1; metal = p.role === 'mirror' ? 0.6 : 0.1;
      } else if (p.kind === 'visual') {
        if (p.mat === 'wall') { color = new THREE.Color(o.theme === 'dark' ? 0xb9b5ac : 0xe3dfd6); rough = 0.9; if (wallMode === 'ghost') { opacity = 0.2; trans = true; } }
        else if (p.mat === 'winglass') { color = new THREE.Color(0xbfe0ef); trans = true; opacity = 0.35; rough = 0.1; }
        else color = new THREE.Color(0x77767a);
      }
      else if (p.group === 'back') color = back;
      else if (p.kind === 'sheet' && p.cat === 'alu') color = wood.clone().multiplyScalar(0.95);
      if (p.color && p.kind !== 'sheet') color = new THREE.Color(p.color);
      const isFront = p.group === 'door' || p.group === 'drawer';
      if (p.kind === 'sheet' && p.cat !== 'alu' && p.group !== 'back') color = isFront ? frontCol.clone() : wood.clone();
      let texUrl = null;
      if (p.kind === 'sheet' && p.cat !== 'alu' && p.group !== 'back') texUrl = isFront ? (o.frontTex || null) : (o.woodTex || null);
      if (p.flag) { color = new THREE.Color(0xd9534f); texUrl = null; }
      const isSel = !!p.mod && (selSet.has(p.mod) || (p.mod === 'dress:d' && selSet.has('dress:0')) || (selSet.has('plan:0') && p.mod.startsWith('pw:')));
      const mat = new THREE.MeshStandardMaterial({
        color, roughness: rough, metalness: metal,
        transparent: trans || opacity < 1, opacity, depthWrite: !(trans || opacity < 0.9),
        emissive: isSel ? accent : (p.glow ? new THREE.Color(p.color || '#ffe2a0') : 0x000000), emissiveIntensity: isSel ? 0.55 : (p.glow ? 1.1 : 0)
      });
      if (texUrl) { mat.map = getTex(texUrl); mat.color.set(0xffffff); }
      let geo;
      if (p.shape === 'cyl') geo = new THREE.CylinderGeometry((p.size[0] * S) / 2, (p.size[0] * S) / 2, p.size[1] * S, 28);
      else if (p.shape === 'cylz') { geo = new THREE.CylinderGeometry((p.size[0] * S) / 2, (p.size[0] * S) / 2, p.size[2] * S, 28); geo.rotateX(Math.PI / 2); }
      else if (p.shape === 'poly') {
        // شكل مرسوم: مضلع (x,z) بيتسحب لفوق بسمك القطعة
        const sh = new THREE.Shape(p.poly.map((q) => new THREE.Vector2(q[0] * S, -q[1] * S)));
        geo = new THREE.ExtrudeGeometry(sh, { depth: p.size[1] * S, bevelEnabled: false });
        geo.rotateX(-Math.PI / 2);
        geo.translate(0, (-p.size[1] * S) / 2, 0);
      }
      else geo = new THREE.BoxGeometry(p.size[0] * S, p.size[1] * S, p.size[2] * S);
      if (texUrl && !p.shape) scaleUV(geo, p.size);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set((p.pos[0] - cx) * S, p.pos[1] * S, p.pos[2] * S);
      mesh.rotation.y = p.rot || 0;
      if (o.openDoors && p.hg) {
        // فتح الضلفة: دوران حوالين نقطة المفصلة
        const ang = p.hg.s * o.openDoors * 1.75, cs = Math.cos(ang), sn2 = Math.sin(ang);
        const hx = (p.hg.x - cx) * S, hz = p.hg.z * S, rx = mesh.position.x - hx, rz = mesh.position.z - hz;
        mesh.position.x = hx + rx * cs + rz * sn2;
        mesh.position.z = hz - rx * sn2 + rz * cs;
        mesh.rotation.y += ang;
      }
      mesh.userData.part = p;
      if (p.group === 'wall') { const e = wallMap.get(p.wid_) || { objs: [], mid: [(p.wmid[0] - cx) * S, p.wmid[1] * S] }; wallMap.set(p.wid_, e); e.objs.push(mesh); }
      if (p.mod && (p.kind !== 'visual' || p.group === 'wall' || p.group === 'app' || p.group === 'obj')) picks.push(mesh);
      mesh.castShadow = p.kind !== 'glass' && p.group !== 'wall';
      mesh.receiveShadow = true;
      group.add(mesh);
      if (p.kind !== 'glass' && (!p.shape || p.shape === 'poly')) {
        const lines = new THREE.LineSegments(
          new THREE.EdgesGeometry(geo),
          new THREE.LineBasicMaterial({ color: isSel ? accent : lineColor, transparent: true, opacity: isSel ? 1 : 0.35 * opacity })
        );
        lines.position.copy(mesh.position);
        lines.rotation.y = mesh.rotation.y;
        group.add(lines);
        if (p.group === 'wall') { const e = wallMap.get(p.wid_) || { objs: [], mid: [(p.wmid[0] - cx) * S, p.wmid[1] * S] }; wallMap.set(p.wid_, e); e.objs.push(lines); }
      }
    });
    wallEntries = [...wallMap.values()];
    if (wallEntries.length) wallCentroid = [wallEntries.reduce((a, e) => a + e.mid[0], 0) / wallEntries.length, wallEntries.reduce((a, e) => a + e.mid[1], 0) / wallEntries.length];
    if (o.refit || !lastBounds) { lastBounds = o.bounds; fit(o.bounds); } else render();
  }

  const texCache = new Map(), texLoader2 = new THREE.TextureLoader();
  const getTex = (url) => {
    if (texCache.has(url)) return texCache.get(url);
    const t = texLoader2.load(url, () => render());
    t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
    texCache.set(url, t);
    return t;
  };
  // تكرار الخامة بمقاس حقيقي: كل 1000 مم بتتكرر مرة
  const scaleUV = (geo, size) => {
    const uv = geo.attributes.uv, k = 1 / 1000;
    const dims = [[size[2], size[1]], [size[2], size[1]], [size[0], size[2]], [size[0], size[2]], [size[0], size[1]], [size[0], size[1]]];
    for (let f = 0; f < 6; f++) for (let q = 0; q < 4; q++) { const i = f * 4 + q; uv.setXY(i, uv.getX(i) * dims[f][0] * k, uv.getY(i) * dims[f][1] * k); }
    uv.needsUpdate = true;
  };
  const dom = renderer.domElement;

  // ---- أدوات Move / Rotate ----
  const mkGizmo = (mode, size) => {
    const g = new TransformControls(camera, dom);
    g.setSpace('world');
    g.setMode(mode);
    g.setTranslationSnap(0.01);
    g.setRotationSnap(Math.PI / 12);
    g.setSize(size);
    g.showX = mode === 'translate';
    g.showZ = mode === 'translate';
    g.showY = true;
    const hp = g.getHelper();
    hp.visible = false;
    scene.add(hp);
    return { g, hp, mode };
  };
  // أداة التحريك والتدوير الاتنين مع بعض على نفس العنصر: الأسهم جوه ودايرة التدوير حواليها
  const gT = mkGizmo('translate', 0.6), gR = mkGizmo('rotate', 0.36);
  const gizmos = [gT, gR];
  const pivot = new THREE.Object3D();
  scene.add(pivot);
  gizmos.forEach((x) => x.g.attach(pivot));
  let gStart = null, gActive = false, gEnabled = false;
  const setGizmoScale = (k) => { gT.g.setSize(0.6 * k); gR.g.setSize(0.36 * k); render(); };
  const applyMode = () => {};
  gizmos.forEach((x) => {
    x.g.addEventListener('change', render);
    x.g.addEventListener('dragging-changed', (e) => {
      controls.enabled = !e.value;
      gActive = e.value;
      if (e.value) {
        gStart = { x: pivot.position.x, y: pivot.position.y, z: pivot.position.z };
        handlers.onGizmo && handlers.onGizmo('start', { mode: x.mode });
      } else {
        handlers.onGizmo && handlers.onGizmo('end', { mode: x.mode });
      }
    });
    x.g.addEventListener('objectChange', () => {
      if (!gStart) return;
      handlers.onGizmo && handlers.onGizmo('move', {
        mode: x.mode,
        dx: (pivot.position.x - gStart.x) / S, dy: (pivot.position.y - gStart.y) / S, dz: (pivot.position.z - gStart.z) / S,
        dry: (pivot.rotation.y * 180) / Math.PI
      });
    });
  });
  // info = { x, y, z (مم، إحداثيات العالم), ry } أو null لإخفاء الأداة
  function setGizmo(info) {
    if (!info) { gizmos.forEach((x) => { x.hp.visible = false; x.g.enabled = false; }); gEnabled = false; render(); return; }
    gizmos.forEach((x) => { x.g.enabled = true; x.hp.visible = true; });
    gEnabled = true;
    if (!gActive) {
      pivot.position.set((info.x - curCx) * S, info.y * S, info.z * S);
      pivot.rotation.set(0, 0, 0);
    }
    render();
  }

  const setNdc = (e) => {
    const r = dom.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
  };
  const hit = () => {
    const hs = ray.intersectObjects(picks, false).filter((h) => h.object.visible && (h.object.material.opacity > 0.5 || h.object.userData.part.kind !== 'glass'));
    const nw = hs.find((h) => h.object.userData.part.group !== 'wall');
    return nw || hs[0] || null;
  };
  let down = null, drag = null;
  dom.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    if (gEnabled && gizmos.some((x) => x.hp.visible && x.g.axis)) { down = null; return; }
    setNdc(e);
    const h = hit();
    down = { x: e.clientX, y: e.clientY, hit: h, add: e.ctrlKey || e.shiftKey || e.metaKey };
    if (h && selected && h.object.userData.part.mod === selected && handlers.canDrag && handlers.canDrag(selected)) {
      const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -h.point.z);
      const start = new THREE.Vector3();
      ray.ray.intersectPlane(plane, start);
      drag = { plane, start, moved: false };
      controls.enabled = false;
      dom.setPointerCapture(e.pointerId);
      handlers.onDrag && handlers.onDrag('start', 0, 0);
    }
  });
  dom.addEventListener('pointermove', (e) => {
    setNdc(e);
    if (drag) {
      const p = new THREE.Vector3();
      if (ray.ray.intersectPlane(drag.plane, p)) {
        const dx = (p.x - drag.start.x) / S, dy = (p.y - drag.start.y) / S;
        if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
        handlers.onDrag && handlers.onDrag('move', dx, dy);
      }
      return;
    }
    if (e.buttons === 0) {
      const h = hit();
      dom.style.cursor = h ? (selected && h.object.userData.part.mod === selected && handlers.canDrag && handlers.canDrag(selected) ? 'move' : 'pointer') : 'grab';
    }
  });
  const finish = (e) => {
    if (drag) {
      const moved = drag.moved;
      drag = null;
      controls.enabled = true;
      try { dom.releasePointerCapture(e.pointerId); } catch (err) { /* تجاهل */ }
      handlers.onDrag && handlers.onDrag('end', 0, 0);
      if (moved) { down = null; return; }
    }
    if (down && Math.abs(e.clientX - down.x) + Math.abs(e.clientY - down.y) < 5) {
      handlers.onPick && handlers.onPick(down.hit ? down.hit.object.userData.part : null, down.add);
    }
    down = null;
  };
  dom.addEventListener('dblclick', (e) => {
    if (e.button !== 0) return;
    setNdc(e);
    const h2 = hit();
    handlers.onDbl && handlers.onDbl(h2 ? h2.object.userData.part : null);
  });
  dom.addEventListener('pointerup', finish);
  dom.addEventListener('pointercancel', finish);

  // ---- مخطط المساحة على الأرضية ----
  let planMesh = null, planKey = null, planOpt = null;
  const texLoader = new THREE.TextureLoader();
  function applyPlan() {
    if (!planMesh || !planOpt) return;
    const o = planOpt;
    planMesh.visible = !!o.show;
    planMesh.material.opacity = o.opacity;
    planMesh.scale.set(o.w * S, o.h * S, 1);
    planMesh.position.set((o.x - curCx) * S, 0.003, o.z * S);
    planMesh.rotation.set(-Math.PI / 2, ((o.ry || 0) * Math.PI) / 180, 0, 'YXZ');
    render();
  }
  function setSpace(o) {
    planOpt = o;
    if (!o) { if (planMesh) planMesh.visible = false; render(); return; }
    if (planKey !== o.key) {
      planKey = o.key;
      texLoader.load(o.url, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 8;
        if (!planMesh) {
          planMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
          planMesh.renderOrder = -1;
          scene.add(planMesh);
        } else {
          if (planMesh.material.map) planMesh.material.map.dispose();
          planMesh.material.map = tex;
          planMesh.material.needsUpdate = true;
        }
        applyPlan();
      });
    } else applyPlan();
  }

  // ---- صورة وفيديو للعميل (إضاءة استوديو وخلفية نظيفة) ----
  let envTex = null;
  async function getEnv() {
    if (!envTex) {
      const { RoomEnvironment } = await import('three/addons/RoomEnvironment.js');
      envTex = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
    }
    return envTex;
  }
  // درجة حرارة اللون (كلفن) -> لون RGB تقريبي (توازن أبيض للصورة كلها)
  function kelvinRGB(k) {
    const t = k / 100; let r, g, b;
    r = t <= 66 ? 255 : 329.7 * Math.pow(t - 60, -0.1332);
    g = t <= 66 ? 99.47 * Math.log(t) - 161.1 : 288.1 * Math.pow(t - 60, -0.0755);
    b = t >= 66 ? 255 : (t <= 19 ? 0 : 138.5 * Math.log(t - 10) - 305);
    return [r, g, b].map((x) => Math.max(1, Math.min(255, x)));
  }
  const hdrCache = {};
  async function getHdr() {
    const url = window.__hdrUrl || 'hdri/outdoor_theater_2k.hdr';
    if (hdrCache[url] !== undefined) return hdrCache[url];
    let hdrEnv = false;
    try {
      const L = new (await import('three/addons/HDRLoader.js')).HDRLoader();
      const tx = await L.loadAsync(url);
      tx.mapping = THREE.EquirectangularReflectionMapping;
      hdrEnv = new THREE.PMREMGenerator(renderer).fromEquirectangular(tx).texture;
      tx.dispose();
    } catch (e) { hdrEnv = false; }
    hdrCache[url] = hdrEnv;
    return hdrEnv;
  }
  // ---- خامات واقعية للصورة النهائية فقط (مولّدة بالكود، بدون ملفات): عروق خشب، رخام، معدن، زجاج ----
  let rmTex = null;
  function realTextures() {
    if (rmTex) return rmTex;
    let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const wc = document.createElement('canvas'); wc.width = wc.height = 512; const g = wc.getContext('2d');
    g.fillStyle = '#e9e9e9'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 260; i++) {
      const x = rnd() * 512, a = 0.04 + rnd() * 0.16, w = 0.6 + rnd() * 1.8, amp = 1 + rnd() * 5, ph = rnd() * 6.28;
      g.strokeStyle = `rgba(70,50,30,${a})`; g.lineWidth = w; g.beginPath();
      for (let y = 0; y <= 512; y += 8) { const xx = x + Math.sin(y / 70 + ph) * amp; y ? g.lineTo(xx, y) : g.moveTo(xx, y); }
      g.stroke();
      if (x < 12) { g.beginPath(); for (let y = 0; y <= 512; y += 8) { const xx = x + 512 + Math.sin(y / 70 + ph) * amp; y ? g.lineTo(xx, y) : g.moveTo(xx, y); } g.stroke(); }
    }
    for (let i = 0; i < 3; i++) { const x = rnd() * 512; g.fillStyle = 'rgba(255,255,255,.10)'; g.fillRect(x, 0, 28 + rnd() * 40, 512); }
    const wood = new THREE.CanvasTexture(wc); wood.wrapS = wood.wrapT = THREE.RepeatWrapping; wood.colorSpace = THREE.SRGBColorSpace; wood.anisotropy = 8;
    const mc = document.createElement('canvas'); mc.width = mc.height = 1024; const m = mc.getContext('2d');
    m.fillStyle = '#f1f0ec'; m.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 26; i++) {
      let x = rnd() * 1024, y = rnd() * 1024, ang = rnd() * 6.28; m.strokeStyle = `rgba(${90 + rnd() * 40},${92 + rnd() * 40},${100 + rnd() * 40},${0.12 + rnd() * 0.3})`; m.lineWidth = 0.6 + rnd() * 2.6; m.beginPath(); m.moveTo(x, y);
      for (let s = 0; s < 70; s++) { ang += (rnd() - 0.5) * 0.9; x += Math.cos(ang) * 14; y += Math.sin(ang) * 14; m.lineTo(((x % 1024) + 1024) % 1024, ((y % 1024) + 1024) % 1024); }
      m.stroke();
    }
    const marble = new THREE.CanvasTexture(mc); marble.wrapS = marble.wrapT = THREE.RepeatWrapping; marble.colorSpace = THREE.SRGBColorSpace; marble.anisotropy = 8;
    rmTex = { wood, marble };
    return rmTex;
  }
  function applyRealMats(st) {
    const T = realTextures(); st.rm = [];
    group.children.forEach((mesh) => {
      const p = mesh.userData && mesh.userData.part;
      if (!p || !mesh.isMesh || !mesh.material || !mesh.material.color) return;
      const old = mesh.material, col = old.color.clone();
      let nm = null;
      if (p.kind === 'sheet' && p.cat !== 'alu' && p.group !== 'back' && !old.map && !p.flag) {
        const isFront = p.group === 'door' || p.group === 'drawer';
        nm = new THREE.MeshPhysicalMaterial({ color: col, map: T.wood, roughness: isFront ? 0.42 : 0.6, metalness: 0, clearcoat: isFront ? 0.3 : 0.1, clearcoatRoughness: 0.45 });
        if (p.shape !== 'poly' && p.size && mesh.geometry.attributes.uv) { st.rm.push({ geo: mesh.geometry, uv: mesh.geometry.attributes.uv.array.slice() }); scaleUV(mesh.geometry, p.size); }
      } else if (p.kind === 'visual' && p.mat === 'counter') {
        nm = new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#dcdcd8'), map: T.marble, roughness: 0.16, clearcoat: 0.8, clearcoatRoughness: 0.1 });
        if (p.shape !== 'poly' && p.size && mesh.geometry.attributes.uv) { st.rm.push({ geo: mesh.geometry, uv: mesh.geometry.attributes.uv.array.slice() }); scaleUV(mesh.geometry, p.size); }
      } else if (p.kind === 'alu') {
        nm = new THREE.MeshStandardMaterial({ color: col.clone().lerp(new THREE.Color(0xffffff), 0.35), metalness: 0.6, roughness: 0.4 });
      } else if (p.kind === 'glass') {
        nm = new THREE.MeshPhysicalMaterial({ color: col, transparent: true, opacity: old.opacity, roughness: 0.02, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.02, depthWrite: false });
      } else if (p.kind === 'box' && p.group !== 'wall' && p.color && /#(b4b8bd|b8bcc2|c6c9cd|c9ccd0|9ea3a8|d9d5cd)/i.test(String(p.color))) {
        nm = new THREE.MeshStandardMaterial({ color: col, metalness: 0.7, roughness: 0.3 });
      }
      if (nm) { st.rm.push({ mesh, old }); mesh.material = nm; }
    });
  }
  function restoreMats(st) {
    (st.rm || []).forEach((r) => {
      if (r.mesh) { r.mesh.material.dispose(); r.mesh.material = r.old; }
      else if (r.geo) { r.geo.attributes.uv.array.set(r.uv); r.geo.attributes.uv.needsUpdate = true; }
    });
    st.rm = null;
  }
  // غرفة حوالين المطبخ للصورة النهائية: أرضية خشب + حائط خلفي + باكسبلاش (كله مولّد بالكود، بدون ملفات)
  function plankTex() {
    const c = document.createElement('canvas'); c.width = c.height = 512;
    const g = c.getContext('2d'); let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 8; i++) {
      const y = (i * 512) / 8, off = rnd() * 512, L = 0.82 + rnd() * 0.14;
      g.fillStyle = `hsl(30, ${20 + rnd() * 6}%, ${60 * L + rnd() * 4}%)`; g.fillRect(0, y, 512, 64);
      g.fillStyle = 'rgba(70,45,20,.55)'; g.fillRect(0, y, 512, 2); g.fillRect(off % 512, y, 2, 64); g.fillRect((off + 256) % 512, y, 2, 64);
      for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(90,60,30,${0.03 + rnd() * 0.05})`; g.fillRect(rnd() * 512, y + rnd() * 60, 40 + rnd() * 120, 1); }
    }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  function tileTex() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 256;
    const g = c.getContext('2d'); g.fillStyle = '#d9d6d0'; g.fillRect(0, 0, 512, 256);
    for (let r = 0; r < 4; r++) for (let q = -1; q < 4; q++) { const x = q * 128 + (r % 2 ? 64 : 0); g.fillStyle = '#f6f5f2'; g.fillRect(x + 2, r * 64 + 2, 124, 60); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  function buildRoom(box) {
    const rg = new THREE.Group(), X1 = box.max.x + 7, X0 = box.min.x - 2.4, cx = (X0 + X1) / 2, W = X1 - X0, zb = box.min.z - 0.003, D = 9;
    const std = (o) => new THREE.MeshStandardMaterial(o);
    const add = (geo, mat, x, y, z, rx = 0, ry = 0, shadow = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = true; m.castShadow = shadow; rg.add(m); return m; };
    const ft = plankTex(); ft.repeat.set(W / 1.2, D / 1.2);
    add(new THREE.PlaneGeometry(W, D), std({ map: ft, roughness: 0.5 }), cx, -0.002, zb + D / 2, -Math.PI / 2, 0, false);
    const H = Math.max(box.max.y + 1.2, 3.6), wallM = std({ color: '#ece9e2', roughness: 0.95 });
    add(new THREE.PlaneGeometry(W, H), wallM, cx, H / 2, zb, 0, 0, false);
    const tt = tileTex(); tt.repeat.set((W / 0.3) / 4, (0.62 / 0.15) / 4);
    add(new THREE.PlaneGeometry(W, 0.62), std({ map: tt, roughness: 0.3 }), cx, 1.21, zb + 0.001, 0, 0, false);
    add(new THREE.BoxGeometry(W, 0.08, 0.012), std({ color: '#f5f3ee', roughness: 0.6 }), cx, 0.04, zb + 0.006, 0, 0, false);
    // حائط جانبي شمال فيه شباك: الشمس بتدخل منه بس (الحيطان بتعمل ظل)
    const wx = X0, wz0 = zb, wz1 = zb + D, wzc = zb + 1.9, ww = 1.5, sill = 0.9, wh = 1.3, t = 0.12;
    const side = (z0, z1, y0, y1) => { if (z1 - z0 < 1e-3 || y1 - y0 < 1e-3) return; add(new THREE.BoxGeometry(t, y1 - y0, z1 - z0), wallM, wx - t / 2, (y0 + y1) / 2, (z0 + z1) / 2, 0, 0, true); };
    side(wz0, wzc - ww / 2, 0, H); side(wzc + ww / 2, wz1, 0, H);
    side(wzc - ww / 2, wzc + ww / 2, 0, sill); side(wzc - ww / 2, wzc + ww / 2, sill + wh, H);
    const fm = std({ color: '#f7f6f2', roughness: 0.5 });
    [[0, sill + wh / 2, ww, 0.04, 0], [0, sill + wh / 2, 0.04, wh, 0]].forEach(() => {});
    add(new THREE.BoxGeometry(0.06, 0.05, ww), fm, wx + 0.01, sill, wzc, 0, 0, false);
    add(new THREE.BoxGeometry(0.06, 0.05, ww), fm, wx + 0.01, sill + wh, wzc, 0, 0, false);
    add(new THREE.BoxGeometry(0.06, wh, 0.05), fm, wx + 0.01, sill + wh / 2, wzc - ww / 2, 0, 0, false);
    add(new THREE.BoxGeometry(0.06, wh, 0.05), fm, wx + 0.01, sill + wh / 2, wzc + ww / 2, 0, 0, false);
    add(new THREE.BoxGeometry(0.04, wh, 0.03), fm, wx + 0.01, sill + wh / 2, wzc, 0, 0, false);
    add(new THREE.BoxGeometry(0.04, 0.03, ww), fm, wx + 0.01, sill + wh / 2, wzc, 0, 0, false);
    // السما برا الشباك (بتنوّر بنفسها)
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(6, 5), new THREE.MeshBasicMaterial({ color: '#dff0ff', toneMapped: false }));
    sky.position.set(wx - 1.2, 1.6, wzc); sky.rotation.y = Math.PI / 2; rg.add(sky);
    rg.userData = { win: new THREE.Vector3(wx, sill + wh / 2, wzc), center: new THREE.Vector3((box.min.x + box.max.x) / 2, 0.9, (box.min.z + box.max.z) / 2) };
    return rg;
  }  async function beginHQ(w, h, bg, real, room, adj) {
    const env = (real && (await getHdr())) || (await getEnv());
    const st = {
      bg: scene.background, env: scene.environment, tm: renderer.toneMapping, ex: renderer.toneMappingExposure, grid: grid.visible,
      gop: ground.material.opacity, pr: renderer.getPixelRatio(), gz: gizmos.map((x) => x.hp.visible), shadowType: renderer.shadowMap.type, ssz: sun.shadow.mapSize.x, ci: sun.intensity, hi: scene.children.find((c) => c.isHemisphereLight)
    };
    gizmos.forEach((x) => { x.hp.visible = false; });
    grid.visible = false;
    ground.material.opacity = 0.35;
    scene.background = new THREE.Color(bg || '#efede8');
    scene.environment = env;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.setPixelRatio(1);
    st.ss = 1; st.ei1 = scene.environmentIntensity;
    if (room) { const bx = new THREE.Box3().setFromObject(group); if (isFinite(bx.min.x)) { st.room = buildRoom(bx); scene.add(st.room); const wd = st.room.userData; st.sp = sun.position.clone(); st.st = sun.target.position.clone(); st.sc = sun.color.clone(); st.ei0 = scene.environmentIntensity; scene.environmentIntensity = 0.5; st.ci0 = sun.intensity; sun.intensity = st.ci0 * 3.2; sun.color.set('#fff1dc'); sun.target.position.copy(wd.center); sun.position.copy(wd.win).add(new THREE.Vector3(-6, 3.4, -2.2)); sun.target.updateMatrixWorld(); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 0.5, far: 30 }); sun.shadow.camera.updateProjectionMatrix(); st.gv = ground.visible; ground.visible = false; } }
    if (real) {
      // واقعي: ظلال أعلى دقة + رندر بحجم مضاعف وبعدين تصغير (حواف ناعمة، من غير أي اعتماد على نت)
      st.ss = Math.max(1, Math.min(2, renderer.capabilities.maxTextureSize / Math.max(w, h)));
      st.rad = sun.shadow.radius; st.sbias = sun.shadow.bias; st.sn = sun.shadow.normalBias;
      sun.shadow.mapSize.set(4096, 4096); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
      sun.shadow.radius = 3; sun.shadow.normalBias = 0.02;
      renderer.toneMappingExposure = 1.08 * Math.pow(2, (adj && adj.ev) || 0); sun.intensity = st.ci * 1.1; scene.environmentIntensity *= (adj && adj.it != null ? adj.it : 1);
    }
    if (real) applyRealMats(st);
    renderer.setSize(Math.round(w * st.ss), Math.round(h * st.ss), false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    st.hi.intensity = real ? 0.35 : 0.55;
    return st;
  }
  function endHQ(st) {
    scene.background = st.bg; scene.environment = st.env;
    renderer.toneMapping = st.tm; renderer.toneMappingExposure = st.ex;
    grid.visible = st.grid; ground.material.opacity = st.gop;
    gizmos.forEach((x, i) => { x.hp.visible = st.gz[i]; });
    st.hi.intensity = 1.15;
    if (st.room) { sun.position.copy(st.sp); sun.target.position.copy(st.st); sun.color.copy(st.sc); sun.intensity = st.ci0; scene.environmentIntensity = st.ei0; Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 0.5, far: 20 }); sun.shadow.camera.updateProjectionMatrix(); scene.remove(st.room); st.room.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); ground.visible = st.gv; }
    if (st.rad != null) { sun.shadow.mapSize.set(st.ssz, st.ssz); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } sun.shadow.radius = st.rad; sun.shadow.bias = st.sbias; sun.shadow.normalBias = st.sn; sun.intensity = st.ci; }
    restoreMats(st);
    scene.environmentIntensity = st.ei1; renderer.setPixelRatio(st.pr);
    resize();
  }
  async function captureImage(w, h, bg, real, room, adj) {
    const st = await beginHQ(w, h, bg, real, room, adj);
    let composer = null;
    if (real) {
      try {
        // واقعي: Ambient Occlusion (GTAO) محلي من vendor، بيغمّق الأركان وملامسة الأسطح
        const [{ EffectComposer }, { RenderPass }, { GTAOPass }, { OutputPass }] = await Promise.all([
          import('three/addons/postprocessing/EffectComposer.js'), import('three/addons/postprocessing/RenderPass.js'),
          import('three/addons/postprocessing/GTAOPass.js'), import('three/addons/postprocessing/OutputPass.js')]);
        const W = Math.round(w * st.ss), H = Math.round(h * st.ss);
        composer = new EffectComposer(renderer);
        composer.setPixelRatio(1); composer.setSize(W, H);
        composer.addPass(new RenderPass(scene, camera));
        const ao = new GTAOPass(scene, camera, W, H);
        ao.updateGtaoMaterial({ radius: 0.45, distanceExponent: 1.6, thickness: 1.5, scale: 2.2, samples: 24, distanceFallOff: 1, screenSpaceRadius: false });
        ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 });
        ao.blendIntensity = 1;
        composer.addPass(ao);
        composer.addPass(new OutputPass());
      } catch (e) { composer = null; }
    }
    window.__hq = { composer: !!composer, ss: st.ss, S: typeof S !== 'undefined' ? S : null };
    if (composer) composer.render(); else renderer.render(scene, camera);
    let blob;
    const kel = adj && adj.k, tint = real && kel && kel !== 6500;
    if (st.ss > 1 || tint) {
      const c2 = document.createElement('canvas'); c2.width = w; c2.height = h;
      const g2 = c2.getContext('2d'); g2.imageSmoothingEnabled = true; g2.imageSmoothingQuality = 'high';
      g2.drawImage(renderer.domElement, 0, 0, w, h);
      if (tint) { const c = kelvinRGB(kel), n = kelvinRGB(6500), t = c.map((x, i) => 1 + (x / n[i] - 1) * 0.6), m = Math.max(...t); g2.globalCompositeOperation = 'multiply'; g2.fillStyle = 'rgb(' + t.map((x) => Math.round(255 * x / m)).join(',') + ')'; g2.fillRect(0, 0, w, h); g2.globalCompositeOperation = 'source-over'; }
      blob = await new Promise((r) => c2.toBlob(r, 'image/png'));
    } else blob = await new Promise((r) => renderer.domElement.toBlob(r, 'image/png'));
    if (composer) composer.dispose();
    endHQ(st);
    return blob;
  }
  async function recordTurntable(seconds, w, h, bg, onProgress) {
    const st = await beginHQ(w, h, bg);
    const stream = renderer.domElement.captureStream(30);
    const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm';
    const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 8e6 });
    const chunks = [];
    rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    const done = new Promise((r) => { rec.onstop = r; });
    const tgt = controls.target.clone(), p0 = camera.position.clone().sub(tgt);
    const t0 = performance.now();
    rec.start();
    await new Promise((resolve) => {
      const step = () => {
        const f = Math.min(1, (performance.now() - t0) / (seconds * 1000)), a = f * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        camera.position.set(tgt.x + p0.x * c + p0.z * s, tgt.y + p0.y, tgt.z - p0.x * s + p0.z * c);
        camera.lookAt(tgt);
        renderer.render(scene, camera);
        if (onProgress) onProgress(f);
        if (f < 1) requestAnimationFrame(step); else resolve();
      };
      step();
    });
    rec.stop();
    await done;
    camera.position.copy(tgt.clone().add(p0)); camera.lookAt(tgt);
    endHQ(st);
    return new Blob(chunks, { type: 'video/webm' });
  }

  return { on: (h) => { handlers = h; }, setSpace, setGizmo, setMode: () => {}, setGizmoScale, captureImage, recordTurntable, setParts, fit: () => lastBounds && fit(lastBounds), render, renderer, resize };
}














