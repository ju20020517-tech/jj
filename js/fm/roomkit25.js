/* =========================================================
 *  섬 어린이 학교 교실 — 진짜 교실처럼 다시 배치
 *   · 앞: 칠판 · 급훈 · 시간표 · 교탁, 왼쪽 앞 과학 코너
 *   · 가운데: 짝꿍 책상 3줄 × 6 (모두 칠판을 봄) · 책가방
 *   · 왼쪽 창가: 창문 · 창턱 화분 · 풍금 · 아이들 그림 줄
 *   · 오른쪽: 시계 · 게시판 · 아이들 사물함
 *   · 뒤: 그림책 읽는 자리 · 청소 도구
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM, RK = FM.RoomKit, INT = FM.INTERIORS;
  if (!RK || !RK._h || !INT || !INT.school_in) return;
  const { K, T, def, ctex } = RK._h;
  const { pic, plane } = RK._h3;
  const f = (type, x, z, rot = 0, y = 0) => ({ type, x, z, rot, y });

  // 급훈 액자
  def('k25_motto', '급훈 액자 「서로 돕는 우리 반」', 'wall', 300, 1.4, 0.05, g => {
    const k = K(g);
    k.b(1.4, 0.46, 0.04, T.woodgrain(0xb07a48), 0, 2.55, 0.02, 0.01);
    plane(k, 1.28, 0.36, pic('k25motto', 224, 64, (c, w, h) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, h); c.fillStyle = '#c84a3a'; c.font = 'bold 13px sans-serif'; c.textAlign = 'center'; c.fillText('급 훈', w / 2, 18); c.fillStyle = '#3a2a1a'; c.font = 'bold 20px sans-serif'; c.fillText('서로 돕는 우리 반', w / 2, 46); }), 0, 2.55, 0.045);
  }, { wall: true, tags: ['school'] });
  // 시간표
  def('k25_timetable', '우리 반 시간표', 'wall', 300, 0.9, 0.05, g => {
    const k = K(g);
    k.b(0.9, 0.7, 0.03, 0xf4f0e8, 0, 1.75, 0.015, 0.01);
    plane(k, 0.84, 0.64, pic('k25tt', 128, 96, (c, w, h) => {
      c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#5a9ad8'; c.fillRect(0, 0, w, 14); c.fillStyle = '#fff'; c.font = 'bold 10px sans-serif'; c.textAlign = 'center'; c.fillText('시 간 표', w / 2, 11);
      const days = ['월', '화', '수', '목', '금'], sub = ['국어', '수학', '체육', '음악', '미술', '과학', '영어'], col = ['#ffd8d0', '#d8ecff', '#d8f4d8', '#fff0c0', '#f0d8ff'];
      c.font = '8px sans-serif';
      days.forEach((d, i) => { c.fillStyle = '#3a3a3a'; c.fillText(d, 22 + i * 22, 25); for (let r = 0; r < 5; r++) { c.fillStyle = col[(i + r) % 5]; c.fillRect(12 + i * 22, 29 + r * 13, 20, 11); c.fillStyle = '#3a3a3a'; c.fillText(sub[(i * 2 + r) % 7], 22 + i * 22, 37 + r * 13); } });
    }), 0, 1.75, 0.035);
  }, { wall: true, tags: ['school'] });
  // 아이들 그림 줄 (빨랫줄 집게)
  def('k25_kids_art', '아이들 그림 줄 (빨래집게)', 'wall', 300, 2.4, 0.05, g => {
    const k = K(g);
    const line = k.c(0.006, 0.006, 2.4, 0xd8c8a8, 0, 2.3, 0.04); line.rotation.z = Math.PI / 2;
    const draws = [
      (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd23a'; c.beginPath(); c.arc(16, 14, 9, 0, 7); c.fill(); c.fillStyle = '#6ac060'; c.fillRect(0, h - 12, w, 12); c.fillStyle = '#e84a3a'; c.fillRect(30, 24, 18, 14); c.beginPath(); c.moveTo(28, 24); c.lineTo(39, 14); c.lineTo(50, 24); c.fill(); },
      (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#5aa8e8'; c.fillRect(0, h - 16, w, 16); c.fillStyle = '#ff8a3a'; c.beginPath(); c.ellipse(32, 34, 14, 7, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(18, 34); c.lineTo(10, 28); c.lineTo(10, 40); c.fill(); },
      (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#3a3a3a'; c.lineWidth = 2; c.beginPath(); c.arc(32, 18, 9, 0, 7); c.stroke(); c.beginPath(); c.moveTo(32, 27); c.lineTo(32, 42); c.moveTo(22, 32); c.lineTo(42, 32); c.moveTo(32, 42); c.lineTo(24, 52); c.moveTo(32, 42); c.lineTo(40, 52); c.stroke(); c.fillStyle = '#ff7eb6'; c.font = 'bold 9px sans-serif'; c.fillText('엄마', 4, 12); },
      (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); for (let i = 0; i < 5; i++) { c.fillStyle = ['#e84a3a', '#ff9a3a', '#ffd23a', '#6ac060', '#5a8ae8'][i]; c.beginPath(); c.arc(32, 46, 34 - i * 5, Math.PI, 0); c.lineTo(32 + 29 - i * 5, 46); c.fill(); } c.fillStyle = '#fff'; c.beginPath(); c.arc(32, 46, 9, Math.PI, 0); c.fill(); },
      (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#8a5a3a'; c.fillRect(28, 28, 8, 24); c.fillStyle = '#4aa84a'; c.beginPath(); c.arc(32, 22, 16, 0, 7); c.fill(); c.fillStyle = '#e84a3a'; for (const [x, y] of [[26, 18], [38, 20], [32, 28]]) { c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); } },
    ];
    draws.forEach((d, i) => {
      const x = -0.96 + i * 0.48, ry = (i % 2 ? 0.05 : -0.05);
      const o = plane(k, 0.36, 0.3, pic('k25art' + i, 64, 56, d), x, 2.1, 0.045); o.rotation.z = ry;
      k.b(0.03, 0.05, 0.02, [0xe84a3a, 0x5a8ae8, 0xffd23a][i % 3], x, 2.27, 0.05);
    });
  }, { wall: true, tags: ['school', 'art'] });
  // 아이들 사물함 (칸마다 이름표 · 가방 · 실내화)
  def('k25_cubbies', '아이들 사물함 (이름표 · 가방 · 실내화)', 'storage', 1400, 2.4, 0.45, g => {
    const k = K(g), wd = T.woodgrain(0xe0c090);
    k.b(2.4, 1.1, 0.44, wd, 0, 0.55, 0, 0.02);
    const names = ['하늘', '보리', '콩이', '도윤', '서아', '민준', '지유', '하람'];
    const bag = [0xe84a3a, 0x5a8ae8, 0xffc23a, 0x6ac060, 0xff8ab0, 0x9a6ad8, 0x3ab8b0, 0xff9a3a];
    for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) {
      const x = -0.9 + i * 0.6, y = 0.3 + r * 0.5, n = r * 4 + i;
      k.b(0.54, 0.42, 0.02, 0x8a6a4a, x, y + 0.02, 0.2);                       // 칸 안쪽 그림자
      if (n % 3 !== 2) k.b(0.34, 0.3, 0.2, bag[n], x, y, 0.12, 0.05);           // 가방
      else { k.b(0.14, 0.07, 0.3, 0xffffff, x - 0.08, y - 0.14, 0.1, 0.03); k.b(0.14, 0.07, 0.3, 0xffffff, x + 0.08, y - 0.14, 0.1, 0.03); }   // 실내화
      plane(k, 0.3, 0.08, pic('k25nm' + n, 64, 16, (c, w, h) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, h); c.fillStyle = '#3a2a1a'; c.font = 'bold 11px sans-serif'; c.textAlign = 'center'; c.fillText(names[n], w / 2, 12); }), x, y + 0.23, 0.225);
    }
    for (const y of [0.05, 0.55, 1.05]) k.b(2.4, 0.04, 0.44, wd, 0, y, 0, 0.01);
    for (let i = 0; i <= 4; i++) k.b(0.03, 1.0, 0.44, wd, -1.2 + i * 0.6, 0.55, 0);
    for (const [x, c] of [[-0.8, 0x6ac060], [-0.2, 0xffc23a], [0.6, 0x5aa8e8]]) k.s(0.1, c, x, 1.18, 0);   // 위에 공 · 화분
  }, { tags: ['school', 'storage'] });

  const desks = [];
  for (const z of [-1.9, -0.35, 1.2]) for (const x of [-4.5, -3.7, -1.2, -0.4, 2.0, 2.8]) desks.push(f('k18s_desk', x, z));
  const bags = desks.filter((_, i) => i % 3 !== 1).map(d => f('k20s_backpack', d.x + 0.38, d.z + 0.1, 90));
  INT.school_in.furn = [
    // 앞 벽
    f('k18s_chalkboard', 0, -4.94), f('k18s_posters', 0, -4.94), f('k25_motto', 0, -4.94), f('k25_timetable', -3.4, -4.94), f('k18s_map', 4.4, -4.94),
    f('k18s_teacher_desk', 4.4, -3.3), f('k20s_globe', 3.95, -3.3, 0, 0.76),
    // 왼쪽 앞 과학 코너
    f('k11_skeleton', -6.1, -4.4), f('k11_anatomy', -5.3, -4.45), f('k11_ficus', -6.4, -3.2),
    // 책상 3줄
    ...desks, ...bags,
    // 왼쪽 창가
    f('k18s_window', -6.94, -0.6, 90), f('k18s_window', -6.94, 2.0, 90), f('k20s_sill_plants', -6.94, -0.6, 90), f('k20s_sill_plants', -6.94, 2.0, 90),
    f('k20s_sunbeam', -6.5, -0.6), f('k20s_sunbeam', -6.5, 2.0), f('k25_kids_art', -6.94, 0.7, 90), f('k20s_organ', -6.45, 3.8, 90),
    // 오른쪽 벽
    f('k20s_clock', 6.94, -3.2, -90), f('k18s_board', 6.94, -1.4, -90), f('k18s_window', 6.94, 0.6, -90), f('k20s_sunbeam', 6.5, 0.6, 180), f('k25_cubbies', 6.7, 2.9, -90), f('k18s_fan', 6.94, -2.4, -90),
    f('k18s_extinguisher', 6.7, 4.6),
    // 뒤: 그림책 자리 · 청소 도구
    f('k_rug_beige', -3.6, 3.7), f('k20s_low_shelf', -3.6, 4.65, 180), f('k10_plaid_cushion', -4.3, 3.6, 15), f('k10_plaid_cushion', -2.9, 3.5, -20), f('k20s_boxes', -1.6, 4.5),
    f('k20s_bin_broom', 4.4, 4.55), f('k11_ficus', 0.8, 4.5),
    // 형광등
    f('k18s_fluor', -3.2, -1.2), f('k18s_fluor', 1.6, -1.2), f('k18s_fluor', -3.2, 2.4), f('k18s_fluor', 1.6, 2.4),
  ].filter(x => FM.FURN[x.type]);
  INT.school_in.maxLamps = 12;
  INT.school_in.zones = '칠판 · 급훈 · 시간표 · 교탁 · 짝꿍 책상 · 창가 풍금 · 사물함 · 그림책 자리';
  const reset = () => { const st = FM.Sim.get && FM.Sim.get(); if (st && st.rooms) delete st.rooms.school_in; };
  reset(); const oLoad = FM.Sim.load; FM.Sim.load = function () { const r = oLoad.apply(this, arguments); reset(); return r; };
})();
