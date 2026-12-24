// =========================================================
// 9단계 — 주민 일상 2편 · 상호작용 2편 (주민 40명) + 공통 상호작용
//   일상: 지나가다 보는 그 사람의 하루 (근처에 있을 때 가끔)
//   상호작용: 플레이어가 끼어드는 회차 (대화 선택지 「🎬」)
//   공통: 선물(좋아함 · 싫어함 · 인생 선물) · 부탁 · 같이 밥 · 무시했을 때 · 오랜만이야 · 플레이어 생일 · 비밀 들킴
//   주민 테마곡(밝은 · 느린 · 단조 편곡) · 주민 고유 화면 전환 · 수첩 단계마다 숨은 대사
//   대본 데이터: daily2data1.js · daily2data2.js (FM.D2DATA)
// =========================================================
(function () {
  'use strict';
  const FM = window.FM, Sim = FM.Sim, Soc = FM.Soc, Cut = FM.Cut;
  const P = 'P';
  const S = () => Sim.get();
  const pl = () => S().player;
  const day = () => Sim.time.day(), hour = () => Sim.time.hour();
  const pick = a => a[(Math.random() * a.length) | 0];
  const chance = p => Math.random() < p;
  const key = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
  const byId = id => (id === P ? pl() : Sim.byId(id));
  const fpOf = (a, b) => ((S().rel[key(a, b)] || {}).friendship_point) || 0;
  const toast = t => FM.bus.emit('toast', t);
  const J = t => (FM.josa ? FM.josa(t) : t);
  const nm = id => (id === P ? pl().name || '나' : (byId(id) || {}).name || '누군가');
  const byCast = c => S().villagers.find(v => v.castId === c && !v.gGone && !v.child);
  const DATA = () => FM.D2DATA || {};
  const D2 = (FM.Daily2 = {});

  // ---------------------------------------------------------
  // 주민 테마곡 · 고유 화면 전환
  // [곡 이름, 파형, 멜로디, bpm, 화면 전환, 옵션]
  // ---------------------------------------------------------
  const TH = {
    c01: ['하프 왈츠', 'sine', 'waltz', 96, 'petals'], c02: ['하이퍼팝', 'square', 'arp', 148, 'heart', { drums: 'chip' }], c03: ['하프와 최면', 'sine', 'twinkle', 60, 'tarot', { pad: true }],
    c04: ['가야금', 'triangle', 'penta', 76, 'tea'], c05: ['토이 피아노', 'square', 'bounce', 120, 'bug', { quiet: true }], c06: ['칼림바 산책', 'sine', 'penta', 100, 'leaf'],
    c07: ['오르골', 'sine', 'twinkle', 84, 'doll'], c08: ['오르골과 페이지 넘기는 소리', 'sine', 'twinkle', 72, 'page'], c09: ['8비트 칩튠', 'square', 'arp', 136, 'pixel', { drums: 'chip', bass: true }],
    c10: ['첼로 독주', 'sawtooth', 'long', 60, 'film', { quiet: true }], c11: ['새벽 동요 허밍', 'sine', 'sparse', 80, 'bread', { pad: true }], c12: ['어쿠스틱 발라드', 'triangle', 'piano', 72, 'note'],
    c13: ['스네어 행진', 'square', 'march', 116, 'whistle', { drums: 'soft' }], c14: ['트로트 아코디언', 'sawtooth', 'waltz', 108, 'yarn', { quiet: true }], c15: ['순정만화 현악', 'triangle', 'long', 72, 'quill', { strings: true }],
    c16: ['브라스 행진곡', 'sawtooth', 'march', 112, 'ball', { bass: true }], c17: ['어쿠스틱 기타', 'triangle', 'folk', 92, 'wood'], c18: ['파도 소리 우쿨렐레', 'triangle', 'island', 104, 'wave'],
    c19: ['라운지 재즈 피아노', 'triangle', 'bossa', 88, 'glass', { drums: 'soft' }], c20: ['피아노 로맨스', 'triangle', 'piano', 68, 'book'], c21: ['로파이 힙합', 'triangle', 'sparse', 80, 'spray', { drums: 'soft', pad: true }],
    c22: ['비발디 피치카토', 'triangle', 'arp', 120, 'sprout'], c23: ['신스 패드', 'sawtooth', 'long', 70, 'radio', { pad: true, quiet: true }], c24: ['판플루트', 'sine', 'penta', 88, 'paint'],
    c25: ['밴조 폴카', 'triangle', 'shanty', 126, 'apple', { bass: true }], c26: ['호른 행진곡', 'sawtooth', 'march', 100, 'anchor', { pad: true }], c27: ['스파이 재즈', 'triangle', 'bossa', 104, 'film', { bass: true }],
    c28: ['느린 일렉트로닉', 'sine', 'sparse', 74, 'pill', { pad: true, drums: 'soft' }], c29: ['플루트와 새소리', 'sine', 'long', 84, 'bird'], c30: ['시티팝', 'square', 'citypop', 110, 'sparkle', { drums: 'soft', bass: true }],
    c31: ['시장 트로트', 'square', 'penta', 118, 'mic', { bass: true }], c32: ['K팝 댄스', 'square', 'citypop', 124, 'star', { drums: 'soft', bass: true }], c33: ['바로크 현악', 'triangle', 'arp', 104, 'cup', { strings: true }],
    c34: ['로파이 재즈', 'triangle', 'bossa', 80, 'zzz', { drums: 'soft' }], c35: ['90년대 댄스', 'square', 'club', 124, 'tako', { drums: true, bass: true }], c36: ['얼후 무협', 'sawtooth', 'penta', 92, 'sword', { quiet: true }],
    c37: ['집시 스윙', 'triangle', 'arp', 140, 'candy', { bass: true }], c38: ['낮은 철국 금속음', 'triangle', 'sparse', 70, 'gear', { bass: true, quiet: true }], c39: ['리코더 동요', 'sine', 'bounce', 116, 'chalk'],
    c40: ['피아노 소품', 'triangle', 'piano', 76, 'ink'],
  };
  D2.TH = TH;

  // 세 가지 편곡: 밝은(일상 · 상호작용) / 느린(회상 · 고백 · 위기) / 단조(우울 맥스 · 흑화)
  function tracks() {
    const Au = FM.Audio; if (!Au || !Au.TRACKS) return;
    Object.keys(TH).forEach((c, i) => {
      const [name, inst, mel, bpm, , o] = TH[c]; const r = 55 + ((i * 5) % 12);
      const maj = [[r, r + 4, r + 7], [r + 7, r + 11, r + 14], [r + 9, r + 12, r + 16], [r + 5, r + 9, r + 12]];
      const min = [[r, r + 3, r + 7], [r + 8, r + 12, r + 15], [r + 3, r + 7, r + 10], [r + 10, r + 14, r + 17]];
      Au.TRACKS['th_' + c] = Object.assign({ name: `${name} (밝은 편곡)`, bpm, chords: maj, mel, inst }, o || {});
      Au.TRACKS['th_' + c + '_s'] = { name: `${name} (느린 편곡)`, bpm: Math.round(bpm * 0.6), chords: [maj[0], maj[2], maj[3], maj[1]], mel: mel === 'piano' ? 'long' : 'piano', inst: 'triangle', quiet: true, pad: true };
      Au.TRACKS['th_' + c + '_m'] = { name: `${name} (단조 편곡)`, bpm: Math.round(bpm * 0.7), chords: min, mel: 'sparse', inst: inst === 'square' ? 'triangle' : inst, quiet: true, pad: true };
    });
  }
  tracks();
  D2.theme = (c, k) => (TH[c] ? 'th_' + c + (k === 's' ? '_s' : k === 'm' ? '_m' : '') : 'calm');
  // 우울 맥스는 주민 테마곡 단조 편곡으로 시작
  if (FM.Gloom && FM.Gloom.EP) {
    for (const k of ['max', 'lock']) {
      const f = FM.Gloom.EP[k]; if (typeof f !== 'function') continue;
      FM.Gloom.EP[k] = function (v) { const c = f.apply(this, arguments); try { if (c && v && TH[v.castId]) { c.bgm = D2.theme(v.castId, 'm'); } } catch (e) { /* */ } return c; };
    }
  }

  // ---------------------------------------------------------
  // 대본 → 컷 (한 줄 = 한 컷)
  //   'A 대사' · 'B 대사' · 'P 대사'(나) · 'K 대사'(아이) · 'N 내레이션' · 'T 속마음'(점선) · 'S 작게'
  //   '! flip'(뒤집기: 3초 침묵 + 느린 편곡) · '! sfx pop' · '! shake' · '! slow' · '! rain' · '! night' · '! sepia' · '! clear' · '! zoom' · '! cutin' · '! photo'
  //   '?' 자리에 선택지
  // ---------------------------------------------------------
  const ICON = { daily: '🎞️', interact: '🎬' };
  // 이름 + 조사 자동 교정: '{A}가' → 하나가 / 민준이 · '{A}와' → 하나와 / 민준과
  const JS = { 가: ['이', '가'], 이: ['이', '가'], 는: ['은', '는'], 은: ['은', '는'], 를: ['을', '를'], 을: ['을', '를'], 와: ['과', '와'], 과: ['과', '와'], 랑: ['이랑', '랑'], 이랑: ['이랑', '랑'], 야: ['아', '야'], 아: ['아', '야'], 예요: ['이에요', '예요'], 이에요: ['이에요', '예요'], 로: ['으로', '로'], 으로: ['으로', '로'] };
  function nameJ(name, j) {
    if (!j) return name;
    const c = name.charCodeAt(name.length - 1), b = c >= 0xac00 && c <= 0xd7a3 ? (c - 0xac00) % 28 : 0;
    if (j === '로' || j === '으로') return name + (b === 0 || b === 8 ? '로' : '으로');
    return name + JS[j][b ? 0 : 1];
  }
  function fill(t, cast) {
    const nm = k => (k === 'P' ? pl().name || '너' : cast[k] ? cast[k].name : '누군가');
    return String(t).replace(/\{([A-JPK])\}(이에요|예요|이랑|으로|가|이|는|은|를|을|와|과|랑|야|아|로)?(?![가-힣])/g, (m, k, j) => nameJ(nm(k), j))
      .replace(/\{([A-JPK])\}/g, (m, k) => nm(k));
  }
  D2.fill = fill;
  function line(code, cast, c, icon) {
    const k = code[0], t = fill(code.slice(2), cast);
    if ('ABCPK'.includes(k)) return cast[k] ? [{ say: k, text: t }] : [];
    if (k === 'T') return [{ say: 'A', text: t, bubble: 'thought' }];
    if (k === 'S') return [{ say: 'A', text: t, bubble: 'small' }];
    if (k === 'N') return [{ narr: t, who: '내레이션', icon: icon || '🎞️' }];
    if (k === '!') {
      const [d, x] = t.split(' ');
      if (d === 'flip') return [{ silence: 2400 }, { bgm: D2.theme(c, 's') }];
      if (d === 'sfx') return [{ sfx: x || 'pop' }];
      if (d === 'shake') return [{ fx: 'shock', at: 'A' }];
      if (d === 'slow') return [{ slow: 2000, at: 'A' }];
      if (d === 'rain') return [{ weather: 'rain' }];
      if (d === 'night') return [{ filter: 'night' }];
      if (d === 'sepia') return [{ filter: 'sepia' }];
      if (d === 'clear') return [{ filter: null }, { weather: null }];
      if (d === 'zoom') return [{ zoomOut: true }];
      if (d === 'cutin') return [{ cutin: x || 'A' }];
      if (d === 'photo') return [{ fx: 'photo', at: 'A' }];
      if (d === 'heart') return [{ fx: 'heart', at: x || 'A' }];
      if (d === 'sweat') return [{ fx: 'sweat', at: x || 'A' }];
      if (d === 'q') return [{ fx: 'question', at: x || 'A' }];
      return [];
    }
    return [];
  }
  const lines = (arr, cast, c, icon) => [].concat(...(arr || []).map(s => line(s, cast, c, icon)));
  D2.lines = lines;
  // 주민 성격에 맞는 기본 선택 (10초 안에 안 고르면)
  function dfltOf(ch, v) {
    if (ch.d) return ch.d;
    return ch.o[0][0];
  }
  // 수첩 단계 → 숨은 대사 (단계 2부터 한 줄씩)
  const slots = v => (FM.Note && FM.Note.slots ? FM.Note.slots(v) : 0);
  function resolveB(E, A) {
    if (!E.b) return null;
    if (E.b === 'kid') return S().villagers.find(v => v.child && v.child.stage !== 'BABY') || null;
    if (E.b === 'any') { const o = S().villagers.filter(v => v !== A && !v.child && !v.gGone && v.castId && !(v.status && v.status.hospital)).sort((a, b) => fpOf(b.id, A.id) - fpOf(a.id, A.id)); return o[0] || null; }
    return byCast(E.b);
  }
  function build(v, kind, idx, opt) {
    const c = v.castId, D = DATA()[c]; if (!D) return null;
    const E = (kind === 'interact' ? D.i : D.d)[idx]; if (!E) return null;
    const cast = { A: v };
    const B = resolveB(E, v); if (B && B !== v) cast.B = B;
    if (kind === 'interact' || E.withP) cast.P = pl();
    const icon = ICON[kind];
    const beats = [{ trans: TH[c] ? TH[c][4] : 'petals' }];
    beats.push({ narr: kind === 'interact' ? `「${v.name}와(과) 나」 ― ${E.t}` : `「${v.name}의 하루」 제${idx + 1}화 ― ${E.t}`, who: '', icon: '🎞️' });
    let body = (E.s || []).slice();
    if (E.alt && !cast.B) body = E.alt.slice();
    const out = [];
    let choiceAt = body.indexOf('?');
    for (let i = 0; i < body.length; i++) {
      if (body[i] === '?' && E.c) { out.push({ choice: { id: 'c', title: fill(E.c.q, cast), opts: E.c.o.map(o => ({ v: o[0], label: fill(o[1], cast) })), dflt: dfltOf(E.c, v) }, then: Object.fromEntries(E.c.o.map(o => [o[0], lines(o[3] || [], cast, c, icon)])) }); continue; }
      out.push(...lines([body[i]], cast, c, icon));
    }
    if (choiceAt < 0 && E.c) out.push({ choice: { id: 'c', title: fill(E.c.q, cast), opts: E.c.o.map(o => ({ v: o[0], label: fill(o[1], cast) })), dflt: dfltOf(E.c, v) }, then: Object.fromEntries(E.c.o.map(o => [o[0], lines(o[3] || [], cast, c, icon)])) });
    beats.push(...out);
    // 숨은 대사: 수첩이 열린 만큼
    const n = Math.max(0, slots(v) - 1);
    if (E.h && n) beats.push(...lines(E.h.slice(0, n), cast, c, icon));
    // 개그 회차는 효과음 하나로 끝
    if (E.g) beats.push({ sfx: E.g === true ? 'pop' : E.g });
    // 여운: 말없는 컷 하나
    beats.push({ filter: null }, { weather: null }, { silence: 1800 }, { narr: fill(E.o || '…', cast), who: '', icon: '🎞️' });
    const CP = kind !== 'interact' && FM.D2CPART && FM.D2CPART[c] && FM.D2CPART[c][idx];
    const PV = kind === 'interact' && FM.animePrev && FM.animePrev[c];
    if (PV) beats.push({ silence: 1200 }, { narr: '― 다음 이야기 예고 ―', who: '', icon: '🎞️' }, { say: 'A', text: PV[(Math.random() * PV.length) | 0] }, { silence: 900 });
    if (CP) beats.push({ silence: 1400 }, { narr: '― C파트 ―', who: '', icon: '🎞️' }, ...lines(CP, cast, c, icon), { filter: null }, { silence: 1200 });
    beats.push({ outcome: 'next', endText: [`${icon} ${E.t}`, fill(E.e || `${v.name}의 하루`, cast)] });
    const other = (kind === 'interact' ? D.i : D.d)[1 - idx];
    const pv = other && (other.s || []).find(x => /^[AB] /.test(x));
    return { cast, place: E.p || placeOf(v), sub: E.t, epLabel: `${kind === 'interact' ? '상호작용' : '일상'} · ${v.name}`, dkind: kind, theme: 'chain', bgm: D2.theme(c),
      beats, preview: pv ? fill(pv.slice(2), cast) : null, byPlayer: kind === 'interact' || (opt && opt.byPlayer),
      resolve: r => {
        try {
          const ch = r && r.c && E.c && E.c.o.find(o => o[0] === r.c);
          const fp = ch ? ch[2] || 0 : kind === 'interact' ? 3 : 0;
          if (fp) Soc.addFriend(v.id, P, fp, Math.max(0, fp / 2), kind === 'interact' ? '함께한 시간' : '');
          if (ch && ch[4]) ch[4](v, cast);
          if (E.after) E.after(v, cast, r);
        } catch (e) { console.error('daily2 resolve', e); }
      } };
  }
  D2.build = build;
  const placeOf = v => { const j = FM.CastJobs && FM.CastJobs.jobOf(v); return (j && j.place !== 'home' && j.place) || 'plaza'; };

  // ---------------------------------------------------------
  // 상태
  // ---------------------------------------------------------
  function st() { const s = S(); if (!s) return null; return s.d2 || (s.d2 = { last: {}, ep: {}, it: {}, at: 0, talk: {}, call: null, fav: {}, bdayDone: -1, gift: {}, life: {}, eat: {} }); }
  D2.state = st;
  const free = v => v && !v.child && !v.staff && !v.visitor && !v.gGone && !v.sceneId && !(v.status && v.status.hospital) && !(v.act && v.act.id === 'sleep') && v.castId && DATA()[v.castId];
  const near = (v, r) => { const p = pl(); return v.loc === p.loc && Math.hypot(v.x - p.x, v.z - p.z) <= (r || Cut.NEAR || 30); };

  // 일상: 근처에 있으면 가끔 (주민마다 이틀에 한 번까지, 두 편을 번갈아)
  function dailyTick(h) {
    const x = st(); if (!x || h < 8 || h > 21) return;
    if (S().time - (x.at || 0) < 150) return;
    const vs = S().villagers.filter(v => free(v) && near(v) && day() - (x.last[v.id] == null ? -9 : x.last[v.id]) >= 2);
    if (!vs.length || !chance(0.35)) return;
    const v = pick(vs), idx = (x.ep[v.id] || 0) % 2;
    const c = build(v, 'daily', idx); if (!c) return;
    x.last[v.id] = day(); x.ep[v.id] = idx + 1; x.at = S().time;
    Cut.enqueue(c);
  }
  // 상호작용 버튼 아이콘: 하는 일에 맞게 (게임 아이콘 세트 안에서)
  const ICO = [[/꽃다발/, '💐'], [/가게 일/, '🧺'], [/방송/, '📺'], [/악플|엽사/, '📱'], [/타로|주문 외우/, '🔮'], [/과수원 지키|밤길/, '🌙'], [/다도|홍차/, '🍵'], [/숨은 메뉴|시식|타코야키/, '🍽️'],
    [/곤충/, '🦋'], [/작명|가사|사인|숙제/, '✏️'], [/물 주기/, '💧'], [/씨앗/, '🌱'], [/인형/, '🧸'], [/물건 찾|잃어버린/, '🔍'], [/낭독|읽어|웹소설|책/, '📖'], [/폐관/, '📚'], [/게임 대결/, '🎮'],
    [/기록 깨기/, '🏆'], [/그림|벽화|그래피티|초상화|색 섞/, '🎨'], [/모델|증명사진|암실/, '📸'], [/반죽/, '🍪'], [/버스킹/, '🎸'], [/순찰/, '🕵️'], [/벌점/, '⚖️'], [/뜨개/, '🎀'], [/연애 상담/, '💌'],
    [/커플 예측/, '💞'], [/패널티킥/, '🎯'], [/응원/, '📣'], [/문패|엔진/, '🔨'], [/나무 고르|숲/, '🌲'], [/낚시/, '🎣'], [/고민|비밀 털어/, '🤫'], [/매너|집사|마술/, '🎩'], [/야경/, '🌃'], [/DJ/, '🎧'],
    [/정원/, '🌷'], [/통역/, '💬'], [/집에 데려다/, '🏠'], [/무전/, '📻'], [/사과/, '🍎'], [/조타실|일반석/, '⛴️'], [/건강/, '🩺'], [/코디|패션쇼/, '👗'], [/맵기/, '🔥'], [/안무/, '🎶'], [/마사지/, '🫧'],
    [/노래/, '🎤'], [/최애/, '💖'], [/고양이/, '🐱'], [/교사/, '🏫']];
  const icoOf = t => { const m = ICO.find(([re]) => re.test(t)); return m ? m[1] : '✨'; };
  // 상호작용: 대화 선택지 (주민마다 하루 한 번)
  const oOpts = Soc.talkOptions;
  Soc.talkOptions = function (v) {
    const O = oOpts.apply(this, arguments);
    try {
      if (!v || v.child || !Array.isArray(O) || !v.castId) return O;
      const D = DATA()[v.castId], x = st(); if (!D || !x) return O;
      const add = [];
      if (D.i && x.it[v.id] !== day() && !v.gGone && !v.gDark) { const idx = ((x.ep['i' + v.id] || 0) % 2); const E = D.i[idx]; if (E) add.push({ id: 'd2:i', label: `${icoOf(E.lb || E.t)} ${E.lb || E.t}` }); }
      const h = hour();
      if (((h >= 11 && h <= 13) || (h >= 18 && h <= 20)) && x.eat[v.id] !== day() && fpOf(v.id, P) >= 10 && D.eat) add.push({ id: 'd2:eat', label: '🍱 같이 밥 먹을래?' });
      if (!add.length) return O;
      const bi = O.findIndex(o => o.id === 'bye');
      O.splice(bi < 0 ? O.length : bi, 0, ...add);
    } catch (e) { console.error('daily2 opts', e); }
    return O;
  };
  const oChoose = Soc.playerChoose;
  Soc.playerChoose = function (v, id, arg) {
    try {
      if (v && typeof id === 'string' && id.startsWith('d2:')) {
        const x = st();
        if (id === 'd2:i') {
          const idx = (x.ep['i' + v.id] || 0) % 2; const c = build(v, 'interact', idx); if (!c) return { text: '…', options: Soc.talkOptions(v) };
          x.it[v.id] = day(); x.ep['i' + v.id] = idx + 1;
          FM.Cut.manual ? FM.Cut.manual(() => Cut.enqueue(c, true)) : Cut.enqueue(c, true);
          return { text: '', options: [], close: true };
        }
        if (id === 'd2:eat') { x.eat[v.id] = day(); const c = eatEp(v); if (c) Cut.enqueue(c, true); return { text: '', options: [], close: true }; }
      }
    } catch (e) { console.error('daily2 choose', e); }
    // 공통 상호작용: 선물 · 부탁 완료 감지
    let Q = null;
    try { if (typeof id === 'string' && id.startsWith('qErrand:')) Q = (Soc.activeQuests ? Soc.activeQuests() : []).find(q => 'qErrand:' + q.id === id); } catch (e) { /* */ }
    const r = oChoose.apply(this, arguments);
    try {
      if (v && v.castId && id === 'gift' && arg) giftHook(v, arg, r);
      if (Q && Q.giver) favorDone(byId(Q.giver));
    } catch (e) { console.error('daily2 hook', e); }
    return r;
  };

  // ---------------------------------------------------------
  // 공통 1 · 선물 반응 3단계 (좋아함 · 싫어함 · 인생 선물)
  // ---------------------------------------------------------
  function giftHook(v, item, r) {
    const D = DATA()[v.castId]; if (!D || !D.life) return;
    const x = st();
    if (D.life[0] === item && !x.life[v.id]) {
      x.life[v.id] = day();
      Soc.addFriend(v.id, P, 15, 10, '인생 선물');
      Cut.enqueue(lifeEp(v), true);
      if (r) { r.text = ''; r.close = true; r.options = []; }
    }
  }
  function lifeEp(v) {
    const D = DATA()[v.castId], L = D.life, it = (FM.D.ITEMS[L[0]] || {}).name || '선물', c = v.castId;
    const cast = { A: v, P: pl() };
    const beats = [{ trans: TH[c][4] }, ...lines([`A …이거, 어디서 났어?`, `N ${it}. ${v.name}의 손이 잠깐 멈췄어요.`, `A ${L[1]}`, '! flip', `A ${L[2]}`, `P …그냥, 너 생각나서.`, `A ${L[3]}`], cast, c, '🎁'),
      { silence: 1800 }, { narr: fill(L[4], cast), who: '', icon: '🎞️' }, { outcome: 'next', endText: ['🎁 인생 선물', `${v.name}에게 ${it}`] }];
    return { cast, place: placeOf(v), sub: '인생 선물', epLabel: `상호작용 · ${v.name}`, dkind: 'interact', theme: 'chain', bgm: D2.theme(c), beats, byPlayer: true };
  }
  D2.lifeEp = lifeEp;

  // ---------------------------------------------------------
  // 공통 2 · 부탁 「한 가지만 들어줘」 — 혐성 주민은 세 번째에야 고맙다고
  // ---------------------------------------------------------
  const rude = v => { const t = (FM.Rel ? FM.Rel.tagsOf(v) : []) || []; return t.includes('까칠') || t.includes('허세'); };
  function favorDone(v) {
    if (!v || !v.castId || !DATA()[v.castId]) return;
    const x = st(); x.fav[v.id] = (x.fav[v.id] || 0) + 1; const n = x.fav[v.id];
    const D = DATA()[v.castId], c = v.castId, cast = { A: v, P: pl() };
    let body;
    if (rude(v) && n < 3) body = [`A …어. 거기 둬.`, `N 고맙다는 말은 없었어요. ${n === 1 ? '한 번째.' : '두 번째.'}`, `T ${D.fav ? D.fav[0] : '…'}`];
    else if (rude(v) && n === 3) body = [`A …야.`, `A …${D.fav ? D.fav[1] : '고마워. 세 번이나. …알아, 늦었지.'}`, '! flip', `P (방금… 고맙다고 한 거지?)`, `A 두 번 말 안 해.`];
    else body = [`A 와, 진짜 해 줬네!`, `A ${D.fav ? D.fav[1] : '고마워. 이거 빚진 걸로 할게.'}`];
    if (n > 3 && rude(v)) body = [`A …또 해 줬네.`, `A ${D.fav ? D.fav[1] : '고마워.'}`];
    const beats = [{ trans: TH[c][4] }, ...lines(body, cast, c, '🙏'), { silence: 1200 }, { outcome: 'next', endText: ['🙏 한 가지만 들어줘', rude(v) && n < 3 ? '(고맙다는 말 대기 중)' : `${v.name}: 고마워`] }];
    Cut.enqueue({ cast, place: placeOf(v), sub: '한 가지만 들어줘', epLabel: `상호작용 · ${v.name}`, dkind: 'interact', theme: 'chain', bgm: D2.theme(c), beats, byPlayer: true }, true);
  }
  D2.favorDone = favorDone;
  // 하루 한 명, 친한 주민이 부탁을 해요
  const FAV_ITEM = { flower: 'tulip', book: 'book', food: 'sandwich', snack: 'cookie', music: 'record', sport: 'protein', fashion: 'sunglasses', science: 'magnifier', fishing: 'fish_catch', tea: 'jujube_tea', luxury: 'espresso', plant: 'tulip', art: 'face_copy', occult: 'candle', party: 'party_popper', plush: 'plush', clean: 'clean_kit', medicine: 'medicine', weird: 'crystal', poem: 'poem_book', romance: 'rose' };
  function favorDaily() {
    const vs = S().villagers.filter(v => free(v) && fpOf(v.id, P) >= 15 && !(Soc.activeQuests ? Soc.activeQuests() : []).some(q => q.giver === v.id));
    if (!vs.length || !chance(0.6)) return;
    const v = pick(vs), likes = v.giftLikes || ['snack'], item = FAV_ITEM[pick(likes)] || 'cookie';
    if (!FM.D.ITEMS[item]) return;
    const D = DATA()[v.castId];
    Soc.addQuest({ type: 'errand', title: `🙏 ${v.name}: 한 가지만 들어줘`, giver: v.id, target: v.id, item, reward: 40, deadline: S().time + 1440 * 2, desc: J(`${v.name}이(가) ${FM.D.ITEMS[item].name}을(를) 부탁했어요. ${D && D.ask ? `"${D.ask}"` : ''}`) });
  }

  // ---------------------------------------------------------
  // 공통 3 · 같이 밥 먹기 (주민마다 먹는 버릇)
  // ---------------------------------------------------------
  function eatEp(v) {
    const D = DATA()[v.castId], c = v.castId, cast = { A: v, P: pl() };
    const e = D.eat;   // [버릇 묘사, 대사, 숨은 버릇]
    const body = [`N ${e[0]}`, `A ${e[1]}`, `P …맛있다.`, `A ${pick(['응.', '…그치.', '다음에 또 와.'])}`];
    if (slots(v) >= 3 && e[2]) body.push(`N ${e[2]}`);
    Soc.addFriend(v.id, P, 4, 2, '같이 밥');
    if (v.hunger != null) v.hunger = Math.max(0, v.hunger - 40);
    const beats = [{ trans: TH[c][4] }, ...lines(body, cast, c, '🍱'), { silence: 1500 }, { outcome: 'next', endText: ['🍱 같이 밥 먹기', `${v.name}의 먹는 버릇`] }];
    return { cast, place: /^(cafe|pub|sushi|matsuri|beachbar)$/.test(placeOf(v)) ? placeOf(v) : 'cafe', sub: '같이 밥 먹기', epLabel: `상호작용 · ${v.name}`, dkind: 'interact', theme: 'chain', bgm: D2.theme(c), beats, byPlayer: true };
  }

  // ---------------------------------------------------------
  // 공통 4 · 말 걸기를 무시했을 때 / 공통 5 · 오랜만이야
  // ---------------------------------------------------------
  function callTick() {
    const x = st(); if (!x) return;
    if (x.call) {
      const v = byId(x.call.id);
      if (S().time - x.call.t >= 60) {
        x.call = null;
        if (v && free(v)) { const c = v.castId, cast = { A: v, P: pl() };
          const beats = [{ trans: TH[c][4] }, ...lines([`N ${v.name}이(가) 손을 반쯤 들다 말았어요.`, `S …바빴나 보다.`, `N 들었던 손이 주머니로 들어갔어요.`], cast, c, '🫥'), { silence: 1400 }, { outcome: 'next', endText: ['🫥 못 들은 척', `${v.name}이(가) 불렀었어요`] }];
          Cut.enqueue({ cast, place: placeOf(v), sub: '못 들은 척', epLabel: `상호작용 · ${v.name}`, dkind: 'interact', theme: 'chain', bgm: 'calm', beats });
          Soc.addFriend(v.id, P, -2, 0, '못 들은 척'); }
      }
      return;
    }
    const vs = S().villagers.filter(v => free(v) && near(v, 14) && fpOf(v.id, P) >= 25);
    if (!vs.length || !chance(0.12)) return;
    const v = pick(vs), D = DATA()[v.castId];
    x.call = { id: v.id, t: S().time };
    if (Sim.say) Sim.say(v, D.call || `${pl().name || '저기'}—!`, 4);
    Sim.emote && Sim.emote(v, '👋', 4);
  }
  const oTalk = Soc.playerTalk;
  Soc.playerTalk = function (v) {
    const r = oTalk.apply(this, arguments);
    try {
      const x = st(); if (!x || !v || v.child || !v.castId) return r;
      if (x.call && x.call.id === v.id) { x.call = null; Soc.addFriend(v.id, P, 2, 1, '불러서 와 줌'); }
      const last = x.talk[v.id]; x.talk[v.id] = day();
      const D = DATA()[v.castId];
      // 오랜만이야 (5일 넘게 안 찾아왔을 때)
      if (D && last != null && day() - last >= 5 && !(v.gGone || v.gDark)) {
        const f = fpOf(v.id, P), k = f >= 50 ? 0 : f >= 15 ? 1 : 2;
        const t = (D.miss || [])[k] || ['오랜만이야! 어디 갔었어?', '…요즘 바빴나 봐.', '…누구시더라.'][k];
        const c = v.castId, cast = { A: v, P: pl() };
        const beats = [{ trans: TH[c][4] }, ...lines([`N ${day() - last}일 만이에요.`, `A ${t}`, k === 0 ? '! heart A' : k === 1 ? 'S …' : '! sfx wind', `N ${['반가운 얼굴.', '서운한 얼굴.', '모른 척하는 얼굴. 그래도 곁눈질은 해요.'][k]}`], cast, c, '⏳'), { silence: 1200 }, { outcome: 'next', endText: ['⏳ 오랜만이야', ['반가움', '서운함', '모른 척'][k]] }];
        Cut.enqueue({ cast, place: placeOf(v), sub: '오랜만이야', epLabel: `상호작용 · ${v.name}`, dkind: 'interact', theme: 'chain', bgm: D2.theme(c, k ? 's' : ''), beats, byPlayer: true }, true);
      }
      // 플레이어 생일 축하 (그날 처음 말 걸 때)
      if (isBday() && D && D.bday && !(x.bdayMsg || {})[v.id]) { x.bdayMsg = x.bdayMsg || {}; x.bdayMsg[v.id] = day(); if (r && typeof r.text === 'string') r.text = `🎂 ${D.bday}\n` + r.text; Soc.addFriend(v.id, P, 2, 1, '생일'); }
    } catch (e) { console.error('daily2 talk', e); }
    return r;
  };

  // ---------------------------------------------------------
  // 공통 6 · 플레이어 생일 — 친한 사람 셋이 깜짝 파티
  // ---------------------------------------------------------
  const hashB = s => { let h = 7; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
  const bday = () => { const p = pl(); if (!p.bday) p.bday = (hashB((p.name || 'P') + 'bd') % 28) + 1; return p.bday; };
  const isBday = () => ((day() - 1) % 28) + 1 === bday();
  D2.bday = bday;
  function bdayParty() {
    const x = st(); if (x.bdayDone === day()) return; x.bdayDone = day();
    const top = S().villagers.filter(v => free(v) && fpOf(v.id, P) >= 20).sort((a, b) => fpOf(b.id, P) - fpOf(a.id, P)).slice(0, 3);
    if (!top.length) { toast('🎂 오늘은 내 생일이에요'); return; }
    const [A, B, C] = top, cast = { A, P: pl() }; if (B) cast.B = B; if (C) cast.C = C;
    const L = id => (DATA()[byId(id).castId] || {}).bday || '생일 축하해!';
    const beats = [{ filter: 'night' }, ...lines(['N 집에 들어서는데, 불이 꺼져 있어요.', '! sfx creak', 'N …누가 있어요. 숨소리가 셋.', '! clear', '! sfx fireworks'], cast, '', '🎂'),
      { say: 'A', text: L(A.id) }, B ? { say: 'B', text: L(B.id) } : { silence: 400 }, C ? { say: 'C', text: L(C.id) } : { silence: 400 },
      ...lines(['A 초 불어! 소원 빌고!'], cast, '', '🎂'),
      { choice: { id: 'c', title: '소원은…', opts: [{ v: 'out', label: '🤫 마음속으로만' }, { v: 'say', label: '📢 "다들 오래오래 이 섬에 있어 줘"' }], dflt: 'out' }, then: { out: lines(['A 뭐 빌었어? …아, 말하면 안 이루어지지.'], cast), say: lines(['A …야, 그런 건 말하면 반칙이지. (눈가를 훔친다)'], cast) } },
      { silence: 1800 }, { narr: '식탁 위 케이크에, 초가 하나 덜 꽂혀 있어요. 누가 먹었대요.', who: '', icon: '🎞️' }, { outcome: 'next', endText: ['🎂 깜짝 생일 파티', J(`${A.name}${B ? ', ' + B.name : ''}${C ? ', ' + C.name : ''}`)] }];
    Cut.enqueue({ cast, place: 'home_p', sub: '깜짝 생일 파티', epLabel: '상호작용 · 내 생일', dkind: 'interact', theme: 'chain', bgm: 'town', beats, byPlayer: true, resolve: () => top.forEach(v => Soc.addFriend(v.id, P, 5, 3, '생일 파티')) }, true);
  }

  // ---------------------------------------------------------
  // 공통 7 · 비밀 들킴 — 플레이어가 퍼뜨린 게 들켰을 때, 주민마다 화내는 방식
  // ---------------------------------------------------------
  const oAdd = Soc.addFriend;
  Soc.addFriend = function (a, b, fp, tr, why) {
    const r = oAdd.apply(this, arguments);
    try {
      if (fp < 0 && (a === P || b === P) && /확인 안 된 소문|소문|비밀|퍼뜨|leak/.test(why || '')) {
        const v = byId(a === P ? b : a); const x = st();
        if (v && v.castId && DATA()[v.castId] && x && (x.angry || {})[v.id] !== day()) { x.angry = x.angry || {}; x.angry[v.id] = day(); setTimeout(() => { try { angerEp(v); } catch (e) { /* */ } }, 0); }
      }
    } catch (e) { /* */ }
    return r;
  };
  function angerEp(v) {
    const D = DATA()[v.castId], c = v.castId, cast = { A: v, P: pl() };
    const an = D.anger || ['…너였구나.', '(말없이 등을 돌린다)'];
    const beats = [{ trans: TH[c][4] }, { bgm: D2.theme(c, 'm') }, ...lines([`N 소문의 출처가 ${pl().name || '나'}였다는 걸, ${v.name}이(가) 알았어요.`, '! cutin A', `A ${an[0]}`, '! flip', `A ${an[1]}`], cast, c, '💢'),
      { silence: 1800 }, { narr: an[2] || '그날 이후, 인사가 반 박자 늦어요.', who: '', icon: '🎞️' }, { outcome: 'next', endText: ['💢 비밀 들킴', `${v.name}이(가) 화났어요`] }];
    Cut.enqueue({ cast, place: placeOf(v), sub: '비밀 들킴', epLabel: `상호작용 · ${v.name}`, dkind: 'interact', theme: 'chain', bgm: D2.theme(c, 'm'), beats, byPlayer: true }, true);
  }

  // ---------------------------------------------------------
  // 시간
  // ---------------------------------------------------------
  let lastDay = -1;
  FM.bus.on('hour', h => {
    try {
      const x = st(); if (!x) return;
      if (h >= 8 && lastDay !== day()) { lastDay = day(); favorDaily(); }
      if (isBday() && h === 19) bdayParty();
      dailyTick(h);
      callTick();
    } catch (e) { console.error('daily2', e); }
  });

  // 신의 툴
  if (FM.Vig && FM.Vig.KINDS) {
    Object.assign(FM.Vig.KINDS, { d2Daily: '🎞️ 가까운 주민 일상 회차', d2Inter: '🎬 가까운 주민 상호작용 회차', d2Life: '🎁 인생 선물 회차', d2Bday: '🎂 내 생일 파티' });
    const oRun = FM.Vig.run;
    FM.Vig.run = function (kind) {
      const nearest = () => S().villagers.filter(v => v.castId && DATA()[v.castId] && !v.child && !v.gGone).sort((a, b) => Math.hypot(a.x - pl().x, a.z - pl().z) - Math.hypot(b.x - pl().x, b.z - pl().z))[0];
      if (kind === 'd2Daily') { const v = nearest(); if (!v) return; const x = st(); const idx = (x.ep[v.id] || 0) % 2; x.ep[v.id] = idx + 1; return Cut.enqueue(build(v, 'daily', idx), true); }
      if (kind === 'd2Inter') { const v = nearest(); if (!v) return; const x = st(); const idx = (x.ep['i' + v.id] || 0) % 2; x.ep['i' + v.id] = idx + 1; return Cut.enqueue(build(v, 'interact', idx), true); }
      if (kind === 'd2Life') { const v = nearest(); if (!v) return; return Cut.enqueue(lifeEp(v), true); }
      if (kind === 'd2Bday') { st().bdayDone = -1; return bdayParty(); }
      return oRun.apply(this, arguments);
    };
  }
})();
