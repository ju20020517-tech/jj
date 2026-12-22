/* =========================================================
 *  처음 1시간 — 섬 도착 → 강선장 페리에서 내림 → 수아가 주민 등록 → 이웃 3명과 인사 → 집 받기
 *  긴 튜토리얼 없이, 수첩 · 관계도는 처음 열 때 한 번만 짧게 알려 줘요.
 *  첫날 안에 드라마 두 편과 「알고 있어」를 한 번 써 보게 해요.
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM, Sim = FM.Sim, Soc = FM.Soc, N = FM.Note;
  if (!Sim || !Soc || !FM.Cut || !FM.G) return;
  const S = () => Sim.get();
  const byCast = id => S().villagers.find(v => v.castId === id);
  const toast = t => FM.bus.emit('toast', t);
  const intro = () => S() && S().intro;
  const hint = (k, t) => { const s = S(); if (!s) return; const h = s.hints || (s.hints = {}); if (h[k]) return; h[k] = 1; toast(t); };

  function arrival() {
    const cap = byCast('c26'), sua = byCast('c13'), P = S().player;
    if (!cap || !sua) { S().intro.s = 1; return; }
    const name = P.name || '나';
    FM.Cut.enqueue({
      theme: 'chain', dkind: 'story', byPlayer: true, key: 'intro|arrive', sub: '와르르섬 도착', epLabel: '첫날',
      cast: { A: cap, B: sua, P }, place: 'ferry', bgm: 'calm',
      beats: [
        { narr: '본토에서 온 오후 배. 갈매기 소리, 소금 냄새.', who: '페리 터미널', shot: ['wide'] },
        { say: 'A', text: '도착이다. 와르르섬. 짐은 그게 다야?' },
        { say: 'A', text: '뱃멀미는 금방 가라앉아. 이 섬이 원래 그래.', bubble: 'small' },
        { silence: 1600 },
        { say: 'B', text: '규칙상, 새로 온 사람은 등록부터 해요. 섬 자경단장 한수아예요.', shot: 'close' },
        { say: 'B', text: `이름… ${name}. 좋아요. 등록 끝.` },
        { say: 'B', text: '집은 이따 안내할게요. 그 전에 이웃 세 명한테 인사하고 오세요. 규칙이에요.' },
        { say: 'B', text: '…사실 방금 제가 정한 규칙이에요.', bubble: 'small' },
        { say: 'P', text: '(다들 웃고 있는데, 다들 뭔가 하나씩 숨기고 있는 얼굴이다.)', bubble: 'thought' },
        { zoomOut: 'B', t: 2600 },
        { outcome: 'next', endText: ['와르르섬 도착', '수첩 첫 장에 이름 하나가 적혔다. 내 이름.'] },
      ],
      resolve: () => {
        S().intro.s = 1;
        const f = FM.Guide && FM.Guide.placeFront && FM.Guide.placeFront('ferry');
        if (f && P.loc === 'island') { P.x = f.x; P.z = f.z; }
        setTimeout(() => toast('👋 이웃 세 명에게 말을 걸어 인사해요 (0/3)'), 600);
      },
    }, true);
  }

  function homeDrama() {
    const sua = byCast('c13'), P = S().player, it = intro();
    const first = it.met.map(byCast).find(v => v && v.castId !== 'c13') || null;
    if (!sua) { it.s = 3; return; }
    const cid = 'intro_' + (first ? first.castId : 'x');
    if (first && N) N.card({ id: cid, about: first.castId, rumor: true, src: 'c13', title: `${first.name}의 첫인상`, text: `수아 왈: "${first.name} 씨는 보이는 게 다가 아니에요. 한 번 더 말 걸어 보세요. 이번엔 이 얘기를 꺼내면서."` });
    FM.Cut.enqueue({
      theme: 'chain', dkind: 'story', byPlayer: true, key: 'intro|home', sub: '내 집', epLabel: '첫날',
      cast: { A: sua, P }, place: 'home_p', bgm: 'calm',
      beats: [
        { narr: '해 질 녘. 서쪽 마을 끝, 빈집 하나.', who: '내 집', shot: ['wide'] },
        { say: 'A', text: '여기예요. 오래 비어 있던 집이에요. 청소는 해 뒀어요. 규칙상.' },
        { say: 'A', text: '인사는 다 했죠? …좋아요.', bubble: 'small' },
        { silence: 1600 },
        { say: 'A', text: '하나만 알려 줄게요. 이 섬 사람들은 말 안 하는 게 많아요. 들은 건 수첩에 적어 두세요.', shot: 'close' },
        first ? { say: 'A', text: `${first.name} 씨, 아까 만났죠. 그 사람은 보이는 게 다가 아니에요.` } : { silence: 600 },
        { say: 'A', text: '언젠가 맞는 때에 맞는 말을 꺼내면, 사람이 달라 보여요. 너무 일찍 꺼내면… 상처가 되고요.', bubble: 'small' },
        { zoomOut: 'A', t: 2600 },
        { outcome: 'next', endText: ['내 집', '와르르섬에서의 첫날 밤.'] },
      ],
      resolve: () => {
        it.s = 3;
        if (first && N) { N.give(cid); setTimeout(() => toast(`🔑 카드를 가진 주민에게 말을 걸면 「알고 있어」가 생겨요. ${first.name}에게 써 보세요`), 800); }
      },
    }, true);
  }

  // 새 게임이면 첫날 흐름 시작
  const oStart = FM.G.start;
  FM.G.start = function (opts) {
    const r = oStart.apply(this, arguments);
    try {
      const s = S();
      if (opts && opts.fresh && s && !s.intro) { s.intro = { s: 0, met: [] }; setTimeout(arrival, 1500); }
    } catch (e) { console.error('intro', e); }
    return r;
  };

  // 이웃 인사 세기
  const oTalk = Soc.playerTalk;
  Soc.playerTalk = function (v) {
    try {
      const it = intro();
      if (it && it.s === 1 && v && v.castId && !v.child && v.castId !== 'c13' && v.castId !== 'c26' && !it.met.includes(v.castId)) {
        it.met.push(v.castId);
        if (it.met.length < 3) toast(`👋 이웃 인사 (${it.met.length}/3)`);
        else { it.s = 2; toast('🏠 인사 끝! 수아가 집을 안내해 줄 거예요'); setTimeout(homeDrama, 2500); }
      }
    } catch (e) { console.error('intro talk', e); }
    return oTalk.apply(this, arguments);
  };

  // 처음 쓸 때 한 번만 짧게
  if (N && N.openBook) { const o = N.openBook; N.openBook = function () { hint('book', '📒 수첩: 주민마다 칸이 다섯 개. 말을 걸고, 엿듣고, 드라마를 보면 하나씩 열려요'); return o.apply(this, arguments); }; }
  if (FM.RelMap && FM.RelMap.open) { const o = FM.RelMap.open; FM.RelMap.open = function () { hint('rel', '🕸️ 관계도: 내가 알아낸 만큼만 선이 그어져요'); return o.apply(this, arguments); }; }
})();
