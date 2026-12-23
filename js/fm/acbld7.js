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
  const WOOD = 0x7a5236, WOOD_L = 0xb8885a, CREAM = 0xfbf1dc, BRICK = 0xc9785e, ROOF = 0xd8714c, AW1 = 0xe46a5a, AW2 = 0xfff4e4;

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
    for (let i = 0; i < 6; i++) { const x = -w / 2 + w / 12 + i * w / 6; if (i === 2 || i === 3) continue; const wi = K.window(1.1, 1.2, { shutters: 0x6a9a8a, frame: 0xfbf6ee }); at(g, wi, x, B0 + G1 + 1.75, F + 0.05); }
    for (const s of [-1, 1]) for (const z of [-2.6, 2.6]) { const wi = K.window(1.0, 1.1, { shutters: 0x6a9a8a, frame: 0xfbf6ee }); at(g, wi, s * (w / 2 + 0.05), B0 + G1 + 1.75, z, s * PI / 2); }
    // 박공지붕 (용마루가 가로) + 지붕창 + 굴뚝 + 풍향계
    const roof = K.gable(w, d, 4.2, ROOF, { kind: 'rooftile', over: 0.7, wallKind: 'stucco', wallColor: CREAM }); roof.position.y = TOP; g.add(roof);
    for (const x of [-w / 4, w / 4]) { if (!K.dormer) break; const dm = K.dormer(CREAM, ROOF, 'stucco'); dm.position.set(x, TOP + 1.2, d / 4 + 0.4); g.add(dm); }
    const ch = K.chimney(2.4, 0xb8685a); ch.position.set(w / 2 - 2.6, TOP + 2.0, -d / 4); g.add(ch);
    if (K.vane) { const v = K.vane(0x5a4a3a); v.position.set(0, TOP + 4.5, 0); g.add(v); }
    // 정면 가운데 박공 (간판 자리) — 크림 박공 + 나무 간판
    const midG = K.gable(6.4, 3.0, 1.6, ROOF, { kind: 'rooftile', over: 0.35, wallKind: 'stucco', wallColor: CREAM, gableWindow: false }); midG.rotation.y = PI / 2; midG.position.set(0, TOP - 0.05, F - 0.6); g.add(midG);
    g.add(tbox(6.4, G2 + 0.1, 0.5, 'stucco', CREAM, 0, B0 + G1, F - 0.05, 0.03, 1.2));
    const board = new THREE.Group(); at(g, board, 0, B0 + G1 + 1.6, F + 0.25);
    board.add(tbox(5.4, 1.5, 0.16, 'plank', WOOD, 0, -0.75, 0, 0.05, 0.8));
    const sg = sign('섬마을 마트', 4.9, 1.1, '#fbf1dc', '#7a3a2a'); sg.position.set(0, 0, 0.1); board.add(sg);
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
    const mt = M(box(2.0, 0.03, 0.8, 0.01), 0xd8704a, 0, 0.1, 0.8); mt.castShadow = false; dr.add(mt);
    // 줄무늬 차양 (양쪽 진열창 위) + 문 위 작은 차양
    for (const s of [-1, 1]) { const aw = K.awning(6.6, 1.6, AW1, AW2); aw.position.set(s * (w / 2 - 3.8), B0 + G1 - 0.45, F + 0.1); g.add(aw); }
    const aw2 = K.awning(3.2, 1.1, AW1, AW2); aw2.position.set(0, B0 + 3.45, F + 0.12); g.add(aw2);
    // 매단 간판 + 벽등
    const hs = K.hangSign('MARKET', '#fbf1dc', '#7a3a2a', 1.3); hs.position.set(w / 2 - 0.1, B0 + 3.4, F - 0.6); hs.rotation.y = 0; g.add(hs);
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
})();
