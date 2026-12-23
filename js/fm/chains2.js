/* =========================================================
 *  비밀 연쇄 A · C · D · E · F · G
 *   A 「홍등의 빚」          카이 · 하윤 · 도윤 · 지수
 *   C 「바다책갈피」          시우 · 다은 · 루나 · 도윤
 *   D 「얼음 여왕의 가족사진」 레아 · 로이
 *   E 「말순의 거짓말」        말순 · 세바스찬 · 만수
 *   F 「유리의 계정」          유리 · 유진 · 은비 · 봄이 · 진
 *   G 「테이프와 웃음소리」    모모 · 도도 · 아린 · 레오 · 유진 (밝은 편)
 *  형식은 연쇄 B와 같아요: 1·2화는 저절로, 가운데 회차는 🔑 카드를 내밀면, 마지막 화는 선택에 따라 갈려요.
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM, Sim = FM.Sim, Soc = FM.Soc, N = FM.Note;
  if (!Sim || !Soc || !N || !FM.Cut) return;
  const P = 'P';
  const S = () => Sim.get();
  const day = () => Sim.time.day(), hour = () => Sim.time.hour();
  const byCast = id => S().villagers.find(v => v.castId === id);
  const fp = (v, o = P) => (v ? (Soc.rel(v.id, o).friendship_point || 0) : 0);
  const awake = v => v && !(v.act && v.act.id === 'sleep') && !(v.status && v.status.hospital) && !v.sceneId;
  const end = (title, line) => ({ outcome: 'next', endText: [title, line] });
  const inH = (a, b) => { const h = hour(); return a <= b ? h >= a && h <= b : h >= a || h <= b; };
  const heal = (v, n) => { if (v) v.depression = Math.max(0, (v.depression || 0) - n); };
  const bye = { id: 'bye', label: '👋 잘 가' };

  // 애니식 회차 틀 — 콜드 오픈 뒤 타이틀 카드, 끝에 다음 화 예고 · 회차별 장면(FM.CHAINSCENE['A0'…])
  const NUM = ['제1화', '제2화', '제3화', '제4화', '제5화', '제6화', '제7화', '제8화'];
  FM.chainFrame = frame;
  function frame(bs, series, k, n, et, next, key) {
    if (!Array.isArray(bs) || bs._fr) return; bs._fr = 1;
    const X = (FM.CHAINSCENE || {})[key] || {};
    const conv = l => { if (typeof l !== 'string') return l; if (l[0] === '_') return { silence: +l.slice(1) || 1800 };
      const m = /^([A-Za-z]):(.*)$/s.exec(l); if (!m) return { narr: l, who: '' };
      if (m[1] === 'N') return { narr: m[2], who: '' }; if (m[1] === 'T') return { say: 'P', text: m[2], bubble: 'thought' };
      const R = m[1].toUpperCase(); return m[1] === R ? { say: R, text: m[2] } : { say: R, text: m[2], bubble: 'small' }; };
    const cold = (X.cold || []).map(conv);
    const card = [{ silence: 700 }, { narr: `「${series}」 ${NUM[k] || ''} ― ${et}`, who: '' }, { silence: 900 }];
    bs.splice(0, 0, ...cold, ...card);
    const ei = bs.findIndex(b => b.outcome); const at = ei < 0 ? bs.length : ei;
    const tail = (X.end || []).map(conv);
    if (next) tail.push({ silence: 900 }, { narr: `다음 화 ― 「${next}」`, who: '' });
    else if (k === n - 1) tail.push({ silence: 900 }, { narr: `「${series}」 끝.`, who: '' });
    bs.splice(at, 0, ...tail);
  }
  // 공통 빌더 --------------------------------------------------
  // ep: { title, cast:{A:'c36',...}, opt:['C'], auto:{h:[a,b], gap:1, p:0.5, first:true}, place|venue, bgm, beats(C,ch), give:[], res(r,C,ch) }
  function build(id, title, castIds, cards, eps, reacts, godKeys) {
    cards.forEach(c => N.card(Object.assign({ chain: id }, c)));
    const roleOk = (e, C) => Object.keys(e.cast).every(r => (e.opt || []).includes(r) || awake(C[r]));
    const castOf = e => { const C = { P: S().player }; for (const [r, cid] of Object.entries(e.cast)) { const v = byCast(cid); if (v) C[r] = v; } return C; };
    const list = eps.map((e, k) => ({
      title: e.title,
      when: e.auto ? (ch => {
        const a = e.auto, C = castOf(e);
        if (!inH(a.h[0], a.h[1]) || !roleOk(e, C)) return false;
        if (k === 0) { const n = N.state(); const met = castIds.some(cid => (n.slots[cid] || 0) > 0); return day() >= (a.day || 1) && met && Math.random() < (a.p || 0.45); }
        const gap = typeof a.gap === 'function' ? a.gap(ch) : (a.gap == null ? 1 : a.gap);
        return day() >= ch.at + gap && (gap > 0 || hour() >= (ch.atH || 0) + 3);
      }) : undefined,
      make: ch => {
        const C = castOf(e);
        for (const r of Object.keys(e.cast)) if (!C[r] && !(e.opt || []).includes(r)) return null;
        const beats = e.beats(C, ch);
        try { frame(beats, title, k, eps.length, e.title, eps[k + 1] && eps[k + 1].title, 'L' + id + k); } catch (er) { /* 그대로 */ }
        return { cast: C, beats, place: e.place, venue: e.venue, bgm: e.bgm || 'calm',
          resolve: r => { r = r || {}; (e.give || []).forEach(g => N.give(g)); if (e.res) e.res(r, C, ch); } };
      },
    }));
    const react = {};
    for (const [key, d] of Object.entries(reacts)) {
      react[key] = (v, ch) => {
        if (typeof d === 'string') return { text: d, options: [bye] };
        if (typeof d === 'function') return d(v, ch);
        if (ch.done || ch.ep > d.ep) return d.after ? { text: d.after, options: [bye] } : null;
        if (ch.ep < d.ep) return d.early ? { text: d.early, options: [bye] } : null;
        if (fp(v) < (d.fp || 15)) return { text: d.low, options: [bye] };
        if (ch.queued !== d.ep) N.play(id, d.ep, true);
        return { text: d.go, close: true, options: [] };
      };
    }
    N.chain(id, { title, cast: castIds, eps: list, react });
    if (FM.Vig && FM.Vig.KINDS) {
      FM.Vig.KINDS['chain' + id] = `🔍 비밀 연쇄 「${title}」 다음 화`;
      const orig = FM.Vig.run;
      FM.Vig.run = function (kind) {
        if (kind === 'chain' + id) {
          const ch = N.chainState(id);
          if (ch.done) return FM.UI.toast(`「${title}」은 이미 끝까지 봤어요`);
          if (godKeys[ch.ep]) N.give(godKeys[ch.ep], true);
          if (!N.play(id, ch.ep, true)) FM.UI.toast('필요한 주민 중 누군가 섬에 없어요');
          return;
        }
        return orig.apply(this, arguments);
      };
    }
  }

  // =========================================================
  // A 「홍등의 빚」
  // =========================================================
  {
    const KAI = 'c37', HAY = 'c36', DOY = 'c19', JIS = 'c04', BOM = 'c31';
    const LOUNGE = { loc: 'sky_in' };
    build('A', '홍등의 빚', [KAI, HAY, DOY, JIS], [
      { id: 'a_send', about: HAY, title: '이름 없는 송금', text: '홍등반점 장부에 매달 같은 날, 같은 금액이 들어온다. 보낸 사람 이름은 없다. 하윤은 카이가 보낸 거라고 믿는다.' },
      { id: 'a_hat', about: KAI, rumor: true, src: BOM, title: '실크해트의 손자', text: '봄이 왈: "카이 할아버지가 옛날에 유명한 사기꾼이었대. 실크해트라고. 그 모자가 그 모자래!"' },
      { id: 'a_letter', about: KAI, key: true, show: [DOY, HAY], title: '마지막 한 탕', text: '카이에게 온 편지. "마지막 한 탕이다. 스카이라운지 금고." 보낸 사람은 출소한 할아버지.' },
      { id: 'a_ledger', about: DOY, key: true, past: true, show: [JIS, HAY], title: '도 사장의 장부', text: '스카이라운지 금고 속 장부. 도윤의 아버지 도 사장이 사들인 빚 목록. 이름마다 도윤의 글씨로 「상환」이라고 적혀 있다.' },
      { id: 'a_refuse', about: JIS, past: true, title: '이유 없는 거절', text: '지수는 청혼받던 날 그 장부를 봤다. 할머니 이름이 있었다. 이유는 말하지 않고 거절했다.' },
      { id: 'a_truth', about: HAY, past: true, title: '송금의 주인', text: '매달 들어온 돈은 카이가 아니라 도윤이 보낸 것이었다. 15년 전 그날 밤, 어린 카이는 몰래 금고에 돈을 도로 넣고 도망쳤다.' },
    ], [
      { title: '홍등의 손님', cast: { A: HAY, B: KAI, C: BOM }, opt: ['C'], auto: { h: [11, 20], day: 2 }, venue: { loc: 'pub_in' }, bgm: 'calm',
        beats: (C) => {
          const b = [
            { narr: '홍등반점. 점심 장사가 끝난 오후 세 시.', who: '홍등반점', shot: ['wide'] },
            { say: 'B', text: '짜잔! 오늘의 마술, 사라지는 짜장면! …어? 진짜 사라졌네. 다 먹었구나.' },
            { say: 'A', text: '계산은 하고 사라지시오.' },
            { say: 'B', text: '하하… 다음 달에. 아니, 지금.', bubble: 'small' },
            { silence: 1800 },
            { say: 'A', text: '이번 달도 들어왔더군.', shot: 'close' },
            { say: 'B', text: '…뭐가?' },
            { say: 'A', text: '모르는 척은 마술이 아니오. 고맙다는 말은 하지 않겠소. 빚이 사라지는 건 아니니까.' },
            { silence: 2400 },
            { say: 'B', text: '…응.', bubble: 'small' },
          ];
          if (C.C) b.push({ say: 'C', text: '(소곤) 들었어? 카이 할아버지가 실크해트래. 옛날에 반점 하나 통째로 날려 먹은 사기꾼!', bubble: 'small' });
          b.push(
            { say: 'P', text: '(카이가 웃지 않는다. 처음 본다.)', bubble: 'thought' },
            { choice: { id: 'a1', title: '어떻게 할까?', opts: [{ v: 'follow', label: '나가는 카이를 따라간다' }, { v: 'stay', label: '하윤 곁에 남는다' }] },
              then: {
                follow: [{ say: 'B', text: '…따라오지 마. 오늘은 마술 재고가 없어.', bubble: 'small' }],
                stay: [{ say: 'A', text: '…원수를 내쫓지 못하는 협객이라. 웃기지 않소?', bubble: 'small' }],
              } },
            { zoomOut: 'A', t: 3000 },
            end('홍등의 손님', '하윤은 오늘도 카이의 그릇을 치우지 않았다.'));
          return b;
        },
        give: ['a_send'], res: (r, C) => { if (C.C) N.give('a_hat'); if (r.a1 === 'follow') Soc.addFriend(C.B.id, P, 3, 3, '따라와 줌'); else Soc.addFriend(C.A.id, P, 3, 2, '남아 줌'); } },
      { title: '실크해트의 편지', cast: { A: KAI }, auto: { h: [18, 22], gap: 1 }, place: 'breakwater', bgm: 'rain',
        beats: () => [
          { weather: 'cloud' },
          { narr: '방파제 끝. 빨간 등대 아래.', who: '방파제', shot: ['wide'] },
          { say: 'A', text: '…「마지막 한 탕이다. 스카이라운지 금고. 네 손이면 삼 분.」', bubble: 'small', shot: 'close' },
          { say: 'A', text: '할아버지 글씨는 여전히 예쁘네. 사람 속이는 글씨.' },
          { silence: 2200 },
          { say: 'A', text: '…거기 누구야. 아, 너구나. 짜잔— 아무것도 안 들었지?' },
          { choice: { id: 'a2', title: '뭐라고 할까?', opts: [{ v: 'ask', label: '"그 편지, 뭐예요?"' }, { v: 'quiet', label: '아무것도 못 본 척한다' }] },
            then: {
              ask: [{ say: 'A', text: '할아버지가 출소했대. 마지막으로 한 번만 손을 빌려 달래.' }, { say: 'A', text: '…안 할 거야. 근데 안 한다고 답장할 용기도 없어.', bubble: 'small' }],
              quiet: [{ say: 'A', text: '고마워. 오늘은 진짜 거짓말 안 하고 싶었거든.', bubble: 'small' }],
            } },
          { zoomOut: 'A', t: 3000 },
          end('실크해트의 편지', '카이는 편지를 접어 모자 안에 넣었다. 버리지도, 태우지도 못한 채.'),
        ], give: ['a_letter'], res: (r, C) => Soc.addFriend(C.A.id, P, r.a2 === 'quiet' ? 5 : 3, 4, '편지') },
      { title: '금고 속 장부', cast: { A: DOY }, venue: LOUNGE, bgm: 'piano',
        beats: () => [
          { narr: '밤 열한 시. 영업이 끝난 스카이라운지.', who: '스카이라운지', shot: ['wide'] },
          { say: 'A', text: '…스카이라운지 금고. 정확히 그렇게 적혀 있었습니까.', shot: 'close' },
          { silence: 2000 },
          { say: 'A', text: '그 금고엔 돈이 없습니다. 장부 한 권뿐입니다.' },
          { say: 'A', text: '제 아버지, 도 사장의 장부. 섬 사람들 빚을 사들여 독촉하던 기록이죠.' },
          { filter: 'sepia' },
          { film: [{ text: '3년 전, 아버지 장례식 날.' }, { text: '장부 첫 장. 「홍등반점」.' }, { text: '그 아래 제 유학비, 이 라운지 자리.' }] },
          { filter: null },
          { say: 'A', text: '그날부터 장부 속 이름들의 빚을 대신 갚고 있습니다. 이름은 밝히지 않고. 정확히는요, 밝힐 자격이 없어서.' },
          { say: 'A', text: '홍등에 매달 들어가는 돈도… 제 겁니다. 하윤 씨는 카이 씨 걸로 알고 있겠지만.', bubble: 'small' },
          { silence: 2400 },
          { say: 'A', text: '장부 중간에 이름 하나가 더 있습니다. 지수 씨 할머님. …지수 씨가 제 청혼을 거절한 이유도, 아마 이걸 봤기 때문일 겁니다.' },
          { choice: { id: 'a3', title: '도윤에게', opts: [{ v: 'tell', label: '"하윤 씨는 알아야 해요"' }, { v: 'why', label: '"왜 혼자 다 짊어졌어요"' }] },
            then: {
              tell: [{ say: 'A', text: '…알면 하윤 씨는 그 돈을 돌려보낼 겁니다. 가게가 버티지 못합니다.' }, { say: 'A', text: '그래도. 맞는 말씀입니다.', bubble: 'small' }],
              why: [{ say: 'A', text: '혼자가 편했습니다. 계산이 간단하니까요.' }, { say: 'A', text: '…처음으로 계산이 틀린 것 같군요.', bubble: 'small' }],
            } },
          { zoomOut: 'A', t: 3000 },
          end('금고 속 장부', '도윤은 장부를 덮었다. 지운 이름은 아직 절반도 되지 않았다.'),
        ], give: ['a_ledger', 'a_refuse'], res: (r, C) => { N.verify('a_hat'); Soc.addFriend(C.A.id, P, r.a3 === 'why' ? 10 : 6, 8, '장부 이야기'); } },
      { title: '찻잔의 온도', cast: { A: JIS }, venue: { loc: 'tea_in' }, bgm: 'calm',
        beats: () => [
          { narr: '달빛 다실. 차가 식어 가는 시간.', who: '달빛 다실', shot: ['wide'] },
          { say: 'A', text: '…그 장부를 보셨군요.', shot: 'close' },
          { say: 'A', text: '자세. …아니, 오늘은 제 자세가 엉망이네요.', bubble: 'small' },
          { silence: 2200 },
          { say: 'A', text: '청혼받던 날, 그 사람 서재에서 장부가 떨어졌어요. 펼쳐진 쪽에 할머니 이름이 있었어요.' },
          { say: 'A', text: '할머니는 그 빚 때문에 이 다실을 팔 뻔했어요. 그런데 그 사람 글씨로 「상환」이라고 적혀 있더군요.' },
          { say: 'A', text: '네 탓이 아니라서, 더 말 못 했어요. 네 아버지 탓이라고 하면 그 사람이 무너질 것 같아서.', bubble: 'small' },
          { silence: 2400 },
          { choice: { id: 'a4', title: '지수에게', opts: [{ v: 'meet', label: '"도윤 씨한테 직접 말해 줘요"' }, { v: 'tea', label: '"오늘은 차만 마셔요"' }] },
            then: {
              meet: [{ say: 'A', text: '…삼 년 늦은 대답이네요. 차가 다 식었겠어요.' }, { say: 'A', text: '다시 데우면 되죠. 자세, 바로.', bubble: 'small' }],
              tea: [{ say: 'A', text: '…고마워요. 오늘은 독설이 안 나오네요.', bubble: 'small' }],
            } },
          { zoomOut: 'A', t: 3000 },
          end('찻잔의 온도', '지수는 식은 차를 버리지 않고, 다시 데웠다.'),
        ], res: (r, C) => { Soc.addFriend(C.A.id, P, 8, 8, '할머니 이야기'); N.markGood(JIS); } },
      { title: '스카이라운지 금고', cast: { A: KAI, B: DOY, C: HAY, D: JIS }, opt: ['D'], auto: { h: [20, 23], gap: 1 }, venue: LOUNGE, bgm: 'piano',
        beats: (C, ch) => {
          const soft = ch.picks.a3 === 'tell' || fp(C.C) >= 35;
          const b = [
            { narr: '자정 가까운 스카이라운지. 금고 앞에 실크해트가 놓여 있다.', who: '스카이라운지', shot: ['wide'] },
            { say: 'B', text: '…카이 씨. 거기서 무엇을 하고 계십니까.' },
            { say: 'A', text: '짜잔. …아니, 이번엔 마술 아니야.', bubble: 'small' },
            { say: 'A', text: '할아버지가 열라고 했어. 삼 분이면 된대. 근데 안 열 거야.' },
            { say: 'A', text: '말하러 왔어. 15년 전 그날 밤 얘기. 아무한테도 안 한 거.' },
            { filter: 'sepia' },
            { film: [{ text: '열 살. 반점 뒷문. 할아버지 모자를 쓴 아이.' }, { text: '훔친 돈 봉투에서 절반을 꺼내 금고에 도로 넣었다.' }, { text: '그리고 도망쳤다.' }] },
            { filter: null },
            { say: 'A', text: '절반밖에 못 돌려놨어. 나머지 절반은… 지금까지 하윤 누나가 대신 갚아 온 거야.' },
            { say: 'C', text: '…그래서 매달 송금을 한 것이오?' },
            { say: 'A', text: '아니야. 그건 내가 아니야. 나 돈 없어. 마술사는 다 빈털터리야.' },
            { silence: 2200 },
            { say: 'B', text: '송금은 제가 했습니다. 제 아버지가 하윤 씨 아버님께 한 일의, 아주 작은 이자입니다.' },
            { silence: 3000 },
          ];
          if (soft) b.push(
            { say: 'C', text: '…원수가 둘인 줄 알았는데, 빚쟁이가 둘이었구려.', bubble: 'small' },
            { say: 'C', text: '돈은 돌려주지 않겠소. 대신 둘 다 홍등에 와서 짜장을 먹으시오. 평생 제값 받고.' },
            { say: 'A', text: '…평생 손님이면 그건 벌이야, 상이야?', bubble: 'small' },
            { say: 'C', text: '강호에선 둘 다요.' });
          else b.push(
            { say: 'C', text: '…오늘은 아무 말도 하지 않겠소.', bubble: 'small' },
            { narr: '하윤은 실크해트를 집어 카이의 머리에 씌워 주고, 먼저 내려갔다.', who: '' },
            { say: 'A', text: '…그래도 모자는 돌려줬네.', bubble: 'small' });
          if (C.D) b.push(
            { say: 'D', text: '도윤 씨. 삼 년 전 대답, 지금 해도 될까요.' },
            { say: 'B', text: '…정확히 듣겠습니다.' },
            { say: 'D', text: '네 탓이 아니었어요. 그래서 거절했어요. 이제 그 이유가 없어졌네요.', bubble: 'small' });
          b.push({ zoomOut: 'A', t: 3400 }, end('스카이라운지 금고', '금고는 끝내 열리지 않았다. 대신 다른 것이 열렸다.'));
          return b;
        },
        give: ['a_truth'], res: (r, C, ch) => {
          const soft = ch.picks.a3 === 'tell' || fp(C.C) >= 35;
          Soc.addFriend(C.A.id, C.C.id, soft ? 25 : 8, soft ? 20 : 6, '15년 전 그날 밤');
          Soc.addFriend(C.B.id, C.C.id, soft ? 20 : 5, 15, '송금의 주인');
          if (C.D) Soc.addFriend(C.B.id, C.D.id, 20, 20, '삼 년 늦은 대답');
          Soc.addFriend(C.A.id, P, 10, 10, '그날 밤을 같이 들어 줌');
          heal(C.A, 20); heal(C.B, 20); heal(C.C, 15);
          ch.ending = { soft }; N.markGood(KAI); N.markGood(DOY); N.markGood(HAY);
        } },
    ], {
      [DOY + ':a_letter']: { ep: 2, fp: 20, low: '정확히는요, 손님과 나눌 이야기는 아닌 것 같습니다.', go: '…여기서는 곤란합니다. 영업 끝나고 라운지로 와 주시겠습니까.' },
      [JIS + ':a_ledger']: { ep: 3, fp: 20, low: '…그 얘기는 하지 마세요. 자세가 무너져요.', go: '…다실로 가요. 차를 우릴게요.' },
      [HAY + ':a_letter']: '…실크해트가 출소했다고? 그 녀석, 또 무슨 짓을. 아니오. 녀석은 그럴 놈이 아니오.',
      [HAY + ':a_ledger']: '도 사장… 그 이름은 홍등에서 꺼내지 마시오. 손님이라도.',
      [KAI + ':a_hat']: '실크해트? 짜잔, 그런 사람 몰라. …알아. 우리 할아버지야.',
      [KAI + ':a_ledger']: '…송금이 도윤 씨 거라고? 그럼 누나는 지금까지 나를… 아, 그래서 안 쫓아냈구나.',
      [DOY + ':a_refuse']: '…지수 씨가 그랬습니까. 이유가 있었군요. 정확히는요, 다행입니다.',
    }, { 2: 'a_letter', 3: 'a_ledger' });
  }

  // =========================================================
  // C 「바다책갈피」
  // =========================================================
  {
    const SIU = 'c20', DAE = 'c08', LUNA = 'c15', DOY = 'c19';
    build('C', '바다책갈피', [SIU, DAE, LUNA, DOY], [
      { id: 'c_overdue', about: DAE, title: '20년 미반납', text: '도서관 대출 카드 서랍 맨 아래. 시집 『물때의 문법』, 20년째 미반납. 빌린 사람 칸의 이름은 번져서 읽히지 않는다.' },
      { id: 'c_comment', about: SIU, key: true, show: [DAE, LUNA], title: '새벽 세 시의 댓글', text: '익명 웹소설 「새벽서점」. 매일 댓글을 다는 두 사람. 1호 「헌책방알바」, 2호 「바다책갈피」. 바다책갈피는 어느 시집의 밑줄 친 구절만 옮겨 적는다.' },
      { id: 'c_expose', about: LUNA, key: true, show: [DAE, SIU], title: '폭로 예고', text: '루나가 「새벽서점」 작가의 정체를 내일 밝히겠다고 예고했다. 라이벌을 끌어내리겠다며.' },
      { id: 'c_mother', about: SIU, past: true, title: '밤중에 떠난 엄마', text: '10년 전, 시우 엄마는 헌책방 빚을 갚지 못하고 밤중에 섬을 떠났다. 남긴 건 밑줄 그은 시집 한 권. 그것마저 사라졌다.' },
      { id: 'c_half', about: DOY, past: true, title: '절반의 상환', text: '헌책방 빚의 절반은 이미 누군가 익명으로 갚아 두었다. 도윤의 장부에 「상환」 표시가 있다.' },
    ], [
      { title: '미반납', cast: { A: DAE, B: SIU }, auto: { h: [10, 18], day: 2 }, venue: { loc: 'library_in' }, bgm: 'calm',
        beats: () => [
          { narr: '시립 도서관. 오후 햇빛이 3번 서가에 걸려 있다.', who: '도서관', shot: ['wide'] },
          { say: 'A', text: '(작게) …또 없어. 20년째.', bubble: 'small' },
          { say: 'B', text: '반납하러 왔어요. 아, 그 카드… 뭐 찾으세요?' },
          { say: 'A', text: '『물때의 문법』. 시집이에요. 20년 전에 대출됐는데 아직 안 돌아왔어요.' },
          { say: 'B', text: '…그 시집, 우리 엄마가 좋아하던 거예요.', shot: 'close' },
          { silence: 2200 },
          { say: 'A', text: '그럼… 혹시.' },
          { say: 'B', text: '아니에요. 엄마 거는 헌책방에서 산 거였어요. 밑줄이 잔뜩 있었는데. …엄마랑 같이 없어졌어요.', bubble: 'small' },
          { say: 'P', text: '(빌린 사람 칸의 이름이 번져 있다.)', bubble: 'thought' },
          { choice: { id: 'c1', title: '어떻게 할까?', opts: [{ v: 'look', label: '번진 이름을 같이 들여다본다' }, { v: 'leave', label: '조용히 자리를 비켜 준다' }] },
            then: {
              look: [{ say: 'A', text: '(작게) …「윤」 자 하나만 남았어요. 흔한 글자예요.' }],
              leave: [{ say: 'B', text: '…그 책, 좋아요. 마지막 장이 특히.', bubble: 'small' }],
            } },
          { zoomOut: 'A', t: 3000 },
          end('미반납', '20년 동안 돌아오지 않은 책과, 10년 동안 돌아오지 않은 사람.'),
        ], give: ['c_overdue'], res: (r, C) => { if (r.c1 === 'look') Soc.addFriend(C.A.id, P, 4, 3, '같이 찾아 줌'); } },
      { title: '새벽 세 시의 댓글', cast: { A: SIU }, auto: { h: [21, 23], gap: 1 }, venue: { loc: 'library_in' }, bgm: 'piano',
        beats: () => [
          { narr: '밤. 문 닫은 북카페 구석. 노트북 불빛 하나.', who: '북카페', shot: ['wide'] },
          { say: 'A', text: '오늘도 올라왔네. 새벽서점 214화.', bubble: 'small', shot: 'close' },
          { say: 'A', text: '「헌책방알바: 잘 읽었습니다.」 …이건 나.' },
          { say: 'A', text: '「바다책갈피: 물이 빠지면 길이 보인다. 그때 걸어오면 된다.」' },
          { silence: 2600 },
          { say: 'A', text: '…이 문장. 어디서 봤더라.', bubble: 'small' },
          { say: 'A', text: '아, 당신이구나. 밤엔 원래… 나쁜 말을 쓰러 와요. 요즘은 이 댓글 보러 와요.' },
          { choice: { id: 'c2', title: '시우에게', opts: [{ v: 'line', label: '"그 문장, 어디서 봤는데요?"' }, { v: 'sit', label: '말없이 옆에 앉는다' }] },
            then: {
              line: [{ say: 'A', text: '…모르겠어요. 근데 읽으면 누가 머리를 쓰다듬는 것 같아요.', bubble: 'small' }],
              sit: [{ say: 'A', text: '…고마워요. 오늘은 노트북 일찍 덮을게요.', bubble: 'small' }],
            } },
          { zoomOut: 'A', t: 3000 },
          end('새벽 세 시의 댓글', '바다책갈피는 오늘도 밑줄 하나만 남기고 사라졌다.'),
        ], give: ['c_comment'], res: (r, C) => Soc.addFriend(C.A.id, P, 4, 4, '밤의 댓글') },
      { title: '새벽서점의 작가', cast: { A: DAE }, venue: { loc: 'library_in' }, bgm: 'calm',
        beats: () => [
          { narr: '폐관 후 도서관. 불 하나만 켜져 있다.', who: '도서관', shot: ['wide'] },
          { say: 'A', text: '(작게) …새벽서점, 제가 써요. 아무도 몰라요. 이제 당신만 알아요.', shot: 'close' },
          { say: 'A', text: '바다책갈피 님 댓글은 전부 모아 뒀어요. 214개.' },
          { say: 'A', text: '(대출 카드를 꺼낸다) 그리고 오늘 알았어요. 그 구절들, 전부 『물때의 문법』이에요.' },
          { silence: 2200 },
          { say: 'A', text: '20년 전 빌린 사람 이름에 「윤」 자가 남아 있었죠. 헌책방 주인 이름이… 윤 씨였대요. 시우 씨 어머니.', bubble: 'small' },
          { say: 'A', text: '그 책은 원래 도서관 책이었어요. 헌책방에서 산 게 아니라.' },
          { silence: 2600 },
          { choice: { id: 'c3', title: '다은에게', opts: [{ v: 'tell', label: '"시우 씨한테 알려 줘야 해요"' }, { v: 'slow', label: '"먼저 바다책갈피한테 물어봐요"' }] },
            then: {
              tell: [{ say: 'A', text: '…틀리면요? 그 사람이 아니면, 시우 씨는 한 번 더 엄마를 잃어요.' }, { say: 'A', text: '그래도… 알려 줄게요. 천천히.', bubble: 'small' }],
              slow: [{ say: 'A', text: '(작게) 다음 화 끝에 한 줄 넣을게요. 「바다책갈피 님, 그 책을 아직 갖고 계신가요.」' }],
            } },
          { zoomOut: 'A', t: 3000 },
          end('새벽서점의 작가', '214개의 밑줄이 한 권의 책으로 모였다.'),
        ], res: (r, C) => { Soc.addFriend(C.A.id, P, 8, 8, '새벽서점 비밀'); N.markGood(DAE); } },
      { title: '폭로 예고', cast: { A: LUNA }, auto: { h: [11, 19], gap: 0 }, place: 'cafe', bgm: 'calm',
        beats: (C, ch) => [
          { narr: '카페 앙상블 테라스. 원고 뭉치가 바람에 날린다.', who: '카페 앙상블', shot: ['wide'] },
          { say: 'A', text: '들었어요? 새벽서점 조회수가 제 거 열 배예요. 열 배!' },
          { say: 'A', text: '내일 밝힐 거예요. 그 작가가 누군지. 익명 뒤에 숨어서 1위 하는 거, 반칙이잖아요.' },
          { say: 'A', text: '이거 소설에 써도 돼요? 「라이벌의 가면을 벗기다」. 4화 제목으로 딱이에요.', bubble: 'small' },
          { silence: 1800 },
          { choice: { id: 'c4', title: '루나에게', opts: [{ v: 'stop', label: '"그 댓글창에 누군가를 기다리는 사람이 있어요"' }, { v: 'shrug', label: '"루나 씨 마음이죠"' }] },
            then: {
              stop: ch.picks.c3 ? [
                { say: 'A', text: '…기다리는 사람?' },
                { say: 'A', text: '…익명이라서 겨우 돌아올 수 있는 사람이 있다는 거예요?', shot: 'close' },
                { silence: 2200 },
                { say: 'A', text: '제 3화가 왜 매번 거기서 멈추는지 알아요? 첫사랑이 3화에서 사라졌거든요. 아무 말도 없이.', bubble: 'small' },
                { say: 'A', text: '…폭로 안 할게요. 대신 4화는 제가 직접 써요. 그 사람들 얘기로.' },
              ] : [
                { say: 'A', text: '누가요? 증거 있어요? 없으면 제 4화 방해하지 마세요.' },
              ],
              shrug: [{ say: 'A', text: '그렇죠! 작가는 독자를 위해 진실을 쓰는 거예요!' }],
            } },
          { zoomOut: 'A', t: 3000 },
          end('폭로 예고', '루나의 원고에는 아직 4화 제목만 적혀 있었다.'),
        ], give: ['c_expose'], res: (r, C, ch) => { ch.saved = r.c4 === 'stop' && !!ch.picks.c3; if (ch.saved) Soc.addFriend(C.A.id, P, 6, 6, '4화를 바꿔 줌'); } },
      { title: '바다책갈피', cast: { A: SIU, B: DAE, C: LUNA, D: DOY }, opt: ['C', 'D'], auto: { h: [19, 23], gap: 1 }, venue: { loc: 'library_in' }, bgm: 'piano',
        beats: (C, ch) => {
          const saved = ch.saved;
          const b = [
            { narr: '밤. 도서관 열람실. 노트북 두 대가 나란히 켜져 있다.', who: '도서관', shot: ['wide'] },
            { say: 'B', text: '(작게) …오늘 올렸어요. 215화 마지막 줄.' },
            { say: 'A', text: '「바다책갈피 님, 그 책을 아직 갖고 계신가요.」 …다은 씨가 쓴 거예요?' },
            { say: 'B', text: '(대출 카드를 내민다) 시우 씨. 이 책, 원래 여기 거였어요. 빌린 사람은… 윤.' },
            { silence: 2600 },
          ];
          if (saved) b.push(
            { narr: '새로고침. 댓글 하나.', who: '' },
            { say: 'A', text: '「바다책갈피: 아직 있어요. 반납이 너무 늦었네요. 시우가 거기 있다면, 미안하다고 전해 주세요.」', shot: 'close' },
            { silence: 3400 },
            { say: 'A', text: '…엄마.', bubble: 'small' },
            { say: 'A', text: '(타자를 친다) 「헌책방알바: 잘 읽었습니다. …엄마, 나 여기 있어요.」' },
            { silence: 3000 });
          else b.push(
            { narr: '새로고침. 댓글이 없다. 오늘 아침 「새벽서점 작가 정체」라는 글이 올라온 뒤로, 바다책갈피의 계정은 조용하다.', who: '' },
            { say: 'A', text: '…또 사라졌네요. 이번엔 이름도 없이.', bubble: 'small' },
            { silence: 2600 });
          if (C.C) b.push(saved
            ? { say: 'C', text: '…제 4화, 이걸로 할게요. 사라진 사람이 돌아오는 얘기. 처음으로 4화를 써요.', bubble: 'small' }
            : { say: 'C', text: '…제가 무슨 짓을 한 거죠. 죄송해요. 진짜로, 죄송해요.', bubble: 'small' });
          if (C.D) b.push(
            { say: 'D', text: '실례합니다. 정확히는요, 드릴 게 있어서 왔습니다.' },
            { say: 'D', text: '헌책방 빚 장부입니다. 절반은 이미 갚았고, 나머지도 오늘 끝냈습니다. 주소 칸에 본토 주소 하나가 있더군요.' },
            { say: 'A', text: '…주소.', bubble: 'small' });
          b.push({ zoomOut: 'A', t: 3600 }, end('바다책갈피', saved ? '20년 늦은 반납. 10년 늦은 대답.' : '댓글은 끊겼지만, 주소 한 줄이 남았다.'));
          return b;
        },
        give: ['c_mother'], res: (r, C, ch) => {
          if (C.D) N.give('c_half');
          Soc.addFriend(C.A.id, C.B.id, 25, 20, '바다책갈피');
          if (C.C) Soc.addFriend(C.C.id, C.B.id, ch.saved ? 15 : -5, 10, '새벽서점');
          if (C.D) Soc.addFriend(C.A.id, C.D.id, 15, 15, '마지막 장부');
          Soc.addFriend(C.A.id, P, 10, 12, '그날 밤 곁에 있어 줌');
          heal(C.A, ch.saved ? 30 : 15); heal(C.B, 15);
          ch.ending = { saved: !!ch.saved }; N.markGood(SIU);
        } },
    ], {
      [DAE + ':c_comment']: { ep: 2, fp: 20, low: '(작게) …새벽서점이요? 저, 저는 그런 거 안 읽어요.', go: '(작게) …폐관 후에 와 주세요. 불 하나 켜 둘게요.' },
      [LUNA + ':c_comment']: '바다책갈피? 새벽서점 댓글러? 그 사람 문장 좋더라. …라이벌 독자예요.',
      [SIU + ':c_overdue']: '…20년이면 저 태어나기도 전이네요. 그래도 누가 아직 찾고 있다니, 좋네요.',
      [SIU + ':c_expose']: '…새벽서점 작가를요? 안 돼요. 그 댓글창엔… 아니에요. 그냥, 안 됐으면 좋겠어요.',
      [DAE + ':c_expose']: '(작게) …알고 있어요. 괜찮아요. 아니, 안 괜찮아요. 그 사람이 사라지는 게 무서워요.',
      [DOY + ':c_overdue']: '헌책방 윤 씨… 제 장부에 있는 이름입니다. 정확히는요, 절반만 지웠습니다.',
    }, { 2: 'c_comment' });
  }

  // =========================================================
  // D 「얼음 여왕의 가족사진」
  // =========================================================
  {
    const LEA = 'c10', ROY = 'c30';
    build('D', '얼음 여왕의 가족사진', [LEA, ROY], [
      { id: 'd_rule', about: LEA, title: '로이 출입 금지', text: '추억 사진관 문에 붙은 규칙 한 줄. 「로이 출입 금지」. 다른 규칙은 없다.' },
      { id: 'd_fashion', about: ROY, past: true, title: '본토 패션위크', text: '6년 전 본토 패션위크. 로이는 무대 뒤 사진가와 사랑에 빠졌다. 어느 날 「사진 무단 사용」을 이유로 이별 통보를 받았다. 진짜 이유는 아직도 모른다.' },
      { id: 'd_letter', about: LEA, key: true, show: [ROY], title: '엄마의 편지', text: '12년 만에 온 레아 엄마의 편지. "그 사람과도 끝났어. 섬으로 돌아가고 싶다."' },
      { id: 'd_hospital', about: ROY, key: true, show: [LEA], title: '본토 병원', text: '로이 아버지는 12년 전 섬 여자와 떠났다. 지금은 본토 병원에 혼자 있다. 로이는 그 여자가 누군지 모른다.' },
      { id: 'd_shadow', about: LEA, past: true, title: '창밖의 그림자', text: '레아가 버리지 못한 마지막 가족사진. 구석 창밖에 남자 그림자가 하나 찍혀 있다. 로이 아버지다.' },
    ], [
      { title: '출입 금지', cast: { A: LEA, B: ROY }, auto: { h: [10, 18], day: 2 }, venue: { loc: 'photo_in' }, bgm: 'calm',
        beats: () => [
          { narr: '추억 사진관. 문에 붙은 종이 한 장.', who: '포토 블루', shot: ['wide'] },
          { say: 'B', text: '증명사진 하나. 손님으로 왔어. 규칙은 봤어.' },
          { say: 'A', text: '읽었으면 나가.', shot: 'close' },
          { say: 'B', text: '6년이야. 이유라도 알려 줘. 「사진 무단 사용」 말고.' },
          { silence: 2200 },
          { say: 'A', text: '…다시.', bubble: 'small' },
          { say: 'B', text: '뭐?' },
          { say: 'A', text: '그 질문, 다시 하지 마.' },
          { choice: { id: 'd1', title: '어떻게 할까?', opts: [{ v: 'roy', label: '나가는 로이를 따라간다' }, { v: 'lea', label: '사진관에 남는다' }] },
            then: {
              roy: [{ say: 'B', text: '…그 색, 네 색 아니야. 나한테 하는 말이야. 신경 쓰지 마.', bubble: 'small' }],
              lea: [{ say: 'A', text: '…카메라 렌즈에 먼지 꼈네. 오늘은 아무것도 안 찍어.', bubble: 'small' }],
            } },
          { zoomOut: 'A', t: 3000 },
          end('출입 금지', '규칙은 한 줄이었다. 이유는 한 줄도 없었다.'),
        ], give: ['d_rule'], res: (r, C) => Soc.addFriend(r.d1 === 'roy' ? C.B.id : C.A.id, P, 3, 3, '곁에 있어 줌') },
      { title: '엄마의 편지', cast: { A: LEA }, auto: { h: [18, 22], gap: 1 }, venue: { loc: 'photo_in' }, bgm: 'rain',
        beats: () => [
          { narr: '암실. 빨간 불 아래.', who: '암실', shot: ['wide'] },
          { say: 'A', text: '「레아에게. 그 사람과도 끝났어. 섬으로 돌아가고 싶다. 엄마가.」', bubble: 'small', shot: 'close' },
          { silence: 2600 },
          { say: 'A', text: '12년. 엽서 한 장 없다가.' },
          { say: 'A', text: '…들어오지 마. 빛 들어와.' },
          { say: 'A', text: '아니, 들어와. 문 닫고.', bubble: 'small' },
          { choice: { id: 'd2', title: '레아에게', opts: [{ v: 'stay', label: '빨간 불 아래 조용히 선다' }, { v: 'ask', label: '"그 사람이 누구예요?"' }] },
            then: {
              stay: [{ say: 'A', text: '…암실에선 표정이 안 보여서 좋아.', bubble: 'small' }],
              ask: [{ say: 'A', text: '엄마랑 같이 떠난 남자. 이름은… 다시. 오늘은 말 안 해.' }],
            } },
          { zoomOut: 'A', t: 3000 },
          end('엄마의 편지', '레아는 편지를 찢지 않았다. 현상액 옆에 그대로 두었다.'),
        ], give: ['d_letter'], res: (r, C) => Soc.addFriend(C.A.id, P, 4, 4, '암실') },
      { title: '아버지의 이름', cast: { A: ROY }, venue: { loc: 'mall_in' }, bgm: 'calm',
        beats: () => [
          { narr: '부티크 폐점 후. 마네킹들이 등을 돌리고 서 있다.', who: '로즈 부티크', shot: ['wide'] },
          { say: 'A', text: '레아 엄마가 돌아온다고? …「그 사람과도 끝났어」.', shot: 'close' },
          { silence: 2200 },
          { say: 'A', text: '우리 아빠도 12년 전에 떠났어. 섬 여자랑. 엄마는 목걸이를 팔았고.' },
          { say: 'A', text: '지난주에 본토 병원에서 연락 왔어. 아빠 혼자래. 같이 살던 사람이 나갔대.', bubble: 'small' },
          { silence: 2600 },
          { say: 'A', text: '…설마.' },
          { say: 'A', text: '6년 전에 레아를 만났어. 본토에서. 내 집에 처음 온 날, 거실 사진을 한참 보더니 다음 날 이별 통보야.' },
          { say: 'A', text: '「사진 무단 사용」. 웃기지. 그 사진, 우리 아빠 사진이었어.' },
          { choice: { id: 'd3', title: '로이에게', opts: [{ v: 'wait', label: '"레아 씨가 말할 때까지 기다려요"' }, { v: 'go', label: '"직접 물어봐요"' }] },
            then: {
              wait: [{ say: 'A', text: '…6년 기다렸는데 며칠 더 못 기다리겠어. 기다릴게.', bubble: 'small' }],
              go: [{ say: 'A', text: '물어보면 「다시」라고 하겠지. …그래도.' }],
            } },
          { zoomOut: 'A', t: 3000 },
          end('아버지의 이름', '로이는 처음으로 윙크 없이 거울을 봤다.'),
        ], give: ['d_hospital', 'd_fashion'], res: (r, C) => Soc.addFriend(C.A.id, P, 8, 8, '아버지 이야기') },
      { title: '가족사진', cast: { A: LEA }, venue: { loc: 'photo_in' }, bgm: 'piano',
        beats: () => [
          { narr: '사진관. 오래된 액자 하나가 엎어져 있다.', who: '포토 블루', shot: ['wide'] },
          { say: 'A', text: '…본토 병원. 로이가 그렇게 말했어?', shot: 'close' },
          { say: 'A', text: '(액자를 뒤집는다) 우리 가족 마지막 사진. 아빠가 셀프 타이머로 찍었어. 다시 열두 번.' },
          { say: 'A', text: '여기, 창밖. 그림자 보여? …로이 아버지야. 엄마를 데리러 와서 기다리고 있었어.' },
          { silence: 2800 },
          { say: 'A', text: '6년 전에 로이 집 거실에서 이 얼굴을 봤어. 그래서 헤어졌어. 네 아버지가 우리 엄마를 데려갔다고, 그 말을 어떻게 해.', bubble: 'small' },
          { say: 'A', text: '로이는 잘못 없어. 그래서 더 말 못 했어.' },
          { choice: { id: 'd4', title: '레아에게', opts: [{ v: 'tell', label: '"로이 씨도 알 자격이 있어요"' }, { v: 'yours', label: '"레아 씨가 정할 일이에요"' }] },
            then: {
              tell: [{ say: 'A', text: '…자격. 그래. 나만 6년 동안 이유를 갖고 있었네.' }],
              yours: [{ say: 'A', text: '…정하라고 하니까 더 무섭다. 그래도 고마워.', bubble: 'small' }],
            } },
          { zoomOut: 'A', t: 3000 },
          end('가족사진', '그림자는 12년 동안 사진 구석에서 기다리고 있었다.'),
        ], give: ['d_shadow'], res: (r, C) => { Soc.addFriend(C.A.id, P, 10, 10, '가족사진'); N.markGood(LEA); } },
      { title: '다시 찍는 사진', cast: { A: LEA, B: ROY }, auto: { h: [16, 19], gap: 1 }, place: 'ferry', bgm: 'calm',
        beats: (C, ch) => {
          const open = ch.picks.d4 === 'tell' || fp(C.A) >= 40;
          const b = [
            { weather: 'cloud' },
            { narr: '페리 터미널. 본토에서 오는 배가 들어오기 삼십 분 전.', who: '페리 터미널', shot: ['wide'] },
            { say: 'B', text: '…레아.' },
            { say: 'A', text: '엄마가 이 배로 와. 그리고 너한테 할 말 있어.' },
          ];
          if (open) b.push(
            { say: 'A', text: '6년 전에 헤어진 이유. 사진 무단 사용 아니야. 네 거실에 걸린 사진이 우리 엄마를 데려간 사람이었어.', shot: 'close' },
            { silence: 3000 },
            { say: 'B', text: '…알고 있었어. 며칠 전에. 근데 네 입으로 듣고 싶었어.', bubble: 'small' },
            { say: 'B', text: '미안해. 내가 한 일은 아닌데, 미안하다는 말밖에 안 떠올라.' },
            { say: 'A', text: '…다시.' },
            { say: 'B', text: '응?' },
            { say: 'A', text: '미안하다는 말 말고. 다시 해 봐.', bubble: 'small' },
            { say: 'B', text: '…보고 싶었어. 6년 동안.' },
            { silence: 2400 },
            { narr: '레아는 카메라를 들어 둘을 함께 프레임에 넣었다. 셔터 한 번. 다시는 없었다.', who: '' });
          else b.push(
            { say: 'A', text: '…아니야. 오늘은 엄마만 만날래.', shot: 'close' },
            { say: 'B', text: '그래. 난 저쪽에 있을게. 필요하면 불러.', bubble: 'small' },
            { narr: '배가 들어왔다. 레아는 한 걸음 나섰다가, 로이 쪽을 한 번 돌아봤다.', who: '' });
          b.push({ zoomOut: 'A', t: 3600 }, end('다시 찍는 사진', open ? '열두 번 다시 찍던 사람이, 한 번에 셔터를 눌렀다.' : '이유는 아직 배 위에 있다. 그래도 둘은 같은 부두에 서 있었다.'));
          return b;
        },
        res: (r, C, ch) => {
          const open = ch.picks.d4 === 'tell' || fp(C.A) >= 40;
          Soc.addFriend(C.A.id, C.B.id, open ? 30 : 10, open ? 25 : 8, '12년의 이유');
          Soc.addFriend(C.A.id, P, 8, 10, '부두에 같이 있어 줌'); Soc.addFriend(C.B.id, P, 8, 8, '부두');
          heal(C.A, 25); heal(C.B, 20); ch.ending = { open }; N.markGood(ROY);
        } },
    ], {
      [ROY + ':d_letter']: { ep: 2, fp: 20, low: '레아 엄마? 몰라. 그 색, 너한테 안 어울리는 얘기야.', go: '…가게 문 닫고 얘기하자. 마네킹들 듣는 데서.' },
      [LEA + ':d_hospital']: { ep: 3, fp: 25, low: '…다시. 그 얘기는 하지 마.', go: '…사진관으로 와. 보여 줄 게 있어.' },
      [LEA + ':d_fashion']: '…패션위크. 그날 무대 뒤 조명 엉망이었어. 다시 찍고 싶을 만큼.',
      [ROY + ':d_rule']: '출입 금지? 알아. 6년째 지키고 있어. 그 규칙만은.',
      [ROY + ':d_shadow']: '…창밖 그림자가 우리 아빠라고? 아, 그래서. 그래서였구나.',
    }, { 2: 'd_letter', 3: 'd_hospital' });
  }

  // =========================================================
  // E 「말순의 거짓말」
  // =========================================================
  {
    const MAL = 'c14', SEB = 'c33', MAN = 'c35';
    build('E', '말순의 거짓말', [MAL, SEB, MAN], [
      { id: 'e_bicker', about: MAN, title: '46년째 티격태격', text: '만수와 말순은 만나기만 하면 투닥거린다. 그런데 세바스찬이 오면 만수는 입을 다문다.' },
      { id: 'e_basket', about: SEB, past: true, title: '바구니의 아이', text: '세바스찬은 46년 전 해변 바구니에서 발견됐다고 믿는다. 그래서 말순을 「은인」이라 부르고, 평생 존댓말을 쓴다.' },
      { id: 'e_thread', about: MAL, key: true, show: [MAN, SEB], title: '목도리 속 실 한 가닥', text: '말순이 매년 세바스찬에게 떠 주는 목도리 안쪽. 늘 같은 남색 실이 한 가닥 섞여 있다. 오래된 스웨터를 풀어 만든 실이다.' },
      { id: 'e_witness', about: MAN, key: true, past: true, show: [MAL], title: '여섯 살의 새벽', text: '46년 전 새벽, 여섯 살 만수는 말순이 바구니를 해변에 내려놓고 바위 뒤에 숨는 걸 봤다. 그리고 "주웠다"고 말하는 것까지.' },
      { id: 'e_mother', about: SEB, past: true, title: '은인이 아니라', text: '세바스찬은 버려진 아이가 아니었다. 말순은 선원 정호의 아이를 낳았고, 섬의 손가락질이 무서워 「주운 아이」라고 거짓말을 했다.' },
    ], [
      { title: '티격태격', cast: { A: MAL, B: MAN, C: SEB }, opt: ['C'], auto: { h: [13, 18], day: 2 }, place: 'pavilion', bgm: 'calm',
        beats: (C) => {
          const b = [
            { narr: '느티나무 정자. 화투장이 깔려 있다.', who: '느티나무 정자', shot: ['wide'] },
            { say: 'A', text: '고도리! 아이고, 만수 이 녀석, 또 졌네.' },
            { say: 'B', text: '할매가 패를 봤잖어! 다 봤어!' },
            { say: 'A', text: '할미 눈이 좋은 게 죄여? 호호.' },
            { say: 'B', text: '할매 눈 좋은 거 내가 제일 잘 알지. …46년째.', bubble: 'small' },
            { silence: 1800 },
          ];
          if (C.C) b.push(
            { say: 'C', text: '말순 여사님, 바람이 차옵니다. 목도리를 가져왔사옵니다.' },
            { say: 'B', text: '…많이 컸네.', bubble: 'small', shot: 'close' },
            { say: 'C', text: '예? 저는 올해 마흔여섯이옵니다만.' },
            { say: 'B', text: '아니여. 그냥 해 본 말이여.' });
          b.push(
            { say: 'P', text: '(만수 아저씨가 화투장을 만지작거리기만 한다.)', bubble: 'thought' },
            { choice: { id: 'e1', title: '어떻게 할까?', opts: [{ v: 'man', label: '"아저씨, 무슨 일 있어요?"' }, { v: 'play', label: '화투 한 판 끼워 달라고 한다' }] },
              then: {
                man: [{ say: 'B', text: '무슨 일은. 인생은 타코야키야. 뒤집을 때 놓치면 탄다. …그 말이 다여.', bubble: 'small' }],
                play: [{ say: 'A', text: '오냐! 우리 강아지도 껴라. 돈은 안 걸어. 자존심만 걸지.' }],
              } },
            { zoomOut: 'A', t: 3000 },
            end('티격태격', '두 사람은 46년째 같은 판에서 싸우고 있었다.'));
          return b;
        },
        give: ['e_bicker'], res: (r, C) => { if (C.C) N.give('e_basket'); Soc.addFriend((r.e1 === 'man' ? C.B : C.A).id, P, 3, 3, '정자'); } },
      { title: '목도리', cast: { A: MAL }, auto: { h: [18, 22], gap: 1 }, place: 'pavilion', bgm: 'piano',
        beats: () => [
          { narr: '저녁. 정자에 혼자 남은 말순. 무릎에 낡은 남색 스웨터.', who: '느티나무 정자', shot: ['wide'] },
          { say: 'A', text: '(스웨터 실을 한 가닥 푼다) …정호야, 올해도 한 가닥.', bubble: 'small', shot: 'close' },
          { say: 'A', text: '네 소매가 다 풀려 가네. 우리 세바스찬이 목도리가 마흔여섯 개니까.' },
          { silence: 2600 },
          { say: 'A', text: '…아이고, 우리 강아지. 언제 왔어. 할미 혼잣말 들었구먼.' },
          { choice: { id: 'e2', title: '말순에게', opts: [{ v: 'ask', label: '"정호가 누구예요?"' }, { v: 'knit', label: '옆에 앉아 실을 감아 준다' }] },
            then: {
              ask: [{ say: 'A', text: '몰러. 할미 늙었어. …고래 보러 가자던 바보 하나 있었지.', bubble: 'small' }],
              knit: [{ say: 'A', text: '…손이 따뜻하구먼. 그 바보 손도 이랬어.', bubble: 'small' }],
            } },
          { zoomOut: 'A', t: 3000 },
          end('목도리', '마흔일곱 번째 목도리에도, 남색 실 한 가닥이 들어갔다.'),
        ], give: ['e_thread'], res: (r, C) => Soc.addFriend(C.A.id, P, 4, 4, '실타래') },
      { title: '여섯 살의 새벽', cast: { A: MAN }, place: 'beach', bgm: 'rain',
        beats: () => [
          { narr: '밤바다. 문 닫은 타코야키 노점 옆.', who: '해변', shot: ['wide'] },
          { say: 'A', text: '…남색 실. 할매가 아직도 그러는구먼.', shot: 'close' },
          { silence: 2200 },
          { say: 'A', text: '46년 전 새벽에 말이여. 나 여섯 살. 오줌 누러 나왔다가 봤어.' },
          { filter: 'sepia' },
          { film: [{ text: '새벽. 스물다섯 살 말순이 바구니를 안고 해변으로 내려온다.' }, { text: '바구니를 모래에 내려놓고, 바위 뒤에 숨는다.' }, { text: '한참 뒤 다시 나와서 외친다. "아이고, 누가 애를 버렸네!"' }] },
          { filter: null },
          { say: 'A', text: '그 바구니에 있던 게 세바스찬이여. 주운 애가 아니라… 할매가 낳은 애여.', bubble: 'small' },
          { say: 'A', text: '46년 동안 입 다물었어. 그래서 할매랑 맨날 싸우는 거여. 싸우기라도 해야 안 튀어나오니까.' },
          { choice: { id: 'e3', title: '만수에게', opts: [{ v: 'seb', label: '"세바스찬 씨는 알아야 해요"' }, { v: 'mal', label: '"할머니가 직접 하셔야 해요"' }] },
            then: {
              seb: [{ say: 'A', text: '…알면 그 녀석 존댓말이 무너질 거여. 그게 무너져야 할 것 같기도 혀.' }],
              mal: [{ say: 'A', text: '그려. 그건 할매 몫이여. 내 몫은 46년 입 다문 거고.', bubble: 'small' }],
            } },
          { zoomOut: 'A', t: 3000 },
          end('여섯 살의 새벽', '만수는 46년 만에, 처음으로 그 새벽을 소리 내어 말했다.'),
        ], give: ['e_witness'], res: (r, C) => { Soc.addFriend(C.A.id, P, 8, 8, '46년의 비밀'); N.markGood(MAN); } },
      { title: '할미의 거짓말', cast: { A: MAL }, place: 'pavilion', bgm: 'calm',
        beats: () => [
          { narr: '새벽 다섯 시. 말순이 바다 보러 나오는 시간.', who: '바닷가 길', shot: ['wide'] },
          { say: 'A', text: '…만수가 말했구먼. 그 녀석, 46년을 참았는데.', shot: 'close' },
          { silence: 2400 },
          { say: 'A', text: '정호는 배 타고 가서 안 왔어. 배 속엔 애가 있고, 결혼은 안 했고. 이 섬 사람들 입이 무서웠어.' },
          { say: 'A', text: '그래서 버린 척했어. 주운 척했고. 그래야 내 품에서 키울 수 있었으니까.', bubble: 'small' },
          { say: 'A', text: '근데 그 애가 평생 나를 은인이라고 불러. 존댓말로. 버려진 줄 알고.' },
          { silence: 2800 },
          { choice: { id: 'e4', title: '말순에게', opts: [{ v: 'with', label: '"같이 말해요. 옆에 있을게요"' }, { v: 'wait', label: '"할머니가 준비될 때까지 기다릴게요"' }] },
            then: {
              with: [{ say: 'A', text: '…그려. 혼자는 46년을 해 봤으니, 이번엔 둘이 혀 보자.' }],
              wait: [{ say: 'A', text: '할미가 기다리는 건 잘혀. 근데 이번엔 너무 오래 기다렸어.', bubble: 'small' }],
            } },
          { zoomOut: 'A', t: 3000 },
          end('할미의 거짓말', '말순은 처음으로 거짓말이 아닌 이름으로 아들을 불러 보았다. 혼잣말로.'),
        ], res: (r, C) => Soc.addFriend(C.A.id, P, 10, 10, '새벽 바다') },
      { title: '정호의 실', cast: { A: MAL, B: SEB, C: MAN }, opt: ['C'], auto: { h: [17, 20], gap: ch => (ch.picks.e4 === 'wait' ? 2 : 1) }, venue: { loc: 'cathedral_in' }, bgm: 'piano',
        beats: (C, ch) => {
          const b = [
            { narr: '대성당. 결혼식이 끝나고 촛불만 남은 저녁.', who: '대성당', shot: ['wide'] },
            { say: 'B', text: '말순 여사님. 이 시간에 성당까지 어인 일이시옵니까.' },
            { say: 'A', text: '목도리 주러 왔어. 올해 거.' },
            { say: 'B', text: '송구하옵니다. 매년 이렇게—' },
            { say: 'A', text: '안쪽 봐 봐. 남색 실.', shot: 'close' },
            { silence: 2200 },
            { say: 'A', text: '네 아버지 스웨터여. 정호. 고래 보러 가자던 바보.' },
            { say: 'B', text: '…예?' },
            { say: 'A', text: '너는 주운 애가 아니여. 할미가 낳았어. 무서워서 거짓말을 혔어. 46년 동안.', bubble: 'small' },
            { silence: 3400 },
          ];
          if (C.C) b.push({ say: 'C', text: '…내가 봤어. 여섯 살 때. 할매는 바위 뒤에서 한참 울다 나왔어.', bubble: 'small' });
          b.push(
            { say: 'B', text: '(장갑을 벗는다) …완벽하지 않아서 버려진 줄 알았사옵니다.', bubble: 'small' },
            { say: 'B', text: '그래서 1센티도 틀리지 않으려고 했사옵니다. 다시는 버려지지 않으려고.' },
            { say: 'A', text: '버린 적 없어. 한 번도. 할미 품에서 한 번도 안 내려놨어.' },
            { silence: 2600 },
            { pose: 'B', p: 'bow', t: 1400 },
            { say: 'B', text: '…어머니.' },
            { silence: 2400 },
            { say: 'B', text: '송구하옵니다. 존댓말은 아직 못 내려놓겠사옵니다. 대신, 목도리는 오늘부터 하겠사옵니다.', bubble: 'small' },
            { zoomOut: 'A', t: 3600 },
            end('정호의 실', '마흔여섯 개의 목도리 속 실 한 가닥이, 처음으로 이름을 찾았다.'));
          return b;
        },
        give: ['e_mother'], res: (r, C) => {
          Soc.addFriend(C.A.id, C.B.id, 30, 30, '46년 만의 이름');
          if (C.C) { Soc.addFriend(C.A.id, C.C.id, 20, 15, '입 다문 46년'); Soc.addFriend(C.B.id, C.C.id, 15, 15, '여섯 살의 증인'); }
          Soc.addFriend(C.A.id, P, 12, 12, '곁에 있어 줌'); Soc.addFriend(C.B.id, P, 10, 10, '목도리');
          heal(C.A, 25); heal(C.B, 25); N.markGood(MAL); N.markGood(SEB);
        } },
    ], {
      [MAN + ':e_thread']: { ep: 2, fp: 20, low: '실? 할매 뜨개질 얘기는 할매한테 혀.', go: '…밤에 노점 옆으로 와. 할 얘기가 있어.' },
      [MAL + ':e_witness']: { ep: 3, fp: 25, low: '아이고, 무슨 소리여. 할미 귀 어두워.', go: '…새벽에 바다로 와. 할미 거기 있어.' },
      [SEB + ':e_thread']: '남색 실 말씀이시옵니까. 매년 한 가닥씩 들어 있사옵니다. 여사님 실수라 생각했사옵니다.',
      [SEB + ':e_bicker']: '만수 씨와 여사님은 늘 그러시옵니다. 이상하게도 저를 보면 만수 씨가 조용해지시옵니다.',
      [MAN + ':e_basket']: '…바구니. 그 얘기 그 녀석이 직접 혔어? 존댓말로? …그려.',
      [MAL + ':e_basket']: '세바스찬이가 그려? 바구니에서 주웠다고? …그려. 할미가 그렇게 말했지.',
    }, { 2: 'e_thread', 3: 'e_witness' });
  }

  // =========================================================
  // F 「유리의 계정」
  // =========================================================
  {
    const YUR = 'c02', YJ = 'c27', EUN = 'c07', BOM = 'c31', JIN = 'c28';
    build('F', '유리의 계정', [YUR, YJ, EUN, JIN], [
      { id: 'f_block', about: YUR, title: '은비 차단', text: '유리는 은비만 보면 표정이 굳는다. 2년째 「은비_인형」 계정을 차단해 두었다.' },
      { id: 'f_rumor', about: YUR, rumor: true, src: BOM, title: '유리 집은 편의점 위', text: '봄이 왈: "유리 집 편의점 바로 위래! 밤에 불 켜져 있으면 편집 중이래!"' },
      { id: 'f_dm', about: YUR, key: true, show: [YJ, JIN], title: '편의점 앞 고양이', text: '유리에게 온 DM. "오늘 편의점 앞 고양이 귀엽더라." 사진이 붙어 있다. 유리가 사는 곳 바로 앞이다.' },
      { id: 'f_guard', about: JIN, title: '늦게 내리는 셔터', text: '진은 요즘 약국 셔터를 늦게 내린다. 그리고 밤마다 편의점 앞 벤치에 앉아 있다.' },
      { id: 'f_angle', about: YJ, key: true, show: [YUR, EUN], title: '사진의 각도', text: 'DM 사진은 아래에서 위로, 3미터 높이에서 찍혔다. 그 높이는 페리 갑판뿐이다. 섬 사람이 아니다.' },
      { id: 'f_phone', about: EUN, past: true, title: '빌려준 폰', text: '2년 전 유리 첫 노래 영상에 달린 장난 댓글. 은비 폰을 빌린 유진이 쓴 것이었다. 은비는 유진을 감싸려 끝까지 말하지 않았다.' },
    ], [
      { title: '차단', cast: { A: YUR, B: EUN, C: BOM }, opt: ['C'], auto: { h: [12, 21], day: 2 }, venue: { loc: 'conv_in' }, bgm: 'calm',
        beats: (C) => {
          const b = [
            { narr: '24시 편의점. 계산대 앞에 줄이 두 명.', who: '편의점', shot: ['wide'] },
            { say: 'B', text: '어, 유리야! 안녕! 나 이거 삼각김밥… 아 지갑 어디 뒀더라.' },
            { say: 'A', text: '…', shot: 'close' },
            { say: 'B', text: '저기, 유리야. 그때 그거, 나는—' },
            { say: 'A', text: '이거 각이다. 은비 씨, 카메라 앞이었으면 웃어 줬을 텐데. 지금은 꺼져 있어서.' },
            { silence: 2200 },
            { say: 'B', text: '…응. 미안.', bubble: 'small' },
          ];
          if (C.C) b.push({ say: 'C', text: '(확성기 없이) 속보! 유리 집 이 편의점 바로 위래! 밤에 불 켜져 있으면 편집 중이래!', bubble: 'small' });
          b.push(
            { say: 'P', text: '(은비는 왜 아무 변명도 안 할까.)', bubble: 'thought' },
            { choice: { id: 'f1', title: '어떻게 할까?', opts: [{ v: 'eun', label: '은비의 지갑을 같이 찾아 준다' }, { v: 'yur', label: '나가는 유리를 따라간다' }] },
              then: {
                eun: [{ say: 'B', text: '…찾았다. 고마워. 지갑은 맨날 찾는데, 말은 못 찾겠어.', bubble: 'small' }],
                yur: [{ say: 'A', text: '…따라오지 마. 아니, 와. 혼자 걷기 싫어.', bubble: 'small' }],
              } },
            { zoomOut: 'A', t: 3000 },
            end('차단', '2년 전 댓글 하나가, 아직 두 사람 사이에 서 있었다.'));
          return b;
        },
        give: ['f_block'], res: (r, C) => { if (C.C) N.give('f_rumor'); Soc.addFriend((r.f1 === 'eun' ? C.B : C.A).id, P, 3, 3, '편의점'); } },
      { title: '편의점 앞 고양이', cast: { A: YUR, B: JIN }, opt: ['B'], auto: { h: [21, 23], gap: 1 }, place: 'conv', bgm: 'rain',
        beats: (C) => {
          const b = [
            { narr: '밤 열한 시. 편의점 앞 벤치. 고양이 한 마리.', who: '편의점 앞', shot: ['wide'] },
            { say: 'A', text: '「오늘 편의점 앞 고양이 귀엽더라.」', bubble: 'small', shot: 'close' },
            { say: 'A', text: '…사진까지. 이 고양이, 이 벤치.' },
            { silence: 2600 },
            { say: 'A', text: '이거 각이다… 아니야. 이건 각이 아니야.', bubble: 'small' },
          ];
          if (C.B) b.push(
            { say: 'B', text: '…유리 씨. 아직 안 들어갔어요? 괜찮을까요….' },
            { say: 'A', text: '진 씨는 왜 여기 있어요. 약국 닫았잖아요.' },
            { say: 'B', text: '산책이에요. 매일 이 시간에. …그냥, 여기 앉아 있는 산책.', bubble: 'small' });
          b.push(
            { choice: { id: 'f2', title: '유리에게', opts: [{ v: 'walk', label: '"집 앞까지 같이 가요"' }, { v: 'show', label: '"그 DM, 나한테 보여 줄래요?"' }] },
              then: {
                walk: [{ say: 'A', text: '…응. 오늘만.', bubble: 'small' }],
                show: [{ say: 'A', text: '…본계 말고 부계로 받은 거야. 2년 전 그 계정. 다 지운 줄 알았는데.' }],
              } },
            { zoomOut: 'A', t: 3000 },
            end('편의점 앞 고양이', '고양이는 아무것도 모른 채 벤치 위에서 잠들었다.'));
          return b;
        },
        give: ['f_dm'], res: (r, C) => { if (C.B) N.give('f_guard'); Soc.addFriend(C.A.id, P, r.f2 === 'walk' ? 6 : 4, 5, '밤길'); } },
      { title: '사진의 각도', cast: { A: YJ }, venue: { loc: 'photo_in' }, bgm: 'calm',
        beats: () => [
          { narr: '사진관 작업대. 확대한 사진 한 장.', who: '포토 블루', shot: ['wide'] },
          { say: 'A', text: '찰칵… 아니. 이건 찍는 게 아니라 읽는 거야.', shot: 'close' },
          { say: 'A', text: '아래에서 위로. 렌즈 높이 3미터쯤. 벤치 그림자가 이만큼 짧으면 오후 다섯 시 반.' },
          { say: 'A', text: '이 섬에서 3미터 높이에서 편의점이 보이는 데는 하나야. 페리 갑판. 다섯 시 반 배.' },
          { say: 'A', text: '섬 사람 아니야. 관광객이야.' },
          { silence: 2400 },
          { say: 'A', text: '…그리고 하나 더 있어. 이건 사진이 아니라 나에 대한 거야.', bubble: 'small' },
          { say: 'A', text: '2년 전 유리 누나 첫 영상에 달린 댓글. 「은비_인형」. 그거 내가 썼어. 은비 누나 폰 빌려서. 장난이었어. 그게 그렇게 번질 줄 몰랐어.' },
          { say: 'A', text: '은비 누나는 다 알면서 한 번도 말 안 했어. 나 감싸려고.' },
          { choice: { id: 'f3', title: '유진에게', opts: [{ v: 'self', label: '"유리 씨한테 네가 직접 말해"' }, { v: 'catch', label: '"먼저 그 관광객부터 잡자"' }] },
            then: {
              self: [{ say: 'A', text: '…찍히는 게 제일 무서운데. 이번엔 내가 사진 속에 들어가야겠네.', bubble: 'small' }],
              catch: [{ say: 'A', text: '응. 다섯 시 반 배. 진 씨한테 말해 둘게. 진 씨는 이미 매일 거기 있어.' }],
            } },
          { zoomOut: 'A', t: 3000 },
          end('사진의 각도', '유진은 처음으로 카메라를 내려놓고 말했다.'),
        ], give: ['f_angle', 'f_phone'], res: (r, C) => { Soc.addFriend(C.A.id, P, 8, 8, '사진을 읽어 줌'); } },
      { title: '다섯 시 반 배', cast: { A: YJ, B: JIN, C: YUR, D: BOM }, opt: ['D'], auto: { h: [17, 18], gap: 0 }, place: 'ferry', bgm: 'rain',
        beats: (C) => {
          const b = [
            { narr: '오후 다섯 시 반. 페리 갑판 위, 카메라를 든 낯선 사람.', who: '페리 터미널', shot: ['wide'] },
            { say: 'A', text: '…저 사람. 렌즈가 편의점 쪽이야.', bubble: 'small' },
            { say: 'B', text: '보고— 아니, 저는 약사예요. 괜찮을까요… 아니, 가요.', shot: 'close' },
            { narr: '진이 먼저 걸어 나갔다. 걸음이 떨렸지만 멈추지 않았다.', who: '' },
            { say: 'B', text: '실례합니다. 그 카메라 속 사진, 지워 주세요. 이 섬 사람 집 앞이에요.' },
            { silence: 2200 },
            { narr: '낯선 사람은 사진을 지우고, 배가 떠날 때까지 갑판 반대편에 서 있었다. 강선장이 승선 명단에 이름 하나를 적었다.', who: '' },
            { say: 'C', text: '…진 씨. 매일 밤 편의점 앞에 있던 거, 이거 때문이었어요?' },
            { say: 'B', text: '산책이었어요. …네, 이거 때문이었어요.', bubble: 'small' },
          ];
          if (C.D) b.push(
            { say: 'D', text: '유리야… 집 위치, 내가 떠든 거야. 나쁜 뜻은 없었는데. 진짜 미안해.', bubble: 'small' },
            { say: 'D', text: '이건 방송 안 할게. 평생.' });
          b.push({ zoomOut: 'C', t: 3000 }, end('다섯 시 반 배', '배는 떠났다. 사진은 남지 않았다.'));
          return b;
        },
        res: (r, C) => { Soc.addFriend(C.C.id, C.B.id, 20, 20, '편의점 앞 산책'); if (C.D) Soc.addFriend(C.C.id, C.D.id, -3, 8, '소문의 사과'); Soc.addFriend(C.B.id, P, 6, 6, '같이 서 줌'); } },
      { title: '첫 노래 영상', cast: { A: YUR, B: YJ, C: EUN }, auto: { h: [18, 21], gap: 1 }, place: 'busk', bgm: 'piano',
        beats: (C, ch) => {
          const self = ch.picks.f3 === 'self';
          const b = [
            { narr: '야외 공연장. 관객 없는 저녁.', who: '블루 하모니', shot: ['wide'] },
            { say: 'A', text: '불러낸 사람이 둘이네. 이거 각이다. 나쁜 쪽으로.' },
          ];
          if (self) b.push(
            { say: 'B', text: '누나. 2년 전 그 댓글, 내가 썼어. 은비 누나 폰으로.', shot: 'close' },
            { say: 'B', text: '장난이었어. 근데 장난이 아니게 됐어. 은비 누나는 나 때문에 2년 동안 차단당했어.' });
          else b.push(
            { say: 'C', text: '유리야. 그 댓글, 내가 안 썼어. 근데 누가 썼는지는… 말 안 하려고 했어.', shot: 'close' },
            { say: 'B', text: '…내가 썼어. 누나, 미안. 은비 누나는 나 감싸느라 아무 말도 안 한 거야.', bubble: 'small' });
          b.push(
            { silence: 3000 },
            { say: 'A', text: '…2년이야. 그 2년 동안 나는 독한 캐릭터가 됐고, 구독자는 늘었어. 웃기지.' },
            { say: 'A', text: '은비 씨. 왜 말 안 했어요.' },
            { say: 'C', text: '…유진이가 무서워했으니까. 그리고 네가 나를 미워하는 동안은, 아무도 안 다치는 줄 알았어.', bubble: 'small' },
            { silence: 2600 },
            { say: 'A', text: '…본계 열게.' },
            { narr: '유리는 기타를 들었다. 2년 전 첫 영상 그 노래. 카메라는 켜지 않았다.', who: '' },
            { slow: 2400 },
            { say: 'A', text: '이건 안 올려. 각이 아니라서. 그냥, 여기 있는 사람들 거야.', bubble: 'small' },
            { zoomOut: 'A', t: 3600 },
            end('첫 노래 영상', '카메라 없이 부른 노래는, 처음으로 아무도 평가하지 않았다.'));
          return b;
        },
        res: (r, C, ch) => {
          Soc.addFriend(C.A.id, C.C.id, 30, 25, '2년 만의 진실');
          Soc.addFriend(C.A.id, C.B.id, ch.picks.f3 === 'self' ? 10 : 0, 15, '댓글의 주인');
          Soc.addFriend(C.B.id, C.C.id, 15, 15, '감싸 준 2년');
          Soc.addFriend(C.A.id, P, 10, 12, '그 노래를 들어 줌');
          heal(C.A, 25); heal(C.C, 20); heal(C.B, 15); N.markGood(YUR); N.markGood(EUN); N.markGood(YJ);
        } },
    ], {
      [YJ + ':f_dm']: { ep: 2, fp: 20, low: '찰칵! …유리 누나 DM? 남의 DM은 안 봐. 아마도.', go: '…그 사진 원본 있어? 사진관으로 와. 읽어 볼게.' },
      [JIN + ':f_dm']: '…알고 있어요. 그래서 밤마다 거기 있어요. 괜찮을까요… 아니, 괜찮게 할게요.',
      [YUR + ':f_angle']: '페리 갑판…? 섬 사람이 아니라고? …다행인 건지 무서운 건지 모르겠다.',
      [EUN + ':f_angle']: '유진이가 사진을 읽었구나. 걔, 그런 거 진짜 잘해. …어? 그럼 다른 것도 말했어?',
      [YUR + ':f_phone']: '…은비 씨가 아니었다고? 그럼 2년 동안 나는 누굴 미워한 거야.',
      [EUN + ':f_phone']: '…유진이가 말했구나. 다행이다. 나는 끝까지 말 못 했을 거야.',
      [BOM + ':f_rumor']: '어? 그거 내가 한 말이야? …진짜 비밀은 안 샜는데, 그건 비밀인 줄 몰랐어. 미안해.',
    }, { 2: 'f_dm' });
  }

  // =========================================================
  // G 「테이프와 웃음소리」 (밝은 편)
  // =========================================================
  {
    const MOMO = 'c32', DODO = 'c34', ARIN = 'c12', LEO = 'c21', YJ = 'c27';
    build('G', '테이프와 웃음소리', [MOMO, DODO, ARIN, LEO], [
      { id: 'g_tape', about: MOMO, past: true, title: '합격 테이프', text: '모모는 자기 연습생 합격 테이프를 한 번도 끝까지 듣지 않았다. 앞부분만 듣고 늘 꺼 버린다.' },
      { id: 'g_voice', about: DODO, key: true, show: [MOMO, LEO], title: '새벽의 목소리', text: '새벽 세 시, 도도의 노래. 모모 합격곡과 음 하나까지 똑같다. 모모 목소리보다 반 음 낮다.' },
      { id: 'g_song', about: ARIN, key: true, past: true, show: [LEO, MOMO], title: '익명의 작곡가', text: '모모 합격곡의 작곡가 칸은 비어 있다. 아린의 가사 노트 첫 장에 같은 멜로디가 적혀 있다.' },
      { id: 'g_laugh', about: LEO, past: true, title: '테이프 끝 3초', text: '기획사 실장(레오 사촌 누나)이 모모를 합격시킨 이유. 노래가 아니라 테이프 끝에 녹음된 모모의 웃음소리 3초였다.' },
      { id: 'g_thief', about: YJ, title: '사라진 테이프', text: '쇼케이스 전날 사라진 원본 테이프. 범인은 장난치려고 가져간 유진.' },
    ], [
      { title: '쇼케이스 D-3', cast: { A: MOMO, B: ARIN, C: DODO }, opt: ['C'], auto: { h: [11, 18], day: 2 }, place: 'busk', bgm: 'calm',
        beats: (C) => {
          const b = [
            { narr: '야외 공연장. 쇼케이스 사흘 전 리허설.', who: '블루 하모니', shot: ['wide'] },
            { say: 'A', text: '원, 투! 모모 파이팅! …아, 박자 놓쳤다! 다시!' },
            { say: 'B', text: '박자 말고 음정. 2절 고음, 합격 테이프랑 다르잖아.' },
            { say: 'A', text: '…테이프? 아, 그거. 그거 저 끝까지 안 들어 봤어요. 헤헤.', bubble: 'small' },
            { say: 'B', text: '자기 합격 테이프를 안 들어 봤다고? 이거 가사로 써도 돼?' },
          ];
          if (C.C) b.push({ say: 'C', text: '…zzz. 아, 듣고 있어. 2절 고음 반 음 내려. 그게 원래 키야.', bubble: 'small' }, { say: 'B', text: '…도도 씨가 그걸 어떻게 알아요?' }, { say: 'C', text: '…zzz.' });
          b.push(
            { choice: { id: 'g1', title: '어떻게 할까?', opts: [{ v: 'momo', label: '"모모 씨, 괜찮아요?"' }, { v: 'clap', label: '박수를 쳐 준다' }] },
              then: {
                momo: [{ say: 'A', text: '꺄~ 당연하죠! …(작게) 사흘 남았는데, 사흘이 너무 짧아요.' }],
                clap: [{ say: 'A', text: '관객 한 명! 모모 파이팅! 진짜로!' }],
              } },
            { zoomOut: 'A', t: 2800 },
            end('쇼케이스 D-3', '모모는 오늘도 테이프를 끝까지 듣지 않았다.'));
          return b;
        },
        give: ['g_tape'], res: (r, C) => Soc.addFriend(C.A.id, P, 3, 3, '리허설') },
      { title: '새벽의 목소리', cast: { A: DODO, B: LEO }, opt: ['B'], auto: { h: [22, 23], gap: 1 }, venue: { loc: 'club_in' }, bgm: 'piano',
        beats: (C) => {
          const b = [
            { narr: '블루문. 영업이 끝난 무대. 조명 하나.', who: '블루문', shot: ['wide'] },
            { narr: '낮고 맑은 목소리. 모모의 합격곡이다. 반 음 낮게.', who: '' },
            { say: 'A', text: '…아. 사람 있었네. …zzz. 아무것도 안 했어.', bubble: 'small', shot: 'close' },
          ];
          if (C.B) b.push(
            { say: 'B', text: '요. 거짓말. 방금 그거 모모 합격곡이잖아. 키까지 원곡이야.' },
            { say: 'A', text: '…귀찮아. 잘래.' },
            { say: 'B', text: '그 곡 원곡 키는 도도 씨 키야. 나는 처음부터 알았어. 요.', bubble: 'small' });
          b.push(
            { choice: { id: 'g2', title: '도도에게', opts: [{ v: 'again', label: '"한 소절만 더 불러 줘요"' }, { v: 'secret', label: '"비밀로 할게요"' }] },
              then: {
                again: [{ say: 'A', text: '…한 소절만. 그 이상은 귀찮아. 아니, 떨려.', bubble: 'small' }],
                secret: [{ say: 'A', text: '…고마워. 모모가 알면 안 돼. 걔 무너져.' }],
              } },
            { zoomOut: 'A', t: 2800 },
            end('새벽의 목소리', '무대 위 목소리는, 테이프 속 목소리와 똑같았다.'));
          return b;
        },
        give: ['g_voice'], res: (r, C) => Soc.addFriend(C.A.id, P, 5, 5, '새벽 노래') },
      { title: '반 음 낮은 노래', cast: { A: MOMO, B: ARIN }, opt: ['B'], place: 'busk', bgm: 'calm',
        beats: (C) => {
          const b = [
            { narr: '리허설이 끝난 무대 뒤. 박스 사이.', who: '무대 뒤', shot: ['wide'] },
            { say: 'A', text: '…알아요. 테이프 목소리, 제 거 아닌 거.', bubble: 'small', shot: 'close' },
            { say: 'A', text: '도도 언니예요. 앞부분만 들어도 알아요. 그래서 끝까지 못 들었어요.' },
            { say: 'A', text: '저는 언니 목소리로 붙은 거예요. 무대에서 웃을 때마다, 다들 속고 있는 것 같아요.' },
            { silence: 2200 },
          ];
          if (C.B) b.push(
            { say: 'B', text: '…하나 더 알려 줄까. 그 곡, 내가 썼어. 익명으로.', shot: 'close' },
            { say: 'B', text: '내 노래가 남의 입으로 세상에 나왔어. 솔직히 좀 분했어. 근데 네가 부르는 거 들으면… 내가 쓴 것보다 밝아.', bubble: 'small' },
            { say: 'A', text: '…아린 씨가?' });
          b.push(
            { choice: { id: 'g3', title: '모모에게', opts: [{ v: 'leo', label: '"레오 씨는 뭔가 아는 것 같아요"' }, { v: 'hug', label: '"모모 씨 웃음은 진짜였어요"' }] },
              then: {
                leo: [{ say: 'A', text: '레오요? 걔 실장님 사촌이잖아요. …물어볼래요. 무섭지만.' }],
                hug: [{ say: 'A', text: '…그 말, 테이프보다 듣고 싶었어요.', bubble: 'small' }],
              } },
            { zoomOut: 'A', t: 2800 },
            end('반 음 낮은 노래', '한 곡에 세 사람의 비밀이 들어 있었다.'));
          return b;
        },
        give: ['g_song'], res: (r, C) => Soc.addFriend(C.A.id, P, 8, 8, '박스 사이') },
      { title: '3초', cast: { A: LEO }, venue: { loc: 'club_in' }, bgm: 'calm',
        beats: () => [
          { narr: '블루문. 턴테이블 위에 카세트 플레이어 하나.', who: '블루문', shot: ['wide'] },
          { say: 'A', text: '요. 결국 다 알아냈네. 도도 씨 목소리, 아린 곡.', shot: 'close' },
          { say: 'A', text: '근데 하나 몰라. 사촌 누나가 왜 모모를 붙였는지.' },
          { say: 'A', text: '테이프 끝. 노래 끝나고 3초. 녹음 버튼 안 끄고 모모가 웃었어. 「아 망했다, 헤헤」.' },
          { say: 'A', text: '누나가 그랬어. "노래는 고치면 돼. 저 웃음은 못 만들어."', bubble: 'small' },
          { silence: 2200 },
          { say: 'A', text: '모모가 끝까지만 들었으면 알았을 텐데. 맨날 앞에서 끄니까. 요.' },
          { say: 'A', text: '…근데 문제가 있어. 원본 테이프가 없어졌어. 쇼케이스 내일인데.', bubble: 'small' },
          { zoomOut: 'A', t: 2800 },
          end('3초', '합격의 이유는 노래가 아니라, 노래가 끝난 뒤에 있었다.'),
        ], give: ['g_laugh'], res: (r, C) => Soc.addFriend(C.A.id, P, 6, 6, '3초의 비밀') },
      { title: '테이프 추격전', cast: { A: MOMO, B: DODO, C: ARIN, D: LEO, E: YJ }, opt: ['B', 'C', 'D'], auto: { h: [14, 19], gap: 0 }, place: 'plaza', bgm: 'calm',
        beats: (C) => {
          const b = [
            { narr: '쇼케이스 당일 오후. 광장.', who: '광장', shot: ['wide'] },
            { say: 'E', text: '찰칵! …어? 이거 찾고 있었어? 「모모 원본」이라고 적힌 거. 장난으로 숨겼는데.', bubble: 'small' },
            { say: 'A', text: '유진아아아!!' },
            { narr: '광장을 세 바퀴. 분수대를 한 바퀴. 은비네 인형 가게를 거쳐 다시 광장으로.', who: '' },
          ];
          if (C.D) b.push({ say: 'D', text: '요! 왼쪽! 아니 오른쪽! 박자 맞춰서 뛰어!' });
          if (C.C) b.push({ say: 'C', text: '이거 가사로 써도 돼? 「분수대를 도는 원본 테이프」.' });
          if (C.B) b.push({ say: 'B', text: '…zzz. (발을 내민다)', bubble: 'small' }, { narr: '유진이 도도의 발에 걸려 넘어졌다. 테이프가 공중에서 한 바퀴 돌아 모모 손에 떨어졌다.', who: '' });
          else b.push({ narr: '유진이 분수대 턱에 걸려 넘어졌다. 테이프가 모모 손에 떨어졌다.', who: '' });
          b.push(
            { trans: 'dip' },
            { narr: '저녁. 쇼케이스 무대. 노래가 끝난 뒤, 스피커에서 3초.', who: '블루 하모니', shot: ['wide'] },
            { say: 'A', text: '「…아 망했다, 헤헤.」', bubble: 'small' },
            { silence: 2000 },
            { say: 'A', text: '…이게 저예요? 이게 합격 이유였어요?', shot: 'close' },
            { say: 'A', text: '(웃는다. 연습하지 않은 웃음)' },
            { zoomOut: 'A', t: 3200 },
            end('테이프 추격전', '모모는 처음으로 자기 테이프를 끝까지 들었다. 마지막 3초까지.'));
          return b;
        },
        give: ['g_thief'], res: (r, C) => {
          if (C.B) Soc.addFriend(C.A.id, C.B.id, 25, 20, '테이프의 목소리');
          if (C.C) Soc.addFriend(C.A.id, C.C.id, 15, 15, '익명의 곡');
          if (C.D) Soc.addFriend(C.A.id, C.D.id, 10, 10, '3초');
          Soc.addFriend(C.A.id, C.E.id, -2, 10, '추격전');
          Soc.addFriend(C.A.id, P, 10, 10, '끝까지 같이 뛰어 줌');
          heal(C.A, 25); heal(C.B, 10); N.markGood(MOMO); N.markGood(DODO);
        } },
    ], {
      [MOMO + ':g_voice']: { ep: 2, fp: 20, low: '꺄~ 도도 언니 노래요? 언니는 노래 안 해요! …안 해요.', go: '…무대 뒤로 와 줄래요? 박스 사이요.' },
      [LEO + ':g_song']: { ep: 3, fp: 15, low: '요. 아린 곡? 몰라. 나 클럽 음악만 들어.', go: '…블루문으로 와. 들려줄 게 있어. 요.' },
      [DODO + ':g_tape']: '…모모가 끝까지 안 들었구나. 다행이야. 아니, 들었으면 좋겠어. 모르겠어. 잘래.',
      [ARIN + ':g_voice']: '도도 씨가? 그 키로? …소름. 내가 그 곡 쓸 때 머릿속에 들리던 목소리야.',
      [LEO + ':g_voice']: '요. 알아. 처음부터. 근데 그게 중요한 게 아니야.',
      [MOMO + ':g_song']: '아린 씨 곡이었어요? …그래서 그 노래 부를 때마다 아린 씨가 무서운 얼굴로 봤구나.',
    }, { 2: 'g_voice', 3: 'g_song' });
  }
})();
