/* =========================================================
 *  주민 길 정리 · 파묻힘 없애기
 *   ① 주민이 다니는 길(길 찾기 그래프의 선) 위에 놓인 작은 소품(화분 · 가로등 · 자판기 · 덤불 …)을 치움
 *      — 정적 묶음으로 합치기(bake) 전에 상자 크기로 판단, 덤불 인스턴스는 그 하나만 숨김, 충돌 상자도 같이 지움
 *      — 나무는 하나도 안 치움 (줄기 충돌로 주민이 돌아감)
 *   ② 무대 · 단 위 자리는 그 높이를 발 딛는 높이로 등록 (버스킹 무대에서 다리가 바닥에 묻히던 문제)
 *   ③ 덤불 · 화분 같은 사물과 겹치는 자리는 가까운 빈자리로 옮김
 *   ④ 서 있는 주민이 건물 · 사물 안에 들어가 있으면 바깥으로 밀어냄
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM, T = FM.T, M = FM.MAP, PM = FM.PM;
  if (!T || !M || !PM || !window.THREE) return;
  const PAD = 0.5;                 // 길 가운데 선에서 이만큼은 비워 둠 (주민 몸 반 + 여유)
  const HALF = 2.0;                // 눈에 보이는 흙길 반폭(1.35) + 흐린 가장자리(0.45) + 여유 — 이 안에 걸친 사물은 길 밖으로
  const stat = { baked: 0, inst: 0, top: 0, lift: 0, moved: 0 };

  // ---- 길 선분 격자 ----
  let SEG = null, SG = null; const CS = 8;
  function segs() {
    if (SEG) return SEG;
    SEG = []; SG = new Map();
    for (const [a, b] of M.E) { const A = M.N[a], B = M.N[b]; if (!A || !B) continue; const s = [A[0], A[1], B[0], B[1]]; SEG.push(s);
      const x0 = Math.min(A[0], B[0]) - 3, x1 = Math.max(A[0], B[0]) + 3, z0 = Math.min(A[1], B[1]) - 3, z1 = Math.max(A[1], B[1]) + 3;
      for (let i = Math.floor(x0 / CS); i <= Math.floor(x1 / CS); i++) for (let j = Math.floor(z0 / CS); j <= Math.floor(z1 / CS); j++) { const k = i + ',' + j; (SG.get(k) || SG.set(k, []).get(k)).push(s); } }
    return SEG;
  }
  function roadDist(x, z) {
    segs(); const a = SG.get(Math.floor(x / CS) + ',' + Math.floor(z / CS)); if (!a) return Infinity;
    let best = Infinity;
    for (const [ax, az, bx, bz] of a) { const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz || 1; let t = ((x - ax) * dx + (z - az) * dz) / L; t = Math.max(0, Math.min(1, t)); const d = Math.hypot(x - (ax + dx * t), z - (az + dz * t)); if (d < best) best = d; }
    return best;
  }
  let SPOTXZ = null;
  const nearSpot = (x, z, r) => { if (!SPOTXZ) { SPOTXZ = []; for (const p of Object.values(M.P)) for (const s of p.spots || []) SPOTXZ.push(s); } return SPOTXZ.some(s => Math.hypot(s[0] - x, s[1] - z) < r); };
  let DOORS = null;
  const nearDoor = (x, z, r) => { if (!DOORS) DOORS = Object.values(M.P).filter(p => p.door).map(p => p.door); return DOORS.some(d => Math.hypot(d[0] - x, d[1] - z) < r); };
  const onDeck = (x, z) => (T.onBridge && T.onBridge(x, z)) || (T.onStairs && T.onStairs(x, z)) || T.FOOTBRIDGES.some(b => x > b.x0 - 0.5 && x < b.x1 + 0.5 && z > b.z0 - 0.5 && z < b.z1 + 0.5);
  // 상자(월드 좌표)가 길을 막나
  function blocks(minX, maxX, minY, maxY, minZ, maxZ) {
    const w = maxX - minX, d = maxZ - minZ; if (w > 6 || d > 6 || w <= 0 || d <= 0) return false;          // 건물 · 무대 같은 큰 것은 그대로 (차 · 수레 · 노점은 포함)
    const cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2, g = T.groundY(cx, cz);
    if (maxY - g < 0.3 || minY - g > 1.9) return false;                                                   // 바닥 무늬 · 머리 위 장식은 괜찮음
    if (onDeck(cx, cz)) return false;                                                                      // 다리 · 계단은 그대로
    if (nearSpot(cx, cz, 1.1)) return 'spot';                                                              // 장소 자리(벤치 · 단상)는 치우지 않고 옆으로 밀기
    if (Math.max(w, d) < 1.4 && nearDoor(cx, cz, 2.2)) return false;                                       // 문 앞 작은 것 (문패 · 간판)은 그대로
    if (T.SOLIDS.some(b => !b.circle && cx > b.x0 + 0.2 && cx < b.x1 - 0.2 && cz > b.z0 + 0.2 && cz < b.z1 - 0.2)) return false;   // 건물 몸통 안쪽은 그대로
    const r = Math.min(w, d) / 2;                     // 짧은 쪽 반지름 (길쭉한 벤치가 옆으로 놓였을 때 과하게 지우지 않게)
    const rd = roadDist(cx, cz);
    if (rd < r + PAD) return true;                    // 길 한가운데 — 옮겨 보고 안 되면 치움
    return rd < r + HALF ? 'edge' : false;            // 길 가장자리에 걸침 — 옆으로만 살짝 (안 되면 그대로)
  }
  // 길에서 가장 가까운 점
  function roadNear(x, z) {
    segs(); const a = SG.get(Math.floor(x / CS) + ',' + Math.floor(z / CS)) || []; let best = null, bd = Infinity;
    for (const [ax, az, bx, bz] of a) { const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz || 1; let t = ((x - ax) * dx + (z - az) * dz) / L; t = Math.max(0, Math.min(1, t)); const px = ax + dx * t, pz = az + dz * t, d = Math.hypot(x - px, z - pz); if (d < bd) { bd = d; best = { px, pz, d, nx: -dz / Math.sqrt(L), nz: dx / Math.sqrt(L) }; } }
    return best;
  }
  // 장소 자리에 딸린 소품(벤치 등)을 길 밖으로 옮기고 자리도 같이 옮김
  function shove(obj, b3) {
    const cx = (b3.min.x + b3.max.x) / 2, cz = (b3.min.z + b3.max.z) / 2, r = Math.min(b3.max.x - b3.min.x, b3.max.z - b3.min.z) / 2;
    const n = roadNear(cx, cz); if (!n) return false;
    let ux = cx - n.px, uz = cz - n.pz, L = Math.hypot(ux, uz);
    if (L < 0.05) { ux = n.nx; uz = n.nz; L = 1; }
    const need = r + HALF + 0.05 - n.d; if (need <= 0) return false;
    const mx = ux / L * need, mz = uz / L * need, tx = cx + mx, tz = cz + mz;
    if (T.inWater(tx, tz) || T.blockedByBuilding(tx, tz, 0.2) || roadDist(tx, tz) < r + HALF - 0.1) return false;
    // 건물 묶음 안의 소품(구급차 등)은 부모가 돌아가 있으므로 부모 좌표로 바꿔서 옮김
    const w0 = new THREE.Vector3(cx, 0, cz), w1 = new THREE.Vector3(tx, 0, tz);
    if (obj.parent) { obj.parent.updateMatrixWorld(true); obj.parent.worldToLocal(w0); obj.parent.worldToLocal(w1); }
    obj.position.x += w1.x - w0.x; obj.position.z += w1.z - w0.z; obj.position.y += T.groundY(tx, tz) - T.groundY(cx, cz);
    const SP = (FM.Sim && FM.Sim.SPOTS) || [];
    for (const p of Object.values(M.P)) for (const s of p.spots || []) if (Math.hypot(s[0] - cx, s[1] - cz) < 1.6) { for (const q of SP) if (q.x === s[0] && q.z === s[1]) { q.x += mx; q.z += mz; } s[0] += mx; s[1] += mz; }
    T.dropSolids(cx, cz, r + 0.4); T.addSolid(tx, tz, Math.max(0.3, r), 'prop');
    return true;
  }
  const box = new THREE.Box3();

  // ① 합치기 전에 치우기
  const oBake = PM.bake;
  PM.bake = function (group) {
    try {
      group.updateMatrixWorld(true);
      // 큰 묶음(거리 소품 묶음 · 건물) 안쪽 소품까지 살핌 — 겉 묶음만 보면 그 안의 가로등 · 벤치 · 나무 장식을 놓침
      const list = [];
      const collect = (par, depth) => { for (const c of par.children) { if (c.userData && (c.userData.keep || c.userData.road)) continue; box.setFromObject(c); if (box.isEmpty()) continue; const big = box.max.x - box.min.x > 6 || box.max.z - box.min.z > 6; if (big) { if (depth < 3 && c.children.length) collect(c, depth + 1); } else list.push(c); } };
      collect(group, 0);
      for (const c of list) {
        box.setFromObject(c); if (box.isEmpty()) continue;
        const bl = blocks(box.min.x, box.max.x, box.min.y, box.max.y, box.min.z, box.max.z);
        if (bl === 'spot' || bl === 'edge') { if (shove(c, box)) stat.shoved = (stat.shoved || 0) + 1; }
        else if (bl && shove(c, box)) stat.shoved = (stat.shoved || 0) + 1;
        else if (bl) {
          if (c.parent) c.parent.remove(c); stat.baked++;
          T.dropSolids((box.min.x + box.max.x) / 2, (box.min.z + box.max.z) / 2, Math.max(box.max.x - box.min.x, box.max.z - box.min.z) / 2 + 0.6);
        }
      }
    } catch (e) { console.error('clearpath bake', e); }
    return oBake.apply(this, arguments);
  };

  // ① 인스턴스(나무 · 덤불 · 꽃) · 장면에 바로 놓인 작은 소품
  const m4 = new THREE.Matrix4(), pos = new THREE.Vector3(), q = new THREE.Quaternion(), scl = new THREE.Vector3(), ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
  function clearScene(scene) {
    scene.updateMatrixWorld(true);
    scene.traverse(o => {
      if (!o.isInstancedMesh || (o.userData && (o.userData.entity || o.userData.keep || o.userData.tree))) return;   // 나무(줄기 · 잎 · 열매)는 그대로 — 주민은 줄기 충돌로 돌아감
      const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); const bb = g.boundingBox; let n = 0;
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, m4); m4.premultiply(o.matrixWorld); m4.decompose(pos, q, scl); if (scl.x === 0) continue;
        const hw = Math.max(Math.abs(bb.max.x), Math.abs(bb.min.x)) * scl.x, hd = Math.max(Math.abs(bb.max.z), Math.abs(bb.min.z)) * scl.z;
        if (blocks(pos.x - hw, pos.x + hw, pos.y + bb.min.y * scl.y, pos.y + bb.max.y * scl.y, pos.z - hd, pos.z + hd) === true) { o.setMatrixAt(i, ZERO); n++; T.dropSolids(pos.x, pos.z, Math.max(hw, hd) + 0.6); }
      }
      if (n) { o.instanceMatrix.needsUpdate = true; stat.inst += n; }
    });
    const skip = c => c.isInstancedMesh || c.isLight || c.isCamera || !c.visible || (c.userData && (c.userData.entity || c.userData.keep || c.userData.road || c.userData.dyn));
    const tryHide = c => { box.setFromObject(c); if (box.isEmpty()) return false; const bl = blocks(box.min.x, box.max.x, box.min.y, box.max.y, box.min.z, box.max.z); if (bl === 'spot' || bl === 'edge') { if (shove(c, box)) stat.shoved = (stat.shoved || 0) + 1; return false; } if (bl && shove(c, box)) { stat.shoved = (stat.shoved || 0) + 1; return false; } if (bl) { c.visible = false; stat.top++; T.dropSolids((box.min.x + box.max.x) / 2, (box.min.z + box.max.z) / 2, Math.max(box.max.x - box.min.x, box.max.z - box.min.z) / 2 + 0.6); return true; } return false; };
    // 묶이지 않은 소품 (큰 묶음은 세 단계 안쪽까지 — 전봇대 · 수레 같은 것도 찾게)
    const walk = (par, depth) => { for (const c of par.children.slice()) {
      if (skip(c)) continue;
      box.setFromObject(c); if (box.isEmpty()) continue;
      const big = box.max.x - box.min.x > 6 || box.max.z - box.min.z > 6;
      if (!big) tryHide(c);
      else if (depth < 3 && (c.isGroup || c.type === 'Object3D' || c.children.length)) walk(c, depth + 1);
    } };
    walk(scene, 0);
  }

  // ② 길 위의 평평한 단(갑판 · 데크 · 무대) → 발 딛는 높이로 등록
  function decks(scene) {
    const b3 = new THREE.Box3();
    scene.traverse(o => {
      if (!o.isMesh || o.isInstancedMesh || (o.userData && o.userData.entity)) return;
      let n = o; while (n) { if (n.visible === false) return; n = n.parent; }
      const mt = o.material; if (!mt || mt.transparent || Array.isArray(mt)) return;
      b3.setFromObject(o); if (b3.isEmpty()) return;
      const w = b3.max.x - b3.min.x, d = b3.max.z - b3.min.z; if (w < 1.5 || d < 1.5 || w > 60 || d > 60) return;
      const cx = (b3.min.x + b3.max.x) / 2, cz = (b3.min.z + b3.max.z) / 2, g = T.height(cx, cz);
      const th = b3.max.y - b3.min.y, top = b3.max.y - g;
      if (th > 0.12 || top < 0.12 || top > 0.9) return;
      if (T.inWater(cx, cz) || roadDist(cx, cz) > Math.max(w, d) / 2 + 0.6) return;
      if (w > 24 || d > 24) return;   // 광장만 한 판은 바닥 장식 → 밟는 판으로 보지 않음
      // 가운데만이 아니라 판 전체가 땅보다 위에 드러나 있어야 함 (언덕에 묻힌 판 위로 떠서 걷던 문제)
      const ins = 0.3, sx = [b3.min.x + ins, cx, b3.max.x - ins], sz = [b3.min.z + ins, cz, b3.max.z - ins];
      for (const px of sx) for (const pz of sz) { const lift = b3.max.y - T.height(px, pz); if (lift < 0.05 || lift > 0.95) return; }
      if (T.FOOTBRIDGES.some(f => cx > f.x0 && cx < f.x1 && cz > f.z0 && cz < f.z1)) return;
      T.FOOTBRIDGES.push({ x0: b3.min.x, x1: b3.max.x, z0: b3.min.z, z1: b3.max.z, y: b3.max.y, noDeck: true, auto: true }); stat.deck = (stat.deck || 0) + 1;
    });
  }

  // ②③ 장소 자리 고치기 — 근처 물체만 골라 위에서 아래로 쏴 봄
  function fixSpots(scene) {
    const objs = [];
    scene.updateMatrixWorld(true);
    scene.traverse(o => { if (!(o.isMesh || o.isInstancedMesh) || !o.visible || (o.userData && o.userData.entity)) return; const mt = o.material; if (mt && (mt.transparent || (Array.isArray(mt) && mt.some(x => x.transparent)))) return; const b = new THREE.Box3().setFromObject(o); if (b.isEmpty()) return; objs.push({ o, b }); });
    const rc = new THREE.Raycaster(), down = new THREE.Vector3(0, -1, 0), from = new THREE.Vector3();
    const near = (x, z, r) => objs.filter(e => x > e.b.min.x - r && x < e.b.max.x + r && z > e.b.min.z - r && z < e.b.max.z + r).map(e => e.o);
    const top = (x, z, list) => { const g = T.groundY(x, z); from.set(x, g + 1.6, z); rc.set(from, down); rc.far = 1.6; const h = rc.intersectObjects(list, false).find(h => h.point.y > g + 0.12); return h ? { y: h.point.y, up: h.face ? Math.abs(h.face.normal.y) : 0, g } : null; };
    const SP = (FM.Sim && FM.Sim.SPOTS) || [];
    for (const p of Object.values(M.P)) for (const s of p.spots || []) {
      const o3 = s[3] || {}; if (o3.seat || o3.lie) continue;                      // 의자 · 눕는 자리는 원래 높이대로
      const x = s[0], z = s[1], list = near(x, z, 4.4); if (!list.length) continue;
      const c = top(x, z, list); if (!c) continue;
      const around = [[0.35, 0], [-0.35, 0], [0, 0.35], [0, -0.35]].map(([dx, dz]) => top(x + dx, z + dz, list));
      if (T.FOOTBRIDGES.some(f => x > f.x0 && x < f.x1 && z > f.z0 && z < f.z1 && f.y !== undefined && Math.abs(f.y - c.y) < 0.1)) continue;   // 이미 올라선 자리
      if (c.up > 0.85 && c.y - c.g < 1.3 && around.every(a => a && Math.abs(a.y - c.y) < 0.07)) {
        // 평평한 단(무대 · 갑판 · 단상) → 그 위에 서도록 발 딛는 높이 등록
        T.FOOTBRIDGES.push({ x0: x - 0.7, x1: x + 0.7, z0: z - 0.7, z1: z + 0.7, y: c.y, noDeck: true, spot: true }); stat.lift++;
      } else if (c.y - c.g < 1.3) {
        // 덤불 · 화분과 겹침 → 가까운 빈자리로
        let done = false;
        for (let R = 0.7; R <= 4.2 && !done; R += 0.45) for (let k = 0; k < 10 && !done; k++) {
          const a = k / 10 * Math.PI * 2, nx = x + Math.cos(a) * R, nz = z + Math.sin(a) * R;
          if (T.inWater(nx, nz) || T.blockedByBuilding(nx, nz, 0.35) || top(nx, nz, list)) continue;
          for (const q2 of SP) if (q2.x === x && q2.z === z) { q2.x = nx; q2.z = nz; }
          s[0] = nx; s[1] = nz; done = true; stat.moved++;
        }
      }
    }
  }
  // 무대 (버스킹) — 데크 · 앞 계단을 정확히 등록
  function stages() {
    // 낚시 부두 가운데 길 (양옆 낚시 자리가 데크 가장자리 바깥으로 빠져 물높이로 내려가던 것)
    const PY = T.groundY(-76, 95); if (PY > 0.5) T.FOOTBRIDGES.push({ x0: -78.5, x1: -73.5, z0: 86, z1: 106, y: PY, noDeck: true });
    const B = M.P.busk; if (!B) return;
    const X = B.x, SZ = B.z - 3, g = T.height(X, SZ);
    T.FOOTBRIDGES.push({ x0: X - 3.9, x1: X + 3.9, z0: SZ - 2, z1: SZ + 2, y: g + 0.63, noDeck: true });
    T.FOOTBRIDGES.push({ x0: X - 1.2, x1: X + 1.2, z0: SZ + 2, z1: SZ + 2.15, y: g + 0.4, noDeck: true });
    T.FOOTBRIDGES.push({ x0: X - 1.2, x1: X + 1.2, z0: SZ + 2.15, z1: SZ + 2.5, y: g + 0.2, noDeck: true });
  }

  // ④ 서 있는 주민이 건물 · 사물 안이면 밀어냄
  function unstick() {
    const s = FM.Sim && FM.Sim.get && FM.Sim.get(); if (!s) return;
    for (const v of s.villagers) {
      if (v.loc !== 'island' || v.sceneId || (v.path && v.path.length) || v.moving) continue;
      if (v.seat || (v.act && (v.act.pose === 'sit' || v.act.pose === 'lie'))) continue;
      const b = T.blockedByBuilding(v.x, v.z, 0.1); if (!b) continue;
      if (b.circle || b.small || b.r) { const r = T.pushOut(v.x, v.z, 0.35); v.x = r.x; v.z = r.z; }
      else { const c = [[b.x0 - 0.5, v.z], [b.x1 + 0.5, v.z], [v.x, b.z0 - 0.5], [v.x, b.z1 + 0.5]].sort((p, q2) => Math.hypot(p[0] - v.x, p[1] - v.z) - Math.hypot(q2[0] - v.x, q2[1] - v.z))[0]; v.x = c[0]; v.z = c[1]; }
    }
  }

  let ready = false;
  // ⓪ 길 위 · 길가에 걸친 꽃덤불(잎 덤불 + 꽃 + 자갈 테두리) 무리는 통째로 빼기 (그 앞 '꽃 보기' 자리도 같이)
  function dropFlowerBeds() {
    const D = FM.DECOR; if (!D || !D.flowers) return;
    const rs = M.E.filter(([a, b]) => M.N[a] && M.N[b]).map(([a, b]) => { const A = M.N[a], B = M.N[b]; return [A[0], A[1], B[0], B[1], HALF]; });
    const onRoad = (x, z, r) => rs.some(([ax, az, bx, bz, w]) => { const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2)); return Math.hypot(ax + dx * t - x, az + dz * t - z) < w + r + 0.8; });
    const plaza = (x, z, r) => Math.hypot(x, z - 10) < 16 + r;
    const SP = (FM.Sim && FM.Sim.SPOTS) || [];
    for (let i = D.flowers.length - 1; i >= 0; i--) {
      const f = D.flowers[i]; if (!onRoad(f.x, f.z, f.r) && !plaza(f.x, f.z, f.r)) continue;
      D.flowers.splice(i, 1); stat.beds = (stat.beds || 0) + 1;
      for (let j = SP.length - 1; j >= 0; j--) { const q = SP[j]; if (!q.place && q.tags && q.tags[0] === 'flowers' && Math.abs(q.x - (f.x + f.r + 0.5)) < 0.01 && Math.abs(q.z - f.z) < 0.01 && !q.occ) SP.splice(j, 1); }
      T.dropSolids(f.x, f.z, f.r + 0.3);
    }
  }

  // ⓪-2 길 위에 선 나무(야자수 포함)는 길 옆으로 한 걸음 비켜 심기 — 자리가 없으면 그 나무만 뺌
  function moveTreesOff() {
    const D = FM.DECOR; if (!D || !D.trees) return;
    const SP = (FM.Sim && FM.Sim.SPOTS) || [];
    for (let i = D.trees.length - 1; i >= 0; i--) {
      const t = D.trees[i], tr = 0.45 * (t.s || 1), d0 = roadDist(t.x, t.z); if (d0 >= HALF + tr - 0.4) continue;
      const n = roadNear(t.x, t.z); let ok = false;
      if (n) {
        let ux = t.x - n.px, uz = t.z - n.pz, L = Math.hypot(ux, uz); if (L < 0.05) { ux = n.nx; uz = n.nz; L = 1; }
        for (const sgn of [1, -1]) {
          const need = HALF + tr + 0.1, tx = n.px + ux / L * need * sgn, tz = n.pz + uz / L * need * sgn;
          if (T.inWater(tx, tz) || T.blockedByBuilding(tx, tz, 0.6) || roadDist(tx, tz) < HALF + tr - 0.05 || T.surface(tx, tz) === 'sand' && t.kind !== 'palm') continue;
          for (const q of SP) if (!q.place && q.tags && q.tags[0] === 'trees' && Math.abs(q.x - (t.x + 1.4)) < 0.01 && Math.abs(q.z - (t.z + 1.2)) < 0.01) { q.x = tx + 1.4; q.z = tz + 1.2; }
          t.x = tx; t.z = tz; ok = true; stat.trees = (stat.trees || 0) + 1; break;
        }
      }
      if (!ok) { D.trees.splice(i, 1); stat.treesOut = (stat.treesOut || 0) + 1; }
    }
  }

  const oBuild = FM.W && FM.W.build;
  if (oBuild) FM.W.build = function (scene) {
    try { dropFlowerBeds(); } catch (e) { console.warn('flowerbeds', e); }
    try { moveTreesOff(); } catch (e) { console.warn('trees', e); }
    stages();
    const r = oBuild.apply(this, arguments);
    const after = () => { try { clearScene(scene); decks(scene); fixSpots(scene); ready = true; } catch (e) { console.error('clearpath', e); } };
    setTimeout(after, 0); setTimeout(after, 5000);   // 늦게 지어지는 소품(부두 · 행사 소품)까지 한 번 더
    return r;
  };
  if (FM.bus) FM.bus.on('hour', () => { if (ready) try { unstick(); } catch (e) { /* */ } });
  setInterval(() => { if (ready) try { unstick(); } catch (e) { /* */ } }, 4000);
  FM.ClearPath = { stat, roadDist, unstick, blocks, why: (x0, x1, y0, y1, z0, z1) => { const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, g = T.groundY(cx, cz); return { w: x1 - x0, d: z1 - z0, top: y1 - g, bot: y0 - g, deck: onDeck(cx, cz), spot: nearSpot(cx, cz, 1.1), bld: T.SOLIDS.some(b => !b.circle && cx > b.x0 - 1.2 && cx < b.x1 + 1.2 && cz > b.z0 - 1.2 && cz < b.z1 + 1.2), road: roadDist(cx, cz) }; } };
})();
