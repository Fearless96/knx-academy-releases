/* =====================================================================
   KNX Academy – Installer Mode: first-person 3D building site (three.js)
   ===================================================================== */
'use strict';

const FP = { active: false };
(function () {
  const TOOLS = [
    { id: 'hand', key: '1', name: 'Hand', icon: '✋', tip: 'Operate push buttons and sensors' },
    { id: 'meter', key: '2', name: 'Multimeter', icon: '📟', tip: 'Measure bus voltage, 230 V and PE' },
    { id: 'bus', key: '3', name: 'KNX bus cable', icon: '<b class="cab-sw"></b>', cable: true, tip: 'Green J-Y(St)Y 2×2×0.8' },
    { id: 'nym3', key: '4', name: 'NYM-J 3×1.5', icon: '⬜', cable: true, tip: 'L / N / PE for lamps and valves' },
    { id: 'nym5', key: '5', name: 'NYM-J 5×1.5', icon: '⬛', cable: true, tip: 'Blind motors, DALI lamps' },
    { id: 'screw', key: '6', name: 'Screwdriver', icon: '🔧', tip: 'Open a device or the board and connect cores' },
    { id: 'item', key: '7', name: 'Item', icon: '📦', tip: 'Item taken from the van (B)' },
  ];
  const COL = { cab: 0x4f9d2d, knx: 0x2f7fd6, load: 0xf0a800 };
  let F = null;
  const T = () => window.THREE;
  const p = () => A.p;

  /* --------------------------------- life cycle --------------------------------- */
  FP.stop = () => {
    if (!F) return;
    cancelAnimationFrame(F.raf);
    window.removeEventListener('resize', F.onResize);
    if (F.onJoy) ['touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach(t => document.removeEventListener(t, F.onJoy));
    document.removeEventListener('pointerlockchange', F.onLock);
    document.removeEventListener('pointerlockerror', F.onLockErr);
    window.removeEventListener('focus', F.onFocus);
    document.removeEventListener('mousemove', F.onMouse);
    document.removeEventListener('keydown', F.onKey);
    document.removeEventListener('keyup', F.onKeyUp);
    if (document.pointerLockElement) document.exitPointerLock();
    try { F.renderer && F.renderer.dispose(); } catch (e) { /* ignore */ }
    F = null; FP.active = false;
  };
  FP.msg = (text, kind = '') => { if (!F) return; F.msg = { text, kind, t: performance.now() }; const e = document.getElementById('fpMsg'); if (e) { e.className = 'fp-msg ' + kind; e.textContent = text; e.style.opacity = 1; } };
  FP.render = () => {
    const app = document.getElementById('app');
    if (!F || !document.getElementById('fpView')) {
      FP.stop();
      app.innerHTML = '<div class="fp"><div id="fpView" class="fp-view"></div><div class="fp-cross"></div><div id="fpHint" class="fp-hint"></div><div id="fpMsg" class="fp-msg"></div><div id="fpHud"></div><div id="fpOver"></div></div>';
      init();
    }
    if (!F) return;
    F.hoverKey = null;
    document.getElementById('fpHud').innerHTML = hudHTML();
    const ov = document.getElementById('fpOver');
    ov.innerHTML = F.over ? `<div class="fp-overlay" data-sk="fpov" data-act="fpBackdrop">${overlayHTML()}</div>` : '';
    if (F.over && (F.over === 'cab' || F.over === 'dev')) requestAnimationFrame(drawWires);
    sync();
  };

  function init() {
    F = { keys: {}, tool: 'hand', item: null, pulling: null, over: null, overArg: null, hover: null, msg: null, confirm: null, meshes: { dev: {}, spot: {}, cab: null, cables: null, cablesSig: '' }, pick: [], boxes: [], last: performance.now(), loadT: 0, mapT: 0, yaw: 0, pitch: -0.05, pos: null, locked: false, drag: false };
    FP.active = true;
    if (A.mobile) F.hideMission = true;
    const host = document.getElementById('fpView');
    if (!T()) { host.innerHTML = '<div class="fp-nogl">The 3D engine could not be loaded.</div>'; return; }
    let renderer;
    try { renderer = new (T().WebGLRenderer)({ antialias: true }); } catch (e) { host.innerHTML = '<div class="fp-nogl">3D (WebGL) is not available on this computer. Please update your graphics driver or use Microsoft Edge / Chrome.</div>'; return; }
    F.renderer = renderer;
    renderer.setPixelRatio(Math.min(A.touch ? 1.5 : 2, window.devicePixelRatio || 1));
    renderer.setSize(host.clientWidth || 800, host.clientHeight || 600);
    host.appendChild(renderer.domElement);
    const THREE = T();
    F.scene = new THREE.Scene(); F.scene.background = new THREE.Color(0xcfe3f2);
    F.camera = new THREE.PerspectiveCamera(72, (host.clientWidth || 800) / (host.clientHeight || 600), 0.05, 120); F.camera.rotation.order = 'YXZ';
    F.scene.add(new THREE.HemisphereLight(0xffffff, 0x8a96a3, 0.75), new THREE.AmbientLight(0xffffff, 0.28));
    const sun = new THREE.DirectionalLight(0xffffff, 0.35); sun.position.set(5, 10, 7); F.scene.add(sun);
    F.ray = new THREE.Raycaster(); F.ray.far = 4.2;
    buildWorld();
    const util = p().inst.layout.rooms[0];
    F.pos = { x: (util.x0 + util.x1) / 2, z: (util.z0 + util.z1) / 2 + 0.8 };
    F.onResize = () => { const h = document.getElementById('fpView'); if (!h || !F) return; F.renderer.setSize(h.clientWidth, h.clientHeight); F.camera.aspect = h.clientWidth / h.clientHeight; F.camera.updateProjectionMatrix(); };
    F.onLock = () => {
      if (!F) return;
      const was = F.locked;
      F.locked = document.pointerLockElement === F.renderer.domElement;
      if (F.locked) { F.wantLock = false; F.drag = false; }
      // lost the lock without us asking (window switch, notification…) -> grab it again on the next key / click
      else if (was && !F.selfExit && (!document.hasFocus() || document.hidden)) F.wantLock = true;
      else if (was && !F.selfExit && !F.over) F.wantLock = false;   // the player pressed Esc to free the mouse
      F.selfExit = false;
      FP.render();
    };
    F.onLockErr = () => { if (F && !F.over && !A.modal) { F.wantLock = true; FP.render(); } };
    F.onFocus = () => { if (F && F.wantLock) requestLock(); };
    F.onMouse = e => { if (!F || (!F.locked && !F.drag) || F.over) return; F.yaw -= e.movementX * 0.0025; F.pitch = Math.max(-1.45, Math.min(1.45, F.pitch - e.movementY * 0.0025)); };
    F.onKey = e => onKey(e, true); F.onKeyUp = e => onKey(e, false);
    window.addEventListener('resize', F.onResize);
    document.addEventListener('pointerlockchange', F.onLock);
    document.addEventListener('pointerlockerror', F.onLockErr);
    window.addEventListener('focus', F.onFocus);
    document.addEventListener('mousemove', F.onMouse);
    document.addEventListener('keydown', F.onKey);
    document.addEventListener('keyup', F.onKeyUp);
    const cv = renderer.domElement;
    cv.addEventListener('mousedown', e => {
      if (F.over || A.modal) return;
      if (e.button === 2) { secondary(); return; }
      if (A.touch) return;
      if (!F.locked) { requestLock(true); return; }
      primary();
    });
    cv.addEventListener('mouseup', () => { if (F && !F.locked) F.drag = false; });
    cv.addEventListener('contextmenu', e => e.preventDefault());
    cv.addEventListener('touchstart', e => { if (F.over || A.modal) return; const t = e.changedTouches[0]; if (F.lookId == null) { F.lookId = t.identifier; F.lookX = t.clientX; F.lookY = t.clientY; F.lookT = performance.now(); F.lookMoved = 0; } e.preventDefault(); }, { passive: false });
    cv.addEventListener('touchmove', e => {
      for (const t of e.changedTouches) if (t.identifier === F.lookId) {
        const dx = t.clientX - F.lookX, dy = t.clientY - F.lookY; F.lookX = t.clientX; F.lookY = t.clientY; F.lookMoved += Math.abs(dx) + Math.abs(dy);
        F.yaw -= dx * 0.006; F.pitch = Math.max(-1.45, Math.min(1.45, F.pitch - dy * 0.006));
      }
      e.preventDefault();
    }, { passive: false });
    cv.addEventListener('touchend', e => { for (const t of e.changedTouches) if (t.identifier === F.lookId) { if (F.lookMoved < 8 && performance.now() - F.lookT < 300) primary(); F.lookId = null; } }, { passive: false });
    F.onJoy = e => {
      if (!F) return;
      if (e.type === 'touchstart') { const j = e.target.closest && e.target.closest('.fp-joy'); if (!j) return; const t = e.changedTouches[0], r = j.getBoundingClientRect(); F.joyId = t.identifier; F.joyC = [r.left + r.width / 2, r.top + r.height / 2]; e.preventDefault(); }
      for (const t of e.changedTouches) {
        if (t.identifier !== F.joyId) continue;
        if (e.type === 'touchend' || e.type === 'touchcancel') { F.joy = null; F.joyId = null; const k = document.querySelector('.fp-joy i'); if (k) k.style.transform = ''; continue; }
        let dx = (t.clientX - F.joyC[0]) / 48, dy = (t.clientY - F.joyC[1]) / 48; const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; }
        F.joy = { x: dx, y: dy }; const k = document.querySelector('.fp-joy i'); if (k) k.style.transform = `translate(${dx * 34}px,${dy * 34}px)`;
        e.preventDefault();
      }
    };
    ['touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach(t => document.addEventListener(t, F.onJoy, { passive: false }));
    F.raf = requestAnimationFrame(frame);
  }

  /* --------------------------------- world --------------------------------- */
  function textSprite(text, scale = 1, color = '#3b4a57') {
    const THREE = T(), c = document.createElement('canvas'); c.width = 512; c.height = 128;
    const g = c.getContext('2d'); g.font = 'bold 54px Segoe UI, Arial'; g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 64);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, opacity: 0.8 }));
    s.scale.set(2 * scale, 0.5 * scale, 1); return s;
  }
  const rotY = n => Math.atan2(n[0], n[1]);
  function buildWorld() {
    const THREE = T(), lay = p().inst.layout, sc = F.scene;
    const lam = c => new THREE.MeshLambertMaterial({ color: c });
    const floorTex = (base, tiles) => {
      const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
      g.fillStyle = base; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 2;
      if (tiles) { for (let i = 0; i <= 256; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } }
      else for (let y = 0; y < 256; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); for (let x = (y / 32 % 2) * 64; x < 256; x += 128) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 32); g.stroke(); } g.fillStyle = `rgba(90,50,10,${0.03 + (y % 64) / 1200})`; g.fillRect(0, y, 256, 32); }
      const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(ROOM_W / 1.6, ROOM_D / 1.6); return t;
    };
    const woods = ['#c9a77c', '#bfa078', '#d2b48c'];
    for (const R of lay.rooms) {
      const util = R === lay.rooms[0];
      const f = new THREE.Mesh(new THREE.PlaneGeometry(R.x1 - R.x0, R.z1 - R.z0), new THREE.MeshLambertMaterial({ map: floorTex(util ? '#aeb6bd' : woods[R.col % 3], util) }));
      f.rotation.x = -Math.PI / 2; f.position.set((R.x0 + R.x1) / 2, 0, (R.z0 + R.z1) / 2); sc.add(f);
      const lbl = textSprite(R.name, 0.9); lbl.position.set((R.x0 + R.x1) / 2, 2.25, (R.z0 + R.z1) / 2); sc.add(lbl);
    }
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(lay.w + 1, lay.d + 1), lam(0xf6f5f1)); ceil.rotation.x = Math.PI / 2; ceil.position.set(lay.w / 2, CEIL, lay.d / 2); sc.add(ceil);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), lam(0x8fb56a)); ground.rotation.x = -Math.PI / 2; ground.position.set(lay.w / 2, -0.02, lay.d / 2); sc.add(ground);
    const wallMat = lam(0xefece6), extMat = lam(0xe2ddd3);
    for (const w of lay.walls) {
      const horiz = w.z0 === w.z1, len = horiz ? w.x1 - w.x0 : w.z1 - w.z0;
      const segs = w.door ? [[0, len / 2 - 0.5, 0, CEIL], [len / 2 + 0.5, len, 0, CEIL], [len / 2 - 0.5, len / 2 + 0.5, 2.1, CEIL]] : [[0, len, 0, CEIL]];
      for (const [a, b, y0, y1] of segs) {
        const geo = horiz ? new THREE.BoxGeometry(b - a, y1 - y0, 0.15) : new THREE.BoxGeometry(0.15, y1 - y0, b - a);
        const m = new THREE.Mesh(geo, w.ext ? extMat : wallMat);
        if (horiz) m.position.set(w.x0 + (a + b) / 2, (y0 + y1) / 2, w.z0); else m.position.set(w.x0, (y0 + y1) / 2, w.z0 + (a + b) / 2);
        sc.add(m);
        if (y0 === 0) { const bb = horiz ? new THREE.BoxGeometry(b - a, 0.08, 0.19) : new THREE.BoxGeometry(0.19, 0.08, b - a); const base = new THREE.Mesh(bb, lam(0x8d8378)); base.position.set(m.position.x, 0.04, m.position.z); sc.add(base); }
        if (y0 === 0) F.boxes.push(horiz ? { x0: w.x0 + a, x1: w.x0 + b, z0: w.z0 - 0.08, z1: w.z0 + 0.08 } : { x0: w.x0 - 0.08, x1: w.x0 + 0.08, z0: w.z0 + a, z1: w.z0 + b });
      }
    }
    const glass = new THREE.MeshLambertMaterial({ color: 0x9fd3f5, emissive: 0x3a6f95, transparent: true, opacity: 0.85 });
    const rad = lam(0xfafafa);
    for (const s of p().inst.spots) {
      if (s.kind === 'window' || s.kind === 'radiator') {
        const g = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.25), glass); g.position.set(s.pos[0] - s.n[0] * 0.012, 1.55, s.pos[2] - s.n[1] * 0.012); g.rotation.y = rotY(s.n); sc.add(g);
        const fr = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.06, 0.06), lam(0xffffff)); fr.position.set(g.position.x, 0.9, g.position.z); fr.rotation.y = rotY(s.n); sc.add(fr);
      }
      if (s.kind === 'radiator') { const r = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.5, 0.08), rad); r.position.set(s.pos[0] + s.n[0] * 0.02, 0.42, s.pos[2] + s.n[1] * 0.02); r.rotation.y = rotY(s.n); sc.add(r); }
      // marker
      const kindCol = s.kind === 'cabinet' ? COL.cab : CAT[s.cat] && CAT[s.cat].kind === 'load' ? COL.load : COL.knx;
      const mat = new THREE.MeshBasicMaterial({ color: kindCol, transparent: true, opacity: 0.45, depthWrite: false });
      let geo;
      if (s.kind === 'cabinet') geo = new THREE.BoxGeometry(0.62, 0.9, 0.04);
      else if (s.kind === 'ceiling') geo = new THREE.CylinderGeometry(0.17, 0.17, 0.03, 20);
      else if (s.kind === 'window') geo = new THREE.BoxGeometry(1.3, 0.16, 0.16);
      else if (s.kind === 'radiator') geo = new THREE.BoxGeometry(0.14, 0.14, 0.14);
      else geo = new THREE.BoxGeometry(0.12, 0.12, 0.03);
      const m = new THREE.Mesh(geo, mat); m.position.set(...s.pos); if (s.kind !== 'ceiling') m.rotation.y = rotY(s.n);
      m.userData = { type: 'spot', id: s.id }; sc.add(m); F.meshes.spot[s.id] = m; F.pick.push(m);
    }
  }
  function devMesh(d, s) {
    const THREE = T(), c = CAT[d.cat], g = new THREE.Group(), lam = (col, em) => new THREE.MeshLambertMaterial({ color: col, emissive: em || 0x000000 });
    const add = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.userData = { type: 'dev', id: d.id }; g.add(m); return m; };
    const k = fieldKind(d.cat);
    if (k === 'wall' || k === 'outside') {
      if (c.model === 'panel') { add(new THREE.BoxGeometry(0.2, 0.13, 0.02), lam(0x222831)); add(new THREE.PlaneGeometry(0.18, 0.11), lam(0x1d4f7a, 0x16405f), 0, 0, 0.011); }
      else if (c.model === 'weather') { add(new THREE.BoxGeometry(0.16, 0.08, 0.16), lam(0xf2f2f2), 0, 0, 0.08); add(new THREE.CylinderGeometry(0.01, 0.01, 0.12, 6), lam(0x999999), 0, 0.1, 0.08); }
      else if (c.model === 'pir') { add(new THREE.BoxGeometry(0.09, 0.12, 0.06), lam(0xf2f2f2)); add(new THREE.SphereGeometry(0.035, 12, 8), lam(0xdddddd), 0, -0.02, 0.035); }
      else {
        add(new THREE.BoxGeometry(0.088, 0.088, 0.014), lam(c.model === 'glass' ? 0x1e1e1e : 0xfbfbfb));
        if (c.app === 'button') { const n = Math.min(4, c.ch / 2 | 0 || 1); for (let i = 0; i < n; i++) add(new THREE.BoxGeometry(0.07, 0.002, 0.003), lam(c.model === 'glass' ? 0x5fd3ff : 0xbcbcbc, c.model === 'glass' ? 0x2a8fbf : 0), 0, -0.03 + i * 0.06 / Math.max(1, n - 1 || 1), 0.008); }
        else add(new THREE.PlaneGeometry(0.05, 0.03), lam(0x26323d, 0x0d3a20), 0, 0.012, 0.008);
      }
      g.rotation.y = rotY(s.n);
    } else if (k === 'ceiling') {
      if (c.model === 'ceiling') add(new THREE.CylinderGeometry(0.06, 0.07, 0.04, 16), lam(0xffffff));
      else if (c.load === 'dali') { const m = add(new THREE.BoxGeometry(0.6, 0.025, 0.6), lam(0xffffff)); m.userData.lamp = true; }
      else { const m = add(new THREE.CylinderGeometry(0.17, 0.12, 0.07, 20), lam(0xffffff)); m.userData.lamp = true; }
      g.userData.light = null;
    } else if (k === 'window') {
      add(new THREE.BoxGeometry(1.32, 0.14, 0.14), lam(0xd5d8dc));
      const slat = add(new THREE.BoxGeometry(1.22, 1, 0.02), lam(0xb8c0c8)); slat.userData.blind = true; slat.position.y = -0.07; slat.scale.y = 0.02;
      g.rotation.y = rotY(s.n);
    } else if (k === 'radiator') { const m = add(new THREE.CylinderGeometry(0.03, 0.03, 0.07, 12), lam(0xffffff)); m.userData.valve = true; m.position.set(s.n[0] * 0.03, 0.02, s.n[1] * 0.03); }
    g.position.set(...s.pos);
    return g;
  }
  function cabMesh(cab, s) {
    const THREE = T(), g = new THREE.Group(), h = 0.35 + 0.2 * cab.rows;
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.6, h, 0.13), new THREE.MeshLambertMaterial({ color: 0xf1f1f1 })); box.position.z = 0.065; box.userData = { type: 'cab', id: cab.id }; g.add(box);
    const door = new THREE.Mesh(new THREE.PlaneGeometry(0.52, h - 0.08), new THREE.MeshLambertMaterial({ color: 0xdfe3e6 })); door.position.z = 0.132; door.userData = { type: 'cab', id: cab.id }; g.add(door);
    for (let r = 0; r < cab.rows; r++) { const win = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.08), new THREE.MeshLambertMaterial({ color: 0x55606a })); win.position.set(0, h / 2 - 0.15 - r * 0.2, 0.134); win.userData = { type: 'cab', id: cab.id }; g.add(win); }
    g.position.set(...s.pos); g.rotation.y = rotY(s.n); return g;
  }
  function sync() {
    if (!F || !F.scene) return;
    const THREE = T(), P0 = p();
    for (const s of P0.inst.spots) {
      if (s.kind === 'cabinet') continue;
      const d = P.dev(P0, s.dev), mounted = d && d.inst.st === 'mounted';
      let m = F.meshes.dev[s.dev];
      if (mounted && !m) { m = F.meshes.dev[s.dev] = devMesh(d, s); F.scene.add(m); m.traverse(o => { if (o.isMesh) F.pick.push(o); }); }
      if (!mounted && m) { F.scene.remove(m); F.pick = F.pick.filter(o => !m.children.includes(o)); if (m.userData.light) F.scene.remove(m.userData.light); delete F.meshes.dev[s.dev]; }
      F.meshes.spot[s.id].visible = !mounted;
    }
    const cab = IN.cab(P0), cs = IN.spot(P0, 'spot_cab1');
    const sig = cab.rows;
    if (F.meshes.cabSig !== sig) {
      if (F.meshes.cab) { F.scene.remove(F.meshes.cab); F.pick = F.pick.filter(o => !F.meshes.cab.children.includes(o)); F.meshes.cab = null; }
      if (cab.rows) { F.meshes.cab = cabMesh(cab, cs); F.scene.add(F.meshes.cab); F.meshes.cab.children.forEach(o => F.pick.push(o)); }
      F.meshes.cabSig = sig;
    }
    F.meshes.spot.spot_cab1.visible = !cab.rows;
    const csig = P0.inst.cables.map(c => c.id + c.type).join(',');
    if (csig !== F.meshes.cablesSig) {
      if (F.meshes.cables) F.scene.remove(F.meshes.cables);
      const grp = new THREE.Group();
      P0.inst.cables.forEach((c, i) => {
        const a = IN.locPos(P0, c.a), b = IN.locPos(P0, c.b), y = CEIL - 0.03 - (i % 12) * 0.008;
        const pts = [[a[0], a[1], a[2]], [a[0], y, a[2]], [b[0], y, a[2]], [b[0], y, b[2]], [b[0], b[1], b[2]]].map(v => new THREE.Vector3(...v));
        grp.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: CABLES[c.type].group === 'bus' ? 0x2f9e44 : c.type === 'nym5' ? 0x7d7d7d : 0xbdbdbd })));
      });
      F.scene.add(grp); F.meshes.cables = grp; F.meshes.cablesSig = csig;
    }
    updateLoads();
  }
  function updateLoads() {
    const THREE = T(), P0 = p(), s = new BusSim(P0, 'real', P0.rt);
    let lights = 0;
    for (const id in F.meshes.dev) {
      const g = F.meshes.dev[id], d = P.dev(P0, id); if (!d) continue;
      const c = CAT[d.cat]; if (c.kind !== 'load') continue;
      const ls = s.loadState(d), v = (ls.v || 0) / 100;
      g.traverse(o => {
        if (o.userData.lamp) { o.material.emissive.setRGB(v * 1.0, v * 0.9, v * 0.55); }
        if (o.userData.blind) { const h = Math.max(0.02, v * 1.25); o.scale.y = h; o.position.y = -0.07 - h / 2; }
        if (o.userData.valve) o.material.emissive.setRGB(v * 0.8, v * 0.2, 0);
      });
      if (c.load === 'lamp' || c.load === 'dim' || c.load === 'dali') {
        if (!g.userData.light && lights < 10) { const L = new THREE.PointLight(0xffe9b8, 0, 7, 1.6); L.position.set(g.position.x, CEIL - 0.25, g.position.z); F.scene.add(L); g.userData.light = L; }
        if (g.userData.light) { g.userData.light.intensity = v * 1.1; lights++; }
      }
    }
  }

  /* --------------------------------- loop --------------------------------- */
  const blocked = (x, z) => F.boxes.some(b => x > b.x0 - 0.28 && x < b.x1 + 0.28 && z > b.z0 - 0.28 && z < b.z1 + 0.28);
  function frame(t) {
    if (!F) return;
    F.raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (t - F.last) / 1000); F.last = t;
    if (!F.over && !A.modal) {
      const k = F.keys, sp = (k.ShiftLeft || k.ShiftRight ? 4.2 : 2.4) * dt;
      let fx = 0, fz = 0;
      if (k.KeyW || k.ArrowUp) fz -= 1; if (k.KeyS || k.ArrowDown) fz += 1; if (k.KeyA) fx -= 1; if (k.KeyD) fx += 1;
      if (F.joy && Math.hypot(F.joy.x, F.joy.y) > 0.15) { fx += F.joy.x; fz += F.joy.y; }
      if (k.ArrowLeft) F.yaw += 1.8 * dt; if (k.ArrowRight) F.yaw -= 1.8 * dt;
      if (fx || fz) {
        const sn = Math.sin(F.yaw), cs = Math.cos(F.yaw), l = Math.hypot(fx, fz);
        const dx = (fx * cs + fz * sn) / l * sp, dz = (-fx * sn + fz * cs) / l * sp;
        if (!blocked(F.pos.x + dx, F.pos.z)) F.pos.x += dx;
        if (!blocked(F.pos.x, F.pos.z + dz)) F.pos.z += dz;
      }
    }
    F.camera.position.set(F.pos.x, 1.65, F.pos.z); F.camera.rotation.set(F.pitch, F.yaw, 0);
    // hover
    F.ray.setFromCamera({ x: 0, y: 0 }, F.camera);
    const hit = F.ray.intersectObjects(F.pick.filter(o => o.visible !== false && (!o.parent || o.parent.visible !== false)), false)[0];
    const hv = hit ? hit.object.userData : null, key = hv ? hv.type + hv.id : '';
    if (key !== F.hoverKey) { F.hoverKey = key; F.hover = hv; const e = document.getElementById('fpHint'); if (e) e.innerHTML = hintHTML(); }
    // pulling line
    if (F.pulling) {
      const THREE = T(), a = IN.locPos(p(), F.pulling);
      if (!F.pullLine) { F.pullLine = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineDashedMaterial({ color: CABLES[F.pullType].group === 'bus' ? 0x2f9e44 : 0x999999, dashSize: 0.1, gapSize: 0.06 })); F.scene.add(F.pullLine); }
      F.pullLine.geometry.setFromPoints([new THREE.Vector3(...a), new THREE.Vector3(a[0], CEIL - 0.05, a[2]), new THREE.Vector3(F.pos.x, CEIL - 0.05, F.pos.z), new THREE.Vector3(F.pos.x, 1.1, F.pos.z)]); F.pullLine.computeLineDistances();
    } else if (F.pullLine) { F.scene.remove(F.pullLine); F.pullLine = null; }
    if (t - F.loadT > 300) { F.loadT = t; updateLoads(); }
    if (t - F.mapT > 120) { F.mapT = t; drawMap(); if (F.msg && t - F.msg.t > 9000) { const e = document.getElementById('fpMsg'); if (e) e.style.opacity = 0; } }
    F.renderer.render(F.scene, F.camera);
  }
  function drawMap() {
    const cv = document.getElementById('fpMap'); if (!cv) return;
    const g = cv.getContext('2d'), lay = p().inst.layout, s = Math.min((cv.width - 16) / lay.w, (cv.height - 16) / lay.d), o = 8;
    g.clearRect(0, 0, cv.width, cv.height); g.fillStyle = 'rgba(20,28,36,.72)'; g.fillRect(0, 0, cv.width, cv.height);
    for (const R of lay.rooms) { g.fillStyle = R === lay.rooms[0] ? '#59656f' : '#3e4a55'; g.fillRect(o + R.x0 * s + 1, o + R.z0 * s + 1, (R.x1 - R.x0) * s - 2, (R.z1 - R.z0) * s - 2); }
    g.font = '9px Segoe UI'; g.fillStyle = '#c9d3dc'; for (const R of lay.rooms) g.fillText(R.name.slice(0, 12), o + R.x0 * s + 4, o + R.z0 * s + 11);
    for (const sp of p().inst.spots) {
      const d = sp.dev && P.dev(p(), sp.dev), done = sp.kind === 'cabinet' ? IN.cab(p()).rows > 0 : d && d.inst.st === 'mounted';
      g.fillStyle = done ? '#6ccf4f' : sp.kind === 'cabinet' ? '#9be07a' : (CAT[sp.cat] || {}).kind === 'load' ? '#ffc94a' : '#6fb2ff';
      g.fillRect(o + sp.pos[0] * s - 2, o + sp.pos[2] * s - 2, 4, 4);
    }
    const x = o + F.pos.x * s, z = o + F.pos.z * s;
    g.save(); g.translate(x, z); g.rotate(-F.yaw); g.fillStyle = '#ff5a4f'; g.beginPath(); g.moveTo(0, -7); g.lineTo(5, 5); g.lineTo(-5, 5); g.closePath(); g.fill(); g.restore();
  }

  /* -------------------------------- input -------------------------------- */
  function onKey(e, down) {
    if (!F || A.screen !== 'fp') return;
    const typing = /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '');
    if (typing) return;
    F.keys[e.code] = down;
    if (!down) return;
    if (A.modal) return;
    if (F.wantLock && !F.locked && !F.over && e.code !== 'Escape') requestLock();
    if (e.code === 'Tab') { e.preventDefault(); openOver(F.over === 'order' ? null : 'order'); return; }
    if (e.code === 'Escape') { if (F.over) { openOver(null); } else if (F.pulling) { F.pulling = null; FP.msg('Cable pulling cancelled.'); } else if (A.pend) { A.pend = null; FP.render(); } return; }
    if (F.over && e.code === 'KeyF' && (F.over === 'dev' || F.over === 'cab' || F.over === 'op')) { openOver(null); return; }
    if (F.over && e.code !== 'KeyB') return;
    if (e.code === 'KeyB') { openOver(F.over === 'van' ? null : 'van'); return; }
    const t = TOOLS.find(x => 'Digit' + x.key === e.code);
    if (t) { if (t.id === 'item' && !F.item) { FP.msg('No item in your hand – open the van with B.'); return; } F.tool = t.id; if (!TOOLS.find(x => x.id === t.id).cable) F.pulling = null; FP.render(); return; }
    if (e.code === 'KeyE') primary();
    if (e.code === 'KeyQ') secondary();
    if (e.code === 'KeyF') { const h = F.hover; if (h && h.type === 'dev') openOver('dev', h.id); else if (h && h.type === 'cab') openOver('cab'); }
    if (e.code === 'KeyM') { F.hideMission = !F.hideMission; FP.render(); }
  }
  function openOver(kind, arg) {
    if (!F) return;
    const closing = !kind && F.over;
    F.over = kind; F.overArg = arg; A.pend = null;
    if (kind && document.pointerLockElement) { F.selfExit = true; document.exitPointerLock(); }
    FP.render();
    if (closing) { F.wantLock = true; requestLock(); }   // back to first person straight away
  }
  /* (re)grab the mouse. Works inside a click or key press (browser rule); otherwise it is retried on the next one. */
  function requestLock(fromClick) {
    if (A.touch) return;   // phones / tablets: swipe to look, no mouse lock
    if (!F || !F.renderer || F.over || A.modal || F.locked || A.screen !== 'fp') return;
    const cv = F.renderer.domElement;
    try {
      const r = cv.requestPointerLock();
      if (r && r.catch) r.catch(() => { if (F) { F.wantLock = true; if (fromClick) F.drag = true; FP.render(); } });
    } catch (x) { F.wantLock = true; if (fromClick) F.drag = true; }
  }
  FP.requestLock = requestLock;
  function after(errText, okText) {
    if (errText) { A.mistakes++; FP.msg('✗ ' + errText, 'err'); }
    else if (okText) FP.msg('✓ ' + okText, 'ok');
    commit();
  }
  function primary() {
    const h = F.hover, P0 = p();
    if (!h) { if (F.pulling) FP.msg('Aim at a device or the distribution board to end the cable.'); return; }
    const tool = TOOLS.find(x => x.id === F.tool);
    if (h.type === 'spot') {
      const s = IN.spot(P0, h.id);
      if (F.tool !== 'item' || !F.item) { FP.msg(s.kind === 'cabinet' ? `This spot needs a distribution board (${IN.cab(P0).need}+ rows). Open the van (B).` : `This spot needs: ${CAT[s.cat].name}. Take it from the van (B).`); return; }
      if (s.kind === 'cabinet') {
        if (F.item.cab == null) { after(`A ${F.item.cat ? CAT[F.item.cat].name : 'device'} does not belong here – this spot is for the distribution board.`); return; }
        const e = IN.mountCab(P0, 'cab1', F.item.cab); if (!e) { F.item = null; F.tool = 'hand'; }
        after(e, `Distribution board (${IN.cab(P0).rows} rows) mounted. Open it with F to mount DIN rails.`); return;
      }
      if (!F.item.cat || F.item.cat !== s.cat) { after(`Wrong product: this spot needs "${CAT[s.cat].name}"${F.item.cat ? `, you are holding "${CAT[F.item.cat].name}"` : ''}.`); return; }
      const e = IN.mount(P0, s.id, s.dev);
      if (!e && !IN.fieldDevs(P0).some(d => d.cat === F.item.cat && d.inst.st === 'van')) { F.item = null; F.tool = 'hand'; }
      after(e, `${CAT[s.cat].name} mounted.`); return;
    }
    const loc = h.type === 'cab' ? 'cab:cab1' : 'dev:' + h.id;
    if (tool.cable) {
      if (!F.pulling) { F.pulling = loc; F.pullType = F.tool; FP.msg(`${CABLES[F.tool].short}: start at ${IN.locName(P0, loc)}. Walk to the other end and press E (Esc cancels).`); return; }
      if (F.pulling === loc) { FP.msg('That is where the cable starts. Go to the other end.'); return; }
      const e = IN.pull(P0, F.pullType, F.pulling, loc); const c = P0.inst.cables[P0.inst.cables.length - 1];
      F.pulling = null;
      after(e, `${CABLES[c.type].short} pulled (${c.len} m). Now connect the cores at both ends (screwdriver / F).`); return;
    }
    if (F.tool === 'meter') {
      if (h.type === 'cab') { const w = analyzeWiring(P0); FP.msg(`Mains feed: L–N 230 V AC, L–PE 230 V AC\n${w.errors.length ? '✗ ' + w.errors[0] : 'RCD: OK – no fault current'}`, w.errors.length ? 'err' : 'ok'); return; }
      const m = IN.measure(P0, h.id); if (m.ok) A.seen.add('meas:' + h.id);
      FP.msg(`📟 ${P.dev(P0, h.id).name}\n${m.text}`, m.ok ? 'ok' : 'err'); commit(); return;
    }
    if (F.tool === 'screw' || h.type === 'cab') { openOver(h.type === 'cab' ? 'cab' : 'dev', h.id); return; }
    if (F.tool === 'hand' || F.tool === 'item') {
      const d = P.dev(P0, h.id), c = CAT[d.cat];
      if (c.app === 'button' || c.app === 'presence' || c.app === 'rtc' || c.app === 'weather' || c.app === 'aq') { openOver('op', h.id); return; }
      FP.msg(`${d.name}: nothing to operate. Use the screwdriver (6) to connect it, the multimeter (2) to measure.`);
    }
  }
  function secondary() {
    const h = F.hover, P0 = p();
    if (F.pulling) { F.pulling = null; FP.msg('Cable pulling cancelled.'); return; }
    if (!h || h.type === 'spot') return;
    const key = h.type + h.id;
    if (!F.confirm || F.confirm.key !== key || performance.now() - F.confirm.t > 2500) { F.confirm = { key, t: performance.now() }; FP.msg(h.type === 'cab' ? 'Press Q again to remove the distribution board.' : `Press Q again to remove "${P.dev(P0, h.id).name}" (its cables are removed too).`, 'warn'); return; }
    F.confirm = null;
    if (h.type === 'cab') after(IN.unmountCab(P0, 'cab1'), 'Distribution board removed.');
    else after(IN.unmount(P0, h.id), 'Device removed and put back in the van.');
  }
  FP.term = a => {
    if (!A.pend) { A.pend = a; FP.render(); return; }
    if (A.pend === a) { A.pend = null; FP.render(); return; }
    const x = A.pend; A.pend = null;
    const P0 = p(), before = analyzeWiring(P0).errors.length;
    const e = IN.connect(P0, x, a, A.wireColor);
    if (e) { FP.msg(e, 'warn'); FP.render(); return; }
    const w = analyzeWiring(P0);
    if (w.errors.length > before) { A.mistakes++; FP.msg('✗ ' + w.errors[w.errors.length - 1], 'err'); }
    else if (P0.wires[P0.wires.length - 1].bad) FP.msg('⚠ ' + (w.warnings[w.warnings.length - 1] || 'Check this connection.'), 'warn');
    commit();
  };

  /* --------------------------------- HUD --------------------------------- */
  function hintHTML() {
    const h = F && F.hover; if (!h) return F && F.pulling ? `<b>${CABLES[F.pullType].short}</b> from ${E(IN.locName(p(), F.pulling))} – aim at the other end, E` : '';
    const P0 = p();
    if (h.type === 'spot') { const s = IN.spot(P0, h.id); if (s.kind === 'cabinet') return `<b>Spot: distribution board</b> (min. ${IN.cab(P0).need} rows)<br>${F.item && F.item.cab ? 'E: mount' : 'Take a board from the van (B)'}`; const ok = F.tool === 'item' && F.item && F.item.cat === s.cat; return `<b>Spot: ${E(CAT[s.cat].name)}</b><br>${E(P.dev(P0, s.dev).name)}<br>${ok ? 'E: mount' : 'Take it from the van (B)'}`; }
    if (h.type === 'cab') { const c = IN.cab(P0); return `<b>Distribution board</b> ${c.rows} rows<br>F: open · ${F.tool === 'meter' ? 'E: measure' : TOOLS.find(t => t.id === F.tool).cable ? (F.pulling ? 'E: end cable here' : 'E: start cable here') : 'E: open'} · Q: remove`; }
    const d = P.dev(P0, h.id); if (!d) return '';
    const tool = TOOLS.find(t => t.id === F.tool), cab = IN.endsAt(P0, 'dev:' + d.id).length;
    const act = tool.cable ? (F.pulling ? 'E: end cable here' : 'E: start cable here') : F.tool === 'meter' ? 'E: measure' : F.tool === 'screw' ? 'E: open & connect' : ['button', 'presence', 'rtc', 'weather', 'aq'].includes(CAT[d.cat].app) ? 'E: operate' : 'F: open';
    return `<b>${E(d.name)}</b><br><span>${E(CAT[d.cat].name)} · ${cab} cable${cab === 1 ? '' : 's'}</span><br>${act} · F: terminals · Q: remove`;
  }
  function freePanel() {
    const P0 = p(), cab = IN.cab(P0), w = analyzeWiring(P0);
    const din = IN.dinDevs(P0), fld = IN.fieldDevs(P0), bus = P0.devices.filter(d => CAT[d.cat].bus);
    const row = (ok, t) => `<div class="fp-o ${ok ? 'ok' : ''}"><span class="ck">${ok ? '✓' : ''}</span><div style="flex:1">${t}</div></div>`;
    const powered = bus.filter(d => w.dev[d.id] && w.dev[d.id].bus === 'ok').length;
    const issues = [...w.errors.map(e => '⛔ ' + E(e)), ...w.warnings.map(e => '⚠ ' + E(e))];
    const body = row(cab.rows >= cab.need, `Distribution board: ${cab.rows ? `${cab.rows} row${cab.rows > 1 ? 's' : ''}` : 'not mounted'} (needed: ${cab.need})`) +
      row(cab.rows && cab.rails.filter(Boolean).length >= cab.rows, `DIN rails: ${cab.rails.filter(Boolean).length} / ${cab.rows || cab.need}`) +
      row(din.every(d => d.inst.st === 'rail'), `DIN devices on the rails: ${din.filter(d => d.inst.st === 'rail').length} / ${din.length}`) +
      row(fld.every(d => d.inst.st === 'mounted'), `Field devices mounted: ${fld.filter(d => d.inst.st === 'mounted').length} / ${fld.length}`) +
      row(P0.inst.cables.length > 0, `Cables pulled: ${P0.inst.cables.length}`) +
      row(bus.length && powered === bus.length, `KNX devices with bus voltage: ${powered} / ${bus.length}`) +
      row(!issues.length && P0.wires.length > 0, issues.length ? `${issues.length} wiring problem${issues.length > 1 ? 's' : ''}:<div class="how">${issues.slice(0, 4).join('<br>')}${issues.length > 4 ? '<br>…' : ''}</div>` : 'No wiring errors or warnings') +
      `<p style="font-size:11.5px;color:var(--tx3);margin:6px 0 0">Functions work in 3D when the devices are programmed in the project (Commissioning in the ETS view).</p>`;
    if (F.hideMission) return `<div class="fp-mission small" data-act="fpMission"><b>3D installation – ${E(P0.name)}</b> ▼ (M)</div>`;
    return `<div class="fp-mission"><div class="fp-mh" data-act="fpMission"><b>3D installation – ${E(P0.name)}</b><span>Free practice ▲</span></div><div class="fp-mb" data-sk="fpm">${body}</div><div class="fp-mf"><button class="btn sm" data-act="fpOver" data-arg="order">📋 Project (Tab)</button><button class="btn sm" data-act="fpOver" data-arg="van">🚐 Van (B)</button><button class="btn sm" data-act="fpResetDlg">↺ Start over</button><span style="flex:1"></span><button class="btn sm pri" data-act="fpToEts">Back to ETS view</button></div></div>`;
  }
  function hudHTML() {
    if (!A.level) return freePanel() + hudCommon();
    const P0 = p(), L = A.lvData, lv = A.level;
    const done = A.objDone.filter(Boolean).length;
    const objs = L.O.map((o, i) => { const ok = A.objDone[i], show = (lv.guided || A.revealed.has(i)) && o.how && !ok; return `<div class="fp-o ${ok ? 'ok' : ''}"><span class="ck">${ok ? '✓' : ''}</span><div style="flex:1">${E(o.t)}${show ? `<div class="how">${o.how}</div>` : ''}</div>${o.how && !ok && !show ? `<span class="q" data-act="reveal" data-arg="${i}" title="Show how (counts as hint)">?</span>` : ''}</div>`; }).join('');
    const faults = L.faults && A.revealed.has('f') ? `<div class="how">${L.faults.map(f => '• ' + E(f)).join('<br>')}</div>` : '';
    const mission = F.hideMission ? `<div class="fp-mission small" data-act="fpMission"><b>${E(lv.title)}</b> · ${done}/${L.O.length} ▼ (M)</div>` :
      `<div class="fp-mission"><div class="fp-mh" data-act="fpMission"><b>${E(lv.title)}</b><span>${done}/${L.O.length} ▲</span></div><div class="fp-mb" data-sk="fpm">${objs}${faults}</div><div class="fp-mf"><button class="btn sm" data-act="fpOver" data-arg="order">📋 Order (Tab)</button><button class="btn sm" data-act="fpOver" data-arg="van">🚐 Van (B)</button><button class="btn sm" data-act="hint">💡 Hint</button><button class="btn sm" data-act="lesson" data-arg="${lv.chapter.lesson}">📖</button><button class="btn sm" data-act="restartLevel">↺</button><button class="btn sm" data-act="goHome">Exit</button></div></div>`;
    return mission + hudCommon();
  }
  function hudCommon() {
    const P0 = p();
    const bar = TOOLS.map(t => { const lbl = t.id === 'item' ? (F.item ? (F.item.cab != null ? `Board ${F.item.cab} rows` : CAT[F.item.cat].name) : 'empty') : t.name; return `<div class="fp-slot ${F.tool === t.id ? 'on' : ''} ${t.id === 'item' && !F.item ? 'dim' : ''}" data-act="fpTool" data-arg="${t.id}" title="${E(t.tip)}"><i>${t.key}</i><span class="ic">${t.icon}</span><span class="nm">${E(lbl)}</span></div>`; }).join('');
    const touchUI = A.touch && !F.over && !A.modal ? `<div class="fp-joy"><i></i></div><div class="fp-tbtns"><button data-act="fpKey" data-arg="KeyE" class="pri">E<small>Use</small></button><button data-act="fpKey" data-arg="KeyF">F<small>Open</small></button><button data-act="fpKey" data-arg="KeyQ">Q<small>Remove</small></button><button data-act="fpKey" data-arg="KeyB">🚐<small>Van</small></button><button data-act="fpKey" data-arg="Tab">📋<small>${A.level ? 'Order' : 'Project'}</small></button><button data-act="fpKey" data-arg="KeyM">☰<small>Tasks</small></button></div>` : '';
    if (A.touch) return `<canvas id="fpMap" class="fp-map" width="210" height="190"></canvas><div class="fp-bar">${bar}</div>${F.pulling ? `<div class="fp-pull">🔌 ${CABLES[F.pullType].short} from ${E(IN.locName(P0, F.pulling))} – tap E at the other end</div>` : ''}${touchUI}`;
    const click = !F.locked && !F.over && !A.modal && F.wantLock ? `<div class="fp-click small">Press any key (e.g. <b>W</b>) or click to continue in first person</div>` : !F.locked && !F.over && !A.modal ? `<div class="fp-click"><b>Click into the view</b> to look around · <b>WASD</b> walk (Shift = faster) · <b>E</b> use tool · <b>F</b> open terminals · <b>Q</b> remove · <b>B</b> van · <b>Tab</b> order · <b>1–7</b> tools · <b>Esc</b> release mouse</div>` : '';
    return `<canvas id="fpMap" class="fp-map" width="210" height="190"></canvas><div class="fp-bar">${bar}</div>${F.pulling ? `<div class="fp-pull">🔌 Pulling ${CABLES[F.pullType].short} from ${E(IN.locName(P0, F.pulling))} – E at the other end, Esc cancels</div>` : ''}${click}`;
  }

  /* ------------------------------- overlays ------------------------------- */
  const panel = (title, body, wide) => `<div class="fp-panel ${wide ? 'wide' : ''}"><div class="fp-ph"><b>${title}</b><span style="flex:1"></span><button class="btn sm" data-act="fpOver" data-arg="">✕ Close (Esc)</button></div><div class="fp-pb">${body}</div></div>`;
  function overlayHTML() {
    if (F.over === 'van') return vanHTML();
    if (F.over === 'order') return orderHTML();
    if (F.over === 'cab') return cabHTML();
    if (F.over === 'dev') return devHTML(F.overArg);
    if (F.over === 'op') { const d = P.dev(p(), F.overArg); return panel(`Operate: ${E(d.name)}`, `<div style="min-width:320px">${simDevHTML(d, new BusSim(p(), 'real', p().rt))}</div><p style="font-size:12px;color:var(--tx3)">Devices behave exactly as wired and programmed. Watch the lamps in the room!</p>`); }
    return '';
  }
  function vanHTML() {
    const P0 = p(), cab = IN.cab(P0), cnt = {};
    for (const d of IN.fieldDevs(P0)) if (d.inst.st === 'van') cnt[d.cat] = (cnt[d.cat] || 0) + 1;
    const din = IN.dinDevs(P0).filter(d => d.inst.st === 'van');
    const icon = c => CAT[c].kind === 'load' ? 'load' : CAT[c].kind === 'sensor' ? 'sensor' : 'system';
    let h = '';
    if (!cab.rows) h += `<div class="sec">Distribution boards (order: min. ${cab.need} rows)</div><div class="fp-grid">${CAB_SIZES.map(r => `<div class="cat-i" data-act="fpTakeCab" data-arg="${r}"><div class="ci">${ic('dist')}</div><div class="cn"><div>Distribution board ${r}-row</div><div class="co">${r * RAIL_TE} TE · ${r * 3 + 3} kg</div></div></div>`).join('')}</div>`;
    h += `<div class="sec">Field devices & loads</div>${Object.keys(cnt).length ? `<div class="fp-grid">${Object.entries(cnt).map(([c, n]) => `<div class="cat-i ${F.item && F.item.cat === c ? 'sel' : ''}" data-act="fpTake" data-arg="${c}"><div class="ci">${ic(icon(c))}</div><div class="cn"><div>${n}× ${E(CAT[c].name)}</div><div class="co">${E(CAT[c].order)} · ${E(CAT[c].group)}</div></div></div>`).join('')}</div>` : '<p>All field devices are mounted.</p>'}`;
    h += `<div class="sec">DIN-rail devices (snap them on inside the board – F)</div>${din.length ? din.map(d => `<span class="chip">${E(d.name)} · ${IN.te(d)} TE</span>`).join(' ') : '<p>All DIN devices are in the board.</p>'}`;
    h += `<div class="sec">Cables & tools (always available)</div><p>${Object.values(CABLES).map(c => `<span class="chip" style="border-color:${c.css}">${c.name}</span>`).join(' ')} · multimeter · screwdriver</p>`;
    return panel('🚐 Van – material for this order', h, true);
  }
  function orderHTML() {
    const P0 = p(), lay = P0.inst.layout, L = A.lvData;
    const rows = lay.rooms.map(R => { const ds = P0.inst.spots.filter(sp => sp.room === R.id && sp.dev).map(sp => P.dev(P0, sp.dev)).filter(Boolean); if (!ds.length) return ''; return `<tr><td><b>${E(R.name)}</b></td><td>${ds.map(d => `<span class="chip ${d.inst.st === 'mounted' ? 's' : ''}">${d.inst.st === 'mounted' ? '✓ ' : ''}${E(CAT[d.cat].name)}</span>`).join(' ')}</td></tr>`; }).join('');
    const cab = IN.cab(P0);
    const din = IN.dinDevs(P0).map(d => `<span class="chip ${d.inst.st === 'rail' ? 's' : ''}">${d.inst.st === 'rail' ? '✓ ' : ''}${E(d.name)} (${IN.te(d)} TE)</span>`).join(' ');
    if (!A.level) return panel(`📋 Project – ${E(P0.name)}`, `<p>Install the project as it was planned in the ETS view. Changes you make there (new rooms or devices) appear here the next time you open the 3D view.</p><div class="sec">Field installation</div><table class="grid">${rows || '<tr><td>No field devices in the project yet.</td></tr>'}</table><div class="sec">Distribution board – min. ${cab.need} row${cab.need > 1 ? 's' : ''} (${RAIL_TE} TE per row)</div><p>${din || 'No DIN-rail devices in the project yet.'}</p>`, true);
    const fn = L.S ? L.S.funcs.map(f => `<li>${E(fnText(f))}</li>`).join('') : '';
    return panel(`📋 Customer order – ${E(P0.name.replace('Project ', ''))}`, `<p>${E(L.brief)}</p><div class="sec">Field installation</div><table class="grid">${rows}</table><div class="sec">Distribution board – min. ${cab.need} row${cab.need > 1 ? 's' : ''} (${RAIL_TE} TE per row)</div><p>${din}</p><div class="sec">Functions the customer will test</div><ul style="font-size:12.5px">${fn}</ul><div class="sec">Tasks A–Z</div>${L.O.map((o, i) => `<div class="fp-o ${A.objDone[i] ? 'ok' : ''}"><span class="ck">${A.objDone[i] ? '✓' : ''}</span>${E(o.t)}</div>`).join('')}`, true);
  }
  function cableEndHTML(e) {
    const P0 = p(), c = e.cable, other = e.end === 'a' ? c.b : c.a;
    const dmg = c.damaged ? `<div class="badge err">damaged</div>` : '';
    return `<div class="mod field fp-cend" style="width:${CORES[c.type].length * 30 + 34}px;border-color:${CABLES[c.type].css}"><div class="trow">${CORES[c.type].map(core => termHTML(IN.coreNode(c.id, e.end, '').slice(0, -1), core)).join('')}</div><div class="mlabel">${E(CABLES[c.type].short)}<br><span style="font-weight:400">⟶ ${E(IN.locName(P0, other))}</span></div>${dmg}<div class="mctl"><button class="btn sm dang" data-act="fpCut" data-arg="${c.id}" title="Remove this cable completely">✂ remove</button></div></div>`;
  }
  const colourBar = () => `<div class="cabbar"><b>Single-core wire:</b><div class="swatches">${Object.entries(WIRE_COLORS).map(([k, c]) => `<div class="swatch ${A.wireColor === k ? 'on' : ''}" style="background:${c.css}" title="${c.label}" data-act="wireColor" data-arg="${k}"></div>`).join('')}</div><span style="font-size:12px">${WIRE_COLORS[A.wireColor].label}</span><span style="flex:1"></span><span style="font-size:12px;color:var(--tx3)">${A.touch ? 'Tap' : 'Click'} a terminal or core end, then a second one. Cores keep their own colour. ${A.touch ? 'Tap' : 'Click'} a wire or a terminal to remove a wire.</span></div>${pendWiresHTML()}`;
  function cabHTML() {
    const P0 = p(), cab = IN.cab(P0), w = analyzeWiring(P0);
    if (!cab.rows) return panel('Distribution board', `<p>No distribution board is mounted yet. Open the van (B), take a board with at least <b>${cab.need}</b> rows and mount it on the green marker in the utility room.</p>`);
    const van = IN.dinDevs(P0).filter(d => d.inst.st === 'van');
    const left = `<div class="fp-van"><div class="sec" style="margin-top:0">Van: DIN devices</div>${van.map(d => `<div class="fp-vi ${A.instSel === d.id ? 'on' : ''}" data-act="fpSelDin" data-arg="${d.id}">${E(d.name)}<small>${IN.te(d)} TE · ${E(CAT[d.cat].order)}</small></div>`).join('') || '<p style="font-size:12px">All devices are mounted.</p>'}${A.instSel ? '<p class="note">Now click "Snap here" on a rail.</p>' : ''}</div>`;
    const feed = `<div class="mod supply" style="width:150px"><div class="mlabel">Mains feed 230 V<br><span style="font-weight:400;font-size:10.5px">RCD 30 mA · L / N / PE bar</span></div><div class="trow bot">${termHTML('supply', 'L')}${termHTML('supply', 'N')}${termHTML('supply', 'PE')}</div></div>`;
    const rows = Array.from({ length: cab.rows }, (_, r) => {
      if (!cab.rails[r]) return `<div class="board fp-norail"><button class="btn pri" data-act="fpRail" data-arg="${r}">＋ Mount DIN rail – row ${r + 1}</button></div>`;
      const free = RAIL_TE - IN.rowTE(P0, cab, r);
      return `<div class="board"><h3>Row ${r + 1} · ${free} TE free<span style="flex:1"></span>${A.instSel ? `<button class="btn sm pri" data-act="fpSnap" data-arg="${r}">↓ Snap here</button>` : ''}${!cab.mods[r].length ? `<button class="btn sm" data-act="fpRailOff" data-arg="${r}">remove rail</button>` : ''}</h3><div class="rail din">${r === 0 ? feed : ''}${cab.mods[r].map(id => `<div class="fp-modw">${moduleHTML(P.dev(P0, id), w)}<button class="fp-x" data-act="fpUnsnap" data-arg="${id}" title="Take off the rail">✕</button></div>`).join('')}</div></div>`;
    }).join('');
    const ends = IN.endsAt(P0, 'cab:cab1');
    const feedRow = cab.rails[0] ? '' : `<div class="board"><h3>Mains feed</h3><div class="rail">${feed}</div></div>`;
    const msgs = [...w.errors.map(e => `<div>⛔ ${E(e)}</div>`), ...w.warnings.map(e => `<div>⚠ ${E(e)}</div>`)].join('');
    return panel(`Distribution board – ${cab.rows} row${cab.rows > 1 ? 's' : ''} (${cab.rows * RAIL_TE} TE)`, `<div class="fp-cabgrid">${left}<div style="min-width:0;display:flex;flex-direction:column">${colourBar()}${msgs ? `<div class="cabmsgs ${w.errors.length ? 'err' : ''}">${msgs}</div>` : ''}<div class="cabwrap" data-sk="fpcab" style="flex:1 1 0;min-height:0;height:auto"><div class="cab" id="cab">${feedRow}${rows}<div class="board" style="background:#eef6ea"><h3>Incoming cables (${ends.length})</h3><div class="rail">${ends.map(cableEndHTML).join('') || '<span style="font-size:12px;color:var(--tx3)">No cables yet. Pull cables with keys 3–5 from the board to the devices.</span>'}</div></div><svg class="wires" id="wires"></svg></div></div></div></div>`, true);
  }
  function devHTML(id) {
    const P0 = p(), d = P.dev(P0, id), w = analyzeWiring(P0);
    if (!d) return '';
    const ends = IN.endsAt(P0, 'dev:' + id);
    const meas = IN.measure(P0, id);
    return panel(`Terminals: ${E(d.name)}`, `${colourBar()}<div class="cabwrap" style="height:auto;max-height:62vh" data-sk="fpdev"><div class="cab" id="cab"><div class="board"><h3>${E(CAT[d.cat].name)} <span style="font-weight:400;color:var(--tx3)">${E(CAT[d.cat].order)}</span></h3><div class="rail">${moduleHTML(d, w)}${ends.map(cableEndHTML).join('')}</div>${!ends.length ? '<p style="font-size:12px;color:var(--tx3)">No cable here yet. Select a cable (keys 3–5), press E on the board, walk here and press E on this device.</p>' : ''}</div><svg class="wires" id="wires"></svg></div></div><div class="fp-meas">📟 ${E(meas.text).replace(/\n/g, '<br>')}</div><div style="margin-top:8px"><button class="btn sm dang" data-act="fpUnmount" data-arg="${id}">Remove device</button></div>`, true);
  }

  /* walk to a spot and look at it (used by automated tests) */
  FP.lookAt = spotId => {
    if (!F) return;
    const s = IN.spot(p(), spotId); if (!s) return;
    const R = p().inst.layout.rooms.find(r => r.id === s.room);
    let cx, cz;
    if (s.kind === 'ceiling') { cx = Math.min(R.x1 - 0.6, Math.max(R.x0 + 0.6, s.pos[0] + 0.9)); cz = Math.min(R.z1 - 0.6, Math.max(R.z0 + 0.6, s.pos[2] + 0.9)); }
    else { cx = s.pos[0] + s.n[0] * 1.4; cz = s.pos[2] + s.n[1] * 1.4; }
    F.pos = { x: cx, z: cz };
    const dx = s.pos[0] - cx, dz = s.pos[2] - cz, dy = s.pos[1] - 1.65;
    F.yaw = Math.atan2(-dx, -dz); F.pitch = Math.atan2(dy, Math.hypot(dx, dz));
  };
  FP.state = () => F;
  /* ------------------------------- actions -------------------------------- */
  Object.assign(ACT, {
    fpOver: a => openOver(a || null, F && F.overArg),
    fpKey: a => { const ev = { code: a, preventDefault() {} }; onKey(ev, true); if (F) F.keys[a] = false; },
    fpBackdrop: (a, el, e) => { if (e.target === el) openOver(null); },
    fpToEts: () => { if (document.pointerLockElement) document.exitPointerLock(); A.screen = 'work'; render(); },
    fpResetDlg: () => { if (document.pointerLockElement) document.exitPointerLock(); modal('Start the installation over', '<p>Remove the distribution board, all devices from their places and all cables and wires, and start the 3D installation again from an empty building?</p><p style="font-size:12px;color:var(--tx3)">The project itself (devices, group addresses, parameters, programming) is kept.</p>', [{ label: 'Cancel', act: 'closeModal' }, { label: 'Start over', act: 'fpResetDo', pri: true }]); },
    fpResetDo: () => { A.modal = null; instStart(A.p, 'fresh'); FP.stop(); commit(); },
    fpMission: () => { F.hideMission = !F.hideMission; FP.render(); },
    fpTool: a => { if (a === 'item' && !F.item) { openOver('van'); return; } F.tool = a; if (!TOOLS.find(t => t.id === a).cable) F.pulling = null; FP.render(); },
    fpTake: a => { F.item = { cat: a }; F.tool = 'item'; openOver(null); FP.msg(`Holding: ${CAT[a].name}. Find its marker and press E.`); },
    fpTakeCab: a => { F.item = { cab: +a }; F.tool = 'item'; openOver(null); FP.msg(`Holding a ${a}-row distribution board. Mount it on the green marker in the utility room (E).`); },
    fpSelDin: a => { A.instSel = A.instSel === a ? null : a; FP.render(); },
    fpRail: a => after(IN.addRail(p(), 'cab1', +a), `DIN rail mounted in row ${+a + 1}.`),
    fpRailOff: a => after(IN.removeRail(p(), 'cab1', +a)),
    fpSnap: a => { const id = A.instSel; if (!id) return; const e = IN.snap(p(), 'cab1', +a, id); if (!e) A.instSel = null; after(e, 'Device snapped onto the rail.'); },
    fpUnsnap: a => after(IN.unsnap(p(), a), 'Device taken off the rail (wires removed).'),
    fpCut: a => after(IN.removeCable(p(), a), 'Cable removed.'),
    fpUnmount: a => { openOver(null); after(IN.unmount(p(), a), 'Device removed and put back in the van.'); },
  });
})();
