/* =========================================================
 *  🤝 주민 관계 (스토리 바이블 「주민 관계」)
 *   · 주민끼리 관계 수치 -100~100 → 앙숙 / 껄끄러움 / 아는 사이 / 친구 / 절친
 *   · 성향 태그 2개씩 (활발 · 조용 · 다정 · 까칠 · 허세 · 성실 · 엉뚱 · 감성) → 궁합
 *   · 같은 장소에 있으면 하루 한 번 상호작용 (인사 · 수다 · 같이 밥 · 도와주기 · 놀리기 · 말다툼 · 비밀)
 *   · 단계가 바뀌면 그 두 사람의 관계 변화 드라마 (하루 2편까지)
 *   · 비밀 연쇄로 묶인 사이는 연쇄가 풀리기 전까지 수치 상한
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM, Sim = FM.Sim, Soc = FM.Soc;
  if (!Sim || !Soc) return;
  const P = 'P';
  const S = () => Sim.get();
  const day = () => Sim.time.day(), hour = () => Sim.time.hour();
  const pick = a => a[(Math.random() * a.length) | 0];
  const chance = p => Math.random() < p;
  const key = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
  const relRO = (a, b) => S().rel[key(a, b)] || null;
  const RX = (FM.Rel = {});

  // ---------------------------------------------------------
  // 성향 태그
  // ---------------------------------------------------------
  const TAGS = {
    c01: ['조용', '감성'], c02: ['까칠', '허세'], c03: ['허세', '엉뚱'], c04: ['까칠', '성실'], c05: ['활발', '엉뚱'],
    c06: ['다정', '감성'], c07: ['활발', '엉뚱'], c08: ['조용', '까칠'], c09: ['활발', '까칠'], c10: ['까칠', '성실'],
    c11: ['까칠', '다정'], c12: ['활발', '까칠'], c13: ['성실', '감성'], c14: ['엉뚱', '다정'], c15: ['감성', '엉뚱'],
    c16: ['허세', '활발'], c17: ['다정', '활발'], c18: ['조용', '다정'], c19: ['성실', '허세'], c20: ['감성', '까칠'],
    c21: ['허세', '활발'], c22: ['까칠', '성실'], c23: ['허세', '엉뚱'], c24: ['감성', '까칠'], c25: ['엉뚱', '조용'],
    c26: ['허세', '성실'], c27: ['엉뚱', '활발'], c28: ['조용', '다정'], c29: ['엉뚱', '조용'], c30: ['허세', '활발'],
    c31: ['활발', '다정'], c32: ['활발', '감성'], c33: ['성실', '엉뚱'], c34: ['까칠', '조용'], c35: ['다정', '엉뚱'],
    c36: ['활발', '성실'], c37: ['엉뚱', '허세'], c38: ['성실', '조용'], c39: ['활발', '다정'], c40: ['조용', '감성'],
  };
  const GOOD = { 활발: ['다정', '허세'], 조용: ['다정', '성실'], 다정: ['활발', '조용', '다정', '허세', '성실', '엉뚱', '감성'], 까칠: ['성실', '엉뚱'], 허세: ['활발', '엉뚱'], 성실: ['조용', '까칠'], 엉뚱: ['활발', '허세'], 감성: ['다정', '조용'] };
  const CLASH = { 활발: ['조용', '까칠'], 조용: ['활발', '허세'], 다정: [], 까칠: ['활발', '허세', '다정'], 허세: ['까칠', '성실'], 성실: ['허세', '엉뚱'], 엉뚱: ['성실'], 감성: ['까칠'] };
  const tagsOf = v => (v && v.kidTags && v.kidTags.length ? v.kidTags : null) || (v && FM.CASTPRO && FM.CASTPRO[v.castId] && FM.CASTPRO[v.castId].tags) || (v && TAGS[v.castId]) || ['다정', '조용'];
  RX.TAGS = TAGS; RX.tagsOf = tagsOf;
  // 궁합 -4 ~ +4
  function compat(a, b) {
    let s = 0;
    for (const x of tagsOf(a)) for (const y of tagsOf(b)) {
      if (GOOD[x].includes(y) || GOOD[y].includes(x)) s += 1;
      else if (CLASH[x].includes(y) || CLASH[y].includes(x)) s -= 1;
    }
    return Math.max(-4, Math.min(4, s));
  }
  RX.compat = compat;

  // 단계 이름 (바이블 5단계)
  const STAGE5 = { FOE: '앙숙', AWKWARD: '껄끄러움', ACQUAINTANCE: '아는 사이', FRIEND: '친구', GOOD_FRIEND: '친구', BEST_FRIEND: '절친' };
  RX.stageName = st => STAGE5[st] || '아는 사이';
  RX.stageOf = (a, b) => { const r = relRO(a, b); return r ? r.friendship_stage : 'ACQUAINTANCE'; };
  RX.value = (a, b) => { const r = relRO(a, b); return r ? Math.round(r.friendship_point) : 0; };

  // ---------------------------------------------------------
  // 저장 상태
  // ---------------------------------------------------------
  function st() {
    const s = S(); if (!s) return null;
    const x = s.rx || (s.rx = {});
    if (x.met === undefined || x.metDay !== day()) { x.met = {}; x.metDay = day(); }
    x.dr = x.dr && x.dr.day === day() ? x.dr : { day: day(), n: 0 };
    x.seen = x.seen || {};      // "a|b" → { 드라마종류: 날 }
    return x;
  }
  RX.state = st;
  const V = () => S().villagers.filter(v => !v.child && v.castId && TAGS[v.castId]);
  const awake = v => v && !(v.act && v.act.id === 'sleep') && !(v.status && v.status.hospital) && !v.sceneId && !v.away;

  // ---------------------------------------------------------
  // 비밀 연쇄로 묶인 사이: 연쇄가 풀리기 전까지 수치 상한
  // ---------------------------------------------------------
  const CHAIN_CAP = [{ chain: 'B', cast: ['c13', 'c26', 'c38'], cap: 25 }];
  function capOf(A, B) {
    if (!A || !B) return null;
    for (const c of CHAIN_CAP) {
      if (!c.cast.includes(A.castId) || !c.cast.includes(B.castId)) continue;
      const ch = FM.Note && FM.Note.chainState ? FM.Note.chainState(c.chain) : null;
      if (ch && ch.done) return null;
      return c.cap;
    }
    return null;
  }
  RX.capOf = capOf;
  const oAdd = Soc.addFriend;
  Soc.addFriend = function (a, b, dfp, dtr, why) {
    const r = oAdd.apply(this, arguments);
    try {
      if (r && a !== P && b !== P) {
        const cap = capOf(Sim.byId(a), Sim.byId(b));
        if (cap !== null && r.friendship_point > cap) { r.friendship_point = cap; Soc.restage && Soc.restage(r); }
      }
    } catch (e) { /* */ }
    return r;
  };

  // ---------------------------------------------------------
  // 주민끼리의 만남 (같은 장소 · 하루 한 번)
  // ---------------------------------------------------------
  const SAY = {
    greet: [['좋은 아침!', '오, 안녕~'], ['어, 왔어?', '응, 너도'], ['안녕하세요.', '…네, 안녕하세요.']],
    chat: [['어제 그거 봤어?', '봤지! 완전 웃겼어'], ['오늘 날씨 좋다', '그치? 산책하기 딱이야'], ['요즘 뭐 하고 지내?', '그냥 이것저것~ 너는?'], ['이거 맛있다?', '그치, 나도 여기 단골이야']],
    meal: [['같이 먹을래?', '좋아, 자리 있어?'], ['한 입 먹어 볼래?', '오, 고마워!']],
    help: [['그거 무거워 보이는데, 들어 줄게', '어, 고마워!'], ['도와줄까?', '진짜? 살았다~']],
    tease: [['너 오늘 머리 왜 그래? ㅋㅋ', '야!'], ['또 늦잠 잤지?', '아니거든?!'], ['그 옷 어디서 샀어? 용감하다', '…칭찬이야 욕이야?']],
    argue: [['그 말은 좀 아니지', '내가 뭘?'], ['너 진짜 왜 그래?', '너야말로!'], ['또 시작이네', '누가 할 소리!']],
    secret: [['너한테만 말하는 건데…', '…응, 말해 봐'], ['이건 비밀이야', '약속할게']],
    avoid: [['…', '(못 본 척)']],
  };
  const EMO = { greet: '👋', chat: '💬', meal: '🍙', help: '💪', tease: '😜', argue: '⚡', secret: '🤫', avoid: '💢' };
  const DELTA = { greet: 1, chat: 3, meal: 5, help: 6, secret: 12, argue: -8, avoid: 0 };
  const WHY = { greet: '인사', chat: '수다', meal: '같이 밥', help: '도와주기', tease: '놀리기', argue: '말다툼', secret: '비밀 털어놓기', avoid: '외면' };

  function choose(a, b, r) {
    const stg = r.friendship_stage, fp = r.friendship_point || 0, c = compat(a, b);
    const gloom = ((a.depression || 0) + (b.depression || 0)) / 200;
    if (stg === 'FOE') return chance(0.6) ? 'argue' : 'avoid';
    if (stg === 'AWKWARD') return chance(0.25 + gloom * 0.3) ? 'argue' : 'greet';
    const h = hour();
    const W = {
      greet: 3, chat: 3 + c * 0.6,
      meal: (h >= 11 && h <= 13) || (h >= 17 && h <= 19) ? 1.2 + Math.max(0, c) * 0.3 : 0.2,
      help: 0.8 + (fp >= 30 ? 0.6 : 0),
      tease: c < 0 ? 1.6 : 0.8,
      argue: (c < 0 ? 0.9 - c * 0.35 : 0.15) + gloom * 1.2,
      secret: fp >= 60 && fp < 70 ? 1.4 : 0,
    };
    let sum = 0; for (const k in W) { W[k] = Math.max(0, W[k]); sum += W[k]; }
    let x = Math.random() * sum;
    for (const k in W) { x -= W[k]; if (x <= 0) return k; }
    return 'greet';
  }
  function near(v, p, d) { return v.loc === p.loc && Math.hypot(v.x - p.x, v.z - p.z) < d; }
  function show(a, b, kind, good) {
    const lines = pick(SAY[kind] || SAY.greet);
    const later = (s, f) => setTimeout(f, s * 1000);
    if (kind === 'avoid') { Sim.emote(a, '💢', 2.5); later(0.6, () => Sim.emote(b, '😤', 2.5)); return; }
    Sim.say(a, lines[0], 3); Sim.emote(a, EMO[kind], 2.4);
    later(1.6, () => { Sim.say(b, kind === 'tease' && good ? 'ㅋㅋㅋ 야아~' : lines[1], 2.8); Sim.emote(b, kind === 'argue' ? '⚡' : kind === 'tease' ? (good ? '😆' : '😠') : '😊', 2.4); });
  }
  function meet(a, b) {
    const x = st(); const k = key(a.id, b.id);
    if (x.met[k]) return null;
    x.met[k] = 1;
    const r = Soc.rel(a.id, b.id);
    const kind = choose(a, b, r);
    const c = compat(a, b);
    let d = DELTA[kind];
    let good = true;
    if (kind === 'tease') { good = c >= 0; d = good ? 2 : -4; }
    const p = S().player;
    const seen = p && near(a, p, 18) && near(b, p, 18);
    if (d) Soc.addFriend(a.id, b.id, d, d > 0 ? d / 2 : d / 2, WHY[kind]);
    if (kind === 'argue') {
      r.argues = (r.argues || 0) + 1; r.lastConflict = day();
      if (!r.fought) { r.fought = day(); queueDrama('fight', a, b); }
    }
    if (kind === 'secret' && FM.Note && FM.Note.secretHint) FM.Note.secretHint(a, b);
    if (seen) show(a, b, kind, good);
    FM.bus.emit('rxMeet', { a: a.id, b: b.id, kind, good, seen });
    return kind;
  }
  RX.meet = meet;
  function hourly() {
    const x = st(); if (!x) return;
    const h = hour(); if (h < 7 || h > 22) return;
    const by = {};
    for (const v of V()) if (awake(v)) (by[v.loc] = by[v.loc] || []).push(v);
    let n = 0;
    for (const loc in by) {
      const vs = by[loc]; if (vs.length < 2) continue;
      // 바깥은 넓으니 가까이 있는 사람끼리만, 실내는 같은 방이면 만남
      for (let i = 0; i < vs.length && n < 10; i++) for (let j = i + 1; j < vs.length && n < 10; j++) {
        const a = vs[i], b = vs[j];
        if (loc === 'island' && Math.hypot(a.x - b.x, a.z - b.z) > 9) continue;
        if (!chance(loc === 'island' ? 0.55 : 0.35)) continue;
        if (meet(a, b)) n++;
      }
    }
  }
  FM.bus.on('hour', () => { try { hourly(); } catch (e) { console.error('rel hour', e); } });

  // ---------------------------------------------------------
  // 관계 변화 드라마
  // ---------------------------------------------------------
  // 성향 태그에 따라 대사가 바뀜: [태그] → 대사
  const by = (v, m) => { for (const t of tagsOf(v)) if (m[t]) return m[t]; return m._; };
  const DR = {
    friend: {
      title: '그럼 내일도?', bgm: 'calm', place: ['bridge', 'park', 'breakwater'],
      beats: (A, B) => [
        { narr: '해가 기울 무렵. 하루 종일 같이 있던 두 사람이 갈림길에 섰다.', who: '내레이션', icon: '🌇', shot: ['wide'] },
        { say: 'A', text: by(A, { 활발: '오늘 진짜 재밌었다! 시간 순삭이야', 조용: '…오늘, 생각보다 즐거웠어', 까칠: '뭐, 나쁘진 않았어', 허세: '역시 나랑 놀면 재밌지?', _: '오늘 고마웠어. 즐거웠어' }) },
        { say: 'B', text: by(B, { 다정: '나도! 너랑 있으니까 편하더라', 까칠: '…그래. 인정할게', 엉뚱: '우리 오늘 몇 시간 떠든 거야? ㅋㅋ', _: '나도 그랬어' }) },
        { silence: 1400 },
        { say: 'A', text: '그럼…', bubble: 'small' },
        { say: 'B', text: '그럼…', bubble: 'small' },
        { zoomOut: 'A', t: 2200 },
        { say: 'A', text: '내일도?' },
        { say: 'B', text: '내일도? …ㅋㅋ 같이 말했다' },
        { emo: 'A', e: '😊' },
        { outcome: 'next', endText: ['🌇 그럼 내일도?', `${A.name}와(과) ${B.name}, 이제 친구예요.`] },
      ],
    },
    best: {
      title: '너한테만 말하는 건데', bgm: 'piano', place: ['cliff_lawn', 'breakwater', 'pavilion'],
      beats: (A, B) => [
        { filter: 'sepia' },
        { narr: '해 질 녘, 둘만 남은 자리.', who: '내레이션', icon: '🎞️', shot: ['wide'] },
        { say: 'A', text: '있잖아… 너한테만 말하는 건데.', bubble: 'small' },
        { say: 'B', text: '…응. 천천히 해.' },
        { say: 'A', text: by(A, { 허세: '나 사실 하나도 안 괜찮아. 맨날 괜찮은 척하는 거야.', 까칠: '나 사람한테 상처 주는 거, 일부러 그러는 거 아니야. 무서워서 그래.', 활발: '나 혼자 있으면 엄청 조용해. 다들 모르지만.', 성실: '실수하는 게 너무 무서워. 그래서 밤에 몇 번씩 다시 확인해.', _: '나 사실… 여기 처음 왔을 때 많이 외로웠어.' }) },
        { silence: 2200 },
        { say: 'B', text: by(B, { 다정: '말해 줘서 고마워. 이제 혼자 아니야.', 까칠: '…바보. 그걸 왜 이제 말해.', 엉뚱: '그럼 이제 우리 둘만 아는 거다. 손가락 걸어.', _: '그 얘기, 아무한테도 안 할게.' }) },
        { emo: 'A', e: '🥹' },
        { filter: null },
        { outcome: 'next', endText: ['🎞️ 너한테만 말하는 건데', `${A.name}와(과) ${B.name}, 이제 절친이에요.`] },
      ],
    },
    fight: {
      title: '그 말은 좀 아니지', bgm: 'calm', place: null,
      beats: (A, B) => [
        { say: 'A', text: by(A, { 까칠: '솔직히 말해서, 네 방식 좀 별로야.', 허세: '그 정도는 나도 눈 감고 해.', 활발: '야, 너 너무 느려! 답답해!', 엉뚱: '그거 완전 이상한데? ㅋㅋ', _: '나라면 그렇게 안 했을 텐데.' }) },
        { say: 'B', text: '…지금 뭐라고 했어?', hot: false },
        { say: 'B', text: '그 말은 좀 아니지.', hot: true },
        { silence: 3000 },
        { say: 'A', text: '…아니, 내 말은 그게 아니라', bubble: 'small' },
        { say: 'B', text: '됐어. 오늘은 그만하자.' },
        { zoomOut: 'B', t: 2400 },
        { outcome: 'next', endText: ['⚡ 그 말은 좀 아니지', `${A.name}와(과) ${B.name}이(가) 처음으로 다퉜어요.`] },
      ],
    },
    foe: {
      title: '다신 말 걸지 마', bgm: 'calm', place: ['plaza'],
      beats: (A, B, C) => [
        { narr: '사람들이 오가는 한낮. 목소리가 점점 커진다.', who: '내레이션', icon: '👀', shot: ['wide'] },
        { say: 'A', text: '너 때문에 다 망쳤잖아!', hot: true },
        { say: 'B', text: '내 탓이라고? 처음부터 네가 문제였어!', hot: true },
        { silhouette: 'A', t: 1200 },
        { silhouette: false },
        { say: 'A', text: '…다신 나한테 말 걸지 마.' },
        { say: 'B', text: '바라던 바야.' },
        { silence: 2400 },
      ].concat(C ? [{ say: 'C', text: '(마이크를 켠다) 아- 아-, 섬 주민 여러분… 방금 광장에서요…', bubble: 'small' }] : [], [
        { outcome: 'next', endText: ['💢 다신 말 걸지 마', `${A.name}와(과) ${B.name}, 앙숙이 됐어요.`] },
      ]),
    },
    makeup: {
      title: '비 오는 날 우산 하나', bgm: 'rain', place: ['metro', 'busk', 'pavilion'],
      beats: (A, B) => [
        { weather: 'rain' },
        { narr: '갑자기 쏟아진 비. 좁은 처마 밑에 하필 두 사람.', who: '내레이션', icon: '☔', shot: ['wide'] },
        { say: 'A', text: '…', bubble: 'small' },
        { say: 'B', text: '…', bubble: 'small' },
        { silence: 2600 },
        { say: 'A', text: by(A, { 까칠: '…저번엔, 내가 좀 심했어.', 허세: '내가 먼저 말하는 거 아니다? …미안.', 조용: '그때… 미안했어.', _: '그날 일, 계속 마음에 걸렸어.' }) },
        { say: 'B', text: by(B, { 까칠: '…늦었어. 근데 받아 줄게.', 다정: '나도. 나도 미안해.', 엉뚱: '비 그치면 떡볶이 사. 그럼 끝.', _: '…나도 미안해.' }) },
        { say: 'A', text: '우산 하나밖에 없는데. 같이 쓸래?' },
        { weather: null },
        { outcome: 'next', endText: ['☔ 비 오는 날 우산 하나', `${A.name}와(과) ${B.name}이(가) 화해했어요.`] },
      ],
    },
  };

  // 역전 · 멀어짐 · 삼각관계 (바이블 「관계 변화 드라마」 나머지 셋)
  Object.assign(DR, {
    misread: {
      title: '오해', bgm: 'piano', place: ['plaza', 'stairs', 'bridge'],
      beats: (A, B) => [
        { narr: '소문은 하루 만에 섬을 한 바퀴 돌았다.', who: '', shot: ['wide'] },
        { say: 'A', text: '…그 얘기, 들었어?', bubble: 'small' },
        { say: 'B', text: '응. 나도 오늘 처음 들었어.' },
        { silence: 1800 },
        { say: 'A', text: by(A, { 까칠: '왜 다들 나한테 와서 물어보는 건데.', 허세: '하, 내가 그런 걸로 흔들릴 사람으로 보이나.', 활발: '다들 나한테만 물어봐. 웃기지?', _: '근데 왜 다들 나한테 물어보는 걸까.' }) },
        { say: 'B', text: '…나한테도.', bubble: 'small' },
        { silence: 2400 },
        { say: 'A', text: '우리, 당분간 좀 떨어져 있자. 괜히 말 나오니까.' },
        { say: 'B', text: by(B, { 까칠: '…그러든가.', 다정: '…응. 근데 너 잘못 아닌 거 알아.', _: '…그래.' }) },
        { zoomOut: 'A', t: 2800 },
        { outcome: 'next', endText: ['오해', `${A.name}와(과) ${B.name} 사이가 소문 때문에 어색해졌어요.`] },
      ],
    },
    reverse: {
      title: '원수가 제일 잘 안다', bgm: 'piano', place: ['breakwater', 'beach', 'park'],
      beats: (A, B) => [
        { weather: 'storm' },
        { narr: '바람이 거세진 오후. 누군가 발을 헛디뎠다.', who: '', shot: ['wide'] },
        { say: 'B', text: '…윽.', bubble: 'small' },
        { slow: true },
        { narr: '가장 먼저 달려온 건, 제일 싫어하던 사람이었다.', who: '' },
        { slow: false },
        { say: 'A', text: by(A, { 까칠: '바보야. 거기 미끄럽다고 했잖아.', 허세: '내가 아니었으면 어쩔 뻔했어.', 다정: '괜찮아? 어디 다쳤어?', _: '…괜찮아? 일어나 봐.' }) },
        { say: 'B', text: '…왜 네가 와.' },
        { silence: 2200 },
        { say: 'A', text: '너 어디가 약한지, 내가 제일 잘 알잖아. 맨날 싸웠으니까.' },
        { say: 'B', text: by(B, { 까칠: '…짜증 나. 근데 고마워.', 엉뚱: '원수가 구해 주는 거, 이거 완전 드라마잖아.', _: '……고마워. 진짜로.' }) },
        { weather: null },
        { zoomOut: 'A', t: 2600 },
        { outcome: 'next', endText: ['원수가 제일 잘 안다', `${A.name}와(과) ${B.name}, 이제 절친이에요.`] },
      ],
    },
    drift: {
      title: '요즘 왜 연락 안 해?', bgm: 'piano', place: ['cafe', 'plaza', 'pavilion'],
      beats: (A, B) => [
        { narr: '늘 둘이 앉던 자리. 오늘은 한 사람만 앉아 있다.', who: '', shot: ['wide'] },
        { say: 'A', text: '…', bubble: 'small' },
        { narr: '한참 뒤. 다른 한 사람이 바쁜 걸음으로 지나가다 멈춘다.', who: '' },
        { say: 'B', text: '어? 여기 있었어?' },
        { say: 'A', text: '요즘 왜 연락 안 해?' },
        { say: 'B', text: by(B, { 허세: '아, 요즘 좀 바빠서. 알잖아.', 다정: '미안해… 요즘 정신이 없었어.', 까칠: '…바빴어. 변명은 안 할게.', _: '아… 미안. 요즘 좀 그랬지.' }) },
        { silence: 2400 },
        { say: 'A', text: by(A, { 까칠: '됐어. 그냥, 의자가 하나 비어 있길래.', 활발: '괜찮아! …아니, 사실 좀 서운했어.', 조용: '…괜찮아. 그냥 보고 싶었어.', _: '괜찮아. 그냥… 가끔은 와 줘.' }) },
        { say: 'B', text: '…응. 이번 주에 꼭.' },
        { zoomOut: 'A', t: 2600 },
        { outcome: 'next', endText: ['요즘 왜 연락 안 해?', `${A.name}와(과) ${B.name} 사이에 빈 의자가 생겼어요.`] },
      ],
    },
    triangle: {
      title: '둘 다 내 친구야', bgm: 'calm', place: ['plaza', 'cafe'],
      beats: (A, B, C) => [
        { narr: '약속 장소에 도착한 두 사람이 서로를 보고 굳는다.', who: '', shot: ['wide'] },
        { say: 'A', text: '…쟤도 불렀어?' },
        { say: 'B', text: '나 간다.' },
        { say: 'C', text: '잠깐만. 둘 다 앉아.' },
        { silence: 2000 },
        { say: 'C', text: by(C, { 다정: '둘 다 내 친구야. 둘 중에 고르라고 하지 마.', 까칠: '나 중간에서 피곤해. 오늘은 그냥 셋이 밥 먹어.', 엉뚱: '오늘 메뉴는 화해 정식입니다. 거부권 없음.', _: '둘 다 내 친구야. 오늘 한 끼만, 같이 먹자.' }) },
        { say: 'A', text: '…밥만 먹는 거다.', bubble: 'small' },
        { say: 'B', text: '…나도. 밥만.', bubble: 'small' },
        { zoomOut: 'C', t: 2600 },
        { outcome: 'next', endText: ['둘 다 내 친구야', `${C ? C.name : '친구'}이(가) 두 앙숙 사이에 섰어요.`] },
      ],
    },
  });
  RX.DRAMAS = DR;
  function queueDrama(kind, a, b, force, c3) {
    const x = st(); if (!x || !FM.Cut) return false;
    const def = DR[kind]; if (!def || !a || !b) return false;
    const k = key(a.id, b.id);
    const seen = x.seen[k] || (x.seen[k] = {});
    if (!force) {
      if (seen[kind]) return false;
      if (x.dr.n >= 2) return false;
      if (!awake(a) || !awake(b)) return false;
    }
    const bom = kind === 'foe' ? S().villagers.find(v => v.castId === 'c31' && v.id !== a.id && v.id !== b.id) : null;
    const third = c3 || bom; if (kind === 'triangle' && !third) return false;
    const cast = { A: a, B: b }; if (third) cast.C = third;
    const c = { cast, beats: def.beats(a, b, third), place: def.place ? pick(def.place) : undefined, dkind: 'relation', theme: 'chain', sub: def.title, epLabel: `관계 변화 · ${def.title}`, bgm: def.bgm,
      resolve: () => { FM.bus.emit('rxDramaSeen', { a: a.id, b: b.id, kind }); } };
    const ok = force ? FM.Cut.manual(() => FM.Cut.enqueue(c, true)) : FM.Cut.enqueue(c);
    if (ok !== false) { seen[kind] = day(); x.dr.n++; }
    return ok !== false;
  }
  RX.drama = queueDrama;
  FM.bus.on('relStage', e => {
    try {
      const a = Sim.byId(e.a), b = Sim.byId(e.b);
      if (!a || !b || a.child || b.child || !TAGS[a.castId] || !TAGS[b.castId]) return;
      const r = relRO(a.id, b.id); if (!r) return;
      const O = ['FOE', 'AWKWARD', 'ACQUAINTANCE', 'FRIEND', 'GOOD_FRIEND', 'BEST_FRIEND'];
      const up = O.indexOf(e.st) > O.indexOf(e.prev);
      if (e.st === 'FOE') { r.wasFoe = day(); r.everFoe = day(); queueDrama('foe', a, b); }
      else if (up && e.st === 'BEST_FRIEND' && r.everFoe) { r.everFoe = 0; queueDrama('reverse', a, b); }
      else if (up && (e.prev === 'FOE' || (e.prev === 'AWKWARD' && r.wasFoe)) && O.indexOf(e.st) >= 2) { r.wasFoe = 0; queueDrama('makeup', a, b); }
      else if (up && e.st === 'FRIEND' && e.prev === 'ACQUAINTANCE') queueDrama('friend', a, b);
      else if (up && e.st === 'BEST_FRIEND') queueDrama('best', a, b);
    } catch (err) { console.error('relStage', err); }
  });

  // 매일: 절친이 멀어짐 (한쪽이 연애·육아로 바빠지고 사흘 넘게 안 만남) · 삼각관계 (앙숙 둘 다와 친한 사람)
  FM.bus.on('day', () => {
    try {
      const x = st(); if (!x) return;
      const vs = V();
      const busyLife = v => !!Soc.partnerOf(v.id) || S().villagers.some(c => c.child && c.child.parents && c.child.parents.includes(v.id));
      let n = 0;
      for (let i = 0; i < vs.length && n < 1; i++) for (let j = i + 1; j < vs.length && n < 1; j++) {
        const a = vs[i], b = vs[j], r = relRO(a.id, b.id); if (!r || r.friendship_stage !== 'BEST_FRIEND') continue;
        if (day() - (r.lastDay || day()) < 3) continue;
        const ba = busyLife(a), bb = busyLife(b); if (ba === bb) continue;
        if (chance(0.35) && queueDrama('drift', ba ? b : a, ba ? a : b)) { Soc.addFriend(a.id, b.id, -4, -2, '멀어짐'); n++; }
      }
      if (!chance(0.4)) return;
      for (const c of vs) {
        const fr = vs.filter(o => o !== c && (relRO(c.id, o.id) || {}).friendship_point >= 50);
        for (let i = 0; i < fr.length; i++) for (let j = i + 1; j < fr.length; j++) {
          const r = relRO(fr[i].id, fr[j].id);
          if (r && r.friendship_stage === 'FOE' && !r.triDay && queueDrama('triangle', fr[i], fr[j], false, c)) { r.triDay = day(); Soc.addFriend(fr[i].id, fr[j].id, 12, 6, '셋이 밥'); return; }
        }
      }
    } catch (err) { console.error('rel day', err); }
  });

  // 헛소문이 퍼지면 소문 속 두 사람이 함께 어색해짐 → 「오해」
  FM.bus.on('rumorFake', r => {
    try {
      const [a, b] = (r && r.who || []).map(id => Sim.byId(id));
      if (!a || !b || a.child || b.child || !TAGS[a.castId] || !TAGS[b.castId]) return;
      Soc.addFriend(a.id, b.id, -6, -4, '헛소문');
      queueDrama('misread', a, b);
    } catch (err) { console.error('rumor misread', err); }
  });

  // 신의 툴: 관계 변화 드라마 바로 보기 (아무 두 주민)
  if (FM.Vig && FM.Vig.KINDS) {
    const T = { rxFriend: ['friend', '🌇 관계 변화 「그럼 내일도?」'], rxBest: ['best', '🎞️ 관계 변화 「너한테만 말하는 건데」'], rxFight: ['fight', '⚡ 관계 변화 「그 말은 좀 아니지」'], rxFoe: ['foe', '💢 관계 변화 「다신 말 걸지 마」'], rxMisread: ['misread', '관계 변화 「오해」'], rxReverse: ['reverse', '관계 변화 「원수가 제일 잘 안다」'], rxDrift: ['drift', '관계 변화 「요즘 왜 연락 안 해?」'], rxMakeup: ['makeup', '☔ 관계 변화 「비 오는 날 우산 하나」'] };
    for (const k in T) FM.Vig.KINDS[k] = T[k][1];
    const oRun = FM.Vig.run;
    FM.Vig.run = function (kind) {
      if (T[kind]) {
        const vs = V().filter(awake); const a = pick(vs), b = pick(vs.filter(v => v !== a));
        if (!a || !b) return FM.UI.toast('주민이 부족해요');
        return queueDrama(T[kind][0], a, b, true);
      }
      return oRun.apply(this, arguments);
    };
  }
})();
