/* =========================================================
 *  💘 짝사랑 · 🤫 바람 (스토리 바이블 「주민 관계」)
 *   짝사랑 — 한쪽만 좋아하는 상태
 *     · 생김: 관계 수치 40↑ + 궁합이 맞거나 「설렘 순간」(도와줌 · 비밀 이야기)
 *     · 마음 크기 0~100: 상대를 만날 때마다 커지고, 상대가 다른 사람과 웃으면 질투
 *     · 드라마: 눈이 가 → 몰래 둔 선물 → 너한테만 말하는 건데 → 누구야, 저 사람 → 할 말 있어
 *               (실패: 없던 일로 해 줘 · 포기: 접은 마음 · 들킴: 섬이 다 알아 · 삼각: 돌고 도는 화살표)
 *     · 고백이 성공하면 바로 연애로 (연애 줄기의 첫 데이트부터)
 *     · 연애 중에 생긴 짝사랑은 바람의 씨앗
 *     · 플레이어를 짝사랑: 익명 편지(말투로 누군지 추리) · 견제 · 고백에 네 가지 대답 · 희망 고문
 *   바람 — 연애 · 결혼 중인 사람이 다른 사람에게 마음이 감
 *     · 생김: 커플 만족도 낮음 + 다른 사람과 관계 수치 60↑ + 자주 마주침 · 도덕 성향이 크게 좌우
 *     · 흔들림(요즘 좀 이상해) → 밀회(밤에 몰래) → 들킴 → 결말 다섯 가지
 *     · 플레이어가 목격: 연인에게 말한다 / 모른 척 / 경고 / 유진에게 사진 / 봄이에게 흘린다
 *     · 플레이어의 바람: 연인이 있는데 다른 주민과 데이트 → 목격 → 추궁 → 들킴
 *   관계도: 짝사랑 · 바람 선은 숨겨져 있어요 (절친에게 듣기 · 선물 주인 맞히기 · 밀회 두 번 목격 · 증거 사진)
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM, Sim = FM.Sim, Soc = FM.Soc;
  if (!Sim || !Soc || !FM.ROMDATA) return;
  const RD = FM.ROMDATA;
  const P = 'P';
  const S = () => Sim.get();
  const day = () => Sim.time.day(), hour = () => Sim.time.hour();
  const pick = a => a[(Math.random() * a.length) | 0];
  const chance = p => Math.random() < p;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const key = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
  const byId = id => (id === P ? S().player : Sim.byId(id));
  const relRO = (a, b) => S().rel[key(a, b)] || null;
  const fpOf = (a, b) => (relRO(a, b) || {}).friendship_point || 0;
  const toast = t => FM.bus.emit('toast', t);
  const J = t => (FM.josa ? FM.josa(t) : t);
  const tagsOf = v => (FM.Rel ? FM.Rel.tagsOf(v) : []);
  const by = (v, m) => { for (const t of tagsOf(v)) if (m[t]) return m[t]; return m._; };
  const awake = v => v && !(v.act && v.act.id === 'sleep') && !(v.status && v.status.hospital) && !v.sceneId && !v.away;
  const adults = () => S().villagers.filter(v => !v.child && RD[v.castId]);
  const isV = id => id && id !== P && !!Sim.byId(id);
  const nm = id => (id === P ? '나' : (byId(id) || {}).name || '누군가');
  const dep = (v, n) => { if (v && v.id !== P) v.depression = clamp((v.depression || 0) + n, 0, 100); };
  const tempt = v => (FM.Moral && FM.Moral.temptMul ? FM.Moral.temptMul(v) : 1);   // 윤리관 × 연애 성향 × 가치관
  // 주민마다 연애 결 (romstyle.js) · 연애 성향 (castprofile.js)
  const RS = v => (v && FM.ROMSTYLE && FM.ROMSTYLE[v.castId]) || { fall: 1, grow: 1, bold: 75 };
  const LT = v => (v && v.loveStyle) || 'COOL';
  const FALL = { FAST: 1.8, PLAYBOY: 1.6, SPINELESS: 1.2, OBSESSIVE: 1.1, DEVOTED: 0.8, PUSHPULL: 0.8, COOL: 0.7, NOLOVE: 0.25 };
  const RDd = v => (v && RD[v.castId]) || {};
  const HR = (FM.Heart = {});
  HR.PER_DAY = 3;          // 하루 짝사랑 · 바람 드라마 수
  HR.CRUSH_MAX = 6;        // 동시에 있는 주민 짝사랑 수
  HR.AFFAIR_MAX = 2;       // 동시에 진행 중인 바람 수

  function st() {
    const s = S(); if (!s) return null;
    const x = s.heart || (s.heart = {});
    for (const [k, v] of [['cr', {}], ['af', []], ['rev', {}], ['fl', {}], ['co', {}], ['q', []], ['pend', []], ['gq', {}], ['told', {}], ['seen', {}], ['cool', {}], ['jq', {}], ['pl', {}], ['dd', {}], ['scar', {}]]) if (!x[k]) x[k] = v;
    return x;
  }
  HR.state = st;

  // ---------------------------------------------------------
  // 공통: 드라마 대기열 (저장 가능한 데이터만) · 선택 결과
  // ---------------------------------------------------------
  const end = (title, line) => ({ outcome: 'next', endText: [title, line] });
  function queue(ep, d, after = 0, front) {
    const x = st(); const it = { ep, d, at: day() + after, h: after ? 9 : 0 };
    if (front) x.q.unshift(it); else x.q.push(it);
  }
  HR.queue = queue;
  function play(c, kind, data, def) {
    if (!c || !FM.Cut) return false;
    c.dkind = c.dkind || 'romance'; c.theme = c.theme || 'chain';
    const x = st(); let id = null;
    if (kind) {
      id = Math.random().toString(36).slice(2);
      x.pend.push({ id, kind, data, def, at: day() });
      const o = c.resolve;
      c.resolve = res => { const i = x.pend.findIndex(p => p.id === id); if (i >= 0) { const p = x.pend.splice(i, 1)[0]; try { RES[p.kind](p.data, (res && res.c) || p.def); } catch (e) { console.error('heart res', e); } } if (o) o(res); };
    }
    const ok = FM.Cut.enqueue(c) !== false;
    if (!ok && id) { const i = x.pend.findIndex(p => p.id === id); if (i >= 0) x.pend.splice(i, 1); }
    return ok;
  }
  const RES = {};

  // ---------------------------------------------------------
  // 관계도: 숨은 선 (짝사랑 · 바람)
  // ---------------------------------------------------------
  function reveal(a, b, kind, quiet) {
    const x = st(); x.rev[key(a, b)] = kind;
    if (FM.RelMap && FM.RelMap.confirm) FM.RelMap.confirm(a, b, 'chain', quiet);
  }
  function unreveal(a, b) { const x = st(); delete x.rev[key(a, b)]; }
  HR.reveal = reveal;
  if (FM.RelMap) {
    const RM = FM.RelMap;
    if (RM.KIND) {
      RM.KIND.crush = { name: '짝사랑', c: '#ef6f9a', w: 2, dash: '7 4', mid: '💘' };
      RM.KIND.affair = { name: '바람', c: '#7b4ea8', w: 2.6, dash: '3 3', mid: '🤫' };
    }
    const oAct = RM.actual;
    RM.actual = function (a, b) {
      try { const x = st(), k = x && x.rev[key(a, b)]; if (k) return k; } catch (e) { /* */ }
      return oAct.apply(this, arguments);
    };
    RM.kindName = (a, b, kind) => {
      const x = st(); if (!x) return null;
      if (kind === 'crush') {
        const ca = x.cr[a] && x.cr[a].t === b, cb = x.cr[b] && x.cr[b].t === a;
        if (ca && cb) return '서로 몰래 좋아함';
        if (ca || cb) return J(`${nm(ca ? a : b)} → ${nm(ca ? b : a)} 짝사랑`);
        return '짝사랑 (지난 일일지도)';
      }
      if (kind === 'affair') { const f = x.af.find(q => key(q.a, q.b) === key(a, b)); return f ? J(`바람 · ${nm(f.pt)} 몰래`) : '바람 (지난 일)'; }
      return null;
    };
  }

  // ---------------------------------------------------------
  // 만남 기록: 설렘 순간 · 자주 마주침 · 마음 크기 · 질투
  // ---------------------------------------------------------
  FM.bus.on('rxMeet', e => {
    try {
      const x = st(); if (!x || !e) return;
      const k = key(e.a, e.b), d = day();
      if (['help', 'secret'].includes(e.kind) && fpOf(e.a, e.b) >= 30) x.fl[k] = d;
      const co = x.co[k] || (x.co[k] = []); if (co[co.length - 1] !== d) { co.push(d); while (co.length && co[0] < d - 7) co.shift(); }
      const warm = !['argue', 'avoid'].includes(e.kind) && !(e.kind === 'tease' && !e.good);
      for (const [a, b] of [[e.a, e.b], [e.b, e.a]]) {
        const c = x.cr[a];
        if (c && c.t === b) c.sz = clamp(c.sz + (warm ? (['chat', 'meal', 'secret'].includes(e.kind) ? 5 : 3) * RS(byId(a)).grow : -3), 0, 100);
      }
      // 짝사랑 상대가 다른 사람과 웃음 → 질투
      if (warm && ['chat', 'meal', 'secret', 'help'].includes(e.kind)) {
        for (const [cid, c] of Object.entries(x.cr)) {
          if (c.sz < 40 || c.ep.jeal || cid === e.a || cid === e.b) continue;
          if (c.t === e.a && Soc.genderOf(e.b) !== Soc.genderOf(e.a)) x.jq[cid] = e.b;
          else if (c.t === e.b && Soc.genderOf(e.a) !== Soc.genderOf(e.b)) x.jq[cid] = e.a;
        }
      }
    } catch (er) { /* */ }
  });

  // ---------------------------------------------------------
  // 💘 짝사랑 (주민 → 주민)
  // ---------------------------------------------------------
  const story = (v, o) => (FM.Fate && FM.Fate.story ? FM.Fate.story(v, o) : 0);
  const inFate = id => { const f = FM.Fate && FM.Fate.state && FM.Fate.state(); return !!(f && Object.values(f.pairs).some(p => !p.over && (p.a === id || p.b === id))); };
  const crushOn = id => { const x = st(); return !!(x && x.cr[id]); };
  HR.crushOn = crushOn;
  function crushForm() {
    const x = st(); let n = 0;
    if (Object.keys(x.cr).length >= HR.CRUSH_MAX) return;
    const vs = adults().sort(() => Math.random() - 0.5);
    for (const v of vs) {
      if (n >= 2 || x.cr[v.id] || inFate(v.id)) continue;
      const pt = Soc.partnerOf(v.id);
      if (pt === P) continue;
      const bored = pt ? ((relRO(v.id, pt) || {}).boredom || 0) : 0;
      if (pt && bored < 30) continue;                 // 연애 중이면 권태가 있어야 흔들려요
      let best = null, bp = 0;
      for (const o of adults()) {
        if (o === v || o.id === pt || Soc.genderOf(o.id) === Soc.genderOf(v.id) || (Soc.family && Soc.family(v.id, o.id))) continue;
        const fp = fpOf(v.id, o.id); if (fp <= 40) continue;
        const sw = story(v, o); if (sw < 0) continue;
        if ((x.cool[key(v.id, o.id)] || 0) > day()) continue;
        const fl = x.fl[key(v.id, o.id)] && day() - x.fl[key(v.id, o.id)] <= 5, c = FM.Rel ? FM.Rel.compat(v, o) : 0;
        if (!fl && c < 1) continue;
        let p = (0.05 + (fl ? 0.1 : 0) + (sw > 0 ? 0.05 : 0) + (fp - 40) / 600) * RS(v).fall * (FALL[LT(v)] || 1);
        if (pt) p *= 0.4 * tempt(v);
        if (p > bp) { bp = p; best = o; }
      }
      if (best && chance(bp)) { startCrush(v, best); n++; }
    }
  }
  function startCrush(v, o, why) {
    const x = st();
    x.cr[v.id] = { t: o.id, sz: 30, since: day(), seed: !!Soc.partnerOf(v.id), ep: {}, why: why || (x.fl[key(v.id, o.id)] ? 'flutter' : 'look') };
    Sim.log('crush', J(`💘 ${v.name}이(가) 몰래 ${o.name}을(를) 좋아하기 시작했어요… (비밀)`), [v.id, o.id], 1, { secret: true });
    queue('cStart', { v: v.id });
    // 삼각: A → B → C
    const tc = x.cr[o.id];
    if (tc && tc.t !== v.id && !x.seen['tri' + [v.id, o.id, tc.t].sort().join('|')]) { x.seen['tri' + [v.id, o.id, tc.t].sort().join('|')] = 1; queue('cTri', { a: v.id, b: o.id, c: tc.t }, 1); }
    for (const [cid, c] of Object.entries(x.cr)) if (c.t === v.id && cid !== o.id && !x.seen['tri' + [cid, v.id, o.id].sort().join('|')]) { x.seen['tri' + [cid, v.id, o.id].sort().join('|')] = 1; queue('cTri', { a: cid, b: v.id, c: o.id }, 1); break; }
    return x.cr[v.id];
  }
  HR.startCrush = (a, b) => startCrush(byId(a), byId(b), 'god');
  function endCrush(id, why) {
    const x = st(), c = x.cr[id]; if (!c) return;
    delete x.cr[id]; delete x.jq[id];
    x.cool[key(id, c.t)] = day() + (why === 'love' ? 0 : 14);
    if (why !== 'love' && x.rev[key(id, c.t)] === 'crush') unreveal(id, c.t);
  }
  const queued = (ep, id) => st().q.some(q => q.ep === ep && (q.d.v === id || q.d.a === id));
  function crushDaily() {
    const x = st();
    for (const [id, c] of Object.entries(x.cr)) {
      const v = byId(id), t = byId(c.t);
      if (!v || !t || v.child) { endCrush(id, 'gone'); continue; }
      if (fpOf(id, c.t) < 20) { endCrush(id, 'fade'); continue; }
      const pv = Soc.partnerOf(id), pt = Soc.partnerOf(c.t);
      if (pv === c.t) { endCrush(id, 'love'); continue; }
      if (pv && !c.seed) { endCrush(id, 'moved'); continue; }
      if (!pv && c.seed) c.seed = false;
      const fate = FM.Fate && FM.Fate.state && Object.values(FM.Fate.state().pairs).some(p => !p.over && key(p.a, p.b) === key(id, c.t));
      if (fate) { endCrush(id, 'love'); continue; }   // 이미 서로 기류가 생김 → 연애 줄기로
      c.sz = clamp(c.sz + 2 * RS(v).grow * (LT(v) === 'OBSESSIVE' || LT(v) === 'DEVOTED' ? 1.3 : 1) + (x.cr[c.t] && x.cr[c.t].t === id ? 3 : 0), 0, 100);
      // 금사빠 · 바람둥이는 금방 식기도 해요
      if ((LT(v) === 'FAST' || LT(v) === 'PLAYBOY') && day() - c.since >= 12 && c.sz < 60 && chance(0.15)) { endCrush(id, 'fade'); continue; }
      if (queued('cConf', id) || queued('cGive', id) || queued('cExpose', id)) continue;
      // 포기: 상대가 다른 사람과 연애를 시작함
      if (pt && pt !== id && !c.seed) { queue('cGive', { v: id, t: c.t }); continue; }
      if (c.seed) continue;   // 바람의 씨앗은 고백하지 않아요
      // 들킴: 털어놓은 절친이 입이 가벼움
      if (c.ep.tell && !c.ep.exposed) {
        const f = byId(c.ep.tell), loud = f && (f.castId === 'c31' || tagsOf(f).some(t => t === '활발' || t === '허세'));
        if (loud && chance(0.12)) { c.ep.exposed = true; queue('cExpose', { v: id, t: c.t, by: f.id }); continue; }
      }
      const bold = RS(v).bold + ({ BOLD: -5, SHY: 5, TSUNDERE: 3, FREE: -3 }[v.loveArch] || 0);
      if (c.sz >= bold || (c.sz >= bold - 15 && day() - c.since >= (v.loveArch === 'SHY' ? 16 : 10))) { queue('cConf', { v: id, t: c.t }); continue; }
      if (!c.ep.gift && c.sz >= 45 && day() - c.since >= 2) { c.ep.gift = 1; queue('cGift', { v: id, t: c.t }); continue; }
      if (!c.ep.tell && c.sz >= 55) {
        const f = adults().filter(o => o !== v && o !== t && fpOf(id, o.id) >= 55).sort((m, n) => fpOf(id, n.id) - fpOf(id, m.id))[0];
        if (f) { c.ep.tell = f.id; (x.told[f.id] = x.told[f.id] || []).push(id); queue('cTell', { v: id, t: c.t, f: f.id }); continue; }
      }
      if (!c.ep.jeal && x.jq[id] && isV(x.jq[id])) { c.ep.jeal = 1; queue('cJeal', { v: id, t: c.t, r: x.jq[id] }); delete x.jq[id]; }
    }
  }
  function confOdds(v, t) {
    const x = st();
    if (Soc.partnerOf(t.id) || story(v, t) < 0) return 0.03;
    const mutual = x.cr[t.id] && x.cr[t.id].t === v.id;
    const ls = { NOLOVE: -0.25, PUSHPULL: -0.1, COOL: -0.05, FAST: 0.1, SPINELESS: 0.12, PLAYBOY: 0.05 }[LT(t)] || 0;
    return clamp(0.2 + fpOf(v.id, t.id) / 160 + (FM.Rel ? FM.Rel.compat(v, t) : 0) * 0.05 + (mutual ? 0.45 : 0) + (story(v, t) > 0 ? 0.1 : 0) + ls, 0.05, 0.93);
  }
  const ACCEPT = { 까칠: '…늦었어. 그래도, 응.', 조용: '(고개를 끄덕인다) …응.', 활발: '헐, 진짜?! 응! 응응응!', 허세: '뭐, 내가 거절할 이유는 없지.', 다정: '나도. 나도 좋아해.', 감성: '…이 순간, 평생 기억할게.', 엉뚱: '좋아! 근데 왜 이제 말해?', 성실: '네. 진지하게 받을게요.', _: '…응. 나도.' };
  const REJECT = { 까칠: '미안. 그런 마음은 아니야.', 다정: '…고마워. 근데 미안해. 친구로 있어 줄래?', 활발: '어… 어?! 미안! 난 그런 줄 몰랐어!', _: '…미안해. 그런 마음은 아니야.' };
  function crushWin(v, t) {
    endCrush(v.id, 'love'); if (st().cr[t.id] && st().cr[t.id].t === v.id) endCrush(t.id, 'love');
    if (FM.Fate && FM.Fate.startDating) FM.Fate.startDating(v, t);
    else { const r = Soc.rel(v.id, t.id); r.status = 'DATING'; r.since = day(); }
    if (st().rev[key(v.id, t.id)]) unreveal(v.id, t.id);
    if (FM.RelMap && FM.RelMap.confirm) FM.RelMap.confirm(v.id, t.id, 'drama', true);
  }
  function crushLose(v, t) {
    endCrush(v.id, 'reject');
    dep(v, { DEVOTED: 22, OBSESSIVE: 25, FAST: 8, PLAYBOY: 5, COOL: 6 }[LT(v)] || 15); Soc.addFriend(v.id, t.id, LT(v) === 'OBSESSIVE' ? -10 : -5, 0, '고백 실패');
    if (v.loveArch === 'SHY') v.status.slumpUntil = S().time + 1440 * 3;
    Sim.log('crush', J(`💔 ${v.name}의 고백을 ${t.name}이(가) 거절했어요`), [v.id, t.id], 2);
  }
  RES.cConf = (d, ch) => { const v = byId(d.v), t = byId(d.t); if (!v || !t) return; if (d.ok[ch] !== undefined ? d.ok[ch] : d.ok.watch) crushWin(v, t); else crushLose(v, t); };
  RES.cExpose = (d, ch) => {
    const v = byId(d.v), t = byId(d.t); if (!v || !t) return;
    if (d.mode === 'flee') { endCrush(v.id, 'flee'); dep(v, 12); v.status.slumpUntil = S().time + 1440; return; }
    if (d.ok[ch] !== undefined ? d.ok[ch] : d.ok.watch) crushWin(v, t); else crushLose(v, t);
  };

  // ---------------------------------------------------------
  // 💌 플레이어를 짝사랑 (기존 '설렘' 수치 위에)
  // ---------------------------------------------------------
  function playerCrushDaily() {
    const x = st(), me = S().player, lover = Soc.partnerOf(P);
    for (const v of adults()) {
      const c = v.crush; if (!c || c.target !== P || lover === v.id) continue;
      const q = x.pl[v.id] || (x.pl[v.id] = {});
      if (!q.letter && !(x.pl.lt && !x.pl.lt.done) && (Soc.F(v.id, P).romance || 0) >= 55) { q.letter = day(); queue('pLetter', { v: v.id }); }
      if (lover && isV(lover) && !q.rival && (Soc.F(v.id, P).romance || 0) >= 60) { q.rival = day(); queue('pRival', { v: v.id, l: lover }, 1); }
      if (q.later && day() - q.later >= 4 && !q.hope) { q.hope = day(); queue('pHope', { v: v.id }); }
    }
    void me;
  }
  // 고백에 네 가지 대답
  const oOpts = Soc.talkOptions;
  Soc.talkOptions = function (v) {
    const O = oOpts.apply(this, arguments);
    try {
      if (!v || v.child) return O;
      const x = st(); if (!x) return O;
      const b = v.balloon;
      if (b && b.kind === 'crushP') {
        const i = O.findIndex(o => o.id === 'declineP');
        if (i >= 0) O.splice(i, 1, { id: 'hrSoft', label: '🙏 "고마워. 근데 미안해…" (다정하게 거절)' }, { id: 'hrHard', label: '✋ "그런 마음 없어." (단호하게 거절)' }, { id: 'hrLater', label: '⏳ "조금만 생각해 볼게" (대답 미루기)' });
        return O;
      }
      const bi = O.findIndex(o => o.id === 'bye'), at = bi < 0 ? O.length : bi;
      const add = [];
      // 선물 주인 맞히기
      const g = x.gq[v.id];
      if (g && !g.done) add.push({ id: 'hrGift', label: '🎁 그 선물, 누가 뒀을까?' });
      // 절친에게 듣기
      const told = (x.told[v.id] || []).filter(id => x.cr[id] && !(x.rev[key(id, x.cr[id].t)]));
      if (told.length && fpOf(v.id, P) >= 50) add.push({ id: 'hrTold', label: J(`🤫 요즘 ${nm(told[0])}, 좀 이상하지 않아?`), arg: told[0] });
      // 익명 편지 주인
      const lt = x.pl.lt;
      if (lt && !lt.done && fpOf(v.id, P) >= 10 && !(lt.asked || {})[v.id]) add.push({ id: 'hrLetter', label: '💌 혹시… 나한테 편지 보냈어?' });
      if (add.length) O.splice(at, 0, ...add);
    } catch (e) { console.error('heart opts', e); }
    return O;
  };
  const oChoose = Soc.playerChoose;
  Soc.playerChoose = function (v, id, arg) {
    try {
      const x = st();
      if (v && x && ['hrSoft', 'hrHard', 'hrLater'].includes(id)) {
        if (v.balloon && v.balloon.kind === 'crushP') v.balloon = null;
        const q = x.pl[v.id] || (x.pl[v.id] = {});
        if (id === 'hrLater') { q.later = day(); q.hope = 0; return { text: by(v, { 까칠: '…알았어. 오래는 못 기다려.', 다정: '응. 천천히 생각해. 기다릴게.', 활발: '헉, 생각해 본다는 건 가능성 있다는 거지?! 기다릴게!', _: '…응. 기다릴게.' }), options: Soc.talkOptions(v) }; }
        q.later = 0;
        const f = Soc.F(v.id, P);
        if (Soc.endCrush) Soc.endCrush(v, 'reject');
        v.status.slumpUntil = S().time + 1440;
        if (id === 'hrSoft') { f.romance = 30; dep(v, 8); return { text: by(v, { 까칠: '…그래. 알아. 괜히 말했네.', 다정: '…응. 말해 줘서 고마워. 친구로는, 계속 있어 줄 거지?', _: '…응, 알겠어. 그래도 말해서 후련해.' }), options: Soc.talkOptions(v) }; }
        f.romance = 5; dep(v, 18); Soc.addFriend(v.id, P, -8, -6, '단호한 거절');
        return { text: by(v, { 까칠: '…알았어. 다시는 안 해.', 활발: '아… 하하. 응. 알겠어…', _: '…응. 알겠어.' }), options: Soc.talkOptions(v), close: true };
      }
      if (id === 'acceptP' && v && x && x.pl[v.id]) x.pl[v.id].later = 0;
      if (id === 'hrGift' && v && x) {
        const g = x.gq[v.id]; if (!g) return oChoose.apply(this, arguments);
        return { text: by(v, { 까칠: '…몰라. 짐작 가는 사람 있어?', 활발: '그치?! 누굴까? 같이 맞혀 보자!', _: '음… 누굴까? 넌 누구 같아?' }), options: g.opts.map(o => ({ id: 'hrGiftPick', label: `${nm(o)}?`, arg: o })).concat([{ id: 'hrGiftNo', label: '…잘 모르겠어' }]) };
      }
      if (id === 'hrGiftNo' && v) return { text: '그치, 모르겠지…', options: Soc.talkOptions(v) };
      if (id === 'hrGiftPick' && v && x) {
        const g = x.gq[v.id]; if (!g) return { text: '…?', options: Soc.talkOptions(v) };
        g.done = true;
        if (arg === g.from) {
          if (x.cr[g.from] && x.cr[g.from].t === v.id) { x.cr[g.from].sz = clamp(x.cr[g.from].sz + 5, 0, 100); reveal(g.from, v.id, 'crush'); }
          Soc.addFriend(v.id, P, 2, 2, '선물 주인 추리');
          return { text: J(by(v, { 까칠: `…${nm(arg)}? 말도 안 돼. …근데 말이 되네.`, 활발: `헐, ${nm(arg)}?! 그러고 보니 요즘 나만 보면 넘어지더라!`, _: `${nm(arg)}…? 설마. …진짜?` })), options: Soc.talkOptions(v) };
        }
        return { text: J(`에이, ${nm(arg)}은(는) 아닐걸? …그럼 누구지.`), options: Soc.talkOptions(v) };
      }
      if (id === 'hrTold' && v && x) {
        const c = x.cr[arg]; if (!c) return { text: '음? 별일 없던데?', options: Soc.talkOptions(v) };
        reveal(arg, c.t, 'crush');
        return { text: J(by(v, { 활발: `아 그거?! 나 말하면 안 되는데… ${nm(arg)}, ${nm(c.t)} 좋아해! 아 몰라 비밀이야!`, 까칠: `…너도 눈치챘구나. ${nm(c.t)}. 나한테 들었다고 하지 마.`, 다정: `…응. ${nm(c.t)} 얘기만 나오면 말을 더듬어. 모른 척해 줘.`, _: `…쉿. ${nm(c.t)}(이)래. 우리끼리 얘기야.` })), options: Soc.talkOptions(v) };
      }
      if (id === 'hrLetter' && v && x) {
        const lt = x.pl.lt; if (!lt) return { text: '편지? 무슨 편지?', options: Soc.talkOptions(v) };
        (lt.asked = lt.asked || {})[v.id] = day();
        if (lt.from === v.id) {
          lt.done = true; Soc.addRomance(v.id, P, 5, '편지 들킴'); Soc.addFriend(v.id, P, 3, 2, '편지');
          return { text: by(v, { 까칠: '…! 누, 누가 그래. …그래, 나야. 됐지?', 활발: '으악! 어떻게 알았어?! 말투 때문에?! 아 창피해!!', 조용: '(얼굴이 빨개진다) ……응.', 허세: '…역시 알아봤네. 내 글씨는 숨길 수가 없지.', _: '…들켰다. 응, 나야.' }), options: Soc.talkOptions(v) };
        }
        lt.wrong = (lt.wrong || 0) + 1;
        return { text: by(v, { 까칠: '편지? 내가 왜.', 활발: '편지?! 누가?! 와 대박, 누구야?', _: '응? 나 아닌데…? 누가 보냈는데?' }), options: Soc.talkOptions(v) };
      }
    } catch (e) { console.error('heart choose', e); }
    return oChoose.apply(this, arguments);
  };

  // ---------------------------------------------------------
  // 🤫 바람 (주민)
  // ---------------------------------------------------------
  const affairOf = id => st().af.find(f => !f.over && (f.a === id || f.b === id));
  HR.affairOf = affairOf;
  function unhappy(v, pt) {
    const r = relRO(v.id, pt) || {}, m = Soc.marriageOf && Soc.marriageOf(v.id);
    let d = (r.boredom || 0) / 100;
    if (m && m.marriage_stage === 'MARRIED') d = Math.max(d, (60 - (m.marital_satisfaction == null ? 60 : m.marital_satisfaction)) / 60);
    const f = FM.Fate && FM.Fate.state && Object.values(FM.Fate.state().pairs).find(p => key(p.a, p.b) === key(v.id, pt));
    if (f && ((f.fail || 0) + (f.mfail || 0)) > 0) d = Math.max(d, 0.35);
    if (Soc.childrenOf && Soc.childrenOf(v.id).some(c => c.child)) d += 0.12;   // 육아 피로
    return clamp(d, 0, 1);
  }
  HR.unhappy = unhappy;
  function affairForm() {
    const x = st();
    if (x.af.filter(f => !f.over).length >= HR.AFFAIR_MAX) return;
    for (const v of adults().sort(() => Math.random() - 0.5)) {
      const pt = Soc.partnerOf(v.id); if (!pt || pt === P || affairOf(v.id)) continue;
      const d = unhappy(v, pt); if (d < 0.25) continue;
      const seed = x.cr[v.id] && x.cr[v.id].seed ? x.cr[v.id].t : null;
      for (const o of adults()) {
        if (o === v || o.id === pt || Soc.genderOf(o.id) === Soc.genderOf(v.id) || affairOf(o.id) || (Soc.family && Soc.family(v.id, o.id))) continue;
        const fp = fpOf(v.id, o.id), co = (x.co[key(v.id, o.id)] || []).length;
        if (!(o.id === seed || (fp >= 60 && co >= 3))) continue;
        if (fp < 45) continue;
        if (tempt(o) < 0.3 && !(x.cr[o.id] && x.cr[o.id].t === v.id)) continue;
        const p = 0.12 * d * tempt(v) * (o.id === seed ? 2 : 1);
        if (chance(p)) { startAffair(v, o); return; }
      }
    }
  }
  function startAffair(v, o) {
    const x = st(), pt = Soc.partnerOf(v.id);
    const f = { a: v.id, b: o.id, pt, st: 0, meets: 0, since: day(), next: day() + 1, wit: [], plSaw: 0, over: null };
    x.af.push(f);
    if (x.cr[v.id]) endCrush(v.id, 'affair');
    Sim.log('affair', J(`🤫 ${v.name}의 마음이 ${o.name} 쪽으로 기울고 있어요… (비밀)`), [v.id, o.id], 1, { secret: true });
    queue('aShaky', { a: v.id, pt });
    return f;
  }
  HR.startAffair = (a, b) => startAffair(byId(a), byId(b));
  const SECRET = ['alley', 'breakwater', 'cliff_lawn', 'lighthouse', 'pavilion'];
  // 밀회: 밤에 몰래 같은 장소로 (진짜로 걸어가요)
  function tryst(f) {
    const v = byId(f.a), o = byId(f.b); if (!v || !o || !awake(v) || !awake(o) || v.talkingToPlayer || o.talkingToPlayer) return false;
    if (v.loc === 'metro' || o.loc === 'metro') return false;
    const place = f.place || (f.place = pick(SECRET));
    if (!FM.MAP || !FM.MAP.P[place]) return false;
    f.next = day() + 2; f.meets++; f.lastMeet = day();
    Sim.scene({ title: '늦은 밤', actors: { A: v, B: o }, steps: [
      { par: [{ go: 'A', to: { place, dx: -0.6 } }, { go: 'B', to: { place, dx: 0.6 } }] },
      { face: 'A', at: 'B' }, { face: 'B', at: 'A' },
      { say: 'A', text: '…아무도 안 봤지?', t: 2.2 }, { say: 'B', text: '쉿.', t: 1.8 }, { wait: 3 },
    ], onEnd: () => afterTryst(f) });
    return true;
  }
  function afterTryst(f) {
    const x = st(), v = byId(f.a), o = byId(f.b); if (!v || !o || f.over) return;
    const r = relRO(f.a, f.pt); if (r) r.boredom = Math.min(85, (r.boredom || 0) + 5);
    Soc.addFriend(f.a, f.b, 3, 2, '밀회');
    // 플레이어가 근처에 있었나
    const me = S().player;
    if (me.loc === v.loc && (v.loc !== 'island' || Math.hypot(me.x - v.x, me.z - v.z) < 26)) {
      f.plSaw++;
      if (f.plSaw >= 2) reveal(f.a, f.b, 'affair');
      queue('aSaw', { a: f.a, b: f.b }, 0, true);
    }
    // 다른 주민 목격
    for (const w of adults()) {
      if (w === v || w === o || w.loc !== v.loc || (v.loc === 'island' && Math.hypot(w.x - v.x, w.z - v.z) > 22)) continue;
      if (!chance(0.25)) continue;
      if (w.id === f.pt) return expose(f, w.id);
      if (!f.wit.includes(w.id)) f.wit.push(w.id);
      if (w.castId === 'c31' && chance(0.6)) return expose(f, w.id, 'radio');
    }
    if (chance(0.05 * f.meets)) expose(f, f.wit[0] || null);
  }
  function expose(f, byWho, how) {
    if (f.over || f.exposed) return;
    f.exposed = day(); f.by = byWho || null; f.how = how || null;
    reveal(f.a, f.b, 'affair', true);
    queue('aCaught', { a: f.a, b: f.b, pt: f.pt, by: f.by, how: f.how }, 0, true);
  }
  HR.expose = id => { const f = affairOf(id); if (f) expose(f, null); };
  function ending(f) {
    const v = byId(f.a), pt = byId(f.pt), o = byId(f.b);
    const kids = Soc.childrenOf ? Soc.childrenOf(f.a).filter(c => c.child) : [];
    const r = relRO(f.a, f.pt) || {}, married = r.status === 'MARRIED';
    if (S().heart.scar[key(f.a, f.pt)] === 'endure') return 'breakup';
    const T = tagsOf(pt), hurt = RS(pt).hurt, tem = pt.temper, val = pt.value;
    const w = {
      forgive: (T.includes('다정') || T.includes('성실') ? 1.4 : 0.5) + (hurt === 'soft' ? 1.5 : 0) + (LT(pt) === 'DEVOTED' ? 0.8 : 0) + (tem === 'PEACEFUL' || tem === 'FORGIVING' ? 0.6 : 0) + (kids.length ? 1.2 : 0) + (married ? 0.5 : 0) + (fpOf(f.a, f.pt) >= 60 ? 0.8 : 0) - (val === 'FAMILY' ? 1 : 0),
      breakup: (T.includes('까칠') || T.includes('허세') ? 1.6 : 1) + (hurt === 'hard' ? 1.5 : 0) + (tem === 'GRUDGE' || tem === 'HOTHEAD' ? 0.8 : 0) + (val === 'FAMILY' ? 1.5 : 0) + (pt.moral === 'JUSTICE' ? 0.8 : 0),
      newlove: !Soc.partnerOf(f.b) && fpOf(f.a, f.b) >= 65 ? 1.4 : 0,
      alone: 0.6 + (tempt(o) < 0.8 ? 0.5 : 0),
      endure: (kids.length ? 1.2 : 0.2) + (T.includes('조용') ? 0.5 : 0) + (hurt === 'cold' ? 1.2 : 0),
    };
    const sum = Object.values(w).reduce((s, n) => s + n, 0); let roll = Math.random() * sum;
    for (const [k, n] of Object.entries(w)) { roll -= n; if (roll <= 0) return k; }
    void v; return 'breakup';
  }
  function applyEnding(f, kind) {
    const x = st(), v = byId(f.a), o = byId(f.b), pt = byId(f.pt);
    const r = Soc.rel(f.a, f.pt), m = Soc.marriageOf && Soc.marriageOf(f.a);
    f.over = kind; f.end = kind;
    dep(pt, 30);
    for (const w of adults().filter(w => ![f.a, f.b, f.pt].includes(w.id)).sort(() => Math.random() - 0.5).slice(0, 8)) Soc.addFriend(w.id, f.a, -6, -4, '바람');
    for (const c of (Soc.childrenOf ? Soc.childrenOf(f.a) : [])) { dep(c, 10); c.shadow = day(); }
    Soc.addFriend(f.a, f.pt, -25, -20, '바람');
    if (FM.Gloom) FM.Gloom.cause(byId(f.a), 12, '바람이 들켜 미움받음');   // 혐성이 들켜 미움받음 (공통 원인)
    if (kind === 'forgive') { r.boredom = 60; x.scar[key(f.a, f.pt)] = 'forgive'; if (m) m.marital_satisfaction = 30; }
    else if (kind === 'endure') { r.boredom = 85; x.scar[key(f.a, f.pt)] = 'endure'; if (m) m.marital_satisfaction = 8; }
    else {
      Soc.doBreakup(r, 'CHEATING');
      if (kind === 'newlove') { if (FM.Fate && FM.Fate.startDating) FM.Fate.startDating(v, o); else { const rr = Soc.rel(f.a, f.b); rr.status = 'DATING'; rr.since = day(); } }
      if (kind === 'alone') { Soc.addFriend(f.a, f.b, -20, -10, '바람의 끝'); dep(o, 15); dep(v, 15); }
    }
    if (kind !== 'newlove') unreveal(f.a, f.b);
    // 플레이어가 알고도 모른 척했다면
    if (f.plIgnored) { Soc.addFriend(f.pt, P, -15, -10, '알고도 모른 척'); }
    Sim.log('affair', J(`💥 ${v.name}의 바람이 드러났어요 (${{ forgive: '용서', endure: '버티기', breakup: r.status === 'EX' && m ? '이혼' : '이별', newlove: '새 연애', alone: '모두 혼자' }[kind]})`), [f.a, f.b, f.pt], 3);
  }
  RES.aSaw = (d, ch) => {
    const f = st().af.find(q => q.a === d.a && q.b === d.b && !q.over); if (!f) return;
    const v = byId(f.a);
    if (ch === 'tell') { Soc.addFriend(f.pt, P, 6, 8, '말해 줌'); Soc.addFriend(f.a, P, -15, -10, '고자질'); expose(f, P); }
    else if (ch === 'ignore') { f.plIgnored = true; }
    else if (ch === 'warn') { Soc.addFriend(f.a, P, -5, 0, '경고'); if (chance(clamp(0.7 - tempt(v) * 0.25, 0.15, 0.7))) { f.over = 'warned'; unreveal(f.a, f.b); Sim.log('affair', J(`🕊️ ${v.name}이(가) 몰래 만나던 사람을 정리했어요`), [f.a], 1, { secret: true }); } }
    else if (ch === 'photo') { f.photo = day(); reveal(f.a, f.b, 'affair'); toast('📸 유진이 사진을 찍어 줬어요. 관계도에 기록했어요.'); }
    else if (ch === 'leak') { Soc.addFriend(f.a, P, -10, -8, '소문'); f.plLeak = true; const bom = adults().find(w => w.castId === 'c31'); expose(f, bom ? bom.id : null, 'radio'); }
  };

  // ---------------------------------------------------------
  // 💔 플레이어의 바람: 연인이 있는데 다른 주민과 데이트
  // ---------------------------------------------------------
  function playerAffairCheck() {
    const x = st(), lover = Soc.partnerOf(P);
    for (const v of S().villagers) {
      if (v.child) continue;
      const r = relRO(v.id, P); if (!r) continue;
      const n = r.dates || 0, before = x.dd[v.id];
      x.dd[v.id] = n;
      if (before === undefined || n <= before || !lover || lover === v.id || !isV(lover)) continue;
      if (!chance(0.55)) continue;            // 누군가 봤어요
      const q = x.pl.af || (x.pl.af = { n: 0 });
      if (q.over && q.l === lover) continue;
      q.l = lover; q.v = v.id; q.n++;
      queue(q.n >= 2 || q.lie ? 'plCaught' : 'plSus', { l: lover, v: v.id }, 0, true);
    }
  }
  RES.plSus = (d, ch) => {
    const L = byId(d.l); if (!L) return; const q = st().pl.af || {};
    if (ch === 'honest') { Soc.addFriend(d.l, P, -12, -6, '솔직한 고백'); Soc.F(d.l, P).romance = Math.max(0, (Soc.F(d.l, P).romance || 0) - 20); dep(L, 15); q.over = true; if (fpOf(d.l, P) < 25 && Soc.playerBreakup) Soc.playerBreakup(L); }
    else if (ch === 'deny') { q.lie = true; }
    else { q.lie = true; Soc.addFriend(d.l, P, -3, -3, '얼버무림'); }
  };
  RES.plCaught = (d, ch) => {
    const L = byId(d.l); if (!L) return; const q = st().pl.af || (st().pl.af = {});
    q.over = true; dep(L, 25);
    Soc.addFriend(d.l, P, ch === 'beg' ? -15 : ch === 'excuse' ? -28 : -20, -15, '바람 들킴');
    Soc.F(d.l, P).romance = Math.max(0, (Soc.F(d.l, P).romance || 0) - 30);
    for (const w of adults().filter(w => w.id !== d.l && w.id !== d.v).sort(() => Math.random() - 0.5).slice(0, 5)) Soc.addFriend(w.id, P, -4, -3, '바람 소문');
    const T = tagsOf(L); const stay = ch === 'beg' && (T.includes('다정') || T.includes('성실')) && fpOf(d.l, P) >= 30;
    if ((ch === 'end' || !stay) && Soc.playerBreakup) Soc.playerBreakup(L);
    else { const f = FM.Fate && FM.Fate.state && FM.Fate.state().pl[d.l]; if (f) { f.k = Math.min(f.k, 4); f.next = day() + 1; } }  // 연애 줄기의 '위기'로
  };

  // ---------------------------------------------------------
  // 🎬 회차
  // ---------------------------------------------------------
  const favPlace = v => (RD[v.castId] && RD[v.castId].date && RD[v.castId].date[1]) || 'plaza';
  const EP = {
    cStart(d) {
      const A = byId(d.v), c = st().cr[d.v]; if (!A || !c) return null; const B = byId(c.t); if (!B) return null;
      const fl = c.why === 'flutter';
      return { cast: { A, B }, place: favPlace(B), sub: '눈이 가', epLabel: '짝사랑 · 시작', bgm: 'piano', beats: [
        { filter: 'sepia' },
        { narr: fl ? J(`${B.name}이(가) 도와줬던 그 순간이, 자꾸 다시 재생돼요.`) : J(`별일 아니었는데. ${B.name}이(가) 웃던 얼굴이 자꾸 다시 재생돼요.`), who: '내레이션', icon: '💘', shot: ['wide'] },
        { say: 'B', text: fl ? by(B, { 까칠: '…다음엔 조심해.', 다정: '괜찮아? 다친 데 없지?', _: '이 정도야 뭐. 괜찮아?' }) : by(B, { 활발: '아하하! 진짜 웃기다!', 조용: '…응, 고마워.', _: '그치? 나도 그렇게 생각해.' }) },
        { silence: 1800 }, { filter: null },
        { say: 'A', text: by(A, { 까칠: '(…뭐야. 왜 자꾸 생각나.)', 다정: '(…아, 큰일 났다.)', 허세: '(내가? 설마. …설마.)', 활발: '(어? 어어? 이게 뭐지?)', 조용: '(…눈이 가.)', _: '(…자꾸 눈이 가.)' }), bubble: 'thought' },
        RS(A).act ? { narr: J(`그날부터 ${A.name}은(는) ${RS(A).act.replace(/요$/, '요.')}`), who: '내레이션', icon: '👀' } : { silence: 400 },
        end('💘 눈이 가', J(`${A.name}의 시선이 자꾸 ${B.name} 쪽으로 가요.`)),
      ] };
    },
    cGift(d) {
      const A = byId(d.t), V = byId(d.v); if (!A || !V || !st().cr[d.v]) return null;
      const x = st();
      const decoy = adults().filter(o => o !== A && o !== V && Soc.genderOf(o.id) === Soc.genderOf(V.id)).sort(() => Math.random() - 0.5).slice(0, 2).map(o => o.id);
      x.gq[A.id] = { from: V.id, opts: [V.id].concat(decoy).sort(() => Math.random() - 0.5), day: day() };
      return { cast: { A }, place: favPlace(A), sub: '몰래 둔 선물', epLabel: '짝사랑 · 커짐', bgm: 'calm', beats: [
        { narr: J(`이른 아침, ${A.name}의 자리에 이름 없는 선물이 놓여 있어요. ${RS(V).gift || '작은 상자'}.`), who: '내레이션', icon: '🎁', shot: ['wide'] },
        { say: 'A', text: by(A, { 까칠: '…누구야. 이런 거 하는 사람.', 활발: '헐, 이거 뭐야?! 누가 놨어?!', 다정: '어머… 누가 두고 갔지? 고맙다고 하고 싶은데.', 엉뚱: '혹시 요정인가?', _: '…누가 두고 갔지?' }) },
        { silence: 1500 },
        { narr: '멀리서, 누군가 그 모습을 몰래 보고 있었어요.', who: '내레이션', icon: '🌿' },
        end('🎁 몰래 둔 선물', J(`누가 뒀을까요? ${A.name}에게 말을 걸면 같이 추리할 수 있어요.`)),
      ] };
    },
    cTell(d) {
      const A = byId(d.v), B = byId(d.f), T = byId(d.t); if (!A || !B || !T || !st().cr[d.v]) return null;
      return { cast: { A, B }, place: pick(['bridge', 'cafe', 'breakwater']), sub: '너한테만 말하는 건데', epLabel: '짝사랑 · 커짐', bgm: 'calm', beats: [
        { say: 'A', text: '너한테만 말하는 건데…', bubble: 'small' },
        { silence: 1400 },
        { say: 'A', text: J(`나, ${T.name} 좋아하나 봐.`) },
        { say: 'B', text: by(B, { 활발: '헐!!! 진짜?! 아 미안, 조용히! 조용히!', 까칠: '…티 났어. 너만 몰랐지.', 다정: '…그랬구나. 말해 줘서 고마워. 응원할게.', 엉뚱: '오! 그럼 내가 큐피드 해 줄까?', _: '…진짜? 비밀 지켜 줄게.' }) },
        end('🤫 너한테만 말하는 건데', J(`이 비밀은 ${B.name}만 알아요. …아마도.`)),
      ] };
    },
    cJeal(d) {
      const A = byId(d.v), B = byId(d.t), C = byId(d.r); if (!A || !B || !C || !st().cr[d.v]) return null;
      return { cast: { A, B, C }, place: favPlace(B), sub: '누구야, 저 사람', epLabel: '짝사랑 · 질투', bgm: 'calm', beats: [
        { narr: J(`${B.name}이(가) ${C.name}와(과) 웃고 있어요.`), who: '내레이션', icon: '👀', shot: ['wide'] },
        { say: 'B', text: by(B, { 활발: '아하하! 너 진짜 웃겨!', _: '그치? 나도 그 생각 했어.' }) },
        { say: 'A', text: '(…누구야, 저 사람.)', bubble: 'thought' },
      ].concat(RDd(A).jeal ? [{ narr: J(`${A.name}은(는) ${RDd(A).jeal[0].replace(/요$/, '요.')}`), who: '내레이션', icon: '😤' }, { say: 'A', text: RDd(A).jeal[1], bubble: A.jealType === 'CONFRONTATIONAL' ? undefined : 'small' }] : [], [
        A.jealType === 'DEPRESSIVE' ? { zoomOut: 'A', t: 2200 } : { emo: 'A', e: A.jealType === 'CONFRONTATIONAL' ? '💢' : '😒' },
        end('👀 누구야, 저 사람', J(`${A.name}의 마음이 조금 더 아파졌어요.`)),
      ]) };
    },
    cConf(d) {
      const A = byId(d.v), B = byId(d.t); if (!A || !B || !st().cr[d.v]) return null;
      const base = confOdds(A, B), roll = Math.random(); d.ok = { watch: roll < base, cheer: roll < base + 0.1 };
      const res = k => d.ok[k] ? [{ say: 'B', text: by(B, ACCEPT) }, { emo: 'A', e: '🥹' }] : [{ silence: 2000 }, { say: 'B', text: by(B, REJECT) }, { say: 'A', text: RS(A).rej || '…응. 없던 일로 해 줘.', bubble: 'small' }];
      return { cast: { A, B }, place: favPlace(B), sub: (RDd(A).conf && RDd(A).conf[0]) || '할 말 있어', epLabel: '짝사랑 · 고백', bgm: 'piano', beats: [
        { narr: J(`${A.name}이(가) 오늘은 도망가지 않기로 했어요.`), who: '내레이션', icon: '💌', shot: ['wide'] },
        { say: 'A', text: '…할 말 있어.', bubble: 'small' },
        { say: 'B', text: '응? 뭔데?' },
        { say: 'A', text: (RDd(A).conf && RDd(A).conf[1]) || by(A, { 까칠: '…좋아해. 됐지? 대답해.', 활발: '나 너 좋아해! 엄청! 많이!', 조용: '…좋아해. 오래전부터.', _: '…좋아해.' }) },
        { silence: 2400 },
        { choice: { id: 'c', title: '멀리서 보고 있어요', opts: [{ v: 'cheer', label: '💪 (속으로) 힘내!' }, { v: 'watch', label: '🤐 조용히 지켜본다' }] }, then: { cheer: res('cheer'), watch: res('watch') } },
        end(`💌 ${(RDd(A).conf && RDd(A).conf[0]) || '할 말 있어'}`, '대답은…'),
      ] };
    },
    cGive(d) {
      const A = byId(d.v), T = byId(d.t); if (!A || !T || !st().cr[d.v]) return null;
      endCrush(A.id, 'give'); dep(A, 12);
      return { cast: { A }, place: 'breakwater', sub: '접은 마음', epLabel: '짝사랑 · 포기', bgm: 'piano', beats: [
        { narr: J(`${T.name}의 연애 소식을, ${A.name}도 들었어요.`), who: '내레이션', icon: '🍂', shot: ['wide'] },
        { say: 'A', text: '…그래. 잘됐네.', bubble: 'small' },
        { silence: 2600 },
        { say: 'A', text: '축하해, 진심으로. …진짜야.' },
        RS(A).give ? { narr: RS(A).give, who: '내레이션', icon: '🍂' } : { silence: 400 },
        end('🍂 접은 마음', J(`${A.name}은(는) 말하지 못한 마음을 접었어요.`)),
      ] };
    },
    cExpose(d) {
      const A = byId(d.v), B = byId(d.t), C = byId(d.by); if (!A || !B || !st().cr[d.v]) return null;
      reveal(A.id, B.id, 'crush', true);
      const bold = tagsOf(A).some(t => ['활발', '허세', '다정', '엉뚱'].includes(t));
      d.mode = bold ? 'confess' : 'flee';
      const base = confOdds(A, B) - 0.1, roll = Math.random(); d.ok = { watch: roll < base, cheer: roll < base + 0.1 };
      const cast = { A, B }; if (C) cast.C = C;
      const res = k => d.ok[k] ? [{ say: 'B', text: by(B, ACCEPT) }, { emo: 'A', e: '😳' }] : [{ say: 'B', text: by(B, REJECT) }, { zoomOut: 'A', t: 2000 }];
      return { cast, place: 'plaza', sub: '섬이 다 알아', epLabel: '짝사랑 · 들킴', bgm: 'calm', beats: [
        { narr: C ? J(`${C.name}의 입에서 시작된 이야기가, 하루 만에 섬을 한 바퀴 돌았어요.`) : '소문은 하루 만에 섬을 한 바퀴 돌았어요.', who: '내레이션', icon: '📢', shot: ['wide'] },
        C ? { say: 'C', text: J(`…${A.name}이(가) ${B.name} 좋아한대!`) } : { narr: J(`"${A.name}이(가) ${B.name} 좋아한대!"`), who: '소문', icon: '🗣️' },
        { say: 'B', text: '…진짜야?' },
      ].concat(bold ? [
        { say: 'A', text: by(A, { 활발: '아 진짜! 이렇게 말하려던 게 아닌데! …응, 맞아! 좋아해!', 허세: '…그래. 맞아. 이왕 이렇게 된 거.', _: '…응. 맞아. 좋아해.' }) },
        { choice: { id: 'c', title: '광장 한가운데서', opts: [{ v: 'cheer', label: '👏 박수를 친다' }, { v: 'watch', label: '🤐 조용히 지켜본다' }] }, then: { cheer: res('cheer'), watch: res('watch') } },
      ] : [
        { say: 'A', text: '아, 아니야! 그런 거…!' },
        { zoomOut: 'A', t: 2400 },
        { narr: J(`${A.name}은(는) 그날, 집 밖으로 나오지 않았어요.`), who: '내레이션', icon: '🚪' },
      ]).concat([end('📢 섬이 다 알아', bold ? '갑작스러운 고백의 대답은…' : '들켜 버린 마음은, 도망쳤어요.')]) };
    },
    cTri(d) {
      const A = byId(d.a), B = byId(d.b), C = byId(d.c); if (!A || !B || !C) return null;
      const x = st(), round = x.cr[C.id] && x.cr[C.id].t === A.id;
      return { cast: { A, B, C }, place: 'plaza', sub: '돌고 도는 화살표', epLabel: '짝사랑 · 삼각', bgm: 'calm', beats: [
        { narr: J(`${A.name}은(는) ${B.name}을(를) 보고,`), who: '내레이션', icon: '➡️', shot: ['wide'] },
        { say: 'A', text: J(`(${B.name}…)`), bubble: 'thought' },
        { narr: J(`${B.name}은(는) ${C.name}을(를) 보고,`), who: '내레이션', icon: '➡️' },
        { say: 'B', text: J(`(${C.name}…)`), bubble: 'thought' },
        round ? { narr: J(`${C.name}은(는)… ${A.name}을(를) 봐요.`), who: '내레이션', icon: '🔄' } : { narr: J(`${C.name}은(는) 아무것도 몰라요.`), who: '내레이션', icon: '🤷' },
        { say: 'C', text: round ? J(`(${A.name}…)`) : '(오늘 저녁 뭐 먹지.)', bubble: 'thought' },
        end('🔄 돌고 도는 화살표', '화살표는 누구에게도 닿지 않았어요. 아직은.'),
      ] };
    },
    pLetter(d) {
      const V = byId(d.v); if (!V) return null; const me = S().player;
      st().pl.lt = { from: V.id, day: day(), asked: {} };
      const body = RS(V).letter || by(V, { 활발: '오늘도 네 웃음소리 들었어!! 나 그거 제일 좋아해!!', 조용: '…말로는 못 해서, 글로 써. 오늘도 고마웠어.', 까칠: '착각하지 마. 그냥 쓴 거야. …밥은 챙겨 먹어.', 허세: '이 편지 받은 거, 행운인 줄 알아.', 다정: '오늘 밥은 먹었어? 그게 늘 궁금해.', 감성: '너를 보면 노래 가사가 생각나. 아직 첫 줄뿐이지만.', 엉뚱: '수수께끼! 나는 누구일까? 힌트: 너를 좋아함.', 성실: '매일 같은 시간에 너를 봐요. 우연은 아니에요.', _: '그냥… 네가 좋아.' });
      return { cast: { A: me }, place: 'plaza', sub: '익명 편지', epLabel: '짝사랑 · 편지', bgm: 'calm', beats: [
        { narr: '우체통에 이름 없는 편지가 들어 있어요.', who: '내레이션', icon: '💌', shot: ['wide'] },
        { narr: body, who: '보낸 사람 없음', icon: '✉️' },
        { say: 'A', text: '(…누구지? 이 말투.)', bubble: 'thought' },
        end('💌 익명 편지', '말투를 기억해 두세요. 짐작 가는 주민에게 물어볼 수 있어요.'),
      ] };
    },
    pRival(d) {
      const A = byId(d.v), B = byId(d.l); if (!A || !B || Soc.partnerOf(P) !== B.id) return null;
      return { cast: { A, B }, place: 'plaza', sub: '견제', epLabel: '짝사랑 · 견제', bgm: 'calm', beats: [
        { narr: J(`${A.name}이(가) ${B.name}을(를) 불러 세웠어요.`), who: '내레이션', icon: '⚡', shot: ['wide'] },
        { say: 'A', text: by(A, { 까칠: '…너, 걔한테 잘해. 못하면 내가 가만 안 있어.', 활발: '야! 너 걔 울리면 나한테 혼난다!', 허세: '운 좋은 줄 알아. 원래 내 자리였을 수도 있거든.', _: '…잘해 줘. 걔한테.' }) },
        { say: 'B', text: by(B, { 까칠: '…무슨 소리야, 갑자기.', 다정: '…응. 그럴게. 걱정해 줘서 고마워.', 허세: '하, 걱정 마. 내가 누군데.', _: '…? 응, 알았어.' }) },
        { say: 'A', text: '(…바보 같다, 나.)', bubble: 'thought' },
        end('⚡ 견제', J(`${A.name}의 마음은 아직 접히지 않았어요.`)),
      ] };
    },
    pHope(d) {
      const A = byId(d.v); if (!A || !A.crush || A.crush.target !== P) return null; const me = S().player;
      dep(A, 15); Sim.balloon && Sim.balloon(A, 'crushP', 'pink', { target: P });
      return { cast: { A, B: me }, place: favPlace(A), sub: '희망 고문', epLabel: '짝사랑 · 희망 고문', bgm: 'piano', beats: [
        { say: 'A', text: '…대답, 아직이야?', bubble: 'small' },
        { silence: 2000 },
        { say: 'A', text: by(A, { 까칠: '차라리 싫다고 해. 그게 나아.', 다정: '괜찮아. 근데… 기다리는 거, 생각보다 아프다.', 활발: '아하하… 나 매일 휴대폰만 봐. 웃기지?', _: '기다리는 거, 생각보다 힘드네.' }) },
        end('⏳ 희망 고문', '대답을 미룬 시간만큼, 누군가는 기다렸어요.'),
      ] };
    },
    aShaky(d) {
      const A = byId(d.pt), B = byId(d.a); if (!A || !B || !affairOf(d.a)) return null;
      return { cast: { A, B }, sub: '요즘 좀 이상해', epLabel: '바람 · 흔들림', bgm: 'calm', beats: [
        { narr: J(`${B.name}이(가) 요즘 이상해요. ${RS(B).shaky || '휴대폰을 자꾸 엎어 놓아요'}.`).replace(/요\.\.$/, '요.'), who: '내레이션', icon: '📱', shot: ['wide'] },
        { say: 'A', text: '오늘 뭐 했어?' },
        { say: 'B', text: '…응? 아, 그냥. 별거 없었어.', bubble: 'small' },
        { silence: 2000 },
        { say: 'A', text: '(…요즘 좀 이상해.)', bubble: 'thought' },
        end('📱 요즘 좀 이상해', J(`${A.name}은(는) 아직 아무것도 몰라요.`)),
      ] };
    },
    aSaw(d) {
      const A = byId(d.a), B = byId(d.b), f = st().af.find(q => q.a === d.a && q.b === d.b && !q.over); if (!A || !B || !f) return null;
      const me = S().player, PT = byId(f.pt);
      const hasYu = adults().some(w => w.castId === 'c27'), hasBom = adults().some(w => w.castId === 'c31');
      const opts = [{ v: 'tell', label: J(`📞 ${PT ? PT.name : '연인'}에게 말한다`) }, { v: 'ignore', label: '🙈 못 본 척한다' }, { v: 'warn', label: J(`✋ ${A.name}에게 경고한다`) }];
      if (hasYu) opts.push({ v: 'photo', label: '📸 유진에게 증거 사진을 부탁한다' });
      if (hasBom) opts.push({ v: 'leak', label: '📻 봄이에게 슬쩍 흘린다' });
      const then = {
        tell: [{ say: 'C', text: '(…말해야 해. 모르는 게 더 잔인하니까.)', bubble: 'thought' }],
        ignore: [{ say: 'C', text: '(…나는 아무것도 못 봤어.)', bubble: 'thought' }],
        warn: [{ say: 'C', text: J(`${A.name}. …방금 다 봤어.`) }, { say: 'A', text: '…! 그, 그게…' }],
        photo: [{ narr: '찰칵. 멀리서 작은 셔터 소리가 났어요.', who: '내레이션', icon: '📸' }],
        leak: [{ narr: '다음 날 아침, 봄이의 방송이 조금 길어질 것 같아요.', who: '내레이션', icon: '📻' }],
      };
      return { cast: { A, B, C: me }, place: f.place || 'alley', sub: '보면 안 되는 장면', epLabel: '바람 · 밀회', bgm: 'night', beats: [
        { filter: 'night' },
        { narr: '늦은 밤, 있으면 안 되는 두 사람이 같이 있어요.', who: '내레이션', icon: '🌙', shot: ['wide'] },
        { say: 'A', text: '…아무도 안 봤지?', bubble: 'small' },
        { say: 'B', text: '쉿.', bubble: 'small' },
        { silence: 1800 },
        { choice: { id: 'c', title: '나는…', opts }, then },
        { filter: null },
        end('🌙 보면 안 되는 장면', f.plSaw >= 2 ? '두 번 봤으니, 이제 착각이 아니에요. (관계도에 기록)' : '정말 본 걸까요?'),
      ] };
    },
    aCaught(d) {
      const f = st().af.find(q => q.a === d.a && q.b === d.b && q.exposed && (!q.over || q.over === d.kind)); if (!f) return null;
      const A = byId(d.pt), B = byId(d.a), C = byId(d.b); if (!A || !B || !C) return null;
      if (!d.kind) { d.kind = ending(f); applyEnding(f, d.kind); }
      const kind = d.kind;
      const how = d.how === 'radio' ? '봄이의 아침 방송이 끝나기도 전에, 섬 전체가 알게 됐어요.' : d.by === P ? '내가 전한 이야기가, 결국 그 사람에게 닿았어요.' : d.by === d.pt ? '그 장면을, 하필 그 사람이 직접 봤어요.' : '비밀은 오래가지 않았어요.';
      const married = Soc.marriageOf && Soc.marriageOf(d.a) && Soc.marriageOf(d.a).marriage_stage === 'DIVORCED';
      const EN = {
        forgive: ['다시 한 번만', [{ silence: 2600 }, { say: 'A', text: by(A, { 다정: '…한 번만이야. 다시 한 번만.', 성실: '…용서는 할게. 잊지는 못해.', _: '…다시 한 번만이야.' }) }, { say: 'B', text: '…고마워. 미안해.', bubble: 'small' }], J(`${A.name}이(가) 용서했어요. 앙금은 남았어요.`)],
        breakup: [married ? '각자의 밤' : '끝', [{ say: 'A', text: by(A, { 까칠: '나가. 다신 보지 말자.', 허세: '하. 내가 이런 대접을 받을 줄은 몰랐네. 끝이야.', _: '…우리 여기까지야.' }) }, { zoomOut: 'B', t: 2400 }], married ? J(`${A.name}와(과) ${B.name}이(가) 이혼했어요.`) : J(`${A.name}와(과) ${B.name}이(가) 헤어졌어요.`)],
        newlove: ['그래도 너야', [{ say: 'A', text: '…그 사람한테 가.' }, { say: 'B', text: '…미안해.' }, { narr: J(`${B.name}은(는) 결국 ${C.name}에게 갔어요. 축하하는 사람은 없었어요.`), who: '내레이션', icon: '🥀' }], J(`${B.name}와(과) ${C.name}이(가) 공개 연애를 시작했어요.`)],
        alone: ['아무도 없는 자리', [{ say: 'A', text: '…끝이야.' }, { say: 'C', text: '…나도. 이건 아니었어.' }, { split: ['A', 'B', 'C'], caps: ['혼자', '혼자', '혼자'], t: 3000 }], '세 사람 모두, 혼자가 됐어요.'],
        endure: ['버티는 사람들', [{ say: 'A', text: by(A, { 조용: '…애들 앞에서는 웃자.', _: '…그냥, 이대로 살자. 이유는 묻지 마.' }) }, { silence: 3000 }, { narr: '다음에 또 이런 일이 생기면, 그땐 정말 끝이에요.', who: '내레이션', icon: '🧊' }], '둘은 같은 집에서, 다른 방을 써요.'],
      }[kind];
      const knew = f.plIgnored ? [{ narr: J(`${A.name}이(가) 나를 봤어요. "…너도 알고 있었어?"`), who: '내레이션', icon: '😞' }] : [];
      return { cast: { A, B, C }, sub: '들킴 · ' + EN[0], epLabel: '바람 · 들킴', bgm: 'rain', beats: [
        { weather: 'rain' },
        { narr: how, who: '내레이션', icon: '💥', shot: ['wide'] },
        { say: 'A', text: J(`${C.name}(이)랑… 몰래 만났다며.`) },
        { say: 'B', text: RS(B).caught || by(B, { 까칠: '…그래. 맞아.', 허세: '…그게, 그런 게 아니라…', 다정: '…미안해. 정말 미안해.', _: '…미안해.' }) },
      ].concat(EN[1], knew, [{ weather: null }, end(`💥 ${EN[0]}`, EN[2])]) };
    },
    plSus(d) {
      const A = byId(d.l), V = byId(d.v); if (!A || !V || Soc.partnerOf(P) !== A.id) return null; const me = S().player;
      return { cast: { A, B: me }, place: favPlace(A), sub: '요즘 좀 이상해', epLabel: '바람 · 내 연인', bgm: 'calm', beats: [
        { say: 'A', text: J(`요즘… 너 좀 이상해. 어제 ${V.name}(이)랑 있는 거, 누가 봤대.`) },
        { silence: 1600 },
        { choice: { id: 'c', title: '뭐라고 할까?', opts: [{ v: 'honest', label: '😔 솔직하게 말한다' }, { v: 'deny', label: '🙅 "그냥 친구야"' }, { v: 'dodge', label: '🌀 말을 돌린다' }] }, then: {
          honest: [{ say: 'A', text: by(A, { 까칠: '…솔직하네. 그게 더 화나.', 다정: '…말해 줘서 고마워. 근데 아파.', _: '…그랬구나.' }) }],
          deny: [{ say: 'A', text: '…그래. 믿을게.', bubble: 'small' }],
          dodge: [{ say: 'A', text: '…왜 대답을 안 해?', bubble: 'small' }],
        } },
        end('📱 요즘 좀 이상해', J(`${A.name}의 의심이 시작됐어요.`)),
      ] };
    },
    plCaught(d) {
      const A = byId(d.l), V = byId(d.v); if (!A || !V || Soc.partnerOf(P) !== A.id) return null; const me = S().player;
      return { cast: { A, B: me, C: V }, place: favPlace(A), sub: '들킴', epLabel: '바람 · 내 연인', bgm: 'rain', beats: [
        { weather: 'rain' },
        { say: 'A', text: J(by(A, { 까칠: `또 ${V.name}이야? 이번엔 내가 직접 봤어.`, 다정: `…${V.name}(이)랑 또 있었지. 나 다 봤어.`, 허세: `하, 나를 바보로 알았어? ${V.name}(이)랑 데이트?`, _: `…${V.name}(이)랑 또 만났지.` })) },
        { silence: 2000 },
        { choice: { id: 'c', title: '어떻게 할까?', opts: [{ v: 'beg', label: '🙏 진심으로 빈다' }, { v: 'excuse', label: '🗯️ 변명한다' }, { v: 'end', label: '🚪 "우리 그만하자"' }] }, then: {
          beg: [{ say: 'A', text: '…시간이 필요해.', bubble: 'small' }],
          excuse: [{ say: 'A', text: '변명은 듣고 싶지 않아.' }],
          end: [{ say: 'A', text: '…그래. 그게 네 대답이구나.' }],
        } },
        { weather: null },
        end('💥 들킴', '연인의 마음에 금이 갔어요.'),
      ] };
    },
  };
  HR.EP = EP;
  // 주민별 장면 (heartscene.js)
  const HMAP = { cStart: ['A', 'start'], cJeal: ['A', 'jeal'], cGive: ['A', 'give'], aShaky: ['B', 'sway'], aCaught: ['B', 'caught'] };
  function hscene(ep, c) {
    const m = HMAP[ep]; if (!c || !m || !c.cast) return;
    const who = c.cast[m[0]], L = who && FM.HEARTSCENE && FM.HEARTSCENE[who.castId] && FM.HEARTSCENE[who.castId][m[1]]; if (!L) return;
    const out = [];
    for (let l of L) {
      if (l.startsWith('! ')) { out.push({ filter: 'night' }); l = l.slice(2); }
      if (l[0] === '_') { out.push({ silence: +l.slice(1) || 1600 }); continue; }
      const k = l[0], t = l.slice(2);
      if (k === 'N') out.push({ narr: t, who: '' });
      else if (k === 'T') out.push({ say: m[0], text: t, bubble: 'thought' });
      else if (k === 'a') out.push({ say: m[0], text: t, bubble: 'small' });
      else if (k === 'A') out.push({ say: m[0], text: t });
    }
    if (out.some(b => b.filter)) out.push({ filter: null });
    const bs = c.beats; let at;
    if (ep === 'aCaught') at = Math.min(1, bs.length);
    else { at = bs.findIndex(b => b.choice); if (at < 0) { at = bs.length; while (at > 0 && !bs[at - 1].outcome) at--; at = at > 0 ? at - 1 : bs.length; } }
    bs.splice(at, 0, ...out);
  }
  HR.hscene = hscene;
  const RESKIND = { cConf: ['cConf', 'watch'], cExpose: ['cExpose', 'watch'], aSaw: ['aSaw', 'ignore'], plSus: ['plSus', 'dodge'], plCaught: ['plCaught', 'excuse'] };
  const MINE = { pLetter: 1, pHope: 1, aSaw: 1, plSus: 1, plCaught: 1 };
  function runQ(force) {
    const x = st(); if (!x.q.length) return false;
    for (let i = 0; i < x.q.length; i++) {
      const it = x.q[i]; if (!force && (day() < it.at || (it.h && hour() < it.h))) continue;
      if (!force && !MINE[it.ep] && x.epDay && x.epDay.d === day() && x.epDay.n >= HR.PER_DAY) return false;
      const d = it.d;
      // 등장인물이 깨어 있어야 (플레이어 회차는 바로)
      const ids = [d.v, d.t, d.a, d.b, d.pt, d.l, d.f].filter(isV);
      if (!force && !MINE[it.ep] && ids.some(id => !awake(byId(id)))) continue;
      x.q.splice(i, 1);
      let c = null; try { c = EP[it.ep](d); } catch (e) { console.error('heart ep', it.ep, e); } try { hscene(it.ep, c); } catch (e) {}
      if (!c) return true;
      const rk = RESKIND[it.ep];
      if (play(c, rk && rk[0], d, rk && rk[1])) { if (!MINE[it.ep]) { x.epDay = x.epDay && x.epDay.d === day() ? x.epDay : { d: day(), n: 0 }; x.epDay.n++; } }
      else if ((it.tries = (it.tries || 0) + 1) < 6) x.q.push(it);
      return true;
    }
    return false;
  }
  HR.runQ = runQ;

  // ---------------------------------------------------------
  // 시계
  // ---------------------------------------------------------
  FM.bus.on('hour', () => {
    try {
      const x = st(); if (!x || day() < 2) return;
      const h = hour();
      if (h >= 8 && x.day !== day()) {
        x.day = day();
        crushForm(); crushDaily(); playerCrushDaily(); affairForm();
        // 바람 진행: 흔들림 → 밀회
        for (const f of x.af) if (!f.over && f.st === 0 && day() > f.since) f.st = 1;
        // 들킨 채 버티기 → 다음 바람은 무조건 이별
      }
      // 기본값으로 정리 (2일 지난 선택)
      for (let i = x.pend.length - 1; i >= 0; i--) { const p = x.pend[i]; if (day() - p.at >= 2) { x.pend.splice(i, 1); try { RES[p.kind](p.data, p.def); } catch (e) { console.error('heart def', e); } } }
      playerAffairCheck();
      if (h >= 20 && h <= 23) for (const f of x.af) if (!f.over && f.st >= 1 && day() >= f.next && chance(0.6)) { if (tryst(f)) break; }
      if (h >= 9 && h <= 21) runQ();
    } catch (e) { console.error('heart', e); }
  });

  // 연애 줄기의 실연 드라마와 겹치지 않게
  // (FM.Fate 쪽 heartbreak는 짝사랑 중인 주민을 건너뜀)


  // 신의 툴
  if (FM.Vig && FM.Vig.KINDS) {
    Object.assign(FM.Vig.KINDS, { hrCrush: '💘 짝사랑 하나 만들기', hrNext: '💘 짝사랑 · 바람 다음 회차 바로 보기', hrAffair: '🤫 바람 하나 만들기', hrExpose: '💥 바람 들키게 하기' });
    const oRun = FM.Vig.run;
    FM.Vig.run = function (kind) {
      const x = st();
      const pairFor = (needPartner) => {
        for (const v of adults().sort(() => Math.random() - 0.5)) {
          if (x.cr[v.id] || affairOf(v.id) || Soc.partnerOf(v.id) === P) continue;
          if (needPartner ? !Soc.partnerOf(v.id) : (Soc.partnerOf(v.id) || inFate(v.id))) continue;
          const o = adults().find(o => o !== v && o.id !== Soc.partnerOf(v.id) && Soc.genderOf(o.id) !== Soc.genderOf(v.id) && !(Soc.family && Soc.family(v.id, o.id)) && !affairOf(o.id) && story(v, o) >= 0);
          if (o) return [v, o];
        }
        return null;
      };
      if (kind === 'hrCrush') { const p = pairFor(false); if (!p) return FM.UI.toast('짝사랑할 주민이 없어요'); Soc.addFriend(p[0].id, p[1].id, 45, 0); startCrush(p[0], p[1], 'god'); return FM.UI.toast(J(`💘 ${p[0].name} → ${p[1].name}`)); }
      if (kind === 'hrAffair') {
        let p = pairFor(true);
        if (!p) { const q = pairFor(false); if (!q) return FM.UI.toast('주민이 없어요'); const r = Soc.rel(q[0].id, q[1].id); r.status = 'DATING'; r.since = day(); const o = adults().find(o => o !== q[0] && o !== q[1] && Soc.genderOf(o.id) === Soc.genderOf(q[1].id) && !Soc.partnerOf(o.id)); if (!o) return FM.UI.toast('상대가 없어요'); p = [q[0], o]; }
        Soc.addFriend(p[0].id, p[1].id, 60, 0); startAffair(p[0], p[1]); return FM.UI.toast(J(`🤫 ${p[0].name} ↔ ${p[1].name}`));
      }
      if (kind === 'hrExpose') { const f = x.af.find(q => !q.over); if (!f) return FM.UI.toast('진행 중인 바람이 없어요'); f.exposed = 0; expose(f, null); }
      if (kind === 'hrNext' || kind === 'hrExpose') {
        if (!x.q.length) { const c = Object.entries(x.cr)[0]; if (c) queue('cConf', { v: c[0], t: c[1].t }); }
        if (!x.q.length) return FM.UI.toast('대기 중인 회차가 없어요');
        for (const it of x.q) { const d = it.d; for (const id of [d.v, d.t, d.a, d.b, d.pt, d.l, d.f].filter(isV)) { const v = byId(id); v.act = null; v.sceneId = null; } }
        return FM.Cut.manual(() => runQ(true));
      }
      return oRun.apply(this, arguments);
    };
  }
})();
