/* =========================================================
 *  실내 23 — ✉️ 섬 우체국 (예전 방송국 자리) + 비어 있던 장소 채우기
 *   우체국: 빨간 지붕 벽돌 건물 · 사서함 벽 · 접수 카운터(저울 · 우표) · 소포 선반 · 엽서 회전대 · 편지 쓰는 책상 · 빨간 우체통
 *   채움: 마을 공방 · 시티 행정 센터 · 등대 전망실 · 해안 동굴 · 지하 아파트 로비
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM, RK = FM.RoomKit, INT = FM.INTERIORS, PM = FM.PM;
  if (!RK || !RK._h || !INT) return;
  const { K, def } = RK._h;
  const PI = Math.PI;
  const f = (type, x, z, rot = 0) => ({ type, x, z, rot });
  const lam = c => new THREE.MeshLambertMaterial({ color: c });
  const glow = c => (PM && PM.glowMat ? PM.glowMat(c) : new THREE.MeshBasicMaterial({ color: c }));
  const WOOD = 0x8a5a36, DKW = 0x4a2e1c, CREAM = 0xf3e8d2, RED = 0xc8322c, PAPER = 0xfbf7ee;

  // ---------- 우체국 가구 ----------
  def('k23_mail_wall', '나무 사서함 벽 (편지 꽂힌 칸)', 'misc', 2400, 2.4, 0.4, g => {
    const k = K(g);
    k.b(2.4, 2.1, 0.4, WOOD, 0, 1.05, 0, 0.02);
    k.b(2.44, 0.14, 0.44, RED, 0, 2.15, 0, 0.02);
    for (let r = 0; r < 6; r++) for (let c = 0; c < 8; c++) {
      const x = -1.05 + c * 0.3, y = 0.42 + r * 0.28;
      k.b(0.26, 0.24, 0.04, DKW, x, y, 0.19);
      if ((r * 7 + c * 3) % 4 === 0) k.b(0.18, 0.13, 0.02, (r + c) % 3 ? PAPER : 0xf4d6c8, x, y + 0.08, 0.22).rotation.z = ((r + c) % 2 ? 0.12 : -0.1);
    }
  }, { tags: ['post'] });
  def('k23_postbox', '빨간 우체통', 'misc', 900, 0.5, 0.5, g => {
    const k = K(g);
    k.c(0.24, 0.26, 0.08, 0x2a2a2a, 0, 0.04, 0);
    k.c(0.22, 0.22, 1.0, RED, 0, 0.56, 0);
    k.s(0.22, RED, 0, 1.06, 0, 1, 0.55, 1);
    k.b(0.24, 0.04, 0.05, 0x1a1a1a, 0, 0.9, 0.21);
    k.b(0.2, 0.12, 0.02, PAPER, 0, 0.66, 0.22);
  }, { tags: ['post'] });
  def('k23_post_counter', '우체국 접수 카운터 (저울 · 우표 · 종)', 'misc', 3600, 2.6, 0.7, g => {
    const k = K(g);
    k.b(2.6, 1.0, 0.7, CREAM, 0, 0.5, 0, 0.03);
    k.b(2.7, 0.06, 0.78, WOOD, 0, 1.03, 0, 0.02);
    k.b(2.6, 0.12, 0.04, RED, 0, 0.85, 0.36);
    k.b(0.34, 0.06, 0.28, 0x9aa0a8, 0.8, 1.09, 0); k.b(0.3, 0.02, 0.26, 0xd8dde2, 0.8, 1.14, 0); k.b(0.16, 0.08, 0.2, 0xe8c070, 0.8, 1.19, 0);
    for (let i = 0; i < 4; i++) k.b(0.06, 0.07, 0.01, [0x4a7ac8, 0xe86a5a, 0x5aaa6a, 0xe8b84a][i], -0.6 + i * 0.08, 1.07, 0.1).rotation.x = -PI / 2;
    k.c(0.05, 0.06, 0.06, 0xd8b040, -0.95, 1.09, 0.05); k.s(0.025, 0x2a2a2a, -0.95, 1.14, 0.05);
    for (let i = 0; i < 5; i++) k.b(0.26, 0.012, 0.18, i % 2 ? PAPER : 0xf0e2c8, -0.2, 1.07 + i * 0.013, -0.08).rotation.y = i * 0.07;
  }, { tags: ['post', 'counter'] });
  def('k23_parcel_shelf', '소포 선반 (테이프 붙은 상자)', 'misc', 1500, 1.6, 0.45, g => {
    const k = K(g);
    for (const x of [-0.78, 0.78]) k.b(0.05, 1.8, 0.45, DKW, x, 0.9, 0);
    for (const y of [0.1, 0.7, 1.3, 1.78]) k.b(1.6, 0.04, 0.45, WOOD, 0, y, 0);
    const box = [[0.42, 0.34, -0.5, 0.1], [0.36, 0.28, -0.05, 0.1], [0.4, 0.4, 0.45, 0.1], [0.5, 0.3, -0.4, 0.7], [0.3, 0.3, 0.1, 0.7], [0.36, 0.2, 0.5, 0.7], [0.3, 0.22, -0.5, 1.3], [0.46, 0.34, 0.05, 1.3]];
    for (const [w, h, x, y] of box) { k.b(w, h, 0.34, 0xc8a070, x, y + 0.02 + h / 2, 0); k.b(0.06, h + 0.005, 0.345, 0xe8d8a8, x, y + 0.02 + h / 2, 0); }
  }, { tags: ['post', 'shelf'] });
  def('k23_postcard_rack', '엽서 회전 진열대', 'misc', 800, 0.6, 0.6, g => {
    const k = K(g);
    k.c(0.22, 0.24, 0.04, 0x3a3a3a, 0, 0.02, 0); k.c(0.02, 0.02, 1.5, 0x3a3a3a, 0, 0.77, 0);
    const cols = [0x8ac8e8, 0xf4b8c8, 0xf8e08a, 0xa8d8a0, 0xd8c0f0];
    for (let t = 0; t < 4; t++) for (let s = 0; s < 4; s++) { const a = s * PI / 2, y = 0.45 + t * 0.3; const o = k.b(0.16, 0.22, 0.01, cols[(t + s) % 5], Math.sin(a) * 0.14, y, Math.cos(a) * 0.14); o.rotation.y = a; }
  }, { tags: ['post'] });
  def('k23_letter_desk', '편지 쓰는 경사 책상 (봉투 · 펜)', 'misc', 1200, 1.4, 0.6, g => {
    const k = K(g);
    for (const x of [-0.62, 0.62]) for (const z of [-0.24, 0.24]) k.b(0.05, 1.0, 0.05, DKW, x, 0.5, z);
    const top = k.b(1.4, 0.05, 0.6, WOOD, 0, 1.02, 0); top.rotation.x = 0.18;
    for (let i = 0; i < 3; i++) { const e = k.b(0.24, 0.01, 0.15, i ? PAPER : 0xf4d6c8, -0.4 + i * 0.35, 1.06, 0.02); e.rotation.x = 0.18; e.rotation.y = i * 0.2 - 0.2; }
    k.c(0.04, 0.04, 0.1, 0x2a4a7a, 0.55, 1.1, -0.2); k.c(0.006, 0.006, 0.16, 0x1a1a1a, 0.55, 1.18, -0.2);
  }, { tags: ['post', 'desk'] });
  // ---------- 공방 · 행정 센터 · 등대 · 동굴 ----------
  def('k23_tool_wall', '공구 걸이 타공판 (망치 · 톱 · 자)', 'misc', 900, 2.0, 0.12, g => {
    const k = K(g);
    k.b(2.0, 1.2, 0.04, 0xd8b888, 0, 1.6, 0);
    for (let x = -0.9; x <= 0.9; x += 0.15) for (let y = 1.1; y <= 2.1; y += 0.15) k.b(0.02, 0.02, 0.01, 0x8a6a48, x, y, 0.025);
    k.b(0.04, 0.34, 0.03, 0xa86a3a, -0.7, 1.6, 0.05); k.b(0.16, 0.06, 0.05, 0x6a6a6a, -0.7, 1.78, 0.05);
    const saw = k.b(0.5, 0.14, 0.01, 0xc8ccd4, -0.15, 1.75, 0.04); saw.rotation.z = 0.08; k.b(0.12, 0.12, 0.03, 0xb03a2a, -0.43, 1.76, 0.05);
    k.b(0.04, 0.6, 0.01, 0xe8c84a, 0.35, 1.55, 0.04);
    k.b(0.05, 0.26, 0.02, 0x8a8a90, 0.6, 1.5, 0.04); k.t(0.05, 0.015, 0x8a8a90, 0.6, 1.66, 0.04);
    k.b(0.3, 0.1, 0.06, 0x3a6ab8, 0.8, 1.95, 0.05);
  }, { tags: ['workshop'] });
  def('k23_flag_stand', '깃발 두 개 & 황동 받침', 'misc', 700, 0.8, 0.4, g => {
    const k = K(g);
    for (const [x, c] of [[-0.22, 0x3a6ab8], [0.22, 0x4aa86a]]) {
      k.c(0.12, 0.14, 0.08, 0xc8a04a, x, 0.04, 0); k.c(0.015, 0.015, 2.2, 0xc8a04a, x, 1.15, 0); k.s(0.035, 0xe8c060, x, 2.27, 0);
      const fl = k.b(0.02, 0.5, 0.7, c, x, 1.85, 0.36); fl.rotation.y = 0.15;
    }
  }, { tags: ['office'] });
  def('k23_lens', '등대 렌즈 (프레넬 · 은은한 빛)', 'misc', 5000, 1.4, 1.4, g => {
    const k = K(g);
    k.c(0.5, 0.6, 0.7, 0x3a3a40, 0, 0.35, 0); k.c(0.58, 0.58, 0.06, 0xc8a04a, 0, 0.72, 0);
    for (let i = 0; i < 6; i++) k.t(0.36 - i * 0.02, 0.025, 0xd8e8f0, 0, 0.9 + i * 0.12, 0, PI * 2).rotation.x = PI / 2;
    k.s(0.24, glow(0xfff0c0), 0, 1.2, 0);
    k.c(0.42, 0.42, 0.04, 0xc8a04a, 0, 1.62, 0); k.cone(0.4, 0.3, 0x3a3a40, 0, 1.8, 0);
  }, { tags: ['lighthouse'] });
  def('k23_net_rope', '어망 & 밧줄 더미 & 부표', 'misc', 600, 1.2, 0.6, g => {
    const k = K(g);
    for (let i = 0; i < 4; i++) k.t(0.26 - i * 0.02, 0.035, 0xc8b080, -0.3, 0.04 + i * 0.07, 0).rotation.x = PI / 2;
    k.s(0.34, 0x5a6a5a, 0.25, 0.12, 0, 1.1, 0.35, 0.8);
    for (const [x, z] of [[0.45, 0.15], [0.15, -0.18]]) k.s(0.1, 0xf07a2a, x, 0.2, z);
  }, { tags: ['sea'] });
  def('k23_crystal_cluster', '빛나는 수정 무리', 'misc', 1500, 0.9, 0.9, g => {
    const k = K(g);
    k.s(0.3, 0x4a4a58, 0, 0.08, 0, 1.4, 0.4, 1.2);
    const cs = [[0, 0.7, 0, 0x8ae8ff, 0], [-0.18, 0.5, 0.08, 0xc8a0ff, 0.35], [0.2, 0.45, -0.05, 0x8ae8ff, -0.4], [0.05, 0.38, 0.2, 0xb0f0ff, 0.2], [-0.1, 0.32, -0.18, 0xc8a0ff, -0.25]];
    for (const [x, h, z, c, r] of cs) { const o = k.cone(0.07, h, glow(c), x, 0.1 + h / 2, z, 6); o.rotation.z = r; }
  }, { tags: ['cave'] });
  def('k23_tide_pool', '바위 웅덩이 (불가사리 · 조개)', 'misc', 1200, 1.8, 1.2, g => {
    const k = K(g);
    for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; k.s(0.2, 0x6a6a70, Math.cos(a) * 0.78, 0.08, Math.sin(a) * 0.5, 1.1, 0.6, 1); }
    const w = k.disc(0.62, new THREE.MeshLambertMaterial({ color: 0x3aa8c8, transparent: true, opacity: 0.8 }), 0, 0.07, 0); w.scale.set(1.15, 0.75, 1);
    k.s(0.06, 0xf07a4a, 0.2, 0.09, 0.1, 1, 0.3, 1); k.s(0.05, 0xf8d8c8, -0.25, 0.09, -0.1, 1, 0.4, 1);
  }, { tags: ['cave', 'sea'] });

  // ---------- 우체국 실내 (예전 방송국 방) ----------
  const SD = INT.studio_in;
  if (SD) {
    for (const k of ['wallStyle', 'wallStyleL', 'wallStyleR', 'venueMood', 'zones', 'maxLamps']) delete SD[k];
    Object.assign(SD, { name: '섬 우체국', w: 12, d: 9, wallH: 3.6, floor: 'wood', floorColor: 0xc89a68, wall: 0xf4ead8, light: 'warm',
      zones: '안쪽 사서함 벽 & 접수 카운터 · 오른쪽 소포 선반 · 왼쪽 편지 쓰는 책상 & 게시판 · 앞쪽 대기 벤치 & 우체통',
      furn: [
        f('k23_mail_wall', -3.4, -4.25), f('k23_mail_wall', -0.9, -4.25), f('k23_post_counter', -2.1, -2.6), f('k_station_clock', 2.0, -4.35), f('k23_parcel_shelf', 3.6, -4.25),
        f('k_box_cart', 5.2, -3.3), f('k23_parcel_shelf', 5.78, -1.2, -90), f('k_crate_stack', 5.5, 0.7),
        f('k23_letter_desk', -5.65, -0.8, 90), f('k18s_board', -5.95, 1.4, 90), f('k23_postcard_rack', -4.4, 1.6), f('k_yucca', -5.3, 3.7),
        f('k_rug_beige', 1.6, 0.7), f('round_table_wood', -1.9, 0.8), f('chair', -3.1, 0.8, 90), f('chair', -0.7, 0.8, -90), f('bench_long', 1.6, 2.8, 180), f('k23_postbox', 3.6, 3.4), f('k11_umbrella_stand', 5.3, 3.8),
        f('k_pendant_bulb', -2, -1), f('k_pendant_bulb', 2, -1), f('k_plant_trio', 0.6, -4.3),
      ] });
    try { const s = FM.Sim && FM.Sim.get && FM.Sim.get(); if (s && s.rooms) delete s.rooms.studio_in; } catch (e) { /* 무시 */ }
  }
  // ---------- 비어 있던 장소 채우기 ----------
  const FILL = {
    workshop_in: [f('k23_tool_wall', -2, -3.44), f('k23_tool_wall', 2.5, -3.44), f('workbench', -2, -2.3), f('workbench', 2.5, -2.3), f('k_metal_rack', 4.68, -0.6, -90), f('k_crate_stack', -4.3, -2.8),
      f('wood_pile', -4, 1.2), f('k7_tool_desk', 4.4, 1.9, -90), f('wobbly_chair', 1, 1.2), f('chair', 3, 1.2), f('sale_table', 0, 2.6), f('k_box_cart', -2.6, 2.6), f('k_plant_trio', -4.4, 3.1),
      f('k_pendant_bulb', -2, -1), f('k_pendant_bulb', 2.5, -1), f('k5_bulb_festoon', 0, 0.6)],
    hall_in: [f('counter', -4, -3), f('k13_file_cabinet', -6.8, -5.0), f('k11_gray_cabinet', -1.3, -5.0), f('k13_motto', -4, -5.45), f('number_machine', -7, 1), f('k18s_board', -7.9, -1.5, 90),
      f('bench_long', -4, 1.5), f('bench_long', -4, 3.5), f('k_yucca', -7.2, 4.7), f('k11_umbrella_stand', -1.2, 4.8),
      f('judge_bench', 4.5, -3.2), f('k23_flag_stand', 2.4, -4.9), f('k23_flag_stand', 6.8, -4.9), f('k10_oak_desk', 3.0, -0.9), f('k10_oak_desk', 6.0, -0.9),
      f('bench_long', 4.5, 1.5), f('bench_long', 4.5, 3.5), f('k3_bird_paradise', 7.3, 4.6), f('clock', 0, -5.4), f('k_rug_beige', -4, 2.5), f('k_rug_kilim', 4.5, 2.5), f('k_yucca', 0, -4.8), f('k_palm_pot', 0, 4.5), f('k13_binder_cabinet', -2.6, -5.0), f('k_side_table_plant', 0, 0), f('k17_step_hall_in', -4, -3.91)],
    lh_in: [f('k23_lens', 0, -1.4), f('k19r_telescope', -3.0, -3.1), f('bookshelf', 3.0, -3.55), f('k19c_world_map', 0.2, -3.95), f('k_shell_shelf', -3.85, -1.0, 90),
      f('k_rug_kilim', 0.6, 1.1), f('k_patch_bed', -2.85, 1.7, 90), f('k10_reading_lamp_table', 2.9, 0.4), f('k23_net_rope', 2.9, 3.1), f('k5_floor_lantern', -0.5, 3.4), f('k_plant_trio', -3.4, 3.65)],
    cave_in: [f('k9_celestial_rug', 0, -1), f('k23_crystal_cluster', -5, -4.1), f('k23_crystal_cluster', 5, -4.2), f('k23_crystal_cluster', -5.3, -0.4), f('k23_crystal_cluster', 5.3, 3.6),
      f('k9_orb_lamp', -3.5, -4.1), f('k9_orb_lamp', 3.5, -4.1), f('k5_star_glow_lamp', -5, 1.6), f('k5_star_glow_lamp', 5, 1.4), f('k_lava_lamp', -1.5, -4.3), f('k_lava_lamp', 1.5, -4.3),
      f('k23_tide_pool', 3.0, 1.2), f('k20j_mushrooms', -5.3, 3.9), f('k20j_mushrooms', 4.6, -1.8), f('k5_moss_bed', -2.8, 3.6), f('k23_net_rope', 1.2, 4.0), f('bench_long', 0, 2.4)],
    // 13×9 아늑한 로비: 왼쪽 빨래방 · 가운데 소파 라운지 · 오른쪽 오락 코너 · 앞쪽 작은 카페와 책 읽는 자리
    ug_lobby: [
      f('k23_mail_wall', -4.4, -4.38), f('k20f_menu_board', -2.3, -4.38), f('k_moon_clock', 0, -4.4), f('k20f_fairy_lights', 0.2, -4.4), f('k_field_frame', 2.2, -4.4), f('k_neon_wave', 4.6, -4.42),
      f('k22o_wash', -5.95, -3.3, 90), f('k22o_wash', -5.95, -2.0, 90), f('k_pink_stool_clothes', -5.7, -0.7), f('k20f_hang_plant', -5.2, -3.9), f('k18s_board', -6.44, 1.3, 90),
      f('k_rug_kilim', 0, -1.3), f('k3_l_sofa', -0.5, -2.9), f('coffee_round', 0.1, -1.3), f('k_pouf', 1.7, -0.8), f('k9_pouf_pink', -1.5, -0.4), f('k_cat_plush', 0.9, 0.0), f('k22o_hang_lamp', 0, -1.3),
      f('arcade_cab', 4.2, -3.7), f('k10_jukebox', 5.7, -3.9), f('k_drink_shelf', 6.05, -1.9, -90), f('k_round_stool', 4.3, -2.4), f('k_wall_planter', 6.44, 0.2, -90),
      f('k10_bistro_table', -4.0, 2.1), f('k10_bistro_chair', -4.8, 2.1, 90), f('k10_bistro_chair', -3.2, 2.1, -90), f('k22o_hang_lamp', -4.0, 2.1), f('plant_monstera', -5.9, 3.6),
      f('k3_cream_bookshelf', 6.05, 1.8, -90), f('k10_rocking_chair', 4.6, 2.5, -120), f('k10_floor_lamp', 5.9, 3.6), f('k_plant_trio', 3.0, 3.7),
      f('k_rug_beige', 1.6, 2.1), f('k10_book_table_low', 1.6, 2.1), f('k_cushion_ottoman', 0.5, 2.5), f('k15_rose_pouf', 2.7, 1.5), f('k4_puppy_beanbag', -1.6, 1.6),
      f('k_side_table_plant', -2.7, 0.6), f('k_yucca', -2.1, 3.75), f('k11_umbrella_stand', 1.4, 3.9), f('k_floor_vase', -6.0, 0.6)],
  };
  for (const [id, furn] of Object.entries(FILL)) if (INT[id]) {
    const ok = furn.filter(x => FM.FURN[x.type]);
    INT[id].furn = ok;
    try { const s = FM.Sim && FM.Sim.get && FM.Sim.get(); if (s && s.rooms) delete s.rooms[id]; } catch (e) { /* 무시 */ }
  }

  // ---------- 섬 우체국 건물 (바깥) ----------
  if (PM && PM.BLD) PM.BLD.post = (p) => {
    const g = new THREE.Group();
    const { w, d, h } = p.bld;
    const box = (W, H, D, c, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), lam(c)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
    box(w, h, d, 0xf3e6cf, 0, h / 2, 0);
    box(w + 0.1, 0.9, d + 0.1, 0xa8563a, 0, 0.45, 0);
    // 빨간 박공 지붕
    const sh = new THREE.Shape(); sh.moveTo(-d / 2 - 0.5, 0); sh.lineTo(0, 2.4); sh.lineTo(d / 2 + 0.5, 0); sh.lineTo(-d / 2 - 0.5, 0);
    const roof = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: w + 0.8, bevelEnabled: false }), lam(RED));
    roof.rotation.y = PI / 2; roof.position.set(-w / 2 - 0.4, h, 0); roof.castShadow = true; g.add(roof);
    box(0.6, 1.4, 0.6, 0xb8624a, w / 2 - 1.6, h + 1.6, -0.8);
    // 문 · 창 · 차양 · 화단
    const fz = d / 2 + 0.03;
    box(1.6, 2.5, 0.1, 0x2f5a46, 0, 1.25, fz); box(1.8, 0.14, 0.14, 0xffffff, 0, 2.55, fz + 0.02);
    for (const sx of [-1, 1]) {
      const x = sx * (w / 2 - 2.0);
      box(2.0, 1.5, 0.08, 0x9fd0e8, x, 2.1, fz); box(2.2, 0.12, 0.12, 0xffffff, x, 1.32, fz + 0.03); box(0.08, 1.5, 0.1, 0xffffff, x, 2.1, fz + 0.03);
      for (let i = 0; i < 6; i++) { const a = box(0.38, 0.08, 0.7, i % 2 ? 0xffffff : RED, x - 0.95 + i * 0.38, 3.12, fz + 0.32); a.rotation.x = 0.35; }
      box(2.0, 0.3, 0.35, 0x6a4a2a, x, 1.15, fz + 0.2);
      for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), lam([0xf4a0b8, 0xf8e08a, 0xffffff][i % 3])); s.position.set(x - 0.8 + i * 0.32, 1.36, fz + 0.2); g.add(s); }
    }
    if (PM.sign) { const s = PM.sign('✉️ 섬 우체국', 3.8, 0.8, '#c8322c', '#fff6e8'); s.position.set(0, h - 0.7, fz + 0.06); g.add(s); }
    // 동그란 시계
    const clk = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 24), lam(0xfffaf0)); clk.rotation.x = PI / 2; clk.position.set(0, h + 0.9, fz + 0.1); g.add(clk);
    box(0.04, 0.3, 0.02, 0x2a2a2a, 0, h + 1.0, fz + 0.15); box(0.22, 0.04, 0.02, 0x2a2a2a, 0.08, h + 0.9, fz + 0.15);
    // 빨간 우체통 · 벤치 · 자전거 대신 우편 수레
    const pb = new THREE.Group(); const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 1.1, 16), lam(RED)); c1.position.y = 0.55; pb.add(c1);
    const c2 = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 8, 0, PI * 2, 0, PI / 2), lam(RED)); c2.position.y = 1.1; pb.add(c2);
    const sl = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.05, 0.04), lam(0x1a1a1a)); sl.position.set(0, 0.92, 0.25); pb.add(sl);
    pb.position.set(w / 2 - 0.9, 0, fz + 1.3); pb.traverse(o => { o.castShadow = true; }); g.add(pb);
    box(2.0, 0.1, 0.5, 0x8a5a36, -w / 2 + 1.8, 0.5, fz + 1.3); box(2.0, 0.5, 0.08, 0x8a5a36, -w / 2 + 1.8, 0.8, fz + 1.53);
    for (const x of [-w / 2 + 1.0, -w / 2 + 2.6]) box(0.08, 0.5, 0.4, 0x3a3a3a, x, 0.25, fz + 1.3);
    return g;
  };
})();
