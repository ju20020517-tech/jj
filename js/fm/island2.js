// =========================================================
// 9단계 — 섬 사건 14편 · 계절 회차 12편
//   사건: 2~3일에 한 번, 낮(9~20시)에 섬 전체가 휘말리는 일. 출연진은 그때그때 섬 사정대로.
//   계절: 7일마다 계절이 바뀜(봄 → 여름 → 가을 → 겨울). 계절 안에서 1 · 3 · 5일째 저녁에 한 편씩.
//   선택은 관계 수치 · 인연(운명 보정) · 섬 규칙에 남음.
// =========================================================
(function () {
  'use strict';
  const FM = window.FM, Sim = FM.Sim, Soc = FM.Soc, Cut = FM.Cut;
  const P = 'P';
  const S = () => Sim.get();
  const pl = () => S().player;
  const day = () => Sim.time.day();
  const pick = a => a[(Math.random() * a.length) | 0];
  const shuffle = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
  const key = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
  const fpOf = (a, b) => ((S().rel[key(a, b)] || {}).friendship_point) || 0;
  const toast = t => FM.bus.emit('toast', t);
  const adults = () => S().villagers.filter(v => !v.child && !v.gGone && !(v.status && v.status.hospital));
  const byCast = c => adults().find(v => v.castId === c);
  const topFp = (n, ex) => adults().filter(v => !(ex || []).includes(v)).sort((a, b) => fpOf(b.id, P) - fpOf(a.id, P)).slice(0, n);
  const anyOf = (n, ex) => shuffle(adults().filter(v => !(ex || []).includes(v))).slice(0, n);
  const add = (v, n, why) => { if (v && n) Soc.addFriend(v.id, P, n, Math.max(0, n / 2), why || '섬의 일'); };
  const addNpc = (a, b, n, why) => { if (a && b && a !== b) Soc.addFriend(a.id, b.id, n, Math.max(0, n / 2), why || '섬의 일'); };
  const IS = (FM.Island2 = {});
  let curSeason = -1;

  // ---------------------------------------------------------
  // 대본 → 컷 (daily2 문법 + 출연 글자 D~J)
  // ---------------------------------------------------------
  const fill = (t, cast) => FM.Daily2.fill(t, cast);
  function L(arr, cast, icon) {
    return [].concat(...(arr || []).map(s => {
      const t = fill(s, cast), k = t[0];
      if ('DEFGHIJ'.includes(k) && t[1] === ' ') return cast[k] ? [{ say: k, text: t.slice(2) }] : [];
      if (k === 'T' && t[1] === ' ' && /^[A-J] /.test(t.slice(2))) return cast[t[2]] ? [{ say: t[2], text: t.slice(4), bubble: 'thought' }] : [];
      return FM.Daily2.lines([t], cast, '', icon);
    }));
  }
  // 선택지: opts = [[값, 라벨, [대사]]] → then 분기
  const CH = (q, opts, cast, icon, dflt) => ({ choice: { id: 'c', title: fill(q, cast), opts: opts.map(o => ({ v: o[0], label: fill(o[1], cast) })), dflt: dflt || opts[0][0] }, then: Object.fromEntries(opts.map(o => [o[0], L(o[2] || [], cast, icon)])) });
  function ep(kind, t, place, cast, beats, end, resolve, bgm) {
    const sn = curSeason >= 0 ? curSeason : season();
    const icon = kind === 'event' ? '🏝️' : SEASON_ICON[sn];
    return {
      cast: Object.assign({ P: pl() }, cast), place, sub: t, epLabel: (kind === 'event' ? '섬 사건 · ' : SEASON_NAME[sn] + ' · ') + t,
      dkind: kind, theme: 'chain', bgm: bgm || 'calm', byPlayer: true,
      beats: [{ trans: kind === 'event' ? 'petals' : SEASON_TRANS[sn] }, ...beats, { filter: null }, { weather: null }, { silence: 1600 }, { outcome: 'next', endText: [icon + ' ' + t, end] }],
      resolve: r => { try { resolve && resolve((r && r.c) || null, r); } catch (e) { console.error('island2', e); } },
    };
  }
  function st() { const s = S(); if (!s) return null; return s.is2 || (s.is2 = { done: {}, last: -9, seasonDone: {}, rule: null, goneSeen: {}, order: null }); }
  IS.state = st;

  // ---------------------------------------------------------
  // 섬 사건 14편
  // ---------------------------------------------------------
  const EV = {};
  // 1. 태풍 전야 — 누구 집에서 밤을 보낼까
  EV.typhoon = () => {
    const H = topFp(3); if (H.length < 2) return null;
    const cast = { A: H[0], B: H[1], C: H[2] }, ic = '🏝️';
    const b = L(['! rain', 'N 섬 방송: 「오늘 밤 태풍 상륙. 해안가 주민은 이웃 집으로 대피 바랍니다.」', '! sfx wind', 'A {P}! 너네 집 바닷가 쪽이잖아. 우리 집 와!', 'B 아니야, 우리 집이 더 높아. 이리 와.', 'C (멀리서) 우리 집 라면 많아!', 'N 셋이 동시에 쳐다봐요.'], cast, ic);
    b.push(CH('오늘 밤 어디서 지낼까?', [
      ['A', '🏠 {A}네 집', ['N {A}네 집. 촛불 하나. 창문이 덜컹거려요.', 'A …무서운 거 아니야. 창문이 시끄러운 거야.', 'N 새벽 세 시. 둘 다 못 자고 옛날 얘기를 해요.', 'A 태풍 오는 날 누구랑 있었는지는, 평생 기억나더라.']],
      ['B', '🏠 {B}네 집', ['N {B}네 집. 이불 두 채.', 'B 바람 소리 들리지? 이럴 땐 숫자 세는 거야. 하나, 둘…', 'N 스물까지 세다 {B}가 먼저 잠들어요.', 'N 창밖은 난리인데, 숨소리는 고요해요.']],
      ['C', '🏠 {C}네 집', ['N {C}네 집. 라면 냄비.', 'C 태풍엔 라면이지! 국룰!', 'N 정전. 손전등 아래 라면 두 그릇.', 'C …이거 평생 제일 맛있는 라면이다.']],
      ['home', '🏡 우리 집에서 버틴다', ['N 혼자 집. 창문이 덜컹거려요.', 'N 새벽, 문 두드리는 소리.', 'A (비에 흠뻑) …혼자 있을까 봐. 걱정돼서.', 'N {A}가 신발을 벗고 들어와요. 말없이 창문 테이프를 붙여요.']],
    ], cast, ic, 'A'));
    b.push(...L(['! clear', 'N 아침. 섬이 고요해요. 부러진 나뭇가지와, 맑은 하늘.'], cast, ic));
    return ep('event', '태풍 전야', 'plaza', cast, b, '태풍이 지나갔어요', c => { const v = cast[c] || (c === 'home' ? cast.A : null); add(v, c === 'home' ? 10 : 8, '태풍의 밤'); }, 'rain');
  };
  // 2. 섬 전체 정전 — 어둠 속에서 비밀이 새다
  EV.blackout = () => {
    const [A, B] = anyOf(2); if (!B) return null;
    const cast = { A, B }, ic = '🏝️';
    const b = L(['! night', '! sfx thud', 'N 툭. 섬 전체가 꺼졌어요.', 'N 광장. 다들 휴대폰 불빛을 들고 모여요.', 'B 어두우니까 아무 말이나 해도 될 것 같지 않아?', 'A …그럼 나 하나 말한다. 사실 나 요즘…', 'N 그 순간, 불이 들어와요.', '! sfx chime', 'A ……', 'N 광장 사람들이 다 들었어요. {A}의 비밀 절반을.'], cast, ic);
    b.push(CH('{A}가 얼어붙었다', [
      ['cover', '🙈 "아 나 방금 딴생각했다!"', ['P 어? 뭐라고? 나 딴생각했어!', 'N 몇 명이 웃어요. 분위기가 풀려요.', 'T A (…고마워.)', 'A (작게) 다음에 다 말해 줄게. 너한테만.']],
      ['ask', '❓ "끝까지 말해 봐"', ['A …아니야. 아무것도.', 'N {A}가 먼저 집에 가요.', 'B …괜히 판 깔았나.']],
      ['own', '🗣️ 내 비밀을 대신 하나 꺼낸다', ['P 그럼 나도 하나! 사실 나 어제 넘어졌는데 아무도 못 봐서 다행이었어!', 'N 광장이 웃음바다. {A}의 비밀은 다들 잊어요.', 'A ……너 진짜.']],
    ], cast, ic, 'cover'));
    return ep('event', '섬 전체 정전', 'plaza', cast, b, '불이 다시 들어왔어요', c => { add(A, c === 'own' ? 10 : c === 'cover' ? 8 : -3, '정전의 밤'); addNpc(A, B, c === 'ask' ? -4 : 2, '정전의 밤'); }, 'night');
  };
  // 3. 페리 결항 3일 — 누가 식량 나눔을 이끌까
  EV.ferry = () => {
    const cap = byCast('c26'); const L3 = anyOf(3, [cap]); if (L3.length < 3) return null;
    const cast = { A: L3[0], B: L3[1], C: L3[2] }; if (cap) cast.D = cap; const ic = '🏝️';
    const b = L(['! rain', 'D 안내드립니다. 기상 악화로 페리가 3일간 결항됩니다.', 'N 섬 편의점 선반이 비어 가요.', 'A 이럴 땐 다 모아서 나눠야 돼. 내가 명단 짤게.', 'B 명단은 무슨. 그냥 다 가져와서 같이 먹자.', 'C 아이들이랑 어르신들부터 챙기자.', 'N 다들 {P}를 봐요.'], cast, ic);
    b.push(CH('누구 방식으로 갈까?', [
      ['A', '📋 {A}의 명단', ['N 정확한 명단. 하루 두 끼, 공평하게.', 'A 이게 제일 덜 싸워.', 'N 사흘 동안 한 번도 안 싸웠어요.']],
      ['B', '🍲 {B}의 큰 냄비', ['N 광장에 큰 냄비. 다들 하나씩 들고 와요.', 'B 김치는 누가 가져왔어? 오, 최고!', 'N 사흘 동안 축제 같았어요.']],
      ['C', '🧓 {C}의 순서', ['N 어르신들과 아이들 집부터 배달.', 'C 우리는 하루 굶어도 돼.', 'N 사흘째, 어르신들이 거꾸로 반찬을 가져와요.']],
    ], cast, ic, 'B'));
    b.push(...L(['! clear', 'D 페리 운항 재개합니다. …다들 수고하셨습니다.'], cast, ic));
    return ep('event', '페리 결항 3일', 'ferry', cast, b, '사흘을 같이 버텼어요', c => { add(cast[c], 8, '결항 사흘'); ['A', 'B', 'C'].forEach(k => k !== c && add(cast[k], 2, '결항 사흘')); }, 'rain');
  };
  // 4. 섬 방송 해킹 — 잡을까, 덮어 줄까
  EV.hack = () => {
    const leo = byCast('c21'), bom = byCast('c31'); if (!leo) return null;
    const cast = { A: leo }; if (bom) cast.B = bom; const ic = '🏝️';
    const b = L(['! sfx blip', 'N 아침 섬 방송. 그런데 안내 대신 바이올린 소리가 흘러요.', 'N 바흐. 완벽한 바흐.', 'B 어? 이거 내 방송 시간인데?! 누가 해킹했어?!', 'N 섬 사람들이 걸음을 멈추고 들어요. 다들 조용해요.', '! flip', 'N 방송실 뒷문. {A}가 바이올린 케이스를 들고 나오다 {P}와 눈이 마주쳐요.', 'A ……', 'A (작게) 딱 한 번. 아무도 누군지 모를 때 켜 보고 싶었어.'], cast, ic);
    b.push(CH('범인을 봤다', [
      ['cover', '🤐 못 본 척 해 준다', ['P (모른 척 지나간다)', 'B 범인 누구야~! 근데 연주 좋았다…', 'N 섬 사람들 사이에 소문: 「유령 바이올리니스트」.', 'A (멀리서 고개를 꾸벅인다)']],
      ['reveal', '📢 "{A}였어요!"', ['B 레오?! 클럽 DJ가?!', 'A …아, 들켰다. (웃다가) …근데 왜 이렇게 시원하지.', 'N 그날 밤 클럽. 처음으로 바이올린 공연이 열려요.']],
      ['again', '🎻 "한 번 더 켜 줘"', ['A …지금? 여기서?', 'N 방송실 마이크 앞. {A}가 한 곡 더 켜요. 이번엔 누군지 숨기지 않고.']],
    ], cast, ic, 'cover'));
    return ep('event', '섬 방송 해킹', 'cityhall', cast, b, '유령 바이올리니스트', c => { add(leo, c === 'cover' ? 10 : c === 'again' ? 8 : 4, '방송 해킹'); if (bom && c === 'reveal') add(bom, 3, '범인 제보'); }, 'piano');
  };
  // 5. 도둑 소동 — 카이를 신고할까
  EV.thief = () => {
    const kai = byCast('c37'), sua = byCast('c13'); if (!kai) return null;
    const cast = { A: kai }; if (sua) cast.B = sua; const ic = '🏝️';
    const b = L(['B 긴급 순찰. 밤마다 물건이 사라진다는 신고 다섯 건.', 'N 은비의 머리핀, 보미의 밀대, 학교 칠판지우개…', '! night', 'N 새벽. 학교 앞. 검은 그림자 하나.', 'N {A}예요. 주머니에서 뭔가 꺼내요.', 'N …사라졌던 물건들이에요. 고쳐져 있어요. 머리핀은 새로 붙이고, 밀대는 손잡이를 갈고.', 'A (중얼) 몰래 가져가서 몰래 고쳐 놓으면… 마술이지.', '! flip', 'B (뒤에서) …거기 누구야.'], cast, ic);
    b.push(CH('{B}가 다가온다', [
      ['protect', '🛡️ "저랑 산책 중이었어요"', ['B …새벽 네 시에? (수첩을 덮는다) …오늘은 기록 안 해.', 'A (나중에) 거짓말 잘하네. 나보다.']],
      ['report', '👮 사실대로 말한다', ['B 절도. 벌점…', 'N {B}가 물건들을 봐요. 다 고쳐져 있어요.', 'B …절도 벌점 5. 수리 상점 10. 결과: 상점 5.', 'A ……뭐야, 그런 계산이 있어?']],
      ['help', '🔧 같이 물건을 돌려놓는다', ['N 둘이서 남은 물건을 몰래 돌려놔요.', 'A 조수, 손 빠르네. 이게 진짜 마술이야.']],
    ], cast, ic, 'protect'));
    return ep('event', '도둑 소동', 'school', cast, b, '고쳐서 돌려놓는 도둑', c => { add(kai, c === 'report' ? 2 : 8, '도둑 소동'); if (sua) add(sua, c === 'report' ? 5 : 0, '도둑 소동'); }, 'night');
  };
  // 6. 고래가 왔다 — 말순의 독백
  EV.whale = () => {
    const ms = byCast('c14'); if (!ms) return null;
    const ex = anyOf(2, [ms]); const cast = { A: ms, B: ex[0], C: ex[1] }, ic = '🏝️';
    const b = L(['! sfx splash', 'B 저기! 고래다!', 'N 부두에 섬 사람들이 몰려요. 수평선에 물줄기.', 'C 섬에 고래 온 거 처음 봐!', 'A …처음은 아니여.', 'N 말순이 부두 끝에 앉아요. 아무도 그 옆에 못 앉아요.', '! flip', 'A 쉰 해 전에도 왔어. 정호가 그날 그랬지. 「고래 보면 소원 비는 겨」.', 'A 나는 소원 안 빌었어. 부끄러워서. 정호는 빌었고.', 'A 뭘 빌었는지는 끝내 안 알려 주고 갔어. 배 타고. 그 뒤로 안 왔지.'], cast, ic);
    b.push(CH('말순 옆에', [
      ['sit', '🪑 옆에 앉는다', ['N 말없이 옆에 앉아요.', 'A …니가 그 자리에 앉으니께, 정호 자리 같네.', 'A 올해는 소원 빌어야겄다. 늦었어도.']],
      ['wish', '🙏 "같이 소원 빌어요"', ['A (눈을 감는다. 오래.)', 'A …뭐 빌었는지는 안 알려 줄 거여. 정호처럼.', 'N 말순이 처음으로 소리 내서 웃어요.']],
      ['ask', '❓ "정호 할아버지는 어떤 분이셨어요?"', ['A …바보였지. 고래 보러 가자고 새벽 네 시에 문 두드리는 바보.', 'A (목도리 끝을 만진다) 이 색, 그 바보가 좋아하던 색이여.']],
    ], cast, ic, 'sit'));
    b.push(...L(['N 고래가 한 번 더 물을 뿜고, 수평선 너머로 가요.'], cast, ic));
    return ep('event', '고래가 왔다', 'fishpier', cast, b, '쉰 해 만의 고래', () => add(ms, 10, '고래가 온 날'), 'deepsea');
  };
  // 7. 유성우의 밤 — 누구 편에 서느냐가 인연을 바꾼다
  function couplesNow() {
    const x = FM.Fate && FM.Fate.state ? FM.Fate.state() : null, out = [];
    const ids = new Set(adults().map(v => v.id));
    if (x && x.pairs) for (const k of Object.keys(x.pairs)) { const [a, b] = k.split('|'); if (ids.has(a) && ids.has(b)) out.push([Sim.byId(a), Sim.byId(b)]); }
    if (out.length < 2) {
      const rel = S().rel, cand = Object.keys(rel).filter(k => !k.includes(P) && rel[k].friendship_point >= 30).sort((p, q) => rel[q].friendship_point - rel[p].friendship_point);
      for (const k of cand) { const [a, b] = k.split('|'); if (ids.has(a) && ids.has(b) && !out.some(o => o.some(v => v.id === a || v.id === b))) out.push([Sim.byId(a), Sim.byId(b)]); if (out.length >= 2) break; }
    }
    return out.filter(p => p[0] && p[1] && !p[0].child && !p[1].child);
  }
  EV.meteor = () => {
    const cp = couplesNow(); if (cp.length < 2) return null;
    const cast = { A: cp[0][0], B: cp[0][1], C: cp[1][0], D: cp[1][1] }, ic = '🏝️';
    const b = L(['! night', 'N 전망대 언덕. 섬 사람들이 돗자리를 펴요. 오늘 밤 유성우.', '! sfx twinkle', 'N 첫 별똥별. 다들 "와—".', 'N {A}와 {B}가 같은 돗자리 끝과 끝에 앉아 있어요.', 'N {C}와 {D}는 서로 안 보는 척, 같은 별을 봐요.', 'C (작게) …지금 소원 빌면 이뤄질까.', 'A 저기, {B}. 담요 반 줄까?', 'N 돗자리는 두 개. 별똥별은 한 번 더.'], cast, ic);
    b.push(CH('누구 편에 설까?', [
      ['AB', '💫 {A}·{B} 쪽으로 자리를 비켜 준다', ['N 돗자리 끝으로 물러나요. 둘 사이가 가까워져요.', 'B …고마워. 담요.', 'A (귀가 빨개진다)']],
      ['CD', '💫 {C}·{D} 사이에 별을 가리킨다', ['P 저기! 둘 다 저 별 봐!', 'N 둘이 동시에 고개를 들어요. 눈이 마주쳐요.', 'D …같은 거 빌었어?', 'C 비밀.']],
      ['me', '🌠 그냥 내 소원을 빈다', ['N 눈을 감고 소원을 빌어요.', 'N 눈을 떴을 때, 두 커플 모두 아까보다 조금 가까워져 있어요.']],
    ], cast, ic, 'me'));
    return ep('event', '유성우의 밤', 'observatory', cast, b, '별똥별 아래', c => {
      const x = FM.Fate && FM.Fate.state && FM.Fate.state(); if (!x) return;
      const bump = (u, v, n) => { const k = key(u.id, v.id); x.mod[k] = Math.max(-40, Math.min(40, (x.mod[k] || 0) + n)); };
      if (c === 'AB') { bump(cast.A, cast.B, 15); bump(cast.C, cast.D, -3); addNpc(cast.A, cast.B, 5, '유성우'); }
      else if (c === 'CD') { bump(cast.C, cast.D, 15); bump(cast.A, cast.B, -3); addNpc(cast.C, cast.D, 5, '유성우'); }
      else { bump(cast.A, cast.B, 5); bump(cast.C, cast.D, 5); }
    }, 'romance');
  };
  // 8. 섬 이장 선거 — 투표가 섬 규칙을 바꾼다
  EV.election = () => {
    const sua = byCast('c13') || anyOf(1)[0], haru = byCast('c17') || anyOf(1, [sua])[0]; if (!sua || !haru || sua === haru) return null;
    const cast = { A: sua, B: haru }, ic = '🏝️';
    const b = L(['N 시청 앞 광장. 현수막 두 장.', 'N 「기호 1번 {A} — 밤 11시 이후 소음 금지! 안전한 섬!」', 'N 「기호 2번 {B} — 매주 금요일 광장 축제! 즐거운 섬!」', 'A 규칙이 있어야 모두가 편해.', 'B 규칙보다 같이 노는 날이 있어야 덜 외롭지!', 'N 투표함 앞. 섬 사람들 표가 딱 반반이에요.', 'N 마지막 한 표. {P}.'], cast, ic);
    b.push(CH('마지막 한 표', [
      ['A', '🗳️ 기호 1번 {A}', ['N 개표 결과. 한 표 차이.', 'A (선서) …성실히 하겠습니다. 그리고 금요일엔… 8시까진 시끄러워도 봐줄게.', 'B 오, 그럼 반은 내가 이긴 거네!']],
      ['B', '🗳️ 기호 2번 {B}', ['N 개표 결과. 한 표 차이.', 'B 와아! 이번 주 금요일부터 축제다! …근데 11시엔 끝내자. {A}가 무서우니까.', 'A (수첩에) 「이장 — 의외로 합리적」.']],
    ], cast, ic, 'B'));
    return ep('event', '섬 이장 선거', 'cityhall', cast, b, '한 표 차이', c => { st().rule = c === 'A' ? 'quiet' : 'festa'; add(cast[c], 8, '이장 선거'); add(cast[c === 'A' ? 'B' : 'A'], -2, '이장 선거'); toast(c === 'A' ? '📜 섬 규칙: 밤 11시 이후 조용히' : '📜 섬 규칙: 금요일은 광장 축제'); }, 'town');
  };
  // 9. 관광객 리뷰 폭탄
  EV.review = () => {
    const bomi = byCast('c11') || anyOf(1)[0]; if (!bomi) return null;
    const ex = anyOf(2, [bomi]); const cast = { A: bomi, B: ex[0], C: ex[1] }, ic = '🏝️';
    const b = L(['N 섬 관광 앱. 별점 1점 리뷰 스무 개.', 'N 「빵집 주인 불친절. 하나 시켰는데 두 개 줌. 강매?」', 'N 「주인이 말을 안 함. 무서움.」', 'B 이거 다 같은 사람이 쓴 거 아니야?', 'A ……됐어. 빵만 잘 구우면 돼.', 'N {A}가 오븐 앞에 서요. 반죽을 너무 세게 쳐요.'], cast, ic);
    b.push(CH('어떻게 할까?', [
      ['write', '✍️ 섬 사람들과 리뷰를 쓴다', ['N 그날 밤, 별점 5점 리뷰 마흔 개.', 'C 「하나 시켰는데 두 개 줌. 이 섬의 법칙임.」', 'B 「말 안 함. 대신 빵이 말함.」', 'A (앱을 보다가 고개를 돌린다) …빵 식는다. 다들 와서 먹어.']],
      ['comfort', '🤝 {A} 옆에서 반죽을 같이 한다', ['A …반죽은 접는 거라고 했지. 나부터 못 하네.', 'N 둘이 천천히 반죽을 접어요. 오븐이 따뜻해요.']],
      ['ignore', '🙈 신경 쓰지 말라고 한다', ['A 알아. 신경 안 써. (근데 그날 빵이 다 탔어요)']],
    ], cast, ic, 'write'));
    return ep('event', '관광객 리뷰 폭탄', 'cafe', cast, b, '별점 1점과 빵 두 개', c => add(bomi, c === 'ignore' ? 2 : 8, '리뷰 소동'), 'town');
  };
  // 10. 폐교 통보 — 서명 모으기
  EV.school = () => {
    const ty = byCast('c39') || anyOf(1)[0]; if (!ty) return null;
    const ask = topFp(3, [ty]); if (ask.length < 3) return null;
    const cast = { A: ty, B: ask[0], C: ask[1], D: ask[2] }, ic = '🏝️';
    const b = L(['N 본토 교육청 공문: 「학생 수 미달. 섬 초등학교 내년 폐교.」', 'A (웃으면서) …괜찮아요. 아이들은 본토 학교 가면 되죠.', 'N 웃는 얼굴인데 손이 떨려요.', 'N 서명 300명이 필요해요. 섬 인구는 200명.', 'P 섬 밖까지 받아야겠네.'], cast, ic);
    b.push(CH('누구한테 먼저 부탁할까?', [
      ['B', '📝 {B}', ['B 나? 당연하지. 그리고 본토 친구 쉰 명 아는데.', 'N {B}의 전화가 밤새 울려요.']],
      ['C', '📝 {C}', ['C 서명지 줘. 내 가게에 붙여 놓을게. 손님마다 받을게.', 'N {C} 가게 앞에 줄이 생겨요.']],
      ['D', '📝 {D}', ['D 페리 손님들한테 받자. 하루에 백 명은 타잖아.', 'N 페리 선착장에 서명대가 생겨요.']],
    ], cast, ic, 'B'));
    b.push(...L(['N 열흘 뒤. 서명 312명.', 'A (서명지를 넘기다 멈춘다) …아이들 글씨도 있네. 「우리 학교 지켜 주세요」.', 'A (이번엔 진짜로 운다) …고마워요. 이건 가짜 웃음 아니에요.', 'N 교육청 답장: 「폐교 보류」.'], cast, ic));
    return ep('event', '폐교 통보', 'school', cast, b, '서명 312명', c => { add(ty, 10, '폐교 막기'); add(cast[c], 5, '서명 운동'); }, 'kids');
  };
  // 11. 낙서범을 찾아라 — 지울까, 남길까
  EV.graffiti = () => {
    const mh = byCast('c24') || anyOf(1)[0], sua = byCast('c13'); if (!mh) return null;
    const cast = { A: mh }; if (sua && sua !== mh) cast.B = sua; const ic = '🏝️';
    const b = L(['N 아침. 시청 벽에 거대한 그림. 하늘을 나는 고래.', 'B 무단 낙서. 범인 찾는다.', 'N 섬 사람들이 벽 앞에 모여요. 다들 사진을 찍어요.', 'N 벽 밑에 떨어진 붓 하나. 이름 스티커: {A}.', '! flip', 'A (뒤에서) …내가 했어. 지울게.', 'A 2등 그림이라도 한 번은 크게 그려 보고 싶었어. 아무 심사 없이.'], cast, ic);
    b.push(CH('벽화를', [
      ['keep', '🐋 "남겨 두자"', ['N 섬 사람들이 박수를 쳐요.', 'B …시청 벽은 시청 거야. 근데 시청 주인은 섬 사람들이고. (수첩을 덮는다) 투표로 하자.', 'N 투표 결과: 남긴다. 만장일치.', 'A ……(고개를 숙인다. 어깨가 떨린다)']],
      ['erase', '🧽 같이 지운다', ['N 둘이 고래를 지워요. 반나절.', 'A …지우는데 왜 안 아깝지. 같이 지워서 그런가.', 'N 지운 자리에 희미하게 고래 윤곽이 남아요.']],
      ['move', '🎨 "허락받고 다른 벽에 다시 그리자"', ['B …그건 규칙 안이네. 허락. (수첩에) 「공공 벽화 — 1호」.', 'A 다시 그리면… 이번엔 끝까지 그릴게.']],
    ], cast, ic, 'keep'));
    return ep('event', '낙서범을 찾아라', 'cityhall', cast, b, '시청 벽의 고래', c => { add(mh, c === 'erase' ? 5 : 9, '낙서 소동'); if (sua) add(sua, c === 'move' ? 5 : 1, '낙서 소동'); }, 'lofi');
  };
  // 12. 마지막 페리를 놓쳤다 — 누가 기다려 줄까
  EV.lastferry = () => {
    const W = topFp(1)[0]; if (!W) return null;
    const cast = { A: W }, ic = '🏝️';
    const b = L(['! night', 'N 본토 선착장. 밤 열 시 십 분.', 'N 마지막 페리가 방금 떠났어요. 꼬리 불빛이 멀어져요.', 'N 휴대폰 배터리 3%.', 'N 「섬에 못 들어가. 내일 첫배 탈게」 — 전송.', '! flip', 'N 새벽 다섯 시. 첫 페리. 섬 선착장이 보여요.', 'N 선착장 벤치에 누가 담요를 덮고 앉아 있어요.', 'A (졸다가 벌떡) …왔다.', 'A 문자 보고… 그냥 왔어. 여기서 기다리면 빨리 볼 것 같아서.'], cast, ic);
    b.push(CH('{A}에게', [
      ['hug', '🤗 와락 안는다', ['A …(굳었다가, 천천히 등을 두드린다) 춥다. 들어가자.', '! heart A']],
      ['thanks', '🙏 "밤새 있었어?"', ['A 밤새는 아니고… 새벽 한 시부터. 아니, 열한 시부터.', 'A 어차피 잠 안 왔어.']],
      ['scold', '😤 "감기 걸리면 어쩌려고!"', ['A (담요를 덮어 준다) 그러니까 다음엔 놓치지 마. …아니, 놓쳐도 돼. 또 기다릴게.']],
    ], cast, ic, 'thanks'));
    return ep('event', '마지막 페리를 놓쳤다', 'ferry', cast, b, '첫배를 기다린 사람', () => add(W, 12, '첫배 마중'), 'calm');
  };
  // 13. 섬 단체 사진 — 사이 나쁜 둘 사이에 누가 서나
  function feud() {
    const rel = S().rel, ids = new Set(adults().map(v => v.id));
    const ks = Object.keys(rel).filter(k => !k.includes(P) && rel[k].friendship_point < -10).sort((p, q) => rel[p].friendship_point - rel[q].friendship_point);
    for (const k of ks) { const [a, b] = k.split('|'); if (ids.has(a) && ids.has(b)) return [Sim.byId(a), Sim.byId(b)]; }
    return anyOf(2);
  }
  EV.photo = () => {
    const [A, B] = feud(); if (!B) return null;
    const yj = byCast('c27') && ![A, B].includes(byCast('c27')) ? byCast('c27') : null;
    const cast = { A, B }; if (yj) cast.C = yj; const ic = '🏝️';
    const b = L(['C 자자~ 섬 단체 사진! 다 모여! 키 순서로!', 'N 광장에 섬 사람들이 줄을 서요.', 'N 그런데 키 순서대로면 {A}와 {B}가 나란히예요.', 'A ……', 'B ……', 'N 둘 사이 공기가 얼어붙어요. 셔터 3초 전.'], cast, ic);
    b.push(CH('어디에 설까?', [
      ['mid', '🧍 둘 사이에 끼어든다', ['P 나 여기 설래! 키 맞잖아!', 'N 찰칵.', 'N 사진 속, 둘이 동시에 나를 보며 웃고 있어요. 서로를 안 보려고 했는데.']],
      ['arms', '🤝 둘의 어깨에 팔을 두른다', ['N 찰칵.', 'A 야…!', 'B …(웃음이 터진다)', 'N 사진 속, 셋이 다 웃고 있어요. 어색하게.']],
      ['far', '🙈 멀리 선다', ['N 찰칵.', 'N 사진 속, {A}와 {B} 사이에 주먹 하나만큼 틈이 있어요.']],
    ], cast, ic, 'mid'));
    b.push(...L(['! photo', 'N 광장 게시판에 붙은 단체 사진. 섬 사람 모두.'], cast, ic));
    return ep('event', '섬 단체 사진', 'plaza', cast, b, '찰칵, 섬 사람 모두', c => { if (c === 'mid') { add(A, 4); add(B, 4); addNpc(A, B, 4, '단체 사진'); } else if (c === 'arms') { addNpc(A, B, 8, '단체 사진'); add(A, 2); add(B, 2); } if (yj) add(yj, 2); }, 'town');
  };
  // 14. 누군가 떠난 다음 날 — 우울 잠적과 이어짐
  EV.gone = () => {
    const g = S().villagers.find(v => v.gGone && !st().goneSeen[v.id]); if (!g) return null;
    const close = adults().sort((a, b) => fpOf(b.id, g.id) - fpOf(a.id, g.id)).slice(0, 2); if (close.length < 2) return null;
    const cast = { A: close[0], B: close[1], C: g }, ic = '🏝️';
    const b = L(['N {C}의 집 앞. 우편함에 신문 두 장.', 'A …어제부터 안 보여. 전화도 안 받아.', 'B 가게 문에 「당분간 쉽니다」.', 'N 섬이 조용해요. 한 사람 몫만큼.', 'A 우리가 뭘 놓쳤을까.'], cast, ic);
    b.push(CH('지금 할 수 있는 일', [
      ['search', '🔦 같이 찾으러 나간다', ['N 셋이 손전등을 들고 섬을 돌아요. 등대, 폭포, 방파제.', 'B 여기도 없어.', 'A …그래도 찾다 보면 단서가 있을 거야.']],
      ['letter', '✉️ 우편함에 편지를 넣는다', ['N 「돌아오면 연락해. 아무 말 안 해도 돼. — {P}」', 'A 나도 쓸래. (한 장 더 넣는다)', 'N 우편함이 편지로 차요.']],
      ['wait', '🕯️ 집 앞 불을 켜 둔다', ['N 현관등을 켜 둬요. 밤새.', 'B 돌아왔을 때 어둡지 않게.']],
    ], cast, ic, 'search'));
    return ep('event', '누군가 떠난 다음 날', 'plaza', cast, b, `${g.name}의 빈자리`, c => { st().goneSeen[g.id] = day(); add(cast.A, 4, '함께 걱정'); add(cast.B, 4, '함께 걱정'); if (c === 'letter') add(g, 8, '돌아오면 연락해'); if (c === 'search' && FM.Gloom && FM.Gloom.clueCheck) try { FM.Gloom.clueCheck(g); } catch (e) { /* */ } }, 'rain');
  };
  IS.EV = EV;
  const EV_ORDER = ['typhoon', 'blackout', 'ferry', 'hack', 'thief', 'whale', 'meteor', 'election', 'review', 'school', 'graffiti', 'lastferry', 'photo'];

  // ---------------------------------------------------------
  // 계절 회차 12편
  // ---------------------------------------------------------
  const season = () => Math.floor(day() / 7) % 4;
  const SEASON_NAME = ['봄', '여름', '가을', '겨울'], SEASON_ICON = ['🌸', '🌊', '🍁', '❄️'], SEASON_TRANS = ['petals', 'petals', 'petals', 'petals'];
  IS.season = season;
  const SE = [
    // 봄
    [
      () => { const [A, B] = anyOf(2); if (!B) return null; const cast = { A, B }, ic = '🌸';
        const b = L(['N 광장 벚나무 아래. 돗자리에 이름표: 「{A} 자리」.', 'N 그 옆 돗자리에도 이름표: 「{B} 자리」. 같은 나무, 같은 그늘.', 'A 여기 내가 아침 6시에 맡았는데?', 'B 나는 5시 50분.', 'N 꽃잎이 둘 사이로 떨어져요.'], cast, ic);
        b.push(CH('벚꽃 자리 주인은?', [['share', '🌸 "돗자리 붙이면 되잖아"', ['N 돗자리 두 장이 붙어요. 도시락도 붙어요.', 'A …김밥 하나 먹어 봐.', 'B …네 것도.']], ['A', '🌸 {A} 편', ['B 흥, 됐어. (옆 나무로 간다. 근데 계속 이쪽을 본다)']], ['B', '🌸 {B} 편', ['A 알았어, 알았어. (옆 나무로. 꽃잎이 따라간다)']]], cast, ic, 'share'));
        return ep('season', '벚꽃 주인 찾기', 'plaza', cast, b, '같은 나무 아래', c => { if (c === 'share') { addNpc(A, B, 6, '벚꽃'); add(A, 3); add(B, 3); } else add(cast[c], 5); }, 'morning'); },
      () => { const ty = byCast('c39') || anyOf(1)[0], so = byCast('c40'); if (!ty) return null; const cast = { A: ty }; if (so && so !== ty) cast.B = so; const ic = '🌸';
        const b = L(['N 섬 초등학교 입학식. 신입생 세 명.', 'A 반가워요~! 오늘부터 우리 반이에요!', 'N 한 아이가 엄마 다리 뒤에 숨어 있어요.', 'B (쪼그려 앉아 크레파스를 내민다) …까만색도 있어.', 'N 아이가 손을 내밀어요.'], cast, ic);
        b.push(CH('입학 선물', [['crayon', '🖍️ 크레파스 세트', ['A 와~ 언니 오빠가 준 거야! 잘 써요!']], ['bag', '🎒 이름표 달린 가방', ['N 아이 이름이 반듯하게. 아이가 가방을 꼭 안아요.']], ['photo', '📷 입학 사진', ['! photo', 'A 이 사진, 졸업식 때 다시 보자!']]], cast, ic, 'crayon'));
        return ep('season', '새 학기', 'school', cast, b, '신입생 세 명', () => { add(ty, 5, '새 학기'); if (so) add(so, 3); }, 'kids'); },
      () => { const hn = byCast('c01') || anyOf(1)[0]; if (!hn) return null; const ex = anyOf(2, [hn]); const cast = { A: hn, B: ex[0], C: ex[1] }, ic = '🌸';
        const b = L(['N 섬 꽃 축제. 광장이 꽃밭이 됐어요.', 'A 꽃말 부스예요~! 마음 전하고 싶은 사람한테 꽃 한 송이!', 'B (튤립을 고른다. 누구 줄지 고민한다)', 'C 축제 하이라이트! 꽃 왕관 대회!', 'N 다들 {P}에게 꽃을 하나씩 꽂아 줘요.'], cast, ic);
        b.push(CH('내 꽃을 누구에게?', [['A', '💐 {A}', ['A 저요? …(꽃말을 찾아본다. 얼굴이 빨개진다)']], ['B', '💐 {B}', ['B …이거 무슨 꽃말이야? (몰래 검색한다)']], ['C', '💐 {C}', ['C 오! 왕관에 꽂아야지!']]], cast, ic, 'A'));
        return ep('season', '꽃 축제', 'flowershop', cast, b, '꽃 한 송이의 말', c => add(cast[c], 8, '꽃 축제'), 'morning'); },
    ],
    // 여름
    [
      () => { const L3 = anyOf(3); if (L3.length < 3) return null; const cast = { A: L3[0], B: L3[1], C: L3[2] }, ic = '🌊';
        const b = L(['! sfx surf', 'N 해수욕장 개장 첫날. 파라솔이 피어요.', 'A 수박 깨기 할 사람!', 'B 나! 눈 가려 줘!', 'N {B}가 수박 대신 {C}의 모래성을 내리쳐요.', 'C 내 성!!!'], cast, ic);
        b.push(CH('해변에서', [['melon', '🍉 수박 깨기 도전', ['N 한 방에 쩍! 다들 박수.', 'A 오, 숨은 고수!']], ['castle', '🏰 {C} 모래성 다시 쌓기', ['C (눈물 그렁) …같이 쌓아 주는 거야? 이번엔 더 크게!']], ['swim', '🏊 바다로 뛰어든다', ['N 다들 따라 뛰어들어요. 물싸움.', 'B 으악! 차가워!']]], cast, ic, 'melon'));
        return ep('season', '해수욕장 개장', 'beach', cast, b, '여름의 첫 바다', c => { if (c === 'castle') add(cast.C, 7); else L3.forEach(v => add(v, 3)); }, 'tropical'); },
      () => { const se = byCast('c03') || anyOf(1)[0]; const ex = anyOf(2, [se]); if (!se || ex.length < 2) return null; const cast = { A: se, B: ex[0], C: ex[1] }, ic = '🌊';
        const b = L(['! night', 'N 여름밤. 정자. 손전등 하나.', 'A 이건 진짜 있었던 일인데… 등대에 밤마다 불이 두 번 깜빡인대.', 'B 그, 그건 고장이겠지.', 'A 그 등대, 십 년 전에 불이 꺼졌어.', '! sfx creak', 'C 히익!', 'N 정자 뒤에서 무슨 소리가 나요.'], cast, ic);
        b.push(CH('정자 뒤를', [['look', '🔦 확인하러 간다', ['N …고양이예요. 진우의 기관실 고양이.', 'B (주저앉는다) 십 년 늙었어.']], ['hold', '🫣 옆 사람 손을 꽉 잡는다', ['N 잡은 손이 {B} 손이에요. {B}도 꽉 잡아요.', 'B …놓지 마. 무서워서 그런 거야.']], ['scare', '👻 "왁!" 하고 놀래킨다', ['A 히익!!! (점술가가 제일 크게 놀라요)', 'C 푸하하하!']]], cast, ic, 'look'));
        return ep('season', '여름밤 괴담', 'pavilion', cast, b, '등대의 불빛 두 번', c => { if (c === 'hold') add(cast.B, 7); else [se, ...ex].forEach(v => add(v, 3)); }, 'night'); },
      () => { const cp = couplesNow(); const pr = cp[0] || anyOf(2); if (!pr[1]) return null; const W = topFp(1, pr)[0]; const cast = { A: pr[0], B: pr[1] }; if (W) cast.C = W; const ic = '🌊';
        const b = L(['! night', 'N 방파제. 여름 불꽃놀이.', '! sfx fireworks', 'N 하늘에 꽃이 피어요.', 'N {A}와 {B}가 같은 난간에 기대 있어요. 한 뼘 거리.', 'C (옆에 와서) …같이 봐도 돼?'], cast, ic);
        b.push(CH('불꽃 아래', [['C', '🎆 {C}와 같이 본다', ['C …작년엔 혼자 봤어. 올해는 아니네.', '! heart C']], ['push', '🎆 {A}·{B}를 살짝 밀어 준다', ['N 한 뼘이 반 뼘이 돼요.', 'A ……', 'B ……(손등이 닿는다)']], ['alone', '🎆 조용히 혼자 본다', ['N 마지막 불꽃. 섬 전체가 환해져요.']]], cast, ic, 'C'));
        return ep('season', '불꽃놀이', 'breakwater', cast, b, '여름 하늘의 꽃', c => {
          if (c === 'C' && W) add(W, 9, '불꽃놀이');
          if (c === 'push') { const x = FM.Fate && FM.Fate.state && FM.Fate.state(); if (x) { const k = key(pr[0].id, pr[1].id); x.mod[k] = Math.min(40, (x.mod[k] || 0) + 12); } addNpc(pr[0], pr[1], 5, '불꽃놀이'); }
        }, 'romance'); },
    ],
    // 가을
    [
      () => { const dh = byCast('c25') || anyOf(1)[0]; if (!dh) return null; const ex = anyOf(2, [dh]); const cast = { A: dh, B: ex[0], C: ex[1] }, ic = '🍁';
        const b = L(['N 과수원 수확 날. 섬 사람들이 바구니를 들고 와요.', 'A 어어? 사다리 거꾸로 놨다~ 헤헤!', 'B 동희야, 저쪽 나무는 언제 따?', 'A 3구역은 내일. 당도가 0.8 더 올라. …아, 아니 그냥 감이야!', 'N 해 질 녘. 바구니 마흔 개.'], cast, ic);
        b.push(CH('수확한 사과로', [['pie', '🥧 파이를 굽자', ['N 보미네 오븐이 밤새 돌아가요. 섬 전체에 사과 냄새.']], ['give', '🍎 섬 집집마다 나눈다', ['N 집집마다 문고리에 사과 봉지.', 'A 헤헤, 산타 같다!']], ['juice', '🧃 사과 주스 파티', ['C 건배! 사과로!']]], cast, ic, 'give'));
        return ep('season', '사과 수확', 'orchard', cast, b, '바구니 마흔 개', () => { add(dh, 6, '사과 수확'); ex.forEach(v => add(v, 2)); }, 'folk'); },
      () => { const jun = byCast('c16') || anyOf(1)[0]; const ex = anyOf(2, [jun]); if (!jun || ex.length < 2) return null; const cast = { A: jun, B: ex[0], C: ex[1] }, ic = '🍁';
        const b = L(['N 섬 운동회. 청팀 대 백팀.', 'A 청팀 주장 나다! 무조건 이긴다!', 'N 마지막 종목. 계주. 청팀 마지막 주자 {A}.', 'N {A}가 바통을 받아요. 무릎을 살짝 저는 게 보여요.', 'B 저, 저거 괜찮은 거야?'], cast, ic);
        b.push(CH('{A}가 뛰고 있다', [['cheer', '📣 이름을 외친다', ['N {A}가 결승선을 끊어요. 1등.', 'A (주저앉아 웃는다) 들었어. 네 목소리.']], ['run', '🏃 옆에서 같이 뛴다', ['N 반칙이에요. 근데 아무도 안 말려요.', 'A 야, 너 반칙이야! (웃으면서 결승선)']], ['stop', '🛑 "그만 뛰어!"', ['A (멈칫) …괜찮아. 끝까지 갈게. 천천히.', 'N 꼴찌로 들어와요. 근데 박수가 제일 커요.']]], cast, ic, 'cheer'));
        return ep('season', '섬 운동회', 'school', cast, b, '청팀 마지막 주자', () => { add(jun, 7, '운동회'); ex.forEach(v => add(v, 2)); }, 'march'); },
      () => { const si = byCast('c20') || anyOf(1)[0], da = byCast('c08'); if (!si) return null; const cast = { A: si }; if (da && da !== si) cast.B = da; const ic = '🍁';
        const b = L(['! night', 'N 도서관 독서의 밤. 불 끄고 랜턴만.', 'B 오늘은 각자 좋아하는 한 줄을 읽는 밤이에요.', 'A (책을 편다. 형이 준 책이에요)', 'A 「우리는 서로의 다음 페이지였다.」', 'A …형, 다 읽었어. 감상은… 좋았어. 엄청.', 'N 도서관이 조용해요. 랜턴 불빛만 흔들려요.'], cast, ic);
        b.push(CH('내가 읽을 한 줄', [['poem', '📖 좋아하는 시 한 줄', ['N 다들 눈을 감고 들어요.']], ['own', '✍️ 내가 쓴 문장', ['A ……(책갈피에 몰래 적는다)']], ['A', '📖 {A}가 읽은 책을 빌려 읽는다', ['A …그 책, 이제 팔지 않는 책 아니야. 너한테 빌려주는 책이야.']]], cast, ic, 'poem'));
        return ep('season', '독서의 밤', 'library', cast, b, '랜턴 아래 한 줄', c => { add(si, c === 'A' ? 10 : 5, '독서의 밤'); if (da) add(da, 3); }, 'piano'); },
    ],
    // 겨울
    [
      () => { const ms = byCast('c14') || anyOf(1)[0]; if (!ms) return null; const ex = anyOf(2, [ms]); const cast = { A: ms, B: ex[0], C: ex[1] }, ic = '❄️';
        const b = L(['! sfx wind', 'N 아침. 섬에 첫눈.', 'N 광장 벤치마다 목도리가 하나씩 걸려 있어요. 이름표와 함께.', 'B 이거… 말순 할머니 거야?', 'C 마흔 개. 섬 사람 수만큼.', 'A (멀리서 손을 흔든다) 감기 걸리지 말어!', 'N 내 이름표가 달린 목도리. 내 색이에요.'], cast, ic);
        b.push(CH('목도리를 두르고', [['thank', '🧣 말순 할머니께 달려간다', ['A 아이고, 뛰지 말어. 미끄러워.', 'A (목도리를 고쳐 매 준다) …이 색, 니 색 맞지?']], ['snow', '⛄ 눈사람을 만든다', ['N 눈사람에게도 목도리. 말순이 남는 실로 떠 준 거예요.']], ['wear', '🧣 하루 종일 두르고 다닌다', ['N 섬 사람들이 다 같은 실 목도리. 눈 속에서 알록달록.']]], cast, ic, 'thank'));
        return ep('season', '첫눈', 'plaza', cast, b, '마흔 개의 목도리', () => add(ms, 8, '첫눈 목도리'), 'healing'); },
      () => { const L4 = topFp(4); if (L4.length < 3) return null; const cast = { A: L4[0], B: L4[1], C: L4[2] }; if (L4[3]) cast.D = L4[3]; const ic = '❄️';
        const b = L(['N 연말 마을 파티. 시청 홀에 긴 테이블.', 'A 올해 섬에서 제일 좋았던 일 하나씩!', 'B 나는… 태풍 날. 무서웠는데 혼자가 아니었어.', 'C 나는 아무 일도 없던 날. 그게 좋았어.', 'D 나는 {P} 이사 온 날.', 'N 다들 나를 봐요.'], cast, ic);
        b.push(CH('올해 제일 좋았던 일은?', [['A', '🥂 {A}랑 보낸 날', ['A …(잔을 떨어뜨릴 뻔한다)']], ['all', '🥂 "여러분이랑 보낸 전부"', ['N 다 같이 건배. 잔 부딪히는 소리가 길어요.']], ['B', '🥂 {B}랑 보낸 날', ['B …그거 나도야.']]], cast, ic, 'all'));
        return ep('season', '연말 마을 파티', 'cityhall', cast, b, '올해 제일 좋았던 일', c => { if (cast[c]) add(cast[c], 8, '연말 파티'); else L4.forEach(v => add(v, 3, '연말 파티')); }, 'jazz'); },
      () => { const H = topFp(3); if (H.length < 2) return null; const cast = { A: H[0], B: H[1] }; if (H[2]) cast.C = H[2]; const ic = '❄️';
        const b = L(['N 새해 첫날 새벽. 등대 언덕.', 'N 섬 사람들이 담요를 둘러쓰고 동쪽을 봐요.', 'A (옆으로 와서) …같이 볼래?', 'B (반대편에서) 여기 자리 있어.', 'N 수평선이 붉어지기 시작해요.'], cast, ic);
        b.push(CH('해돋이를 누구와?', [['A', '🌅 {A}', ['N 해가 올라와요. {A}의 얼굴이 붉게 물들어요.', 'A 올해도… 잘 부탁해.']], ['B', '🌅 {B}', ['N 해가 올라와요. {B}가 담요를 반 덮어 줘요.', 'B 새해 첫 해를 같이 본 사람은 일 년 내내 같이 있는대.']], ['C', '🌅 {C}', ['C …나? 진짜? (해보다 내 얼굴을 봐요)']], ['all', '🌅 다 같이', ['N 섬 사람들이 한 줄로. 해가 다 같이 비춰요.']]], cast, ic, 'all'));
        return ep('season', '해돋이', 'lighthouse', cast, b, '새해 첫 해', c => { if (cast[c]) add(cast[c], 10, '새해 해돋이'); else H.forEach(v => add(v, 3)); }, 'healing'); },
    ],
  ];
  IS.SE = SE;

  // ---------------------------------------------------------
  // 일정
  // ---------------------------------------------------------
  function playEvent(id, force) {
    const f = EV[id]; if (!f) return false;
    const c = f(); if (!c) return false;
    const x = st(); x.done[id] = (x.done[id] || 0) + 1; x.last = day(); x.lastId = id;
    Cut.enqueue(c, force);
    return true;
  }
  IS.playEvent = playEvent;
  function nextEvent() {
    const x = st();
    // 떠난 사람이 있으면 그날 바로
    if (S().villagers.some(v => v.gGone && !x.goneSeen[v.id])) return 'gone';
    const order = EV_ORDER.slice().sort((a, b) => (x.done[a] || 0) - (x.done[b] || 0) || Math.random() - 0.5);
    return order;
  }
  function playSeason(s, i, force) {
    const f = SE[s] && SE[s][i]; if (!f) return false;
    curSeason = s; let c; try { c = f(); } finally { curSeason = -1; } if (!c) return false;
    st().seasonDone[day() + ':' + i] = 1;
    Cut.enqueue(c, force);
    return true;
  }
  IS.playSeason = playSeason;
  let lastSeason = -1;
  FM.bus.on('hour', h => {
    try {
      const x = st(); if (!x || !S().player) return;
      // 계절 바뀜 알림
      const s = season();
      if (lastSeason !== s && h >= 7) { if (lastSeason >= 0) toast(`${SEASON_ICON[s]} ${SEASON_NAME[s]}이 왔어요`); lastSeason = s; }
      // 계절 회차: 계절 안 1 · 3 · 5일째 18시
      const dd = day() % 7, idx = [1, 3, 5].indexOf(dd);
      if (h === 18 && idx >= 0 && !x.seasonDone[day() + ':' + idx]) playSeason(s, idx);
      // 섬 사건: 떠난 사람 다음 날 아침 우선, 그 외엔 2~3일에 한 번 낮
      if (h >= 9 && h <= 20 && h !== 18) {
        const n = nextEvent();
        if (n === 'gone') { if (h >= 10) playEvent('gone'); return; }
        if (day() >= (FM.UNLOCK ? FM.UNLOCK.event : 15) && day() - x.last >= 2 && Math.random() < (day() - x.last >= 3 ? 0.35 : 0.12)) { for (const id of n) if (playEvent(id)) break; }
      }
    } catch (e) { console.error('island2', e); }
  });

  // 신의 툴
  if (FM.Vig && FM.Vig.KINDS) {
    const K = {};
    EV_ORDER.concat('gone').forEach(id => { K['is2_' + id] = '🏝️ 섬 사건 · ' + id; });
    K.is2_season = '🍂 이번 계절 회차 (차례대로)';
    Object.assign(FM.Vig.KINDS, K);
    const oRun = FM.Vig.run;
    let si = 0;
    FM.Vig.run = function (kind) {
      if (kind === 'is2_season') { const s = season(); for (let k = 0; k < 3; k++) { const i = (si++) % 3; if (playSeason(s, i, true)) return; } return FM.UI && FM.UI.toast('출연할 주민이 부족해요'); }
      if (/^is2_/.test(kind)) { if (!playEvent(kind.slice(4), true)) FM.UI && FM.UI.toast('지금은 이 사건이 일어날 수 없어요'); return; }
      return oRun.apply(this, arguments);
    };
  }
})();
