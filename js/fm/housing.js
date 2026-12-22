/* =========================================================
 *  한집 살기 규칙
 *   · 어떤 집이든 한 집에 5명까지 (아이 포함)
 *   · 같이 살 수 있는 사이: 연인 · 약혼 · 부부 / 가족(남매 · 부모와 자식, 사이가 틀어지지 않았을 때) / 절친(친밀도 85 이상)
 *   · 사이가 나쁘면(껄끄러운 사이 · 앙숙, 친밀도 -20 미만) 부부가 아닌 이상 같이 못 삶
 *   · 결혼할 때 큰 집이 필요 없음: 둘 중 한 집으로 합침 (플레이어는 플레이어 집)
 *  underground.js 보다 먼저 불러야 함 (지하 아파트가 이 freeHome 을 감쌈)
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM, Sim = FM.Sim, Soc = FM.Soc, MAP = FM.MAP;
  if (!Sim || !Soc || !MAP) return;
  const P = 'P';
  const CAP = 5, BEST = 85, BAD = -20;   // 절친 85 이상 · 껄끄러운 사이(-20 이하)부터 같이 못 삶
  const S = () => Sim.get();
  const byId = id => S().villagers.find(v => v.id === id);
  const fp = (a, b) => (Soc.rel(a, b).friendship_point || 0);
  const parentsOf = v => ((v && (v.child || v.grownUp)) || {}).parents || [];

  function couple(a, b) { const r = Soc.rel(a, b); return ['DATING', 'ENGAGED', 'MARRIED'].includes(r.status); }
  function family(a, b) {
    if (Soc.family && Soc.family(a, b)) return true;
    const A = byId(a), B = byId(b);
    if (A && B) { const sa = A.siblings || [], sb = B.siblings || []; if (sa.includes(B.castId) || sb.includes(A.castId) || sa.includes(b) || sb.includes(a)) return true; }   // 남매 (castId 로 저장됨)
    const pa = parentsOf(A), pb = parentsOf(B);
    return pa.includes(b) || pb.includes(a) || (pa.length > 0 && pa.some(x => pb.includes(x)));
  }
  // 두 사람이 한집에 살 수 있는 사이인가
  function canLiveWith(a, b) {
    if (a === b) return true;
    if (Soc.rel(a, b).status === 'MARRIED') return true;
    const f = fp(a, b);
    if (f < BAD) return false;                     // 사이가 나쁨 (껄끄러운 사이 · 앙숙)
    return couple(a, b) || family(a, b) || f >= BEST;
  }
  const occupants = iid => S().villagers.filter(o => o.home === iid);
  // v 가 iid 에 들어가 살 수 있나 (정원 5명 · 어른 모두와 같이 살 수 있는 사이)
  function canJoin(v, iid) {
    if (!FM.INTERIORS[iid]) return false;
    const occ = occupants(iid).filter(o => o !== v);
    if (occ.length >= CAP) return false;
    return occ.every(o => o.child ? parentsOf(o).some(pid => pid === v.id || pid === P || canLiveWith(v.id, pid)) : canLiveWith(v.id, o.id));
  }
  // 같이 살 수 있는 사람 중 가장 가까운 사람의 친밀도 (집 고를 때 순서)
  const closeness = (v, iid) => Math.max(-1, ...occupants(iid).filter(o => o !== v && !o.child).map(o => couple(v.id, o.id) ? 200 : family(v.id, o.id) ? 150 : fp(v.id, o.id)));

  const granted = () => (S().plots && S().plots.granted) || {};
  const allHomes = ug => [...FM.APT_ROOMS, ...MAP.PLOTS.map(p => p.id + '_in'), ...(ug && FM.Ug && FM.Ug.isOpen() ? FM.UG_ROOMS : [])].filter(id => FM.INTERIORS[id]);
  const kindOf = id => id.startsWith('apt') ? 'apt' : id.startsWith('ug-') ? 'ug' : (MAP.PLOTS.find(p => p.id + '_in' === id) || {}).size === 'large' ? 'villaL' : 'villa';
  const reserved = id => { const pl = id.replace(/_in$/, ''); return !!granted()[pl] && !occupants(id).length; };   // 하사했지만 아직 아무도 안 들어간 부지

  // 빈 집: 아파트 → 빌라 (prefer 'villa' 면 빌라 먼저). v 를 주면 같이 살 수 있는 사람이 있는 집도 찾음
  Sim.freeHome = function (prefer, v) {
    const empty = allHomes().filter(id => !occupants(id).length && !reserved(id));
    const apt = empty.find(id => id.startsWith('apt')), villa = empty.find(id => id.startsWith('villa') && kindOf(id) === 'villa') || empty.find(id => id.startsWith('villa'));
    const e = prefer === 'villa' ? villa || apt : apt || villa;
    if (e) return e;
    if (v && typeof v === 'object') {
      const share = allHomes(true).filter(id => occupants(id).length && canJoin(v, id)).sort((x, y) => closeness(v, y) - closeness(v, x));
      if (share.length) return share[0];
    }
    return null;
  };
  // 이사 보낼 수 있는 집 (프로필 → 이사): 빈 집 + v 가 같이 살 수 있는 사람이 사는 집
  Sim.homeOptions = function (v) {
    const out = [];
    const firstApt = allHomes().find(id => id.startsWith('apt') && !occupants(id).length);
    if (firstApt) out.push({ id: firstApt, kind: 'apt', cap: CAP, used: 0 });
    for (const id of allHomes(true)) {
      if (v && id === v.home) continue;
      if (id.startsWith('ug-') && !occupants(id).filter(o => o !== v).length) continue;   // 빈 지하 방은 지하 아파트 쪽에서 하나 넣어 줌
      const used = occupants(id).filter(o => o !== v).length;
      if (id.startsWith('apt') && !used) continue;   // 빈 아파트는 하나만 보여 줌
      if (!used && reserved(id)) continue;
      if (used && (!v || !canJoin(v, id))) continue;
      out.push({ id, kind: kindOf(id), cap: CAP, used });
    }
    return out;
  };

  const H = (FM.Housing = { CAP, BEST, canLiveWith, canJoin, occupants, kindOf });

  // 신혼집: 둘 중 한 집으로 합침 (큰 집 필요 없음)
  H.homeFor = function (a, b) {
    if (a === P || b === P) return 'home_p_in';
    const A = byId(a), B = byId(b);
    const opts = [];
    if (A && A.home && FM.INTERIORS[A.home] && B && canJoin(B, A.home)) opts.push(A.home);
    if (B && B.home && FM.INTERIORS[B.home] && A && canJoin(A, B.home)) opts.push(B.home);
    if (opts.length) { const sz = id => { const s = Sim.interiorSize(id); return s.w * s.d - occupants(id).length * 4; }; return opts.sort((x, y) => sz(y) - sz(x))[0]; }
    const e = Sim.freeHome('villa');
    return e || (A && A.home) || null;
  };

  // 매일 아침: 같이 살던 사이가 틀어지면(헤어짐 · 싸움) 한 명이 빈 집으로 나감
  FM.bus.on('hour', h => {
    if (h !== 7) return;
    const st = S(); if (!st || !st.villagers) return;
    const seen = new Set();
    for (const v of st.villagers) {
      if (v.child || !v.home || seen.has(v.home) || v.home === 'home_p_in') continue;
      seen.add(v.home);
      const adults = occupants(v.home).filter(o => !o.child);
      if (adults.length < 2) continue;
      // 가장 나중에 들어온(목록 뒤쪽) 사람부터, 같이 못 사는 사람이 있으면 나감
      for (let i = adults.length - 1; i >= 1; i--) {
        const o = adults[i];
        if (adults.slice(0, i).every(x => canLiveWith(o.id, x.id))) continue;
        const to = Sim.freeHome(null, Object.assign(Object.create(o), { home: null }));
        if (!to || to === o.home) continue;
        const from = FM.INTERIORS[o.home] ? FM.INTERIORS[o.home].name : '';
        Soc.moveHome(o, to);
        Sim.log && Sim.log('home', `📦 ${o.name}이(가) 사이가 틀어져서 ${from}에서 나왔어요.`, [o.id], 1);
        break;
      }
    }
  });

  // 부지 하사: 여러 명이면 서로 같이 살 수 있는 사이여야 함
  if (Soc.grantPlot) {
    const oG = Soc.grantPlot;
    Soc.grantPlot = function (plotId, ids) {
      const list = (ids || []).filter(id => id !== P);
      if (list.length > CAP) { FM.bus.emit('toast', `한 집에는 ${CAP}명까지 살 수 있어요`); return false; }
      for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
        if (!canLiveWith(list[i], list[j])) { const x = byId(list[i]), y = byId(list[j]); FM.bus.emit('toast', `${x ? x.name : ''} · ${y ? y.name : ''}은(는) 아직 같이 살 만큼 친하지 않아요`); return false; }
      }
      return oG.apply(this, arguments);
    };
  }
})();
