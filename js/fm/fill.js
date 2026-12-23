/* =========================================================
 *  빈 땅 채우기 — 길 · 건물 말고 휑하던 풀밭을 동네 분위기에 맞게
 *   · 북동 고원 / 북쪽 온천 들 / 테라스 / 동쪽 해안 / 등대 곶 / 남쪽 들판 / 서쪽 해안
 *   · 숲 무리(기존 나무 시스템 · 충돌 그대로) · 들꽃 밭 · 바위 · 피크닉 · 석등 · 벌통 · 해바라기 밭 · 텃밭 · 새 물그릇
 *   · 길(보이는 폭 + 여유) · 건물 · 문 앞 · 장소 자리 · 물 · 모래 · 비탈 · 정원은 피함 (항상 같은 모습: 고정 난수)
 *   · 주민: 새 들꽃 밭 · 숲 옆에 '꽃 보기' · '나무 그늘' 자리가 생김
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM, T = FM.T, M = FM.MAP;
  if (!T || !M || !FM.W || !FM.W.build || !window.THREE) return;
  const PI = Math.PI;
  let seed = 20261222; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const pick = a => a[Math.floor(rnd() * a.length)];

  // 구역: [x0, x1, z0, z1], 분위기, 숲 무리 · 들꽃 밭 · 바위 무리 · 소품 개수
  const ZONES = [
    { id: 'ne', r: [40, 118, -122, -86], th: 'high', grove: 7, meadow: 6, rock: 4, picnic: 1, hive: 2 },
    { id: 'n', r: [-55, 25, -122, -95], th: 'zen', grove: 4, meadow: 4, rock: 4, lantern: 5 },
    { id: 'nw', r: [-86, -40, -80, -58], th: 'high', grove: 2, meadow: 3, rock: 2, hive: 1 },
    { id: 'nee', r: [98, 128, -90, -56], th: 'high', grove: 2, meadow: 2, rock: 2 },
    { id: 'ter', r: [-42, 130, -60, -24], th: 'terrace', grove: 6, meadow: 8, shrub: 22, rock: 2 },
    { id: 'east', r: [92, 130, -46, 26], th: 'coast', grove: 5, meadow: 4, rock: 3, grass: 6 },
    { id: 'se', r: [56, 124, 48, 84], th: 'coast', grove: 7, meadow: 6, rock: 4, grass: 8, picnic: 1 },
    { id: 's', r: [-6, 36, 40, 74], th: 'garden', grove: 3, meadow: 4, sun: 2, plot: 1, bath: 1, picnic: 1 },
    { id: 'sw', r: [-134, -98, 42, 84], th: 'coast', grove: 3, meadow: 3, rock: 2, grass: 4 },
    { id: 'w', r: [-134, -108, -34, 2], th: 'high', grove: 2, meadow: 3, rock: 2 },
  ];
  const inRect = (R, x, z) => R && x > R.x0 && x < R.x1 && z > R.z0 && z < R.z1;
  const slope = (x, z) => { const e = 0.8; return Math.max(Math.abs(T.height(x + e, z) - T.height(x - e, z)), Math.abs(T.height(x, z + e) - T.height(x, z - e))) / (2 * e); };
  const used = [];   // 이번에 놓은 것들의 [x, z, r]
  function free(x, z, r) {
    const RD = FM.ClearPath && FM.ClearPath.roadDist;
    if (RD && RD(x, z) < 2.4 + r) return false;
    if (T.inWater(x, z) || T.height(x, z) < 0.8 || T.surface(x, z) === 'sand' || T.coastVal(x, z) > 0.72) return false;
    if (T.blockedByBuilding(x, z, r + 1.6) || T.onStairs(x, z) || T.onBridge(x, z)) return false;
    if (slope(x, z) > 0.4 || slope(x + r * 0.7, z) > 0.45 || slope(x - r * 0.7, z) > 0.45 || slope(x, z + r * 0.7) > 0.45 || slope(x, z - r * 0.7) > 0.45) return false;
    if (inRect(FM.GARDEN_RECT, x, z) || inRect(FM.SUNSET_RECT, x, z)) return false;
    for (const p of Object.values(M.P)) {
      if (p.door && Math.hypot(p.door[0] - x, p.door[1] - z) < 6 + r) return false;
      if (!p.bld && p.r && Math.hypot(p.x - x, p.z - z) < p.r + r) return false;                 // 광장 · 축제장 같은 열린 장소
      for (const s of p.spots || []) if (Math.hypot(s[0] - x, s[1] - z) < 2.5 + r) return false;
    }
    for (const t of FM.DECOR.trees) if (Math.hypot(t.x - x, t.z - z) < r + 2.6) return false;
    for (const f of FM.DECOR.flowers) if (Math.hypot(f.x - x, f.z - z) < r + f.r + 1.5) return false;
    for (const [ux, uz, ur] of used) if (Math.hypot(ux - x, uz - z) < r + ur + 1.2) return false;
    return true;
  }
  // 구역 안에서 빈자리 하나 찾기
  function spotIn(R, r, tries = 160) { for (let i = 0; i < tries; i++) { const x = R[0] + rnd() * (R[1] - R[0]), z = R[2] + rnd() * (R[3] - R[2]); if (free(x, z, r)) return [x, z]; } return null; }

  const PLAN = { meadows: [], rocks: [], picnics: [], lanterns: [], hives: [], suns: [], plots: [], baths: [], shrubs: [], grass: [] };
  const SP = () => (FM.Sim && FM.Sim.SPOTS) || [];
  const addSpot = (x, z, tags) => SP().push({ x, z, tags, place: null, district: T.district(x, z), occ: null });

  function plan() {
    for (const Z of ZONES) {
      const R = Z.r;
      // 숲 무리: 가운데 하나 + 둘레 2~4그루 (분위기별 나무)
      for (let g = 0; g < (Z.grove || 0); g++) {
        const c = spotIn(R, 4.5); if (!c) break;
        used.push([c[0], c[1], 4.5]);
        const n = 3 + Math.floor(rnd() * 3);
        for (let i = 0; i < n; i++) {
          const a = i / n * PI * 2 + rnd(), d = i ? 2.6 + rnd() * 1.6 : 0, x = c[0] + Math.cos(a) * d, z = c[1] + Math.sin(a) * d;
          if (T.inWater(x, z) || T.blockedByBuilding(x, z, 1.4) || (FM.ClearPath && FM.ClearPath.roadDist(x, z) < 3) || slope(x, z) > 0.45 || FM.DECOR.trees.some(t => Math.hypot(t.x - x, t.z - z) < 2.8)) continue;
          const kind = Z.th === 'zen' ? (rnd() < 0.75 ? 'pine' : 'round') : Z.th === 'coast' ? (rnd() < 0.6 ? 'pine' : 'round') : Z.th === 'garden' ? (rnd() < 0.3 ? 'willow' : 'round') : (rnd() < 0.45 ? 'pine' : 'round');
          FM.DECOR.trees.push({ x, z, kind, s: 0.85 + rnd() * 0.55 });
          if (i === 0) addSpot(x + 1.4, z + 1.2, ['trees', 'bugs']);
        }
      }
      const put = (key, cnt, r, extra) => { for (let i = 0; i < (cnt || 0); i++) { const c = spotIn(R, r); if (!c) break; used.push([c[0], c[1], r]); PLAN[key].push(Object.assign({ x: c[0], z: c[1], r, th: Z.th, a: rnd() * PI * 2 }, extra ? extra() : {})); } };
      put('meadows', Z.meadow, 2.6, () => ({ r: 2.2 + rnd() * 1.6 }));
      put('rocks', Z.rock, 1.4);
      put('picnics', Z.picnic, 1.6);
      put('lanterns', Z.lantern, 0.6);
      put('hives', Z.hive, 1.2);
      put('suns', Z.sun, 2.4);
      put('plots', Z.plot, 3.2);
      put('baths', Z.bath, 0.8);
      put('shrubs', Z.shrub, 0.9);
      put('grass', Z.grass, 0.9);
    }
    for (const m of PLAN.meadows) addSpot(m.x + m.r + 0.4, m.z, ['flowers', 'bugs']);
    for (const s of PLAN.suns) addSpot(s.x + s.r + 0.5, s.z, ['flowers', 'bugs']);
  }

  // ---------------------------------------------------------
  // 3D
  // ---------------------------------------------------------
  const lam = (c, o) => new THREE.MeshLambertMaterial(Object.assign({ color: c }, o || {}));
  const tm = (k, c) => (FM.AC && FM.AC.tm ? FM.AC.tm(k, c) : lam(c));
  const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o; };
  const ctex = (k, w, h, draw) => FM.PM && FM.PM.ctex ? FM.PM.ctex(k, w, h, draw) : null;

  function rockGroup(p) {
    const g = new THREE.Group(), m = tm('stone', 0xbdb6a8), moss = lam(0x7aa860);
    const n = 2 + Math.floor(rnd() * 3);
    for (let i = 0; i < n; i++) {
      const s = i ? 0.3 + rnd() * 0.35 : 0.55 + rnd() * 0.4, a = rnd() * PI * 2, d = i ? 0.6 + rnd() * 0.5 : 0;
      const o = mesh(new THREE.DodecahedronGeometry(1, 0), m, Math.cos(a) * d, s * 0.45, Math.sin(a) * d); o.scale.set(s * 1.2, s * 0.8, s); o.rotation.set(rnd(), rnd() * 3, rnd() * 0.3); g.add(o);
      if (i === 0) { const mo = mesh(new THREE.SphereGeometry(1, 7, 4, 0, PI * 2, 0, PI / 2), moss, Math.cos(a) * d, s * 0.78, Math.sin(a) * d); mo.scale.set(s * 0.75, s * 0.22, s * 0.6); g.add(mo); T.addSolid(p.x, p.z, s * 1.05, 'rock'); }
    }
    return g;
  }
  function picnic(p) {
    const g = new THREE.Group();
    const tx = ctex('fillPicnic', 64, 64, (c, w, h) => { c.fillStyle = '#fff6ec'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(232,90,90,0.85)'; for (let i = 0; i < 4; i++) { c.fillRect(i * 16, 0, 8, h); c.fillRect(0, i * 16, w, 8); } });
    const bl = mesh(new THREE.PlaneGeometry(2.0, 1.6), tx ? new THREE.MeshLambertMaterial({ map: tx }) : lam(0xe86a6a), 0, 0.03, 0); bl.rotation.x = -PI / 2; bl.castShadow = false; g.add(bl);
    const wick = tm('wood', 0xc89a5a);
    g.add(mesh(new THREE.BoxGeometry(0.5, 0.3, 0.34), wick, 0.55, 0.18, -0.3));
    const h = mesh(new THREE.TorusGeometry(0.2, 0.025, 5, 12, PI), wick, 0.55, 0.33, -0.3); g.add(h);
    g.add(mesh(new THREE.BoxGeometry(0.52, 0.04, 0.36), lam(0xe86a6a), 0.55, 0.34, -0.3));
    for (const [x, z, c] of [[-0.3, 0.25, 0xffffff], [-0.05, 0.4, 0x8ad0e8]]) g.add(mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.12, 10), lam(c), x, 0.09, z));
    g.add(mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.03, 16), lam(0xffffff), -0.45, 0.05, -0.2));
    for (let i = 0; i < 5; i++) g.add(mesh(new THREE.SphereGeometry(0.05, 6, 4), lam([0xe83a3a, 0xffd84a, 0x8ac04a][i % 3]), -0.45 + Math.cos(i) * 0.1, 0.09, -0.2 + Math.sin(i) * 0.1));
    return g;
  }
  function lantern(p) {
    const g = new THREE.Group(), m = tm('stone', 0xc8c2b4);
    g.add(mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.14, 6), m, 0, 0.07, 0));
    g.add(mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.7, 8), m, 0, 0.49, 0));
    g.add(mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.1, 6), m, 0, 0.88, 0));
    g.add(mesh(new THREE.BoxGeometry(0.32, 0.3, 0.32), m, 0, 1.08, 0));
    for (const [x, z] of [[0, 0.161], [0.161, 0]]) g.add(mesh(new THREE.BoxGeometry(x ? 0.01 : 0.16, 0.16, z ? 0.01 : 0.16), lam(0xffe6a0, { emissive: 0x5a4010 }), x, 1.08, z));
    const roof = mesh(new THREE.ConeGeometry(0.42, 0.26, 4), m, 0, 1.36, 0); roof.rotation.y = PI / 4; g.add(roof);
    g.add(mesh(new THREE.SphereGeometry(0.07, 8, 6), m, 0, 1.53, 0));
    T.addSolid(p.x, p.z, 0.4, 'lantern');
    return g;
  }
  function hive(p) {
    const g = new THREE.Group(), w = tm('wood', 0xf4ead8), st = tm('wood', 0x9a6a3a);
    for (const [x, z] of [[-0.4, -0.3], [0.4, -0.3], [-0.4, 0.3], [0.4, 0.3]]) g.add(mesh(new THREE.BoxGeometry(0.08, 0.35, 0.08), st, x, 0.18, z));
    g.add(mesh(new THREE.BoxGeometry(1.0, 0.06, 0.8), st, 0, 0.38, 0));
    for (let i = 0; i < 3; i++) g.add(mesh(new THREE.BoxGeometry(0.7, 0.24, 0.55), i % 2 ? lam(0xf6d36a) : w, 0, 0.54 + i * 0.25, 0));
    const r = mesh(new THREE.BoxGeometry(0.82, 0.06, 0.66), st, 0, 1.3, 0); g.add(r);
    g.add(mesh(new THREE.BoxGeometry(0.2, 0.03, 0.02), lam(0x3a2a1a), 0, 0.46, 0.28));
    T.addSolid(p.x, p.z, 0.6, 'hive');
    return g;
  }
  function birdbath(p) {
    const g = new THREE.Group(), m = tm('stone', 0xe0dace);
    g.add(mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.12, 12), m, 0, 0.06, 0));
    g.add(mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.62, 10), m, 0, 0.43, 0));
    g.add(mesh(new THREE.CylinderGeometry(0.46, 0.3, 0.14, 16), m, 0, 0.8, 0));
    const wt = mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.02, 16), lam(0x8ad0f0, { emissive: 0x10303a }), 0, 0.87, 0); wt.castShadow = false; g.add(wt);
    const bird = new THREE.Group(); bird.add(mesh(new THREE.SphereGeometry(0.07, 8, 6), lam(0x6a8ad8), 0, 0, 0)); bird.add(mesh(new THREE.SphereGeometry(0.045, 8, 6), lam(0x6a8ad8), 0.06, 0.05, 0)); bird.add(mesh(new THREE.ConeGeometry(0.015, 0.05, 4), lam(0xf0a030), 0.11, 0.05, 0)).rotation.z = -PI / 2; bird.position.set(0.38, 0.93, 0.1); g.add(bird);
    T.addSolid(p.x, p.z, 0.5, 'birdbath');
    return g;
  }
  // 텃밭: 흰 울타리 + 흙 이랑 + 양배추 · 당근 잎
  function plot(p) {
    const g = new THREE.Group(), fence = lam(0xfbf6ee), soil = tm('dirt', 0x8a5a3a);
    const W = 4.2, D = 3.0;
    const bed = mesh(new THREE.BoxGeometry(W - 0.4, 0.12, D - 0.4), soil, 0, 0.06, 0); bed.castShadow = false; g.add(bed);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) {
      const x = -W / 2 + 0.6 + c * 0.6, z = -D / 2 + 0.65 + r * 0.85;
      if (r === 1) { for (let k = 0; k < 3; k++) { const l = mesh(new THREE.ConeGeometry(0.04, 0.32, 4), lam(0x5aa848), x + (k - 1) * 0.05, 0.3, z); l.rotation.z = (k - 1) * 0.3; g.add(l); } }
      else { const cb = mesh(new THREE.SphereGeometry(0.2, 8, 6), lam(r ? 0x9ad070 : 0x7ab858), x, 0.24, z); cb.scale.y = 0.8; g.add(cb); }
    }
    const post = new THREE.BoxGeometry(0.08, 0.6, 0.08), rail = (L) => new THREE.BoxGeometry(L, 0.06, 0.04);
    for (const [sx, sz, L, along] of [[0, -D / 2, W, 'x'], [0, D / 2, W, 'x'], [-W / 2, 0, D, 'z'], [W / 2, 0, D, 'z']]) {
      const n = Math.round(L / 0.5);
      for (let i = 0; i <= n; i++) { const t = -L / 2 + i * L / n; if (along === 'x' && sz > 0 && Math.abs(t) < 0.5) continue; g.add(mesh(post, fence, along === 'x' ? t : sx, 0.3, along === 'x' ? sz : t)); }
      for (const y of [0.2, 0.45]) { if (along === 'x' && sz > 0) { for (const s of [-1, 1]) { const r2 = mesh(rail(L / 2 - 0.5), fence, s * (L / 4 + 0.25), y, sz); g.add(r2); } continue; } const r = mesh(rail(L), fence, sx, y, sz); if (along === 'z') r.rotation.y = PI / 2; g.add(r); }
    }
    g.add(mesh(new THREE.BoxGeometry(0.5, 0.35, 0.3), tm('wood', 0xa07040), W / 2 + 0.5, 0.18, D / 2 - 0.3));   // 나무 상자
    g.add(mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.3, 10), lam(0x5a9ad8), W / 2 + 0.45, 0.15, D / 2 - 1.0));   // 물뿌리개
    T.addSolid(p.x, p.z, 1.9, 'plot');
    return g;
  }
  function sunflowers(p, g) {
    const stem = lam(0x5a9a3a), pet = lam(0xffc824), mid = lam(0x6a4020);
    const n = 16;
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996, d = Math.sqrt((i + 0.5) / n) * p.r, x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d, y = T.groundY(x, z), h = 1.2 + rnd() * 0.5;
      const f = new THREE.Group(); f.position.set(x, y, z); f.rotation.y = 0.4 + rnd() * 0.3;
      f.add(mesh(new THREE.CylinderGeometry(0.025, 0.035, h, 5), stem, 0, h / 2, 0));
      const lf = mesh(new THREE.SphereGeometry(0.16, 6, 4), stem, 0.12, h * 0.5, 0); lf.scale.set(1, 0.25, 0.6); f.add(lf);
      const head = new THREE.Group(); head.position.set(0, h, 0.04); head.rotation.x = -0.35;
      head.add(mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 14), pet, 0, 0, 0).rotateX(PI / 2));
      for (let k = 0; k < 12; k++) { const pe = mesh(new THREE.ConeGeometry(0.06, 0.18, 4), pet, Math.cos(k / 12 * PI * 2) * 0.27, Math.sin(k / 12 * PI * 2) * 0.27, 0); pe.rotation.z = k / 12 * PI * 2 - PI / 2; head.add(pe); }
      head.add(mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.05, 12), mid, 0, 0, 0.02).rotateX(PI / 2));
      f.add(head); g.add(f);
    }
  }
  const PAL = { high: [0xffffff, 0xfff0a0, 0xb69cff, 0xffd84a], zen: [0xffffff, 0xffc4d8, 0xf4a0b8], terrace: [0xff8fb1, 0xffffff, 0xffc933, 0x9ab8ff], coast: [0xffffff, 0xfff0a0, 0x9ab8ff, 0xffd0e0], garden: [0xff6f9a, 0xffc933, 0xffffff, 0xff9a3d] };

  function build(scene) {
    const g = new THREE.Group();
    const at = (o, p, ry) => { o.position.set(p.x, T.groundY(p.x, p.z), p.z); o.rotation.y = ry === undefined ? p.a : ry; g.add(o); };
    for (const p of PLAN.rocks) at(rockGroup(p), p);
    for (const p of PLAN.picnics) at(picnic(p), p);
    for (const p of PLAN.lanterns) at(lantern(p), p);
    for (const p of PLAN.hives) at(hive(p), p);
    for (const p of PLAN.baths) at(birdbath(p), p);
    for (const p of PLAN.plots) at(plot(p), p, Math.round(p.a / (PI / 2)) * PI / 2);
    for (const p of PLAN.suns) sunflowers(p, g);
    if (FM.PM && FM.PM.bake) FM.PM.bake(g);
    g.userData.keep = true; scene.add(g);

    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s3 = new THREE.Vector3(), p3 = new THREE.Vector3(), c = new THREE.Color();
    // 들꽃 밭 (줄기 + 꽃송이, 종류별 한 묶음)
    const FL = FM.Flora;
    if (FL && PLAN.meadows.length) {
      const pts = [];
      for (const m of PLAN.meadows) {
        const pal = PAL[m.th] || PAL.high, kinds = m.th === 'zen' ? ['daisy', 'cosmos'] : m.th === 'garden' ? ['tulip', 'cosmos', 'daisy'] : ['daisy', 'cosmos', 'pansy'];
        const n = Math.round(m.r * m.r * 20);
        for (let i = 0; i < n; i++) { const a = i * 2.39996 + m.a, d = Math.sqrt((i + 0.5) / n) * m.r * (0.75 + rnd() * 0.3), x = m.x + Math.cos(a) * d, z = m.z + Math.sin(a) * d; if (T.inWater(x, z)) continue; pts.push([x, z, pal[(i * 7 + (i >> 3)) % pal.length], kinds[i % kinds.length]]); }
      }
      // 꽃 아래 낮은 잎 덤불 (풀밭 위에 '밭'으로 보이게)
      const mounds = []; for (const m of PLAN.meadows) for (let i = 0; i < 9; i++) { const a = i * 0.8 + m.a, d = i ? (0.35 + (i % 3) * 0.2) * m.r : 0; mounds.push([m.x + Math.cos(a) * d, m.z + Math.sin(a) * d, m.r * (i ? 0.38 : 0.55)]); }
      const mi = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 9, 6), tm('leaf', 0xffffff), mounds.length);
      mounds.forEach(([x, z, r], i) => { p3.set(x, T.height(x, z) + r * 0.05, z); q.setFromEuler(new THREE.Euler(0, x * 3, 0)); s3.set(r, r * 0.17, r); m4.compose(p3, q, s3); mi.setMatrixAt(i, m4); mi.setColorAt(i, c.set(0x66b04e).offsetHSL(Math.sin(x) * 0.02, 0, Math.sin(z * 2) * 0.04)); });
      mi.receiveShadow = true; scene.add(mi);
      const stems = new THREE.InstancedMesh(FL.stemGeo(0.3), lam(0x5a9e44), pts.length);
      pts.forEach(([x, z], i) => { p3.set(x, T.height(x, z) + 0.08, z); q.setFromEuler(new THREE.Euler(0, x * 7, 0)); s3.setScalar(0.8 + Math.abs(Math.sin(x * 3 + z)) * 0.3); m4.compose(p3, q, s3); stems.setMatrixAt(i, m4); });
      stems.receiveShadow = true; scene.add(stems);
      const by = {}; for (const pt of pts) (by[pt[3]] = by[pt[3]] || []).push(pt);
      for (const [ty, list] of Object.entries(by)) {
        const hm = lam(0xffffff, { side: THREE.DoubleSide }), inst = new THREE.InstancedMesh(FL.geo(ty), hm, list.length);
        const cen = FL.CENTER[ty] ? new THREE.InstancedMesh(FL.centerGeo(ty), lam(0xffffff), list.length) : null;
        list.forEach(([x, z, col], i) => {
          const k = 0.8 + Math.abs(Math.sin(x * 3 + z)) * 0.3; p3.set(x, T.height(x, z) + 0.3 * k + 0.08, z);
          q.setFromEuler(new THREE.Euler(ty === 'tulip' ? 0 : -0.35, x * 7, 0, 'YXZ')); s3.setScalar(k * 1.5); m4.compose(p3, q, s3);
          inst.setMatrixAt(i, m4); inst.setColorAt(i, c.set(col)); if (cen) { cen.setMatrixAt(i, m4); cen.setColorAt(i, c.set(FL.CENTER[ty][1])); }
        });
        inst.castShadow = true; scene.add(inst); if (cen) scene.add(cen);
      }
    }
    // 둥근 덤불 (테라스 가장자리 · 들판)
    if (PLAN.shrubs.length) {
      const list = []; for (const s of PLAN.shrubs) { const n = 2 + Math.floor(rnd() * 3); for (let i = 0; i < n; i++) { const a = rnd() * PI * 2, d = i ? 0.55 : 0; list.push([s.x + Math.cos(a) * d, s.z + Math.sin(a) * d, i ? 0.45 + rnd() * 0.15 : 0.7]); } }
      const sh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 7), tm('leaf', 0xffffff), list.length);
      list.forEach(([x, z, r], i) => { p3.set(x, T.height(x, z) + r * 0.5, z); q.setFromEuler(new THREE.Euler(0, x, 0)); s3.set(r, r * 0.78, r); m4.compose(p3, q, s3); sh.setMatrixAt(i, m4); sh.setColorAt(i, c.set(0x5fb850).offsetHSL(Math.sin(x) * 0.03, 0, Math.sin(z * 2) * 0.05)); });
      sh.castShadow = true; sh.receiveShadow = true; scene.add(sh);
      for (const s of PLAN.shrubs) T.addSolid(s.x, s.z, 0.65, 'shrub');
    }
    // 바닷가 억새
    if (PLAN.grass.length && FM.PM && FM.PM.decor) for (const s of PLAN.grass) { const o = FM.PM.decor('silverGrass'); if (!o || !o.children.length) break; o.position.set(s.x, T.groundY(s.x, s.z), s.z); o.rotation.y = s.a; scene.add(o); }
  }

  const oBuild = FM.W.build;
  FM.W.build = function (scene) {
    try { plan(); } catch (e) { console.warn('fill plan', e); }
    const r = oBuild.apply(this, arguments);
    try { build(scene); } catch (e) { console.error('fill build', e); }
    return r;
  };
  FM.Fill = { PLAN, ZONES };
})();
