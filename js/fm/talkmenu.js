// 새 스토리 2단계: 대화 메뉴 정리
// - 명령/생활 명령/공작류 메뉴를 빼고, 최대 6개 버튼으로 묶는다.
// - 💬 이야기하기 · 🎁 선물 · 🙏 부탁 · 💗 연애 · 🤝 다른 주민 이야기 · 👋 잘 가
(function () {
  const FM = window.FM, Soc = FM.Soc, W = FM.Will;
  if (!Soc || !W) return;

  // 다른 주민 이야기: 소개 · 같이 부르기(소개팅) · 말 전하기 · 이간질 · 중재만 남김
  const KEEP_IND = ['introduce', 'matchmake', 'praise', 'badmouth', 'reconcile'];
  const keep = W.IND.filter(([k]) => KEEP_IND.includes(k)).sort((a, b) => KEEP_IND.indexOf(a[0]) - KEEP_IND.indexOf(b[0]));
  W.IND.length = 0; W.IND.push(...keep);

  const LOVE = new Set(['flirt', 'confessD', 'dateMenu', 'babyAsk', 'annivTalk', 'dinnerTogether', 'familyOuting', 'loveHug', 'workTalk', 'workLunch', 'breakupP', 'acceptP', 'declineP', 'marryYes', 'marryNo', 'jealWarn']);
  const DROP = new Set(['rumorMenu', 'cmdList', 'praise', 'nickname', 'consult', 'leak', 'nudge', 'invite', 'joinIn', 'cleanOrder', 'news', 'indList', 'menu', 'wMore']);
  const isQuest = o => /^q[A-Z]\w*/.test(o.id) || o.id === 'care' || o.id === 'errand';
  const BACK = { id: 'menu', label: '↩️ 돌아가기' };
  const cache = new WeakMap();

  const origOpts = Soc.talkOptions;
  Soc.talkOptions = function (v) {
    const all = origOpts.apply(this, arguments) || [];
    if (!v || v.child || v.balloon || all.some(o => o.id === 'wake')) return all;
    const love = all.filter(o => LOVE.has(o.id));
    cache.set(v, { love, rumor: all.find(o => o.id === 'rumorMenu') });
    const out = [{ id: 'chat', label: '💬 이야기하기' }];
    const gift = all.find(o => o.id === 'gift'); if (gift) out.push({ ...gift, label: '🎁 선물' });
    // 🙏 부탁: 주민에게 진짜 부탁이 있을 때만 (바이블 「새 대화 메뉴」)
    const quest = all.find(o => isQuest(o) && o.id !== 'errand');
    if (quest) out.push(quest);
    if (love.length) out.push({ id: 'tmLove', label: '💗 연애' });
    out.push({ id: 'tmOthers', label: '🤝 다른 주민 이야기' });
    // 직업·이야기 등 남은 고유 버튼(storyGo, baby 등)은 잘 가 앞에
    for (const o of all) {
      if (o.id === 'chat' || o.id === 'gift' || o.id === 'bye' || isQuest(o) || LOVE.has(o.id) || DROP.has(o.id)) continue;
      if (out.length >= 6) break;
      out.push(o);
    }
    out.push(all.find(o => o.id === 'bye') || { id: 'bye', label: '👋 잘 가' });
    return out;
  };

  const origChoose = Soc.playerChoose;
  Soc.playerChoose = function (v, id, arg) {
    if (id === 'tmLove') {
      if (!cache.has(v)) Soc.talkOptions(v);
      const love = (cache.get(v) || {}).love || [];
      return { text: W.sty ? W.sty(v, '응…? 왜 그렇게 봐?') : '응…?', options: love.concat([BACK]) };
    }
    if (id === 'tmOthers') {
      Soc.talkOptions(v);   // 최신 소문 버튼 다시 계산
      const rm = (cache.get(v) || {}).rumor;
      return { text: W.sty ? W.sty(v, '응? 누구 얘기?') : '누구 얘기?', options: [{ id: 'news', label: '🗂️ 요즘 어때?' }].concat(rm ? [rm] : [], W.IND.map(([k, l]) => ({ id: 'indPick', label: l, arg: k })), [BACK]) };
    }
    return origChoose.apply(this, arguments);
  };
})();
