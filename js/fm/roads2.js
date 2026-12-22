/* =========================================================
 *  길 정리 — 주민이 다니는 흙길을 깔끔하게
 *   · 지름길 정리: 다른 갈림길 하나를 거쳐도 거의 같은 거리면(12% 이내) 겹쳐 보이는 지름길을 없앰
 *     (가늘고 긴 삼각형 · 나란히 붙은 두 줄 길이 사라짐. 길 연결은 그대로)
 *   · 교차: 갈림길 없이 X자로 겹치던 길에 갈림길을 만듦
 *   · 건물 관통: 건물을 가로지르던 길을 건물 옆으로 돌림
 *  map.js 바로 뒤, 길 찾기 그래프(sim-core)와 길 그리기(world3d)보다 먼저 실행
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM, MAP = FM.MAP, T = FM.T;
  if (!MAP || !MAP.N || !MAP.E || !T) return;
  const N = MAP.N, E = MAP.E;
  const key = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
  const L = (a, b) => Math.hypot(N[a][0] - N[b][0], N[a][1] - N[b][1]);
  const removed = [], added = [];
  const drop = (a, b) => { const i = E.findIndex(([p, q]) => key(p, q) === key(a, b)); if (i >= 0) { E.splice(i, 1); removed.push(key(a, b)); return true; } return false; };
  const link = (a, b) => { if (!N[a] || !N[b] || E.some(([p, q]) => key(p, q) === key(a, b))) return; E.push([a, b]); added.push(key(a, b)); };
  const hitsBuilding = (a, b, pad = 0.3) => { const A = N[a], B = N[b]; for (let t = 0.05; t < 0.95; t += 0.02) { const s = T.blockedByBuilding(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, pad); if (s && !s.small) return s; } return null; };

  // ① 바닷가 서핑 렌탈이 부두 창고 모서리에 겹쳐 있던 것 → 창고 서쪽 빈 모래밭으로 (beach.js가 이 좌표를 씀)
  FM.SURF_SHACK = { x: -70.5, z: 90.5 };
  const ss = (MAP.BEACH_SOLIDS || []).find(s => s.id === 'surfshack');
  if (ss) { ss.x = FM.SURF_SHACK.x; ss.z = FM.SURF_SHACK.z; }

  // ② 건물을 가로지르던 길 — 건물 옆 빈자리로 돌아가는 갈림길
  Object.assign(N, {
    r_whN: [-61, 83.7],      // 부두 창고 앞(북쪽) — 빌라 15와 창고 사이 골목
    r_whW: [-67.5, 83.7],    // 창고 북서 모서리 앞
  });
  // 해변 서쪽: 해변 서쪽 입구 ↔ 창고 앞 ↔ 부두 (창고 · 서핑 렌탈을 뚫던 세 갈래를 한 줄로)
  for (const [a, b] of [['s_beachw', 's_pier'], ['s_pier', 's_camp'], ['s_beachw', 's_camp'], ['v15f', 's_beachw'], ['v14f', 's_pier']]) drop(a, b);
  N.v15f = [-65, 83.7]; N.v14f = [-79, 84.4];
  link('s_beachw', 'r_whN'); link('r_whN', 'v15f'); link('v15f', 'r_whW'); link('r_whW', 's_pier'); link('v14f', 's_pier');
  link('s_beachw', 's_camp');

  // ③ X자 교차에 갈림길 (번화가 남쪽 · 동쪽역 ↔ 스카이라운지 길과 축제 골목 길)
  const crossAt = (p, q, r, s) => {
    const P = N[p], Q = N[q], R = N[r], S = N[s];
    const d = (Q[0] - P[0]) * (S[1] - R[1]) - (Q[1] - P[1]) * (S[0] - R[0]); if (Math.abs(d) < 1e-9) return null;
    const t = ((R[0] - P[0]) * (S[1] - R[1]) - (R[1] - P[1]) * (S[0] - R[0])) / d, u = ((R[0] - P[0]) * (Q[1] - P[1]) - (R[1] - P[1]) * (Q[0] - P[0])) / d;
    return t > 0.03 && t < 0.97 && u > 0.03 && u < 0.97 ? [P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t] : null;
  };
  let xi = 0;
  for (let guard = 0; guard < 20; guard++) {
    let found = null;
    outer: for (let i = 0; i < E.length; i++) for (let j = i + 1; j < E.length; j++) {
      const [a, b] = E[i], [c, d] = E[j]; if (a === c || a === d || b === c || b === d || !N[a] || !N[b] || !N[c] || !N[d]) continue;
      const x = crossAt(a, b, c, d); if (x) { found = [a, b, c, d, x]; break outer; }
    }
    if (!found) break;
    const [a, b, c, d, x] = found, id = 'r_x' + (xi++);
    N[id] = [+x[0].toFixed(2), +x[1].toFixed(2)];
    drop(a, b); drop(c, d); link(a, id); link(id, b); link(c, id); link(id, d);
  }

  // ④ 지름길 정리: a-b 대신 a-c-b 로 가도 12% 안쪽이면 a-b 는 겹쳐 보이는 군더더기
  //    (단, 계단 · 다리 구간과 막다른 집 앞 길은 건드리지 않음)
  const KEEP = new Set([key('c_n', 'c_nt'), key('c_nt', 'n_b')]);
  const adj = () => { const m = {}; for (const [a, b] of E) { (m[a] = m[a] || new Set()).add(b); (m[b] = m[b] || new Set()).add(a); } return m; };
  const order = E.map(([a, b]) => [a, b, N[a] && N[b] ? L(a, b) : 0]).sort((p, q) => q[2] - p[2]);
  for (const [a, b, l] of order) {
    if (!l || KEEP.has(key(a, b))) continue;
    const m = adj(); if (!m[a] || !m[b] || m[a].size < 2 || m[b].size < 2) continue;
    let alt = false;
    for (const c of m[a]) if (c !== b && m[b].has(c) && N[c] && L(a, c) + L(c, b) <= l * 1.12) { alt = true; break; }
    if (alt) drop(a, b);
  }

  // ⑤ 그래도 건물을 지나가는 길: 다른 길로 이어져 있으면 없앰
  const connected = () => { const m = adj(), seen = new Set(), st = [Object.keys(m)[0]]; while (st.length) { const k = st.pop(); if (seen.has(k)) continue; seen.add(k); for (const n of m[k] || []) st.push(n); } return seen.size === Object.keys(m).length; };
  for (const [a, b] of E.slice()) {
    if (!N[a] || !N[b] || KEEP.has(key(a, b))) continue;
    if (!hitsBuilding(a, b)) continue;
    const i = E.findIndex(([p, q]) => key(p, q) === key(a, b)); const e = E.splice(i, 1)[0];
    if (connected()) removed.push(key(a, b)); else E.splice(i, 0, e);
  }

  FM.Roads2 = { removed, added, still: () => E.filter(([a, b]) => N[a] && N[b] && hitsBuilding(a, b)).map(([a, b]) => key(a, b)) };
})();
