/* =========================================================
 *  👶 육아 v2 (스토리 바이블 「아기 성장」)
 *   · 태어나서 독립까지 15일: 영아 0~2 · 유아 3~5 · 어린이 6~10 · 사춘기 11~14 · 15일 독립
 *   · 기질(태어날 때 · 부모 성격 + 랜덤) × 육아 방식(행동이 쌓여 정해짐) × 섬 이모·삼촌(가장 많이 맡긴 사람)
 *   · 아이 머리 위에 지금 필요한 것 · 기질마다 다른 반응 · 부모 피로 · 그늘
 *   · 플레이어 아이: 성장 드라마 13편 → 독립 날 「아이가 쓴 편지」(선택이 문장으로 돌아옴)
 *   · 주민 부부 아이: 조건이 맞으면 생김 · 핵심 드라마 (좋은 소식 · 탄생 · 첫말 · 입학 · 진로 · 독립)
 *   · 특별 드라마: 두 개의 집 · 언니(형)가 되는 날 · 목도리 한 개 더 · 육아 의견 충돌 (엄마가 이상해는 우울 v2)
 *   · 수첩: 아이 페이지 = 육아 앨범 (키 재기 · 첫 순간 · 성장 드라마 컷)
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM, Sim = FM.Sim, Soc = FM.Soc, D = FM.D;
  if (!Sim || !Soc || !FM.KIDDATA || !FM.Cut) return;
  const KD = FM.KIDDATA;
  const P = 'P';
  const S = () => Sim.get();
  const pl = () => S().player;
  const day = () => Sim.time.day(), hour = () => Sim.time.hour();
  const pick = a => a[(Math.random() * a.length) | 0];
  const chance = p => Math.random() < p;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const key = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
  const byId = id => (id === P ? pl() : Sim.byId(id));
  const fpOf = (a, b) => ((S().rel[key(a, b)] || {}).friendship_point) || 0;
  const toast = t => FM.bus.emit('toast', t);
  const J = t => (FM.josa ? FM.josa(t) : t);
  const nm = id => (id === P ? pl().name || '나' : (byId(id) || {}).name || '누군가');
  const tagsOf = v => (v && v.id === P ? (pl().kidTags || ['다정']) : FM.Rel ? FM.Rel.tagsOf(v) : ['다정']);
  const gOf = id => (id === P ? pl().gender || 'F' : (Soc.genderOf ? Soc.genderOf(id) : 'F'));
  const role = id => (gOf(id) === 'M' ? '아빠' : '엄마');
  const end = (title, line) => ({ outcome: 'next', endText: [title, line] });
  const narr = (text, icon, shot) => ({ narr: text, who: '내레이션', icon: icon || '🧸', shot: shot ? [shot] : undefined });
  const say = (k, text, bubble) => (bubble ? { say: k, text, bubble } : { say: k, text });
  const adultsAll = () => S().villagers.filter(v => !v.child && !v.staff && !v.visitor && !(v.gGone));
  const byCast = c => S().villagers.find(v => v.castId === c && !v.gGone);
  const KS = (FM.Kids = {});
  KS.AGE = { TODDLER: 3, CHILD: 6, TEEN: 11, INDEP: 15 };
  // 15일 성장 (영아 3일 · 유아 3일 · 어린이~사춘기 9일)
  D.PARENT.babyDays = 3; D.PARENT.toddlerDays = 3; D.PARENT.afterDays = 1e9;   // 예전 "결혼 14일 + 만족도 80" 출산은 끔 (아래 새 조건)
  if (FM.Life) FM.Life.INDEP_DAY = 15;

  // ---------------------------------------------------------
  // 아이 상태
  // ---------------------------------------------------------
  const kids = () => S().villagers.filter(v => v.child);
  const ageOf = K => day() - (K.child.birthDay != null ? K.child.birthDay : day());
  const stg = K => (K.child.stage === 'CHILD' && ageOf(K) >= KS.AGE.TEEN ? 'TEEN' : K.child.stage);
  const parentsOf = K => ((K.child || K.grownUp || {}).parents || []).filter(id => id === P || byId(id));
  const mine = K => parentsOf(K).includes(P) || !!((K.child || K.grownUp || {}).k2 && (K.child || K.grownUp).k2.guard === P);
  function X(K) {
    const c = K.child || K.grownUp; if (!c) return null;
    // 예전 독립 처리가 먼저 돌아도 아이 기록을 잃지 않게 (저장에는 안 들어가는 사본)
    if (!c.k2 && K._k2) c.k2 = K._k2;
    if (!c.k2) {
      c.k2 = { tmp: null, ps: { warm: 0, free: 0, strict: 0, busy: 0 }, tal: { art: 0, music: 0, sport: 0, write: 0, craft: 0, nature: 0 }, care: {}, cnt: {}, last: null, hug: {}, praise: 0,
        need: null, needAt: 0, mem: {}, album: [], seen: {}, shade: 0, lullaby: 0, talker: {}, walker: {}, conf: 0, act: day(), h: 50 };
      c.k2.tmp = temperament(K);
      // 예전 아기 드라마 18편은 새 성장 드라마로 대체
      c.vig = c.vig || {};
      for (const k of ['nightCry', 'firstMilk', 'firstSmile', 'firstBath', 'firstRoll', 'firstSteps', 'firstWord', 'dolJabi', 'firstTooth', 'wallArt', 'tantrum', 'firstSchool', 'bike', 'recital', 'fever', 'letter', 'album', 'sendOff']) c.vig[k] = c.vig[k] || -1;
    }
    if (K.child && K._k2 !== c.k2) Object.defineProperty(K, '_k2', { value: c.k2, enumerable: false, writable: true, configurable: true });
    return c.k2;
  }
  KS.X = X;
  function temperament(K) {
    const w = { sun: 1, snail: 1, cat: 1, squirrel: 1, puppy: 1 };
    for (const id of parentsOf(K)) for (const t of tagsOf(byId(id))) for (const [k, n] of Object.entries(KD.TAG_TMP[t] || {})) w[k] += n;
    let s = 0; for (const k in w) s += w[k];
    let r = Math.random() * s; for (const k in w) { r -= w[k]; if (r <= 0) return k; }
    return 'sun';
  }
  const style = K => { const x = X(K); return Object.entries(x.ps).sort((a, b) => b[1] - a[1])[0][1] > 0 ? Object.entries(x.ps).sort((a, b) => b[1] - a[1])[0][0] : 'warm'; };
  const aunt = K => { const x = X(K); const ps = parentsOf(K); const e = Object.entries(x.care).filter(([id]) => !ps.includes(id) && byId(id)).sort((a, b) => b[1] - a[1])[0]; return e && e[1] >= 3 ? e[0] : null; };
  const talentTop = K => Object.entries(X(K).tal).sort((a, b) => b[1] - a[1]);
  KS.style = style; KS.aunt = aunt;
  const shaded = K => X(K).shade >= 5;
  // 이모·삼촌 버릇이 말투에 묻어남
  function kidSay(K, t) {
    const a = aunt(K), h = a && byId(a) && KD.AUNT[byId(a).castId];
    let s = t;
    if (h && chance(0.35)) s = h[2] + s;
    if (shaded(K) && chance(0.5)) s = '…' + s.replace(/!+/g, '.');
    return s;
  }
  KS.say = kidSay;

  // ---------------------------------------------------------
  // 육아 행동 (대화 선택지)
  // ---------------------------------------------------------
  const oOpts = Soc.talkOptions;
  Soc.talkOptions = function (v) {
    let O = oOpts.apply(this, arguments);
    try {
      if (!v || !v.child || !Array.isArray(O)) return O;
      const x = X(v), s = stg(v), my = mine(v);
      // 예전 육아 선택지(분유 · 교육 → 성격)는 새 행동으로 대체
      O = O.filter(o => !(typeof o.id === 'string' && o.id.startsWith('baby:')));
      const add = [];
      if (my) {
        for (const [k, a] of Object.entries(KD.ACT)) if (a[1].split(' ').includes(s)) add.push({ id: 'kd:' + k, label: a[0] + (x.need && (a[4] || '').split(' ').includes(x.need) ? ' ❗' : '') });
        add.push({ id: 'kd:entrust', label: '🤝 이모·삼촌에게 맡기기' });
      } else {
        add.push({ id: 'kd:visit', label: s === 'BABY' ? '🙈 까꿍 놀이' : s === 'TEEN' ? '💬 요즘 어때?' : '🧸 같이 놀기' });
        if (x.ask === day()) add.push({ id: 'kd:sit', label: '🍼 아이 봐주기 (부탁받음)' });
      }
      const bi = O.findIndex(o => o.id === 'bye');
      O.splice(bi < 0 ? O.length : bi, 0, ...add);
    } catch (e) { console.error('kids opts', e); }
    return O;
  };
  const oChoose = Soc.playerChoose;
  Soc.playerChoose = function (v, id, arg) {
    try {
      if (v && v.child && typeof id === 'string' && id.startsWith('kd:')) return act(v, id.slice(3), P);
    } catch (e) { console.error('kids act', e); }
    return oChoose.apply(this, arguments);
  };
  const back = (K, text, close) => ({ text: J(text), options: close ? [] : Soc.talkOptions(K), close: !!close });
  // 기질에 따른 반응 → [배율, 덧붙는 말]
  function react(K, k, who) {
    const x = X(K), T = x.tmp;
    x.cnt[k] = (x.cnt[k] || 0) + 1;
    if (T === 'sun') { if (k === 'praise') return [2, '(세상을 다 가진 얼굴)']; if (day() - (x.praise || 0) >= 2 && stg(K) !== 'BABY') return [0.7, '(…칭찬은 없어? 하는 얼굴로 시무룩)']; return [1.2, '']; }
    if (T === 'snail') { if (x.cnt[k] === 1) return [0.4, '(처음 하는 건 싫은지 몸을 웅크린다)']; if (x.cnt[k] >= 3) return [1.8, '(익숙해진 놀이에 그제야 활짝 웃는다)']; return [1, '']; }
    if (T === 'cat') {
      if (k === 'hug') { const h = x.hug; if (h.d !== day()) { h.d = day(); h.n = 0; } h.n++; if (h.n > 2) return [-0.5, '(몸을 비틀어 빠져나가 저만치 도망간다)']; }
      if (k === 'alone') return [2, '(혼자 해내고 의기양양)'];
      if (['walk', 'homework', 'feed'].includes(k) && chance(0.4)) return [0.6, '(손을 뿌리친다. 혼자 할 거래요)'];
      return [1, ''];
    }
    if (T === 'squirrel') { const same = x.last === k; x.last = k; if (same) return [0.4, '(벌써 질렸는지 딴 데를 본다)']; if (x.cnt[k] === 1) return [1.8, '(처음 보는 거라 눈이 반짝반짝)']; return [1.1, '']; }
    if (T === 'puppy') { if (k === 'entrust') return [0.5, '(문 앞에서 한참을 기다린다)']; if (who !== P && !mine(K)) return [1, '']; return [1.2, '(꼬리라도 있으면 흔들 기세)']; }
    return [1, ''];
  }
  function act(K, k, who) {
    const x = X(K), c = K.child, s = stg(K), my = parentsOf(K).includes(who);
    const p = pl();
    if (k === 'entrust') {
      const a = adultsAll().filter(o => !parentsOf(K).includes(o.id) && !(o.status && o.status.hospital) && (who === P ? fpOf(o.id, P) >= 20 : fpOf(o.id, who) >= 30)).sort((a2, b2) => (x.care[b2.id] || 0) - (x.care[a2.id] || 0) || (who === P ? fpOf(b2.id, P) - fpOf(a2.id, P) : 0))[0];
      if (!a) return back(K, '(맡길 만큼 가까운 이웃이 아직 없어요)');
      x.care[a.id] = (x.care[a.id] || 0) + 4; x.ps.busy += 4;
      const r = react(K, 'entrust', who);
      if (who === P) p.kidFatigue = Math.max(0, (p.kidFatigue || 0) - 30);
      if (x.tmp === 'puppy') c.attach[who] = clamp((c.attach[who] || 60) - 3, 0, 100);
      Sim.log('baby', J(`🤝 ${K.name}을(를) ${a.name}에게 맡겼어요`), [K.id, a.id], 1);
      if (chance(0.4)) { S().pendingMail = S().pendingMail || []; S().pendingMail.push({ at: day() + 1, from: a.id, kind: 'photo', text: J(`📷 오늘 이랬어요 — ${K.name}, ${pick(['낮잠 자다 침 흘림', '처음 보는 고양이랑 한참 눈싸움', '제 신발을 신고 걸어 보려다 꽈당', '간식 먹다 잠듦'])}.`) }); }
      return back(K, J(`${a.name}에게 ${K.name}을(를) 맡겼어요. ${r[1]}`), true);
    }
    if (k === 'visit' || k === 'sit') {
      const t = pick(Object.keys(x.tal)); x.tal[t] += 2; x.care[who] = (x.care[who] || 0) + (k === 'sit' ? 4 : 2);
      if (k === 'sit') { x.ask = 0; for (const id of parentsOf(K)) { const pa = byId(id); if (pa && pa.id !== P) pa.stress = Math.max(0, (pa.stress || 0) - 15); } }
      Sim.emote(K, pick(['😊', '🥰', '✨']));
      return back(K, kidSay(K, s === 'BABY' ? '까르르! (손가락을 꼭 쥔다)' : s === 'TEEN' ? '…뭐, 나쁘진 않아요.' : `${nm(who)} ${gOf(who) === 'M' ? '삼촌' : '이모'}! 또 놀자!`));
    }
    const A = KD.ACT[k]; if (!A || !A[1].split(' ').includes(s)) return back(K, '…?');
    const [mul, extra] = react(K, k, who);
    const tired = who === P && (p.kidFatigue || 0) >= 70 ? 0.6 : 1;
    const m = mul * tired;
    if (A[2]) x.ps[A[2]] += 3 * Math.max(0.5, m);
    if (A[3]) x.tal[A[3]] += 3 * Math.max(0.3, m);
    if (k === 'praise') x.praise = day();
    if (k === 'lullaby') x.lullaby++;
    if (k === 'word') x.talker[who] = (x.talker[who] || 0) + 1;
    if (k === 'walk') x.walker[who] = (x.walker[who] || 0) + 1;
    if (!my) x.care[who] = (x.care[who] || 0) + 2;
    x.act = day();
    c.parenting_satisfaction = clamp((c.parenting_satisfaction || 50) + 5 * m, 0, 100);
    c.attach[who] = clamp((c.attach[who] || 60) + 3 * m, 0, 100);
    if (c.env) c.env.talk++;
    let hit = false;
    if (x.need && (A[4] || '').split(' ').includes(x.need)) { hit = true; x.need = null; c.crying = false; c.parenting_satisfaction = clamp(c.parenting_satisfaction + 5, 0, 100); }
    if (who === P) p.kidFatigue = clamp((p.kidFatigue || 0) + 3, 0, 100);
    Sim.emote(K, m < 0 ? '😾' : m < 0.7 ? '😶' : hit ? '💖' : pick(['😊', '✨', '🥰']));
    const line = s === 'BABY' ? A[5] : kidSay(K, A[5]);
    return back(K, `${line}${extra ? '  ' + extra : ''}${tired < 1 ? '  (피곤해서 손이 잘 안 가요)' : ''}`);
  }
  KS.act = act;

  // ---------------------------------------------------------
  // 시간: 필요 · 피로 · 방식 · 그늘 · 태그
  // ---------------------------------------------------------
  function needTick() {
    const h = hour();
    for (const K of kids()) {
      if (!mine(K) || K.status.hospital) continue;
      const x = X(K), s = stg(K), N = KD.NEED[s]; if (!N) continue;
      if (!x.need && chance(0.22)) { x.need = pick(Object.keys(N)); x.needAt = S().time; Sim.emote(K, N[x.need], 5); }
      else if (x.need) {
        Sim.emote(K, N[x.need], 4);
        const long = (S().time - x.needAt) / 60;
        if (long >= 4) {
          if (s === 'BABY') { K.child.crying = true; if (h < 6 || h >= 23) pl().kidFatigue = clamp((pl().kidFatigue || 0) + 6, 0, 100); }
          if (s === 'TODDLER' && chance(0.3)) Sim.say && Sim.say(K, pick(['싫어 싫어!!', '(장난감을 던진다)', '으앙—']), 2.5);
          if (x.need === 'worry') x.shade += 0.5;
          if (K.child.env) K.child.env.neglect++;
          x.needAt = S().time;
        }
      }
    }
  }
  function dailyKids() {
    const p = pl();
    p.kidFatigue = Math.max(0, (p.kidFatigue || 0) - 25);
    // 피로가 높으면 배우자 우울 속도가 빨라짐
    if ((p.kidFatigue || 0) >= 70 && FM.Gloom && FM.Life && FM.Life.spouse) { const sp = FM.Life.spouse(); if (sp) FM.Gloom.add(sp, 3, '밤마다 우는 아기'); }
    for (const K of kids()) {
      const x = X(K), age = ageOf(K), ps = parentsOf(K);
      // 하루 동안 돌보지 않으면 바쁜 부모
      if (mine(K) && day() - x.act >= 1) x.ps.busy += 3;
      // 주민 부모: 성격대로 키움
      for (const id of ps) { if (id === P) continue; const pa = byId(id); if (!pa) continue; const st0 = KD.TAG_STYLE[tagsOf(pa)[0]] || 'warm'; x.ps[st0] += mine(K) ? 1 : 3; x.tal[pick(Object.keys(x.tal))] += mine(K) ? 0.5 : 1.5; if ((pa.depression || 0) >= 60) x.shade += 1; }
      // 주민 아이: 부모 친구가 가끔 봐 줌
      if (!mine(K) && chance(0.4)) { const a = adultsAll().filter(o => !ps.includes(o.id)).sort((a2, b2) => Math.max(...ps.map(id => fpOf(b2.id, id))) - Math.max(...ps.map(id => fpOf(a2.id, id))))[0]; if (a) x.care[a.id] = (x.care[a.id] || 0) + 1; }
      // 이웃 아이에게 플레이어가 봐 달라는 부탁 (부모가 바쁠 때)
      if (!mine(K) && ps.some(id => fpOf(id, P) >= 40) && chance(0.25)) { x.ask = day(); toast(J(`🍼 ${nm(ps[0])}: "오늘 ${K.name} 좀 잠깐 봐 줄 수 있어?"`)); }
      // 키 재기 (단계마다 눈금)
      x.h = Math.round(50 + age * 8 + (K.child.dna && K.child.dna.phenotype ? (K.child.dna.phenotype.height_factor - 1) * 40 : 0));
      // 첫 번째 태그 (어린이가 될 때) · 두 번째 태그 (사춘기가 끝날 때)
      if (age >= KS.AGE.CHILD && !x.tag1) {
        x.tag1 = KD.TAG1[x.tmp][style(K)];
        if (shaded(K) && chance(0.5)) x.tag1 = pick(['까칠', '조용']);
        K.kidTags = [x.tag1];
        Sim.log('baby', J(`🌱 ${K.name}, 요즘은 「${x.tag1}」한 아이 같아요`), [K.id], 1);
      }
      if (age >= 14 && !x.tag2) {
        const inf = Object.entries(Object.assign({}, x.care, ...ps.map(id => ({ [id]: (K.child.attach[id] || 50) / 10 })))).sort((a, b) => b[1] - a[1]).map(e => byId(e[0])).find(Boolean);
        const t2 = (inf && pick(tagsOf(inf).filter(t => t !== x.tag1))) || pick(['다정', '조용', '활발', '감성'].filter(t => t !== x.tag1));
        x.tag2 = t2; x.tag2from = inf ? inf.id : null;
        K.kidTags = [x.tag1, t2].filter(Boolean);
      }
    }
  }

  // ---------------------------------------------------------
  // 앨범
  // ---------------------------------------------------------
  function album(K, title, line) {
    const x = X(K); if (x.album.some(a => a.t === title)) return;
    x.album.push({ d: ageOf(K), day: day(), t: title, line, h: x.h });
  }
  KS.album = album;

  // ---------------------------------------------------------
  // 성장 드라마 (플레이어 아이 13편)
  // ---------------------------------------------------------
  const memo = (K, k, v) => { X(K).mem[k] = v; };
  function castOf(K, extra) {
    const c = { K }; const ps = parentsOf(K).map(byId).filter(Boolean);
    const me = ps.find(v => v === pl()); const sp = ps.find(v => v !== pl());
    if (me) c.P = me; if (sp && !(sp.status && sp.status.hospital)) c.A = sp;
    Object.assign(c, extra || {});
    return c;
  }
  const R = id => role(id);
  const myRole = () => role(P);
  const G = {
    born(K) {
      const x = X(K), T = KD.TMP[x.tmp];
      const jin = byCast('c28'), kang = byCast('c26');
      const cast = castOf(K); if (jin) cast.B = jin; if (kang) cast.C = kang;
      const cry = { sun: '응애— 응애애애—!! (병실이 떠나갈 듯)', snail: '…으앵. (작게, 한 번만)', cat: '(울지도 않고 두리번두리번)', squirrel: '응애! 응! 애! (쉬지 않고 버둥버둥)', puppy: '응애… (엄마 목소리에 바로 그친다)' }[x.tmp];
      return { cast, place: 'medical', sub: '처음 만난 날', epLabel: '성장 · 0일', dkind: 'birth', theme: 'chain', bgm: 'calm', beats: [
        { weather: 'storm' },
        narr('폭풍우 치는 밤. 섬의 불이 하나둘 꺼질 때, 약국 불만 켜져 있었어요.', '🌧️', 'wide'),
        cast.B ? say('B', '문 열어 놨어요. 밤새 있을 테니까 걱정 말고.') : { silence: 600 },
        cast.C ? say('C', '…우욱. 멀미는 나중에. 페리 띄웁니다!') : { silence: 600 },
        { silence: 1600 }, { weather: null },
        say('K', cry),
        narr(J(`${K.name}. ${T.icon} 첫 울음소리가 이랬어요.`), '👶'),
        cast.A ? say('A', `…안녕. 내가 네 ${R(cast.A.id)}야.`) : { silence: 400 },
        end('👶 처음 만난 날', J(`${K.name}이(가) 태어났어요.`)),
      ], resolve: () => album(K, '처음 만난 날', '폭풍우 치는 밤') };
    },
    smile(K) {
      const x = X(K), busy = style(K) === 'busy', a = aunt(K) && byId(aunt(K));
      const why = { sun: '사람 얼굴이 보이자마자', snail: '같은 자장가를 세 번째 불러 줄 때', squirrel: '머리 위 모빌이 빙글 돌 때', cat: '아무도 안 볼 때, 혼자서', puppy: `${myRole()} 목소리를 듣고` }[x.tmp];
      const cast = castOf(K); if (busy && a) cast.B = a;
      return { cast, place: 'park', sub: '처음 웃은 이유', epLabel: '성장 · 3개월', dkind: 'growth', theme: 'chain', bgm: 'calm', beats: [
        narr(J(`${K.name}이(가) 처음 웃었어요. ${why}.`), '😊', 'wide'),
        say('K', '(배시시)', 'small'),
        busy && a ? say('B', J(`어머, 웃었다! …${myRole()}보다 내가 먼저 봤네. 비밀로 해 줄게.`)) : cast.A ? say('A', '봤어? 지금 웃었어!') : { silence: 600 },
        end('😊 처음 웃은 이유', busy && a ? J(`${a.name}이(가) 먼저 봤어요.`) : J(`${K.name}은(는) ${why} 웃어요.`)),
      ], resolve: () => album(K, '처음 웃은 이유', why) };
    },
    fever(K) {
      const x = X(K), busy = style(K) === 'busy', a = aunt(K) && byId(aunt(K));
      const cast = castOf(K); if (busy && a) cast.B = a;
      const sound = x.tmp === 'snail' ? '(소리도 없이 앓는다. 이마만 뜨겁다)' : x.tmp === 'sun' ? '으아앙—!! (온 집이 깰 듯 운다)' : '(끙끙… 칭얼칭얼)';
      return { cast, place: 'medical', sub: '38.9도', epLabel: '성장 · 8개월', dkind: 'growth', theme: 'chain', bgm: 'piano', beats: [
        { filter: 'night' },
        narr('새벽 2시. 체온계 숫자가 38.9.', '🌡️', 'wide'),
        say('K', sound),
        busy && a ? say('B', J(`…일 끝나고 오는 거 기다리다가, 내가 먼저 왔어. 약국 문 두드려 볼게.`)) : { silence: 800 },
        { choice: { id: 'c', title: '나는…', opts: [{ v: 'stay', label: '🤲 밤새 곁에 있는다' }, { v: 'pharm', label: '🏃 약국으로 뛰어간다' }, { v: 'aunt', label: '📞 이모·삼촌을 부른다' }] }, then: {
          stay: [narr('차가운 물수건을 몇 번이고 갈았어요. 해가 뜰 때까지.', '🌙'), say('K', '(새근새근)', 'small')],
          pharm: [narr('빗속을 뛰었어요. 약국 불은 켜져 있었어요.', '🏃'), say('K', '(약을 먹고 겨우 잠든다)', 'small')],
          aunt: [narr('전화 한 통에 이웃이 달려왔어요.', '📞'), say('K', '(낯선 품에서 칭얼거리다 잠든다)', 'small')] } },
        { filter: null },
        end('🌡️ 38.9도', '아침이 되자 열이 내렸어요.'),
      ], resolve: r => { const v = (r && r.c) || 'stay'; memo(K, 'fever', v); const x2 = X(K); if (v === 'stay') x2.ps.warm += 4; else if (v === 'pharm') x2.ps.strict += 2; else { x2.ps.busy += 4; if (a) x2.care[a.id] = (x2.care[a.id] || 0) + 3; } album(K, '38.9도', v === 'stay' ? '밤새 곁에' : v === 'pharm' ? '빗속의 약국' : '이웃이 달려온 밤'); } };
    },
    steps(K) {
      const x = X(K), towards = Object.entries(x.walker).sort((a, b) => b[1] - a[1])[0];
      const to = towards ? towards[0] : P;
      const cast = castOf(K); if (to !== P && !cast.A && byId(to)) cast.B = byId(to);
      const cat = x.tmp === 'cat';
      return { cast, place: 'playground', sub: '세 걸음', epLabel: '성장 · 1세', dkind: 'growth', theme: 'chain', bgm: 'calm', beats: [
        narr(J(`잔디 위. ${K.name}이(가) 일어섰어요.`), '👣', 'wide'),
        cat ? say('K', '(내민 손을 탁 뿌리친다. 혼자 할 거야)') : say('K', '(비틀… 비틀…)', 'small'),
        narr(J(`한 걸음, 두 걸음, 세 걸음 — ${to === P ? myRole() : nm(to)} 쪽으로.`), '👣'),
        say('K', '(꽈당!)'),
        { choice: { id: 'c', title: '넘어졌어요', opts: [{ v: 'lift', label: '🤲 얼른 일으켜 준다' }, { v: 'wait', label: '🧍 스스로 일어나게 둔다' }, { v: 'clap', label: '👏 박수부터 친다' }] }, then: {
          lift: [say('K', '(안겨서 훌쩍) …헤헤')], wait: [say('K', '(끙… 혼자 일어난다. 그리고 한 걸음 더)')], clap: [say('K', '(울려다 말고 따라서 짝짝)')] } },
        end('👣 세 걸음', J(`${K.name}이(가) 걷기 시작했어요.`)),
      ], resolve: r => { const v = (r && r.c) || 'clap'; memo(K, 'steps', v); X(K).ps[v === 'lift' ? 'warm' : v === 'wait' ? 'strict' : 'free'] += 4; album(K, '세 걸음', `${to === P ? myRole() : nm(to)} 쪽으로`); } };
    },
    word(K) {
      const x = X(K), top = Object.entries(x.talker).sort((a, b) => b[1] - a[1])[0];
      const a = aunt(K) && byId(aunt(K));
      let w; if (a && (!top || (x.care[a.id] || 0) > (top[1] || 0) * 1.5)) w = a.castId === 'c11' ? '빵' : `${a.name.slice(-1)}…모`;
      else if (top && top[0] !== P && parentsOf(K).includes(top[0])) w = R(top[0]);
      else if (top && top[0] === P) w = myRole();
      else w = x.tmp === 'snail' ? '야옹' : x.tmp === 'squirrel' ? '저거!' : myRole();
      const cast = castOf(K); if (a && /모|빵/.test(w)) cast.B = a;
      return { cast, place: 'playground', sub: '첫 단어', epLabel: '성장 · 1세 반', dkind: 'growth', theme: 'chain', bgm: 'calm', beats: [
        narr(J(`${K.name}이(가) 입을 오물거려요. 다들 숨을 죽였어요.`), '🗣️', 'wide'),
        { silence: 1400 },
        say('K', `…${w}!`),
        cast.B && /모|빵/.test(w) ? say('B', '…어? 나? 지금 나 부른 거야?') : cast.A ? say('A', `…들었어? ${w}래!`) : { silence: 400 },
        end('🗣️ 첫 단어', J(`첫 단어는 「${w}」였어요.`)),
      ], resolve: () => { memo(K, 'word', w); album(K, '첫 단어', `「${w}」`); } };
    },
    friend(K) {
      const x = X(K), other = kids().find(o => o !== K && Math.abs(ageOf(o) - ageOf(K)) <= 4);
      const cast = castOf(K); if (other) cast.B = other;
      const how = x.tmp === 'puppy' ? '혼자 앉아 있던 아이에게 먼저 다가갔어요' : x.tmp === 'snail' ? '첫 친구는… 섬 고양이였어요' : x.tmp === 'sun' ? '모래밭의 아이들을 전부 친구로 만들었어요' : x.tmp === 'cat' ? '한참을 지켜보다가, 삽 하나를 내밀었어요' : '모래성을 같이 무너뜨리고 친구가 됐어요';
      return { cast, place: 'school', sub: '첫 친구', epLabel: '성장 · 4세', dkind: 'growth', theme: 'chain', bgm: 'calm', beats: [
        narr('유치원 첫날. 모래밭.', '🏖️', 'wide'),
        narr(J(`${K.name}은(는) ${how}.`), '🤝'),
        cast.B && x.tmp !== 'snail' ? say('B', '…너 이름 뭐야?', 'small') : say('K', '(고양이 옆에 쪼그려 앉는다)', 'small'),
        say('K', kidSay(K, x.tmp === 'snail' ? '…안녕.' : '같이 놀자!')),
        end('🤝 첫 친구', J(`${K.name}에게 첫 친구가 생겼어요.`)),
      ], resolve: () => { if (other) Soc.addFriend(K.id, other.id, 30, 10); album(K, '첫 친구', x.tmp === 'snail' ? '섬 고양이' : other ? other.name : '모래밭 친구'); } };
    },
    vase(K) {
      const x = X(K), st0 = style(K);
      const who = x.tmp === 'puppy' ? '친구가 깬 걸 자기가 했다고 했어요' : '공을 차다 꽃병을 깼어요';
      return { cast: castOf(K), place: 'playground', sub: '깨진 꽃병', epLabel: '성장 · 5세', dkind: 'growth', theme: 'chain', bgm: 'calm', beats: [
        narr(J(`쨍그랑. ${K.name}이(가) ${who}.`), '🏺', 'wide'),
        st0 === 'warm' ? say('K', '…내가 그랬어. 미안해.') : st0 === 'strict' ? narr(J(`${K.name}은(는) 꽃병 조각을 화분 뒤에 숨겼어요.`), '🫣') : say('K', '…모, 몰라. 고양이가 그랬어.'),
        { choice: { id: 'c', title: '나는…', opts: [{ v: 'ok', label: '😊 "괜찮아, 다친 데는 없어?"' }, { v: 'scold', label: '✋ 혼낸다' }, { v: 'wait', label: '🤐 스스로 말할 때까지 기다린다' }] }, then: {
          ok: [say('K', '…(울음이 터진다) 미안해애—')], scold: [say('K', '(입술을 꾹 깨문다)')], wait: [{ silence: 1800 }, say('K', '…사실은, 내가 그랬어.')] } },
        end('🏺 깨진 꽃병', '첫 거짓말, 그리고 첫 고백.'),
      ], resolve: r => { const v = (r && r.c) || 'wait'; memo(K, 'vase', v); X(K).ps[v === 'ok' ? 'warm' : v === 'scold' ? 'strict' : 'free'] += 4; album(K, '깨진 꽃병', v === 'wait' ? '스스로 말한 날' : '꽃병 조각'); } };
    },
    stage(K) {
      const x = X(K), busy = style(K) === 'busy', a = aunt(K) && byId(aunt(K));
      const role0 = x.tmp === 'sun' ? '주인공' : x.tmp === 'snail' ? '나무 3' : x.tmp === 'cat' ? '해설' : x.tmp === 'squirrel' ? '다람쥐 1 (애드리브 많음)' : '주인공의 친구';
      const cast = castOf(K); if (busy && a) cast.B = a;
      return { cast, place: 'busk', sub: '무대 위의 너', epLabel: '성장 · 6세', dkind: 'growth', theme: 'chain', bgm: 'calm', beats: [
        narr(J(`학예회. ${K.name}의 역할은 「${role0}」.`), '🎭', 'wide'),
        busy && a ? narr(J(`객석 첫 줄 빈자리에, ${a.name}이(가) 대신 앉았어요.`), '🪑') : { silence: 600 },
        x.tmp === 'snail' ? narr('대사는 없어요. 그래도 끝까지, 한 번도 안 흔들리고 서 있었어요.', '🌳') : say('K', kidSay(K, '(무대 위에서 객석을 두리번두리번)')),
        { choice: { id: 'c', title: '나는…', opts: [{ v: 'front', label: '👏 앞줄에서 제일 크게 박수' }, { v: 'late', label: '🏃 늦게, 뛰어 들어간다' }, { v: 'miss', label: '💼 일 때문에 못 간다' }] }, then: {
          front: [say('K', '(객석을 찾고 활짝)')], late: [narr('막이 내리기 직전, 문이 벌컥 열렸어요.', '🚪'), say('K', '(…왔다!)')], miss: [say('K', '(끝까지 객석 한 자리를 본다)', 'small')] } },
        end('🎭 무대 위의 너', J(`「${role0}」 ${K.name}.`)),
      ], resolve: r => { const v = (r && r.c) || 'front'; memo(K, 'stage', v); memo(K, 'role', role0); const x2 = X(K); if (v === 'miss') { x2.ps.busy += 5; if (a) x2.care[a.id] = (x2.care[a.id] || 0) + 2; } else x2.ps.warm += 3; album(K, '무대 위의 너', `「${role0}」`); } };
    },
    zero(K) {
      const x = X(K);
      return { cast: castOf(K), place: 'school', sub: '받아쓰기 0점', epLabel: '성장 · 8세', dkind: 'growth', theme: 'chain', bgm: 'piano', beats: [
        narr('받아쓰기 0점.', '📄', 'wide'),
        x.tmp === 'cat' ? narr(J(`${K.name}은(는) 시험지를 가방 제일 밑에 숨겼어요. 들켰어요.`), '🎒') : say('K', kidSay(K, '…이거. (시험지를 내민다)')),
        { choice: { id: 'c', title: '나는…', opts: [{ v: 'laugh', label: '😄 "0점도 하나의 점수지!" 웃는다' }, { v: 'scold', label: '✋ 혼낸다' }, { v: 'study', label: '📝 같이 연습하자' }] }, then: {
          laugh: [say('K', '…진짜? (피식)')], scold: [say('K', '…(고개를 푹 숙인다)', 'small')], study: [narr('그날 밤, 식탁에서 받아쓰기 연습. 다음 주엔 60점.', '✏️')] } },
        end('📄 받아쓰기 0점', '첫 실패.'),
      ], resolve: r => { const v = (r && r.c) || 'study'; memo(K, 'zero', v); const x2 = X(K); x2.conf += v === 'scold' ? -2 : 2; x2.ps[v === 'laugh' ? 'free' : v === 'scold' ? 'strict' : 'warm'] += 3; if (v === 'study') x2.tal.write += 3; album(K, '받아쓰기 0점', v === 'study' ? '그리고 60점' : '0점'); } };
    },
    runaway(K) {
      const x = X(K), why = x.tmp === 'squirrel' ? '등대 끝까지 가 보고 싶었대요' : x.tmp === 'puppy' ? '어젯밤 엄마 아빠 목소리가 커서요' : '그냥, 혼자 있고 싶었대요';
      const hw = byCast('c18'), ki = byCast('c23'), su = byCast('c13');
      const cast = { K }; if (hw) cast.A = hw; if (ki) cast.B = ki; if (su) cast.C = su;
      return { cast, place: 'lighthouse', sub: '섬 끝 등대까지', epLabel: '성장 · 10세', dkind: 'growth', theme: 'chain', bgm: 'piano', beats: [
        { weather: 'cloud' },
        narr(J(`해가 졌는데 ${K.name}이(가) 집에 없어요.`), '🔦', 'wide'),
        cast.C ? say('C', '동쪽 해안 내가 맡는다. 무전 켜!') : { silence: 500 },
        cast.B ? say('B', '치익— 여기 키라. 나도 길 잃었…가 아니라, 등대 쪽 간다. 오버.') : { silence: 500 },
        cast.A ? say('A', '…바다는 조용해. 등대 쪽이야.') : { silence: 500 },
        narr(J(`등대 아래, ${K.name}이(가) 무릎을 안고 있었어요. ${why}.`), '🗼', 'wide'),
        { choice: { id: 'c', title: '찾고 나서 첫마디', opts: [{ v: 'scold', label: '✋ "어디 갔었어!"' }, { v: 'hug', label: '🤗 말없이 안는다' }, { v: 'eat', label: '🍙 "…배고프지?"' }] }, then: {
          scold: [say('K', '…미안해.', 'small')], hug: [say('K', '(…안겨서 운다)')], eat: [say('K', '…응. 엄청.')] } },
        { weather: null },
        end('🗼 섬 끝 등대까지', J(`${K.name}이(가) 집에 돌아왔어요.`)),
      ], resolve: r => { const v = (r && r.c) || 'hug'; memo(K, 'runaway', v); X(K).ps[v === 'scold' ? 'strict' : 'warm'] += 4; album(K, '섬 끝 등대까지', '등대 아래에서'); } };
    },
    door(K) {
      const x = X(K);
      const how = { sun: '방에서 과하게 밝은 노래가 새어 나와요. 너무 밝아서 이상해요', snail: '방에서 아무 소리도 안 나요', cat: '문에 "출입 금지" 종이가 붙었어요', squirrel: '"나 이 섬 뜰 거야" 쪽지가 문에 붙었어요', puppy: '문틈으로 음악만 새어 나와요' }[x.tmp];
      return { cast: castOf(K), place: 'apartment', sub: '문 닫힌 방', epLabel: '성장 · 14세', dkind: 'growth', theme: 'chain', bgm: 'piano', beats: [
        narr(J(`${K.name}의 방문이 닫혔어요. ${how}.`), '🚪', 'wide'),
        { choice: { id: 'c', title: '나는…', opts: [{ v: 'knock', label: '✊ 문을 두드린다' }, { v: 'letter', label: '✉️ 편지를 밀어 넣는다' }, { v: 'wait', label: '⏳ 기다린다' }] }, then: {
          knock: [say('K', '…왜! 나중에!')], letter: [{ silence: 2000 }, narr('한참 뒤, 문틈으로 쪽지가 돌아왔어요. 「…알았어.」', '✉️')], wait: [{ silence: 2400 }, narr('사흘째 되는 밤, 문이 조금 열렸어요.', '🚪')] } },
        end('🚪 문 닫힌 방', '사춘기.'),
      ], resolve: r => { const v = (r && r.c) || 'wait'; memo(K, 'door', v); X(K).ps[v === 'knock' ? 'strict' : v === 'letter' ? 'warm' : 'free'] += 3; album(K, '문 닫힌 방', v === 'letter' ? '문틈의 쪽지' : '닫힌 문'); } };
    },
    dream(K) {
      const x = X(K), d = dreamOf(K); x.dream = d.job;
      const cast = castOf(K); if (d.from && byId(d.from)) cast.B = byId(d.from);
      return { cast, place: 'pavilion', sub: '나 이거 하고 싶어', epLabel: '성장 · 16세', dkind: 'growth', theme: 'chain', bgm: 'calm', beats: [
        narr(J(`저녁 식탁. ${K.name}이(가) 숟가락을 내려놓았어요.`), '🌟', 'wide'),
        say('K', kidSay(K, `…나, ${d.job} 하고 싶어.`)),
        cast.B ? narr(J(`(${cast.B.name}처럼.)`), '🌟') : { silence: 600 },
        { choice: { id: 'c', title: '나는…', opts: [{ v: 'yes', label: '👍 응원한다' }, { v: 'no', label: '🙅 다른 길을 권한다' }, { v: 'cond', label: '🤝 조건부로 찬성' }, { v: 'you', label: '🫵 "네가 정해"' }] }, then: {
          yes: [say('K', '…진짜? 진짜지?!')], no: [say('K', '…(아무 말 없이 방으로 들어간다)', 'small')], cond: [say('K', '…알았어. 약속할게.')], you: [say('K', '…그럼, 내가 정할게.')] } },
        end('🌟 나 이거 하고 싶어', J(`${K.name}의 꿈: ${d.job}`)),
      ], resolve: r => { const v = (r && r.c) || 'yes'; x.dreamResp = v; memo(K, 'dream', v); if (v === 'no' && ['cat', 'squirrel'].includes(x.tmp)) x.shade += 3; if (v === 'no' && x.tmp === 'sun' && chance(0.5)) x.shade += 2; album(K, '나 이거 하고 싶어', d.job); } };
    },
  };
  // 성장 드라마 일정 (나이 → 회차)
  const GROW = [[1, 'smile'], [2, 'fever'], [3, 'steps'], [4, 'word'], [5, 'friend'], [6, 'vase'], [7, 'stage'], [8, 'zero'], [10, 'runaway'], [12, 'door'], [13, 'dream']];
  KS.GROW = GROW;
  KS.G = G;
  // 꿈: 재능 1순위 · 가끔 가장 좋아하는 이모·삼촌의 직업
  function dreamOf(K) {
    const x = X(K), top = talentTop(K);
    const tag = (K.kidTags && K.kidTags[0]) || x.tag1 || '다정';
    const col = KD.TAGCOL[tag] != null ? KD.TAGCOL[tag] : 3;
    const a = aunt(K);
    if (a && chance(0.35)) { const av = byId(a); for (const [t, [jobs, cs]] of Object.entries(KD.JOB)) if (cs.includes(av.castId)) return { job: jobs[col], tal: t, from: a }; }
    const t = top[0][0]; return { job: KD.JOB[t][0][col], tal: t, from: null };
  }
  // 직업: 꿈 → 부모 반응 → 재능 → 빈자리
  function jobOf(K) {
    const x = X(K), top = talentTop(K);
    const tag = (K.kidTags && K.kidTags[0]) || x.tag1 || '다정';
    const col = KD.TAGCOL[tag] != null ? KD.TAGCOL[tag] : 3;
    if (top[0][1] < 6) return { job: pick(['편의점 알바', '가게 알바']), tal: null, late: true };
    let t = top[0][0];
    if (x.dream && x.dreamResp && x.dreamResp !== 'you') {
      const dt = Object.entries(KD.JOB).find(([, [jobs]]) => jobs.includes(x.dream));
      if (x.dreamResp === 'no' && ['snail', 'puppy'].includes(x.tmp)) t = top[1] ? top[1][0] : t;
      else if (dt) return { job: x.dream, tal: dt[0] };
    }
    return { job: KD.JOB[t][0][col], tal: t };
  }
  KS.jobOf = jobOf;

  // ---------------------------------------------------------
  // 독립 날 「아이가 쓴 편지」 + 직업 · 태그 · 함께 일할 주민
  // ---------------------------------------------------------
  function letterLines(K) {
    const x = X(K), m = x.mem, r = myRole();
    const L = [];
    if (m.fever === 'stay') L.push(`그날 밤 ${r} 손이 차가웠던 거 기억나. 물수건 갈아 주던 손.`);
    else if (m.fever === 'aunt') L.push('열 나던 밤, 옆에 있던 건 이웃이었지만… 그다음 날 아침 엄마 아빠 얼굴은 기억나.');
    if (m.stage === 'late') L.push(`${(r0 => r0 + (/[가-힣]$/.test(r0) && (r0.charCodeAt(r0.length - 1) - 0xac00) % 28 === 0 ? '였는데' : '이었는데'))(m.role || '나무 3')}, ${r}가 제일 늦게 와서 제일 크게 박수 쳤잖아.`);
    else if (m.stage === 'front') L.push(`무대에서 제일 먼저 찾은 게 ${r} 얼굴이었어.`);
    else if (m.stage === 'miss') L.push('학예회 날 빈자리, 사실 좀 오래 봤어. 그래도 이제 괜찮아.');
    if (m.runaway === 'scold') L.push('그날 혼나서 서운했는데, 그 뒤로 등대에 갈 때마다 집 쪽을 봤어.');
    else if (m.runaway === 'eat') L.push('등대에서 "배고프지?" 한 거. 그게 제일 웃기고 제일 좋았어.');
    else if (m.runaway === 'hug') L.push('등대에서 아무 말 없이 안아 준 거, 아직도 그 냄새 기억나.');
    if (m.zero === 'study') L.push('받아쓰기 60점. 식탁에서 같이 연습한 거, 나 그때 처음으로 공부가 재밌었어.');
    if (m.door === 'letter') L.push('문틈으로 들어온 편지, 아직 갖고 있어.');
    if (m.dream === 'yes') L.push('꿈 얘기했을 때 응원해 줘서 고마워. 진짜로.');
    else if (m.dream === 'no') L.push('그때 반대한 거, 이제는 조금 이해해. 아주 조금.');
    if (m.word) L.push(`내 첫 단어가 「${m.word}」였다며? 그 얘기 백 번은 들었어.`);
    if (!L.length) L.push('솔직히 기억나는 게 많지 않아. 그래도 집에 오면 불이 켜져 있었던 건 기억나.');
    return L.slice(0, 4);
  }
  KS.letterLines = letterLines;
  G.letter = function (K) {
    const x = X(K), j = x.job || jobOf(K);
    const cast = castOf(K);
    const lines = KS.letterLines(K);
    const beats = [
      narr('페리 선착장. 배가 곧 떠나요.', '⛴️', 'wide'),
      say('K', kidSay(K, '…이거. 배 타면 읽어. 아니, 지금 읽어도 돼.')),
      narr('✉️ 편지', '✉️'),
    ];
    for (const ln of lines) beats.push(say('K', ln));
    if (x.lullaby >= 5) beats.push(narr(J(`${K.name}이(가) 작게 흥얼거려요. 아기 때 매일 듣던 그 자장가.`), '🎶'), say('K', '(자장가 한 소절)', 'small'));
    beats.push(say('K', `…그래서, 나 ${j.job}${/[가-힣]$/.test(j.job) ? '' : ''} 해 볼게. 다녀올게.`));
    beats.push({ choice: { id: 'c', title: '육아 앨범은…', opts: [{ v: 'give', label: '📕 아이에게 준다' }, { v: 'keep', label: '📗 집 책장에 간직한다' }] }, then: { give: [narr('앨범은 새 집 책장으로 갔어요.', '📕')], keep: [narr('앨범은 우리 집 책장에 남았어요.', '📗')] } });
    beats.push(end('✉️ 아이가 쓴 편지', J(`${K.name}이(가) ${j.job}이(가) 되어 독립했어요.`)));
    return { cast, place: 'ferry', sub: '아이가 쓴 편지', epLabel: '성장 · 독립', dkind: 'independence', theme: 'chain', bgm: 'piano', beats, resolve: r => { const g = K.grownUp || K.child; if (g && g.k2) g.k2.albumTo = (r && r.c) || 'keep'; } };
  };

  // 독립: 예전 독립 처리(빈 집 입주 · 가문) 위에 직업 · 태그 · 함께 일할 주민 · 편지를 얹음
  if (FM.Life && FM.Life.independence) {
    const oInd = FM.Life.independence;
    FM.Life.independence = function (v) {
      if (!v || !v.child) return oInd.apply(this, arguments);
      const x = X(v), my = mine(v);
      x.job = jobOf(v);
      if (!x.tag1) x.tag1 = KD.TAG1[x.tmp][style(v)];
      if (!x.tag2 || x.tag2 === x.tag1) x.tag2 = pick(['다정', '조용', '활발', '감성'].filter(t => t !== x.tag1));
      // 80명이면 본토로
      if (S().villagers.filter(o => !o.child && !o.gGone).length >= 80) { x.mainland = true; }
      const r = oInd.apply(this, arguments);
      try {
        if (v.grownUp) v.grownUp.k2 = x;   // 아이 기록(앨범 · 선택)은 어른이 돼도 남음
        v.kidTags = [x.tag1, x.tag2].filter(Boolean);
        v.kidJob = x.job.job; v.kidStyle = style(v); v.kidTmp = x.tmp;
        const cs = x.job.tal ? KD.JOB[x.job.tal][1].map(byCast).filter(Boolean) : [];
        const mentor = cs.find(o => o.id !== v.id);
        if (mentor) { Soc.addFriend(v.id, mentor.id, 40, 20, '사제'); x.mentor = mentor.id; }
        Sim.log('baby', J(`💼 ${v.name}의 첫 직업: ${x.job.job}${mentor ? ` (${mentor.name}의 ${x.job.late ? '동료' : '제자'})` : ''}`), [v.id].concat(mentor ? [mentor.id] : []), 2);
        if (x.mainland) { if (FM.Gloom && FM.Gloom.state) { /* 본토행: 섬에서 사라지고 가끔 엽서 */ } v.status.hospital = true; v.status.disease = '본토로 떠남'; v.away = true; if (FM.Chars) { FM.Chars.hidden = FM.Chars.hidden || new Set(); FM.Chars.hidden.add(v.id); } }
        if (my) queue('letter', v.id, true);
        else queue('npcIndep', v.id, true);
      } catch (e) { console.error('kids indep', e); }
      return r;
    };
  }

  // ---------------------------------------------------------
  // 주민 부부의 아이 (바이블 조건)
  // ---------------------------------------------------------
  function couples() { return (S().marriages || []).filter(m => m.marriage_stage === 'MARRIED'); }
  const kidsOf = m => kids().filter(k => k.child.parents.includes(m.spouse_a_id) && k.child.parents.includes(m.spouse_b_id));
  function canHave(m) {
    const a = byId(m.spouse_a_id), b = byId(m.spouse_b_id); if (!a || !b) return false;
    if (day() - (m.married_day || 0) < 3) return false;
    if (fpOf(a.id, b.id) < 70 && a.id !== P && b.id !== P) return false;
    if (a.id !== P && b.id !== P && FM.Moral && FM.Moral.fightsToday && (m.lastFight || 0) > day() - 3) return false;
    if ((a.depression || 0) >= 60 || (b.depression || 0) >= 60) return false;
    const H = FM.Heart && FM.Heart.state && FM.Heart.state();
    if (H && H.af && H.af.some(f => (f.exposed || f.over) && [a.id, b.id].includes(f.a) && day() - (f.at || 0) < 14)) return false;
    if ((m.marital_satisfaction || 50) < 25) return false;
    const ks = kidsOf(m).concat(S().villagers.filter(v => v.grownUp && v.grownUp.parents.includes(a.id) && v.grownUp.parents.includes(b.id)));
    if (ks.length >= 2) return false;
    if (ks.some(k => k.child && ageOf(k) < KS.AGE.CHILD)) return false;
    return true;
  }
  KS.canHave = m => canHave(m);
  function birthDaily() {
    const pop = S().villagers.filter(v => !v.gGone).length;
    const p = pop >= 80 ? 0 : pop >= 70 ? 0.1 : 0.2;
    for (const m of couples()) {
      if (m.k2Due) { if (day() >= m.k2Due) { m.k2Due = 0; Soc.makeChild(m.spouse_a_id, m.spouse_b_id); } continue; }
      if (!canHave(m) || !chance(p)) continue;
      if (m.spouse_a_id === P || m.spouse_b_id === P) { if (!m.babyAsked || day() - m.babyAsked > 3) { m.babyAsked = day(); FM.bus.emit('babyOffer', m); } continue; }
      m.k2Due = day() + 1; queue('news', m.spouse_a_id, false, { b: m.spouse_b_id });
    }
  }
  // 싸움 기록 (최근 3일 큰 싸움 없음)
  if (FM.Moral && FM.Moral.recordFight) {
    const oRF = FM.Moral.recordFight;
    FM.Moral.recordFight = function (a, b) {
      const r = oRF.apply(this, arguments);
      try {
        const m = a && Soc.marriageOf && Soc.marriageOf(a.id); if (m && b && [m.spouse_a_id, m.spouse_b_id].includes(b.id)) m.lastFight = day();
        // 부모가 싸우면 아이에게 그늘
        for (const K of kids()) { const ps = parentsOf(K); if (a && b && ps.includes(a.id) && ps.includes(b.id)) { X(K).shade += 1.5; if (X(K).tmp === 'puppy') Sim.emote(K, '😢', 3); } }
      } catch (e) { /* */ }
      return r;
    };
  }
  // 주민 아이 드라마
  const NPC = {
    news(A, it) {
      const B = byId(it.b); if (!B) return null;
      const ta = tagsOf(A)[0], tb = tagsOf(B)[0];
      const cry = ['감성', '다정', '조용'].includes(ta) ? A : ['감성', '다정', '조용'].includes(tb) ? B : null;
      const loud = ['활발', '허세', '엉뚱'].includes(ta) ? A : ['활발', '허세', '엉뚱'].includes(tb) ? B : null;
      return { cast: { A, B }, place: 'plaza', sub: '좋은 소식', epLabel: '아이 · 좋은 소식', dkind: 'growth', theme: 'chain', bgm: 'calm', beats: [
        narr(J(`${A.name}와(과) ${B.name}이(가) 제일 먼저 나를 찾아왔어요.`), '💌', 'wide'),
        say('A', '저기… 너한테 제일 먼저 말하고 싶었어.'),
        say('B', '우리… 아기가 생겼어.'),
        cry ? say(cry === A ? 'A' : 'B', '(말하다가 울컥) …미안, 좋아서 그래.') : { silence: 600 },
        loud ? say(loud === A ? 'A' : 'B', '아 몰라! 광장 가서 다 말할 거야!! 다들 들어!!') : { silence: 400 },
        end('💌 좋은 소식', '내일, 섬에 새 식구가 와요.'),
      ] };
    },
    birthNpc(K) {
      const ps = parentsOf(K).map(byId).filter(Boolean); const [A, B] = ps;
      const names = [K.name].concat(pick([['하늘', '바다'], ['봄', '별'], ['솔', '이슬'], ['다온', '라온']]));
      return { cast: B ? { A, B, K } : { A, K }, place: 'medical', sub: '탄생', epLabel: '아이 · 탄생', dkind: 'birth', theme: 'chain', bgm: 'calm', beats: [
        { stork: true },
        narr('메디컬 센터 산부인과. 황새가 다녀갔어요.', '🕊️', 'wide'),
        say('K', '응애—!'),
        say('A', '…이름, 아직 못 정했는데.'),
        { choice: { id: 'c', title: '이름 후보를 하나 내 볼까요?', opts: names.map(n => ({ v: n, label: `「${n}」` })) }, then: { any: [say(B ? 'B' : 'A', '…좋다. 그걸로 하자.')] } },
        end('👶 탄생', '섬에 새 식구가 왔어요.'),
      ], resolve: r => { const n = r && r.c; if (n && n !== K.name) { K.name = n; X(K).named = P; FM.bus.emit('villagers'); } X(K).care[P] = (X(K).care[P] || 0) + (n ? 2 : 0); } };
    },
    wordNpc(K) {
      const x = X(K), ps = parentsOf(K).map(byId).filter(Boolean);
      const pc = x.care[P] || 0, w = pc >= 6 ? `${pl().name}!` : pick(ps) ? role(pick(ps).id) : '엄마';
      const cast = { K }; if (ps[0]) cast.A = ps[0]; if (pc >= 6) cast.P = pl();
      return { cast, place: 'playground', sub: '첫말', epLabel: '아이 · 첫말', dkind: 'growth', theme: 'chain', bgm: 'calm', beats: [
        narr(J(`${K.name}이(가) 입을 오물거려요.`), '🗣️', 'wide'),
        say('K', `…${w}`),
        pc >= 6 ? say('A', '…어? 왜 엄마 아빠보다 그 이름이 먼저야?!') : say('A', '(울컥) …들었어?'),
        end('🗣️ 첫말', J(`${K.name}의 첫마디는 「${w}」.`)),
      ] };
    },
    school(K) {
      const ps = parentsOf(K).map(byId).filter(Boolean); const [A, B] = ps;
      const m = A && Soc.marriageOf && Soc.marriageOf(A.id);
      const both = B && m && m.marriage_stage === 'MARRIED' && fpOf(A.id, B.id) >= 50;
      const cast = both ? { K, A, B } : { K, A };
      return { cast, place: 'school', sub: '입학', epLabel: '아이 · 입학', dkind: 'growth', theme: 'chain', bgm: 'calm', beats: [
        narr(J(`${K.name}의 입학식.`), '🎒', 'wide'),
        both ? narr('두 사람이 양쪽에서 손을 잡았어요.', '👨‍👩‍👧') : narr(J(`${A ? A.name : '부모'} 혼자 왔어요. 옆자리가 하나 비었어요.`), '🪑'),
        say('K', kidSay(K, '다녀올게!')),
        end('🎒 입학', J(`${K.name}이(가) 학교에 들어갔어요.`)),
      ] };
    },
    career(K) {
      const x = X(K), d = dreamOf(K); x.dream = d.job;
      const ps = parentsOf(K).map(byId).filter(Boolean);
      const cast = { K }; if (ps[0]) cast.A = ps[0]; cast.P = pl();
      return { cast, place: 'school', sub: '진로', epLabel: '아이 · 진로', dkind: 'growth', theme: 'chain', bgm: 'calm', beats: [
        narr('진로 상담실. 의자가 하나 더 놓였어요 — 내 자리예요.', '🌟', 'wide'),
        say('K', kidSay(K, `…저, ${d.job} 하고 싶어요.`)),
        { choice: { id: 'c', title: '나는…', opts: [{ v: 'yes', label: '👍 응원한다' }, { v: 'no', label: '🙅 다른 길도 생각해 보자' }, { v: 'you', label: '🫵 "네가 정해"' }] }, then: { yes: [say('K', '…헤헤.')], no: [say('K', '…(입술을 깨문다)')], you: [say('K', '…네.')] } },
        end('🌟 진로', J(`${K.name}의 꿈: ${d.job}`)),
      ], resolve: r => { x.dreamResp = (r && r.c) || 'yes'; x.care[P] = (x.care[P] || 0) + 2; } };
    },
    npcIndep(K) {
      const g = K.grownUp || {}, x = g.k2 || {}, ps = (g.parents || []).map(byId).filter(Boolean);
      const cast = { K }; if (ps[0]) cast.A = ps[0]; if (ps[1]) cast.B = ps[1]; if ((x.care || {})[P] >= 6) cast.P = pl();
      return { cast, place: 'plaza', sub: '독립', epLabel: '아이 · 독립', dkind: 'independence', theme: 'chain', bgm: 'calm', beats: [
        narr(J(x.mainland ? `${K.name}이(가) 본토행 페리에 올라요. 섬엔 더 이상 빈 집이 없대요.` : `새싹 마을 새 집 열쇠. ${K.name}이(가) 받았어요.`), '🔑', 'wide'),
        cast.A ? say('A', '짐은 내가 들게. 끝까지.') : { silence: 400 },
        say('K', kidSay(K, x.mainland ? '…엽서 보낼게.' : '…이제 진짜 어른이네.')),
        cast.P ? say('K', J(`${pl().name} ${gOf(P) === 'M' ? '삼촌' : '이모'}도, 고마웠어요.`)) : { silence: 300 },
        end(x.mainland ? '⛴️ 본토로' : '🔑 독립', J(`${K.name}: ${x.job ? x.job.job : '새 주민'}`)),
      ] };
    },
  };
  // 특별 드라마
  const SP = {
    twoHomes(K) {
      const x = X(K);
      const face = { sun: '(웃는 척, 너무 크게 웃는다)', snail: '(아무 말도 안 한다)', cat: '(가방을 혼자 멘다. 도와주지 마)', squirrel: '(괜히 딴 얘기만 한다)', puppy: '(두 사람 얼굴을 번갈아 본다)' }[x.tmp];
      x.shade += 3;
      return { cast: castOf(K), place: 'plaza', sub: '두 개의 집', epLabel: '아이 · 특별편', dkind: 'growth', theme: 'chain', bgm: 'piano', beats: [
        narr(J(`주말마다, ${K.name}은(는) 짐 가방을 들고 섬을 가로질러요.`), '🧳', 'wide'),
        say('K', face),
        end('🧳 두 개의 집', '집이 두 개가 됐어요.'),
      ] };
    },
    sibling(K, it) {
      const N = byId(it.n); if (!N) return null;
      return { cast: { K, B: N }, place: 'medical', sub: K.gender === 'M' ? '형이 되는 날' : '언니가 되는 날', epLabel: '아이 · 특별편', dkind: 'growth', theme: 'chain', bgm: 'calm', beats: [
        narr(J(`동생이 태어났어요. ${K.name}은(는) 하루 종일 입이 나와 있었어요.`), '😤', 'wide'),
        say('K', kidSay(K, '…다들 쟤만 봐.')),
        { silence: 1400 },
        narr(J(`그리고 처음으로, ${N.name}을(를) 안아 봤어요.`), '🤲'),
        say('K', '…작다. 되게 작다.', 'small'),
        end('🤲 동생', J(`${K.name}이(가) ${K.gender === 'M' ? '형' : '언니'}가 됐어요.`)),
      ] };
    },
    scarf(K) {
      const M = byCast('c14'); if (!M) return null;
      return { cast: { K, A: M }, place: 'pavilion', sub: '목도리 한 개 더', epLabel: '아이 · 특별편', dkind: 'growth', theme: 'chain', bgm: 'calm', beats: [
        narr(J(`말순 할머니가 ${K.name}의 목도리를 떠요.`), '🧶', 'wide'),
        say('A', '…이 실 색, 예전에 어떤 애한테도 떠 줬지. 그 애는 지금 장갑 끼고 집사 노릇 한다더라.'),
        say('K', '(목도리를 두르고 빙그르르)'),
        end('🧶 목도리 한 개 더', '실 색이, 세바스찬 것과 같아요.'),
      ], resolve: () => album(K, '목도리 한 개 더', '말순 할머니의 목도리') };
    },
    clash(K) {
      const sp = FM.Life && FM.Life.spouse && FM.Life.spouse(); if (!sp) return null;
      const mine0 = style(K), theirs = KD.TAG_STYLE[tagsOf(sp)[0]] || 'warm';
      return { cast: castOf(K), place: 'apartment', sub: '육아 의견 충돌', epLabel: '육아 · 의견 충돌', dkind: 'growth', theme: 'chain', bgm: 'piano', beats: [
        narr(J(`${K.name}이(가) 잠든 뒤, 부엌.`), '🍳', 'wide'),
        say('A', theirs === 'strict' ? '애를 너무 풀어 주는 거 아니야? 규칙이 있어야지.' : theirs === 'free' ? '좀 하게 둬. 넘어져도 돼.' : theirs === 'warm' ? '혼내기 전에 한 번만 안아 주자. 응?' : '…나 요즘 너무 바빠. 미안해.'),
        { choice: { id: 'c', title: `내 방식은 「${KD.STYLE[mine0].name}」…`, opts: [{ v: 'mine', label: '😤 내 방식대로 하자' }, { v: 'yours', label: '🙇 네 방식대로 해 볼게' }, { v: 'half', label: '🤝 반반 섞자' }] }, then: {
          mine: [say('A', '…그래. 알았어.', 'small')], yours: [say('A', '…고마워.')], half: [say('A', '응. 같이 하자.')] } },
        end('🍳 육아 의견 충돌', '같은 아이, 다른 방식.'),
      ], resolve: r => { const v = (r && r.c) || 'half'; const x = X(K); if (v === 'mine') { x.shade += 2; Soc.addFriend(sp.id, P, -5, -3); } else if (v === 'yours') x.ps[theirs] += 6; else { x.ps[theirs] += 3; x.ps[mine0] += 3; } } };
    },
  };
  // ---------------------------------------------------------
  // 대기열
  // ---------------------------------------------------------
  function st() { const s = S(); if (!s) return null; return s.kids2 || (s.kids2 = { q: [], day: 0, clash: {} }); }
  KS.state = st;
  function queue(ep, id, front, extra) {
    const x = st(); if (x.q.some(it => it.ep === ep && it.id === id)) return;
    const it = Object.assign({ ep, id }, extra || {}); if (front) x.q.unshift(it); else x.q.push(it);
  }
  KS.queue = queue;
  const busy = v => v && v !== pl() && (v.sceneId || (v.act && v.act.id === 'sleep'));
  function build(it) {
    const K = byId(it.id); if (!K) return null;
    if (G[it.ep]) return G[it.ep](K, it);
    if (NPC[it.ep]) return NPC[it.ep](K, it);
    if (SP[it.ep]) return SP[it.ep](K, it);
    return null;
  }
  // 애니식 회차 틀 + 배우자별 한 줄 (kidscene.js)
  const KORD = ['born', 'smile', 'fever', 'steps', 'word', 'friend', 'vase', 'stage', 'zero', 'runaway', 'door', 'dream', 'letter'];
  function kframe(ep, c) {
    const n = KORD.indexOf(ep); if (n < 0 || !Array.isArray(c.beats) || c._kf) return; c._kf = 1;
    const bs = c.beats;
    bs.splice(Math.min(1, bs.length), 0, { silence: 600 }, { narr: `「우리 아이」 제${n + 1}화 ― ${c.sub}`, who: '' }, { silence: 800 });
    const A = c.cast && c.cast.A, L = A && FM.KIDSCENE && FM.KIDSCENE[A.castId];
    const key = ep === 'letter' ? 'indep' : ep;
    const ins = [];
    if (L && L[key]) ins.push({ silence: 1200 }, { say: 'A', text: L[key] });
    const ei = bs.findIndex(b => b.outcome || b.choice); const at = ei < 0 ? bs.length : ei;
    bs.splice(at, 0, ...ins);
  }
  function runQ(force) {
    const x = st(); if (!x || !x.q.length) return false;
    for (let i = 0; i < x.q.length; i++) {
      const it = x.q[i], K = byId(it.id);
      if (!K) { x.q.splice(i--, 1); continue; }
      if (!force && busy(K)) continue;
      x.q.splice(i, 1);
      let c = null; try { c = build(it); } catch (e) { console.error('kids ep', it.ep, e); }
      if (!c) return true;
      for (const v of Object.values(c.cast)) if (!v) return true;
      try { kframe(it.ep, c); } catch (e) { /* 그대로 */ }
      const ok = FM.Cut.enqueue(c, mine(K) || !!force) !== false;
      if (!ok && (it.tries = (it.tries || 0) + 1) < 6) x.q.push(it);
      else if (!ok && c.resolve) c.resolve({});
      return true;
    }
    return false;
  }
  KS.runQ = runQ; KS.kframe = kframe;
  // 성장 일정
  function schedule() {
    for (const K of kids()) {
      const x = X(K), age = ageOf(K);
      if (mine(K)) {
        if (x.dd === day()) continue;
        const due = GROW.find(([a, ep]) => age >= a && !x.seen[ep]);
        if (due) { x.seen[due[1]] = day(); x.dd = day(); queue(due[1], K.id); }
        // 배우자와 방식이 다르면 한 번
        const sp = FM.Life && FM.Life.spouse && FM.Life.spouse();
        if (sp && age >= 4 && !x.seen.clash && (KD.TAG_STYLE[tagsOf(sp)[0]] || 'warm') !== style(K) && x.ps[style(K)] >= 8) { x.seen.clash = day(); queue('clash', K.id); }
      } else {
        for (const [a, ep] of [[2, 'wordNpc'], [KS.AGE.CHILD + 1, 'school'], [13, 'career']]) if (age >= a && !x.seen[ep]) { x.seen[ep] = day(); queue(ep, K.id); break; }
      }
      if (!x.seen.scarf && (x.care[(byCast('c14') || {}).id] || 0) >= 6) { x.seen.scarf = day(); queue('scarf', K.id); }
    }
  }

  // ---------------------------------------------------------
  // 연결: 탄생 · 이혼 · 예전 아기 드라마 끄기
  // ---------------------------------------------------------
  const oMake = Soc.makeChild;
  Soc.makeChild = function (a, b) {
    const K = oMake.apply(this, arguments);
    try {
      if (K && K.child) {
        X(K);
        // 형제
        for (const o of kids().concat(S().villagers.filter(v => v.grownUp))) if (o !== K && (o.child || o.grownUp).parents.includes(a) && (o.child || o.grownUp).parents.includes(b) && o.child) queue('sibling', o.id, false, { n: K.id });
        queue(mine(K) ? 'born' : 'birthNpc', K.id, true);
      }
    } catch (e) { console.error('kids birth', e); }
    return K;
  };
  // 예전 탄생 황새 · 걸음마 · 첫 등교 · 독립 배웅 자동 컷은 새 드라마가 대신
  const oFL = FM.Cut.fromLog;
  FM.Cut.fromLog = function (e) {
    try { if (e && e.type === 'baby' && /태어났어요|유아\(TODDLER\)로 자랐어요|어린이\(CHILD\)가 되었어요|어른이 되어 독립했어요/.test(e.text || '')) return null; } catch (er) { /* */ }
    return oFL.apply(this, arguments);
  };
  FM.bus.on('log', e => {
    try {
      if (!e || e.type !== 'divorce') return;
      for (const K of kids()) { const ps = parentsOf(K); if ((e.who || []).filter(id => ps.includes(id)).length >= 2) { X(K).shade += 2; queue('twoHomes', K.id); } }
    } catch (er) { /* */ }
  });
  // 저장 불러오기 · 새 아이
  FM.bus.on('villagers', () => { try { for (const K of kids()) X(K); } catch (e) { /* */ } });

  FM.bus.on('hour', h => {
    try {
      const x = st(); if (!x) return;
      for (const K of kids()) {
        X(K);
        // 성장 단계가 밀려 있으면 맞춤 (하루 넘게 늦었을 때만 — 보통은 일일 처리가 맡음)
        const age = ageOf(K), c = K.child;
        if (c.stage === 'BABY' && age >= KS.AGE.TODDLER + 1) { c.stage = c.growth_stage = 'TODDLER'; FM.bus.emit('outfit', K); }
        if (c.stage === 'TODDLER' && age >= KS.AGE.CHILD + 1) { c.stage = c.growth_stage = 'CHILD'; FM.bus.emit('outfit', K); }
        // 독립 (예전 독립 처리보다 먼저 — 아이 기록을 어른 쪽으로 옮기려고)
        if (age >= KS.AGE.INDEP && FM.Life && FM.Life.independence) { if (c.stage !== 'CHILD') c.stage = c.growth_stage = 'CHILD'; FM.Life.independence(K); }
      }
      needTick();
      if (h >= 8 && x.day !== day()) { x.day = day(); dailyKids(); birthDaily(); schedule(); }
      if (h >= 9 && h <= 21) runQ();
    } catch (e) { console.error('kids', e); }
  });

  // ---------------------------------------------------------
  // 수첩: 아이 페이지 = 육아 앨범
  // ---------------------------------------------------------
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  KS.page = function (K) {
    const x = X(K); if (!x) return '';
    const g = K.child || K.grownUp, age = K.child ? ageOf(K) : null;
    const T = KD.TMP[x.tmp], stl = KD.STYLE[style(K)], a = aunt(K) && byId(aunt(K));
    const ps = (g.parents || []).map(id => nm(id)).join(' · ');
    const tal = talentTop(K).filter(t => t[1] > 0).slice(0, 2).map(([t, n]) => `${KD.TAL[t][1]} ${KD.TAL[t][0]}`).join(' · ');
    const chips = [`${T.icon} 요즘 이런 아이 같아: ${T.hint}`];
    if (mine(K) || (x.care[P] || 0) >= 6) chips.push(`${stl.icon} ${stl.name}`);
    if (a) { const h = KD.AUNT[a.castId]; chips.push(`🧡 두 번째 어른: ${a.name}${h ? ` — ${h[0]}` : ''}`); }
    if (tal) chips.push(`✨ ${tal}`);
    if (K.kidTags && K.kidTags.length) chips.push(`🏷️ ${K.kidTags.join(' · ')}`);
    if (shaded(K)) chips.push('🌫️ 요즘 말이 조금 조심스러워요');
    if (K.grownUp && K.kidJob) chips.push(`💼 ${K.kidJob}`);
    const rows = x.album.slice().sort((p, q) => p.d - q.d).map(e => `<div class="nt-slot on"><b><i>${e.d}일</i>${esc(e.t)}</b><p>${esc(e.line || '')}<span class="kd-h">📏 ${e.h}cm</span></p></div>`).join('');
    return `<div class="kd-pg"><p class="kd-who">👪 ${esc(ps)}${age != null ? ` · ${age}일째 · 📏 ${x.h}cm` : ' · 독립'}</p>
      <div class="nt-pro">${chips.map(c => `<em>${esc(c)}</em>`).join('')}</div>
      <h4 class="kd-ab">📒 ${mine(K) ? '육아 앨범' : (x.care[P] || 0) >= 6 ? '조카 사진' : '자라는 모습'}</h4>
      ${rows || '<p class="nt-empty">아직 남은 사진이 없어요.</p>'}</div>`;
  };
  if (FM.Note && FM.Note.page) {
    const oPage = FM.Note.page;
    FM.Note.page = function (v) {
      try { if (v && (v.child || (v.grownUp && v.grownUp.k2)) && (!v.castId || String(v.castId).startsWith('g_'))) return KS.page(v); } catch (e) { console.error('kids page', e); }
      return oPage.apply(this, arguments);
    };
  }

  // 신의 툴
  if (FM.Vig && FM.Vig.KINDS) {
    Object.assign(FM.Vig.KINDS, { kdBaby: '👶 내 아이 태어나기 (육아 v2)', kdNext: '🧸 내 아이 다음 성장 드라마', kdNpc: '👶 주민 부부 아이 (좋은 소식부터)', kdIndep: '✉️ 내 아이 바로 독립 (편지)' });
    const oRun = FM.Vig.run;
    FM.Vig.run = function (kind) {
      const myKid = () => kids().find(mine);
      const ensureSpouse = () => {
        let sp = FM.Life && FM.Life.spouse && FM.Life.spouse(); if (sp) return sp;
        sp = adultsAll().find(v => v.castId && gOf(v.id) !== gOf(P)) || adultsAll()[0];
        const r = Soc.rel(sp.id, P); r.status = 'MARRIED'; r.since = day();
        S().marriages.push({ spouse_a_id: P, spouse_b_id: sp.id, marriage_stage: 'MARRIED', married_day: day() - 5, marital_satisfaction: 80, matrimonial_home_id: 'home_p_in' });
        return sp;
      };
      if (kind === 'kdBaby') { const sp = ensureSpouse(); Soc.makeChild(P, sp.id); return FM.Cut.manual(() => runQ(true)); }
      if (kind === 'kdNext') {
        let K = myKid(); if (!K) { const sp = ensureSpouse(); K = Soc.makeChild(P, sp.id); st().q = st().q.filter(it => it.id !== K.id); }
        const x = X(K); const due = GROW.find(([, ep]) => !x.seen[ep]); if (!due) return FM.UI.toast('남은 성장 드라마가 없어요');
        K.child.birthDay = day() - due[0]; if (due[0] >= KS.AGE.CHILD) K.child.stage = K.child.growth_stage = 'CHILD'; else if (due[0] >= KS.AGE.TODDLER) K.child.stage = K.child.growth_stage = 'TODDLER';
        FM.bus.emit('outfit', K);
        x.seen[due[1]] = day(); queue(due[1], K.id, true); return FM.Cut.manual(() => runQ(true));
      }
      if (kind === 'kdNpc') {
        const m = couples().find(m => m.spouse_a_id !== P && m.spouse_b_id !== P);
        let a, b; if (m) { a = m.spouse_a_id; b = m.spouse_b_id; } else { const ad = adultsAll(); const A = ad.find(v => gOf(v.id) === 'F' && !Soc.partnerOf(v.id)), B = ad.find(v => gOf(v.id) === 'M' && !Soc.partnerOf(v.id)); if (!A || !B) return; a = A.id; b = B.id; }
        queue('news', a, true, { b }); FM.Cut.manual(() => runQ(true));
        setTimeout(() => { try { Soc.makeChild(a, b); } catch (e) { /* */ } }, 50);
        return;
      }
      if (kind === 'kdIndep') {
        const K = myKid(); if (!K) return FM.UI.toast('내 아이가 없어요');
        K.child.stage = K.child.growth_stage = 'CHILD'; K.child.birthDay = day() - 15; FM.Life.independence(K); return FM.Cut.manual(() => runQ(true));
      }
      return oRun.apply(this, arguments);
    };
  }
})();
