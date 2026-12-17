/* =========================================================
 *  실내 24 — 새 장소 실내 (파도역 대합실 · 꽃집 · 관제탑 무전실 · 부두 창고)
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM, RK = FM.RoomKit, INT = FM.INTERIORS, F = FM.FURN;
  if (!RK || !RK._h || !INT) return;
  const { K, def } = RK._h;
  const PI = Math.PI;
  const f = (type, x, z, rot = 0) => ({ type, x, z, rot });
  const WOOD = 0x8a5a36, DKW = 0x4a2e1c, GREEN = 0x2f5a46, PAPER = 0xfbf7ee;

  // ---------- 새 가구 ----------
  def('k24_ticket', '역 매표소 창구', 'misc', 2600, 2.2, 0.7, g => {
    const k = K(g);
    k.b(2.2, 1.1, 0.7, WOOD, 0, 0.55, 0, 0.02); k.b(2.3, 0.08, 0.8, DKW, 0, 1.14, 0.02, 0.02);
    for (const x of [-1.05, 1.05]) k.b(0.12, 1.3, 0.12, GREEN, x, 1.8, -0.2, 0.02);
    k.b(2.2, 0.14, 0.2, GREEN, 0, 2.48, -0.2, 0.02); k.b(1.9, 1.2, 0.03, 0xcfeaff, 0, 1.82, -0.2, 0.01).material.opacity = 0.5;
    k.b(0.5, 0.2, 0.03, 0xfff3c8, 0, 2.48, -0.08, 0.01);
    k.b(0.3, 0.02, 0.2, PAPER, 0.4, 1.19, 0.15, 0.005); k.c(0.06, 0.06, 0.1, 0xc8322c, -0.5, 1.23, 0.15);
  }, { tags: ['station'] });
  def('k24_timetable', '기차 시간표 보드', 'wall', 800, 1.6, 0.1, g => {
    const k = K(g);
    k.b(1.6, 1.0, 0.06, GREEN, 0, 2.0, 0.03, 0.02); k.b(1.45, 0.85, 0.02, 0x1e2a26, 0, 2.0, 0.07, 0.01);
    for (let i = 0; i < 5; i++) { k.b(0.5, 0.06, 0.01, 0xffd84a, -0.4, 2.3 - i * 0.15, 0.085, 0.005); k.b(0.6, 0.06, 0.01, 0xf2efe6, 0.3, 2.3 - i * 0.15, 0.085, 0.005); }
  }, { wall: true });
  def('k24_radio', '관제탑 무전 콘솔', 'misc', 3200, 2.2, 0.8, g => {
    const k = K(g);
    k.b(2.2, 0.8, 0.8, 0xdfe3e6, 0, 0.4, 0, 0.02); k.b(2.2, 0.06, 0.85, 0x3a4450, 0, 0.83, 0, 0.01);
    k.b(1.8, 0.5, 0.2, 0x3a4450, 0, 1.1, -0.28, 0.02).rotation.x = -0.2;
    for (let i = 0; i < 8; i++) k.s(0.025, [0x44ff88, 0xffaa33, 0xff5555][i % 3], -0.7 + i * 0.2, 1.16, -0.16);
    k.b(0.5, 0.35, 0.04, 0x1c3a2a, -0.5, 1.12, -0.17, 0.01); k.b(0.5, 0.35, 0.04, 0x1c3a2a, 0.3, 1.12, -0.17, 0.01);
    k.c(0.07, 0.09, 0.05, 0x222222, 0.8, 0.88, 0.15); k.b(0.03, 0.2, 0.03, 0x222222, 0.8, 1.0, 0.15);
    k.b(0.3, 0.02, 0.22, PAPER, -0.2, 0.87, 0.2, 0.005);
  }, { tags: ['radio'] });
  def('k24_barrel', '낡은 나무 통', 'misc', 300, 0.6, 0.6, g => {
    const k = K(g); k.c(0.28, 0.25, 0.85, 0x8a5a36, 0, 0.42, 0); for (const y of [0.15, 0.7]) k.c(0.29, 0.29, 0.05, 0x555555, 0, y, 0);
  });
  def('k24_ball', '바람 빠진 축구공', 'misc', 100, 0.3, 0.3, g => {
    const k = K(g); const b = k.s(0.13, 0xf2efe6, 0, 0.1, 0); b.scale.y = 0.75; k.s(0.05, 0x222222, 0.05, 0.17, 0.06);
  });

  const venue = (id, o) => { INT[id] = Object.assign({ id, kind: 'venue', wall: 0xf4efe6, floor: 'wood', floorColor: 0xd9b88a, light: 'warm' }, o); };

  venue('station_in', { name: '파도역 대합실', place: 'metro', w: 12, d: 8, floor: 'wood', floorColor: 0xb88a5c, wall: 0xf3ead8,
    furn: [
      // 뒷벽: 매표소 · 시간표 · 역 시계 · 벽난로
      f('k24_ticket', -3.4, -3.6), f('k24_timetable', -0.5, -3.94), f('k_station_clock', 1.3, -3.94), f('k10_fireplace', 3.8, -3.55), f('k_dried_garland', 3.8, -3.94),
      // 왼벽: 린넨 창 · 게시판 · 우산꽂이 · 몬스테라
      f('k8_linen_window', -5.94, -1.2, 90), f('k18s_board', -5.97, 1.6, 90), f('k11_umbrella_stand', -5.55, 3.3), f('plant_monstera', -5.4, -3.4),
      // 오른벽: 린넨 창 · 짐 가방 · 유카
      f('k8_linen_window', 5.94, -1.0, -90), f('k5_cream_suitcase', 5.5, 1.5), f('k4_blue_suitcase', 5.45, 2.1), f('k_yucca', 5.45, 3.4),
      // 가운데: 벽난로 앞 러그 + 대기 벤치 두 줄 (가운데 통로)
      f('k15_jute_rug', 1.6, -1.7), f('bench_long', -2.5, 0.4), f('bench_long', 2.5, 0.4), f('bench_long', -2.5, 2.2), f('bench_long', 2.5, 2.2),
      f('k_side_table_plant', -5.4, 0.2), f('k_trash_yellow', -1.9, -3.7),
      // 천장 조명
      f('k22o_hang_lamp', -2.5, 1.3), f('k22o_hang_lamp', 2.5, 1.3), f('k_pendant_bulb', -3.4, -2.6), f('k_pendant_bulb', 3.8, -2.4)] });
  venue('flower_in', { name: '하나의 꽃집 "오늘의 꽃말"', place: 'flowershop', w: 9, d: 7, floor: 'tile', floorColor: 0xeae4d8, wall: 0xf3f8f0,
    furn: [
      // 뒷벽: 식물 선반 · 팜파스 · 계산대 위 말린 꽃
      f('k9_plant_shelf', -2.6, -3.2), f('k5_pampas_vase', -0.6, -3.1), f('counter', 2.4, -2.95), f('k_dried_garland', 2.4, -3.44), f('k4_dried_bouquet', 0.3, -3.44),
      // 왼벽: 아이비 화단 · 벽걸이 화분 · 커튼 창
      f('k8_ivy_planter', -4.25, -0.2, 90), f('k_wall_planter', -4.44, -1.0, 90), f('k5_side_curtain_window', -4.44, 1.7, 90),
      // 오른벽: 꽃 양동이 스탠드 두 개 · 꽃밭 액자
      f('k16_flower_bucket', 4.1, -0.7, -90), f('k16_flower_bucket', 4.1, 1.0, -90), f('k_field_frame', 4.44, -2.4, -90),
      // 가운데: 둥근 러그 · 꽃 수레 · 포장 테이블 · 백합
      f('k7_round_rug', 0.3, 0.7), f('k5_flower_cart', -1.0, 0.3), f('k_round_cloth_table', 1.5, 0.9), f('k15_lily_vase', 2.5, 1.9),
      // 앞 구석 꽃 화병
      f('k5_cherry_vase', -3.9, 2.9), f('k13_sakura_vase', 3.9, 2.9),
      f('k_pendant_bulb', -1.2, -0.4), f('k_pendant_bulb', 0.4, -0.4), f('k_pendant_bulb', 2.4, -1.9)] });
  venue('tower_in', { name: '항구 관제탑 무전실', place: 'ctower', w: 8, d: 8, floor: 'wood', floorColor: 0xa88a6a, wall: 0xeef3f6, light: 'cool',
    furn: [
      // 뒷벽: 무전 콘솔 + 의자 · 위에 섬 지도 스크린 · 시계 · 망원경
      f('k24_radio', 0, -3.5), f('k_blue_desk_chair', 0, -2.55), f('k14_weather_board', 0, -3.94), f('k4_blue_clock', 2.6, -3.94), f('k19r_telescope', 3.0, -2.9), f('k_plant_trio', -3.4, -3.7),
      // 양 옆 바다 통창
      f('k_sea_window', -3.94, -0.7, 90), f('k_sea_window', 3.94, -0.7, -90),
      // 앞쪽: 간이침대 · 조개 선반 · 게시판 · 난로 · 그물
      f('k_patch_bed', -2.75, 2.85, 90), f('k_shell_shelf', -3.94, 2.6, 90), f('k18s_board', -3.97, 1.2, 90), f('k4_stove_kettle', 3.45, 2.1, -90), f('k3_hanging_shelf', 3.94, 2.1, -90), f('k23_net_rope', 2.4, 3.4),
      f('k15_jute_rug', 0.2, 0.6), f('k_pendant_bulb', 0, 0.4), f('k_pendant_bulb', -2.7, 2.4)] });
  venue('wh_in', { name: '부두 창고 7호', place: 'warehouse', w: 10, d: 7, floor: 'metal', floorColor: 0x6e6a62, wall: 0x5f7a78, light: 'dark',
    furn: [
      f('k4_steel_shelf', -3.9, -3.2), f('k4_steel_shelf', -2.6, -3.2), f('k23_tool_wall', 0.4, -3.44), f('k4_steel_shelf', 2.6, -3.2), f('k4_steel_shelf', 3.9, -3.2),
      f('k_crate_stack', -4.3, -1.6), f('k_crate_stack', -4.3, -0.5), f('k_crate_stack', -3.3, -1.6), f('k4_red_crates', 4.3, -1.6), f('k4_red_crates', 4.3, -0.5),
      f('k24_barrel', 4.4, 0.8), f('k24_barrel', 3.8, 1.2), f('k24_barrel', 4.4, 1.6), f('k24_barrel', -4.3, 0.8),
      f('k23_net_rope', -1.4, 0.6), f('k23_net_rope', 1.6, -1.6), f('k_box_cart', 1.6, 1.0),
      f('k5_cream_suitcase', -4.1, 2.3), f('k4_blue_suitcase', -3.4, 2.7), f('k24_ball', -2.6, 1.6),
      f('k13_floor_lantern', -0.2, -1.4), f('k22o_hang_lamp', 0, 0), f('k_pendant_bulb', -2.5, -0.5), f('k_pendant_bulb', 2.5, -0.5)] });
  // 등대 방 — 다시 배치 (렌즈 · 바다 창 · 침대 · 소파)
  if (INT.lh_in) INT.lh_in.furn = [
    f('k23_lens', 0, -1.7), f('k19r_telescope', -2.9, -3.1), f('bookshelf', 2.6, -3.55), f('k_plant_trio', 1.3, -3.65),
    f('k_sea_window', -3.94, -0.8, 90), f('k_sea_window', 3.94, -0.8, -90),
    f('k_patch_bed', -2.75, 2.85, 90), f('k_shell_shelf', -3.94, 2.6, 90), f('k10_reading_lamp_table', -1.2, 3.45),
    f('k_rug_kilim', 0.7, 1.1), f('k_frame_sofa', 3.45, 1.3, -90), f('coffee_round', 2.1, 1.3), f('k23_net_rope', 2.8, 3.45), f('k5_floor_lantern', 0.2, 3.5),
    f('k_pendant_bulb', 0, 0.6)];
  for (const id of ['station_in', 'flower_in', 'tower_in', 'wh_in', 'lh_in']) if (INT[id]) INT[id].furn = INT[id].furn.filter(x => F[x.type]);

})();
