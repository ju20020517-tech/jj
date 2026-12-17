/* =========================================================
 *  실내 24 — 새 장소 실내 (파도역 대합실 · 꽃집 · 관제탑 무전실 · 부두 창고)
 *           + 모든 공공 실내 "분위기 채우기" (구석 화분 · 벽 장식 · 조명 · 러그)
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
    furn: [f('k24_ticket', -3.2, -3.5), f('k24_timetable', 1.0, -3.94), f('k_station_clock', 3.4, -3.94), f('k10_grandfather_clock', 5.3, -3.5),
      f('k15_jute_rug', 0, 1.2), f('bench_long', -2.4, 0.4), f('bench_long', 2.4, 0.4), f('bench_long', -2.4, 2.4), f('bench_long', 2.4, 2.4),
      f('k4_stove_kettle', 0, -1.5), f('k5_cream_suitcase', 4.9, 1.3), f('k4_blue_suitcase', 5.2, 2.2), f('k11_umbrella_stand', -5.4, 3.4),
      f('plant_monstera', -5.3, -3.3), f('k_yucca', 5.4, 3.4), f('k10_arch_window', -5.94, 0.4, 90), f('k10_arch_window', 5.94, -0.6, -90),
      f('k_pendant_bulb', -2.4, 1.4), f('k_pendant_bulb', 2.4, 1.4), f('k5_wall_sconce', -0.6, -3.94), f('k_dried_garland', -3.2, -3.94)] });
  venue('flower_in', { name: '하나의 꽃집 "오늘의 꽃말"', place: 'flowershop', w: 9, d: 7, floor: 'tile', floorColor: 0xeae4d8, wall: 0xf3f8f0,
    furn: [f('k9_plant_shelf', -2.2, -3.2), f('counter', 2.3, -2.5), f('k_dried_garland', 2.3, -3.44), f('k8_ivy_planter', -4.2, 0, 90),
      f('k5_flower_cart', -1.2, 0.4), f('k16_flower_bucket', 3.7, 0.2, -90), f('k16_flower_bucket', 3.7, 1.6, -90), f('k5_cherry_vase', -3.8, 2.8),
      f('k13_sakura_vase', 3.8, 2.9), f('k15_lily_vase', 1.0, 0.6), f('k15_jute_rug', 0.6, 1.4), f('k_pendant_bulb', -1, 0), f('k_pendant_bulb', 1.6, 0.8),
      f('k_wall_planter', 4.44, -1.2, -90), f('k_field_frame', -0.3, -3.44), f('k_floor_vase', -3.9, -3.1), f('k5_pampas_vase', 4.0, -3.1)] });
  venue('tower_in', { name: '항구 관제탑 무전실', place: 'ctower', w: 8, d: 8, floor: 'wood', floorColor: 0xa88a6a, wall: 0xeef3f6, light: 'cool',
    furn: [f('k24_radio', 0, -3.4), f('k_blue_desk_chair', 0, -2.4), f('k14_weather_board', -2.6, -3.94), f('k4_blue_clock', 2.6, -3.94),
      f('k19r_telescope', 2.9, -2.4), f('k_sea_window', -3.94, 0, 90), f('k_sea_window', 3.94, 0.4, -90), f('k15_jute_rug', 0, 0.8),
      f('k_patch_bed', -2.7, 2.4, 90), f('k4_stove_kettle', 2.9, 2.8), f('k23_net_rope', 1.2, 3.4), f('k_plant_trio', -3.4, -2.6), f('k_pendant_bulb', 0, 0.6)] });
  venue('wh_in', { name: '부두 창고 7호', place: 'warehouse', w: 10, d: 7, floor: 'metal', floorColor: 0x6e6a62, wall: 0x5f7a78, light: 'dark',
    furn: [f('k4_steel_shelf', -3.9, -3.2), f('k4_steel_shelf', -2.6, -3.2), f('k23_tool_wall', 0.4, -3.44), f('k4_steel_shelf', 3.9, -3.2), f('k4_steel_shelf', 2.6, -3.2),
      f('k_crate_stack', -4.3, -1.6), f('k_crate_stack', -4.3, -0.4), f('k_crate_stack', -3.2, -1.6), f('k4_red_crates', 4.2, -1.6), f('k4_red_crates', 4.2, -0.5),
      f('k24_barrel', 4.4, 0.8), f('k24_barrel', 3.8, 1.2), f('k24_barrel', 4.4, 1.6), f('k23_net_rope', -1.4, 0.6), f('k23_net_rope', 1.6, -1.6), f('k_box_cart', 1.6, 1.0),
      f('k5_cream_suitcase', -4.1, 2.3), f('k4_blue_suitcase', -3.4, 2.7), f('k24_ball', -2.6, 1.6), f('k24_barrel', -4.3, 0.8),
      f('k13_floor_lantern', -0.2, -1.4), f('k_pendant_bulb', 0, 0), f('k_pendant_bulb', -2.5, -0.5), f('k_pendant_bulb', 2.5, -0.5)] });
  for (const id of ['station_in', 'flower_in', 'tower_in', 'wh_in']) INT[id].furn = INT[id].furn.filter(x => F[x.type]);

  // ---------------------------------------------------------
  // 분위기 채우기 — 빈 구석 · 빈 벽 · 조명 · 러그
  // ---------------------------------------------------------
  const PAL = {
    def: { wall: ['k_field_frame', 'k5_wall_sconce', 'k_wall_planter', 'k_dried_garland', 'k5_wall_sconce', 'k_rose_frame'], corner: ['plant_monstera', 'k_yucca', 'k5_pampas_vase', 'k_plant_trio'], side: ['k10_floor_lamp', 'k_side_table_plant', 'k5_floor_lantern'], rug: 'k15_jute_rug' },
    club_in: { wall: ['k_neon_clock', 'k_band_poster', 'k14_jazz_frame'], corner: ['k_yucca', 'k_lava_lamp'], side: ['k_lava_lamp'], rug: null },
    arcade_in: { wall: ['k_poster_pixel', 'k_neon_clock', 'k_poster_retro'], corner: ['k_yucca', 'k_lava_lamp'], side: ['k_lava_lamp'], rug: null },
    tea_in: { wall: ['k5_hanging_scroll', 'k8_lucky_lantern'], corner: ['k13_sakura_vase', 'k5_pampas_vase'], side: ['k5_fuku_lantern'], rug: null },
    cathedral_in: { wall: ['k12c_sconce'], corner: ['k15_lily_vase', 'k12c_aisle_candle'], side: ['k12c_aisle_candle'], rug: null },
    med_in: { wall: ['k11_wall_art', 'k11_wall_clock', 'k11_wall_art'], corner: ['plant_monstera', 'k_yucca'], side: ['k_side_table_plant'], rug: null },
    office_in: { wall: ['k11_wall_art', 'k11_wall_clock'], corner: ['plant_monstera', 'k_yucca'], side: ['k_side_table_plant'], rug: null },
    hall_in: { wall: ['k11_wall_art', 'k5_wall_sconce'], corner: ['plant_monstera', 'k_yucca'], side: ['k10_floor_lamp'], rug: null },
    sushi_in: { wall: ['k8_lucky_lantern', 'k_hang_dish_shelf'], corner: ['k13_sakura_vase', 'k_plant_trio'], side: ['k5_fuku_lantern'], rug: null },
    pub_in: { wall: ['k8_lucky_lantern', 'k18c_jar_shelf'], corner: ['k18c_vase', 'k_plant_trio'], side: ['k18c_palace_lantern'], rug: null },
    obs_in: { wall: ['k4_star_wall_lamp', 'star_map'], corner: ['k5_star_glow_lamp', 'k9_orb_lamp'], side: ['k9_orb_lamp'], rug: null },
    wh_in: { wall: [], corner: ['k24_barrel', 'k_crate_stack'], side: [], rug: null },
    cave_in: null,
  };
  const ok = a => (a || []).filter(t => F[t]);
  const STEP = 0.25;
  function fill(id) {
    const R = INT[id]; if (!R || R.kind !== 'venue' || !R.furn) return;
    const pal = PAL[id] === null ? null : Object.assign({}, PAL.def, PAL[id] || {}); if (!pal) return;
    const W = R.w, D = R.d, nx = Math.ceil(W / STEP), nz = Math.ceil(D / STEP), occ = new Uint8Array(nx * nz);
    const fp = it => { const d = F[it.type]; if (!d) return null; const r = Math.abs(Math.round((it.rot || 0) / 90)) % 2; return { w: r ? d.d : d.w, d: r ? d.w : d.d, wall: !!d.wall, ceil: !!d.ceiling }; };
    const mark = (x, z, w, d, m = 0.25) => { for (let i = Math.max(0, Math.floor((x - w / 2 - m + W / 2) / STEP)); i < Math.min(nx, Math.ceil((x + w / 2 + m + W / 2) / STEP)); i++) for (let j = Math.max(0, Math.floor((z - d / 2 - m + D / 2) / STEP)); j < Math.min(nz, Math.ceil((z + d / 2 + m + D / 2) / STEP)); j++) occ[i * nz + j] = 1; };
    const free = (x, z, w, d) => { if (x - w / 2 < -W / 2 || x + w / 2 > W / 2 || z - d / 2 < -D / 2 || z + d / 2 > D / 2) return false; for (let i = Math.floor((x - w / 2 + W / 2) / STEP); i < Math.ceil((x + w / 2 + W / 2) / STEP); i++) for (let j = Math.floor((z - d / 2 + D / 2) / STEP); j < Math.ceil((z + d / 2 + D / 2) / STEP); j++) if (occ[i * nz + j]) return false; return true; };
    const wallItems = [];
    let hasRug = false;
    for (const it of R.furn) {
      const p = fp(it); if (!p) continue;
      if (/rug|carpet|mat/.test(it.type)) { hasRug = true; continue; }
      if (p.ceil) continue;
      if (p.wall) { wallItems.push(it); continue; }
      mark(it.x, it.z, p.w, p.d);
    }
    mark(0, D / 2 - 1, 2.6, 2.4, 0);                         // 문 앞 통로
    const added = [];
    const put = (type, x, z, rot = 0) => { const p = fp({ type, rot }); if (!p) return false; if (!p.wall && !p.ceil && !free(x, z, p.w, p.d)) return false; added.push(f(type, x, z, rot)); if (!p.wall && !p.ceil) mark(x, z, p.w, p.d, 0.15); return true; };
    // 1) 네 구석 화분
    const cor = ok(pal.corner); let ci = 0;
    if (cor.length) for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const t = cor[ci % cor.length]; const d = F[t]; if (put(t, sx * (W / 2 - d.w / 2 - 0.15), sz * (D / 2 - d.d / 2 - 0.15))) ci++; }
    // 2) 옆벽 따라 스탠드 · 작은 화분
    const side = ok(pal.side); let si = 0;
    if (side.length) for (const sx of [-1, 1]) for (let z = -D / 2 + 1.8; z < D / 2 - 1.8; z += 2.6) { const t = side[si % side.length], d = F[t]; if (put(t, sx * (W / 2 - d.w / 2 - 0.2), z)) si++; }
    // 3) 빈 벽 장식 (뒷벽 · 옆벽) — 벽에 붙은 큰 가구가 없는 곳만
    const wl = ok(pal.wall); let wi = 0;
    const wallHit = (axis, pos, along) => wallItems.concat(added.filter(a => F[a.type].wall)).some(a => { const r = Math.round((a.rot || 0)); const onBack = r === 0, onL = r === 90, onR = r === -90; if (axis === 'b' && !onBack) return false; if (axis === 'l' && !onL) return false; if (axis === 'r' && !onR) return false; const c = axis === 'b' ? a.x : a.z; return Math.abs(c - along) < (F[a.type].w / 2 + 0.9); });
    const tallNear = (x, z) => !free(x, z, 0.5, 0.5);
    if (wl.length) {
      for (let x = -W / 2 + 1.2, n = 0; x < W / 2 - 1.1 && n < 5; x += 1.7) { if (wallHit('b', 0, x) || tallNear(x, -D / 2 + 0.45)) continue; put(wl[wi++ % wl.length], x, -D / 2 + 0.06, 0); n++; }
      for (const [ax, sx, rot] of [['l', -1, 90], ['r', 1, -90]]) for (let z = -D / 2 + 1.4, n = 0; z < D / 2 - 1.6 && n < 3; z += 2.0) { if (wallHit(ax, 0, z) || tallNear(sx * (W / 2 - 0.45), z)) continue; put(wl[wi++ % wl.length], sx * (W / 2 - 0.06), z, rot); n++; }
    }
    // 4) 러그 (없을 때만, 가운데 빈 곳)
    if (!hasRug && pal.rug && F[pal.rug]) { const d = F[pal.rug]; for (const [x, z] of [[0, 0.3], [0, -0.6], [-1.2, 0.3], [1.2, 0.3], [0, 1]]) if (free(x, z, d.w * 0.6, d.d * 0.6)) { added.unshift(f(pal.rug, x, z)); break; } }
    // 5) 펜던트 전구 — 천장에서 내려오는 따뜻한 빛
    if (F.k_pendant_bulb && !R.furn.some(it => /pendant|chandelier|hang_lamp/.test(it.type))) { for (const x of [-W / 4, 0, W / 4]) put('k_pendant_bulb', x, -0.2); }
    R.furn = R.furn.concat(added);
  }
  for (const id of Object.keys(INT)) try { fill(id); } catch (e) { console.error('roomkit24 fill', id, e); }
})();
