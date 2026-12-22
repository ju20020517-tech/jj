// 대화 메뉴 정리 2: 💬 이야기하기 안으로 모으기
// 🔍 주민 정보 얻기 · 🤝 친구 소개 · 💞 소개팅 주선 · 💬 말 전하기 (+ 돌아가기)
// 「다른 주민 이야기」는 첫 화면에서 빠지고 이 안으로 들어온다.
(function () {
  const FM = window.FM, Soc = FM.Soc, W = FM.Will;
  if (!Soc || !W) return;
  const S = () => FM.Sim.get(), P = 'P';
  const sty = (v, t) => (W.sty ? W.sty(v, t) : t);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const byId = id => S().villagers.find(x => x.id === id);
  const others = v => S().villagers.filter(o => o.id !== v.id && !o.child && !o.staff && !o.gone);
  const rel = (a, b) => (Soc.relRO ? Soc.relRO(a, b) : Soc.rel(a, b)) || {};
  const fp = (a, b) => rel(a, b).friendship_point || 0;
  const BACK = { id: 'chat', label: '↩️ 돌아가기', arg: 'back' };
  const MENU = { id: 'menu', label: '↩️ 처음으로' };

  // 이야기하기 안
  const talkMenu = v => [
    { id: 'tmInfo', label: '🔍 주민 정보 얻기', sub: '친한 사람 · 성격 · 취향' },
    { id: 'tmFriend', label: '🤝 친구 소개', sub: '둘 사이를 이어 주기' },
    { id: 'indPick', label: '💞 소개팅 주선', sub: '데이트 약속 잡아 주기', arg: 'matchmake' },
    { id: 'tmWord', label: '💬 말 전하기', sub: '칭찬 · 험담 · 소문 · 부추기기' },
    MENU,
  ];
  const INFO = v => [
    { id: 'rmAsk', label: '👥 요즘 친한 사람 있어?', sub: '관계도에 적혀요' },
    { id: 'news', label: '💭 너는 요즘 어때?', sub: '이 주민의 요즘 사이' },
    { id: 'tmWho', label: '🔍 ○○는 어떤 사람이야?', sub: '성격 · 취향 · 연애' },
    BACK,
  ];
  const FRIEND = [
    ['introduce', '🤝 인사시켜 주기', '처음 만나는 둘을 소개'],
    ['bestie', '👯 절친 맺어주기', '친한 사이일 때'],
    ['sibling', '👫 의남매 맺어주기', '꽤 친한 사이일 때'],
    ['mentor', '🎓 스승 · 제자 맺어주기', '배울 게 있는 사이'],
    ['rival', '🔥 선의의 라이벌', '서로 자극이 되게'],
    ['oldFriend', '📼 옛친구 다시 잇기', '멀어진 오랜 친구'],
  ];
  // 말 전하기 — 아래 넷은 그 상황일 때만 보임 (흉 전하기는 험담과 같아서 뺌)
  const WORD = [
    ['praise', '😊 칭찬 전하기', '"○○가 너 칭찬하더라"'],
    ['cupid', '💘 마음 전하기', '"○○가 너 좋아하는 것 같아"'],
    ['reconcile', '🕊️ 화해 주선', '싸운 사이 풀어 주기', 'fight'],
    ['recon2', '😢 후회 전하기', '"○○가 밤새 후회했대"', 'fight'],
    ['faction', '🔥 경쟁 붙이기', '"○○가 너보다 잘한대"'],
    ['badmouth', '😈 험담 전하기', '"○○가 네 험담하더라"'],
    ['expose', '📢 바람 폭로', '"네 애인, 바람피워"', 'cheat'],
    ['marry', '💍 결혼 부추기기', '"이제 결혼해!"', 'dating'],
    ['breakup', '💔 이별 권하기', '"헤어지는 게 좋겠어"', 'couple'],
  ];
  // 싸운 사이: 친밀 -10 이하 · 오해 중 · 원수/앙숙
  const fought = v => others(v).filter(o => { const r = rel(v.id, o.id); return (r.friendship_point || 0) <= -10 || (r.misunderstanding && r.misunderstanding.until >= FM.Sim.time.day()) || r.bond === 'NEMESIS' || r.bond === 'ENEMY'; });
  const partner = v => { const pt = Soc.partnerOf(v.id); return pt && pt !== P ? byId(pt) : null; };
  const cheat = v => { const o = partner(v); if (!o) return null; const d = S().drama; return d && (d.affairs || []).some(a => !a.over && !a.exposed && a.a === o.id) ? o : null; };
  const OK = {
    fight: v => fought(v).length > 0,
    couple: v => !!partner(v),
    dating: v => { const o = partner(v); return !!o && rel(v.id, o.id).status !== 'MARRIED'; },
    cheat: v => !!cheat(v),
  };
  const words = v => WORD.filter(w => !w[3] || OK[w[3]](v)).map(([k, l, s]) => {
    // 상대가 정해진 것(애인)은 「누구?」 없이 바로
    if (k === 'expose' || k === 'marry' || k === 'breakup') { const o = k === 'expose' ? cheat(v) : partner(v); return { id: 'indDo', label: l, sub: s, arg: `${k}|${o.id}` }; }
    return { id: 'indPick', label: l, sub: s, arg: k };
  });
  const ind = list => list.map(([k, l, s]) => ({ id: 'indPick', label: l, sub: s, arg: k }));

  // 취향 태그 → 말
  const TAG = { flower: '꽃', plant: '화분', romance: '분위기 있는 것', poem: '시집', book: '책', food: '맛있는 음식', snack: '간식', music: '음악', sport: '운동용품', fashion: '옷', science: '신기한 도구', fishing: '낚시 도구', plush: '인형', candle: '향초', crystal: '반짝이는 돌', game: '게임', art: '그림 도구', coffee: '커피', tea: '차', sweet: '단 것', drink: '음료', cute: '귀여운 것', party: '파티 용품', star: '별 모양 물건', craft: '만들기 재료', cook: '요리 재료', toy: '장난감' };
  const D = () => FM.D || {};
  function who(v, o) {
    const mine = fp(v.id, P), know = fp(v.id, o.id);
    if (mine < 20) return sty(v, pick(['남 얘기를 왜 너한테 해? 우리 아직 그렇게 친하지 않잖아.', '음… 그건 좀 더 친해지면 말해 줄게.']));
    if (know < 10) return sty(v, `${o.name}? 이름만 알아. 말은 거의 안 해 봤어.`);
    const L1 = D().L1 && o.keys && D().L1[o.keys.L1], L4 = D().L4 && o.keys && D().L4[o.keys.L4];
    const out = [];
    out.push(L1 ? `${o.name}? ${L1.name} 쪽이지. ${L1.desc ? L1.desc.replace(/에 집착$/, '').split(',')[0].trim() + ' 같은 거 엄청 좋아해.' : ''}` : `${o.name}? 좋은 애야.`);
    if (L4 && know >= 25) out.push(`요즘은 ${L4.name}에 빠져 있더라.`);
    const likes = (o.giftLikes || []).map(t => TAG[t]).filter(Boolean);
    const nai = w => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && c % 28 ? '이나' : '나'); };
    if (likes.length && know >= 35) out.push(`선물이면 ${likes.length > 1 ? nai(likes[0]) + ' ' + likes[1] : likes[0]} 주면 좋아할걸.`);
    if (know >= 55 && mine >= 40) {
      const pt = Soc.partnerOf(o.id);
      if (pt === P) out.push('…그리고 걔, 너밖에 몰라.');
      else if (pt) out.push(`아, ${(byId(pt) || {}).name || '누구'}(이)랑 사귀는 거 알지?`);
      else {
        const cr = others(o).map(x => [x, (Soc.F(o.id, x.id) || {}).romance || 0]).sort((a, b) => b[1] - a[1])[0];
        if (cr && cr[1] >= 40) out.push(cr[0].id === v.id ? '…근데 왜 자꾸 나한테 말 거는지 모르겠어.' : `…비밀인데, ${cr[0].name}한테 마음 있는 것 같아.`);
        else out.push('연애는… 지금은 없는 것 같아.');
      }
    }
    if (know <= -20) out.push('솔직히 나는 좀 불편해.');
    try { if (FM.UI && FM.UI.toast && know >= 35) FM.UI.toast(`📒 ${o.name} — 취향을 알게 됐어요`); } catch (e) { /* */ }
    return sty(v, out.join(' '));
  }
  const whoList = v => others(v).sort((a, b) => fp(v.id, b.id) - fp(v.id, a.id)).slice(0, 12).map(o => ({ id: 'tmWhoDo', label: o.name, arg: o.id })).concat([{ id: 'tmInfo', label: '↩️ 돌아가기' }]);

  // 첫 화면: 「다른 주민 이야기」 빼기
  const oOpts = Soc.talkOptions;
  Soc.talkOptions = function (v) {
    const out = oOpts.apply(this, arguments) || [];
    if (!v || v.child || v.balloon || out.some(o => o.id === 'wake')) return out;
    const i = out.findIndex(o => o.id === 'tmOthers'); if (i >= 0) out.splice(i, 1);
    const c = out.find(o => o.id === 'chat'); if (c) c.label = '💬 이야기하기';
    return out;
  };
  const last = new WeakMap();   // 소개/말 전하기 → 누구? → 돌아가기 때 돌아갈 곳
  const oChoose = Soc.playerChoose;
  Soc.playerChoose = function (v, id, arg) {
    if (v && !v.child) {
      if (id === 'chat' || id === 'tmOthers') {
        const r = arg === 'back' ? { text: sty(v, pick(['또 뭐?', '응, 다른 얘기?', '그래서?'])) } : oChoose.call(this, v, 'chat');
        return { text: (r && r.text) || '…', options: talkMenu(v) };
      }
      if (id === 'tmInfo') { last.delete(v); return { text: sty(v, pick(['누구 얘기가 궁금한데?', '뭐가 알고 싶어?', '응? 뭐든 물어봐.'])), options: INFO(v) }; }
      if (id === 'tmFriend') { last.set(v, 'tmFriend'); return { text: sty(v, '누구랑 이어 주려고?'), options: ind(FRIEND).concat([BACK]) }; }
      if (id === 'tmWord') { last.set(v, 'tmWord'); const r = oChoose.call(this, v, 'tmOthers'); const rm = r && r.options && r.options.find(o => o.id === 'rumorMenu');
        return { text: sty(v, '응? 무슨 얘기 들었는데?'), options: (rm ? [Object.assign({}, rm, { label: rm.label.replace('🗞️ 소문 전하기', '🗞️ 소문 전하기'), sub: '새로 들은 소문' })] : []).concat(words(v), [BACK]) }; }
      if (id === 'indPick' && arg === 'matchmake') last.delete(v);
      if (id === 'indPick' && (arg === 'reconcile' || arg === 'recon2')) return { text: sty(v, '…누구 얘기?'), options: fought(v).slice(0, 12).map(o => ({ id: 'indDo', label: o.name, arg: `${arg}|${o.id}` })).concat([{ id: 'indList', label: '↩️ 돌아가기' }]) };
      if (id === 'indList') { const to = last.get(v); return Soc.playerChoose(v, to || 'chat', to ? undefined : 'back'); }
      if (id === 'tmWho') return { text: sty(v, '누구?'), options: whoList(v) };
      if (id === 'tmWhoDo') { const o = byId(arg); return { text: o ? who(v, o) : '…?', options: [{ id: 'tmWho', label: '🔍 다른 사람도 물어보기' }, BACK, MENU] }; }
      if (id === 'news' || id === 'rmAsk') { const r = oChoose.apply(this, arguments); if (r && !r.close) r.options = INFO(v).filter(o => o.id !== id); return r; }
    }
    const r = oChoose.apply(this, arguments);
    // 예전 꼬리 버튼(「그리고 또?」 「다른 행동 하기…」) → 새 이름으로
    try { if (r && r.options) r.options = r.options.map(o => o.id === 'wMore' ? { id: 'chat', label: '💬 다른 이야기', arg: 'back' } : o.id === 'menu' && /다른 행동/.test(o.label) ? MENU : o); } catch (e) { /* */ }
    return r;
  };

  // ---------------------------------------------------------
  // 처음 만난 주민에게도 작은 선물(200코인 이하)은 하루 한 번 줄 수 있음
  // ---------------------------------------------------------
  const ITEMS = () => (FM.D && FM.D.ITEMS) || {};
  const small = k => { const it = ITEMS()[k]; return it && !it.tool && !it.special && (it.price || 0) <= 200; };
  const friend = v => Soc.stageAtLeast(v.id, P, 'FRIEND');
  const oOpts2 = Soc.talkOptions;
  Soc.talkOptions = function (v) {
    const out = oOpts2.apply(this, arguments) || [];
    const g = out.find(o => o.id === 'gift');
    if (g && v && !friend(v)) { g.disabled = false; g.hint = ''; g.sub = '작은 선물만'; }
    return out;
  };
  const oGift = Soc.playerGift;
  Soc.playerGift = function (v, itemId) {
    if (!v || friend(v)) return oGift.apply(this, arguments);
    const it = ITEMS()[itemId];
    if (!itemId || !it) {   // 고르는 목록: 작은 선물만 (고백 · 사과 같은 특별한 건 그대로)
      const r = oGift.apply(this, arguments);
      if (r && r.options) r.options = r.options.filter(o => o.id !== 'gift' || !o.arg || small(o.arg) || (ITEMS()[o.arg] || {}).special);
      if (r && r.options && !r.options.some(o => o.id === 'gift' && o.arg)) r.text = '(가방에 처음 보는 사이에 건넬 만한 작은 선물이 없다. 200코인 이하 간식이나 꽃 한 송이 정도가 좋겠다.)';
      return r;
    }
    if (!small(itemId)) return oGift.apply(this, arguments);   // 큰 선물은 원래대로(어색해함)
    const st = S(); st.smallGift = st.smallGift || {};
    const d = FM.Sim.time.day();
    if (st.smallGift[v.id] === d) return { text: sty(v, '아까도 받았는데… 괜찮아요, 마음만 받을게요.'), options: [{ id: 'menu', label: '↩️ 처음으로' }, { id: 'bye', label: '👋 잘 가' }] };
    st.smallGift[v.id] = d;
    const oSt = Soc.stageAtLeast;
    Soc.stageAtLeast = (a, b, stg) => (a === v.id && b === P && stg === 'FRIEND') ? true : oSt(a, b, stg);
    try { return oGift.apply(this, arguments); } finally { Soc.stageAtLeast = oSt; }
  };
})();
