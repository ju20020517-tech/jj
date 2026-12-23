/* =========================================================
 *  💞 연애 줄기 — 관계 수치 + 스토리 인연 (스토리 바이블 「연애·결혼」 · 「주민 관계」)
 *   · 추첨 없음. 주민끼리 실제로 친해진 만큼(관계 수치) + 스토리상 끌리는 사이(후보표)로 이어져요
 *       스토리 후보끼리: 관계 수치 40↑부터 썸이 생길 수 있고, 높을수록 · 후보 비중이 클수록 잘 생겨요
 *       후보가 아닌 사이: 관계 수치 70↑이면 드물게 새 인연이 생겨요
 *       스토리 후보끼리는 만날 때마다 조금 더 가까워져요 (끌림)
 *   · 소개 · 소개팅 · 오작교 ↑ / 이간질 · 헛소문 ↓
 *   · 🔒 잠긴 짝: 비밀 연쇄가 풀려야 열리고, 열리면 가장 강한 인연으로
 *   · 플레이어와 연애 중인 주민은 빠지고, 진행 중인 기류는 멈춰요
 *   · 공통 9단계: 썸 → 고백 → 첫 데이트 → 연애 일상 3편 → 질투 → 위기 → (커플 특수편) → 청혼 → 결혼식 → 신혼·부부 일상(반복)
 *   · 위기를 두 번 못 넘기면 이별 · 이혼, 다른 후보에겐 실연 드라마 「접은 마음」
 *   · 플레이어의 연인에게도 같은 줄기 (첫 데이트 · 연애 일상 · 질투 · 위기)
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM, Sim = FM.Sim, Soc = FM.Soc;
  if (!Sim || !Soc || !FM.ROMDATA) return;
  const RD = FM.ROMDATA, SP = FM.ROMSPECIAL || {};
  const P = 'P';
  const S = () => Sim.get();
  const day = () => Sim.time.day(), hour = () => Sim.time.hour();
  const pick = a => a[(Math.random() * a.length) | 0];
  const chance = p => Math.random() < p;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const key = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
  const byId = id => Sim.byId(id);
  const relRO = (a, b) => S().rel[key(a, b)] || null;
  const fpOf = (a, b) => (relRO(a, b) || {}).friendship_point || 0;
  const toast = t => FM.bus.emit('toast', t);
  const J = t => (FM.josa ? FM.josa(t) : t);
  const by = (v, m) => { const tags = FM.Rel ? FM.Rel.tagsOf(v) : []; for (const t of tags) if (m[t]) return m[t]; return m._; };
  const awake = v => v && !(v.act && v.act.id === 'sleep') && !(v.status && v.status.hospital) && !v.sceneId && !v.away;
  const FA = (FM.Fate = {});
  FA.PER_DAY = 3;          // 하루 연애 회차 수
  FA.NEW_PER_DAY = 1;      // 하루에 새로 생기는 썸
  FA.ACTIVE_MAX = 8;       // 동시에 진행 중인 커플 수 (결혼한 부부 제외)
  FA.SPARK_FP = 40;        // 스토리 후보끼리 썸이 생길 수 있는 관계 수치
  FA.FREE_FP = 70;         // 후보가 아닌 사이에 새 인연이 생기는 관계 수치

  function st() {
    const s = S(); if (!s) return null;
    return s.fate || (s.fate = { pairs: {}, mod: {}, pl: {}, cool: {}, hb: {}, spark: 0 });
  }
  FA.state = st;

  // ---------------------------------------------------------
  // 🔒 잠금
  // ---------------------------------------------------------
  const lockOpen = L => !L || !!(FM.Note && FM.Note.CHAINS && FM.Note.CHAINS[L] && FM.Note.chainState(L) && FM.Note.chainState(L).done);
  FA.lockOpen = lockOpen;

  // 스토리 인연의 세기 (후보표): 0 = 후보 아님, -1 = 잠김
  function story(v, o) {
    let w = 0;
    for (const [x, y] of [[v, o], [o, v]]) {
      const d = RD[x.castId]; if (!d) continue;
      const c = d.c.find(e => e[0] === y.castId); if (!c) continue;
      if (c[2]) { if (!lockOpen(c[2])) return -1; w = Math.max(w, 50); }
      else w = Math.max(w, c[1]);
    }
    return w;
  }
  FA.story = story;
  const busy = id => {
    const x = st();
    if (Soc.partnerOf(id)) return true;
    return Object.values(x.pairs).some(p => !p.over && (p.a === id || p.b === id));
  };
  const eligible = (v, o) => v !== o && RD[v.castId] && RD[o.castId] && !busy(v.id) && !busy(o.id)
    && Soc.genderOf(v.id) !== Soc.genderOf(o.id) && !(Soc.family && Soc.family(v.id, o.id));

  // ---------------------------------------------------------
  // 💭 썸이 생기는 순간 (하루 한 번 확인)
  // ---------------------------------------------------------
  function chanceOf(v, o) {
    const x = st(), k = key(v.id, o.id);
    if ((x.cool[k] || 0) > day()) return 0;
    const fp = fpOf(v.id, o.id), sw = story(v, o), mod = x.mod[k] || 0;
    if (sw < 0) return 0;
    if (sw > 0) {
      if (fp < FA.SPARK_FP - Math.max(0, mod) / 2) return 0;
      return clamp(sw / 100 * 0.35 * clamp((fp - 40) / 30 + 0.4, 0.3, 1.5) + mod / 250, 0, 0.6);
    }
    if (fp < FA.FREE_FP) return 0;
    const c = FM.Rel ? FM.Rel.compat(v, o) : 0;
    return clamp(0.04 * (1 + c / 4) + mod / 300, 0, 0.2);
  }
  FA.chanceOf = chanceOf;
  function candidates() {
    const vs = S().villagers.filter(v => !v.child && RD[v.castId]), out = [];
    for (let i = 0; i < vs.length; i++) for (let j = i + 1; j < vs.length; j++) {
      const v = vs[i], o = vs[j]; if (!eligible(v, o)) continue;
      const p = chanceOf(v, o); if (p > 0) out.push([v, o, p]);
    }
    return out.sort((a, b) => b[2] - a[2]);
  }
  FA.candidates = candidates;
  function begin(v, o) {
    const x = st();
    x.pairs[key(v.id, o.id)] = { a: v.id, b: o.id, st: 0, next: day() + 1, since: day(), fail: 0, mfail: 0, n: 0, story: story(v, o) > 0 };
  }
  function spark(force) {
    const x = st(); if (!x) return [];
    if (!force && x.spark === day()) return [];
    x.spark = day();
    const active = Object.values(x.pairs).filter(p => !p.over && p.st < 11).length;
    if (!force && active >= FA.ACTIVE_MAX) return [];
    const made = [];
    for (const [v, o, p] of candidates()) {
      if (made.length >= FA.NEW_PER_DAY) break;
      if (made.some(([a, b]) => [a, b].includes(v) || [a, b].includes(o))) continue;
      if (!force && !chance(p)) continue;
      begin(v, o); made.push([v, o]);
    }
    return made;
  }
  FA.spark = spark;
  // 짝사랑 고백 성공 · 바람 끝의 새 연애 → 바로 연애 (첫 데이트부터)
  FA.startDating = (v, o) => {
    const x = st();
    for (const p of Object.values(x.pairs)) if (!p.over && p.st < 2 && [p.a, p.b].some(id => id === v.id || id === o.id)) p.over = 'other';
    begin(v, o); const p = x.pairs[key(v.id, o.id)];
    p.st = 2; p.lead = v.id; p.next = day() + 1;
    setDating(v, o); heartbreak(p);
    return p;
  };

  // 스토리 후보끼리는 만날 때마다 조금 더 끌려요
  FM.bus.on('rxMeet', e => {
    try {
      if (!e || ['argue', 'avoid'].includes(e.kind) || (e.kind === 'tease' && !e.good)) return;
      const v = byId(e.a), o = byId(e.b); if (!v || !o || Soc.genderOf(v.id) === Soc.genderOf(o.id)) return;
      const sw = story(v, o); if (sw <= 0) return;
      Soc.addFriend(v.id, o.id, Math.round(sw / 20), 0.5, '끌림');
    } catch (er) { /* */ }
  });

  // 플레이어 행동이 확률을 움직임
  const UP = { '소개팅': 10, '오작교 공작': 12, '플레이어의 한마디': 6, '플레이어의 확신': 8, '데이트 약속': 6, '결혼 부추김': 6 };
  const oRom = Soc.addRomance;
  Soc.addRomance = function (a, b, n, why) {
    try { if (a !== P && b !== P && UP[why]) { const x = st(); const k = key(a, b); x.mod[k] = Math.min(40, (x.mod[k] || 0) + UP[why]); } } catch (e) { /* */ }
    return oRom.apply(this, arguments);
  };
  const oAdd = Soc.addFriend;
  Soc.addFriend = function (a, b, dfp, dtr, why) {
    try {
      if (a !== P && b !== P && why) {
        const x = st(); const k = key(a, b);
        if (why === '플레이어의 소개') x.mod[k] = Math.min(40, (x.mod[k] || 0) + 5);
        if (/이간질|헛소문/.test(why)) x.mod[k] = Math.max(-40, (x.mod[k] || 0) - 12);
      }
    } catch (e) { /* */ }
    return oAdd.apply(this, arguments);
  };
  // 주민끼리 연애는 인연 추첨으로 이어진 짝만 (예전 무작위 연애 막기)
  Soc.romGate = (a, b) => {
    const x = st(); if (!x) return true;
    const r = relRO(a, b);
    if (r && ['DATING', 'ENGAGED', 'MARRIED'].includes(r.status)) return true;
    const p = x.pairs[key(a, b)];
    return !!(p && !p.over && p.st >= 2);
  };
  const oReady = Soc.marriageReady;
  Soc.marriageReady = function (a, b) {
    const x = st();
    if (a !== P && b !== P && x && x.pairs[key(a, b)]) return false;   // 청혼은 연애 줄기가 정함
    return oReady.apply(this, arguments);
  };

  // ---------------------------------------------------------
  // 🎬 회차 만들기
  // ---------------------------------------------------------
  const D = v => (v && RD[v.castId]) || null;
  const end = (title, line) => ({ outcome: 'next', endText: [title, line] });
  const ACCEPT = { 까칠: '…늦었어. 그래도, 응.', 조용: '(고개를 끄덕인다) …응.', 활발: '헐, 진짜?! 응! 응응응!', 허세: '뭐, 내가 거절할 이유는 없지.', 다정: '나도. 나도 좋아해.', 감성: '…이 순간, 평생 기억할게.', 엉뚱: '좋아! 근데 왜 이제 말해?', 성실: '네. 진지하게 받을게요.', _: '…응. 나도.' };
  const REJECT = { 까칠: '미안. 그런 마음은 아니야.', 다정: '…고마워. 근데 미안해. 친구로 있어 줄래?', 활발: '어… 어?! 미안! 난 그런 줄 몰랐어!', _: '…미안해. 아직은 아니야.' };
  function lead(p) { const a = byId(p.a), b = byId(p.b); return chance(0.5) ? [a, b] : [b, a]; }
  // 주민별 장면 (romscene*.js) — 회차 핵심 대사 바로 앞에 끼움
  const SC_KEY = { '고백': 'conf', '첫 데이트': 'date', '연애 일상': 'daily', '질투': 'jeal', '위기': 'crisis', '부부 위기': 'crisis', '청혼': 'prop', '결혼식': 'wed', '신혼': 'newly' };
  function scene(ep, c) {
    const f = SC_KEY[ep], C = c.cast || {}, A = C.A; if (!f || !A || !FM.ROMSCENE) return;
    const ls = (FM.ROMSCENE[A.castId] || {})[f]; if (!ls || !ls.length) return;
    const nm = k => (C[k] ? (C[k].id === P ? '나' : C[k].name) : '');
    const fill = t => J(t.replace(/\{([AB])\}/g, (_, k) => nm(k)));
    const bs = ls.map(x => {
      if (x[0] === '_') return { silence: +x.slice(1) || 1800 };
      const m = /^([NABab]):(.*)$/s.exec(x); if (!m) return null;
      if (m[1] === 'N') return { narr: fill(m[2]), who: '내레이션' };
      const R = m[1].toUpperCase(); if (!C[R]) return null;
      return m[1] === R ? { say: R, text: fill(m[2]) } : { say: R, text: fill(m[2]), bubble: 'small' };
    }).filter(Boolean);
    const d = RD[A.castId] || {}, key = d[f] && d[f][f === 'prop' || f === 'date' ? 2 : 1];
    let i = key ? c.beats.findIndex(b => b.say === 'A' && b.text === key) : -1;
    if (i < 0) i = c.beats.findIndex(b => b.choice);
    if (i < 0) i = c.beats.findIndex(b => b.outcome);
    if (i < 0) i = c.beats.length;
    c.beats.splice(i, 0, ...bs);
  }
  function wrap(p, ep, c) {
    c.dkind = 'romance'; c.theme = c.theme || 'chain';
    c.epLabel = c.epLabel || `연애 · ${ep}`;
    try { scene(ep, c); } catch (e) { /* 장면 없이 */ }
    return c;
  }
  const EP = {
    some(p) {
      const [A, B] = lead(p), d = D(A);
      return wrap(p, '썸', { cast: { A, B }, place: d.date[1], sub: '썸', bgm: 'calm', beats: [
        { narr: `요즘 ${A.name}와(과) ${B.name}, 이상하게 같은 시간에 같은 곳에 있어요.`, who: '내레이션', icon: '💭', shot: ['wide'] },
        { say: 'A', text: by(A, { 까칠: '…또 너야? 우연이네.', 허세: '또 만났네? 운명인가 봐~ 농담이야.', 조용: '…아, 안녕.', 활발: '어! 또 만났다! 우리 오늘 세 번째야!', _: '어, 또 만났네.' }) },
        { say: 'B', text: by(B, { 까칠: '우연 맞아. …아마.', 다정: '그러게. 근데 나 이거 좋아.', 엉뚱: '우리 그럼 내일 몇 시에 우연히 만날까?', _: '그러게, 신기하다.' }) },
        { silence: 1600 },
        { say: 'A', text: J(`${d.daily[0]}… 아니, 아무것도 아니야.`), bubble: 'small' },
        { emo: 'B', e: '💗' },
        end('💭 썸', J(`${A.name}와(과) ${B.name} 사이에 둘만 아는 버릇이 생겼어요.`)),
      ] });
    },
    conf(p) {
      const [A, B] = lead(p), d = D(A);
      const fp = fpOf(A.id, B.id), base = clamp(0.62 + fp / 250 + (st().mod[key(A.id, B.id)] || 0) / 120, 0.25, 0.92);
      const roll = Math.random(), ok = { watch: roll < base, cheer: roll < base + 0.12 };
      const res = k => ok[k] ? [{ say: 'B', text: by(B, ACCEPT) }, { emo: 'A', e: '🥹' }]
        : [{ silence: 2000 }, { say: 'B', text: by(B, REJECT) }, { say: 'A', text: '…응. 없던 일로 해 줘.', bubble: 'small' }];
      p.lead = A.id;
      return wrap(p, '고백', { cast: { A, B }, place: d.date[1], sub: d.conf[0], bgm: 'piano', ok, def: 'watch', beats: [
        { narr: J(`${A.name}이(가) 하루 종일 뭔가를 만지작거리고 있어요.`), who: '내레이션', icon: '💌', shot: ['wide'] },
        { say: 'A', text: '저기… 잠깐 시간 돼?', bubble: 'small' },
        { say: 'B', text: '응? 무슨 일인데?' },
        { say: 'A', text: d.conf[1] },
        { silence: 2400 },
        { choice: { id: 'c', title: '멀리서 보고 있어요', opts: [{ v: 'cheer', label: '💪 (속으로) 힘내!' }, { v: 'watch', label: '🤐 조용히 지켜본다' }] }, then: { cheer: res('cheer'), watch: res('watch') } },
        end(`💌 ${d.conf[0]}`, '두 사람의 대답은…'),
      ] });
    },
    date(p) {
      const A = byId(p.lead) || byId(p.a), B = byId(A.id === p.a ? p.b : p.a), d = D(A);
      return wrap(p, '첫 데이트', { cast: { A, B }, place: d.date[1], sub: d.date[0], bgm: 'calm', beats: [
        { narr: '첫 데이트. 장소는 그 사람이 진짜 좋아하는 곳.', who: '내레이션', icon: '🌷', shot: ['wide'] },
        { say: 'A', text: d.date[2] },
        { say: 'B', text: by(B, { 까칠: '…생각보다 괜찮네. 생각보다.', 다정: '여기, 너랑 오니까 더 좋다.', 엉뚱: '여기 매일 오자! 아니 매시간!', 조용: '…좋다. 조용해서.', _: '너 이런 데 좋아하는구나. 몰랐어.' }) },
        { silence: 1500 },
        { say: 'A', text: '다음에도… 같이 올래?', bubble: 'small' },
        end(`🌷 ${d.date[0]}`, J(`${A.name}와(과) ${B.name}의 첫 데이트.`)),
      ] });
    },
    daily(p) {
      const n = p.n || 0; const A = byId(n % 2 ? p.b : p.a), B = byId(n % 2 ? p.a : p.b), d = D(A);
      const t = n < 2 ? d.daily : ['같이 장보기', '이거 두 개 사자. 하나는 네 거, 하나는 내 거.'];
      return wrap(p, '연애 일상', { cast: { A, B }, sub: t[0], bgm: 'calm', beats: [
        { say: 'A', text: t[1] },
        { say: 'B', text: by(B, { 까칠: '…알았어. 이번만이야.', 다정: '응, 좋아.', 허세: '역시 나 없으면 안 되지?', 엉뚱: 'ㅋㅋ 너 진짜 웃기다', _: '그래, 그러자.' }) },
        { emo: 'A', e: '😊' },
        end(`☕ ${t[0]}`, '사귀니까 보이는 새 얼굴.'),
      ] });
    },
    jeal(p) {
      const [X, Y] = lead(p), d = D(X);
      const T = S().villagers.filter(o => !o.child && o.id !== X.id && o.id !== Y.id).sort((m, n) => fpOf(Y.id, n.id) - fpOf(Y.id, m.id))[0];
      const cast = { A: X, B: Y }; if (T) cast.C = T;
      return wrap(p, '질투', { cast, sub: '질투', bgm: 'calm', beats: [
        T ? { narr: J(`${Y.name}이(가) ${T.name}와(과) 웃고 있는 걸, ${X.name}이(가) 봤어요.`), who: '내레이션', icon: '👀', shot: ['wide'] } : { narr: J(`${Y.name}이(가) 요즘 바빠서, ${X.name}이(가) 서운해요.`), who: '내레이션', icon: '👀' },
        { narr: J(`${X.name}은(는) ${d.jeal[0].replace(/요$/, '')}…`), who: '내레이션', icon: '😤' },
        { say: 'A', text: d.jeal[1] },
        { say: 'B', text: by(Y, { 까칠: '…너 지금 질투해?', 다정: '혹시 서운했어? 미안, 몰랐어.', 엉뚱: '헐 너 질투하는 거 귀엽다', _: '왜 그래, 무슨 일 있어?' }) },
        { say: 'A', text: '…아니거든.', bubble: 'small' },
        end('😤 질투', J(`${X.name}의 질투하는 방식을 알게 됐어요.`)),
      ] });
    },
    crisis(p, married) {
      const [X, Y] = lead(p), d = D(X);
      const fp = fpOf(X.id, Y.id), base = clamp(0.5 + fp / 250 - (married ? (p.mfail || 0) * 0.1 : (p.fail || 0) * 0.1), 0.2, 0.9);
      const roll = Math.random();
      const ok = { talk: roll < base + 0.15, X: roll < base - 0.05, Y: roll < base - 0.05, none: roll < base };
      const good = [{ silence: 1600 }, { say: 'B', text: '…나도 미안해. 그래도 너랑 있고 싶어.' }, { emo: 'A', e: '🥹' }];
      const bad = [{ say: 'B', text: '…오늘은 그만하자.' }, { zoomOut: 'A', t: 2400 }];
      const tt = married ? `부부 위기 · ${d.crisis[0]}` : d.crisis[0];
      return wrap(p, married ? '부부 위기' : '위기', { cast: { A: X, B: Y }, sub: tt, bgm: 'rain', ok, def: 'none', who: [X.id, Y.id], beats: [
        { weather: 'cloud' },
        { narr: '그 사람의 약점이, 연애를 흔들어요.', who: '내레이션', icon: '🌧️', shot: ['wide'] },
        { say: 'A', text: d.crisis[1] },
        { say: 'B', text: by(Y, { 까칠: '그걸 왜 이제 말해?', 다정: '…왜 혼자 참았어.', 허세: '하, 나만 몰랐네.', _: '…그랬구나.' }) },
        { silence: 2200 },
        { choice: { id: 'c', title: '두 사람 사이에서', opts: [{ v: 'talk', label: '🕊️ 둘이 끝까지 얘기하게 자리를 비켜 준다' }, { v: 'X', label: `🫂 ${X.name} 편을 들어 준다` }, { v: 'Y', label: `🫂 ${Y.name} 편을 들어 준다` }] },
          then: { talk: ok.talk ? good : bad, X: ok.X ? good : bad, Y: ok.Y ? good : bad } },
        { weather: null },
        end(`🌧️ ${tt}`, '이 위기를 넘겼을까요?'),
      ] });
    },
    special(p) {
      const sp = SP[[byId(p.a).castId, byId(p.b).castId].sort().join('|')];
      if (!sp) return null;
      const ids = [byId(p.a), byId(p.b)].sort((m, n) => (m.castId < n.castId ? -1 : 1));
      const A = ids[0], B = ids[1];
      return wrap(p, '특별편', { cast: { A, B }, place: sp[1], sub: sp[0], bgm: 'piano', beats: sp[2].map(([k, t]) => k === 'narr' ? { narr: t, who: '내레이션', icon: '✨' } : { say: k, text: t }).concat([end(`✨ ${sp[0]}`, J(`${A.name}와(과) ${B.name}만의 이야기.`))]) });
    },
    prop(p) {
      const [A, B] = lead(p), d = D(A);
      return wrap(p, '청혼', { cast: { A, B }, place: d.prop[1], sub: d.prop[0], bgm: 'piano', beats: [
        { narr: J(`${A.name}이(가) 며칠째 무언가를 준비했어요.`), who: '내레이션', icon: '💍', shot: ['wide'] },
        { say: 'A', text: d.prop[2] },
        { silence: 2600 },
        { say: 'B', text: by(B, { 까칠: '…바보. 당연하지.', 다정: '응. 응…! (눈물)', 허세: '그럼, 나 말고 누가 받아.', 조용: '…네.', 활발: '응!!! 당연하지!!!', _: '…응. 좋아.' }) },
        { emo: 'A', e: '😭' },
        end(`💍 ${d.prop[0]}`, J(`${A.name}와(과) ${B.name}이(가) 약혼했어요. 곧 결혼식이에요.`)),
      ] });
    },
    wed(p) {
      const A = byId(p.a), B = byId(p.b), da = D(A), db = D(B);
      return wrap(p, '결혼식', { cast: { A, B }, place: 'cathedral', sub: da.wed[0], bgm: 'piano', beats: [
        { narr: J(`${da.wed[0]}. 섬 사람들이 모두 모였어요.`), who: '내레이션', icon: '💒', shot: ['wide'] },
        { say: 'A', text: da.wed[1] },
        { say: 'B', text: db.wed[1] },
        { emo: 'A', e: '💗' },
        end(`💒 ${da.wed[0]}`, J(`${A.name}와(과) ${B.name}, 부부가 됐어요.`)),
      ] });
    },
    newly(p) {
      const n = p.n || 0; const A = byId(n % 2 ? p.b : p.a), B = byId(n % 2 ? p.a : p.b), d = D(A);
      return wrap(p, '신혼', { cast: { A, B }, sub: d.newly[0], bgm: 'calm', beats: [
        { say: 'A', text: d.newly[1] },
        { say: 'B', text: by(B, { 까칠: '…그래. 맘대로 해.', 다정: '응, 좋아. 너랑이면 다.', 엉뚱: '그럼 나는 반대로 할래! 농담~', _: '그래, 그렇게 하자.' }) },
        end(`🏡 ${d.newly[0]}`, '결혼 뒤의 일상.'),
      ] });
    },
    breakup(p, married) {
      const A = byId(p.a), B = byId(p.b);
      return wrap(p, married ? '각자의 밤' : '없던 일로', { cast: { A, B }, sub: married ? '각자의 밤' : '없던 일로 해 줘', bgm: 'rain', beats: married ? [
        { narr: '별거, 그리고 이혼 서류.', who: '내레이션', icon: '📄', shot: ['wide'] },
        { split: ['A', 'B'], caps: ['같은 시각, 불 꺼진 거실', '같은 시각, 잠 못 드는 밤'], t: 3200 },
        { say: 'A', text: '…우리, 여기까지인가 봐.', bubble: 'small' },
        { say: 'B', text: '…응.', bubble: 'small' },
        end('📄 각자의 밤', J(`${A.name}와(과) ${B.name}이(가) 이혼했어요.`)),
      ] : [
        { say: 'A', text: '우리… 잠깐 멈추자.' },
        { silence: 2400 },
        { say: 'B', text: '…응. 없던 일로 하자. 그게 서로 편할 거야.' },
        end('💔 없던 일로 해 줘', J(`${A.name}와(과) ${B.name}이(가) 헤어졌어요.`)),
      ] });
    },
  };
  FA.EP = EP;

  // ---------------------------------------------------------
  // 진행
  // ---------------------------------------------------------
  // st: 0 썸 · 1 고백 · 2 첫 데이트 · 3~5 일상 · 6 질투 · 7 위기 · 8 특수편 · 9 청혼 · 10 결혼식 대기 · 11 부부
  const ORDER = ['some', 'conf', 'date', 'daily', 'daily', 'daily', 'jeal', 'crisis', 'special', 'prop', 'wedwait', 'newly'];
  function setDating(A, B) {
    const r = Soc.rel(A.id, B.id);
    r.status = 'DATING'; r.since = day(); r.lastDate = day(); r.dates = 1; r.boredom = 0; r.love_since = day();
    for (const [x, y] of [[A, B], [B, A]]) { const f = Soc.F(x.id, y.id); f.romance = Math.max(f.romance || 0, 65); }
    Sim.log('couple', `💕 ${A.name}와(과) ${B.name}이(가) 연인이 되었어요!`, [A.id, B.id], 3, { newsKind: 'couple' });
  }
  function apply(p, ep, results, pd) {
    const A = byId(p.a), B = byId(p.b); if (!A || !B) return;
    const x = st();
    p.pend = null;
    if (ep === 'conf') {
      const okOf = r => !!pd.ok[(r && r.c) || pd.def];
      if (okOf(results)) { setDating(byId(p.lead) || A, byId(p.lead) === B ? A : B); p.st = 2; heartbreak(p); }
      else { p.over = 'reject'; x.cool[key(p.a, p.b)] = day() + 14; const L = byId(p.lead) || A; L.depression = clamp((L.depression || 0) + 20, 0, 100); }
    } else if (ep === 'crisis') {
      const married = p.st >= 11;
      if (!!pd.ok[(results && results.c) || pd.def]) { Soc.addFriend(p.a, p.b, 8, 6, '위기를 넘김'); if (!married) p.st = 8; }
      else {
        Soc.addFriend(p.a, p.b, -10, -8, '위기');
        if (married) p.mfail = (p.mfail || 0) + 1; else p.fail = (p.fail || 0) + 1;
        if ((married ? p.mfail : p.fail) >= 2) p.breakNext = true;
      }
      const ch = results && results.c;
      if (ch === 'X' || ch === 'Y') { const side = pd.who[ch === 'X' ? 0 : 1], other = pd.who[ch === 'X' ? 1 : 0]; Soc.addFriend(side, P, 4, 3, '편들어 줌'); Soc.addFriend(other, P, -4, -3, '편 안 들어 줌'); }
    }
  }
  FA.apply = apply;
  function heartbreak(p) {
    const x = st(); if (x.hb[key(p.a, p.b)]) return; x.hb[key(p.a, p.b)] = day();
    const A = byId(p.a), B = byId(p.b);
    const W = S().villagers.filter(w => !w.child && w !== A && w !== B && RD[w.castId] && !busy(w.id) && !(FM.Heart && FM.Heart.crushOn(w.id)) && RD[w.castId].c.some(c => (c[0] === A.castId || c[0] === B.castId) && c[1] >= 20))[0];
    if (!W) return;
    const T = RD[W.castId].c.some(c => c[0] === A.castId) ? A : B;
    W.depression = clamp((W.depression || 0) + 12, 0, 100);
    later.push({ at: day() + 1, c: { cast: { A: W }, place: 'breakwater', dkind: 'romance', theme: 'chain', sub: '접은 마음', epLabel: '연애 · 실연', bgm: 'piano', beats: [
      { narr: J(`${T.name}의 연애 소식을, ${W.name}도 들었어요.`), who: '내레이션', icon: '🍂', shot: ['wide'] },
      { say: 'A', text: '…그래. 잘됐네.', bubble: 'small' },
      { silence: 2600 },
      { say: 'A', text: '축하해, 진심으로. …진짜야.' },
      end('🍂 접은 마음', J(`${W.name}은(는) 말하지 못한 마음을 접었어요.`)),
    ] } });
  }
  const later = [];
  function play(c) { if (!c || !FM.Cut) return false; return FM.Cut.enqueue(c) !== false; }
  function step(p) {
    const A = byId(p.a), B = byId(p.b);
    if (!A || !B || A.child || B.child) { p.over = 'gone'; return; }
    const r = relRO(p.a, p.b) || {};
    // 플레이어와 연애를 시작하면 기류는 '흔들림'에서 멈춤
    if (Soc.partnerOf(p.a) === P || Soc.partnerOf(p.b) === P) { if (p.st < 2) p.over = 'player'; return; }
    if (p.st >= 2 && r.status === 'EX') { p.over = 'ex'; return; }
    if (p.pend) { if (day() - p.pend.at >= 2) apply(p, p.pend.ep, null, p.pend); return; }
    if (day() < p.next || !awake(A) || !awake(B)) return;
    { const x = st(); if (!FA.manual && x.epDay && x.epDay.d === day() && x.epDay.n >= FA.PER_DAY) return; }
    if (p.breakNext) {
      const married = r.status === 'MARRIED';
      if (play(EP.breakup(p, married))) { p.over = married ? 'divorce' : 'breakup'; Soc.doBreakup(Soc.rel(p.a, p.b), 'FATE_CRISIS'); }
      return;
    }
    let ep = ORDER[Math.min(p.st, ORDER.length - 1)];
    if (ep === 'special' && !EP.special(p)) { p.st++; ep = ORDER[p.st]; }
    if (ep === 'wedwait') {
      if (r.status === 'MARRIED') { if (play(EP.wed(p))) { p.st = 11; p.next = day() + 2; p.n = 0; } }
      else if (r.status !== 'ENGAGED') { Soc.engage(p.a, p.b, 'fate'); }
      return;
    }
    // 부부: 일상 2편마다 위기 한 번
    if (ep === 'newly' && (p.n || 0) % 3 === 2) ep = 'crisis';
    const c = EP[ep](p, p.st >= 11); if (!c) { p.st++; return; }
    const token = Math.random();
    const pd = c.ok ? { ep, at: day(), t: token, ok: c.ok, def: c.def, who: c.who || [p.a, p.b] } : null;
    if (pd) { const o = c.resolve; c.resolve = res => { if (p.pend && p.pend.t === token) apply(p, ep, res, p.pend); if (o) o(res); }; p.pend = pd; }
    if (!play(c)) { if (pd && p.pend === pd) p.pend = null; return; }
    const x = st(); x.epDay = x.epDay && x.epDay.d === day() ? x.epDay : { d: day(), n: 0 }; x.epDay.n++;
    const gap = { some: 1, conf: 1, date: 2, daily: 2, jeal: 2, crisis: 2, special: 1, prop: 1, newly: 4 }[ep] || 2;
    p.next = day() + gap;
    if (ep === 'daily' || ep === 'newly') p.n = (p.n || 0) + 1;
    if (ep === 'crisis' && p.st >= 11) p.n = (p.n || 0) + 1;
    if (ep === 'prop') { Soc.engage(p.a, p.b, 'fate'); p.st = 10; return; }
    if (ep !== 'conf' && ep !== 'crisis' && ep !== 'newly') p.st++;
  }

  // 플레이어의 연인에게도 같은 줄기 (첫 데이트 · 연애 일상 · 질투 · 위기)
  const PL = ['date', 'daily', 'daily', 'jeal', 'crisis', 'daily'];
  function stepPlayer() {
    const x = st(); const pid = Soc.partnerOf(P); if (!pid) return;
    const v = byId(pid); if (!v || !RD[v.castId] || !awake(v)) return;
    const q = x.pl[pid] || (x.pl[pid] = { k: 0, next: day() + 1 });
    if (q.k >= PL.length || day() < q.next) return;
    const me = S().player, d = D(v), ep = PL[q.k];
    let c = null;
    if (ep === 'date') c = { cast: { A: v, B: me }, place: d.date[1], sub: d.date[0], beats: [{ narr: '첫 데이트. 장소는 그 사람이 진짜 좋아하는 곳.', who: '내레이션', icon: '🌷', shot: ['wide'] }, { say: 'A', text: d.date[2] }, { say: 'B', text: '(…이런 데를 좋아하는구나.)', bubble: 'thought' }, { say: 'A', text: '다음에도… 같이 올래?', bubble: 'small' }, end(`🌷 ${d.date[0]}`, J(`${v.name}와(과)의 첫 데이트.`))] };
    else if (ep === 'daily') c = { cast: { A: v, B: me }, sub: q.k > 2 ? d.newly[0] : d.daily[0], beats: [{ say: 'A', text: q.k > 2 ? d.newly[1] : d.daily[1] }, { say: 'B', text: '(…사귀니까 보이는 얼굴이네.)', bubble: 'thought' }, { emo: 'A', e: '😊' }, end(`☕ ${q.k > 2 ? d.newly[0] : d.daily[0]}`, '사귀니까 보이는 새 얼굴.')] };
    else if (ep === 'jeal') c = { cast: { A: v, B: me }, sub: '질투', beats: [{ narr: J(`${v.name}이(가) ${d.jeal[0].replace(/요$/, '')}…`), who: '내레이션', icon: '😤' }, { say: 'A', text: d.jeal[1] }, { say: 'B', text: '(…지금 질투하는 거지?)', bubble: 'thought' }, end('😤 질투', J(`${v.name}의 질투하는 방식을 알게 됐어요.`))] };
    else if (ep === 'crisis') {
      const okR = Math.random() < clamp(0.5 + fpOf(v.id, P) / 200, 0.3, 0.95);
      c = { cast: { A: v, B: me }, sub: d.crisis[0], bgm: 'rain', beats: [{ weather: 'cloud' }, { say: 'A', text: d.crisis[1] }, { silence: 2000 },
        { choice: { id: 'c', title: '어떻게 할까?', opts: [{ v: 'listen', label: '💬 끝까지 들어 준다' }, { v: 'sorry', label: '🙏 내가 먼저 미안하다고 한다' }, { v: 'leave', label: '🚪 오늘은 혼자 있게 둔다' }] },
          then: { listen: [{ say: 'A', text: '…끝까지 들어 줬네. 이제 좀 숨이 쉬어져.' }], sorry: okR ? [{ say: 'A', text: '…너만 잘못한 거 아니야. 나도 미안해.' }] : [{ say: 'A', text: '미안하다고 하면 다야? …오늘은 그만하자.' }], leave: [{ say: 'A', text: '…가는구나. 응, 가.', bubble: 'small' }] } },
        { weather: null }, end(`🌧️ ${d.crisis[0]}`, '그 사람의 약점이 연애를 흔들었어요.')],
        resolve: r => { const k = r && r.c; Soc.addFriend(v.id, P, k === 'listen' ? 8 : k === 'sorry' ? (okR ? 6 : -4) : -6, k === 'listen' ? 6 : 0, '연애 위기'); } };
    }
    if (!c) return;
    c.dkind = 'romance'; c.theme = 'chain'; c.epLabel = '연애 · ' + (c.sub || ''); c.bgm = c.bgm || 'calm';
    try { scene(ep === 'date' ? '첫 데이트' : ep === 'jeal' ? '질투' : ep === 'crisis' ? '위기' : q.k > 2 ? '신혼' : '연애 일상', c); } catch (e) { /* 장면 없이 */ }
    if (play(c)) { q.k++; q.next = day() + 2; }
  }

  // 매시간 진행 (9~21시, 한 시간에 한 편)
  FM.bus.on('hour', () => {
    try {
      const x = st(); if (!x) return;
      if (day() >= (FM.UNLOCK ? FM.UNLOCK.fate : 8) && hour() >= 8 && x.spark !== day()) spark();   // 해금: 인연 추첨은 2주차부터
      const h = hour(); if (h < 9 || h > 21) return;
      for (let i = later.length - 1; i >= 0; i--) if (day() >= later[i].at && play(later[i].c)) later.splice(i, 1);
      const ps = Object.values(x.pairs).filter(p => !p.over).sort(() => Math.random() - 0.5);
      for (const p of ps) { const before = JSON.stringify([p.st, p.next, !!p.pend, p.over]); step(p); if (JSON.stringify([p.st, p.next, !!p.pend, p.over]) !== before && !p.over) break; }
      stepPlayer();
    } catch (e) { console.error('fate', e); }
  });

  // 신의 툴: 인연 추첨 바로 돌리기 · 다음 연애 회차 바로 보기
  if (FM.Vig && FM.Vig.KINDS) {
    FM.Vig.KINDS.fateDraw = '💭 지금 썸 탈 만한 두 사람 이어 주기';
    FM.Vig.KINDS.fateNext = '💞 인연 커플 다음 회차 바로 보기';
    const oRun = FM.Vig.run;
    FM.Vig.run = function (kind) {
      if (kind === 'fateDraw') { const m = spark(true); return FM.UI.toast(m.length ? `💭 썸 시작: ${m.map(([a, b]) => `${a.name}·${b.name}`).join(', ')}` : '💭 아직 이어질 만큼 가까운 두 사람이 없어요'); }
      if (kind === 'fateNext') {
        const x = st(); let p = Object.values(x.pairs).find(q => !q.over);
        if (!p) { const c0 = candidates()[0] || (() => { const vs = S().villagers.filter(v => !v.child && RD[v.castId]); for (const v of vs) for (const o of vs) if (eligible(v, o) && story(v, o) > 0) return [v, o]; return null; })(); if (c0) begin(c0[0], c0[1]); p = Object.values(x.pairs).find(q => !q.over); }
        if (!p) return FM.UI.toast('이어진 커플이 없어요');
        p.next = 0; p.pend = null; const A = byId(p.a), B = byId(p.b); for (const v of [A, B]) { v.act = null; v.sceneId = null; }
        FA.manual = true; try { return FM.Cut.manual(() => step(p)); } finally { FA.manual = false; }
      }
      return oRun.apply(this, arguments);
    };
  }
})();
