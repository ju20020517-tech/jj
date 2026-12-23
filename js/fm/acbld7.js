/* =========================================================
 *  새 건물 외관 7 — 섬마을 마트 (따뜻한 장터 상점)
 *   네온 · 유리 박스 대신: 붉은 벽돌 1층 + 크림 회벽 & 나무 골조 2층 + 테라코타 박공지붕 · 지붕창 · 굴뚝 · 풍향계
 *   아치 진열창(선반이 비침) · 나무 두짝문 · 줄무늬 차양 · 나무 간판 · 매단 간판 · 꽃 상자 창
 *   앞마당: 과일 · 채소 상자 진열대 · 꽃 양동이 · 칠판 입간판 · 나무 카트 보관대 · 나무통 · 화분 · 벤치
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM, ISLE = window.ISLE;
  if (!FM || !FM.PM || !FM.PM.BLD || !FM.AC || !ISLE) return;
  const H = ISLE.M.h, { mat, geo, box, cyl, mesh } = H;
  const AC = FM.AC, K = AC.K, PM = FM.PM, BLD = PM.BLD;
  const { tbox, tm } = AC;
  const PI = Math.PI;
  const M = (g2, m, x = 0, y = 0, z = 0) => mesh(g2, typeof m === 'number' ? mat(m) : m, x, y, z);
  const at = (g, o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; };
  const sign = (t, w, h, bg, fg) => PM.sign(t, w, h, bg, fg);
  const WOOD = 0x6a4a34, WOOD_L = 0xb8885a, CREAM = 0xf8e2a4, BRICK = 0xb98a6a, ROOF = 0x5a7898, AW1 = 0x4a6a9e, AW2 = 0xfff6e2, SHUT = 0xe88a6a;

  // 진열창 너머: 나무 선반 · 빵 · 과일 · 병 (따뜻한 조명)
  const shelfMat = () => new THREE.MeshLambertMaterial({ map: PM.ctex('mart7Win', 256, 192, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#fff2d6'); gr.addColorStop(1, '#f2d8b0'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    const cols = ['#e8584a', '#ffb43a', '#7ab84a', '#f6d36a', '#c8783a', '#ff8fa8', '#8a5ad8'];
    for (let r = 0; r < 4; r++) {
      const y = 30 + r * 40; c.fillStyle = '#a87448'; c.fillRect(10, y + 24, w - 20, 6);
      for (let i = 0; i < 18; i++) { const x = 16 + i * 13; c.fillStyle = cols[(i * 3 + r * 5) % cols.length]; if ((i + r) % 3 === 0) { c.beginPath(); c.arc(x + 4, y + 17, 6, 0, PI * 2); c.fill(); } else c.fillRect(x, y + 6 + (i % 2) * 3, 9, 18 - (i % 2) * 3); }
    }
    c.fillStyle = 'rgba(255,240,200,0.35)'; c.fillRect(0, 0, w, h);
  }) });

  function crateStand(kind) {
    const g = new THREE.Group();
    g.add(tbox(3.0, 0.1, 1.2, 'plank', WOOD_L, 0, 0.72, 0, 0.02, 0.6));
    for (const [x, z] of [[-1.4, -0.5], [1.4, -0.5], [-1.4, 0.5], [1.4, 0.5]]) g.add(M(box(0.09, 0.72, 0.09, 0.01), WOOD, x, 0.36, z));
    // 비스듬한 상자 두 줄
    const F = kind === 'veg' ? [[0x7ab84a, 0.1], [0xff8a2a, 0.07], [0xe84a3a, 0.09], [0xf4e8c8, 0.1], [0x9a5ad0, 0.1]] : [[0xff8a1a, 0.1], [0xe8282a, 0.1], [0xffd84a, 0.1], [0x8ac83a, 0.09], [0xffa0b8, 0.08]];
    for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) {
      const cx = -1.05 + i * 0.7, cz = -0.25 + r * 0.55, y = 0.8 + (1 - r) * 0.18;
      const cr = new THREE.Group(); cr.position.set(cx, y, cz); cr.rotation.x = 0.18; g.add(cr);
      cr.add(tbox(0.62, 0.18, 0.48, 'plank', 0xd6a868, 0, 0, 0, 0.02, 0.5));
      const [col, rad] = F[(i + r * 2) % F.length];
      for (let k = 0; k < 8; k++) cr.add(M(geo('m7f' + rad, () => new THREE.SphereGeometry(rad, 8, 6)), col, -0.2 + (k % 4) * 0.13, 0.2 + Math.floor(k / 4) * 0.04, -0.1 + Math.floor(k / 4) * 0.18));
    }
    const tag = sign(kind === 'veg' ? '오늘 캔 채소' : '제철 과일', 1.3, 0.3, '#fbf1dc', '#7a4a2a'); tag.position.set(0, 0.6, 0.62); g.add(tag);
    return g;
  }
  function bucket(col) {
    const g = new THREE.Group();
    g.add(M(cyl(0.2, 0.16, 0.38, 12), 0xb8c0c8, 0, 0.19, 0));
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = (i % 3) * 0.06; g.add(M(cyl(0.012, 0.012, 0.5, 4), 0x5a9a3a, Math.cos(a) * r, 0.55, Math.sin(a) * r)); g.add(M(geo('m7bl', () => new THREE.SphereGeometry(0.07, 8, 6)), col, Math.cos(a) * (r + 0.03), 0.82 + (i % 2) * 0.06, Math.sin(a) * (r + 0.03))); }
    return g;
  }
  function chalkboard() {
    const g = new THREE.Group();
    for (const s of [1, -1]) { const p = new THREE.Group(); p.rotation.x = -0.18 * s; p.position.z = s * 0.12; p.add(M(box(0.8, 1.1, 0.05, 0.02), WOOD, 0, 0.6, 0)); g.add(p); }
    const t = sign('오늘의 추천\n딸기 한 바구니\n갓 구운 식빵', 0.66, 0.9, '#3a4a40', '#fff4e4'); t.position.set(0, 0.62, 0.17); t.rotation.x = -0.18; g.add(t);
    return g;
  }
  function woodCart() {
    const g = new THREE.Group();
    g.add(tbox(0.6, 0.36, 0.8, 'plank', WOOD_L, 0, 0.62, 0, 0.02, 0.5));
    g.add(M(box(0.62, 0.04, 0.04, 0.01), WOOD, 0, 0.98, -0.5)); for (const s of [-1, 1]) g.add(M(box(0.04, 0.26, 0.04, 0.01), WOOD, s * 0.28, 0.88, -0.44));
    for (const [x, z] of [[-0.24, 0.3], [0.24, 0.3], [-0.24, -0.3], [0.24, -0.3]]) { const wl = M(geo('m7w', () => new THREE.CylinderGeometry(0.1, 0.1, 0.05, 12)), 0x5a4030, x, 0.1, z); wl.rotation.z = PI / 2; g.add(wl); }
    for (const [x, y] of [[-0.24, 0.44], [0.24, 0.44]]) g.add(M(box(0.03, 0.34, 0.03, 0.01), WOOD, x, y - 0.12, 0.3));
    return g;
  }
  function barrel() {
    const g = new THREE.Group();
    g.add(M(geo('m7barrel', () => new THREE.CylinderGeometry(0.34, 0.34, 0.8, 14)), tm('plank', 0xa8784a), 0, 0.4, 0));
    for (const y of [0.15, 0.65]) g.add(M(geo('m7hoop', () => new THREE.TorusGeometry(0.345, 0.025, 5, 18)), 0x5a5048, 0, y, 0).rotateX(PI / 2));
    return g;
  }

  BLD.mall = (p) => {
    const g = new THREE.Group(); const { w, d } = p.bld;
    const B0 = 0.4, G1 = 4.0, G2 = 3.4, TOP = B0 + G1 + G2, F = d / 2;
    g.add(K.base(w, d, B0 + 0.02, 0xd8cdb8, 'stone'));
    // 1층 붉은 벽돌 · 2층 크림 회벽
    g.add(tbox(w, G1, d, 'brick', BRICK, 0, B0, 0, 0.04, 1.0));
    g.add(tbox(w - 0.2, G2, d - 0.2, 'stucco', CREAM, 0, B0 + G1, 0, 0.04, 1.2));
    g.add(M(box(w + 0.3, 0.26, d + 0.3, 0.04), WOOD, 0, B0 + G1 + 0.05, 0));           // 층 사이 나무 띠
    // 2층 나무 골조 (세로 기둥 + 사선 버팀)
    for (const [face, L] of [[F, w], [-F, w]]) {
      const n = 7;
      for (let i = 0; i <= n; i++) g.add(M(box(0.2, G2, 0.08, 0.02), WOOD, -L / 2 + 0.2 + i * (L - 0.4) / n, B0 + G1 + G2 / 2, face + Math.sign(face) * 0.0));
      g.add(M(box(L - 0.2, 0.18, 0.08, 0.02), WOOD, 0, TOP - 0.1, face));
    }
    for (const s of [-1, 1]) { for (let i = 0; i <= 5; i++) g.add(M(box(0.08, G2, 0.2, 0.02), WOOD, s * (w / 2 - 0.1), B0 + G1 + G2 / 2, -d / 2 + 0.2 + i * (d - 0.4) / 5)); }
    // 2층 창 (덧창 + 꽃 상자)
    for (let i = 0; i < 6; i++) { const x = -w / 2 + w / 12 + i * w / 6; if (i === 2 || i === 3) continue; const wi = K.window(1.1, 1.2, { shutters: SHUT, frame: 0xfffaf0 }); at(g, wi, x, B0 + G1 + 1.75, F + 0.05); }
    for (const s of [-1, 1]) for (const z of [-2.6, 2.6]) { const wi = K.window(1.0, 1.1, { shutters: SHUT, frame: 0xfffaf0 }); at(g, wi, s * (w / 2 + 0.05), B0 + G1 + 1.75, z, s * PI / 2); }
    // 박공지붕 (용마루가 가로) + 지붕창 + 굴뚝 + 풍향계
    const roof = K.gable(w, d, 4.2, ROOF, { kind: 'rooftile', over: 0.7, wallKind: 'stucco', wallColor: CREAM }); roof.position.y = TOP; g.add(roof);
    for (const x of [-w / 4, w / 4]) { if (!K.dormer) break; const dm = K.dormer(CREAM, ROOF, 'stucco'); dm.position.set(x, TOP + 1.2, d / 4 + 0.4); g.add(dm); }
    const ch = K.chimney(2.4, 0xb98a6a); ch.position.set(w / 2 - 2.6, TOP + 2.0, -d / 4); g.add(ch);
    if (K.vane) { const v = K.vane(0x5a4a3a); v.position.set(0, TOP + 4.5, 0); g.add(v); }
    // 정면 가운데 박공 (간판 자리) — 크림 박공 + 나무 간판
    const midG = K.gable(6.4, 3.0, 1.6, ROOF, { kind: 'rooftile', over: 0.35, wallKind: 'stucco', wallColor: CREAM, gableWindow: false }); midG.rotation.y = PI / 2; midG.position.set(0, TOP - 0.05, F - 0.6); g.add(midG);
    g.add(tbox(6.4, G2 + 0.1, 0.5, 'stucco', CREAM, 0, B0 + G1, F - 0.05, 0.03, 1.2));
    const board = new THREE.Group(); at(g, board, 0, B0 + G1 + 1.6, F + 0.25);
    board.add(tbox(5.4, 1.5, 0.16, 'plank', WOOD, 0, -0.75, 0, 0.05, 0.8));
    const sg = sign('섬마을 마트', 4.9, 1.1, '#fff6e2', '#34507a'); sg.position.set(0, 0, 0.1); board.add(sg);
    for (const x of [-2.9, 2.9]) board.add(M(geo('m7sc', () => new THREE.SphereGeometry(0.12, 10, 8)), 0xe8b040, x, 0, 0.1));
    const sub = sign('매일 아침 열어요 · 08:00 ~ 22:00', 3.4, 0.34, '#7a5236', '#fff4e4'); sub.position.set(0, -1.05, 0.22); board.add(sub);
    // 1층: 아치 진열창 4개 + 가운데 나무 두짝문
    const sm = shelfMat();
    for (const x of [-w / 2 + 2.2, -w / 2 + 5.4, w / 2 - 5.4, w / 2 - 2.2]) {
      const wg = new THREE.Group(); at(g, wg, x, B0 + 0.55, F + 0.03);
      wg.add(M(box(2.6, 2.3, 0.18, 0.04), WOOD, 0, 1.15, 0));
      wg.add(M(geo('m7pane', () => new THREE.PlaneGeometry(2.3, 2.0)), sm, 0, 1.15, 0.1));
      const ar = M(geo('m7arch', () => new THREE.CylinderGeometry(1.3, 1.3, 0.18, 20, 1, false, PI / 2, PI)), WOOD, 0, 2.3, 0); ar.rotation.x = PI / 2; wg.add(ar);
      const ag = M(geo('m7archg', () => new THREE.CircleGeometry(1.15, 20, 0, PI)), sm, 0, 2.3, 0.1); wg.add(ag);
      for (const xx of [-0.4, 0.4]) wg.add(M(box(0.06, 2.0, 0.04, 0.01), WOOD, xx, 1.15, 0.12));
      wg.add(tbox(2.8, 0.2, 0.4, 'plank', 0x9a6a44, 0, -0.05, 0.2, 0.03, 0.5));
      for (let i = 0; i < 9; i++) { wg.add(M(geo('m7lf', () => new THREE.SphereGeometry(0.11, 8, 6)), 0x5fae4a, -1.2 + i * 0.3, 0.12, 0.25)); if (i % 2 === 0) wg.add(M(geo('m7fl', () => new THREE.SphereGeometry(0.08, 8, 6)), [0xff8fb1, 0xffd84a, 0xffffff][i % 3], -1.2 + i * 0.3, 0.22, 0.3)); }
    }
    const dr = new THREE.Group(); at(g, dr, 0, B0, F + 0.05);
    dr.add(M(box(2.9, 3.2, 0.2, 0.04), WOOD, 0, 1.6, 0));
    for (const s of [-1, 1]) { dr.add(tbox(1.15, 2.8, 0.12, 'plank', 0x8a5a3b, s * 0.62, 0.05, 0.1, 0.02, 0.7)); dr.add(M(geo('m7dg', () => new THREE.PlaneGeometry(0.7, 1.2)), sm, s * 0.62, 2.0, 0.17)); dr.add(M(geo('m7knob', () => new THREE.SphereGeometry(0.07, 8, 6)), 0xe8c050, s * 0.15, 1.4, 0.2)); }
    dr.add(tbox(3.6, 0.18, 1.2, 'stone', 0xe8e0d0, 0, -0.1, 0.6, 0.05, 1));
    const mt = M(box(2.0, 0.03, 0.8, 0.01), 0x4a6a9e, 0, 0.1, 0.8); mt.castShadow = false; dr.add(mt);
    // 줄무늬 차양 (양쪽 진열창 위) + 문 위 작은 차양
    for (const s of [-1, 1]) { const aw = K.awning(6.6, 1.6, AW1, AW2); aw.position.set(s * (w / 2 - 3.8), B0 + G1 - 0.45, F + 0.1); g.add(aw); }
    const aw2 = K.awning(3.2, 1.1, AW1, AW2); aw2.position.set(0, B0 + 3.45, F + 0.12); g.add(aw2);
    // 매단 간판 + 벽등
    const hs = K.hangSign('MARKET', '#fff6e2', '#34507a', 1.3); hs.position.set(w / 2 - 0.1, B0 + 3.4, F - 0.6); hs.rotation.y = 0; g.add(hs);
    for (const x of [-1.9, 1.9]) { const l = new THREE.Group(); l.add(M(box(0.08, 0.3, 0.22, 0.02), 0x3a3a44, 0, 0, 0)); const b = M(geo('m7lamp', () => new THREE.SphereGeometry(0.15, 12, 10)), PM.glowMat(0xffe0a0), 0, -0.05, 0.2); b.userData.noBake = true; b.userData.lampBulb = true; l.add(b); at(g, l, x, B0 + 2.9, F + 0.15); }
    // 벽 담쟁이 (옆 모서리)
    if (K.vines) for (const s of [-1, 1]) { const v = K.vines(3.0, 1.0, 0xffb3c8); v.position.set(s * (w / 2 - 0.6), B0 + 0.2, F + 0.06); g.add(v); }

    // ---- 앞마당 ----
    at(g, crateStand('fruit'), -w / 2 + 3.0, 0.06, F + 2.1);
    at(g, crateStand('veg'), w / 2 - 3.0, 0.06, F + 2.1);
    const bucks = [0xff8fb1, 0xffd84a, 0xffffff, 0xb69cff, 0xff6f61];
    bucks.forEach((c, i) => at(g, bucket(c), -2.6 + (i % 3) * 0.45 - (i > 2 ? 0.2 : 0), 0.06, F + 1.0 + (i > 2 ? 0.45 : 0)));
    at(g, chalkboard(), 2.4, 0.06, F + 1.5, -0.3);
    // 나무 카트 보관대 (옆쪽)
    const cs = new THREE.Group(); at(g, cs, w / 2 + 1.6, 0.06, F - 1.6, PI / 2);
    cs.add(tbox(2.6, 0.12, 1.4, 'plank', WOOD, 0, 1.9, 0, 0.02, 0.6)); cs.add(M(box(2.7, 0.06, 1.5, 0.02), ROOF, 0, 2.0, 0));
    for (const x of [-1.2, 1.2]) for (const z of [-0.6, 0.6]) cs.add(M(box(0.1, 1.9, 0.1, 0.01), WOOD, x, 0.95, z));
    for (let i = 0; i < 4; i++) { const ct = woodCart(); ct.position.set(-0.9 + i * 0.6, 0, 0); ct.rotation.y = PI / 2; cs.add(ct); }
    for (const [x, z] of [[-w / 2 - 0.9, F - 0.6], [-w / 2 - 0.9, F - 1.5]]) at(g, barrel(), x, 0.06, z);
    for (const x of [-w / 2 + 0.6, w / 2 - 0.6]) { const pl = K.planter(0xd9a066, 0xff8fb1); at(g, pl, x, 0.06, F + 0.8); }
    return g;
  };

  // =========================================================
  // 🎠 오락실 — 회전목마 같은 둥근 놀이 회관 (네온 대신 따뜻한 전구 · 파스텔 줄무늬 지붕)
  //   둥근 민트 몸체 + 라일락·크림 줄무늬 원뿔 지붕 + 깃발 · 동그란 창(인형뽑기 기계가 비침)
  //   앞쪽 아치 현관 + 전구 마퀴 간판 · 옆 작은 원통 볼링 탑(나무 볼링핀) · 가챠 기계 · 매표소 · 화분
  // =========================================================
  const clawMat = () => new THREE.MeshLambertMaterial({ map: PM.ctex('arc7Win', 128, 128, (c, w, h) => {
    c.fillStyle = '#fff1e0'; c.fillRect(0, 0, w, h);
    const cols = ['#ff8fb1', '#8fd0ff', '#ffd84a', '#b69cff'];
    for (let i = 0; i < 3; i++) { const x = 8 + i * 40; c.fillStyle = cols[i % 4]; c.fillRect(x, 30, 32, 90); c.fillStyle = '#e8f6ff'; c.fillRect(x + 4, 36, 24, 40); for (let k = 0; k < 5; k++) { c.fillStyle = cols[(i + k + 1) % 4]; c.beginPath(); c.arc(x + 9 + (k % 3) * 7, 66 + Math.floor(k / 3) * 6, 4, 0, PI * 2); c.fill(); } c.fillStyle = '#ffffff'; c.fillRect(x + 6, 90, 20, 6); }
    for (let x = 0; x < w; x += 16) { c.fillStyle = x % 32 ? '#ffe9a0' : '#ffd27a'; c.beginPath(); c.arc(x + 8, 12, 5, 0, PI * 2); c.fill(); }
  }) });
  function stripedCone(r, h, n, c1, c2, kind) {
    const g = new THREE.Group();
    const cg = geo(`a7coneS${r},${h},${n}`, () => new THREE.ConeGeometry(r, h, 4, 1, true, 0, PI * 2 / n));
    const mA = cm7m(kind, c1), mB = cm7m(kind, c2);
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(cg, i % 2 ? mB : mA); m.rotation.y = i * PI * 2 / n; m.castShadow = true; m.receiveShadow = true; g.add(m); }
    // 지붕 끝 물결 장식
    for (let i = 0; i < n * 2; i++) { const a = (i + 0.5) / (n * 2) * PI * 2; const sc = M(geo(`a7sc${r}`, () => new THREE.SphereGeometry(r * PI / (n * 2) * 0.55, 10, 6, 0, PI * 2, 0, PI / 2)), Math.floor(i / 2) % 2 ? c2 : c1, Math.sin(a) * r * 0.98, -h / 2 - 0.02, Math.cos(a) * r * 0.98); sc.rotation.x = PI; g.add(sc); }
    return g;
  }
  const cmc = new Map(); const cm7m = (kind, c) => { const k = kind + c; if (!cmc.has(k)) { const m = tm(kind || 'plaster', c).clone(); m.side = THREE.DoubleSide; cmc.set(k, m); } return cmc.get(k); };
  const bulbM = () => PM.glowMat(0xffe6a0);
  function bulbRow(g, pts) { for (const [x, y, z] of pts) { const b = M(geo('a7bulb', () => new THREE.SphereGeometry(0.075, 8, 6)), bulbM(), x, y, z); b.userData.noBake = true; b.userData.lampBulb = true; g.add(b); } }
  function gacha(col) {
    const g = new THREE.Group();
    g.add(M(box(0.6, 0.7, 0.55, 0.06), col, 0, 0.35, 0));
    g.add(M(geo('a7gl', () => new THREE.SphereGeometry(0.3, 14, 10)), PM.glassMat ? PM.glassMat(0xeaf6ff) : 0xeaf6ff, 0, 0.98, 0));
    for (let i = 0; i < 7; i++) g.add(M(geo('a7cap', () => new THREE.SphereGeometry(0.07, 8, 6)), [0xff8fb1, 0x8fd0ff, 0xffd84a, 0xb69cff][i % 4], Math.cos(i * 2.2) * 0.14, 0.82 + (i % 3) * 0.08, Math.sin(i * 2.2) * 0.14));
    g.add(M(cyl(0.2, 0.2, 0.08, 14), 0xfff4e4, 0, 1.3, 0));
    g.add(M(cyl(0.08, 0.08, 0.06, 12), 0xffffff, 0, 0.45, 0.29).rotateX(PI / 2));
    return g;
  }
  function woodPin(s) {
    const g = new THREE.Group();
    const pin = M(geo('a7pin', () => new THREE.LatheGeometry([[0.0001, 0], [0.32, 0], [0.42, 0.5], [0.36, 1.0], [0.18, 1.45], [0.2, 1.75], [0.24, 1.95], [0.0001, 2.15]].map(([x, y]) => new THREE.Vector2(x, y)), 18)), tm('plank', 0xfff6ea), 0, 0, 0); g.add(pin);
    for (const y of [1.42, 1.56]) g.add(M(geo('a7pinR', () => new THREE.CylinderGeometry(0.2, 0.2, 0.08, 18)), 0xe8585a, 0, y, 0));
    g.scale.setScalar(s); return g;
  }
  BLD.arcade = (p) => {
    const g = new THREE.Group(); const { w, d } = p.bld;
    const MINT = 0xbfe6da, TRIM = 0xfff6ea, LIL = 0xb9a0e0, PINK = 0xff9fb6, B0 = 0.4, R = Math.min(d / 2 - 0.4, 6.0), WH = 4.6, cz = -0.3;
    // 둥근 기단 + 몸체 (민트 회벽 · 크림 띠)
    g.add(M(geo('a7base' + R, () => new THREE.CylinderGeometry(R + 0.4, R + 0.55, B0, 36)), tm('stone', 0xe8e0d0), 0, B0 / 2, cz));
    g.add(M(geo('a7wall' + R, () => AC.scaleUV(new THREE.CylinderGeometry(R, R, WH, 36), 8, 2)), tm('stucco', MINT), 0, B0 + WH / 2, cz));
    for (const y of [B0 + 0.12, B0 + WH - 0.1]) g.add(M(geo('a7band' + R, () => new THREE.CylinderGeometry(R + 0.06, R + 0.06, 0.24, 36)), TRIM, 0, y, cz));
    // 기둥 (흰 반원 기둥 12개)
    for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; g.add(M(geo('a7col', () => new THREE.CylinderGeometry(0.16, 0.16, WH - 0.3, 10)), TRIM, Math.sin(a) * (R + 0.08), B0 + WH / 2, cz + Math.cos(a) * (R + 0.08))); }
    // 동그란 창 (인형뽑기가 비침) — 앞 현관 자리는 비움
    const cm7 = clawMat();
    for (let i = 0; i < 12; i++) {
      const a = (i + 0.5) / 12 * PI * 2; if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.7) continue;
      const wg = new THREE.Group(); wg.position.set(Math.sin(a) * (R + 0.02), B0 + 2.3, cz + Math.cos(a) * (R + 0.02)); wg.rotation.y = a; g.add(wg);
      wg.add(M(geo('a7ring', () => new THREE.TorusGeometry(0.78, 0.12, 8, 24)), 0xf6c86a, 0, 0, 0.04));
      wg.add(M(geo('a7win', () => new THREE.CircleGeometry(0.78, 24)), cm7, 0, 0, 0.03));
      wg.add(M(box(0.06, 1.5, 0.04, 0.01), 0xf6c86a, 0, 0, 0.07)); wg.add(M(box(1.5, 0.06, 0.04, 0.01), 0xf6c86a, 0, 0, 0.07));
    }
    // 줄무늬 원뿔 지붕 + 처마 전구 + 꼭대기 깃발
    const RT = B0 + WH, roof = stripedCone(R + 1.0, 4.4, 16, LIL, TRIM, 'plaster'); roof.position.set(0, RT + 2.2, cz); g.add(roof);
    bulbRow(g, Array.from({ length: 32 }, (_, i) => { const a = i / 32 * PI * 2; return [Math.sin(a) * (R + 0.95), RT - 0.15, cz + Math.cos(a) * (R + 0.95)]; }));
    const top = new THREE.Group(); top.position.set(0, RT + 4.4, cz); g.add(top);
    top.add(M(geo('a7ball', () => new THREE.SphereGeometry(0.32, 14, 10)), 0xf6c86a, 0, 0, 0));
    top.add(M(cyl(0.04, 0.04, 1.8, 6), 0x8a6a4a, 0, 0.9, 0));
    const flag = M(geo('a7flag', () => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(1.0, -0.28); sh.lineTo(0, -0.56); sh.lineTo(0, 0); return new THREE.ShapeGeometry(sh); }), PINK, 0.03, 1.78, 0); flag.material = mat(PINK); flag.material.side = THREE.DoubleSide; top.add(flag);
    // 앞 현관: 크림 아치 + 전구 마퀴 간판 + 줄무늬 작은 지붕
    const F = cz + R; const por = new THREE.Group(); por.position.set(0, 0, F - 0.3); g.add(por);
    por.add(tbox(5.0, 4.0, 2.2, 'stucco', TRIM, 0, B0, 0.6, 0.06, 1));
    por.add(M(box(2.6, 2.9, 0.1, 0.02), 0x3a4a6a, 0, B0 + 1.45, 1.72));                    // 열린 입구 (안쪽 그늘)
    const arch = M(geo('a7arch', () => new THREE.CylinderGeometry(1.3, 1.3, 0.12, 22, 1, false, -PI / 2, PI)), 0x3a4a6a, 0, B0 + 2.9, 1.72); arch.rotation.x = PI / 2; arch.rotation.y = PI / 2; arch.rotation.z = PI / 2; por.add(arch);
    for (const s of [-1, 1]) { por.add(M(geo('a7door', () => new THREE.BoxGeometry(1.1, 2.6, 0.1)), tm('plank', 0xe8585a), s * 0.66, B0 + 1.3, 1.8)); por.add(M(geo('a7dw', () => new THREE.CircleGeometry(0.24, 16)), cm7, s * 0.66, B0 + 1.9, 1.86)); }
    const mq = new THREE.Group(); mq.position.set(0, B0 + 4.55, 1.75); por.add(mq);
    mq.add(M(geo('a7mq', () => { const sh = new THREE.Shape(); sh.moveTo(-2.7, -0.6); sh.lineTo(2.7, -0.6); sh.lineTo(2.7, 0.3); sh.quadraticCurveTo(0, 1.3, -2.7, 0.3); sh.lineTo(-2.7, -0.6); return new THREE.ExtrudeGeometry(sh, { depth: 0.2, bevelEnabled: false }); }), PINK, 0, 0, -0.1));
    const ms = sign('두근두근 오락실', 4.2, 0.8, '#fff6ea', '#7a4a8a'); ms.position.set(0, 0.0, 0.12); mq.add(ms);
    bulbRow(mq, Array.from({ length: 15 }, (_, i) => { const t = -2.55 + i * (5.1 / 14), y = t < -2.4 || t > 2.4 ? 0 : 0.3 + (1 - (t / 2.7) ** 2) * 0.48; return [t, y, 0.14]; }).concat(Array.from({ length: 13 }, (_, i) => [-2.4 + i * 0.4, -0.5, 0.14])));
    const pa = K.awning(5.4, 1.2, PINK, TRIM); pa.position.set(0, B0 + 3.75, 1.75); por.add(pa);
    const sub = sign('인형뽑기 · 가챠 · 볼링', 2.6, 0.32, '#7a4a8a', '#fff6ea'); sub.position.set(0, B0 + 3.2, 1.8); por.add(sub);
    por.add(tbox(4.0, 0.18, 1.2, 'stone', 0xe8e0d0, 0, -0.08, 2.3, 0.05, 1));
    // 옆 작은 원통 탑 (볼링장) + 나무 볼링핀 · 공
    const tw = new THREE.Group(); tw.position.set(w / 2 - 1.9, 0, cz - 1.6); g.add(tw);
    tw.add(M(geo('a7tw', () => AC.scaleUV(new THREE.CylinderGeometry(1.7, 1.7, 6.2, 24), 4, 2)), tm('stucco', 0xffd9c8), 0, B0 + 3.1, 0));
    tw.add(M(geo('a7twb', () => new THREE.CylinderGeometry(1.78, 1.78, 0.22, 24)), TRIM, 0, B0 + 6.2, 0));
    for (const y of [2.0, 4.4]) { const ww = new THREE.Group(); ww.position.set(0, B0 + y, 1.71); tw.add(ww); ww.add(M(geo('a7tww', () => new THREE.CircleGeometry(0.45, 18)), cm7, 0, 0, 0.01)); ww.add(M(geo('a7twr', () => new THREE.TorusGeometry(0.45, 0.08, 6, 18)), 0xf6c86a, 0, 0, 0.02)); }
    for (const [x, z, s, r] of [[0, 0, 1.0, 0], [-0.75, 0.35, 0.8, 0.15], [0.7, -0.3, 0.85, -0.12]]) { const pn = woodPin(s); pn.position.set(x, B0 + 6.3, z); pn.rotation.z = r; tw.add(pn); }
    tw.add(M(geo('a7bb', () => new THREE.SphereGeometry(0.6, 16, 12)), 0x6a8ad8, 0.6, B0 + 6.9, 0.8));
    // 앞마당: 가챠 기계 줄 · 매표소 · 화분 · 벤치
    [0xff9fb6, 0x9fd8f0, 0xffd27a, 0xb9a0e0].forEach((c, i) => { const gc = gacha(c); gc.position.set(-w / 2 + 1.4 + i * 0.8, 0.06, F + 1.1 - i * 0.25); gc.rotation.y = 0.3; g.add(gc); });
    const kiosk = new THREE.Group(); kiosk.position.set(w / 2 - 2.2, 0.06, F + 0.8); g.add(kiosk);
    kiosk.add(tbox(1.4, 1.9, 1.2, 'plank', 0xfff6ea, 0, 0, 0, 0.03, 0.6));
    kiosk.add(M(box(1.0, 0.7, 0.04, 0.02), cm7, 0, 1.35, 0.62));
    const kr = stripedCone(1.0, 0.8, 8, PINK, TRIM, 'plaster'); kr.position.set(0, 2.3, 0); kiosk.add(kr);
    const ks = sign('🎟 코인', 0.9, 0.26, '#7a4a8a', '#fff6ea'); ks.position.set(0, 0.95, 0.63); kiosk.add(ks);
    for (const x of [-2.9, 2.9]) { const pl = K.planter(0xf6c86a, PINK); pl.position.set(x, 0.06, F + 2.2); g.add(pl); }
    return g;
  };
})();
