/* =========================================================
 *  새 장소 4 — 🚆 파도역(기차역) · 🌷 하나의 꽃집 · 📡 항구 관제탑 · 📦 부두 창고
 *              🌊 방파제 · 🍎 사과 과수원 · 🌳 느티나무 정자 · 🏠 나무 위 비밀기지 · 🎐 추모 정원
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM, MAP = FM.MAP, PM = FM.PM, T = FM.T;
  if (!MAP || !PM || !PM.BLD || !T) return;
  const BLD = PM.BLD, P = MAP.P, PI = Math.PI;
  const lam = c => new THREE.MeshLambertMaterial({ color: c });
  const glow = c => (PM.glowMat ? PM.glowMat(c) : new THREE.MeshBasicMaterial({ color: c }));
  const glass = c => new THREE.MeshLambertMaterial({ color: c, transparent: true, opacity: 0.55 });
  const add = (g, geo, m, x, y, z, ry = 0) => { const o = new THREE.Mesh(geo, typeof m === 'number' ? lam(m) : m); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const box = (g, w, h, d, m, x, y, z, ry) => add(g, new THREE.BoxGeometry(w, h, d), m, x, y, z, ry);
  const cyl = (g, rt, rb, h, m, x, y, z, s = 12) => add(g, new THREE.CylinderGeometry(rt, rb, h, s), m, x, y, z);
  const ball = (g, r, m, x, y, z, s = 8) => add(g, new THREE.SphereGeometry(r, s, Math.max(5, s - 2)), m, x, y, z);
  const sign = (g, t, w, h, x, y, z, bg = '#3b2b20', fg = '#fff8e8', ry = 0) => { const s = PM.sign(t, w, h, bg, fg); s.position.set(x, y, z); s.rotation.y = ry; g.add(s); return s; };
  const roof = (g, w, d, h, c, y) => { const r = add(g, new THREE.ConeGeometry(Math.SQRT1_2, 1, 4), c, 0, y + h / 2, 0); r.rotation.y = PI / 4; r.scale.set(w, h, d); return r; };
  const planter = (g, x, z, c = 0xff8fb1) => { box(g, 0.9, 0.45, 0.45, 0x8a5a36, x, 0.22, z); for (let i = 0; i < 4; i++) ball(g, 0.16, i % 2 ? c : 0xfff2a8, x - 0.3 + i * 0.2, 0.55, z, 6); };
  const lampPost = (g, x, z, h = 2.6) => { cyl(g, 0.06, 0.08, h, 0x2e3a33, x, h / 2, z); ball(g, 0.2, glow(0xffe2a0), x, h + 0.1, z); cyl(g, 0.24, 0.05, 0.14, 0x2e3a33, x, h + 0.3, z); };
  const bench = (g, x, z, ry = 0) => { const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = ry; box(b, 1.6, 0.08, 0.45, 0xb07a4a, 0, 0.45, 0); box(b, 1.6, 0.4, 0.06, 0xb07a4a, 0, 0.72, -0.2); for (const s of [-0.7, 0.7]) box(b, 0.08, 0.45, 0.4, 0x3a3a3a, s, 0.22, 0); g.add(b); return b; };
  const tree = (g, x, z, s = 1, leaf = 0x6fb35a, fruit) => {
    cyl(g, 0.16 * s, 0.24 * s, 1.6 * s, 0x7a5236, x, 0.8 * s, z, 7);
    const c = add(g, new THREE.IcosahedronGeometry(1.1 * s, 0), leaf, x, 2.1 * s, z); c.scale.set(1, 0.85, 1);
    if (fruit) for (let i = 0; i < 7; i++) { const a = i * 0.9; ball(g, 0.17 * s, fruit, x + Math.cos(a) * 0.95 * s, (1.7 + (i % 3) * 0.35) * s, z + Math.sin(a) * 0.95 * s, 6); }
  };

  // ---------------------------------------------------------
  // 🚆 파도역 — 나무 대합실 + 승강장 캐노피 + 철길 + 꼬마 기차
  // ---------------------------------------------------------
  BLD.station = (p) => {
    const g = new THREE.Group(); const { w, d } = p.bld;
    box(g, w + 1, 0.4, d + 6, 0xd8d0c0, 0, 0.2, -2.5);                 // 승강장 바닥
    box(g, w + 1, 0.06, 0.3, 0xf2d24a, 0, 0.43, -d / 2 - 4.3);          // 노란 안전선
    for (let i = -11; i <= 11; i++) box(g, 0.35, 0.12, 2.2, 0x6a4a34, i * 1.4, 0.06, -d / 2 - 6.4);   // 침목
    for (const s of [-0.7, 0.7]) box(g, 31, 0.1, 0.12, 0x8a8f96, 0, 0.18, -d / 2 - 6.4 + s);           // 레일
    // 대합실
    const hw = w - 3, hd = d - 1.5;
    box(g, hw, 3.2, hd, 0xf6ecd8, 0, 2.0, 0);
    box(g, hw + 0.1, 0.5, hd + 0.1, 0x2f5a46, 0, 0.65, 0);
    for (const x of [-hw / 2, hw / 2]) box(g, 0.18, 3.2, hd + 0.12, 0x2f5a46, x, 2.0, 0);
    roof(g, hw + 2.2, hd + 2.2, 1.9, 0xb0503a, 3.6);
    box(g, 1.4, 2.2, 0.12, 0x2f5a46, 0, 1.5, hd / 2 + 0.02);           // 문
    box(g, 1.1, 1.9, 0.05, glass(0xcfeaff), 0, 1.55, hd / 2 + 0.1);
    for (const x of [-2.6, 2.6]) { box(g, 1.5, 1.1, 0.08, glass(0xfff0c0), x, 2.1, hd / 2 + 0.04); box(g, 1.7, 0.12, 0.2, 0x2f5a46, x, 1.5, hd / 2 + 0.1); planter(g, x, hd / 2 + 0.45); }
    // 지붕 위 둥근 시계 + 간판
    cyl(g, 0.55, 0.55, 0.14, 0xf8f4ea, 0, 4.6, hd / 2 + 0.4, 20).rotation.x = PI / 2;
    box(g, 0.05, 0.38, 0.03, 0x222222, 0, 4.66, hd / 2 + 0.5); box(g, 0.28, 0.05, 0.03, 0x222222, 0.1, 4.6, hd / 2 + 0.5);
    sign(g, '🚆 파도역', 2.6, 0.6, 0, 3.05, hd / 2 + 0.12, '#2f5a46', '#fff8e8');
    // 승강장 캐노피
    for (const x of [-w / 2, -w / 4, 0, w / 4, w / 2]) cyl(g, 0.09, 0.09, 3, 0x2f5a46, x, 1.7, -d / 2 - 3.6, 8);
    box(g, w + 1.2, 0.16, 3.2, 0xb0503a, 0, 3.25, -d / 2 - 2.8).rotation.x = -0.08;
    sign(g, '파도역 · PADO', 2.6, 0.5, 0, 2.7, -d / 2 - 4.2, '#ffffff', '#2f5a46', PI);
    for (const x of [-4.2, 4.2]) bench(g, x, -d / 2 - 1.6, PI);
    for (const x of [-w / 2 - 0.2, w / 2 + 0.2]) lampPost(g, x, d / 2 + 0.6);
    // 꼬마 기차 (2량)
    const tr = new THREE.Group(); tr.position.set(-2, 0.3, -d / 2 - 6.4); g.add(tr);
    for (const [x, c] of [[-3.2, 0x3b7bbf], [0.4, 0xf2efe6]]) {
      box(tr, 3.3, 1.6, 1.8, c, x, 1.15, 0); box(tr, 3.4, 0.2, 1.9, 0x2a3440, x, 2.05, 0);
      for (const wx of [-1, 0, 1]) box(tr, 0.6, 0.55, 1.84, glass(0xfff3c8), x + wx, 1.35, 0);
      for (const wx of [-1.1, 1.1]) for (const s of [-0.75, 0.75]) { const wh = cyl(tr, 0.28, 0.28, 0.12, 0x333333, x + wx, 0.3, s, 10); wh.rotation.x = PI / 2; }
    }
    box(tr, 0.4, 0.5, 1.2, 0x2a3440, -5.1, 0.9, 0); ball(tr, 0.16, glow(0xfff2b0), -5.3, 1.3, 0);
    return g;
  };
  BLD.exitStation = (label) => {
    const g = new THREE.Group();
    box(g, 3.6, 0.3, 3, 0xd8d0c0, 0, 0.15, 0);
    for (const x of [-1.5, 1.5]) cyl(g, 0.07, 0.07, 2.4, 0x2f5a46, x, 1.4, -1.1, 8);
    box(g, 3.8, 0.12, 1.8, 0xb0503a, 0, 2.6, -0.6).rotation.x = 0.12;
    bench(g, 0, -0.9);
    sign(g, '🚆 ' + label, 3.0, 0.6, 0, 3.1, 0.4, '#2f5a46', '#fff8e8');
    planter(g, 1.4, 1.1, 0xffd84a);
    return g;
  };

  // ---------------------------------------------------------
  // 🌷 하나의 꽃집
  // ---------------------------------------------------------
  BLD.flowershop = (p) => {
    const g = new THREE.Group(); const { w, d, h } = p.bld;
    box(g, w, h - 1, d, 0xfaf6ee, 0, (h - 1) / 2, 0);
    box(g, w + 0.1, 0.6, d + 0.1, 0x7aa58a, 0, 0.3, 0);
    roof(g, w + 1.2, d + 1.2, 1.6, 0xe9967a, h - 1);
    box(g, w - 1.2, 2.0, 0.08, glass(0xdff6ec), 0, 1.9, d / 2 + 0.02);
    for (const x of [-w / 2 + 0.6, -1, 1, w / 2 - 0.6]) box(g, 0.14, 2.3, 0.14, 0x4f7a5f, x, 1.95, d / 2 + 0.05);
    box(g, 1.1, 2.0, 0.1, 0x4f7a5f, 0, 1.0, d / 2 + 0.08);
    // 안쪽에 보이는 꽃들
    for (let i = 0; i < 12; i++) ball(g, 0.2, [0xff8fb1, 0xffd84a, 0xffffff, 0xc59cff, 0xff6f61][i % 5], -w / 2 + 1 + (i % 6) * 0.55 + (i > 5 ? 3.3 : 0) * 0, 1.2 + (i > 5 ? 0.5 : 0), d / 2 - 0.5, 6);
    // 줄무늬 차양
    for (let i = 0; i < 8; i++) box(g, (w + 0.4) / 8, 0.06, 1.3, i % 2 ? 0xffffff : 0x6fae86, -w / 2 - 0.2 + (i + 0.5) * (w + 0.4) / 8, h - 1.4, d / 2 + 0.6).rotation.x = 0.35;
    sign(g, '🌷 하나의 꽃집', 3.6, 0.75, 0, h - 0.6, d / 2 + 0.06, '#4f7a5f', '#fffaf0');
    // 계단식 꽃 양동이
    for (const sx of [-1, 1]) {
      const x = sx * (w / 2 - 1.3);
      box(g, 1.8, 0.4, 0.5, 0x9a6a44, x, 0.2, d / 2 + 0.8); box(g, 1.8, 0.8, 0.4, 0x9a6a44, x, 0.4, d / 2 + 0.4);
      for (let i = 0; i < 4; i++) for (const [z, y] of [[d / 2 + 0.8, 0.55], [d / 2 + 0.4, 0.95]]) {
        cyl(g, 0.16, 0.12, 0.3, 0xa9b4bd, x - 0.6 + i * 0.4, y, z, 8);
        for (let k = 0; k < 3; k++) ball(g, 0.11, [0xff8fb1, 0xffd84a, 0xffffff, 0xc59cff, 0xff6f61][(i + k + (y > 0.6 ? 2 : 0)) % 5], x - 0.66 + i * 0.4 + k * 0.06, y + 0.3 + (k % 2) * 0.08, z + (k - 1) * 0.06, 6);
      }
    }
    // 걸이 화분
    for (const x of [-w / 2 + 0.3, w / 2 - 0.3]) { cyl(g, 0.01, 0.01, 0.6, 0x444444, x, h - 1.9, d / 2 + 1.1, 4); const b = ball(g, 0.3, 0x7ac06a, x, h - 2.3, d / 2 + 1.1, 7); b.scale.y = 0.7; }
    lampPost(g, w / 2 + 0.8, d / 2 + 1.2, 2.4);
    return g;
  };

  // ---------------------------------------------------------
  // 📡 항구 관제탑
  // ---------------------------------------------------------
  BLD.ctower = (p) => {
    const g = new THREE.Group(); const { h } = p.bld;
    box(g, 4.4, 2.6, 4.4, 0xf4f2ec, 0, 1.3, 0);
    box(g, 1.1, 2.0, 0.1, 0x2f6a8a, 0, 1.0, 2.22);
    cyl(g, 1.2, 1.6, h - 4, 0xf8f8f4, 0, 2.6 + (h - 4) / 2, 0, 16);
    for (let i = 0; i < 3; i++) cyl(g, 1.25 - i * 0.12 + 0.05, 1.3 - i * 0.12 + 0.05, 0.3, 0xd9443a, 0, 3.6 + i * 2, 0, 16);
    const top = h - 1.4;
    cyl(g, 2.1, 2.1, 0.2, 0x3a4450, 0, top - 1.2, 0, 20);
    cyl(g, 1.8, 1.8, 1.6, glass(0x9fd8f0), 0, top - 0.3, 0, 16);
    for (let i = 0; i < 8; i++) { const a = i * PI / 4; box(g, 0.08, 1.6, 0.08, 0x3a4450, Math.cos(a) * 1.8, top - 0.3, Math.sin(a) * 1.8); }
    for (let i = 0; i < 16; i++) { const a = i * PI / 8; box(g, 0.05, 0.6, 0.05, 0xdddddd, Math.cos(a) * 2.05, top - 0.85, Math.sin(a) * 2.05); }
    cyl(g, 0.2, 2.2, 0.8, 0xd9443a, 0, top + 0.9, 0, 16);
    cyl(g, 0.04, 0.04, 2, 0x555555, 0, top + 2.2, 0, 6); ball(g, 0.14, glow(0xff5040), 0, top + 3.25, 0);
    box(g, 1.2, 0.05, 0.4, 0xdddddd, 0.5, top + 2.6, 0);
    sign(g, '📡 항구 관제탑', 2.8, 0.6, 0, 2.95, 2.25, '#2f6a8a', '#ffffff');
    bench(g, -2.6, 2.6, PI / 2);
    return g;
  };

  // ---------------------------------------------------------
  // 📦 부두 창고 7호
  // ---------------------------------------------------------
  BLD.warehouse = (p) => {
    const g = new THREE.Group(); const { w, d, h } = p.bld;
    box(g, w, h - 1.6, d, 0x5f8a86, 0, (h - 1.6) / 2, 0);
    for (let i = 0; i < 20; i++) box(g, 0.08, h - 1.6, 0.06, 0x4c726e, -w / 2 + (i + 0.5) * w / 20, (h - 1.6) / 2, d / 2 + 0.03);
    for (const sz of [-1, 1]) { const r = box(g, w + 0.5, 0.16, d / 2 + 0.5, 0x8a4b36, 0, h - 1.6 + 0.75, sz * (d / 4 + 0.05)); r.rotation.x = sz * 0.36; }
    for (const sx of [-1, 1]) { const t = add(g, new THREE.ConeGeometry(d / 2 + 0.1, 1.5, 3), 0x5f8a86, sx * (w / 2 - 0.01), h - 1.6 + 0.5, 0); t.rotation.set(0, sx * PI / 2, PI / 2 * 0); t.scale.set(1, 1, 0.01); }
    box(g, 3.6, 3.0, 0.14, 0x9a5a3a, 0.4, 1.5, d / 2 + 0.1);
    for (let i = 0; i < 4; i++) box(g, 3.6, 0.06, 0.04, 0x7a4028, 0.4, 0.4 + i * 0.75, d / 2 + 0.19);
    sign(g, '7', 1.0, 1.0, -3.3, 2.5, d / 2 + 0.06, '#f2efe6', '#5f3a2a');
    sign(g, '📦 부두 창고', 2.6, 0.55, 0.4, 3.35, d / 2 + 0.2, '#3b2b20', '#f2efe6');
    for (const [x, z, s] of [[-w / 2 - 0.6, d / 2 - 0.5, 1], [-w / 2 - 0.6, d / 2 - 1.5, 0.8], [-w / 2 - 0.55, d / 2 - 1, 0.7]]) box(g, s, s, s, 0xb08850, x, s / 2 + (x === -w / 2 - 0.55 ? 1 : 0), z);
    for (const x of [w / 2 + 0.6, w / 2 + 1.3]) cyl(g, 0.35, 0.35, 0.9, 0x3b6ea5, x, 0.45, d / 2 - 0.6, 12);
    const rope = add(g, new THREE.TorusGeometry(0.35, 0.1, 6, 14), 0xc8a870, 2.8, 0.1, d / 2 + 1); rope.rotation.x = PI / 2;
    lampPost(g, -w / 2 + 0.3, d / 2 + 1, 3);
    return g;
  };

  // ---------------------------------------------------------
  // 야외 장소 (건물 없음)
  // ---------------------------------------------------------
  const BW = { x: 88, z1: 113 };
  { let zs = 80; while (zs < 110 && T.height(BW.x, zs) > 0.35) zs += 0.5; BW.z0 = zs - 1.5; T.FOOTBRIDGES.push({ x0: BW.x - 1.6, x1: BW.x + 1.6, z0: BW.z0, z1: BW.z1, y: 1.0 }); }
  if (P.breakwater) { P.breakwater.z = (BW.z0 + BW.z1) / 2; for (const s of P.breakwater.spots) s[1] = Math.min(BW.z1 - 1, Math.max(BW.z0 + 1, s[1])); }

  function tetra(g, x, y, z, ry) { const t = new THREE.Group(); t.position.set(x, y, z); t.rotation.set(ry * 0.7, ry, ry * 0.4); for (const [a, b] of [[0, 0], [1.9, 0], [1.9, 2.1], [1.9, 4.2]]) { const l = cyl(t, 0.22, 0.3, 1.1, 0xc9c6bd, 0, 0, 0, 7); l.rotation.set(a, b, 0); l.translateY(0.5); } g.add(t); }
  const OUT = {
    breakwater(g) {
      const L = BW.z1 - BW.z0;
      box(g, 3.2, 1.6, L, 0xcfcac0, 0, 0.2, L / 2);
      box(g, 3.3, 0.1, L, 0xbdb8ae, 0, 1.0, L / 2);
      for (let z = 1; z < L - 2; z += 1.6) for (const s of [-1, 1]) tetra(g, s * (2.4 + (z % 3) * 0.2), -0.2, z, z * 1.7 + s);
      for (let z = 3; z < L - 3; z += 5) for (const s of [-1.35, 1.35]) cyl(g, 0.14, 0.18, 0.45, 0x3a3a3a, s, 1.25, z, 8);
      // 끝의 빨간 등대
      const e = L - 0.8;
      cyl(g, 0.9, 1.05, 0.4, 0xbdb8ae, 0, 1.2, e, 14);
      cyl(g, 0.5, 0.7, 3.6, 0xd9443a, 0, 3.2, e, 14);
      for (const y of [2.2, 3.6]) cyl(g, 0.56 + (3.6 - y) * 0.03, 0.6 + (3.6 - y) * 0.03, 0.35, 0xffffff, 0, y, e, 14);
      cyl(g, 0.42, 0.42, 0.6, glass(0xfff0a0), 0, 5.3, e, 12); ball(g, 0.2, glow(0xffe680), 0, 5.3, e);
      add(g, new THREE.ConeGeometry(0.6, 0.6, 12), 0xd9443a, 0, 5.9, e);
      T.addSolid(BW.x, BW.z0 + e, 1.0, 'breakwater_lh');
    },
    orchard(g) {
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const x = -6 + c * 4, z = -5 + r * 4.2; if (r === 1 && (c === 1 || c === 2)) continue; tree(g, x, z, 1.05, 0x5fa24a, 0xd8312a); T.addSolid(P.orchard.x + x, P.orchard.z + z, 0.4, 'appletree'); }
      const lad = new THREE.Group(); lad.position.set(-2.2, 0, -4.6); lad.rotation.x = -0.25; g.add(lad);
      for (const s of [-0.25, 0.25]) box(lad, 0.07, 2.6, 0.07, 0xb08850, s, 1.3, 0); for (let i = 0; i < 6; i++) box(lad, 0.5, 0.05, 0.06, 0xb08850, 0, 0.3 + i * 0.42, 0);
      for (const [x, z] of [[-1.2, 0.4], [-0.4, 0.6], [-0.8, -0.3]]) { box(g, 0.7, 0.45, 0.5, 0xc49a62, x, 0.22, z); for (let i = 0; i < 5; i++) ball(g, 0.1, i % 3 ? 0xd8312a : 0xe8b830, x - 0.2 + i * 0.1, 0.48, z, 6); }
      bench(g, 0, 5, PI);
      sign(g, '🍎 사과 과수원', 1.8, 0.45, 2.2, 1.3, 1.2, '#7a5236', '#fff8e8');
      cyl(g, 0.05, 0.05, 1.2, 0x7a5236, 2.2, 0.6, 1.15, 6);
    },
    pavilion(g) {
      box(g, 4.2, 0.5, 4.2, 0x9a6a44, 0, 0.45, 0);
      for (let i = 0; i < 6; i++) box(g, 4.2, 0.04, 0.6, i % 2 ? 0xb88a5a : 0xc89a6a, 0, 0.72, -1.75 + i * 0.7);
      for (const x of [-1.9, 1.9]) for (const z of [-1.9, 1.9]) cyl(g, 0.12, 0.14, 3.0, 0x6a3e24, x, 2.1, z, 8);
      const r = add(g, new THREE.ConeGeometry(3.9, 1.5, 4), 0x4a4a52, 0, 4.25, 0); r.rotation.y = PI / 4;
      box(g, 4.6, 0.2, 4.6, 0x7a2e24, 0, 3.55, 0);
      box(g, 1.2, 0.03, 0.9, 0xb02a2a, 0.3, 0.76, 0.2);                         // 화투 담요
      for (let i = 0; i < 6; i++) box(g, 0.12, 0.01, 0.18, i % 2 ? 0xf8f4ea : 0xd8312a, 0 + i * 0.16, 0.79, 0.1 + (i % 3) * 0.1);
      for (const x of [-0.5, 0.5]) box(g, 0.22, 0.1, 0.36, 0xf0f0f0, x, 0.05, 2.5);  // 고무신
      // 느티나무
      cyl(g, 0.55, 0.85, 4, 0x6a4a30, -4.6, 2, -2.4, 9);
      for (const [x, y, z, s] of [[-4.6, 5.2, -2.4, 2.6], [-3.2, 4.6, -1.2, 1.9], [-5.8, 4.7, -3.4, 2.0], [-4.2, 6.2, -3.4, 1.8]]) add(g, new THREE.IcosahedronGeometry(s, 0), 0x6aa84f, x, y, z);
      T.addSolid(P.pavilion.x - 4.6, P.pavilion.z - 2.4, 0.9, 'zelkova');
    },
    treehouse(g) {
      cyl(g, 0.7, 1.0, 7, 0x7a5236, 0, 3.5, 0, 10);
      for (const [x, y, z, s] of [[0, 8, 0, 3], [1.6, 7.2, 1.2, 2.2], [-1.7, 7.3, -1, 2.3], [0.8, 9.2, -1.2, 2]]) add(g, new THREE.IcosahedronGeometry(s, 0), 0x5f9c48, x, y, z);
      box(g, 3.6, 0.2, 3.2, 0xa87a4a, 0, 4.6, 0.6);
      box(g, 2.4, 1.6, 2.0, 0xc49a62, 0.2, 5.5, 0.4);
      const rf = add(g, new THREE.ConeGeometry(1.9, 0.9, 4), 0xd9643a, 0.2, 6.75, 0.4); rf.rotation.y = PI / 4;
      box(g, 0.6, 0.9, 0.05, 0x5a3a22, 0.2, 5.25, 1.42);
      box(g, 0.5, 0.4, 0.05, glass(0xfff0c0), -0.7, 5.7, 1.42);
      box(g, 3.6, 0.5, 0.06, 0xa87a4a, 0, 4.95, 2.2); // 난간
      // 줄사다리
      for (const s of [-0.3, 0.3]) box(g, 0.04, 4.6, 0.04, 0xd8c08a, 1.2 + s, 2.3, 2.3);
      for (let i = 0; i < 9; i++) box(g, 0.7, 0.05, 0.08, 0xa87a4a, 1.2, 0.3 + i * 0.5, 2.3);
      cyl(g, 0.03, 0.03, 1.6, 0x555555, -1.6, 5.5, -0.8, 5); box(g, 0.8, 0.5, 0.02, 0xffd84a, -1.2, 6.0, -0.8);
      box(g, 0.6, 0.4, 0.4, 0x8a4b36, 2.2, 0.2, 1.5);
      T.addSolid(P.treehouse.x, P.treehouse.z, 1.1, 'treehouse');
    },
    memorial(g) {
      for (let i = 0; i < 9; i++) { const a = -PI * 0.9 + i * PI * 0.22; box(g, 0.9, 0.7, 0.9, 0x5f9c48, Math.cos(a) * 4.2, 0.35, Math.sin(a) * 4.2 - 1); }
      for (let i = 0; i < 7; i++) { const a = i * 0.9, r = 1 + (i % 3) * 0.6, x = Math.cos(a) * r, z = Math.sin(a) * r - 1; for (let k = 0; k < 3 - (i % 2); k++) { const s = ball(g, 0.28 - k * 0.07, 0xbdb6aa, x, 0.18 + k * 0.32, z, 7); s.scale.y = 0.6; } }
      // 풍경 틀
      for (const x of [-1.4, 1.4]) cyl(g, 0.07, 0.07, 2.4, 0x6a4a30, x, 1.2, -3, 6);
      box(g, 3.1, 0.1, 0.1, 0x6a4a30, 0, 2.4, -3);
      for (let i = 0; i < 5; i++) { const x = -1.1 + i * 0.55; cyl(g, 0.005, 0.005, 0.5, 0x888888, x, 2.1, -3, 3); add(g, new THREE.CylinderGeometry(0.08, 0.12, 0.18, 8, 1, true), 0x7aa0c8, x, 1.82, -3); box(g, 0.08, 0.22, 0.01, [0xffffff, 0xffd2ea, 0xd2e8ff][i % 3], x, 1.58, -3); }
      bench(g, -3, 1.2, PI);
      for (let i = 0; i < 6; i++) ball(g, 0.12, [0xffffff, 0xfff2a8, 0xc59cff][i % 3], -0.6 + i * 0.25, 0.15, 0.4 + (i % 2) * 0.15, 6);
      sign(g, '바람 언덕', 1.4, 0.4, 1.8, 0.9, 1.4, '#6a4a30', '#fff8e8');
      cyl(g, 0.04, 0.04, 0.8, 0x6a4a30, 1.8, 0.4, 1.36, 5);
    },
  };

  // 새 장소 주변 나무 치우기 (월드가 만들어지기 전에)
  if (FM.DECOR && FM.DECOR.trees) {
    const R = { flowershop: 7, ctower: 6, warehouse: 8, breakwater: 0, orchard: 10, pavilion: 7, treehouse: 4, memorial: 6 };
    const a = FM.DECOR.trees;
    for (let i = a.length - 1; i >= 0; i--) for (const [id, r] of Object.entries(R)) { const p = P[id]; if (p && r && Math.hypot(a[i].x - p.x, a[i].z - p.z) < r) { a.splice(i, 1); break; } }
  }

  let built = false;
  function build() {
    if (built || !FM.W || !FM.W.scene) return;
    built = true;
    for (const [id, fn] of Object.entries(OUT)) {
      const p = P[id]; if (!p) continue;
      try {
        const g = new THREE.Group(); g.name = 'pl4_' + id;
        const x = id === 'breakwater' ? BW.x : p.x, z = id === 'breakwater' ? BW.z0 : p.z;
        g.position.set(x, id === 'breakwater' ? 0 : T.groundY(x, z) - 0.05, z);
        fn(g); FM.W.scene.add(g);
      } catch (e) { console.error('places4', id, e); }
    }
  }
  setTimeout(build, 2000);
  FM.bus && FM.bus.on('hour', build);
})();
