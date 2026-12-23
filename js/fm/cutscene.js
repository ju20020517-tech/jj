/* =========================================================
 *  드라마 컷신 — 고백 · 이별 · 프로포즈 · 결혼 · 바람 들통 · 삼각관계 …
 *  사건이 생기면 찐구 모아 와르르 섬처럼 '한 편의 애니메이션 드라마'로 보여 줌
 *  - 전용 3D 무대 (테마별 배경 · 조명 · 소품)
 *  - 카메라 컷 (와이드 → 말하는 주민 클로즈업 → 리액션 · 줌인)
 *  - 만화 연출 (집중선 · 반짝이 · 하트 · 비 · 번개 · 흔들림 · 에피소드 타이틀/엔딩 카드)
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM, ISLE = window.ISLE, Sim = FM.Sim;
  const Cut = (FM.Cut = {});
  Cut.lines = [];
  // 해금 표 (설계 「진행 속도」) — 1~3일: 인사 · 직업 · 일상 / 4~7일: 비밀 연쇄 · 소문 · 관계 변화 / 2주차: 인연 · 플레이어 연애 · 우울 중간 / 3주차: 결혼 · 우울 맥스 · 섬 사건
  FM.UNLOCK = FM.UNLOCK || { chain: 4, rumor: 4, fate: 8, love: 8, event: 15, kind: { relation: 4, group: 4, story: 4, romance: 8, depMid: 8, depMax: 15 } };
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const J = t => FM.josa(t);
  const st = () => Sim.get();
  const P = 'P';
  const pick = a => a[(Math.random() * a.length) | 0];
  const who = id => (id === P ? st().player : Sim.byId(id));
  const sfx = k => { try { FM.Audio.sfx(k); } catch (e) { /* 무시 */ } };

  // ---------------------------------------------------------
  // 테마 — 배경 · 조명 · 소품 · 에피소드 제목
  // ---------------------------------------------------------
  const THEME = {
    confess: { bg: 'linear-gradient(180deg,#ff9a8b 0%,#ffc3a0 38%,#ffe0c8 60%,#9fd8f0 61%,#6cc4e8 100%)', floor: 0x9fdc7a, light: [0xffd0b0, 0.9], hemi: [0xffe8d8, 0x8a70a0, 0.6], props: 'tree', fx: 'sparkle',
      titles: ['너에게 닿기를', '노을빛 고백', '두근두근 고백 대작전', '심장이 터질 것 같아', '용기를 낸 날'] },
    reunion: { bg: 'linear-gradient(180deg,#ffb8d0 0%,#ffd6e6 50%,#fff0f6 100%)', floor: 0xffe4ee, light: [0xfff0f4, 0.85], hemi: [0xffffff, 0xd09ab0, 0.65], props: 'lamp', fx: 'sparkle',
      titles: ['다시 만난 우리', '돌고 돌아 너에게', '그때 그 사람'] },
    fate: { bg: 'radial-gradient(circle at 50% 20%,#4a3a8a 0%,#1f1a44 60%,#120e2a 100%)', floor: 0x6a6a9a, light: [0xb0c0ff, 0.8], hemi: [0x9ab0ff, 0x302050, 0.5], props: 'fountain', fx: 'stars',
      titles: ['운명의 불꽃', '눈이 마주친 순간', '별이 쏟아지는 밤'] },
    propose: { bg: 'radial-gradient(circle at 50% 30%,#fff 0%,#ffe6f0 50%,#ffc8dc 100%)', floor: 0xfff4f8, light: [0xffffff, 0.9], hemi: [0xffffff, 0xe0a0c0, 0.65], props: 'arch', fx: 'petals',
      titles: ['평생을 약속해', '반지 속 비밀', '나와 결혼해 줄래?'] },
    wedding: { bg: 'radial-gradient(circle at 50% 25%,#fffdf6 0%,#fff0f6 45%,#ffd6e6 100%)', floor: 0xffffff, light: [0xfff8f0, 0.95], hemi: [0xffffff, 0xe0b0c8, 0.7], props: 'arch', fx: 'petals',
      titles: ['행복한 결혼식', '두 사람의 약속', '웨딩 벨이 울리면'] },
    breakup: { bg: 'linear-gradient(180deg,#5a6a80 0%,#8594a8 55%,#a8b4c4 100%)', floor: 0x7a8a8a, light: [0xb8c8e0, 0.55], hemi: [0xa0b0c8, 0x303848, 0.55], props: 'lamp', fx: 'rain',
      titles: ['안녕, 나의 사랑', '비 오는 날의 이별', '우리 여기까지인가 봐', '엇갈린 마음'] },
    affair: { bg: 'radial-gradient(circle at 50% 30%,#6a2a5a 0%,#2a1030 70%,#140818 100%)', floor: 0x4a3050, light: [0xff90c0, 0.75], hemi: [0xc080ff, 0x200818, 0.45], props: 'spot', fx: 'thunder',
      titles: ['들켜 버린 비밀', '배신의 밤', '거짓말의 끝', '충격! 그날의 진실'] },
    fight: { bg: 'radial-gradient(circle at 50% 40%,#ff9a5a 0%,#c0402a 60%,#5a1a10 100%)', floor: 0x8a5a4a, light: [0xffc090, 0.8], hemi: [0xffa070, 0x301008, 0.5], props: 'spot', fx: 'thunder',
      titles: ['불꽃 튀는 대결', '용서 못 해!', '원수가 된 날', '전쟁의 시작'] },
    triangle: { bg: 'radial-gradient(circle at 50% 30%,#8a4ab0 0%,#4a2060 60%,#200a30 100%)', floor: 0x6a4a80, light: [0xe0a0ff, 0.75], hemi: [0xd0a0ff, 0x200830, 0.45], props: 'spot', fx: 'thunder',
      titles: ['엇갈린 화살표', '삼각관계의 시작', '누구를 선택할까', '같은 사람을 좋아해'] },
    makeup: { bg: 'linear-gradient(180deg,#a8e6ff 0%,#e0f6ff 55%,#fff8e0 100%)', floor: 0xa8e08a, light: [0xfff4e0, 0.9], hemi: [0xffffff, 0x80b0a0, 0.65], props: 'tree', fx: 'sparkle',
      titles: ['다시 친구', '화해의 악수', '미안해, 고마워'] },
    baby: { bg: 'radial-gradient(circle at 50% 30%,#fffbe0 0%,#fff0c8 50%,#ffe0b0 100%)', floor: 0xfff0d8, light: [0xfff4e0, 0.95], hemi: [0xffffff, 0xe0c090, 0.7], props: 'crib', fx: 'stars',
      titles: ['새로운 가족', '작은 기적', '어서 와, 아가야'] },
    divorce: { bg: 'linear-gradient(180deg,#8a6a4a 0%,#b89a78 60%,#d8c4a8 100%)', floor: 0x9a7a5a, light: [0xffe8c8, 0.7], hemi: [0xfff0d8, 0x503820, 0.55], props: 'bench', fx: 'rain',
      titles: ['각자의 길', '법정에 선 두 사람', '마지막 인사'] },
    jealous: { bg: 'radial-gradient(circle at 50% 40%,#b0e070 0%,#5a8a30 60%,#1a3010 100%)', floor: 0x7a9a5a, light: [0xe0ffb0, 0.75], hemi: [0xe0ffb0, 0x203010, 0.5], props: 'spot', fx: 'thunder',
      titles: ['질투의 화신', '부글부글', '저 둘 뭐야?!'] },
    brawl: { bg: '', floor: 0, light: [0xffc090, 0.8], hemi: [0xffa070, 0x301008, 0.5], props: 'spot', fx: 'thunder', titles: ['먼지구름 육탄전', '주먹이 먼저 나갔다', '오늘 끝장 보자'] },
    scam: { bg: '', floor: 0, light: [0xffd090, 0.6], hemi: [0x806040, 0x100808, 0.4], props: 'spot', fx: '', titles: ['위조품 암거래 현장', '단돈 10만 코인의 비밀', '사기꾼의 밤'] },
    cult: { bg: '', floor: 0, light: [0xffa040, 0.5], hemi: [0x6040a0, 0x100818, 0.35], props: 'spot', fx: 'stars', titles: ['괴기 신흥 교단', '플라스틱 오리님을 모셔라', '자정의 수상한 모임'] },
    fashion: { bg: '', floor: 0, light: [0xffffff, 0.9], hemi: [0xffffff, 0xd0a0c0, 0.6], props: 'spot', fx: 'sparkle', titles: ['패션 테러 공개 시달회', '런웨이의 반란', '시대를 앞서간 옷'] },
    runaway: { bg: '', floor: 0, light: [0xa0b0d0, 0.5], hemi: [0x8090b0, 0x202838, 0.5], props: 'lamp', fx: 'rain', titles: ['비 내리는 정거장', '떠나지 마', '야반도주'] },
    chain: { bg: '', floor: 0, light: [0xf2ebe0, 0.72], hemi: [0xe6ecf2, 0x4a5868, 0.55], props: 'tree', fx: '', titles: ['비밀 연쇄'] },   // 비밀 연쇄: 반짝이 없이 차분하게
    friend: { bg: '', floor: 0, light: [0xfff0d0, 0.8], hemi: [0xfff6e0, 0x80a0c0, 0.6], props: 'tree', fx: 'sparkle', titles: ['우리 우정 영원히', '너라서 다행이야', '둘도 없는 친구', '우정의 맹세'] },
    party: { bg: '', floor: 0, light: [0xffe0b0, 0.9], hemi: [0xfff0e0, 0xa08060, 0.65], props: 'spot', fx: 'sparkle', titles: ['깜짝 생일 파티', '서프라이즈!', '너의 날'] },
    umbrella: { bg: '', floor: 0, light: [0xc0d0f0, 0.6], hemi: [0xb0c0e0, 0x303848, 0.55], props: 'lamp', fx: 'rain', titles: ['우산 하나', '비 오는 날의 친구', '같이 쓰자'] },
    crushEnd: { bg: 'linear-gradient(180deg,#d0a070 0%,#e8c8a0 50%,#f4e0c8 100%)', floor: 0xc8a070, light: [0xffd8a8, 0.7], hemi: [0xffe0c0, 0x604020, 0.55], props: 'tree', fx: 'leaves',
      titles: ['전하지 못한 마음', '낙엽처럼', '짝사랑 안녕'] },
  };
  function themeOfTitle(t) {
    t = t || '';
    if (/고백/.test(t)) return 'confess';
    if (/이혼/.test(t)) return 'divorce';
    if (/이별/.test(t)) return 'breakup';
    if (/결혼식/.test(t)) return 'wedding';
    if (/프로포즈/.test(t)) return 'propose';
    if (/REUNION|재회/.test(t)) return 'reunion';
    if (/바람/.test(t)) return 'affair';
    if (/화해/.test(t)) return 'makeup';
    return null;
  }

  // ---------------------------------------------------------
  // 대본 만들기
  // ---------------------------------------------------------
  const HOT = /[!！]{2}|‼|안 돼|뭐라고|어떻게 이럴|배신|용서|싫어|헤어지|반대/;
  function flatten(steps, out = []) {
    for (const s of steps || []) { if (s.par) flatten(s.par, out); else out.push(s); }
    return out;
  }
  // Sim.scene → 컷신 대본
  Cut.fromScene = function (sc) {
    const theme = themeOfTitle(sc.title); if (!theme) return null;
    const cast = {};
    for (const [k, v] of Object.entries(sc.actors)) if (v) cast[k] = v;
    const beats = [];
    for (const s of flatten(sc.steps)) {
      if (s.say && cast[s.say]) { const text = typeof s.text === 'function' ? s.text() : s.text; if (text) beats.push({ say: s.say, text: String(text) }); }
      else if (s.emote && cast[s.emote]) beats.push({ emo: s.emote, e: s.e });
      else if (s.fx) beats.push({ fx: s.fx, at: s.at });
      else if (s.pose && cast[s.pose] && s.p) beats.push({ pose: s.pose, p: s.p });
    }
    if (!beats.some(b => b.say)) return null;
    // 대사에 나오는 배우 위주로 무대에 세움 (최대 4명)
    const speak = [...new Set(beats.filter(b => b.say).map(b => b.say))];
    const keys = [...new Set(['A', 'B'].filter(k => cast[k]).concat(speak))].slice(0, 4);
    const cast2 = {}; for (const k of keys) cast2[k] = cast[k];
    const outcome = beats.some(b => b.fx === 'hearts' || b.fx === 'ring' || b.fx === 'fireworks') ? 'happy' : beats.some(b => b.fx === 'brokenHeart' || b.fx === 'question') ? 'sad' : null;
    return { theme, title: sc.title, place: sc.place || null, cast: cast2, beats: beats.filter(b => !(b.say || b.emo || b.pose) || cast2[b.say || b.emo || b.pose]), outcome, key: keys.map(k => cast2[k].id).sort().join('|') };
  };

  // 로그 → 컷신 (장면 없이 기록만 남는 사건)
  const sty = (v, t) => (v && v.id !== P && FM.L && FM.L.sty ? FM.L.sty(v, t) : t);
  const LOGCUT = [
    { type: 'triangle', re: /삼각관계!/, make: ids => { const [a, b, t] = ids.map(who); if (!a || !b || !t) return null; return { theme: 'triangle', cast: { A: a, B: b, C: t }, beats: [
      { say: 'C', text: sty(t, '어... 둘 다 여기서 뭐 해?') }, { emo: 'A', e: '😳' },
      { say: 'A', text: sty(a, `${t.name}은(는) 내가 먼저 좋아했어!`) }, { fx: 'shock' },
      { say: 'B', text: sty(b, '무슨 소리야! 마음에 먼저가 어디 있어?') }, { emo: 'B', e: '💢' }, { pose: 'A', p: 'glare' }, { pose: 'B', p: 'glare' },
      { say: 'C', text: sty(t, '(어, 어떡하지... 두 사람 다 소중한데...)') }, { emo: 'C', e: '💦' }], outcome: 'tbc' }; } },
    { type: 'triangle', re: /모두 .*독점하고|사각/, make: ids => { const vs = ids.map(who).filter(Boolean).slice(0, 3); if (vs.length < 3) return null; const [a, b, t] = vs; return { theme: 'triangle', cast: { A: a, B: b, C: t }, beats: [
      { emo: 'A', e: '💢' }, { emo: 'B', e: '💢' }, { say: 'A', text: sty(a, `${t.name === st().player.name ? '너' : t.name}의 옆자리는 내 거야!`) }, { fx: 'shock' },
      { say: 'B', text: sty(b, '웃기지 마! 내가 먼저였거든?') }, { pose: 'A', p: 'tug' }, { pose: 'B', p: 'tug' }, { say: 'C', text: sty(t, '둘 다 진정해...!') }, { emo: 'C', e: '💦' }], outcome: 'tbc' }; } },
    { type: 'triangle', re: /연인이 있는 .*연적이 됐어요/, make: ids => { const [a, t, pt] = ids.map(who); if (!a || !t || !pt) return null; return { theme: 'triangle', cast: { A: a, B: pt, C: t }, beats: [
      { say: 'C', text: sty(t, `${pt.name === st().player.name ? '자기' : pt.name}야, 오늘 산책 갈까?`) }, { emo: 'A', e: '😳' },
      { say: 'A', text: sty(a, `(${t.name}에겐 연인이 있는데... 왜 자꾸 눈이 가는 걸까)`) }, { emo: 'B', e: '😠' },
      { say: 'B', text: sty(pt, '...방금 그 눈빛 뭐야? 내 사람한테 관심 끄지?') }, { fx: 'shock' }, { pose: 'A', p: 'glare' }, { pose: 'B', p: 'glare' },
      { say: 'A', text: sty(a, '마음은... 내 마음대로 안 되는 거라고!') }], outcome: 'tbc' }; } },
    { type: 'rel', re: /라이벌 —|앙숙 —/, make: ids => { const [a, b] = ids.map(who); if (!a || !b) return null; return { theme: 'fight', cast: { A: a, B: b }, beats: [
      { pose: 'A', p: 'point' }, { say: 'A', text: sty(a, '이번엔 절대 안 져! 두고 봐!') }, { fx: 'shock' },
      { say: 'B', text: sty(b, '흥, 그 말 몇 번째야? 덤벼!') }, { emo: 'B', e: '🔥' }, { pose: 'B', p: 'flex' }, { pose: 'A', p: 'stomp' }], outcome: 'tbc' }; } },
    { type: 'rel', re: /화해했어요/, make: ids => { const [a, b] = ids.map(who); if (!a || !b) return null; return { theme: 'makeup', cast: { A: a, B: b }, beats: [
      { say: 'A', text: sty(a, '저기... 그때는 내가 미안했어') }, { emo: 'B', e: '😳' }, { say: 'B', text: sty(b, '...나도. 사실 계속 신경 쓰였어') },
      { pose: 'A', p: 'highfive' }, { pose: 'B', p: 'highfive' }, { fx: 'sparkle', at: 'A' }, { emo: 'A', e: '😊' }], outcome: 'happy' }; } },
    { type: 'affair', re: /목격했/, make: ids => { const [w, a, b] = ids.map(who); if (!w || !a || !b) return null; return { theme: 'affair', cast: { A: a, B: b, C: w }, beats: [
      { say: 'A', text: sty(a, '여기라면 아무도 못 보겠지?') }, { say: 'B', text: sty(b, '쉿... 누가 오면 어떡해') }, { emo: 'B', e: '💕' },
      { fx: 'shock' }, { emo: 'C', e: '😱' }, { say: 'C', text: sty(w, '저, 저 둘... 설마?!') }, { pose: 'C', p: 'coverEyes' }], outcome: 'tbc' }; } },
    { type: 'rel', re: /원수가 됐어요/, make: ids => { const [a, b] = ids.map(who); if (!a || !b) return null; return { theme: 'fight', cast: { A: a, B: b }, beats: [
      { pose: 'A', p: 'glare' }, { pose: 'B', p: 'glare' }, { say: 'A', text: sty(a, '이제 참는 것도 끝이야!') }, { fx: 'shock' },
      { say: 'B', text: sty(b, '그건 내가 할 말이야! 다시는 말 걸지 마!') }, { emo: 'A', e: '💢' }, { emo: 'B', e: '💢' }, { pose: 'A', p: 'stomp' }], outcome: 'sad' }; } },
    { type: 'jealous', re: /질투해요/, make: ids => { const [w, p1, r] = ids.map(who); if (!w || !p1) return null; const c = { A: w, B: p1 }; if (r) c.C = r; return { theme: 'jealous', cast: c, beats: [
      { say: 'B', text: sty(p1, r ? `${r.name}(이)랑 얘기하는 거 재밌더라~` : '오늘 재밌었어~') }, { emo: 'A', e: '😠' },
      { say: 'A', text: sty(w, '...흥! 나보다 그쪽이 더 좋은가 보지?') }, { fx: 'shock' }, { say: 'B', text: sty(p1, '에? 왜 화났어?!') }, { emo: 'B', e: '❓' }, { pose: 'A', p: 'tantrum' }], outcome: 'tbc' }; } },
    { type: 'baby', re: /태어났어요/, make: ids => { const [a, b] = ids.map(who); if (!a || !b) return null; return { theme: 'baby', cast: { A: a, B: b }, beats: [
      { emo: 'A', e: '😭' }, { say: 'A', text: sty(a, '우리 아기... 너무 작고 소중해...') }, { pose: 'A', p: 'holdBaby' },
      { say: 'B', text: sty(b, '어서 와, 아가야. 우리가 행복하게 해 줄게') }, { fx: 'hearts', at: 'B' }, { emo: 'B', e: '🥰' }], outcome: 'happy' }; } },
    { type: 'romance', re: /운명의 불꽃/, make: ids => { const [a, b] = ids.map(who); if (!a || !b) return null; return { theme: 'fate', cast: { A: a, B: b }, beats: [
      { emo: 'A', e: '😳' }, { emo: 'B', e: '😳' }, { fx: 'shock' }, { say: 'A', text: sty(a, '(방금... 눈이 마주쳤어...)') }, { say: 'B', text: sty(b, '(심장이... 왜 이렇게 뛰지?)') }, { fx: 'hearts', at: 'A' }, { emo: 'A', e: '💓' }], outcome: 'tbc' }; } },
    { type: 'crush', re: /마음을 접었어요/, make: ids => { const [a] = ids.map(who); if (!a) return null; const t = a.crush && who(a.crush.target); return { theme: 'crushEnd', cast: t ? { A: a, B: t } : { A: a }, beats: [
      { say: 'A', text: sty(a, '결국... 한마디도 못 했네') }, { emo: 'A', e: '😢' }, { pose: 'A', p: 'wipeTear' }, { say: 'A', text: sty(a, '그래도 좋아했던 시간은 행복했어. 안녕, 내 첫 마음') }], outcome: 'sad' }; } },
    { type: 'couple', re: /헤어지고 .*사귀|공개 연애/, make: ids => { const [a, b] = ids.map(who); if (!a || !b) return null; return { theme: 'affair', cast: { A: a, B: b }, beats: [
      { say: 'A', text: sty(a, '이제 더는 숨기지 않을래') }, { say: 'B', text: sty(b, '세상이 뭐라 해도... 너만 있으면 돼') }, { fx: 'hearts', at: 'A' }, { fx: 'shock' }], outcome: 'tbc' }; } },
  ];
  function fromLog(e) {
    if (!e || e.secret) return null;
    for (const r of LOGCUT) if (r.type === e.type && r.re.test(e.text)) {
      const ids = (e.who || []).slice();
      const c = r.make(ids); if (!c) return null;
      c.title = e.text; c.fromLog = true; if (r.type === 'baby') c.dkind = 'birth'; c.key = Object.values(c.cast).map(v => v.id).sort().join('|');
      return c;
    }
    return null;
  }

  // ---------------------------------------------------------
  // 드라마 큐
  //  · 조건이 맞아도 바로 틀지 않고 큐에 넣음. 우선순위가 높은 것부터
  //  · 저절로 재생은 하루 4편까지. 나머지는 "👀 장면 보러가기" 알림으로 남음
  //  · 같은 주민이 나오는 드라마는 하루 2편까지 (우선순위 1·2는 예외)
  //  · 플레이어가 근처에 있을 때만 저절로 재생, 멀리 있으면 알림
  //  · 못 본 알림은 2일 뒤 사라짐. 비밀 연쇄·주민 스토리·우울 드라마는 볼 때까지 남음
  //  · 플레이어가 직접 일으킨 드라마(내가 나오거나 대화로 시작한 것)와 신의 툴은 바로 재생
  //
  //  드라마 데이터 형식
  //   { theme, cast: { A, B, … }, beats: [ … ], dkind, place | venue, sub, outcome, resolve, branch, byPlayer }
  //   dkind — 아래 KINDS 중 하나. 없으면 테마로 짐작
  // ---------------------------------------------------------
  const KINDS = {
    depMax: { p: 1, keep: true, name: '우울 맥스' }, event: { p: 1, name: '섬 사건' }, wedding: { p: 1, name: '결혼식' }, birth: { p: 1, name: '아기 탄생' }, independence: { p: 1, name: '독립' },
    chain: { p: 2, keep: true, name: '비밀 연쇄' }, story: { p: 2, keep: true, name: '주민 스토리' }, romance: { p: 2, name: '연애' }, depMid: { p: 2, keep: true, name: '우울 알림' },
    growth: { p: 3, name: '성장' }, relation: { p: 3, name: '관계 변화' }, season: { p: 3, name: '계절' },
    daily: { p: 4, name: '일상' }, interact: { p: 4, name: '상호작용' }, chem: { p: 4, name: '케미' },
  };
  const THEME_KIND = { wedding: 'wedding', confess: 'romance', propose: 'romance', breakup: 'romance', divorce: 'romance', affair: 'romance', triangle: 'romance', reunion: 'romance', fate: 'romance', jealous: 'romance', crushEnd: 'romance',
    fight: 'relation', makeup: 'relation', brawl: 'relation', runaway: 'relation', scam: 'event', cult: 'event', fashion: 'event', baby: 'growth' };
  Cut.KINDS = KINDS;
  Cut.DAILY_AUTO = 4;          // 하루에 저절로 재생되는 드라마 수
  Cut.PER_RESIDENT = 2;        // 한 주민이 하루에 나오는 드라마 수
  Cut.NEAR = 30;               // 이 거리(m) 안이면 "근처"
  function classify(c) {
    if (!c.dkind || !KINDS[c.dkind]) {
      let k = THEME_KIND[c.theme] || null;
      if (c.theme === 'baby' && (c.beats || []).some(b => b.stork)) k = 'birth';
      if (!k) k = c.mine ? 'interact' : 'daily';
      c.dkind = k;
    }
    c.prio = KINDS[c.dkind].p; c.keep = !!KINDS[c.dkind].keep;
    return c;
  }
  Cut.classify = classify;
  const queue = [];
  const recent = new Map();
  let playing = null;
  let manual = 0;              // 신의 툴 등 직접 튼 드라마
  let pend = null;             // 곧 저절로 재생될 예정
  Cut.manual = fn => { manual++; try { return fn(); } finally { manual--; } };
  const busy = () => (FM.UI.modalOpen && FM.UI.modalOpen()) || FM.UI.editing || $('#newsShow');
  // 오늘의 기록 (저장 데이터에 들어감)
  function today() {
    const s = st(), d = Sim.time.day();
    if (!s.dramaQ || s.dramaQ.day !== d) s.dramaQ = { day: d, auto: 0, vil: {} };
    return s.dramaQ;
  }
  Cut.today = () => Object.assign({}, today());
  const residents = c => Object.values(c.cast).filter(v => v && v.id !== P).map(v => v.id);
  const sortQ = () => queue.sort((a, b) => a.prio - b.prio || a.t - b.t);
  // 플레이어가 드라마 장소 근처에 있는지
  function near(c) {
    if (c.mine) return true;
    const p = st().player; if (!p) return false;
    let v = null; try { v = venueClear(c); } catch (e) { v = null; }
    if (!v) return false;
    if (v.loc !== 'island') return p.loc === v.loc;
    if (p.loc !== 'island') return false;
    return Math.hypot((p.x || 0) - v.x, (p.z || 0) - v.z) <= Cut.NEAR;
  }
  Cut.near = near;
  function enqueue(c, force) {
    if (!c || !c.cast) return false;
    const now = st().time;
    c.mine = Object.values(c.cast).some(v => v && v.id === P);
    classify(c);
    const direct = manual > 0 || c.byPlayer || (c.mine && force);
    if (!direct) {
      // 해금 순서 (설계 「진행 속도」): 아직 열리지 않은 종류는 저절로 재생하지 않음 → 각 시스템이 나중에 다시 시도
      const U = FM.UNLOCK, need = U && U.kind[c.dkind];
      if (need && Sim.time.day() < need) return false;
      const last = recent.get(c.key + c.theme);
      if (last !== undefined && now - last < 60) return false;           // 같은 사건 중복 방지 (게임 1시간)
      if (c.fromLog) { const lt = recent.get('theme:' + c.theme); if (lt !== undefined && now - lt < 180) return false; recent.set('theme:' + c.theme, now); }
      // 같은 주민은 하루 2편까지 (중요한 드라마는 예외)
      const T = today();
      if (c.prio >= 3 && residents(c).some(id => (T.vil[id] || 0) >= Cut.PER_RESIDENT)) return false;
    }
    recent.set(c.key + c.theme, now);
    const T = today();
    for (const id of residents(c)) T.vil[id] = (T.vil[id] || 0) + 1;
    c.t = now; c.day = Sim.time.day();
    queue.push(c);
    sortQ();
    // 큐가 넘치면 남겨 둘 필요가 없는 것 중 가장 덜 중요하고 오래된 것부터 버림
    while (queue.length > 12) {
      let j = -1;
      for (let k = queue.length - 1; k >= 0; k--) if (!queue[k].keep && queue[k] !== c) { if (j < 0 || queue[k].prio > queue[j].prio || (queue[k].prio === queue[j].prio && queue[k].t < queue[j].t)) j = k; }
      if (j < 0) break;
      queue.splice(j, 1);
    }
    badge();
    if (direct) {
      // 직접 일으킨 드라마는 바로 (재생 중이면 끝난 뒤 바로)
      c.direct = true;
      queue.splice(queue.indexOf(c), 1); queue.unshift(c);
      if (!playing && !busy()) setTimeout(() => { if (!playing && !busy() && queue[0] === c) Cut.playNext(); }, 400);
      return true;
    }
    if (!autoNext()) if (!playing) teaser(c);
    return true;
  }
  Cut.enqueue = enqueue;
  // 저절로 재생: 근처 · 하루 4편 · 자동 재생 켜짐 · 빨리 감기 아님
  function autoNext() {
    const s = st();
    if (!s || playing || pend || busy() || s.flags.autoCut === false || s.speed > 15) return false;
    const dlg = $('#dialog'); if (dlg && !dlg.hidden) return false;
    pruneQueue();
    const d0 = queue.find(x => x.direct);
    if (d0) { queue.splice(queue.indexOf(d0), 1); badge(); play(d0); return true; }
    const T = today(); if (T.auto >= Cut.DAILY_AUTO) return false;
    const c = queue.find(near); if (!c) return false;
    pend = setTimeout(() => {
      pend = null;
      if (playing || busy() || !queue.includes(c)) return;
      queue.splice(queue.indexOf(c), 1); today().auto++; badge();
      play(c);
    }, 400);
    return true;
  }
  Cut.autoNext = autoNext;
  Cut.queueLength = () => { pruneQueue(); return queue.length; };
  Cut.queue = () => { pruneQueue(); return queue.slice(); };
  // 2일이 지난 알림은 저절로 사라짐 (볼 때까지 남는 종류는 예외)
  const EXPIRE = 1440 * 2;
  Cut.EXPIRE_DAYS = 2;
  const pruneQueue = () => { const now = st() ? st().time : 0; for (let i = queue.length - 1; i >= 0; i--) if (!queue[i].keep && now - (queue[i].t || now) >= EXPIRE) queue.splice(i, 1); };
  Cut.pruneQueue = pruneQueue;
  // 직접 보기 (🎬 버튼 · 알림 · 앨범): 하루 4편에 들어가지 않음
  Cut.playNext = function (c) { pruneQueue(); if (c && queue.includes(c)) queue.splice(queue.indexOf(c), 1); else c = queue.shift(); badge(); if (c) play(c); };
  function badge() {
    const b = $('#btnCut'); if (!b) return;
    b.dataset.badge = queue.length ? String(queue.length) : '';
    b.classList.toggle('pulse', !!queue.length);
  }
  function teaser(c) {
    const el = $('#cutTeaser'); if (!el) return;
    const vs = Object.values(c.cast).slice(0, 3);
    const tag = c.prio === 1 ? '❗ 큰 사건' : c.keep ? '📌 장면' : '👀 장면';
    el.innerHTML = `<span class="ct-tag">${tag}</span>${vs.map(v => FM.Face.img(v, 30)).join('')}<span class="ct-t">${esc(c.sub || THEME[c.theme].titles[0])} — 보러가기</span>`;
    el.hidden = false; el.classList.remove('in'); void el.offsetWidth; el.classList.add('in');
    clearTimeout(el._t); el._t = setTimeout(() => { el.hidden = true; }, 7000);
    el.onclick = () => { el.hidden = true; if (!playing) Cut.playNext(c); };
  }

  // ---------------------------------------------------------
  // 무대 — 게임 속 실제 장소 (섬 · 실내)에서 메인 렌더러와 시네마 카메라로 촬영
  // ---------------------------------------------------------
  const INSIDE = { skylounge: 1, club: 1, cafe: 1, teahouse: 1, cityhall: 1, pub: 1, sushi: 1, medical: 1, library: 1, office: 1 };
  const THEME_PLACE = { wedding: 'cathedral', divorce: 'cityhall', fate: 'plaza', cult: 'park', fashion: 'plaza', runaway: 'ferry', scam: 'alley' };
  function spotOf(P0) {
    const sp = (P0.spots || []).find(s => !(s[3] && s[3].seat)) || null;
    return sp ? { x: sp[0], z: sp[1] } : { x: P0.x, z: P0.z };
  }
  // 사건이 벌어지는 곳: 장면의 장소 > 테마 기본 장소 > 주인공이 지금 있는 곳
  function venueFor(c) {
    const MAP = FM.MAP;
    if (c.venue) return c.venue;
    let place = c.place || null;
    if (!place && c.theme === 'baby') { const a = Object.values(c.cast)[0]; if (a && a.home && FM.INTERIORS[a.home]) return { loc: a.home }; }
    if (!place && THEME_PLACE[c.theme]) place = THEME_PLACE[c.theme];
    if (place && MAP.P[place]) {
      const P0 = MAP.P[place];
      if (INSIDE[place] && P0.interior && FM.INTERIORS[P0.interior]) return { loc: P0.interior, place };
      if (c.theme === 'wedding' && place === 'cathedral') return { loc: 'island', x: 12, z: -70, place };
      const s = spotOf(P0); return { loc: 'island', x: s.x, z: s.z, place };
    }
    const a = Object.values(c.cast).find(v => v.id !== P) || Object.values(c.cast)[0];
    if (a && a.loc === 'island') return { loc: 'island', x: a.x, z: a.z };
    if (a && FM.INTERIORS[a.loc]) return { loc: a.loc };
    const s = spotOf(MAP.P.plaza); return { loc: 'island', x: s.x, z: s.z, place: 'plaza' };
  }
  // 드라마 무대(배우 4명이 서는 자리)가 분수 · 나무 · 가로등과 겹치지 않게 무대 중심을 바깥으로 옮김
  const venueFor0 = venueFor;
  function venueClear(c) {
    let v = venueFor0(c);
    if (v && v.loc === 'island' && FM.T.pushOut && v.x !== undefined) {
      // 물가 장소(부두 · 선착장 · 방파제 · 폭포): 배우가 물에 서지 않게 가장 가까운 뭍으로
      const T = FM.T, wet = (x, z) => !(T.onBridge && T.onBridge(x, z)) && ((T.inWater && T.inWater(x, z)) || T.height(x, z) < 0.3);
      const dry = (x, z) => ![[0, 0], [1.8, 0], [-1.8, 0], [0, 1.8], [0, -1.8]].some(([a, b]) => wet(x + a, z + b));
      if (!dry(v.x, v.z)) {
        outer: for (let r = 1; r <= 30; r += 1) for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, x = v.x + Math.cos(a) * r, z = v.z + Math.sin(a) * r; if (dry(x, z) && !(T.blockedByBuilding && T.blockedByBuilding(x, z))) { v = Object.assign({}, v, { x, z }); break outer; } }
      }
      const o = FM.T.pushOut(v.x, v.z, 2.3); if (o.moved) return Object.assign({}, v, { x: o.x, z: o.z });
    }
    return v;
  }
  Cut.venueFor = venueClear;
  // 카메라가 건물·나무에 가리지 않는 방향 고르기
  function clearYaw(center) {
    const G = FM.G, scene = G.islandScene;
    const rc = new THREE.Raycaster(); rc.far = 7; rc.camera = G.camera;
    const from = new THREE.Vector3(center.x, center.y + 1.0, center.z);
    const isChar = o => { for (let p = o; p; p = p.parent) if (p.userData && (p.userData.entity || p.userData.cine)) return true; return false; };
    let best = 0, bestD = -1;
    for (let i = 0; i < 12; i++) {
      const yaw = i / 12 * Math.PI * 2;
      let d = 7;
      for (const [hy, dy] of [[1.0, 0.18], [0.45, 0.1]]) {
        const f2 = from.clone(); f2.y = center.y + hy;
        const dir = new THREE.Vector3(Math.sin(yaw), dy, Math.cos(yaw)).normalize();
        rc.set(f2, dir);
        try { const hit = rc.intersectObjects(scene.children, true).find(h => h.distance > 0.9 && !isChar(h.object) && h.object.visible !== false && !(h.object.material && h.object.material.transparent && h.object.material.opacity < 0.5)); if (hit) d = Math.min(d, hit.distance); } catch (e) { /* 무시 */ }
      }
      // 남쪽(바다·햇빛) 쪽을 약간 선호
      const score = d + Math.cos(yaw) * 0.3;
      if (score > bestD) { bestD = score; best = yaw; }
    }
    return best;
  }
  const M = col => new THREE.MeshLambertMaterial({ color: col });
  // 연출용 소품 (가출 트렁크, 소파, 택배 상자, 촛불, 오리 인형 …)
  function makeProp(kind) {
    const g = new THREE.Group();
    const add = (geo, col, x, y, z, basic) => { const m = new THREE.Mesh(geo, basic ? new THREE.MeshBasicMaterial({ color: col }) : M(col)); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
    if (kind === 'suitcase') { add(new THREE.BoxGeometry(0.5, 0.62, 0.22), 0xb0503a, 0, 0.36, 0); add(new THREE.TorusGeometry(0.09, 0.02, 6, 12, Math.PI), 0x3a2a20, 0, 0.67, 0); add(new THREE.BoxGeometry(0.52, 0.04, 0.24), 0xe8c070, 0, 0.36, 0); }
    else if (kind === 'sofa') { add(new THREE.BoxGeometry(1.8, 0.4, 0.7), 0x6a8ad0, 0, 0.3, 0); add(new THREE.BoxGeometry(1.8, 0.5, 0.18), 0x5a7ac0, 0, 0.6, -0.27); add(new THREE.BoxGeometry(0.18, 0.5, 0.7), 0x5a7ac0, -0.9, 0.45, 0); add(new THREE.BoxGeometry(0.18, 0.5, 0.7), 0x5a7ac0, 0.9, 0.45, 0); }
    else if (kind === 'box') { add(new THREE.BoxGeometry(0.6, 0.5, 0.6), 0xc89a62, 0, 0.25, 0); add(new THREE.BoxGeometry(0.62, 0.06, 0.12), 0xe8e0c8, 0, 0.51, 0); }
    else if (kind === 'candles') { for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; add(new THREE.CylinderGeometry(0.04, 0.04, 0.2, 8), 0xfff4e0, Math.cos(a) * 1.3, 0.1, Math.sin(a) * 1.3); add(new THREE.SphereGeometry(0.035, 6, 6), 0xffb040, Math.cos(a) * 1.3, 0.23, Math.sin(a) * 1.3, true); } g.userData.light = [0xffa040, 1.2, 5, 0.6]; }
    else if (kind === 'duck') { add(new THREE.SphereGeometry(0.22, 12, 10), 0xffd82a, 0, 0.22, 0); add(new THREE.SphereGeometry(0.13, 12, 10), 0xffd82a, 0.08, 0.46, 0.05); add(new THREE.ConeGeometry(0.05, 0.12, 8), 0xff8a2a, 0.08, 0.45, 0.19).rotation.x = Math.PI / 2; }
    else if (kind === 'table') { add(new THREE.BoxGeometry(1.0, 0.06, 0.6), 0x6a4a30, 0, 0.62, 0); for (const [x, z] of [[-0.45, -0.25], [0.45, -0.25], [-0.45, 0.25], [0.45, 0.25]]) add(new THREE.BoxGeometry(0.05, 0.6, 0.05), 0x5a3a24, x, 0.3, z); add(new THREE.BoxGeometry(0.5, 0.4, 0.05), 0xd0b080, 0, 0.9, -0.1); g.userData.light = [0xffd090, 1.3, 4, 1.4]; }
    else if (kind === 'bench') { add(new THREE.BoxGeometry(1.4, 0.08, 0.42), 0xc08a5a, 0, 0.42, 0); add(new THREE.BoxGeometry(1.4, 0.35, 0.06), 0xb07a4a, 0, 0.62, -0.2); for (const x of [-0.6, 0.6]) add(new THREE.BoxGeometry(0.06, 0.42, 0.4), 0x5a4a3a, x, 0.21, 0); }
    else if (kind === 'runway') { add(new THREE.BoxGeometry(1.2, 0.08, 4), 0xff6fa0, 0, 0.04, 0); for (let i = 0; i < 6; i++) add(new THREE.SphereGeometry(0.06, 6, 6), 0xffffff, (i % 2 ? 0.62 : -0.62), 0.12, -1.8 + Math.floor(i / 2) * 1.8, true); }
    else if (kind === 'podium') { add(new THREE.BoxGeometry(1.6, 0.9, 0.6), 0x5a3a22, 0, 0.45, 0); add(new THREE.BoxGeometry(1.7, 0.06, 0.66), 0x7a5a3a, 0, 0.92, 0); }
    else if (kind === 'cake') { add(new THREE.CylinderGeometry(0.34, 0.36, 0.22, 20), 0xfff0f4, 0, 0.72, 0); add(new THREE.CylinderGeometry(0.25, 0.27, 0.18, 20), 0xffb8d0, 0, 0.92, 0); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; add(new THREE.CylinderGeometry(0.015, 0.015, 0.12, 6), 0x8fd3ff, Math.cos(a) * 0.15, 1.07, Math.sin(a) * 0.15); add(new THREE.SphereGeometry(0.025, 6, 6), 0xffb040, Math.cos(a) * 0.15, 1.15, Math.sin(a) * 0.15, true); } add(new THREE.CylinderGeometry(0.4, 0.4, 0.6, 12), 0xc08a5a, 0, 0.3, 0); g.userData.light = [0xffc070, 1.1, 3.5, 1.3]; }
    else if (kind === 'umbrella') { const can = add(new THREE.SphereGeometry(0.85, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0xff8fb1, 0, 1.75, 0); can.scale.y = 0.45; add(new THREE.CylinderGeometry(0.02, 0.02, 1.1, 6), 0x6a4a3a, 0, 1.25, 0); }
    else if (kind === 'letter') { add(new THREE.BoxGeometry(0.3, 0.02, 0.2), 0xfff4e0, 0, 0.05, 0); add(new THREE.SphereGeometry(0.04, 6, 6), 0xff5d8a, 0, 0.07, 0); }
    g.userData.cine = true;
    return g;
  }
  // 섬 장면용 조명 풀 — 드라마마다 새 조명을 추가하면 모든 재질 셰이더가 다시 컴파일되어 몇 초씩 멈춤.
  // 처음부터 섬에 (세기 0으로) 넣어 두고 켜고 끄기만 함
  const POOL = { ready: false };
  function lightPool() {
    const sc = FM.G && FM.G.islandScene; if (!sc) return null;
    if (!POOL.ready) {
      POOL.key = new THREE.PointLight(0xfff0e0, 0, 9); POOL.spot = new THREE.SpotLight(0xffffff, 0, 14, 0.55, 0.6);
      POOL.props = [0, 1].map(() => new THREE.PointLight(0xffa040, 0, 5));
      sc.add(POOL.key, POOL.spot, POOL.spot.target, ...POOL.props); POOL.ready = true;
    }
    return POOL;
  }
  Cut.lightPool = lightPool;
  const poolT = setInterval(() => { if (lightPool()) clearInterval(poolT); }, 500);
  function buildStage(c) {
    const G = FM.G, T = FM.T;
    const venue = (c.venueUsed = venueClear(c));
    const cam = new THREE.PerspectiveCamera(34, innerWidth / innerHeight, 0.1, 2000);
    const group = new THREE.Group(); group.userData.cine = true;
    const inside = venue.loc !== 'island';
    let center;
    const hidden = new Set(Object.values(c.cast).map(v => v.id));
    let floorY = 0;
    const cine = { loc: venue.loc, cam, center: new THREE.Vector3(), group };
    if (!inside) {
      const y = T.groundY(venue.x, venue.z);
      center = new THREE.Vector3(venue.x, y, venue.z);
      group.position.copy(center);
      group.rotation.y = venue.yaw !== undefined ? venue.yaw : clearYaw(center);   // 드라마가 정한 시선 방향 (예: 등대 쪽 바다)
      G.islandScene.add(group);
      // 무대 위에 서 있던 다른 주민은 잠시 비켜 줌 (조금 떨어진 주민은 구경꾼으로 남음)
      for (const v of st().villagers) if (v.loc === 'island' && Math.hypot(v.x - venue.x, v.z - venue.z) < 2.6) hidden.add(v.id);
      const pl = st().player; if (pl.loc === 'island' && Math.hypot(pl.x - venue.x, pl.z - venue.z) < 2.6 && !hidden.has(P)) hidden.add(P);
    } else {
      const sz = Sim.interiorSize(venue.loc);
      center = new THREE.Vector3(0, 0, Math.min(0, -sz.d / 2 + 2.2));
      group.position.copy(center);
      cine.onBuilt = I => { I.group.add(group); };
      for (const v of st().villagers) if (v.loc === venue.loc && Math.hypot(v.x - center.x, v.z - center.z) < 2) hidden.add(v.id);
      cine.room = sz;
    }
    cine.center.copy(center);
    FM.Chars.hidden = hidden;
    // 밤에도 주인공 얼굴이 보이도록 부드러운 키 라이트
    const h = Sim.time.hour(), night = !inside && (h >= 19 || h < 6);
    const pool = inside ? null : lightPool(); let propLightN = 0;
    group.updateMatrixWorld(true);
    const wv = (x, y, z) => group.localToWorld(new THREE.Vector3(x, y, z));
    let key; if (pool) { key = pool.key; key.position.copy(wv(0, 2.8, 2.6)); key.intensity = night ? 1.1 : 0.45; } else { key = new THREE.PointLight(0xfff0e0, night ? 1.1 : 0.45, 9); key.position.set(0, 2.8, 2.6); group.add(key); }
    const T2 = THEME[c.theme] || THEME.confess;
    let spot = null;
    if (T2.props === 'spot') { if (pool) { spot = pool.spot; spot.position.copy(wv(0, 7, 2)); spot.target.position.copy(wv(0, 0, 0)); spot.target.updateMatrixWorld(); spot.intensity = night ? 1.6 : 0.9; } else { spot = new THREE.SpotLight(0xffffff, night ? 1.6 : 0.9, 14, 0.55, 0.6); spot.position.set(0, 7, 2); spot.target.position.set(0, 0, 0); group.add(spot, spot.target); } }
    // 소품 조명 (촛불 · 케이크 · 테이블 스탠드): 섬에서는 풀 조명을 옮겨 씀
    const lightProp = g => { const L = g.userData.light; if (!L) return; const [col, inten, dist, y] = L; if (pool) { const pl = pool.props[propLightN++]; if (!pl) return; g.updateMatrixWorld(true); pl.color.setHex(col); pl.intensity = inten; pl.distance = dist; pl.position.copy(g.localToWorld(new THREE.Vector3(0, y, 0))); } else { const pl = new THREE.PointLight(col, inten, dist); pl.position.y = y; g.add(pl); } };
    // 배우
    const keys = Object.keys(c.cast);
    const n = keys.length;
    const slots = n === 1 ? [[0, 0]] : n === 2 ? [[-0.72, 0], [0.72, 0]] : n === 3 ? [[-0.95, 0.25], [0.95, 0.25], [0.1, -0.75]] : n === 4 ? [[-1.25, 0.3], [-0.5, -0.55], [0.55, -0.5], [1.3, 0.25]] : [[-1.25, 0.3], [-0.5, -0.55], [0.55, -0.5], [1.3, 0.25], [0, -1.3]];   // 대화하는 반원 (카메라 쪽은 비움)
    const actors = {};
    const localY = (x, z) => { if (inside) return 0; const w = group.localToWorld(new THREE.Vector3(x, 0, z)); return T.groundY(w.x, w.z) - center.y; };
    keys.forEach((k, i) => {
      const v = c.cast[k];
      let look; try { look = v.id === P ? v.look : FM.Chars.outfitLook(Object.assign({}, v, c.outfits && c.outfits[k] ? { outfit: c.outfits[k] } : {})); } catch (e) { look = v.look; }
      if (c.lookPatch && c.lookPatch[k] && !(c.outfits && c.outfits[k])) look = Object.assign({}, look, c.lookPatch[k]);
      const ch = ISLE.M.character(look || ISLE.randomLook());
      if (v.child && FM.Chars.babyBits) try { FM.Chars.babyBits(ch, v); } catch (e) { /* */ }
      ch.root.traverse(o => { if (o.isMesh) o.castShadow = true; });
      if (v.child && !(c.scale && c.scale[k])) ch.root.scale.multiplyScalar({ BABY: 0.45, TODDLER: 0.58, CHILD: 0.76 }[v.child.stage] || 1);
      if (c.scale && c.scale[k]) ch.root.scale.multiplyScalar(c.scale[k]);
      if (c.hidden && c.hidden.includes(k)) ch.root.visible = false;
      const [x, z] = (c.slots && c.slots[k]) || slots[i] || [i - 1.5, -1.5];
      ch.root.position.set(x, localY(x, z), z);
      group.add(ch.root);
      actors[k] = { ch, home: new THREE.Vector3(x, localY(x, z), z), pose: null, poseT: 0, emo: null, emoT: 0, enter: i < 2 && n > 1 && !(c.slots && c.slots[k]) && !(c.hidden && c.hidden.includes(k)) ? (i === 0 ? -1 : 1) : 0 };
    });
    const props = [], propIds = {};
    for (const pr of c.props || []) { const g = makeProp(pr.kind); g.position.set(pr.x || 0, localY(pr.x || 0, pr.z || 0), pr.z || 0); g.rotation.y = pr.ry || 0; group.add(g); lightProp(g); props.push(g); if (pr.id) propIds[pr.id] = g; }
    const faceAll = () => {
      const vs = keys.filter(k => actors[k].ch.root.visible);
      let cx = 0, cz = 0; for (const k of vs) { cx += actors[k].ch.root.position.x; cz += actors[k].ch.root.position.z; } cx /= vs.length || 1; cz /= vs.length || 1;
      for (const k of keys) {
        const a = actors[k]; const p = a.ch.root.position;
        if (c.facing && c.facing[k] !== undefined) { a.ch.root.rotation.y = c.facing[k]; continue; }
        if (vs.length === 2 && vs.includes(k)) { const o = actors[vs[0] === k ? vs[1] : vs[0]].ch.root.position; a.ch.root.rotation.y = Math.atan2(o.x - p.x, o.z - p.z) * 0.74; }   // 서로를 봄 (살짝 관객 쪽)
        else if (vs.length >= 3) a.ch.root.rotation.y = Math.atan2(cx - p.x, cz + 0.7 - p.z);                 // 원 안쪽을 봄
        else a.ch.root.rotation.y = Math.atan2(-p.x, 4 - p.z) * 0.5;
      }
    };
    for (const k of keys) { const a = actors[k]; if (a.enter) { a.ch.root.position.x = a.home.x + a.enter * 2.6; } }
    const headLocal = k => { const v = new THREE.Vector3(); actors[k].ch.head.getWorldPosition(v); return group.worldToLocal(v); };
    // 카메라 (무대 로컬 좌표 → 월드) — 영화식 샷 · 앵글 · 무빙
    const camPos = new THREE.Vector3(0, 3.5, 13), camLook = new THREE.Vector3(0, 0.8, 0);
    const want = { pos: new THREE.Vector3(0, 1.1, 5.6), look: new THREE.Vector3(0, 0.62, 0), speed: 2.2 };
    const lim = inside ? Math.max(2.4, cine.room.d / 2 - center.z + 0.2) : 99;   // 실내: 앞벽 너머로는 안 나감
    const OLD = { wide: 'ls', close: 'mcu', zoom: 'cu', two: 'two', low: 'low', lift: 'low', top: 'high' };
    const Z = new THREE.Vector3(0, 0, 1), Y = new THREE.Vector3(0, 1, 0);
    const fwd = k => { const r = actors[k].ch.root.rotation.y; return new THREE.Vector3(Math.sin(r), 0, Math.cos(r)); };
    const vis = () => keys.filter(k => actors[k].ch.root.visible);
    const otherOf = k => { const vs = vis().filter(x => x !== k); if (!vs.length) return null; const h = headLocal(k); return vs.sort((a, b) => headLocal(a).distanceTo(h) - headLocal(b).distanceTo(h))[0]; };
    const mid = () => { const vs = vis(); const m = new THREE.Vector3(); if (!vs.length) return m.set(0, 0.8, 0); for (const k of vs) m.add(headLocal(k)); return m.divideScalar(vs.length); };
    // 얼굴 쪽 카메라 방향: 인물이 보는 방향과 관객(+z) 사이
    const faceDir = (k, w) => fwd(k).multiplyScalar(w === undefined ? 0.55 : w).add(Z.clone().multiplyScalar(0.5)).normalize();
    const DIST = { fs: 5.4, ms: 4.2, mcu: 3.3, cu: 2.6 };
    let cur = { kind: 'els', k: null, move: 'down', dur: 7, t: 0, hand: 0, roll: 0, side: 1 };
    let roll = 0, tScale = 1;
    const dp = new THREE.Vector3(), dl = new THREE.Vector3();
    // 샷의 기본 구도 (매 프레임 다시 계산 → 걷는 인물을 따라감)
    const frame = () => {
      const { kind, k } = cur, P0 = want.pos, L0 = want.look;
      const has = k && actors[k] && actors[k].ch.root.visible;
      const m = mid();
      if (kind === 'els') { P0.set(m.x * 0.3 + cur.side * 1.5, 3.6, m.z + 13); L0.set(m.x, 0.9, m.z); }
      else if (kind === 'ls' || !has) { P0.set(m.x * 0.4 + cur.side * 0.7, 1.45, m.z + 7.4); L0.set(m.x, 0.72, m.z); }
      else if (kind === 'top') { P0.set(m.x, 9.5, m.z + 1.6); L0.set(m.x, 0, m.z); }
      else {
        const h = headLocal(k);
        if (kind === 'two') { const o = otherOf(k); const c2 = o ? h.clone().add(headLocal(o)).multiplyScalar(0.5) : h; P0.set(c2.x + cur.side * 0.8, c2.y + 0.15, c2.z + 4.3); L0.set(c2.x, c2.y - 0.32, c2.z); }
        else if (kind === 'ots' || kind === 'pov') {
          const o = otherOf(k); if (!o) { cur.kind = 'mcu'; return frame(); }
          const hl = headLocal(o), d = h.clone().sub(hl).setY(0).normalize(), pp = new THREE.Vector3(-d.z, 0, d.x); if (pp.z < 0) pp.negate();
          if (kind === 'ots') { P0.copy(hl).addScaledVector(d, -1.75).addScaledVector(pp, 0.95); P0.y += 0.3; L0.copy(h); L0.y -= 0.18; }   // 어깨 너머: 앞사람 머리는 화면 구석에만, 상대 얼굴이 주인공
          else { P0.copy(hl).addScaledVector(d, 0.42); P0.y += 0.02; L0.copy(h); L0.y -= 0.06; }
        }
        else if (kind === 'back') { const dir = faceDir(k).applyAxisAngle(Y, cur.side * 0.55); P0.copy(h).addScaledVector(dir, DIST.ms); P0.y += 0.22; L0.copy(h); L0.y -= 0.4; }   // 뒤통수 대신 비스듬한 앞모습
        else if (kind === 'low') { P0.copy(h).addScaledVector(faceDir(k), 2.7); P0.y = h.y - 0.78; L0.copy(h); L0.y += 0.12; }
        else if (kind === 'high') { P0.copy(h).addScaledVector(faceDir(k), 2.4); P0.y = h.y + 2.5; L0.copy(h); L0.y -= 0.45; }
        else { const dd = DIST[kind] || DIST.mcu; const dir = faceDir(k).applyAxisAngle(Y, cur.side * 0.18); P0.copy(h).addScaledVector(dir, dd); P0.y += kind === 'cu' ? 0.02 : 0.06; L0.copy(h); L0.y -= kind === 'cu' ? 0.14 : kind === 'mcu' ? 0.26 : kind === 'ms' ? 0.4 : 0.55; }
      }
    };
    // 가림 방지: 카메라와 주인공 얼굴 사이에 다른 인물 머리가 끼면 주인공 둘레로 카메라를 돌려 얼굴이 보이게
    const headGap = (p, a, b) => { const ab = b.clone().sub(a), t = Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / ab.lengthSq())); return a.clone().addScaledVector(ab, t).distanceTo(p); };
    const frame0 = frame;
    const frameClear = () => {
      frame0();
      const { kind, k } = cur;
      if (!k || !actors[k] || ['els', 'ls', 'top', 'two'].includes(kind)) return;
      const h = headLocal(k), P0 = want.pos;
      const fg = kind === 'ots' ? otherOf(k) : null;
      const others = vis().filter(j => j !== k).map(j => ({ j, p: headLocal(j), r: 0.55 * (actors[j].ch.root.scale.x || 1) }));
      const blocked = P => others.some(o => { const near = headGap(o.p, P, h); return o.j === fg ? near < o.r * 0.45 : near < o.r || o.p.distanceTo(P) < o.r * 1.3; });
      if (!blocked(P0)) return;
      const off = P0.clone().sub(h);
      for (const ang of [0.45, -0.45, 0.85, -0.85, 1.2, -1.2]) { const P = h.clone().add(off.clone().applyAxisAngle(Y, ang)); if (!blocked(P)) { P0.copy(P); return; } }
      const P = h.clone().add(off.clone().multiplyScalar(0.7)); P.y += 0.5; P0.copy(P);   // 그래도 막히면 살짝 위에서
    };
    // 카메라 무빙 (샷 길이 동안 천천히): 달리 인/아웃 · 트럭 · 크레인 · 페데스탈 · 오빗
    const drift = () => {
      const f = Math.min(1, cur.t / cur.dur), e = f * f * (3 - 2 * f);
      const to = want.look.clone().sub(want.pos).normalize(), side = new THREE.Vector3(-to.z, 0, to.x);
      dp.set(0, 0, 0); dl.set(0, 0, 0);
      const mv = cur.move;
      if (mv === 'in') dp.addScaledVector(to, (cur.kind === 'cu' ? 0.35 : cur.kind === 'ls' || cur.kind === 'two' ? 1.1 : 0.6) * e);
      else if (mv === 'out') dp.addScaledVector(to, -(cur.kind === 'ls' ? 3.5 : 2.2) * e);
      else if (mv === 'truck') { dp.addScaledVector(side, cur.side * 1.1 * e); dl.addScaledVector(side, cur.side * 0.6 * e); }
      else if (mv === 'up') { dp.y += 3.2 * e; dp.addScaledVector(to, -2.5 * e); }
      else if (mv === 'down') { dp.y += 1.6 * (1 - e); dp.addScaledVector(to, -1.8 * (1 - e)); }
      else if (mv === 'ped') dp.y += 0.45 * e;
      else if (mv === 'orbit') { const a = cur.side * 0.35 * e; const off = want.pos.clone().sub(want.look); off.applyAxisAngle(Y, a); dp.copy(want.look).add(off).sub(want.pos); }
    };
    // kind: els · ls · two · fs · ms · mcu · cu · ots · pov · back · low · high · top  /  o: { move, dur, cut, hand, dutch, side }
    const shot = (kind, k, o) => {
      if (typeof o === 'boolean') return;   // 예전 '따라가기' 호출 — 이제 매 프레임 따라감
      o = o || {};
      kind = OLD[kind] || kind;
      const same = cur.kind === kind && cur.k === k && !o.force;
      if (same && !o.move) return;          // 같은 샷이면 끊지 않고 롱테이크로 이어감
      const defMove = { els: 'down', ls: 'truck', two: 'in', fs: 'in', ms: 'in', mcu: 'in', cu: 'in', ots: 'ped', pov: 'still', back: 'in', low: 'still', high: 'up', top: 'up' }[kind];
      cur = { kind, k, move: o.move || defMove, dur: o.dur || (kind === 'els' ? 7 : kind === 'ls' ? 9 : 6), t: 0, hand: o.hand || 0, roll: o.dutch || 0, side: o.side || (Math.random() < 0.5 ? -1 : 1) };
      frameClear();
      const FALL = { back: 'mcu', ots: 'mcu', pov: 'mcu', cu: 'two', mcu: 'two', ms: 'two', fs: 'ls', low: 'two', high: 'ls', two: 'ls' };
      for (let n2 = 0; n2 < 5 && blocked(); n2++) { if (n2 === 0) cur.side *= -1; else { cur.kind = FALL[cur.kind] || 'ls'; if (cur.kind === 'ls') { frameClear(); break; } } frameClear(); }
      drift();
      want.speed = o.cut === false ? 1.4 : 4;
      if (o.cut !== false) { camPos.copy(want.pos).add(dp); camLook.copy(want.look).add(dl); roll = cur.roll; }   // 하드 컷
    };
    // 카메라와 피사체 사이에 다른 배우 머리 · 몸이 끼는지
    const blocked = () => {
      const kind = cur.kind, k = cur.k; if (!k || ['els', 'ls', 'top'].includes(kind)) return false;
      const A = want.pos, B = want.look, D = B.clone().sub(A), L2 = D.lengthSq() || 1, q = new THREE.Vector3();
      const skip = kind === 'ots' ? otherOf(k) : kind === 'two' ? otherOf(k) : null;
      for (const o of vis()) {
        if (o === k || o === skip) continue;
        const hp = headLocal(o);
        for (const yy of [0.05, -0.4]) { q.copy(hp); q.y += yy; const t2 = q.clone().sub(A).dot(D) / L2; if (t2 <= 0.02 || t2 >= 0.95) continue; if (A.clone().addScaledVector(D, t2).distanceTo(q) < 0.45) return true; }
      }
      return false;
    };
    const clampCam = () => { if (want.pos.z > lim) { const k2 = lim / want.pos.z; want.pos.z = lim; want.pos.y += (1 - k2) * 1.2; } };
    let shake = 0, t = 0;
    const wp = new THREE.Vector3(), wl = new THREE.Vector3();
    // 카메라와 배우 사이를 가리는 꽃·풀·나무는 촬영 중에만 잠깐 숨김 (인스턴스는 그 한 그루만)
    const culled = [], culledInst = [];
    // 원래 행렬은 섬 전체에서 한 번만 기억 (드라마가 겹치거나 같은 나무를 두 번 숨겨도 '숨긴 상태'를 원래 모습으로 착각하지 않게)
    const ORIG = Cut._instOrig || (Cut._instOrig = new Map());
    const hideInst = (o, i) => { let m = ORIG.get(o); if (!m) ORIG.set(o, m = new Map()); if (m.has(i)) return false; o.getMatrixAt(i, tmpM); m.set(i, tmpM.clone()); culledInst.push([o, i]); o.setMatrixAt(i, zeroM); return true; };
    const zeroM = new THREE.Matrix4().makeScale(0, 0, 0), tmpM = new THREE.Matrix4();
    const occRC = new THREE.Raycaster();
    const isMine = o => { for (let q = o; q; q = q.parent) if (q === group || (q.userData && q.userData.entity)) return true; return false; };
    let occT = 0, zoned = false;
    // 가리는 물체 후보는 촬영 구역 정리 때 한 번만 모아 두고(무대 16m 안의 작은 물체 · 풀 인스턴스),
    // 매번 섬 전체에 레이캐스트하는 대신 '카메라 → 얼굴' 선분과의 거리만 계산 (드라마 중 끊김 방지)
    const occCand = [], occInst = [], segA = new THREE.Vector3(), segB = new THREE.Vector3(), segD = new THREE.Vector3(), segP = new THREE.Vector3();
    const segDist = (p0) => { segD.subVectors(segB, segA); const L2 = segD.lengthSq() || 1; let t2 = segP.subVectors(p0, segA).dot(segD) / L2; if (t2 < 0.02 || t2 > 1) return 1e9; return segP.copy(segA).addScaledVector(segD, t2).distanceTo(p0); };
    const cullOccluders = () => {
      if (!occCand.length && !occInst.length) return;
      const dirty = new Set();
      for (const k of keys) {
        const hp = new THREE.Vector3(); actors[k].ch.head.getWorldPosition(hp);
        segA.copy(cam.position);
        for (const yOff of [0.1, -0.45, -0.8]) {
          segB.copy(hp); segB.y += yOff; segB.addScaledVector(segD.subVectors(segA, segB).normalize(), 0.35);
          for (const cnd of occCand) if (!cnd.hid && cnd.o.visible && segDist(cnd.c) < cnd.r + 0.12) { cnd.o.visible = false; cnd.hid = true; culled.push(cnd.o); }
          for (const ci of occInst) if (!ci.hid && segDist(ci.p) < 0.55) { ci.hid = true; if (hideInst(ci.o, ci.i)) dirty.add(ci.o); }
        }
      }
      for (const o of dirty) o.instanceMatrix.needsUpdate = true;
    };
    // 촬영 구역(배우 ~ 카메라 사이) 정리: 작은 소품·꽃·풀만 숨김
    const inv = new THREE.Matrix4(), wpos = new THREE.Vector3(), bs = new THREE.Sphere();
    const clearZone = root => {
      if (!root) return;
      group.updateMatrixWorld(true); inv.copy(group.matrixWorld).invert();
      const inZone = v => { v.applyMatrix4(inv); return Math.abs(v.x) < 2.5 && v.z > -1.1 && v.z < (inside ? 9 : 6.5) && v.y < 2.6; };
      const cw = new THREE.Vector3(); group.getWorldPosition(cw); const NEAR = inside ? 30 : 16;
      root.updateMatrixWorld(true);
      root.traverse(o => {
        if (!o.isMesh || !o.visible || isMine(o)) return;
        if (o.isInstancedMesh) {
          for (let i = 0; i < o.count; i++) {
            o.getMatrixAt(i, tmpM); wpos.setFromMatrixPosition(tmpM).applyMatrix4(o.matrixWorld);
            const near = wpos.distanceTo(cw) < NEAR, ent = near ? { o, i, p: wpos.clone() } : null; if (ent) occInst.push(ent);
            if (inZone(wpos)) { if (hideInst(o, i)) o.instanceMatrix.needsUpdate = true; if (ent) ent.hid = true; }
          }
          return;
        }
        if (!o.geometry) return;
        if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
        bs.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld);
        if (bs.radius <= 2.2 && bs.center.distanceTo(cw) < NEAR) occCand.push({ o, c: bs.center.clone(), r: bs.radius });
        if (bs.radius > 1.6) return;               // 벽·바닥·건물은 그대로
        wpos.copy(bs.center);
        if (inZone(wpos)) { o.visible = false; culled.push(o); }
      });
    };
    const restoreOccluders = () => { for (const o of culled) o.visible = true; for (const [o, i] of culledInst) { const mm = ORIG.get(o), m = mm && mm.get(i); if (m) { o.setMatrixAt(i, m); mm.delete(i); o.instanceMatrix.needsUpdate = true; } } culled.length = 0; culledInst.length = 0; };
    cine.tick = dt => {
      t += dt;
      for (const k of keys) {
        const a = actors[k], ch = a.ch;
        const p = ch.root.position;
        const dx = a.home.x - p.x, dz = a.home.z - p.z, dl = Math.hypot(dx, dz);
        const walking = dl > 0.03 && !a.fixed;
        if (walking) { const st2 = Math.min(dl, dt * tScale * (a.run ? 2.4 : 1.3)); p.x += dx / dl * st2; p.z += dz / dl * st2; p.y = localY(p.x, p.z); ch.root.rotation.y = Math.atan2(dx, dz); a.faced = false; }
        ISLE.M.animate(ch, dt * tScale, walking ? (a.run ? 1.2 : 0.6) : 0);
        if (!walking) {
          if (!a.faced) { a.faced = true; faceAll(); }
          a.poseT += dt * tScale; a.emoT += dt * tScale;
          if (a.pose && FM.Anim.POSES[a.pose]) FM.Anim.POSES[a.pose](ch, a.poseT);
          if (a.emo) FM.Anim.POSES._emoGesture(ch, a.emo, a.emoT);
          if (a.talking && !a.pose) FM.Anim.POSES.talk(ch, a.poseT);
          if (a.lift) { ch.root.position.y = a.home.y + Math.min(1, a.poseT) * 0.35; }
          if (a.raise) { const o = actors[a.raise].ch.root.position; const k3 = Math.min(1, a.poseT / 1.2); p.set(o.x, o.y + 0.9 + k3 * 0.55, o.z + 0.05); ch.root.rotation.y = 0; }
        }
        if (a.fly) { a.fly.t += dt; const k2 = Math.min(1, a.fly.t / a.fly.d); p.x = a.fly.x0 + (a.fly.x1 - a.fly.x0) * k2; p.y = a.home.y + Math.sin(k2 * Math.PI) * a.fly.h; ch.root.rotation.z = k2 * Math.PI * 4 * a.fly.spin; if (k2 >= 1) { a.fly = null; ch.root.rotation.z = 0; } }
      }
      for (const pr of props) if (pr.userData.spin) pr.rotation.y += dt * pr.userData.spin;
      cur.t += dt * tScale; frameClear(); drift(); clampCam();
      const k2 = 1 - Math.exp(-dt * want.speed);
      camPos.lerp(wp.copy(want.pos).add(dp), k2); camLook.lerp(wl.copy(want.look).add(dl), k2);
      wp.copy(camPos); group.localToWorld(wp); wl.copy(camLook); group.localToWorld(wl);
      if (!inside) { const gh = T.height(wp.x, wp.z) + 0.25; if (wp.y < gh) wp.y = gh; }
      cam.position.copy(wp);
      const hh = cur.hand + shake;   // 핸드헬드: 숨 쉬듯 흔들림
      if (hh > 0) { cam.position.x += (Math.sin(t * 1.7) * 0.6 + Math.sin(t * 4.3) * 0.25) * 0.03 * hh; cam.position.y += (Math.sin(t * 2.1 + 1) * 0.6 + Math.sin(t * 5.1) * 0.2) * 0.025 * hh; }
      if (shake > 0) shake = Math.max(0, shake - dt * 0.8);
      cam.lookAt(wl);
      roll += (cur.roll - roll) * Math.min(1, dt * 2); if (Math.abs(roll) > 0.001) cam.rotateZ(roll);
      if (spot) spot.intensity = (night ? 1.6 : 0.9) + Math.sin(t * 2) * 0.15;
      cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix();
      if (!zoned) { const root = inside ? (cine.int && cine.int.group) : G.islandScene; if (root) { zoned = true; clearZone(root); } }
      if ((occT -= dt) < 0) { occT = 0.25; cam.updateMatrixWorld(); cullOccluders(); }
    };
    G.startCine(cine);
    const toScreen = k => { const v = new THREE.Vector3(); actors[k].ch.head.getWorldPosition(v); v.y += 0.55; v.project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
    return {
      actors, keys, shot, toScreen, group, props,
      snap: () => { for (const k of keys) { actors[k].ch.root.position.copy(actors[k].home); actors[k].faced = true; } faceAll(); },
      shake: s => { shake = Math.max(shake, s); },
      timeScale: v => { tScale = v; },
      shotKind: () => cur.kind, shotOf: () => cur.k,
      pose: (k, p) => { const a = actors[k]; if (!a) return; a.pose = p; a.poseT = 0; resetRig(a.ch); const pe = FM.Anim.exprOfPose(p); if (pe !== undefined) ISLE.M.setExpr(a.ch, pe); },
      expr: (k, e) => { const a = actors[k]; if (a && ISLE.M.setExpr) ISLE.M.setExpr(a.ch, e); },
      emo: (k, e) => { const a = actors[k]; if (!a) return; a.emo = e; a.emoT = 0; const x = FM.Anim.exprOfEmoji(e); if (x) ISLE.M.setExpr(a.ch, x); },
      talk: (k, on) => { for (const kk of keys) actors[kk].talking = false; if (actors[k]) actors[k].talking = on; },
      move: (k, x, z, run) => { const a = actors[k]; if (!a) return; a.home.set(x, localY(x, z), z); a.faced = false; a.run = !!run; a.pose = null; },
      fly: (k, x1, h2, d) => { const a = actors[k]; if (!a) return; a.fly = { t: 0, d: d || 1, x0: a.ch.root.position.x, x1, h: h2 || 1, spin: 1 }; a.home.x = x1; },
      lift: (k, on) => { const a = actors[k]; if (a) { a.lift = on; a.poseT = 0; } },
      hide: (k, on) => { const a = actors[k]; if (a) a.ch.root.visible = !on; },
      addProp: (kind, x, z, ry, id) => { const g = makeProp(kind); g.position.set(x, localY(x, z), z); g.rotation.y = ry || 0; group.add(g); lightProp(g); props.push(g); if (id) propIds[id] = g; return g; },
      prop: id => propIds[id],
      raise: (k, over) => { const a = actors[k]; if (a) { a.raise = over; a.poseT = 0; a.fixed = true; } },
      home: k => actors[k] && actors[k].home.clone(),
      localToScreen: (x, y, z) => { const v = new THREE.Vector3(x, y, z); group.localToWorld(v); v.project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; },
      eyes: k => { const out = []; const hd = actors[k].ch.head; for (const dx of [-0.13, 0.13]) { const v = new THREE.Vector3(dx, 0.02, 0.4); hd.localToWorld(v); v.project(cam); out.push([(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]); } return out; },
      dispose() {
        restoreOccluders();
        if (pool) { pool.key.intensity = 0; pool.spot.intensity = 0; for (const pl of pool.props) pl.intensity = 0; }
        FM.Chars.hidden = null;
        if (group.parent) group.parent.remove(group);
        group.traverse(o => { if (o.geometry) o.geometry.dispose(); });
        G.endCine();
      },
    };
  }
  function resetRig(ch) {
    for (const p of [ch.armL, ch.armR, ch.legL, ch.legR, ch.head]) if (p) p.rotation.set(0, 0, 0);
    if (ch.body) { ch.body.rotation.set(0, 0, 0); ch.body.position.z = 0; }
  }

  // ---------------------------------------------------------
  // 연출 효과 (CSS)
  // ---------------------------------------------------------
  function pop(el, x, y, txt, cls) {
    if (!cls || cls !== 'keep') return;   // 영화식 연출: 이모지 팝업 없음
    const d = document.createElement('div'); d.className = 'cs-pop ' + (cls || ''); d.textContent = txt;
    d.style.left = x + 'px'; d.style.top = y + 'px'; el.appendChild(d);
    setTimeout(() => d.remove(), 2200);
  }
  function burst(el, x, y, set, n) {
    if (n >= 0) return;                    // 반짝이 · 하트 파티클 없음
    for (let i = 0; i < n; i++) {
      const d = document.createElement('div'); d.className = 'cs-burst'; d.textContent = pick(set);
      d.style.left = x + 'px'; d.style.top = y + 'px';
      d.style.setProperty('--dx', ((Math.random() - 0.5) * 260) + 'px'); d.style.setProperty('--dy', (-60 - Math.random() * 200) + 'px');
      d.style.animationDelay = (i * 0.05) + 's'; d.style.fontSize = (18 + Math.random() * 20) + 'px';
      el.appendChild(d); setTimeout(() => d.remove(), 2400);
    }
  }
  function ambient(layer, kind) {
    const n = { rain: 90, snow: 40 }[kind] || 0;   // 비 · 눈만 (반짝이 · 꽃잎 · 별 없음)
    let h = '';
    for (let i = 0; i < n; i++) {
      const x = Math.random() * 100, d = (kind === 'rain' ? 0.45 + Math.random() * 0.3 : 6 + Math.random() * 5).toFixed(2), dl = (-Math.random() * 6).toFixed(2), s = (0.6 + Math.random() * 0.9).toFixed(2);
      const ch = '';
      h += `<i class="amb ${kind}" style="left:${x}%;animation-duration:${d}s;animation-delay:${dl}s;--s:${s}">${ch}</i>`;
    }
    layer.innerHTML = h;
  }

  // ---------------------------------------------------------
  // 재생
  // ---------------------------------------------------------
  const WARM_TH = { friend: 1, party: 1, umbrella: 1, makeup: 1, baby: 1, wedding: 1, propose: 1, reunion: 1 };
  const BGM_OF = { friend: 'healing', party: 'chip', umbrella: 'piano', confess: 'romance', reunion: 'romance', fate: 'night', propose: 'romance', wedding: 'wedding', breakup: 'piano', divorce: 'piano', runaway: 'piano', crushEnd: 'piano', affair: 'night', triangle: 'night', fight: 'club', brawl: 'club', jealous: 'shy', makeup: 'healing', baby: 'opera', scam: 'night', cult: 'deepsea', fashion: 'club' };
  Cut.BGM_OF = BGM_OF;
  // 테마별 기본 표정 & 상대 리액션
  const THEME_EXPR = { confess: 'shy', wedding: 'happy', divorce: 'sad', brawl: 'angry', affair: 'shocked', scam: 'smug', cult: 'determined', fashion: 'smug', runaway: 'worried', stork: 'happy', birthday: 'laugh', breakup: 'sad', reunion: 'cry', oath: 'determined' };
  const REACT = { angry: ['shocked', 'worried', 'angry'], furious: ['shocked', 'sob', 'furious'], sad: ['worried', 'sad', 'cry'], cry: ['cry', 'worried', 'sad'], sob: ['cry', 'despair'], surprised: ['surprised', 'awkward'], shocked: ['shocked', 'surprised'],
    love: ['shy', 'love', 'surprised'], shy: ['shy', 'surprised', 'smile'], happy: ['happy', 'smile', 'laugh'], laugh: ['laugh', 'happy'], pout: ['awkward', 'smug'], smug: ['pout', 'angry', 'awkward'], awkward: ['awkward', 'worried'], determined: ['surprised', 'determined'] };
  const curExpr = {};
  const noEmo = t2 => String(t2 == null ? '' : t2).replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu, '').replace(/\s{2,}/g, ' ').trim();   // 자막에는 이모지 없음
  function play(c) {
    const s = st();
    try { FM.bus.emit('cutPlay', c); } catch (e) { /* */ }
    const T = THEME[c.theme] || THEME.confess;
    const savedSpeed = s.speed; s.speed = 0;
    FM.UI.closeDialog && !$('#dialog').hidden && FM.UI.closeDialog();
    const ep = c.replay ? c.ep : (s.flags.dramaEp = (s.flags.dramaEp || 0) + 1);
    c.ep = ep;
    const sub = c.sub || (c.sub = pick(T.titles));
    c.results = c.results || {};
    c.beats = c.beats.slice();
    while (c.beats[0] && c.beats[0].trans) c.beats.shift();   // 첫 전환은 타이틀 페이드가 대신
    const el = document.createElement('div'); el.id = 'cutscene'; el.className = 'th-' + c.theme;
    const castNames = Object.values(c.cast).filter((v, j) => !(c.hidden && c.hidden.includes(Object.keys(c.cast)[j]))).map(v => esc(v.id === P ? v.name : v.name)).join(' · ');
    el.innerHTML = `<div class="cs-tint"></div><div class="cs-bloom"></div>
      <div class="cs-amb"></div><div class="cs-dof"></div>
      <div class="cs-lines"></div><div class="cs-glow"></div><div class="cs-flash"></div>
      <div class="cs-fx"></div><div class="cs-vig"></div><div class="cs-grain"></div><div class="cs-over"></div>
      <div class="cs-bar top"></div><div class="cs-bar bot"></div><div class="cs-black"></div>
      <div class="cs-title"><div class="cs-tcard"><small>${c.replay ? '다시 보기' : esc(c.epLabel || `제 ${ep}화`)}</small><span>${esc(noEmo(sub))}</span><em class="cs-cast">${castNames}</em><small class="cs-where"></small></div></div>
      <div class="cs-box" hidden><div class="cs-face"></div><div class="cs-talk"><div class="cs-name"></div><div class="cs-text"></div></div><div class="cs-next"></div></div>
      <div class="cs-end" hidden></div>
      <div class="cs-ui"><label class="cs-auto"><input type="checkbox" ${s.flags.autoCut !== false ? 'checked' : ''}> 자동 재생</label><button class="cs-log">기록</button><button class="cs-skip">건너뛰기</button></div><div class="cs-logbox" hidden></div>`;
    document.body.appendChild(el);
    document.body.dataset.cine = c.theme;
    let stage = null;
    try { stage = buildStage(c); } catch (e) { console.warn('cutscene3d', e); }
    if (stage) { const s0 = stage.shot; stage.shot = (kind, k, o) => { s0(kind, k, o); if (typeof o !== 'boolean') el.classList.toggle('shallow', ['cu', 'mcu', 'ots', 'zoom', 'close', 'pov'].includes(kind)); }; }
    if (!c.venueName && c.venueUsed) { const V = c.venueUsed; c.venueName = V.loc === 'island' ? (V.place && FM.MAP.P[V.place] ? FM.MAP.P[V.place].name : FM.MAP.DISTRICTS[FM.T.district(V.x, V.z)].name) : (FM.INTERIORS[V.loc] || {}).name; }
    const hr = Sim.time.hour(), inside0 = c.venueUsed && c.venueUsed.loc !== 'island';
    const tod = hr < 5 ? '새벽' : hr < 7 ? '이른 아침' : hr < 11 ? '아침' : hr < 16 ? '낮' : hr < 18 ? '늦은 오후' : hr < 20 ? '해 질 녘' : '밤';
    el.querySelector('.cs-where').textContent = [String(c.venueName || '').replace(/\p{Extended_Pictographic}/gu, '').trim(), tod].filter(Boolean).join(' — ');
    // 색 보정: 시간대 · 날씨 · 이야기 분위기
    const wx = (s.weather && s.weather.type) || 'sunny';
    const MINOR = { breakup: 1, divorce: 1, runaway: 1, crushEnd: 1, umbrella: 1 }, TENSE = { affair: 1, fight: 1, triangle: 1, jealous: 1, brawl: 1, scam: 1, cult: 1 };
    const grade = inside0 ? (hr >= 20 || hr < 6 ? 'cg-lamp' : 'cg-room') : hr >= 20 || hr < 5 ? 'cg-night' : hr < 7 || (hr >= 19) ? 'cg-blue' : hr >= 16 ? 'cg-golden' : wx === 'rain' || wx === 'fog' ? 'cg-overcast' : 'cg-day';
    const mood = MINOR[c.theme] || c.mood === 'sad' ? 'cm-cool' : TENSE[c.theme] ? 'cm-tense' : WARM_TH[c.theme] || c.mood === 'warm' ? 'cm-warm' : 'cm-soft';
    const GRADES = ['cg-lamp', 'cg-room', 'cg-night', 'cg-blue', 'cg-golden', 'cg-overcast', 'cg-day', 'cm-cool', 'cm-tense', 'cm-warm', 'cm-soft'];
    document.body.classList.add(grade, mood);
    if (!inside0 && (wx === 'rain' || T.fx === 'rain')) ambient(el.querySelector('.cs-amb'), 'rain');
    // 현장음 (디제시스): 장소 · 시간에 맞는 배경 소리를 음악보다 먼저 깐다 (J컷)
    const V0 = c.venueUsed || {}; const seaSide = V0.loc === 'island' && FM.T.coastVal && FM.T.coastVal(V0.x, V0.z) > -6;
    const amb0 = inside0 ? null : wx === 'rain' ? 'rain' : seaSide ? 'surf' : hr >= 19 || hr < 5 ? 'crickets' : 'wind';
    let prevAmb = null; try { prevAmb = FM.Audio.ambKind ? FM.Audio.ambKind() : null; if (amb0) FM.Audio.ambience(amb0); } catch (e) { /* 무시 */ }
    const fx = el.querySelector('.cs-fx'), over = el.querySelector('.cs-over');
    const box = el.querySelector('.cs-box');
    let i = -1, typing = null, adv = null, done = false, full = '', waiting = false;
    playing = { el, c }; Cut.lines = [];
    const flash = (bolt) => { if (!bolt) return; const f = el.querySelector('.cs-flash'); f.className = 'cs-flash'; void f.offsetWidth; f.classList.add('on', 'bolt'); };   // 번개만
    const black = el.querySelector('.cs-black');
    const dip = (hold, cb) => { black.classList.add('on'); setTimeout(() => { if (cb) cb(); setTimeout(() => black.classList.remove('on'), hold || 250); }, 480); };   // 암전 → 컷
    const freeze = ms => { if (!stage) return; stage.timeScale(0); el.classList.add('freeze'); sfx('camera'); setTimeout(() => { if (!done) { stage.timeScale(1); el.classList.remove('freeze'); } }, ms); };
    let lastSay = null, nSay = 0;
    const tense = !!TENSE[c.theme];
    // 감독: 대사마다 샷을 고름 (설정 → 오버숄더/클로즈업 교차 → 감정은 클로즈업 · 독백은 뒷모습)
    const direct = (b, text, hot) => {
      if (!stage) return;
      const k = b.say, nVis = stage.keys.filter(x => stage.actors[x].ch.root.visible).length;
      nSay++;
      if (b.shot) return stage.shot(b.shot, k);
      if (lastSay === k && Math.random() < 0.7) return;   // 같은 사람이 이어 말하면 컷 없이 롱테이크
      const thought = b.bubble === 'thought', small = b.bubble === 'small', heavy = /…|\.\.\./.test(text) || text.length > 34;
      const o = { hand: tense ? 0.8 : 0 };
      if (thought) return stage.shot(Math.random() < 0.5 && nVis <= 2 ? 'back' : 'cu', k, { move: 'in', dur: 8 });
      if (hot) return stage.shot(tense ? pick(['cu', 'low']) : 'cu', k, Object.assign(o, { dutch: tense && Math.random() < 0.4 ? 0.09 * (Math.random() < 0.5 ? -1 : 1) : 0 }));
      if (nVis <= 1) return stage.shot(nSay === 1 ? 'ms' : pick(['mcu', 'cu', 'ms']), k, o);
      if (nSay === 1) return stage.shot('two', k, o);
      if (small) return stage.shot('mcu', k, o);
      stage.shot(heavy ? pick(['cu', 'mcu']) : pick(['ots', 'ots', 'mcu', 'two']), k, o);
    };
    const scr = k => (stage && stage.actors[k] ? stage.toScreen(k) : [innerWidth / 2, innerHeight * 0.4]);
    // 배경음 잠깐 끄기 (침묵 · 슬로)
    let muteT = null, muted = null;
    const mute = ms => { try { if (muted === null) muted = FM.Audio.cur; FM.Audio.cur = null; clearTimeout(muteT); muteT = setTimeout(() => { if (!done && muted) FM.Audio.play(muted); muted = null; }, ms); } catch (e) { /* 무시 */ } };
    // 날씨 연출: 흐림 · 비 · 폭풍 · 맑음(null)
    const weather = w => {
      document.body.classList.remove('cine-cloud', 'cine-storm');
      const amb = el.querySelector('.cs-amb');
      if (!w) { ambient(amb, T.fx); return; }
      if (w === 'cloud') { document.body.classList.add('cine-cloud'); ambient(amb, ''); }
      else if (w === 'rain') { document.body.classList.add('cine-cloud'); ambient(amb, 'rain'); }
      else if (w === 'storm') { document.body.classList.add('cine-cloud', 'cine-storm'); ambient(amb, 'rain'); flash(true); sfx('boom'); }
    };
    // 화면 전환: 꽃잎 · 물결 · 페이지 · 필름 끊김
    const transition = () => dip(200, () => stage && stage.shot('ls', null, { force: true }));   // 화면 전환 = 짧은 암전
    const finish = () => {
      if (done) return; done = true;
      clearInterval(typing); clearTimeout(adv);
      document.removeEventListener('keydown', onKey, true);
      el.classList.add('out');
      if (!c.replay) { try { if (c.resolve) c.resolve(c.results); } catch (e) { console.error('cut resolve', e); } try { Cut.saveAlbum && Cut.saveAlbum(c); } catch (e) { console.error('album', e); } }
      setTimeout(() => {
        try { if (stage) stage.dispose(); } catch (e) { console.error('cut dispose', e); try { FM.G.endCine(); FM.Chars.hidden = null; } catch (e2) { /* 무시 */ } }
        el.remove(); playing = null; delete document.body.dataset.cine; document.body.classList.remove('cine-gray', 'cine-thriller', 'cine-holy', 'cine-sepia', 'cine-night', 'cine-silhouette', 'cine-cloud', 'cine-storm', ...GRADES);
        try { FM.Audio.ambience(prevAmb); } catch (e) { /* 무시 */ }
        clearTimeout(muteT); if (muted) { try { FM.Audio.play(muted); } catch (e) { /* 무시 */ } muted = null; }
        const cur = st(); if (cur && cur.speed === 0) cur.speed = savedSpeed;
        FM.UI.paint && FM.UI.paint();
        try { FM.bus.emit('cutEnd', c); } catch (e) { /* */ }
        if (queue.length) setTimeout(() => { if (!playing) autoNext(); }, 1200);
      }, 450);
    };
    let ended = false;
    const ending = () => {
      if (ended) return finish();
      ended = true;
      box.hidden = true; over.innerHTML = '';
      if (stage) stage.shot(c.outcome === 'sad' ? 'els' : 'ls', null, { move: c.outcome === 'sad' ? 'out' : 'up', dur: 6, force: true });   // 크레인 업 / 달리 아웃
      const end = el.querySelector('.cs-end');
      const clean = t2 => String(t2 || '').replace(/\p{Extended_Pictographic}|\uFE0F/gu, '').trim();
      const txt = c.endText || (c.outcome === 'happy' ? ['', ''] : c.outcome === 'sad' ? ['', '그리고 시간은 흐른다'] : c.outcome === 'comedy' ? ['', '이 섬은 오늘도 평화롭다'] : ['', '']);
      setTimeout(() => { if (done) return; black.classList.add('on', 'slow'); }, 1800);   // 페이드 아웃
      setTimeout(() => { if (done) return; end.innerHTML = `${clean(txt[0]) ? `<b>${esc(clean(txt[0]))}</b>` : ''}${clean(txt[1]) ? `<small>${esc(clean(txt[1]))}</small>` : ''}${c.preview ? `<em class="cs-preview">다음 이야기 — ${esc(clean(J(c.preview)))}</em>` : ''}`; end.hidden = !end.innerHTML; }, 3000);
      if (c.outcome === 'sad') sfx('piano');
      try { const a0 = FM.Audio.bgmFade && FM.Audio.bgmFade(0.12, 3); } catch (e) { /* 무시 */ }
      adv = setTimeout(finish, c.preview ? 7500 : 5600);
    };
    // 이름표 색 — 주민마다 하나 (부드러운 파스텔)
    const NAME_PAL = ['#e9a0a8', '#7cc4b8', '#86a9e6', '#9cc77a', '#e8b06a', '#b6a0e0', '#e79a7a', '#6fb6d6', '#d7a3c9', '#a9b86a', '#e0c060', '#8fa6c8'];
    const nameColor = v => { if (!v) return '#c9b49a'; if (v.id === P) return '#f0a070'; const k = String(v.castId || v.id); let h = 0; for (const ch of k) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return NAME_PAL[h % NAME_PAL.length]; };
    const talkBox = (name, faceHtml, text, hot, pitch, speaker) => {
      full = noEmo(J(text));
      if (box.classList.contains('b-thought')) full = full.replace(/^\(\s*/, '').replace(/\s*\)$/, '');
      Cut.lines.push({ n: name || '', t: full, th: box.classList.contains('b-thought') });   // 대사 기록
      box.hidden = false; box.classList.remove('in'); void box.offsetWidth; box.classList.add('in');
      box.classList.toggle('hot', !!hot); box.classList.toggle('narr', !name);
      el.querySelector('.cs-face').innerHTML = '';
      el.querySelector('.cs-name').textContent = name || '';
      box.style.setProperty('--nc', nameColor(speaker));
      const tEl = el.querySelector('.cs-text');
      if (Cut._tw) { clearInterval(Cut._tw); Cut._tw = null; }
      if (name && !box.classList.contains('b-thought')) {   // 대사: 한 자씩
        let q = 0; tEl.textContent = '';
        Cut._tw = setInterval(() => { if (box.classList.contains('narr') || box.hidden) { clearInterval(Cut._tw); Cut._tw = null; return; } q += 1; tEl.textContent = full.slice(0, q); if (q >= full.length) { clearInterval(Cut._tw); Cut._tw = null; } }, 34);
      } else tEl.textContent = full;
      // 목소리는 첫 몇 음절만 작게 (자막은 한 번에)
      if (speaker && FM.Voice) { const n = Math.min(6, full.length); let k = 0; typing = setInterval(() => { if (k >= n) { clearInterval(typing); typing = null; if (stage) stage.talk(null, false); return; } if (full[k] !== ' ') FM.Voice.blip(speaker, full[k], pitch || 1); k++; }, 70); }
      else if (stage) stage.talk(null, false);
      el.querySelector('.cs-next').classList.add('on');
      adv = setTimeout(next, (1700 + full.length * 80) * (Cut.speedMul || 1));
    };
    // 상호작용 (QTE · 투표 · 선택) — 결과는 c.results 에 저장, 리플레이 때는 저장된 결과로 진행
    const interact = (b) => {
      const q = b.qte || b.vote || b.choice; const id = q.id;
      if (c.replay && c.results[id] !== undefined) { over.innerHTML = `<div class="cs-replay">📼 그때의 선택: <b>${esc(q.labels ? q.labels[c.results[id]] || c.results[id] : String(c.results[id]))}</b></div>`; adv = setTimeout(() => { over.innerHTML = ''; afterInteract(b); }, 1600); return; }
      waiting = true; box.hidden = true;
      const end = r => { if (!waiting) return; waiting = false; c.results[id] = r; clearInterval(tmr); over.innerHTML = ''; afterInteract(b); };
      let tmr = null;
      if (b.qte) {
        const need = q.n || 1, time = q.time || 3500; let cnt = 0; const t0 = performance.now();
        over.innerHTML = `<div class="cs-qte ${q.kind || 'tap'}"><div class="q-title">${esc(q.title || '지금이다!')}</div><button class="q-btn">${esc(q.label)}</button><div class="q-bar"><i></i></div>${need > 1 ? `<div class="q-cnt">0 / ${need}</div>` : ''}<small>${need > 1 ? '마구 연타하세요! (스페이스바도 OK)' : '눌러서 개입하기'}</small></div>`;
        const bar = over.querySelector('.q-bar i'), cn = over.querySelector('.q-cnt');
        const hit = e => { if (e) e.stopPropagation(); cnt++; sfx('pop'); const bt = over.querySelector('.q-btn'); if (bt) { bt.classList.remove('hit'); void bt.offsetWidth; bt.classList.add('hit'); } if (cn) cn.textContent = `${cnt} / ${need}`; if (cnt >= need) end(true); };
        over.querySelector('.q-btn').onclick = hit;
        Cut._qteHit = hit;
        tmr = setInterval(() => { const k = (performance.now() - t0) / time; bar.style.width = Math.max(0, 100 - k * 100) + '%'; if (k >= 1) end(false); }, 50);
      } else {
        const opts = b.vote ? q.keys.map(k => ({ v: k, html: `${FM.Face.img(c.cast[k], 64)}<span>${esc(c.cast[k].id === P ? '나' : c.cast[k].name)}</span>` })).concat(q.none ? [{ v: 'none', html: '<span class="nob">🙅</span><span>아무도!</span>' }] : []) : q.opts.map(o => ({ v: o.v, html: `<span>${esc(noEmo(o.label))}</span>` }));
        over.innerHTML = `<div class="cs-vote ${b.vote ? 'faces' : 'plain'}"><div class="q-title">${esc(noEmo(q.title))}</div><div class="v-opts">${opts.map(o => `<button data-v="${esc(o.v)}">${o.html}</button>`).join('')}</div></div>`;
        over.querySelectorAll('[data-v]').forEach(x => x.onclick = e => { e.stopPropagation(); sfx('chime'); end(x.dataset.v); });
        // 10초 안에 안 고르면 주민 성격에 맞는 기본값
        if (b.choice && q.dflt) { const bar = document.createElement('div'); bar.className = 'q-bar q-auto'; bar.innerHTML = '<i></i>'; over.querySelector('.cs-vote').appendChild(bar); const t0 = performance.now(); tmr = setInterval(() => { const k = (performance.now() - t0) / 10000; bar.firstChild.style.width = Math.max(0, 100 - k * 100) + '%'; if (k >= 1) end(q.dflt); }, 100); }
      }
    };
    const afterInteract = (b) => {
      const q = b.qte || b.vote || b.choice; const r = c.results[q.id];
      const key = b.qte ? (r ? 'win' : 'lose') : r;
      const add = (b.then && (b.then[key] || b.then.any)) || (c.branch && c.branch(q.id, r, c)) || [];
      if (!c.replay) { c.beats.splice(i + 1, 0, ...add); c.played = c.played || []; }
      adv = setTimeout(next, 200);
    };
    const next = () => {
      if (done || waiting) return;
      if (ended) return finish();
      clearTimeout(adv);
      if (typing) { clearInterval(typing); typing = null; if (stage) stage.talk(null, false); }
      i++;
      if (i >= c.beats.length) return ending();
      const b = c.beats[i];
      el.querySelector('.cs-next').classList.remove('on');
      if (b.say && c.cast[b.say]) {
        const v = c.cast[b.say];
        const text = J(b.text); const hot = b.hot !== undefined ? b.hot : (WARM_TH[c.theme] ? false : HOT.test(text));
        if (stage) { direct(b, text, hot); stage.talk(b.say, true);
          const ex = b.expr || FM.Anim.exprOfText(text, hot) || THEME_EXPR[c.theme] || pick(['smile', null, null]); curExpr[b.say] = ex; stage.expr(b.say, ex);
          for (const k2 of stage.keys) if (k2 !== b.say) { const r = REACT[ex]; if (r && Math.random() < 0.5) stage.expr(k2, pick(r)); } }
        lastSay = b.say;
        box.classList.remove('b-shake', 'b-small', 'b-thought');
        if (b.bubble) box.classList.add('b-' + b.bubble);
        talkBox(v.id === P ? v.name : v.name, '', text, hot, c.pitch && c.pitch[b.say], v);
        return;
      }
      if (b.narr) { lastSay = null; if (stage) { if (b.shot) stage.shot(b.shot[0], b.shot[1]); else if (nSay === 0 || Math.random() < 0.5) stage.shot(pick(['ls', 'ls', 'els']), null, { move: pick(['truck', 'in', 'ped']), force: true }); } talkBox('', '', b.narr, false); return; }
      if (b.qte || b.vote || b.choice) return interact(b);
      let wait = 1100;
      const vsh = (kind, k, o) => stage && stage.shot(kind, k, o);
      if (b.emo) {   // 감정: 이모지 대신 표정 + 리액션 샷
        if (stage) { stage.emo(b.emo, b.e); vsh('mcu', b.emo, { move: 'in' }); }
        lastSay = null; wait = 1300;
      } else if (b.pose) { if (stage) { stage.pose(b.pose, b.p); if (!b.noshot) vsh('ms', b.pose); } wait = b.t || 1100; }
      else if (b.poses) { for (const [k, p0] of b.poses) stage && stage.pose(k, p0); vsh('ls'); wait = b.t || 1400; }
      else if (b.shot) { vsh(b.shot[0], b.shot[1]); wait = b.t || 1500; }
      else if (b.move) { stage && stage.move(b.move[0], b.move[1], b.move[2], b.run); wait = b.t || 1500; if (b.shotWide !== false) vsh('ls', null, { move: 'truck', force: true }); lastSay = null; }
      else if (b.unprop) { const g = stage && stage.prop(b.unprop); if (g) g.visible = false; wait = 200; }
      else if (b.show) { stage && stage.hide(b.show, false); wait = b.t || 300; }
      else if (b.hide) { stage && stage.hide(b.hide, true); wait = b.t || 300; }
      else if (b.raise) { stage && stage.raise(b.raise[0], b.raise[1]); vsh('low', b.raise[1], { move: 'ped', dur: 4 }); el.classList.add('bloom'); wait = b.t || 2600; setTimeout(() => el.classList.remove('bloom'), wait + 1500); }
      else if (b.prop) { stage && stage.addProp(b.prop.kind, b.prop.x || 0, b.prop.z || 0, b.prop.ry || 0, b.prop.id); if (b.prop.drop) { stage && stage.shake(0.6); sfx('thud'); } wait = b.t || 500; }
      else if (b.breakProp) {
        const g = stage && stage.prop(b.breakProp);
        if (g) { g.visible = false; const h1 = stage.addProp('sofa', g.position.x - 0.7, g.position.z, 0.3); const h2 = stage.addProp('sofa', g.position.x + 0.7, g.position.z, -0.3); h1.scale.set(0.5, 1, 1); h2.scale.set(0.5, 1, 1); }
        stage && stage.shake(1.2); sfx('thud'); vsh('ls', null, { force: true, hand: 1 }); wait = 1500;
      }
      else if (b.filter !== undefined) { document.body.classList.remove('cine-gray', 'cine-thriller', 'cine-holy', 'cine-sepia', 'cine-night'); if (b.filter) document.body.classList.add('cine-' + b.filter); if (b.filter === 'thriller') sfx('drone'); wait = b.t || 900; }
      else if (b.beam) { vsh('cu', b.beam, { move: 'in', dur: 3 }); sfx('heartbeat'); wait = 2200; }
      else if (b.split) {   // 몽타주: 한 사람씩 하드 컷
        const ks = b.split.filter(k => c.cast[k]); const per = Math.max(700, ((b.t || 2400) / Math.max(1, ks.length)) | 0);
        ks.forEach((k, j) => setTimeout(() => { if (!done) vsh('cu', k, { force: true, move: 'in' }); }, j * per));
        wait = per * ks.length;
      }
      else if (b.dust) {   // 몸싸움: 넓은 핸드헬드
        vsh('ls', null, { force: true, hand: 2.5 }); stage && stage.shake(1);
        let n = 0; const th = setInterval(() => { if (++n % 2) sfx('thud'); stage && stage.shake(0.7); }, 520);
        wait = b.t || 3200; setTimeout(() => clearInterval(th), wait - 200);
      }
      else if (b.throw) { vsh('ls', null, { force: true, hand: 1.2 }); sfx('pop'); wait = b.t || 1600; }
      else if (b.stork) { vsh('els', null, { move: 'up', force: true }); sfx('bird'); wait = 2600; }
      else if (b.film) {   // 회상: 세피아 + 자막 몽타주
        document.body.classList.add('cine-sepia'); el.classList.add('memory');
        const lines = b.film.map(f2 => f2.text); let j = 0;
        const show = () => { if (done) return; if (j >= lines.length) { el.classList.remove('memory'); document.body.classList.remove('cine-sepia'); box.hidden = true; return; } box.hidden = false; box.classList.add('narr'); el.querySelector('.cs-name').textContent = ''; el.querySelector('.cs-text').textContent = J(lines[j++]); vsh(pick(['els', 'ls', 'back']), b.film[j - 1] && b.film[j - 1].face && c.cast[b.film[j - 1].face] ? b.film[j - 1].face : stage && stage.keys[0], { force: true, move: 'in' }); setTimeout(show, 1500); };
        show(); sfx('piano'); wait = b.t || 600 + lines.length * 1500;
      }
      else if (b.searchlight) { document.body.classList.add('cine-night'); vsh('top', null, { force: true, move: 'still' }); sfx('drone'); wait = b.t || 2000; }
      else if (b.gavel) { sfx('hammer'); if (b.gavel !== true) vsh('low', b.gavel, { force: true }); wait = 1400; }
      else if (b.soul) { vsh('high', b.soul, { force: true, move: 'up', dur: 4 }); sfx('wind'); wait = 2200; }
      else if (b.spark) { vsh('two', b.spark[0], { force: true, move: 'in', dur: 3 }); sfx('heartbeat'); wait = 1600; }
      else if (b.smoke) { sfx('pop'); wait = 900; }
      // ---- 연출 태그 → 영화 문법 ----
      else if (b.cutin) {   // 클로즈업 + 천천히 밀고 들어가기 (눈만 보이는 컷 없음)
        const k = b.cutin; if (c.cast[k]) vsh('cu', k, { force: true, move: 'in', dur: 4 });
        if (b.text) { box.hidden = false; box.classList.add('narr'); el.querySelector('.cs-name').textContent = ''; el.querySelector('.cs-text').textContent = J(b.text); }
        wait = b.t || 1800;
      }
      else if (b.zoomOut) { vsh('els', null, { force: true, move: 'out', dur: 6 }); wait = b.t || 2800; }   // 달리 아웃 → 익스트림 롱
      else if (b.slow) {   // 슬로모션: 동작 느리게 + 소리 빠짐
        el.classList.add('slow'); stage && stage.timeScale(0.35); mute(b.slow === true ? 2600 : b.slow);
        if (b.at) vsh('cu', b.at, { move: 'in', dur: 5 });
        wait = b.slow === true ? 2600 : b.slow; setTimeout(() => { el.classList.remove('slow'); stage && stage.timeScale(1); }, wait);
      }
      else if (b.silhouette !== undefined) { document.body.classList.toggle('cine-silhouette', !!b.silhouette); if (b.silhouette && c.cast[b.silhouette]) vsh('back', b.silhouette, { force: true }); wait = b.t || 900; }
      else if (b.silence) {   // 침묵: 음악을 걷어내고 롱테이크
        mute(b.silence === true ? 3000 : b.silence); box.hidden = true; lastSay = null;
        if (stage && Math.random() < 0.6) vsh(pick(['ls', 'two', 'back']), stage.keys[0], { force: true, move: 'in', dur: 6 });
        wait = b.silence === true ? 3000 : b.silence;
      }
      else if (b.weather !== undefined) { weather(b.weather); wait = b.t || 600; }
      else if (b.trans) { transition(b.trans); wait = 1000; lastSay = null; }
      else if (b.bgm) { try { FM.Audio.play(b.bgm); } catch (e) { /* 무시 */ } wait = 10; }
      else if (b.outcome) { c.outcome = b.outcome; if (b.endText) c.endText = b.endText; wait = 10; }
      else if (b.wait) wait = b.wait;
      else if (b.sfx) { sfx(b.sfx); wait = 200; }
      else if (b.fx) {   // 효과 → 카메라 · 빛으로 (이모지 없음)
        const k = b.at && c.cast[b.at] ? b.at : null;
        if (b.fx === 'hearts' || b.fx === 'heart') { el.classList.add('bloom'); setTimeout(() => el.classList.remove('bloom'), 2600); if (k) vsh('cu', k, { move: 'in', dur: 4 }); sfx('heartbeat'); wait = 1500; }
        else if (b.fx === 'brokenHeart') { if (k) vsh('back', k, { force: true, move: 'out', dur: 5 }); wait = 1600; }
        else if (b.fx === 'ring') { if (k) vsh('cu', k, { force: true, move: 'in', dur: 3 }); sfx('chime'); wait = 1500; }
        else if (b.fx === 'fireworks') { vsh('els', null, { force: true, move: 'up' }); el.classList.add('bloom'); setTimeout(() => el.classList.remove('bloom'), 3000); sfx('fireworks'); wait = 2200; }
        else if (b.fx === 'shock' || b.fx === 'gasp' || b.fx === 'flash') { if (k) vsh('cu', k, { force: true, move: 'still', hand: 0.8 }); sfx('heartbeat'); wait = 1100; }
        else if (b.fx === 'photo' || b.fx === 'camera') { freeze(1400); wait = 1500; }   // 정지 화면
        else wait = 10;   // sparkle · glint · sweat · question: 없앰
      } else wait = 10;
      adv = setTimeout(next, wait * (Cut.speedMul || 1));
    };
    const onKey = e => {
      if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); if (waiting) return; finish(); }
      else if (['Space', 'Enter', 'KeyE'].includes(e.code)) { e.preventDefault(); e.stopPropagation(); if (waiting && Cut._qteHit && over.querySelector('.q-btn')) Cut._qteHit(); else next(); }
    };
    document.addEventListener('keydown', onKey, true);
    el.querySelector('.cs-skip').onclick = e => { e.stopPropagation(); if (waiting) { const b2 = c.beats[i]; const q = b2 && (b2.qte || b2.vote || b2.choice); if (q) { c.results[q.id] = b2.qte ? false : (b2.vote ? 'none' : q.opts[q.opts.length - 1].v); waiting = false; } } finish(); };
    el.querySelector('.cs-auto input').onchange = e => { st().flags.autoCut = e.target.checked; };
    el.querySelector('.cs-auto').onclick = e => e.stopPropagation();
    // 대사 기록 보기: 열려 있는 동안은 자동 넘김을 멈춤
    const lb = el.querySelector('.cs-logbox');
    el.querySelector('.cs-log').onclick = e => {
      e.stopPropagation();
      if (!lb.hidden) { lb.hidden = true; if (!waiting) adv = setTimeout(next, 600); return; }
      clearTimeout(adv);
      lb.innerHTML = '<h4>대사 기록</h4>' + (Cut.lines.length ? Cut.lines.map(x => `<p class="${x.n ? '' : 'nr'}${x.th ? ' th' : ''}">${x.n ? `<b>${esc(x.n)}</b>` : ''}${esc(x.t)}</p>`).join('') : '<p class="nr">아직 대사가 없어요</p>') + '<small>화면을 누르면 닫혀요</small>';
      lb.hidden = false; lb.scrollTop = lb.scrollHeight;
    };
    lb.onclick = e => { e.stopPropagation(); lb.hidden = true; if (!waiting) adv = setTimeout(next, 600); };
    el.onclick = () => { if (!el.classList.contains('started') || waiting) return; next(); };
    // 현장음이 먼저, 음악은 타이틀이 걷힐 때 (J컷)
    setTimeout(() => { if (!done) try { FM.Audio.play(c.bgm || BGM_OF[c.theme] || 'romance'); FM.Audio.bgmFade && FM.Audio.bgmFade(0.35, 2.5, 0); } catch (e) { /* 무시 */ } }, 1600);
    if (stage) stage.shot('els', null, { move: 'down', dur: 7, force: true });
    setTimeout(() => { el.classList.add('started'); el.querySelector('.cs-title').classList.add('gone'); setTimeout(() => { if (done) return; if (stage) stage.snap(); next(); }, 2600); }, 2600);
  }
  Cut.play = play;
  Cut.fromLog = fromLog;
  Cut.playing = () => !!playing;
  Cut.THEME = THEME;

  // ---------------------------------------------------------
  // 연결 — 큰 장면 · 사건 기록
  // ---------------------------------------------------------
  const origInit = FM.UI.init;
  FM.UI.init = function () {
    origInit();
    const hb = $('.hud-btns');
    if (hb && !$('#btnCut')) { const b = document.createElement('button'); b.id = 'btnCut'; b.title = '장면 다시 보기'; b.textContent = '🎬'; hb.insertBefore(b, hb.firstChild); b.onclick = () => { if (queue.length) Cut.playNext(); else FM.UI.toast('🎬 아직 새 드라마가 없어요. 고백 · 이별 · 결혼 같은 사건이 생기면 여기에 쌓여요!'); }; }
    if (!$('#cutTeaser')) { const d = document.createElement('div'); d.id = 'cutTeaser'; d.hidden = true; $('#hud').appendChild(d); }
    if (FM.Vig && FM.Vig.run && !FM.Vig.run._manual) { const r0 = FM.Vig.run; FM.Vig.run = function () { const a = arguments; return Cut.manual(() => r0.apply(this, a)); }; FM.Vig.run._manual = true; }
    // 옛 자동 변환(섬 장면 → 드라마, 기록 → 드라마)은 끊음. 드라마는 새 스토리 시스템에서만 나옴
    badge();
  };
  // 대화 중 ESC 등이 컷신을 뚫고 가지 않도록
  const origModalOpen = FM.UI.modalOpen;
  FM.UI.modalOpen = () => !!playing || origModalOpen();
})();
