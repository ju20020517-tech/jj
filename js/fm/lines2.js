// =========================================================
// 주민 대사 2차 (스토리 바이블 「주민 행동·대사·직업」 — 대사 구조)
//   1차(jobdata): 말버릇 · 인사 · 근무 중
//   2차(여기 · lines2d1~4.js): 쉬는 시간 · 날씨 · 계절 · 다른 주민 이야기 · 기분 · 비밀 연쇄 전후
//                              · 연애 · 결혼 · 플레이어 아이에게 · 플레이어 취향 질문
//   주민 데이터: FM.L2DATA[castId] = {
//     off:[퇴근 후·쉬는 시간], wx:[비, 안개, 바람, 봄, 여름, 가을, 겨울],
//     ab:[[다른 주민 castId, 대사]], md:[신남, 짜증, 우울 중간, 우울 맥스 직전],
//     ch:[연쇄 풀리기 전, 후], lv:[썸, 연애, 신혼, 권태, 이별 후], kid:[플레이어 아이에게],
//     ask:[[질문, [답, 반응], [답, 반응]]] }
//   · 다른 주민 이름이 나오면 관계도에 「대화 중 언급」 선
// =========================================================
(function () {
  'use strict';
  const FM = window.FM, Sim = FM.Sim, Soc = FM.Soc;
  const P = 'P';
  const S = () => Sim.get();
  const pl = () => S().player;
  const day = () => Sim.time.day(), hour = () => Sim.time.hour();
  const pick = a => a[(Math.random() * a.length) | 0];
  const chance = p => Math.random() < p;
  const key = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
  const fp = v => ((S().rel[key(v.id, P)] || {}).friendship_point) || 0;
  const J = t => (FM.josa ? FM.josa(t) : t);
  const DATA = () => FM.L2DATA || {};
  const F = (t, cast) => (FM.Daily2 && FM.Daily2.fill ? FM.Daily2.fill(t, cast || {}) : String(t));
  const byCast = c => S().villagers.find(v => v.castId === c && !v.gGone && !v.child);
  const L2 = (FM.Lines2 = {});
  const st = () => { const s = S(); return s.l2 || (s.l2 = { ans: {}, askDay: {} }); };
  const working = v => !!(FM.CastJobs && FM.CastJobs.working ? FM.CastJobs.working(v) : false);
  const asleep = v => v.act && v.act.id === 'sleep';

  // ---------------------------------------------------------
  // 상황 판단
  // ---------------------------------------------------------
  function loveState(v) {
    const p = Soc.partnerOf && Soc.partnerOf(v.id);
    if (p) {
      const r = S().rel[key(v.id, p)] || {};
      if (r.status === 'MARRIED') {
        const m = (S().marriages || []).find(m => m.spouse_a_id === v.id || m.spouse_b_id === v.id);
        if (m && (m.marital_satisfaction || 60) < 40) return 3;
        if (m && day() - (m.married_day || 0) <= 14) return 2;
        return 2;
      }
      return 1;
    }
    if (v.crush && v.crush.target) return 0;
    const rel = S().rel;
    for (const k of Object.keys(rel)) if (rel[k].status === 'EX' && k.split('|').includes(v.id)) return 4;
    return -1;
  }
  const WX = { rain: 0, fog: 1, windy: 2 };
  const season = () => (FM.Island2 ? FM.Island2.season() : Math.floor(day() / 7) % 4);
  const kidOfPlayer = () => S().villagers.find(k => k.child && !k.gGone && k.child.stage !== 'BABY' && (k.child.parents || []).includes(P));

  // ---------------------------------------------------------
  // 대사 3차 (lines3d*.js): 목표 분량까지 — 텍스트 묶음을 읽어 1·2차 데이터에 합침
  //   g0 g2 g4: 친밀도 1·3·5단계 둘째 인사 [아침|낮|밤]   g1 g3: 2·4단계 [아침|아침|낮|낮|밤|밤]
  //   w 근무 중 · off 쉬는 시간 · wx [태풍|눈|축제] · ab castId 대사 · md0~3 기분 · ch0/ch1 연쇄 전/후
  //   lv0~4 썸/연애/신혼/권태/이별 후 · kid 아이에게
  // ---------------------------------------------------------
  let merged = false;
  function merge() {
    if (merged) return; merged = true;
    const TXT = FM.L3TXT || []; const JD = FM.JOBDATA || {};
    for (const blob of TXT) {
      let c = null, X = null;
      for (const raw of String(blob).split('\n')) {
        const ln = raw.trim(); if (!ln) continue;
        if (ln[0] === '@') { c = ln.slice(1).trim(); X = (FM.L2DATA[c] = FM.L2DATA[c] || {}); continue; }
        if (!X) continue;
        const sp = ln.indexOf(' '); const k = ln.slice(0, sp), t = ln.slice(sp + 1).trim();
        const arr = (o, kk) => { if (!Array.isArray(o[kk])) o[kk] = o[kk] === undefined ? [] : [o[kk]]; return o[kk]; };
        if (/^g[0-4]$/.test(k)) { (X.g3 = X.g3 || {})[k] = t.split('|').map(x => x.trim()); }
        else if (k === 'w') { if (JD[c]) JD[c].w.push(t); else arr(X, 'w').push(t); }
        else if (k === 'off' || k === 'kid') arr(X, k).push(t);
        else if (k === 'wx') { X.wx = X.wx || []; const p3 = t.split('|').map(x => x.trim()); X.wx[7] = p3[0]; X.wx[8] = p3[1]; X.wx[9] = p3[2]; }
        else if (k === 'ab') { const s2 = t.indexOf(' '); arr(X, 'ab').push([t.slice(0, s2), t.slice(s2 + 1).trim()]); }
        else if (/^md[0-3]$/.test(k)) { X.md = X.md || []; const i = +k[2]; if (!Array.isArray(X.md[i])) X.md[i] = X.md[i] === undefined ? [] : [X.md[i]]; X.md[i].push(t); }
        else if (/^ch[01]$/.test(k)) { X.ch = X.ch || []; const i = +k[2]; if (!Array.isArray(X.ch[i])) X.ch[i] = X.ch[i] === undefined ? [] : [X.ch[i]]; X.ch[i].push(t); }
        else if (/^lv[0-4]$/.test(k)) { X.lv = X.lv || []; const i = +k[2]; if (!Array.isArray(X.lv[i])) X.lv[i] = X.lv[i] === undefined ? [] : [X.lv[i]]; X.lv[i].push(t); }
      }
    }
  }
  L2.merge = merge;
  // 같은 말 반복 금지: 주민마다 최근 10마디는 다시 안 고름
  const one = (v, x) => {
    if (!Array.isArray(x)) return x;
    const rec = v.l2Rec || (v.l2Rec = []);
    const fresh = x.filter(t => !rec.includes(t));
    const t = pick(fresh.length ? fresh : x);
    rec.push(t); if (rec.length > 10) rec.shift();
    return t;
  };
  L2.one = one;
  // 인사: 친밀도 5단계 × 아침 · 낮 · 밤 × 2
  const tier5 = v => { const f = fp(v); return f < 15 ? 0 : f < 35 ? 1 : f < 55 ? 2 : f < 75 ? 3 : 4; };
  const slot = () => { const h = hour(); return h >= 5 && h < 11 ? 0 : h >= 11 && h < 18 ? 1 : 2; };
  L2.greetPool = (v, t, s) => {
    merge();
    const d = FM.JOBDATA && FM.JOBDATA[v.castId], X = DATA()[v.castId] || {}, G = X.g3 || {};
    const out = [];
    if (t % 2 === 0) { if (d && d.g[t / 2]) out.push(d.g[t / 2][s]); if (G['g' + t]) out.push(G['g' + t][s]); }
    else if (G['g' + t]) out.push(G['g' + t][s * 2], G['g' + t][s * 2 + 1]);
    else if (d) out.push(d.g[t === 1 ? 0 : 1][s], d.g[t === 1 ? 1 : 2][s]);
    return out.filter(Boolean);
  };
  L2.greet = v => { const pool = L2.greetPool(v, tier5(v), slot()); return pool.length ? F(one(v, pool)) : null; };
  L2.workLine = v => { merge(); const d = FM.JOBDATA && FM.JOBDATA[v.castId]; return d ? F(one(v, d.w)) : null; };
  L2.tier5 = tier5;

  // 섬의 오늘: 태풍 · 눈 · 축제
  const special = () => {
    const s = S(), is2 = s.is2 || {}, wt = s.weather && s.weather.type, sn = season();
    if (is2.lastId === 'typhoon' && day() - (is2.last || -9) <= 1) return 7;
    if (wt === 'windy' && chance(0.3)) return 7;
    if (sn === 3 && (wt === 'cloudy' || wt === 'fog')) return 8;
    if ((Sim.time.weekend && Sim.time.weekend() && hour() >= 17) || is2.rule === 'festa') return 9;
    return -1;
  };

  // 지금 이 주민이 할 법한 한 마디
  function lineFor(v) {
    merge();
    const D = DATA()[v.castId]; if (!D) return null;
    const ph = FM.Gloom && FM.Gloom.phase ? FM.Gloom.phase(v) : 0;
    if (ph >= 2 && D.md) return one(v, D.md[3]);
    if (ph === 1 && D.md && chance(0.7)) return one(v, D.md[2]);
    const pool = [];
    const ls = loveState(v);
    if (ls >= 0 && D.lv && D.lv[ls]) pool.push([2.5, () => one(v, D.lv[ls])]);
    const w = S().weather && WX[S().weather.type];
    const fresh1 = t => t && !(v.l2Rec || []).includes(t);
    if (w !== undefined && D.wx && fresh1(D.wx[w])) pool.push([3, () => one(v, [D.wx[w]])]);
    if (day() % 7 <= 1 && D.wx && fresh1(D.wx[3 + season()])) pool.push([2, () => one(v, [D.wx[3 + season()]])]);
    const sp = special(); if (sp >= 0 && D.wx && fresh1(D.wx[sp])) pool.push([2.5, () => one(v, [D.wx[sp]])]);
    if (D.ab) {
      const ab = D.ab.filter(a => byCast(a[0]) && !(v.l2Rec || []).includes(a[1]));
      if (ab.length) pool.push([3, () => { const a = pick(ab); const o = byCast(a[0]); try { FM.RelMap && FM.RelMap.confirm && FM.RelMap.confirm(v.id, o.id, 'talk', false); } catch (e) { /* */ } (v.l2Rec = v.l2Rec || []).push(a[1]); if (v.l2Rec.length > 10) v.l2Rec.shift(); return a[1]; }]);
    }
    const k = kidOfPlayer();
    if (k && D.kid) pool.push([1.5, () => F(one(v, D.kid), { K: k })]);
    if (D.ch) pool.push([1, () => one(v, D.ch[FM.Note && FM.Note.slots && FM.Note.slots(v) >= 4 ? 1 : 0])]);
    if (D.md) { if (fp(v) >= 65) pool.push([1, () => one(v, D.md[0])]); if (fp(v) < 0 || (v.needs && v.needs.energy < 25)) pool.push([1.5, () => one(v, D.md[1])]); }
    if (D.off && !working(v)) pool.push([4, () => one(v, D.off)]);
    if (!pool.length) return null;
    let t = pool.reduce((s, p) => s + p[0], 0) * Math.random();
    for (const [wt, f] of pool) { t -= wt; if (t <= 0) return f(); }
    return pool[pool.length - 1][1]();
  }
  L2.lineFor = lineFor;
  L2.loveState = loveState;

  // 대화 한 마디 (예전 화제 · 말투 조합 대신 쓰는 유일한 입구)
  const tic = v => { const d = FM.JOBDATA && FM.JOBDATA[v.castId]; v.tic = (v.tic || 0) + 1; return d && d.tic && v.tic % 3 === 0 ? ` …${d.tic}` : ''; };
  FM.NewLine = function (v, first) {
    try {
      if (!v || !v.castId) return '…';
      if (first) { const g = L2.greet(v); if (g) return g; }
      if (working(v) && chance(0.5)) { const w = L2.workLine(v); if (w) return w + tic(v); }
      const t = lineFor(v); if (t) return F(t) + tic(v);
      const w = L2.workLine(v); if (w) return w;
    } catch (e) { console.error('newline', e); }
    return '…';
  };

  // ---------------------------------------------------------
  // 대화: 인사 · 근무 중이 아닐 때 상황 대사
  // ---------------------------------------------------------
  const DROP = new Set(['babyAsk', 'storyGo', 'cmdList', 'wMore']);
  const oTalk = Soc.playerTalk;
  Soc.playerTalk = function (v) {
    const r = oTalk.apply(this, arguments);
    try {
      if (r && r.options) r.options = r.options.filter(o => !DROP.has(o.id));
      if (!r || !r.options || !v || v.child || v.balloon || !DATA()[v.castId]) return r;
      const ids = r.options.map(o => o.id);
      if (ids.includes('wake') || !(r.norm || ids.includes('menu'))) return r;
      if (v.greetDay !== day()) return r;                     // 그날 첫 인사는 jobint
      if (working(v) && chance(0.5)) return r;                 // 근무 중 대사 자리
      const t = lineFor(v); if (!t) return r;
      return { text: F(t) + tic(v), options: r.options, norm: true };
    } catch (e) { console.error('lines2', e); }
    return r;
  };

  // ---------------------------------------------------------
  // 플레이어 취향 질문 (주민이 묻는다 · 하루 한 번)
  // ---------------------------------------------------------
  const nextAsk = v => { const D = DATA()[v.castId]; if (!D || !D.ask) return -1; const a = st().ans[v.castId] || {}; return D.ask.findIndex((q, i) => a[i] === undefined); };
  const oOpts = Soc.talkOptions;
  Soc.talkOptions = function (v) {
    let o = oOpts.apply(this, arguments);
    if (Array.isArray(o)) o = o.filter(x => !DROP.has(x.id));
    try {
      if (v && !v.child && DATA()[v.castId] && fp(v) >= 15 && st().askDay[v.id] !== day() && nextAsk(v) >= 0 && Array.isArray(o) && !o.some(x => x.id === 'l2:ask'))
        o.splice(Math.min(2, o.length), 0, { id: 'l2:ask', label: `💭 ${v.name}의 질문` });
    } catch (e) { /* */ }
    return o;
  };
  const oChoose = Soc.playerChoose;
  Soc.playerChoose = function (v, id, arg) {
    try {
      if (id === 'l2:ask') {
        const i = nextAsk(v), q = DATA()[v.castId].ask[i];
        st().askDay[v.id] = day();
        return { text: F(q[0]), options: [{ id: 'l2:a:' + i + ':1', label: q[1][0] }, { id: 'l2:a:' + i + ':2', label: q[2][0] }] };
      }
      if (/^l2:a:/.test(id)) {
        const [, , i, c] = id.split(':'); const q = DATA()[v.castId].ask[+i];
        (st().ans[v.castId] = st().ans[v.castId] || {})[i] = +c;
        Soc.addFriend(v.id, P, 2, 1, '취향 이야기');
        try { FM.Will && FM.Will.remember && FM.Will.remember(v, 'talk', `${q[0]} → ${q[+c][0]}`); } catch (e) { /* */ }
        return { text: F(q[+c][1]), options: Soc.talkOptions(v) };
      }
    } catch (e) { console.error('lines2 ask', e); }
    return oChoose.apply(this, arguments);
  };
  L2.answers = c => (st().ans[c] || {});

  // ---------------------------------------------------------
  // 퇴근 후 · 쉬는 시간 혼잣말 (근처면 말풍선)
  // ---------------------------------------------------------
  FM.bus.on('hour', h => {
    try {
      const p = pl(); if (!p || h < 7 || h > 23) return;
      const near = S().villagers.filter(v => DATA()[v.castId] && !v.child && !v.gGone && !working(v) && !asleep(v) && !v.sceneId && v.loc === p.loc && Math.hypot(v.x - p.x, v.z - p.z) < 22);
      for (const v of near.slice(0, 2)) if (chance(0.35)) { const t = lineFor(v); if (t && Sim.say) Sim.say(v, F(t), 4); }
    } catch (e) { /* */ }
  });
})();
