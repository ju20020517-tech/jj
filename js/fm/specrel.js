/* =========================================================
 *  특수 관계 — 라이벌 · 사제 · 보호자 (수치와 따로 붙고, 한 쌍에 하나만)
 *   라이벌: 같은 분야에서 비교당한 일이 세 번 → 「다음엔 안 져」
 *           수치가 높으면 좋은 라이벌, 낮으면 원수 같은 라이벌
 *   사제:   한쪽이 다른 쪽에게 기술을 다섯 번 배우면 → 「첫 수업」
 *   보호자: 나이 차가 큰 주민이 어린 주민을 계속 챙기면(다섯 번) → 「우산 하나」
 *  조건이 사라지면(사이가 크게 틀어지면) 떨어져요.
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM, Sim = FM.Sim, Soc = FM.Soc;
  if (!Sim || !Soc || !FM.Cut) return;
  const S = () => Sim.get();
  const day = () => Sim.time.day(), hour = () => Sim.time.hour();
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const nm = v => v.name;

  // 분야 (주민 → 분야). 사제는 같은 분야 안에서 나이·경력 차가 날 때, 라이벌은 비슷할 때.
  const FIELD = {
    flower: { n: '꽃과 정원', ids: ['c01', 'c06', 'c22', 'c29'], cmp: '누구 화단이 더 예쁜지', skill: '가지치기' },
    music: { n: '음악', ids: ['c02', 'c12', 'c21', 'c32', 'c34'], cmp: '누구 노래가 더 오래 남는지', skill: '화음 넣기' },
    write: { n: '글', ids: ['c08', 'c15', 'c20'], cmp: '누구 문장이 더 좋은지', skill: '첫 문장 쓰기' },
    art: { n: '그림과 사진', ids: ['c10', 'c24', 'c27', 'c40'], cmp: '누구 그림이 더 눈에 띄는지', skill: '빛 읽기' },
    shop: { n: '가게', ids: ['c04', 'c11', 'c30', 'c31', 'c35', 'c36', 'c19'], cmp: '어느 가게에 손님이 더 많은지', skill: '손님 맞기' },
    sport: { n: '운동', ids: ['c05', 'c13', 'c16', 'c25'], cmp: '누가 더 빠른지', skill: '달리기 자세' },
    craft: { n: '손재주', ids: ['c14', 'c17', 'c38', 'c33'], cmp: '누구 손이 더 꼼꼼한지', skill: '매듭 짓기' },
  };
  const fieldOf = cid => Object.keys(FIELD).filter(f => FIELD[f].ids.includes(cid));
  const shared = (a, b) => fieldOf(a.castId).find(f => FIELD[f].ids.includes(b.castId));
  const ageOf = v => (v.isKid || v.kid ? 8 : v.age || 22);

  const st = () => { const s = S(); return s.spec || (s.spec = { p: {}, met: {} }); };
  const key = (a, b) => (a.id < b.id ? a.id + '|' + b.id : b.id + '|' + a.id);
  const rec = (a, b) => { const g = st().p, k = key(a, b); return g[k] || (g[k] = { cmp: 0, learn: 0, care: 0, type: null }); };

  const free = v => v && !v.sceneId && !(v.act && v.act.id === 'sleep') && !(v.status && v.status.hospital);
  const near = (a, b) => a.loc === b.loc && Math.hypot((a.x || 0) - (b.x || 0), (a.z || 0) - (b.z || 0)) < 9;

  // 한 사람이 가질 수 있는 수: 라이벌 2 · 제자 2(스승 1) · 돌보는 사람 2(보호자 1)
  const count = (v, type, role) => Object.entries(st().p).filter(([k, R]) => R.type === type && k.split('|').includes(v.id) && (!role || R[role] === v.id)).length;
  function roomFor(a, b, type) {
    if (type === 'RIVAL') return count(a, 'RIVAL') < 2 && count(b, 'RIVAL') < 2;
    if (type === 'MENTOR') return count(a, 'MENTOR', 'by') < 2 && count(b, 'MENTOR') - count(b, 'MENTOR', 'by') < 1;
    return count(a, 'GUARD', 'by') < 2 && count(b, 'GUARD') - count(b, 'GUARD', 'by') < 1;
  }
  function setBond(a, b, type, extra) {
    if (!roomFor(a, b, type)) return false;
    const r = Soc.rel(a.id, b.id);
    if (r.status === 'DATING' || r.status === 'MARRIED') return false;
    if (r.bond && !['RIVAL', 'MENTOR', 'GUARD'].includes(r.bond)) return false;   // 이미 다른 특수 관계(앙숙·연적 등)
    r.bond = type; r.bondDay = day(); Object.assign(r, extra || {});
    rec(a, b).type = type; rec(a, b).by = a.id;
    return true;
  }
  const SPEC = (FM.Spec = {
    of: (a, b) => { const r = Soc.rel(a.id || a, b.id || b); return ['RIVAL', 'MENTOR', 'GUARD'].includes(r.bond) ? r.bond : null; },
    NAME: { RIVAL: '라이벌', MENTOR: '사제', GUARD: '보호자' },
  });

  // ---------------------------------------------------------
  // 드라마 (짧고 조용하게)
  // ---------------------------------------------------------
  function rivalDrama(a, b, f) {
    const good = (Soc.rel(a.id, b.id).friendship_point || 0) >= 30;
    const F = FIELD[f];
    return {
      theme: 'chain', dkind: 'story', key: 'spec|R|' + key(a, b), sub: good ? '좋은 라이벌' : '원수 같은 라이벌', epLabel: '라이벌 · 다음엔 안 져',
      cast: { A: a, B: b, P: S().player }, place: f === 'music' ? 'busk' : f === 'sport' ? 'playground' : f === 'shop' ? 'plaza' : 'park', bgm: 'calm',
      beats: [
        { narr: `세 번째였다. ${F.cmp}, 섬 사람들이 또 둘을 나란히 세웠다.`, who: F.n, shot: ['wide'] },
        { say: 'A', text: good ? '또 비교당했네. 이번엔 네가 이겼어.' : '또 너야. 지겹다.', shot: 'close' },
        { say: 'B', text: good ? '이번엔. 다음은 모르지.' : '나도 지겨워. 근데 지기는 더 싫어.' },
        { silence: 1800 },
        { say: 'A', text: '다음엔 안 져.', bubble: 'small', shot: 'close' },
        { say: 'B', text: good ? '…그 말, 기다렸어.' : '해 봐.', bubble: 'small' },
        { zoomOut: 'A', t: 2600 },
        { outcome: 'next', endText: ['다음엔 안 져', good ? '둘은 서로의 가장 좋은 적이 되었다.' : '둘 사이에 선이 하나 그어졌다. 넘지도, 지우지도 않는 선.'] },
      ],
      resolve: () => { Soc.addFriend(a.id, b.id, good ? 6 : -2, 6, '라이벌'); },
    };
  }
  function mentorDrama(t, s, f) {
    const F = FIELD[f];
    return {
      theme: 'chain', dkind: 'story', key: 'spec|M|' + key(t, s), sub: '첫 수업', epLabel: '사제 · 첫 수업',
      cast: { A: t, B: s, P: S().player }, place: f === 'music' ? 'busk' : f === 'write' ? 'library' : f === 'flower' ? 'park' : f === 'craft' ? 'workshop' : 'plaza', bgm: 'calm',
      beats: [
        { narr: `다섯 번째 ${F.skill}. 이번엔 ${nm(s)}이(가) 먼저 찾아왔다.`, who: F.n, shot: ['wide'] },
        { say: 'B', text: '오늘도 알려 주세요. 아니… 앞으로도요.', shot: 'close' },
        { say: 'A', text: '나도 누구한테 이렇게 배웠어. 끝까지 배우는 사람은 드물더라.' },
        { silence: 1600 },
        { say: 'A', text: '손 이리 줘 봐. 여기서 힘 빼고. 그래, 그거야.', bubble: 'small' },
        { say: 'B', text: '…됐다.', bubble: 'small', shot: 'close' },
        { zoomOut: 'A', t: 2600 },
        { outcome: 'next', endText: ['첫 수업', `${nm(t)}은(는) 처음으로 제자가 생겼다.`] },
      ],
      resolve: () => { Soc.addFriend(t.id, s.id, 10, 12, '사제'); },
    };
  }
  function guardDrama(g, y) {
    return {
      theme: 'chain', dkind: 'story', key: 'spec|G|' + key(g, y), sub: '우산 하나', epLabel: '보호자 · 우산 하나',
      cast: { A: g, B: y, P: S().player }, place: 'plaza', bgm: 'rain',
      beats: [
        { weather: 'rain' },
        { narr: '갑자기 비가 왔다. 처마 밑에 선 두 사람.', who: '광장', shot: ['wide'] },
        { say: 'A', text: '또 우산 없이 나왔구먼. 이거 써.', shot: 'close' },
        { say: 'B', text: '그럼 어떡해요, 젖잖아요.' },
        { say: 'A', text: '나는 젖어도 금방 말러. 오래 살면 그렇게 돼.', bubble: 'small' },
        { silence: 2000 },
        { say: 'B', text: '…매번 이렇게 챙겨 주시는 거, 알고 있어요.', bubble: 'small', shot: 'close' },
        { say: 'A', text: '알면 됐어. 밥은 먹고 다니고.' },
        { zoomOut: 'A', t: 2600 },
        { outcome: 'next', endText: ['우산 하나', `${nm(g)}은(는) 오늘도 젖은 어깨로 집에 갔다.`] },
      ],
      resolve: () => { Soc.addFriend(g.id, y.id, 8, 12, '보호자'); },
    };
  }

  // ---------------------------------------------------------
  // 매시간: 가까이 있는 두 사람 사이에 비교 · 배움 · 챙김이 쌓임
  // ---------------------------------------------------------
  FM.bus.on('hour', () => {
    try {
      const h = hour(); if (h < 8 || h > 21) return;
      const s = S(), g = st();
      const vs = s.villagers.filter(v => free(v) && v.castId);
      for (let i = 0; i < vs.length; i++) for (let j = i + 1; j < vs.length; j++) {
        const a = vs[i], b = vs[j]; if (!near(a, b)) continue;
        const k = key(a, b); if (g.met[k] === day()) continue;
        if (Math.random() > 0.35) continue;
        g.met[k] = day();
        const R = rec(a, b), r = Soc.rel(a.id, b.id);
        if (R.type || g.last === day()) continue;
        const f = shared(a, b), gap = Math.abs(ageOf(a) - ageOf(b));
        const older = ageOf(a) >= ageOf(b) ? a : b, younger = older === a ? b : a;
        if (gap >= 20) {
          R.care++;
          if (R.care >= 5 && (r.friendship_point || 0) >= 15 && setBond(older, younger, 'GUARD', { guard: older.id })) { FM.Cut.enqueue(guardDrama(older, younger)); g.last = day(); return; }
        } else if (f && gap >= 4) {
          R.learn++;
          if (R.learn >= 5 && (r.friendship_point || 0) >= 10 && setBond(older, younger, 'MENTOR', { mentor: older.id })) { FM.Cut.enqueue(mentorDrama(older, younger, f)); g.last = day(); return; }
        } else if (f) {
          R.cmp++;
          if (R.cmp >= 3 && setBond(a, b, 'RIVAL', { rivalField: f })) { FM.Cut.enqueue(rivalDrama(a, b, f)); g.last = day(); return; }
        }
      }
    } catch (e) { console.error('specrel', e); }
  });

  // 조건이 사라지면 떨어짐: 사제·보호자는 사이가 앙숙이 되면, 라이벌은 연애를 시작하면
  FM.bus.on('day', () => {
    try {
      const s = S();
      for (const k of Object.keys(st().p)) {
        const R = st().p[k]; if (!R.type) continue;
        const [x, y] = k.split('|'); const r = s.rel[x < y ? x + '|' + y : y + '|' + x] || Soc.rel(x, y);
        const gone = (R.type !== 'RIVAL' && (r.friendship_point || 0) < -10) || r.status === 'DATING' || r.status === 'MARRIED';
        if (gone) { if (r.bond === R.type) r.bond = null; R.type = null; R.cmp = R.learn = R.care = 0; }
      }
    } catch (e) { console.error('specrel day', e); }
  });

  // 신의 툴: 가까운 아무 쌍에 바로 붙이기
  if (FM.Vig && FM.Vig.KINDS) {
    FM.Vig.KINDS.spec = '⚡ 특수 관계 하나 맺기 (라이벌 · 사제 · 보호자)';
    const orig = FM.Vig.run;
    FM.Vig.run = function (kind) {
      if (kind === 'spec') {
        const vs = S().villagers.filter(v => free(v) && v.castId);
        const opts = [];
        for (const a of vs) for (const b of vs) if (a.id < b.id && !rec(a, b).type) {
          const f = shared(a, b), gap = Math.abs(ageOf(a) - ageOf(b));
          if (gap >= 20) opts.push(['G', a, b]); else if (f && gap >= 4) opts.push(['M', a, b, f]); else if (f) opts.push(['R', a, b, f]);
        }
        const o = pick(opts); if (!o) return FM.bus.emit('toast', '맺을 수 있는 쌍이 없어요');
        const [t, a, b, f] = o, older = ageOf(a) >= ageOf(b) ? a : b, younger = older === a ? b : a;
        if (t === 'G' && setBond(older, younger, 'GUARD', { guard: older.id })) return FM.Cut.enqueue(guardDrama(older, younger), true);
        if (t === 'M' && setBond(older, younger, 'MENTOR', { mentor: older.id })) return FM.Cut.enqueue(mentorDrama(older, younger, f), true);
        if (t === 'R' && setBond(a, b, 'RIVAL', { rivalField: f })) return FM.Cut.enqueue(rivalDrama(a, b, f), true);
        return FM.bus.emit('toast', '이미 다른 인연이 있어요');
      }
      return orig.apply(this, arguments);
    };
  }
})();
