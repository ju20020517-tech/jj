/* =========================================================
 *  새 장소 4 — 기존 동숲풍 건물 키트(FM.AC)로 만든 외관
 *   🚆 파도역 · 🚏 기차 정류장 · ✉️ 섬 우체국 · 🌷 하나의 꽃집 · 📦 부두 창고   (건물)
 *   📡 항구 관제탑(돌 부두 위) · 🌊 방파제 · 🍎 사과 과수원 · 🌳 느티나무 정자
 *   🏠 나무 위 비밀기지 · 🎐 바람 언덕 추모 정원                              (야외)
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM, MAP = FM.MAP, PM = FM.PM, T = FM.T, AC = FM.AC, ISLE = window.ISLE;
  if (!MAP || !PM || !PM.BLD || !T || !AC || !ISLE) return;
  const BLD = PM.BLD, P = MAP.P, PI = Math.PI, K = AC.K;
  const { mat, geo, sphere, box, cyl, mesh, lathe } = ISLE.M.h;
  const { tbox, tm } = AC;
  const glow = c => { const m = PM.glowMat(c); return m; };
  const glassM = c => PM.glassMat(c);

  // ---------- 공통 도우미 ----------
  const at = (g, o, x = 0, y = 0, z = 0, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; };
  const add = (g, geom, m, x, y, z) => { const o = mesh(geom, m, x, y, z); g.add(o); return o; };
  const lit = (g, geom, c, x, y, z) => { const o = mesh(geom, glow(c), x, y, z, false); o.userData.noBake = true; g.add(o); return o; };
  const label = (g, text, w, h, x, y, z, bg, fg, ry = 0) => { const s = PM.sign(text, w, h, bg, fg); s.position.set(x, y, z); s.rotation.y = ry; g.add(s); return s; };
  // 나무 판 간판 (판 + 글씨)
  const plankSign = (g, text, w, x, y, z, bg = '#fff4dc', fg = '#6a4028', ry = 0) => {
    const s = new THREE.Group(); s.position.set(x, y, z); s.rotation.y = ry; g.add(s);
    s.add(mesh(box(w + 0.3, w / 4 + 0.28, 0.16, 0.08), tm('plank', 0x9a6a44), 0, 0, -0.05));
    label(s, text, w, w / 4, 0, 0, 0.05, bg, fg); return s;
  };
  // 가로등 (기존 섬 가로등과 같은 결: 검은 기둥 + 둥근 등)
  const lamp = (g, x, z, h = 2.6) => {
    const l = new THREE.Group(); l.position.set(x, 0, z); g.add(l);
    l.add(tbox(0.42, 0.24, 0.42, 'stone', 0xd8d0c4, 0, 0, 0, 0.05, 1));
    l.add(mesh(cyl(0.055, 0.075, h, 10), mat(0x3a3a44), 0, h / 2 + 0.2, 0));
    l.add(mesh(box(0.34, 0.06, 0.34, 0.02), mat(0x3a3a44), 0, h + 0.18, 0));
    lit(l, sphere(0.17, 14, 10), 0xffe8a8, 0, h + 0.38, 0);
    l.add(mesh(geo('p4lampcap', () => new THREE.ConeGeometry(0.26, 0.2, 12)), mat(0x3a3a44), 0, h + 0.6, 0));
    return l;
  };
  const bench = (g, x, z, ry = 0) => {
    const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = ry; g.add(b);
    for (let i = 0; i < 3; i++) b.add(mesh(box(1.7, 0.07, 0.15, 0.02), tm('plank', 0xc08a58), 0, 0.46, -0.16 + i * 0.16));
    for (let i = 0; i < 2; i++) b.add(mesh(box(1.7, 0.13, 0.05, 0.02), tm('plank', 0xc08a58), 0, 0.72 + i * 0.17, -0.26));
    for (const s of [-0.72, 0.72]) { b.add(mesh(box(0.07, 0.46, 0.46, 0.02), mat(0x3a3a44), s, 0.23, 0)); b.add(mesh(box(0.06, 0.5, 0.06, 0.02), mat(0x3a3a44), s, 0.75, -0.26)); }
    return b;
  };
  const crate = (g, s, x, y, z, ry = 0, c = 0xc49a62) => { const o = tbox(s, s, s, 'plank', c, x, y, z, 0.04, 1); o.rotation.y = ry; g.add(o); return o; };
  const barrel = (g, x, z, c = 0xa86e42) => { const b = add(g, geo('p4barrel', () => AC.scaleUV(new THREE.CylinderGeometry(0.34, 0.3, 0.86, 14), 2, 1)), tm('plank', c), x, 0.43, z); for (const y of [0.15, 0.7]) add(g, cyl(0.35, 0.35, 0.05, 14), mat(0x4a4a52), x, y, z); return b; };
  const flowers = (g, x, y, z, n = 7, cols = [0xff8fb1, 0xffd84a, 0xffffff, 0xc59cff, 0xff6f61], r = 0.28, seed = 0) => {
    for (let i = 0; i < n; i++) { const a = i * 2.39 + seed, rr = r * Math.sqrt((i + 0.5) / n); add(g, sphere(0.1, 8, 6), mat(0x5fae4a), x + Math.cos(a) * rr, y, z + Math.sin(a) * rr); add(g, sphere(0.085, 8, 6), mat(cols[(i + seed) % cols.length]), x + Math.cos(a) * rr, y + 0.09, z + Math.sin(a) * rr); }
  };
  const bush = (g, x, z, s = 1, flower) => { const b = add(g, sphere(0.55 * s, 14, 10), tm('leaf', 0x5fae4a), x, 0.42 * s, z); b.scale.y = 0.8; if (flower) for (let i = 0; i < 6; i++) { const a = i * 1.05; add(g, sphere(0.08 * s, 8, 6), mat(flower), x + Math.cos(a) * 0.46 * s, 0.5 * s + (i % 2) * 0.12 * s, z + Math.sin(a) * 0.46 * s); } return b; };
  const fence = (g, x0, z0, x1, z1, c = 0xf4ece0, skip) => {
    const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 1.2)), ang = Math.atan2(x1 - x0, z1 - z0);
    for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; if (skip && skip(x, z)) continue; add(g, box(0.14, 0.95, 0.14, 0.03), tm('plank', c), x, 0.47, z); add(g, geo('p4picket', () => new THREE.ConeGeometry(0.1, 0.16, 4)), tm('plank', c), x, 1.02, z); }
    for (let i = 0; i < n; i++) { const xm = x0 + (x1 - x0) * (i + 0.5) / n, zm = z0 + (z1 - z0) * (i + 0.5) / n; if (skip && skip(xm, zm)) continue; for (const y of [0.35, 0.75]) { const r = add(g, box(0.06, 0.09, L / n, 0.02), tm('plank', c), xm, y, zm); r.rotation.y = ang; } }
  };
  const roundLeaf = (r) => geo('p4leaf' + r, () => { const s = new THREE.IcosahedronGeometry(r, 2); const p = s.attributes.position; for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i); const k = 1 + 0.08 * Math.sin(v.x * 5.1 + v.y * 3.3) * Math.cos(v.z * 4.7); p.setXYZ(i, v.x * k, v.y * k * 0.9, v.z * k); } s.computeVertexNormals(); return AC.scaleUV(s, 2, 2); });
  const treeTrunk = (r, h) => geo(`p4trunk${r},${h}`, () => AC.scaleUV(new THREE.LatheGeometry([[0.0001, 0], [r * 1.6, 0], [r * 1.15, h * 0.1], [r, h * 0.3], [r * 0.85, h * 0.8], [r * 0.7, h], [0.0001, h]].map(([a, b]) => new THREE.Vector2(a, b)), 14), 2, h / 1.2));

  // =========================================================
  // 🚆 파도역 — 녹색 판자벽 · 빨간 기와 · 시계탑 · 뒤쪽 승강장과 종점 철길
  // =========================================================
  const GREEN = 0x2f6a52, CREAM = 0xf6ecd8, RED = 0xc4553e;
  BLD.station = (p) => {
    const g = new THREE.Group(); const { w, d } = p.bld;
    const hw = w - 3, hd = d - 1.6, H = 3.3;
    g.add(K.base(hw, hd, 0.45, 0xd9cfc0, 'stone'));
    g.add(tbox(hw, H, hd, 'siding', CREAM, 0, 0.4, 0, 0.12, 1));
    g.add(tbox(hw + 0.05, 1.0, hd + 0.05, 'plank', GREEN, 0, 0.4, 0, 0.08, 1));
    for (const [x, z] of [[-hw / 2, -hd / 2], [hw / 2, -hd / 2], [-hw / 2, hd / 2], [hw / 2, hd / 2]]) g.add(mesh(box(0.3, H, 0.3, 0.08), mat(0xffffff), x, 0.4 + H / 2, z));
    g.add(mesh(box(hw + 0.3, 0.24, hd + 0.3, 0.06), mat(0xffffff), 0, 0.4 + H - 0.1, 0));
    const roof = K.gable(hw, hd, 1.9, RED, { kind: 'rooftile', wallKind: 'siding', wallColor: CREAM }); roof.position.y = H + 0.4; g.add(roof);
    // 시계탑 지붕창
    const tw = new THREE.Group(); tw.position.set(0, H + 0.4 + 1.0, hd / 2 - 0.9); g.add(tw);
    tw.add(tbox(1.5, 1.6, 1.3, 'siding', CREAM, 0, 0, 0, 0.06, 1));
    const tr = K.hip(1.9, 1.7, 1.0, GREEN, 'rooftile'); tr.position.y = 1.6; tw.add(tr);
    tw.add(mesh(cyl(0.48, 0.48, 0.1, 24), mat(0xffffff), 0, 0.85, 0.68).rotateX(PI / 2));
    tw.add(mesh(geo('p4clk', () => new THREE.CircleGeometry(0.4, 24)), mat(0xfffbef), 0, 0.85, 0.74));
    tw.add(mesh(box(0.05, 0.3, 0.02, 0.01), mat(0x2b2b30), 0, 0.95, 0.76)); tw.add(mesh(box(0.22, 0.05, 0.02, 0.01), mat(0x2b2b30), 0.08, 0.85, 0.76));
    const vn = K.vane(0x3a3a44); vn.position.y = 2.6; vn.scale.setScalar(0.7); tw.add(vn);
    // 정면: 아치 문 · 덧창 창문 · 차양 · 간판
    const dr = K.door(1.5, 2.3, GREEN, { arch: true, matColor: 0xc4553e }); dr.position.set(0, 0.42, hd / 2 + 0.03); g.add(dr);
    for (const x of [-2.5, 2.5]) { const wi = K.window(1.25, 1.35, { shutters: GREEN, curtain: '#ffe0a0', seed: x > 0 ? 2 : 0 }); wi.position.set(x, 2.05, hd / 2 + 0.02); g.add(wi); }
    for (const s of [-1, 1]) { const wi = K.window(1.1, 1.3, { shutters: GREEN, curtain: '#ffe0a0', box: false }); wi.position.set(s * (hw / 2 + 0.02), 2.05, 0); wi.rotation.y = s * PI / 2; g.add(wi); }
    plankSign(g, '파도역', 2.2, 0, H + 0.05, hd / 2 + 0.22);
    for (const x of [-1.25, 1.25]) at(g, K.planter(0xd9a066, 0xffd84a), x, 0.42, hd / 2 + 0.55).scale.setScalar(0.8);
    for (const x of [-hw / 2 + 0.6, hw / 2 - 0.6]) at(g, K.basket(0xff8fb1), x, H + 0.2, hd / 2 + 0.55);
    for (const x of [-hw / 2 - 0.2, hw / 2 + 0.2]) { const v = K.vines(2.6, 1.0, 0xffffff); v.position.set(x, 0.4, hd / 2 + 0.1); g.add(v); }
    // 앞마당 꽃밭 + 가로등
    for (const s of [-1, 1]) { g.add(tbox(2.6, 0.3, 0.9, 'brick', 0xb8664a, s * (hw / 2 - 1.0), 0, hd / 2 + 1.5, 0.05, 1)); flowers(g, s * (hw / 2 - 1.0), 0.4, hd / 2 + 1.5, 10, undefined, 0.9, s > 0 ? 2 : 0); }
    lamp(g, -w / 2 + 0.6, hd / 2 + 1.8); lamp(g, w / 2 - 0.6, hd / 2 + 1.8);
    // 뒤쪽 승강장 (지붕 + 벤치 + 역명판)
    const pz = -hd / 2 - 2.2;
    g.add(tbox(w + 6, 0.55, 3.4, 'stone', 0xe0d8c8, 0, 0, pz, 0.05, 1));
    g.add(mesh(box(w + 6, 0.04, 0.32, 0.01), mat(0xf2c84a), 0, 0.57, pz - 1.4));
    for (const x of [-w / 2 - 1.5, -w / 6, w / 6, w / 2 + 1.5]) { g.add(mesh(cyl(0.09, 0.11, 2.6, 10), mat(GREEN), x, 1.85, pz + 0.6)); g.add(mesh(box(0.9, 0.08, 0.08, 0.02), mat(GREEN), x, 3.05, pz + 0.2)); }
    const cr = K.gable(w + 4, 2.2, 0.5, RED, { kind: 'rooftile', wallKind: false, over: 0.3 }); cr.position.set(0, 3.1, pz + 0.2); g.add(cr);
    for (const x of [-4.2, 0, 4.2]) bench(g, x, pz + 0.8, PI);
    for (const x of [-w / 2 - 1, w / 2 + 1]) { const s = new THREE.Group(); s.position.set(x, 0.55, pz - 0.6); g.add(s); for (const sx of [-0.7, 0.7]) s.add(mesh(cyl(0.05, 0.05, 1.8, 8), mat(0x3a3a44), sx, 0.9, 0)); label(s, '파도역  PADO', 1.6, 0.5, 0, 1.6, 0.04, '#ffffff', '#2f6a52'); label(s, '파도역  PADO', 1.6, 0.5, 0, 1.6, -0.04, '#ffffff', '#2f6a52', PI); }
    // 종점 철길: 자갈 + 침목 + 레일 + 양 끝 차막이
    const tz = pz - 3.3, L = w + 10;
    g.add(tbox(L, 0.22, 2.8, 'stone', 0x9a948a, 0, 0, tz, 0.05, 2));
    for (let x = -L / 2 + 0.4; x < L / 2; x += 0.9) g.add(mesh(box(0.28, 0.1, 2.1, 0.02), tm('plank', 0x6a4a34), x, 0.26, tz));
    for (const s of [-0.62, 0.62]) g.add(mesh(box(L, 0.1, 0.1, 0.02), mat(0x9aa0a8), 0, 0.36, tz + s));
    for (const sx of [-1, 1]) { const b = new THREE.Group(); b.position.set(sx * (L / 2 - 0.3), 0, tz); g.add(b); b.add(tbox(0.5, 0.9, 1.9, 'plank', 0xd94a3a, 0, 0.2, 0, 0.05, 1)); b.add(mesh(box(0.08, 0.3, 1.9, 0.02), mat(0xffffff), -sx * 0.27, 0.75, 0)); lit(b, sphere(0.1, 10, 8), 0xff5040, -sx * 0.3, 1.25, 0); }
    // 꼬마 기차 2량 (둥근 지붕 · 불 켜진 창)
    const trn = new THREE.Group(); trn.position.set(-1.5, 0.42, tz); g.add(trn);
    const car = (x, c, head) => {
      trn.add(mesh(box(3.6, 1.5, 1.85, 0.25), tm('panel', c), x, 1.05, 0));
      const rf = mesh(geo('p4carroof', () => new THREE.CylinderGeometry(0.95, 0.95, 3.7, 16, 1, false, -PI / 2, PI)), mat(0xf6f2ea), x, 1.8, 0); rf.rotation.z = PI / 2; rf.scale.set(0.35, 1, 1); trn.add(rf);
      for (const wx of [-1.1, 0, 1.1]) for (const s of [-1, 1]) { const wn = mesh(geo('p4carwin', () => new THREE.PlaneGeometry(0.75, 0.6)), AC.winMat('#ffe0a0'), x + wx, 1.25, s * 0.94); wn.rotation.y = s > 0 ? 0 : PI; trn.add(wn); }
      trn.add(mesh(box(3.65, 0.12, 1.9, 0.03), mat(0xffffff), x, 0.72, 0));
      for (const wx of [-1.15, 1.15]) for (const s of [-0.8, 0.8]) trn.add(mesh(cyl(0.26, 0.26, 0.12, 14), mat(0x3a3a44), x + wx, 0.26, s).rotateX(PI / 2));
      if (head) { trn.add(mesh(box(0.5, 0.9, 1.5, 0.2), tm('panel', c), x - 2.0, 0.85, 0)); lit(trn, sphere(0.15, 12, 8), 0xfff2b0, x - 2.28, 1.0, 0); trn.add(mesh(cyl(0.12, 0.16, 0.5, 10), mat(0x3a3a44), x - 1.2, 2.25, 0)); }
    };
    car(-2, 0x3b7bbf, true); car(1.8, 0xe9c46a);
    return g;
  };
  // 🚏 동네 기차 정류장 — 작은 지붕 · 벤치 · 시간표 · 화분
  BLD.exitStation = (label2) => {
    const g = new THREE.Group();
    g.add(tbox(4, 0.3, 3, 'stone', 0xe0d8c8, 0, 0, 0, 0.05, 1));
    g.add(tbox(3.4, 2.3, 0.16, 'siding', GREEN, 0, 0.3, -1.25, 0.04, 1));
    for (const x of [-1.6, 1.6]) g.add(mesh(cyl(0.07, 0.08, 2.4, 10), mat(0xffffff), x, 1.5, 0.9));
    const r = K.hip(4.2, 3.2, 0.8, RED, 'rooftile'); r.position.set(0, 2.65, -0.2); g.add(r);
    bench(g, 0, -0.75);
    const tt = new THREE.Group(); tt.position.set(-1.1, 1.75, -1.15); g.add(tt); tt.add(mesh(box(0.8, 0.55, 0.04, 0.02), mat(0x1e2a26), 0, 0, 0)); for (let i = 0; i < 3; i++) tt.add(mesh(box(0.55, 0.05, 0.01, 0.005), mat(0xffd84a), 0, 0.15 - i * 0.14, 0.03));
    plankSign(g, label2, 2.6, 0, 3.15, 0.75);
    at(g, K.planter(0xd9a066, 0xffd84a), 1.7, 0.3, 1.2).scale.setScalar(0.8);
    lamp(g, -1.9, 1.2, 2.2);
    return g;
  };

  // =========================================================
  // ✉️ 섬 우체국 — 붉은 벽돌 아랫단 · 크림 회벽 · 빨간 기와 · 차양 · 우체통
  // =========================================================
  BLD.post = (p) => {
    const g = new THREE.Group(); const { w, d } = p.bld, H = 3.6;
    g.add(K.base(w, d, 0.45, 0xd9cfc0, 'stone'));
    g.add(tbox(w, H, d, 'stucco', 0xfbf1dc, 0, 0.4, 0, 0.12, 1));
    g.add(tbox(w + 0.05, 1.2, d + 0.05, 'brick', 0xb2563c, 0, 0.4, 0, 0.08, 1));
    for (const [x, z] of [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]]) g.add(mesh(box(0.32, H, 0.32, 0.08), tm('brick', 0xb2563c), x, 0.4 + H / 2, z));
    g.add(K.cornice(w, d, 0xffffff, true).translateY(0.4 + H));
    const roof = K.gable(w, d, 2.1, 0xd23f31, { kind: 'rooftile', wallKind: 'stucco', wallColor: 0xfbf1dc }); roof.position.y = H + 0.6; g.add(roof);
    const ch = K.chimney(1.6, 0xb2563c); ch.position.set(w / 2 - 1.5, H + 1.4, -1.2); g.add(ch);
    const dr = K.door(1.5, 2.35, 0x2f6a52, { arch: true, matColor: 0xd23f31 }); dr.position.set(0, 0.42, d / 2 + 0.03); g.add(dr);
    for (const x of [-2.9, 2.9]) { const wi = K.window(1.5, 1.4, { shutters: 0x2f6a52, curtain: '#fff0c8', seed: x > 0 ? 1 : 3 }); wi.position.set(x, 2.15, d / 2 + 0.02); g.add(wi); const aw = K.awning(2.0, 0.8, 0xd23f31, 0xffffff); aw.position.set(x, 3.25, d / 2 + 0.05); g.add(aw); }
    for (const s of [-1, 1]) { const wi = K.window(1.2, 1.3, { shutters: 0x2f6a52, curtain: '#fff0c8' }); wi.position.set(s * (w / 2 + 0.02), 2.15, 0); wi.rotation.y = s * PI / 2; g.add(wi); }
    plankSign(g, '섬 우체국', 2.4, 0, H + 0.2, d / 2 + 0.3, '#fff4dc', '#9a2a20');
    // 둥근 벽시계
    const ck = new THREE.Group(); ck.position.set(-1.6, 3.15, d / 2 + 0.08); g.add(ck); ck.add(mesh(cyl(0.36, 0.36, 0.1, 22), mat(0x2f6a52), 0, 0, 0).rotateX(PI / 2)); ck.add(mesh(geo('p4ck2', () => new THREE.CircleGeometry(0.29, 22)), mat(0xfffbef), 0, 0, 0.06)); ck.add(mesh(box(0.04, 0.22, 0.01, 0.005), mat(0x222222), 0, 0.07, 0.07));
    // 빨간 우체통 (원통형)
    const pb = new THREE.Group(); pb.position.set(2.3, 0, d / 2 + 1.5); g.add(pb);
    pb.add(mesh(cyl(0.22, 0.26, 0.12, 16), mat(0x3a3a44), 0, 0.06, 0));
    pb.add(mesh(cyl(0.3, 0.3, 1.2, 18), mat(0xd23f31), 0, 0.72, 0));
    pb.add(mesh(geo('p4pbtop', () => new THREE.SphereGeometry(0.3, 18, 8, 0, PI * 2, 0, PI / 2)), mat(0xd23f31), 0, 1.32, 0));
    pb.add(mesh(box(0.36, 0.05, 0.08, 0.01), mat(0x2b2b30), 0, 1.02, 0.28));
    label(pb, '우편', 0.3, 0.18, 0, 0.7, 0.305, '#ffffff', '#d23f31');
    bench(g, -2.6, d / 2 + 1.7, 0);
    for (const x of [-w / 2 + 0.4, w / 2 - 0.4]) at(g, K.planter(0xd9a066, 0xff8fb1), x, 0.42, d / 2 + 0.6).scale.setScalar(0.85);
    lamp(g, -w / 2 - 0.8, d / 2 + 1.2);
    return g;
  };

  // =========================================================
  // 🌷 하나의 꽃집 — 민트 회벽 · 박공이 정면 · 줄무늬 차양 · 계단식 꽃 진열대
  // =========================================================
  BLD.flowershop = (p) => {
    const g = new THREE.Group(); const { w, d } = p.bld, H = 3.4, MINT = 0x6fae8a;
    g.add(K.base(w, d, 0.45, 0xe0d6c6, 'stone'));
    g.add(tbox(w, H, d, 'plaster', 0xf6f8f0, 0, 0.4, 0, 0.12, 1));
    g.add(tbox(w + 0.05, 0.9, d + 0.05, 'tile', 0x9fd0b4, 0, 0.4, 0, 0.06, 1));
    for (const [x, z] of [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]]) g.add(mesh(box(0.3, H, 0.3, 0.08), mat(0xffffff), x, 0.4 + H / 2, z));
    const roof = K.gable(d, w, 2.2, 0xe98a76, { kind: 'rooftile', wallKind: 'fishscale', wallColor: 0xfff4ea, gableWindow: false }); roof.rotation.y = PI / 2; roof.position.y = H + 0.4; g.add(roof);
    // 정면 박공의 둥근 창 + 간판
    const rw = K.window(0.9, 0.7, { box: false, curtain: '#ffe8f0', arch: true }); rw.position.set(0, H + 1.1, d / 2 + 0.18); g.add(rw);
    plankSign(g, '하나의 꽃집', 2.6, 0, H + 0.05, d / 2 + 0.38, '#fffaf0', '#3f7a5a');
    // 큰 진열창 + 문
    const sw = K.window(2.6, 1.7, { box: false, frame: 0xffffff, curtain: '#ffe8f0' }); sw.position.set(-1.6, 1.95, d / 2 + 0.02); g.add(sw);
    for (let i = 0; i < 9; i++) add(g, sphere(0.16, 10, 8), mat([0xff8fb1, 0xffd84a, 0xffffff, 0xc59cff, 0xff6f61][i % 5]), -2.6 + i * 0.25, 1.28 + (i % 2) * 0.12, d / 2 - 0.12);
    const dr = K.door(1.2, 2.25, MINT, { matColor: 0xffb3c6 }); dr.position.set(1.9, 0.42, d / 2 + 0.03); g.add(dr);
    const aw = K.awning(w - 0.4, 1.3, MINT, 0xffffff); aw.position.set(0, H + 0.1, d / 2 + 0.06); g.add(aw);
    for (const x of [-w / 2 + 0.2, w / 2 - 0.2]) at(g, K.basket(0xff8fb1), x, H - 0.2, d / 2 + 0.9);
    const v = K.vines(2.8, 1.0, 0xff8fb1); v.position.set(-w / 2 - 0.05, 0.4, d / 2 - 0.3); v.rotation.y = -PI / 2; g.add(v);
    // 계단식 꽃 진열대 (양동이 꽃다발)
    const stand = (x, z, ry) => {
      const s = new THREE.Group(); s.position.set(x, 0.42, z); s.rotation.y = ry; g.add(s);
      for (let k = 0; k < 3; k++) s.add(tbox(1.6, 0.08, 0.42, 'plank', 0xc08a58, 0, 0.25 + k * 0.38, -k * 0.34, 0.02, 1));
      for (const sx of [-0.75, 0.75]) s.add(mesh(box(0.08, 1.2, 1.1, 0.02), tm('plank', 0xa87448), sx, 0.6, -0.34));
      for (let k = 0; k < 3; k++) for (let i = 0; i < 3; i++) { const bx = -0.5 + i * 0.5, by = 0.33 + k * 0.38, bz = -k * 0.34; s.add(mesh(cyl(0.15, 0.12, 0.26, 12), tm('metal', [0xb8c4cc, 0xe0b8a8, 0xa8c8b8][(i + k) % 3]), bx, by + 0.13, bz)); flowers(s, bx, by + 0.36, bz, 6, undefined, 0.13, i * 2 + k); }
    };
    stand(-w / 2 + 1.3, d / 2 + 1.0, 0); stand(-1.2 + 0.1, d / 2 + 1.0, 0);
    // 칠판 입간판 + 꽃 화분들
    const cb = new THREE.Group(); cb.position.set(3.2, 0.42, d / 2 + 1.2); cb.rotation.y = -0.4; g.add(cb);
    cb.add(mesh(box(0.7, 0.9, 0.06, 0.02), mat(0x34463c), 0, 0.65, 0)); for (const s of [-1, 1]) { const l = mesh(box(0.05, 1.15, 0.05, 0.01), tm('plank', 0x9a6a44), s * 0.36, 0.55, 0.12); l.rotation.x = 0.18; cb.add(l); }
    label(cb, '오늘의 꽃말', 0.6, 0.3, 0, 0.8, 0.04, '#34463c', '#fffaf0');
    for (const [x, c] of [[w / 2 + 0.5, 0xffd84a], [w / 2 + 0.6, 0xff8fb1]]) at(g, K.planter(0xe8b090, c), x, 0.42, d / 2 - (c === 0xffd84a ? 0.6 : 1.6)).scale.setScalar(0.8);
    lamp(g, w / 2 + 0.9, d / 2 + 1.4, 2.4);
    return g;
  };

  // =========================================================
  // 📦 부두 창고 7호 — 골함석 벽 · 녹슨 미닫이문 · 부표 · 그물 · 나무통
  // =========================================================
  BLD.warehouse = (p) => {
    const g = new THREE.Group(); const { w, d } = p.bld, H = 3.6, TEAL = 0x5f8f8a;
    g.add(K.base(w, d, 0.35, 0xbdb6aa, 'stone'));
    g.add(tbox(w, H, d, 'metal', TEAL, 0, 0.3, 0, 0.06, 1));
    const roof = K.gable(w, d, 1.5, 0x9a5a3a, { kind: 'metal', wallKind: 'metal', wallColor: TEAL, gableWindow: false, over: 0.4 }); roof.position.y = H + 0.3; g.add(roof);
    // 미닫이문 + 레일
    g.add(mesh(box(4.4, 0.12, 0.2, 0.03), mat(0x3a3a44), 0.4, 3.35, d / 2 + 0.12));
    g.add(tbox(3.0, 2.9, 0.16, 'plank', 0xa0583a, 0.4, 0.35, d / 2 + 0.1, 0.03, 1));
    for (const s of [-1, 1]) { const br = mesh(box(0.14, 3.2, 0.06, 0.02), tm('plank', 0x7a4028), 0.4, 1.8, d / 2 + 0.2); br.rotation.z = s * 0.72; g.add(br); }
    g.add(mesh(box(3.0, 0.14, 0.06, 0.02), tm('plank', 0x7a4028), 0.4, 1.8, d / 2 + 0.21));
    label(g, '7', 0.9, 0.9, -2.7, 2.3, d / 2 + 0.04, '#f2efe6', '#7a3a2a');
    plankSign(g, '부두 창고', 1.9, 0.4, 3.75, d / 2 + 0.3, '#f2efe6', '#3b2b20');
    const wl = new THREE.Group(); wl.position.set(-1.6, 3.0, d / 2 + 0.05); g.add(wl); wl.add(mesh(box(0.08, 0.08, 0.4, 0.02), mat(0x3a3a44), 0, 0, 0.2)); wl.add(mesh(geo('p4wlc', () => new THREE.ConeGeometry(0.22, 0.2, 12)), mat(0x3a3a44), 0, 0.02, 0.42)); lit(wl, sphere(0.1, 10, 8), 0xffd890, 0, -0.08, 0.42);
    // 벽에 걸린 부표 · 구명환
    for (const [x, y, c] of [[-3.3, 2.4, 0xff7a30], [-3.6, 1.9, 0xffffff], [-3.1, 1.6, 0xff7a30]]) add(g, sphere(0.2, 12, 10), mat(c), x, y, d / 2 + 0.2);
    const ring = add(g, geo('p4ring', () => new THREE.TorusGeometry(0.34, 0.1, 10, 22)), mat(0xff6a3a), 2.9, 2.2, d / 2 + 0.12);
    // 문 앞 소품: 나무 상자 · 통 · 그물 더미 · 밧줄 · 물고기 상자
    crate(g, 0.8, -w / 2 - 0.1, 0.3, d / 2 + 0.9, 0.2); crate(g, 0.6, -w / 2 + 0.75, 0.3, d / 2 + 1.0, -0.3); crate(g, 0.55, -w / 2 - 0.05, 1.1, d / 2 + 0.9, 0.5);
    barrel(g, w / 2 + 0.6, d / 2 + 0.6); barrel(g, w / 2 + 0.7, d / 2 - 0.3, 0x8a5a36);
    for (let i = 0; i < 6; i++) { const n = add(g, sphere(0.32, 10, 8), tm('leaf', 0x4a7a6a), -1.6 + (i % 3) * 0.32, 0.4 + Math.floor(i / 3) * 0.2, d / 2 + 1.4 + (i % 2) * 0.2); n.scale.y = 0.45; }
    for (let i = 0; i < 2; i++) { g.add(tbox(0.7, 0.22, 0.45, 'plank', 0x3b6ea5, 2.4, 0.3 + i * 0.24, d / 2 + 1.3, 0.03, 1)); }
    const rope = add(g, geo('p4rope', () => new THREE.TorusGeometry(0.3, 0.09, 8, 18)), tm('plank', 0xd8c08a), 1.4, 0.4, d / 2 + 1.5); rope.rotation.x = PI / 2;
    return g;
  };

  // =========================================================
  // 야외 장소 (건물 없음 — 직접 지어서 씬에 추가)
  // =========================================================
  // 방파제: 해안에서 남쪽 바다로 뻗음
  const BW = { x: 88, z1: 113 };
  { let zs = 80; while (zs < 110 && T.height(BW.x, zs) > 0.35) zs += 0.5; BW.z0 = zs - 1.5; T.FOOTBRIDGES.push({ x0: BW.x - 1.4, x1: BW.x + 1.4, z0: BW.z0, z1: BW.z1, y: 1.05, noDeck: true }); }
  if (P.breakwater) { P.breakwater.z = (BW.z0 + BW.z1) / 2; const sp = P.breakwater.spots; sp[0][1] = BW.z0 + 3; sp[1][1] = (BW.z0 + BW.z1) / 2; sp[2][1] = BW.z1 - 2.2; }
  // 관제탑: 페리 동쪽 돌 부두 위
  const QT = { x: 69, z1: 104 };
  { let zs = 88; while (zs < 100 && T.height(QT.x, zs) > 0.35) zs += 0.5; QT.z0 = zs - 1.5; T.FOOTBRIDGES.push({ x0: QT.x - 4.2, x1: QT.x + 4.2, z0: QT.z0, z1: QT.z1, y: 1.05, noDeck: true }); QT.tz = Math.max(QT.z0 + 4.5, 99); }
  if (P.ctower) { P.ctower.z = QT.tz; P.ctower.door = [QT.x, QT.tz - 2.6]; P.ctower.spots[0][1] = QT.tz - 3.6; P.ctower.spots[1][1] = QT.tz + 1.5; }

  function tetra(g, x, y, z, a) {
    const t = new THREE.Group(); t.position.set(x, y, z); t.rotation.set(a * 0.9, a * 2.1, a * 0.6); g.add(t);
    const m = tm('stone', 0xd8d4ca);
    t.add(mesh(sphere(0.34, 12, 10), m, 0, 0, 0));
    for (const v of [[0, 1, 0], [0.943, -0.333, 0], [-0.471, -0.333, 0.816], [-0.471, -0.333, -0.816]]) { const l = mesh(geo('p4tleg', () => new THREE.CylinderGeometry(0.17, 0.3, 0.95, 10).translate(0, 0.48, 0)), m, 0, 0, 0); l.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...v)); t.add(l); }
  }
  const OUT = {
    breakwater(g) {
      const L = BW.z1 - BW.z0;
      g.add(tbox(2.8, 4.6, L, 'ashlar', 0xd2ccc0, 0, -3.55, L / 2, 0.08, 1.5));
      g.add(tbox(0.7, 1.0, L, 'ashlar', 0xc8c2b6, 1.75, 1.05, L / 2, 0.08, 1.5));          // 바다 쪽 방파벽
      for (let z = 1.2; z < L - 2.5; z += 1.05) { tetra(g, 2.9 + (z * 7 % 3) * 0.15, 0.25 + (z * 3 % 2) * 0.2, z, z * 1.7); tetra(g, -2.2 - (z * 5 % 3) * 0.12, 0.05, z + 0.5, z * 2.3 + 1); if ((z * 10 | 0) % 2) tetra(g, 3.6, 0.9, z + 0.3, z + 2); }
      for (let z = 3; z < L - 4; z += 5) { g.add(mesh(cyl(0.16, 0.2, 0.45, 12), mat(0x3a3a44), -1.15, 1.28, z)); g.add(mesh(cyl(0.22, 0.22, 0.08, 12), mat(0x3a3a44), -1.15, 1.5, z)); }
      bench(g, -0.6, L * 0.55, PI / 2);
      lamp(g, -1.15, L * 0.3, 2.4); lamp(g, -1.15, L * 0.72, 2.4);
      // 끝의 빨간 등대 (줄무늬 + 전망대 난간 + 불빛)
      const e = L - 1.0, lh = new THREE.Group(); lh.position.set(0, 1.05, e); g.add(lh);
      lh.add(tbox(2.2, 0.4, 2.2, 'ashlar', 0xc8c2b6, 0, 0, 0, 0.06, 1));
      lh.add(mesh(lathe('p4lh', [[0.0001, 0], [0.75, 0], [0.62, 1.4], [0.52, 3.2], [0.0001, 3.2]], 20), mat(0xd9443a), 0, 0.4, 0));
      for (const y of [1.0, 2.2]) lh.add(mesh(cyl(0.66 - y * 0.04, 0.68 - y * 0.04, 0.4, 20), mat(0xffffff), 0, 0.4 + y, 0));
      lh.add(mesh(cyl(0.85, 0.85, 0.1, 20), mat(0x3a3a44), 0, 3.65, 0));
      for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; lh.add(mesh(cyl(0.025, 0.025, 0.45, 5), mat(0x3a3a44), Math.cos(a) * 0.8, 3.9, Math.sin(a) * 0.8)); }
      lh.add(mesh(geo('p4lhr', () => new THREE.TorusGeometry(0.8, 0.03, 6, 24)), mat(0x3a3a44), 0, 4.12, 0).rotateX(PI / 2));
      lh.add(mesh(cyl(0.42, 0.42, 0.75, 14), glassM(0xfff4c0), 0, 4.1, 0)); lit(lh, sphere(0.24, 12, 10), 0xffe680, 0, 4.1, 0);
      lh.add(mesh(geo('p4lhc', () => new THREE.ConeGeometry(0.55, 0.55, 16)), mat(0xd9443a), 0, 4.75, 0)); lh.add(mesh(sphere(0.08, 8, 6), mat(0x3a3a44), 0, 5.05, 0));
      T.addSolid(BW.x, BW.z0 + e, 1.2, 'breakwater_lh');
    },
    ctower(g) {
      const L = QT.z1 - QT.z0, tz = QT.tz - QT.z0;
      g.add(tbox(8.4, 4.6, L, 'ashlar', 0xd2ccc0, 0, -3.55, L / 2, 0.08, 1.5));
      for (const s of [-1, 1]) for (let z = 2; z < L - 1; z += 3.2) { const ty = add(g, geo('p4tire', () => new THREE.TorusGeometry(0.32, 0.12, 8, 16)), mat(0x2b2b30), s * 4.25, 0.5, z); ty.rotation.y = PI / 2; }
      for (const [x, z] of [[-3.6, 2], [3.6, 2], [-3.6, L - 1.2], [3.6, L - 1.2]]) { g.add(mesh(cyl(0.18, 0.22, 0.5, 12), mat(0x3a3a44), x, 1.3, z)); g.add(mesh(cyl(0.25, 0.25, 0.08, 12), mat(0x3a3a44), x, 1.56, z)); }
      const T0 = new THREE.Group(); T0.position.set(0, 1.05, tz); T0.rotation.y = PI; g.add(T0);   // 문이 북쪽(육지)을 봄
      T0.add(K.base(3.6, 3.6, 0.3, 0xd9cfc0, 'stone'));
      T0.add(tbox(3.6, 2.7, 3.6, 'stucco', 0xfbfaf5, 0, 0.3, 0, 0.1, 1));
      const dr = K.door(1.1, 2.0, 0x2f6a8a, { lamp: true, matColor: 0x2f6a8a }); dr.position.set(0, 0.32, 1.83); T0.add(dr);
      label(T0, '항구 관제탑', 2.4, 0.5, 0, 2.75, 1.86, '#2f6a8a', '#ffffff');
      T0.add(mesh(geo('p4tws', () => AC.scaleUV(new THREE.CylinderGeometry(1.05, 1.3, 6.2, 20), 4, 5)), tm('stucco', 0xfbfaf5), 0, 6.1, 0));
      for (const y of [4.2, 6.4]) T0.add(mesh(cyl(1.18 - (y - 4) * 0.035, 1.2 - (y - 4) * 0.035, 0.5, 20), mat(0xd9443a), 0, y, 0));
      for (const y of [5.2, 7.4]) { const wn = K.window(0.5, 0.6, { box: false, curtain: '#ffe0a0' }); wn.position.set(0, y, 1.13 - (y - 4) * 0.035); T0.add(wn); }
      // 꼭대기 유리 무전실 + 발코니
      T0.add(mesh(cyl(2.0, 2.0, 0.22, 24), mat(0x3a4450), 0, 9.25, 0));
      T0.add(mesh(cyl(1.55, 1.55, 1.6, 16), glassM(0xb8e4f4), 0, 10.15, 0));
      for (let i = 0; i < 8; i++) { const a = i * PI / 4; T0.add(mesh(box(0.1, 1.6, 0.1, 0.02), mat(0xffffff), Math.cos(a) * 1.56, 10.15, Math.sin(a) * 1.56)); }
      for (let i = 0; i < 20; i++) { const a = i / 20 * PI * 2; T0.add(mesh(cyl(0.025, 0.025, 0.6, 5), mat(0xffffff), Math.cos(a) * 1.95, 9.65, Math.sin(a) * 1.95)); }
      T0.add(mesh(geo('p4twr', () => new THREE.TorusGeometry(1.95, 0.04, 6, 32)), mat(0xffffff), 0, 9.95, 0).rotateX(PI / 2));
      lit(T0, sphere(0.3, 12, 10), 0xffe6a0, 0, 10.0, 0);
      const cap = K.cone(2.0, 1.1, 0xd9443a, 'rooftile', 20); cap.position.y = 11.5; T0.add(cap);
      T0.add(mesh(cyl(0.05, 0.05, 2.2, 6), mat(0x55595f), 0.4, 12.8, 0)); lit(T0, sphere(0.12, 10, 8), 0xff4030, 0.4, 13.95, 0);
      const dish = mesh(geo('p4dish', () => new THREE.SphereGeometry(0.4, 14, 8, 0, PI * 2, 0, PI / 2.4)), mat(0xf2f2f2), -0.5, 12.3, 0); dish.rotation.z = 1.1; T0.add(dish);
      const sock = mesh(geo('p4sock', () => new THREE.ConeGeometry(0.18, 0.9, 10, 1, true)), mat(0xff7a30), -0.95, 12.6, 0); sock.rotation.z = PI / 2; T0.add(sock);
      // 부두 소품
      bench(g, -3.0, tz - 3.6, PI / 2); crate(g, 0.6, 3.2, 1.05, tz - 3.2, 0.3); crate(g, 0.5, 3.4, 1.65, tz - 3.2, -0.2); crate(g, 0.7, 3.0, 1.05, tz + 3.0, 0.5, 0x8a6a4a);
      const ring = add(g, geo('p4ring', () => new THREE.TorusGeometry(0.34, 0.1, 10, 22)), mat(0xff6a3a), -4.25, 1.4, tz + 1.6); ring.rotation.y = PI / 2;
      lamp(g, -3.4, 1.8 + 0.0, 2.4).position.y = 1.05; lamp(g, 3.4, L - 1.6, 2.4).position.y = 1.05;
      T.addSolid(QT.x, QT.tz, 2.1, 'ctower');
    },
    orchard(g) {
      // 울타리 (북쪽 길 쪽에 문)
      const W2 = 9, D2 = 6.5;
      fence(g, -W2, -D2, W2, -D2); fence(g, -W2, -D2, -W2, D2); fence(g, W2, -D2, W2, D2); fence(g, -W2, D2, W2, D2, undefined, (x) => Math.abs(x + 1) < 1.5);
      // 문 아치 + 간판
      for (const s of [-1, 1]) g.add(mesh(box(0.22, 2.6, 0.22, 0.04), tm('plank', 0x9a6a44), -1 + s * 1.5, 1.3, D2));
      g.add(mesh(box(3.4, 0.22, 0.26, 0.04), tm('plank', 0x9a6a44), -1, 2.6, D2));
      plankSign(g, '사과 과수원', 2.2, -1, 2.25, D2 + 0.14);
      // 사과 (나무는 섬 나무와 같은 모양으로 따로 심음 → 아래 DECOR)
      for (const [tx, tz] of ORCH) { const s = 0.95; for (let i = 0; i < 9; i++) { const a = i * 2.4 + tx, el = -0.5 + (i % 4) * 0.25; add(g, sphere(0.14, 10, 8), mat(0xe8433b), tx + Math.cos(a) * Math.cos(el) * 1.5 * s, 3.3 * s + Math.sin(el) * 1.45 * s, tz + Math.sin(a) * Math.cos(el) * 1.5 * s); } }
      // 사다리 · 수확 상자 · 외바퀴 수레 · 작은 창고
      const lad = new THREE.Group(); lad.position.set(-4.6, 0, -1.6); lad.rotation.set(-0.28, 0.4, 0); g.add(lad);
      for (const s of [-0.26, 0.26]) lad.add(mesh(box(0.08, 2.8, 0.08, 0.02), tm('plank', 0xc8a070), s, 1.4, 0)); for (let i = 0; i < 6; i++) lad.add(mesh(box(0.52, 0.06, 0.07, 0.02), tm('plank', 0xc8a070), 0, 0.35 + i * 0.44, 0));
      for (const [x, z, r] of [[0.2, 0.6, 0.1], [1.0, 0.8, -0.2], [0.6, 0.2, 0.4]]) { const c = crate(g, 0.62, x, 0, z, r, 0xd0a870); c.scale.y = 0.7; for (let i = 0; i < 6; i++) add(g, sphere(0.1, 8, 6), mat(i % 4 ? 0xe8433b : 0xe8b830), x - 0.2 + (i % 3) * 0.2, 0.46, z - 0.1 + Math.floor(i / 3) * 0.2); }
      const wb = new THREE.Group(); wb.position.set(3.0, 0, 1.6); wb.rotation.y = -0.5; g.add(wb);
      wb.add(tbox(0.9, 0.35, 0.6, 'plank', 0x6fae8a, 0, 0.35, 0, 0.04, 1)); wb.add(mesh(cyl(0.2, 0.2, 0.08, 12), mat(0x3a3a44), 0, 0.2, 0.42).rotateZ(PI / 2)); for (const s of [-0.22, 0.22]) wb.add(mesh(box(0.05, 0.05, 1.0, 0.01), tm('plank', 0x9a6a44), s, 0.45, -0.6));
      for (let i = 0; i < 5; i++) add(g, sphere(0.1, 8, 6), mat(0xe8433b), 2.9 + (i % 3) * 0.18 - 0.2, 0.75, 1.6 + Math.floor(i / 3) * 0.15);
      const sh = new THREE.Group(); sh.position.set(6.6, 0, -4.4); sh.rotation.y = -PI / 2; g.add(sh);
      sh.add(tbox(2.6, 2.0, 2.0, 'plank', 0xb8865a, 0, 0, 0, 0.05, 1)); const sr = K.gable(2.6, 2.0, 0.9, 0xc4553e, { kind: 'rooftile', wallKind: 'plank', wallColor: 0xb8865a, gableWindow: false, over: 0.3 }); sr.position.y = 2.0; sh.add(sr);
      const sd = K.door(0.8, 1.6, 0x6fae8a, { lamp: false, step: false, mat: false }); sd.position.set(0, 0, 1.02); sh.add(sd);
      bench(g, -6.4, 4.6, PI);
      T.addSolid(P.orchard.x + 6.6, P.orchard.z - 4.4, 1.3, 'orchard_shed');
    },
    pavilion(g) {
      // 길(동남쪽)을 보도록 회전
      const pv = new THREE.Group(); pv.rotation.y = PI / 2 + 0.35; g.add(pv);
      pv.add(tbox(5.2, 0.45, 5.2, 'ashlar', 0xcfc6b6, 0, 0, 0, 0.06, 1));
      for (const x of [-1.9, -0.65, 0.65, 1.9]) for (const z of [-1.9, 1.9]) pv.add(mesh(box(0.2, 0.5, 0.2, 0.04), tm('plank', 0x7a4a2c), x, 0.7, z));
      pv.add(tbox(4.4, 0.16, 4.4, 'plank', 0xc89a6a, 0, 0.9, 0, 0.03, 1));
      const PIL = 0x8a4e2c, RED2 = 0xa8322a, GRN = 0x2f7a5a;
      for (const x of [-2, 2]) for (const z of [-2, 2]) { pv.add(mesh(cyl(0.15, 0.17, 2.6, 12), tm('plank', PIL), x, 2.36, z)); pv.add(mesh(cyl(0.24, 0.24, 0.18, 12), tm('stone', 0xd8d0c4), x, 1.06, z)); }
      for (const [x, z, rx] of [[0, -2, 0], [0, 2, 0], [-2, 0, 1], [2, 0, 1]]) { const b = mesh(box(rx ? 0.24 : 4.4, 0.3, rx ? 4.4 : 0.24, 0.04), mat(RED2), x, 3.55, z); pv.add(b); const b2 = mesh(box(rx ? 0.26 : 4.42, 0.12, rx ? 4.42 : 0.26, 0.03), mat(GRN), x, 3.78, z); pv.add(b2); }
      // 난간 (뒤 · 옆)
      for (const [x, z, rx] of [[0, -2.1, 0], [-2.1, 0, 1], [2.1, 0, 1]]) { pv.add(mesh(box(rx ? 0.08 : 4.2, 0.08, rx ? 4.2 : 0.08, 0.02), tm('plank', PIL), x, 1.45, z)); for (let i = -4; i <= 4; i++) pv.add(mesh(box(0.06, 0.5, 0.06, 0.01), tm('plank', PIL), rx ? x : i * 0.48, 1.2, rx ? i * 0.48 : z)); }
      // 기와 모임지붕 + 살짝 올라간 처마 끝
      const rf = K.hip(6.0, 6.0, 1.7, 0x4a4f58, 'rooftile'); rf.position.y = 3.85; pv.add(rf);
      pv.add(mesh(box(0.5, 0.3, 0.5, 0.1), mat(0x3a3f48), 0, 5.6, 0));
      for (const [x, z] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) { const t = mesh(geo('p4eave', () => new THREE.ConeGeometry(0.16, 0.6, 6)), mat(0x3a3f48), x, 4.05, z); t.rotation.set(z * 0.12, 0, -x * 0.12); pv.add(t); }
      // 평상 위: 화투 담요 · 방석 · 주전자 · 고무신 · 디딤돌
      pv.add(mesh(box(1.4, 0.04, 1.0, 0.02), mat(0xb02a2a), 0.2, 1.0, 0.1));
      for (let i = 0; i < 8; i++) pv.add(mesh(box(0.14, 0.012, 0.2, 0.004), mat(i % 3 ? 0xf8f4ea : 0xd8312a), -0.25 + (i % 4) * 0.22, 1.03, -0.15 + Math.floor(i / 4) * 0.3));
      for (const [x, z, c] of [[-1.2, 0.2, 0x6a8ac8], [1.5, 0.2, 0xe89a5a], [0.2, -1.2, 0x8ab86a], [0.2, 1.4, 0xd86a8a]]) { const c2 = mesh(cyl(0.34, 0.34, 0.12, 14), mat(c), x, 1.04, z); pv.add(c2); }
      pv.add(mesh(cyl(0.16, 0.2, 0.26, 12), mat(0xc8a040), -1.5, 1.12, -1.4)); pv.add(mesh(sphere(0.06, 8, 6), mat(0x3a3a44), -1.5, 1.3, -1.4));
      pv.add(tbox(1.2, 0.3, 0.7, 'ashlar', 0xd8d0c4, 0, 0, 2.95, 0.05, 1));
      for (const x of [-0.25, 0.15]) { pv.add(mesh(box(0.2, 0.1, 0.4, 0.05), mat(0xf4f4f4), x, 0.36, 2.95)); }
      // 느티나무 (큰 둥근 나무 — 섬 나무 모양)
      const zx = -3.6, zz = -3.0, zt = new THREE.Group(); zt.position.set(zx, 0, zz); g.add(zt);
      zt.add(mesh(treeTrunk(0.55, 5.2), tm('bark', 0x8a6040), 0, 0, 0));
      for (const [x, y, z, r] of [[0, 6.2, 0, 2.6], [-1.8, 5.5, 0.6, 1.9], [1.8, 5.6, -0.4, 2.0], [0.4, 5.2, 1.9, 1.8], [-0.4, 5.3, -1.9, 1.8], [0.2, 7.7, 0.2, 1.7], [1.4, 6.8, 1.2, 1.4]]) add(zt, roundLeaf(1), tm('leaf', 0x5fae4a), x, y, z).scale.setScalar(r);
      for (const [x, z] of [[2.5, -1.6], [-2.2, 2.6]]) bush(g, x + zx * 0.2, z, 1, 0xffffff);
      T.addSolid(P.pavilion.x, P.pavilion.z, 2.6, 'pavilion'); T.addSolid(P.pavilion.x + zx, P.pavilion.z + zz, 0.8, 'zelkova');
    },
    treehouse(g) {
      g.add(mesh(treeTrunk(0.75, 8.5), tm('bark', 0x8a6040), 0, 0, 0));
      for (const [x, y, z, r] of [[0, 9.2, 0, 2.8], [-2.0, 8.4, 0.8, 2.0], [2.0, 8.6, -0.6, 2.1], [0.5, 8.0, -2.0, 1.9], [-0.6, 10.8, -0.2, 1.9], [1.6, 9.9, 1.4, 1.5]]) add(g, roundLeaf(1), tm('leaf', 0x58a648), x, y, z).scale.setScalar(r);
      // 받침 기둥 + 판자 바닥 + 난간
      for (const [x, z] of [[-1.5, 1.8], [1.6, 1.8]]) { const st = mesh(box(0.16, 4.2, 0.16, 0.03), tm('plank', 0x8a5a36), x, 2.1, z); g.add(st); }
      g.add(tbox(4.0, 0.2, 3.8, 'plank', 0xb88a5a, 0, 4.2, 0.5, 0.03, 1));
      for (const [x, z, rx, L] of [[0, 2.35, 0, 4.0], [-1.95, 0.5, 1, 3.8], [1.95, 0.5, 1, 3.8]]) { g.add(mesh(box(rx ? 0.08 : L, 0.08, rx ? L : 0.08, 0.02), tm('plank', 0x9a6a44), x, 5.1, z)); for (let i = -4; i <= 4; i++) if (!(z > 2 && Math.abs(i) < 1)) g.add(mesh(box(0.06, 0.7, 0.06, 0.01), tm('plank', 0x9a6a44), rx ? x : i * L / 9, 4.75, rx ? z + i * L / 9 : z)); }
      // 판잣집
      const hut = new THREE.Group(); hut.position.set(0, 4.4, -0.2); g.add(hut);
      hut.add(tbox(2.6, 1.8, 2.0, 'plank', 0xd0a070, 0, 0, 0, 0.04, 1));
      const hr = K.gable(2.6, 2.0, 1.0, 0xd9643a, { kind: 'shingle', wallKind: 'plank', wallColor: 0xd0a070, over: 0.35 }); hr.position.y = 1.8; hut.add(hr);
      const hd2 = K.door(0.7, 1.3, 0x6fae8a, { lamp: false, step: false, mat: false }); hd2.position.set(0.5, 0, 1.02); hut.add(hd2);
      const hw2 = K.window(0.55, 0.5, { box: false, curtain: '#ffe0a0' }); hw2.position.set(-0.6, 1.0, 1.02); hut.add(hw2);
      label(hut, '비밀기지', 0.9, 0.28, 0.5, 1.5, 1.04, '#fff4dc', '#6a4028');
      // 줄사다리 · 그네 · 깃발 · 삼각 깃발줄 · 랜턴
      for (const s of [-0.28, 0.28]) g.add(mesh(cyl(0.03, 0.03, 4.3, 5), mat(0xd8c08a), 0 + s, 2.15, 2.5));
      for (let i = 0; i < 9; i++) g.add(mesh(box(0.62, 0.06, 0.1, 0.02), tm('plank', 0xb88a5a), 0, 0.3 + i * 0.47, 2.5));
      for (const s of [-0.35, 0.35]) g.add(mesh(cyl(0.02, 0.02, 3.4, 4), mat(0xd8c08a), 2.6 + s, 2.5, -0.6));
      g.add(mesh(box(0.8, 0.07, 0.3, 0.02), tm('plank', 0xc8784a), 2.6, 0.8, -0.6));
      g.add(mesh(cyl(0.035, 0.035, 2.0, 6), mat(0x6a4a30), -1.7, 6.2, -1.0)); const fl = mesh(box(0.8, 0.5, 0.02, 0.01), mat(0xffd84a), -1.28, 6.9, -1.0); g.add(fl); label(g, '★', 0.3, 0.3, -1.28, 6.9, -0.98, '#ffd84a', '#d9443a');
      for (let i = 0; i < 7; i++) { const t = mesh(geo('p4pen', () => new THREE.ConeGeometry(0.14, 0.3, 3)), mat([0xff6f86, 0xffd84a, 0x6ab0ff, 0x8ad86a][i % 4]), -1.8 + i * 0.6, 5.55 - Math.sin(i / 6 * PI) * 0.2, 2.36); t.rotation.x = PI; g.add(t); }
      lit(g, sphere(0.12, 10, 8), 0xffd890, 1.6, 6.0, 1.4);
      T.addSolid(P.treehouse.x, P.treehouse.z, 1.0, 'treehouse');
    },
    memorial(g) {
      // 둥근 돌담 정원 (길 쪽 동남쪽으로 열림)
      const R = 5, nd = MAP.N.m_mem || [P.memorial.x, P.memorial.z + 6], open = Math.atan2(nd[1] - P.memorial.z, nd[0] - P.memorial.x);
      g.add(mesh(geo('p4memfloor', () => AC.scaleUV(new THREE.CircleGeometry(R - 0.3, 32).rotateX(-PI / 2), 4, 4)), tm('stone', 0xe6e0d2), 0, 0.04, 0, false));
      for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2; if (Math.abs(((a - open + PI * 3) % (PI * 2)) - PI) < 0.45) continue; const s = tbox(1.15, 0.55, 0.6, 'ashlar', 0xcfc6b6, Math.cos(a) * R, 0, Math.sin(a) * R, 0.1, 1); s.rotation.y = -a + PI / 2; g.add(s); const h = mesh(sphere(0.42, 10, 8), tm('leaf', 0x5fae4a), Math.cos(a) * (R + 0.6), 0.45, Math.sin(a) * (R + 0.6)); h.scale.set(1.3, 0.85, 1.3); g.add(h); }
      // 가운데 비석 + 작은 돌탑들
      g.add(tbox(1.4, 0.25, 0.7, 'ashlar', 0xbdb6aa, 0, 0, -1.2, 0.05, 1));
      const st = tbox(1.0, 1.1, 0.25, 'marble', 0xf2efe8, 0, 0.25, -1.2, 0.1, 1); g.add(st);
      label(g, '기억해요', 0.7, 0.22, 0, 1.05, -1.06, '#f2efe8', '#6a6258');
      for (const [x, z, n] of [[-2.2, -1.6, 4], [2.3, -1.4, 3], [-1.6, 0.8, 3], [1.9, 1.0, 5], [-2.8, -0.2, 2]]) for (let k = 0; k < n; k++) { const s = mesh(sphere(0.3 - k * 0.05, 10, 8), tm('stone', 0xc8c0b2), x + (k % 2) * 0.04, 0.12 + k * 0.26, z); s.scale.y = 0.55; g.add(s); }
      // 풍경이 걸린 나무 틀
      const pg = new THREE.Group(); pg.position.set(0, 0, -3.3); g.add(pg);
      for (const x of [-1.8, 1.8]) pg.add(mesh(box(0.18, 2.6, 0.18, 0.03), tm('plank', 0x7a5236), x, 1.3, 0));
      pg.add(mesh(box(4.2, 0.18, 0.24, 0.03), tm('plank', 0x7a5236), 0, 2.65, 0));
      const roof = K.gable(4.4, 0.9, 0.35, 0x4a4f58, { kind: 'rooftile', wallKind: false, over: 0.2 }); roof.position.y = 2.75; pg.add(roof);
      for (let i = 0; i < 7; i++) { const x = -1.5 + i * 0.5, ch = new THREE.Group(); ch.position.set(x, 2.55, 0.05); pg.add(ch); ch.add(mesh(cyl(0.006, 0.006, 0.35, 3), mat(0x777777), 0, -0.17, 0)); ch.add(mesh(geo('p4bell', () => new THREE.CylinderGeometry(0.07, 0.13, 0.2, 10, 1, true)), mat(0x7a9ab8), 0, -0.42, 0)); ch.add(mesh(box(0.1, 0.3, 0.01, 0.005), mat([0xffffff, 0xffd8e8, 0xd8e8ff, 0xfff2c0][i % 4]), 0, -0.72, 0)); }
      // 리본 단 어린 나무 · 하얀 꽃밭 · 돌 등 · 벤치
      const yt = new THREE.Group(); yt.position.set(-2.6, 0, 1.9); g.add(yt); yt.add(mesh(treeTrunk(0.15, 2.0), tm('bark', 0x9a7050), 0, 0, 0));
      for (const [x, y, z, r] of [[0, 2.4, 0, 0.9], [0.5, 2.1, 0.3, 0.6], [-0.5, 2.2, -0.2, 0.6]]) add(yt, roundLeaf(1), tm('leaf', 0x7ac06a), x, y, z).scale.setScalar(r);
      for (let i = 0; i < 5; i++) { const r = mesh(box(0.06, 0.45, 0.01, 0.005), mat([0xffffff, 0xffd8e8, 0xfff2c0][i % 3]), Math.cos(i * 1.3) * 0.5, 1.6, Math.sin(i * 1.3) * 0.5); r.rotation.z = 0.15; yt.add(r); }
      for (const [x, z] of [[2.6, -2.6], [-1.2, -2.7], [3.2, 0.2]]) flowers(g, x, 0.12, z, 9, [0xffffff, 0xfff2c0, 0xd8e8ff], 0.55, (x * 7) | 0);
      for (const [x, z] of [[-0.9, 2.9], [2.4, 2.2]]) { const l = new THREE.Group(); l.position.set(x, 0, z); g.add(l); l.add(tbox(0.4, 0.5, 0.4, 'ashlar', 0xcfc6b6, 0, 0, 0, 0.04, 1)); l.add(tbox(0.55, 0.12, 0.55, 'ashlar', 0xcfc6b6, 0, 0.5, 0, 0.03, 1)); lit(l, sphere(0.1, 8, 6), 0xffe0a0, 0, 0.72, 0); l.add(mesh(geo('p4lcap', () => new THREE.ConeGeometry(0.36, 0.26, 4)), tm('ashlar', 0xcfc6b6), 0, 0.95, 0).rotateY(PI / 4)); }
      bench(g, -2.4, 0.2, PI / 2 + 0.3);
      T.addSolid(P.memorial.x, P.memorial.z - 1.2, 0.8, 'memorial_stone'); T.addSolid(P.memorial.x, P.memorial.z - 3.3, 1.0, 'memorial_chime');
    },
  };

  // 과수원 나무 자리 (섬 나무와 같은 모양으로 DECOR 에 심음)
  const ORCH = [];
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) ORCH.push([-6 + c * 4, -3.6 + r * 4.4]);

  // 새 장소 주변 나무 치우기 + 과수원 · 정자 근처 나무 심기 (월드가 만들어지기 전에)
  if (FM.DECOR && FM.DECOR.trees) {
    const R = { flowershop: 7, warehouse: 7, orchard: 12, pavilion: 7, treehouse: 4.5, memorial: 7, metro: 9, studio: 7 };
    const a = FM.DECOR.trees;
    for (let i = a.length - 1; i >= 0; i--) for (const [id, r] of Object.entries(R)) { const p = P[id]; if (p && Math.hypot(a[i].x - p.x, a[i].z - p.z) < r) { a.splice(i, 1); break; } }
    if (P.orchard) for (const [x, z] of ORCH) a.push({ x: P.orchard.x + x, z: P.orchard.z + z, kind: 'round', s: 0.95 });
  }

  let built = false;
  function build() {
    if (built || !FM.W || !FM.W.scene) return;
    built = true;
    for (const [id, fn] of Object.entries(OUT)) {
      const p = P[id]; if (!p) continue;
      try {
        const g = new THREE.Group(); g.name = 'pl4_' + id;
        if (id === 'breakwater') g.position.set(BW.x, 0, BW.z0);
        else if (id === 'ctower') g.position.set(QT.x, 0, QT.z0);
        else g.position.set(p.x, T.groundY(p.x, p.z) - 0.05, p.z);
        fn(g); FM.W.scene.add(g);
      } catch (e) { console.error('places4', id, e); }
    }
  }
  setTimeout(build, 2000);
  FM.bus && FM.bus.on('hour', build);
})();
