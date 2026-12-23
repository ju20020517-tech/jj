/* =========================================================
 *  🔑 수첩 — 알아가기 시스템 (스토리 바이블 「알아가기 시스템」)
 *   · 주민마다 다섯 칸: ① 첫인상 ② 갭 ③ 숨긴 것 ④ 과거 ⑤ 진심
 *   · 단서 카드: 드라마·엿듣기·소문으로 얻음. 소문은 '?' (확인 전엔 반쯤 틀림)
 *   · 대화의 "🔑 알고 있어": 카드 한 장을 내밀면 주민이 반응
 *       맞는 카드·맞는 때 → 친밀도 ↑, 다음 칸 열림
 *       너무 이른 카드   → 하루 동안 플레이어를 피함, 친밀도 ↓
 *       확인 안 된 소문  → 크게 화냄
 *   · 비밀 연쇄: Note.chain(id, def) 로 등록 (chainB.js 등)
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM, Sim = FM.Sim, Soc = FM.Soc, UI = FM.UI;
  if (!Sim || !Soc || !UI) return;
  const DATA = FM.NOTE_DATA || {};
  const P = 'P';
  const S = () => Sim.get();
  const day = () => Sim.time.day();
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const toast = t => FM.bus.emit('toast', t);
  const fp = v => (Soc.rel(v.id, P).friendship_point || 0);
  const byCast = id => S().villagers.find(v => v.castId === id);
  const N = (FM.Note = {});

  // ---------------------------------------------------------
  // 저장 상태
  // ---------------------------------------------------------
  function st() {
    const s = S(); if (!s) return null;
    const n = s.note || (s.note = {});
    n.slots = n.slots || {};     // castId → 열린 칸 수 (0~5)
    n.cards = n.cards || {};     // cardId → { d: 얻은 날, ok: 확인됨 }
    n.used = n.used || {};       // "castId:cardId" → 날
    n.mad = n.mad || {};         // castId → 이날까지 플레이어를 피함
    n.good = n.good || {};       // castId → ④를 잘 씀 (⑤ 조건)
    n.chains = n.chains || {};   // chainId → { ep, picks, at, done }
    return n;
  }
  N.state = st;

  // ---------------------------------------------------------
  // 단서 카드
  //   { id, about: castId, title, text, rumor?: true, src?: castId, past?: true, key?: true, chain?: 'B' }
  // ---------------------------------------------------------
  const CARDS = (N.CARDS = {});
  N.card = def => { CARDS[def.id] = def; return def; };
  N.has = id => !!(st() && st().cards[id]);
  N.give = function (id, quiet) {
    const n = st(), c = CARDS[id]; if (!n || !c || n.cards[id]) return false;
    n.cards[id] = { d: day(), ok: !c.rumor };
    if (!quiet) toast(`${c.rumor ? '❓ 소문' : '🔑 단서'} 카드 — 「${c.title}」`);
    const v = byCast(c.about); if (v) check(v, true);
    return true;
  };
  N.verify = id => { const n = st(); if (n && n.cards[id]) n.cards[id].ok = true; };
  N.cardsFor = v => {
    const n = st(); if (!n || !v) return [];
    return Object.keys(n.cards).map(id => CARDS[id]).filter(c => c && !n.used[v.castId + ':' + c.id] && (c.about === v.castId || (c.show || []).includes(v.castId)));
  };

  // ---------------------------------------------------------
  // 다섯 칸
  // ---------------------------------------------------------
  const SLOT = [
    ['첫인상', '처음 말 걸기'],
    ['갭', '친해지기 (♥ 1.5) 또는 이 주민의 드라마'],
    ['숨긴 것', '친밀도 ♥ 2.5 + 이 주민 단서 1장'],
    ['과거', '친밀도 ♥ 3 + 엇갈린 과거 단서'],
    ['진심', '친밀도 ♥ 4.5 + 과거를 잘 썼을 때'],
  ];
  N.SLOT = SLOT;
  const cardsAbout = cid => Object.keys(st().cards).map(id => CARDS[id]).filter(c => c && c.about === cid);
  function canOpen(v, k) {
    const n = st(), f = fp(v), mine = cardsAbout(v.castId);
    if (k === 1) return f >= 30;
    if (k === 2) return f >= 50 && mine.some(c => st().cards[c.id].ok);
    if (k === 3) return f >= 60 && mine.some(c => c.past && st().cards[c.id].ok);
    if (k === 4) return f >= 85 && !!n.good[v.castId];
    return false;
  }
  // 열 수 있는 칸을 순서대로 엶
  function check(v, loud) {
    const n = st(); if (!n || !v || !v.castId || !DATA[v.castId]) return;
    let k = n.slots[v.castId] || 0; const k0 = k;
    if (!k && cardsAbout(v.castId).length) k = 1;   // 드라마로 먼저 만난 사람도 첫인상은 앎
    while (k > 0 && k < 5 && canOpen(v, k)) k++;
    if (k !== k0) { n.slots[v.castId] = k; if (loud !== false) toast(`📒 수첩 — ${v.name}의 「${SLOT[k - 1][0]}」 칸이 열렸어요`); }
  }
  N.check = check;
  N.open = function (cid, k) {     // 드라마가 직접 여는 칸
    const n = st(), v = byCast(cid); if (!n || !v) return;
    if ((n.slots[cid] || 0) < k) { n.slots[cid] = k; toast(`📒 수첩 — ${v.name}의 「${SLOT[k - 1][0]}」 칸이 열렸어요`); }
  };
  N.slots = v => (st() && st().slots[v.castId]) || 0;
  N.markGood = cid => { const n = st(); if (n) n.good[cid] = true; const v = byCast(cid); if (v) check(v); };

  // ---------------------------------------------------------
  // 비밀 연쇄 엔진
  //   def: { title, cast: [castId…], eps: [{ title, when(ch) → bool, make(ch) → 드라마, after(ch, results) }],
  //          react: { 'castId:cardId': (v, ch) → 대화 결과 } }
  // ---------------------------------------------------------
  const CHAINS = (N.CHAINS = {});
  N.chain = (id, def) => { def.id = id; CHAINS[id] = def; return def; };
  N.chainDef = id => CHAINS[id];
  N.chainState = id => { const n = st(); if (!n) return null; return n.chains[id] || (n.chains[id] = { ep: 0, picks: {}, at: 0, done: false, queued: -1 }); };
  // 회차 하나를 드라마 큐에 올림
  N.play = function (id, k, direct) {
    const def = CHAINS[id], ch = N.chainState(id); if (!def || !ch) return false;
    const ep = def.eps[k]; if (!ep) return false;
    const c = ep.make(ch); if (!c) return false;
    c.dkind = 'chain'; c.theme = c.theme || 'chain';
    c.key = 'chain|' + id + '|' + k; c.sub = c.sub || ep.title; c.epLabel = def.label ? def.label(k) : def.small ? `작은 엇갈림 「${def.title}」 · ${k + 1}/3` : `${def.title} · 제 ${k + 1}화`;
    if (direct) c.byPlayer = true;
    const done = c.resolve;
    c.resolve = res => {
      const s2 = N.chainState(id);
      try { if (done) done(res); } catch (e) { console.error('chain resolve', e); }
      try { if (ep.after) ep.after(s2, res || {}); } catch (e) { console.error('chain after', e); }
      Object.assign(s2.picks, res || {});
      if (s2.ep <= k) { s2.ep = k + 1; s2.at = day(); s2.atH = Sim.time.hour(); }
      s2.queued = -1;
      if (s2.ep >= def.eps.length) { s2.done = true; if (def.doneMsg) { const m = def.doneMsg(s2); if (m) toast(m); } else toast(def.small ? `🧩 작은 엇갈림 「${def.title}」 — 진실을 알아냈어요` : `🔓 비밀 연쇄 「${def.title}」 — 진실이 밝혀졌어요`); }
    };
    ch.queued = k;
    return FM.Cut.enqueue(c, !!direct);
  };
  // 매시간: 저절로 오는 회차
  FM.bus.on('hour', () => {
    try {
      for (const [id, def] of Object.entries(CHAINS)) {
        const ch = N.chainState(id); if (!ch || ch.done || ch.queued === ch.ep) continue;
        const ep = def.eps[ch.ep]; if (!ep || !ep.when) continue;
        if (!def.book && Sim.time.day() < (FM.UNLOCK ? FM.UNLOCK.chain : 4)) continue;   // 해금: 비밀 연쇄 · 엇갈림은 4일째부터
        if ((def.cast || []).some(cid => !byCast(cid))) continue;
        if (ep.when(ch)) N.play(id, ch.ep, false);
      }
    } catch (e) { console.error('chain hour', e); }
  });

  // ---------------------------------------------------------
  // "알고 있어" — 카드를 내밀면
  // ---------------------------------------------------------
  const say = (v, t) => t;   // 주민별 대사는 직접 씀 (무작위 말투 섞지 않음)
  const bye = { id: 'bye', label: '👋 잘 가' };
  function useCard(v, cid) {
    const n = st(), c = CARDS[cid]; if (!n || !c) return null;
    n.used[v.castId + ':' + cid] = day();
    // 연쇄 전용 반응
    for (const def of Object.values(CHAINS)) {
      const f = def.react && def.react[v.castId + ':' + cid];
      if (f) { const r = f(v, N.chainState(def.id), c); if (r) return r; }
    }
    const mine = c.about === v.castId;
    if (c.rumor && !n.cards[cid].ok) {
      Soc.addFriend(v.id, P, -8, -8, '확인 안 된 소문'); n.mad[v.castId] = day();
      const src = c.src && byCast(c.src);
      return { text: say(v, mine ? '…누가 그래요? 그런 얘기, 함부로 옮기지 마세요.' : '그거 확실한 얘기야? 아니면 그만해.'), options: (src ? [{ id: 'noteBlame', label: `🗣️ "${src.name}이(가) 그러던데…"`, arg: c.src }] : []).concat([{ id: 'bye', label: '😥 미안, 그냥 들은 얘기야' }]) };
    }
    if (mine) {
      const k = N.slots(v);
      if (fp(v) < (k >= 3 ? 55 : 40)) {
        Soc.addFriend(v.id, P, -6, -5, '너무 이른 이야기'); n.mad[v.castId] = day();
        return { text: say(v, '…그 얘기를 왜 당신이 꺼내요. 우리 그렇게 친한 사이 아니잖아요.'), options: [{ id: 'bye', label: '😶 …미안' }] };
      }
      Soc.addFriend(v.id, P, 10, 10, '알아준 마음');
      if (c.past) N.markGood(v.castId);
      check(v);
      return { text: say(v, '…알고 있었구나. 이상하네. 들키니까 오히려 좀 편해.'), options: [{ id: 'chat', label: '💬 이야기하기' }, bye] };
    }
    // 남의 비밀을 보여 줌: 원래 주인의 신뢰는 반드시 떨어짐
    const owner = byCast(c.about);
    if (owner) { Soc.addFriend(owner.id, P, -3, -8, '비밀을 남에게 보여 줌'); Soc.addFriend(v.id, owner.id, Math.random() < 0.5 ? 8 : -8, 0, '플레이어가 전한 비밀'); }
    return { text: say(v, `${owner ? owner.name + '이(가)' : '그 사람이'} 그런 일이…? …나한테 말해 줘서 고마워. 근데 이거, 본인도 알아?`), options: [bye] };
  }
  N.useCard = useCard;

  // 말 걸면: 첫인상 칸 열기 · 삐졌으면 피함
  const oTalk = Soc.playerTalk;
  Soc.playerTalk = function (v) {
    const n = st();
    if (n && v && v.castId && DATA[v.castId] && !v.child) {
      if (n.mad[v.castId] === day()) return { text: '…지금은 얘기하고 싶지 않아요.', options: [{ id: 'bye', label: '😶 조용히 가기' }] };
      if (!n.slots[v.castId]) { n.slots[v.castId] = 1; toast(`📒 수첩 — ${v.name}의 「첫인상」 칸이 열렸어요`); }
      check(v);
    }
    return oTalk.apply(this, arguments);
  };
  // 대화 메뉴에 🔑 알고 있어 (다른 주민 이야기 앞, 최대 6칸 유지)
  const oOpts = Soc.talkOptions;
  Soc.talkOptions = function (v) {
    const out = oOpts.apply(this, arguments) || [];
    if (!v || v.child || out.some(o => o.id === 'wake')) return out;
    if (!N.cardsFor(v).length) return out;
    const i = out.findIndex(o => o.id === 'tmOthers'); const at = i < 0 ? Math.max(0, out.length - 1) : i;
    out.splice(at, 0, { id: 'noteKnow', label: '🔑 알고 있어' });
    while (out.length > 6) { const j = out.findIndex(o => !['chat', 'gift', 'noteKnow', 'tmLove', 'tmOthers', 'bye'].includes(o.id)); if (j < 0) break; out.splice(j, 1); }
    return out;
  };
  const oChoose = Soc.playerChoose;
  Soc.playerChoose = function (v, id, arg) {
    if (id === 'noteKnow') {
      const cs = N.cardsFor(v);
      return { text: '(수첩을 펼쳤다. 어떤 카드를 내밀까?)', options: cs.map(c => ({ id: 'noteUse', label: `${c.rumor && !st().cards[c.id].ok ? '❓' : '🔑'} 「${c.title}」`, arg: c.id })).concat([{ id: 'menu', label: '↩️ 덮기' }]) };
    }
    if (id === 'noteUse') return useCard(v, arg) || { text: '…?', options: [bye] };
    if (id === 'noteBlame') {
      const src = byCast(arg);
      if (src) { Soc.addFriend(v.id, src.id, -10, -6, '소문의 출처'); toast(`🗯️ ${v.name} ↔ ${src.name} 사이가 틀어졌어요`); }
      return { text: src ? `…${src.name}? 하. 그럴 줄 알았어요.` : '…됐어요.', options: [bye] };
    }
    return oChoose.apply(this, arguments);
  };

  // ---------------------------------------------------------
  // 화면: 프로필의 「알아가기」 쪽 · 수첩 「단서」 앱
  // ---------------------------------------------------------
  N.page = function (v) {
    const d = DATA[v.castId];
    if (!d) return '<p class="nt-empty">이 사람은 아직 수첩에 적을 게 없어요.</p>';
    const k = N.slots(v);
    const txt = [d.tag + (d.q ? ` — “${d.q}”` : '') + '\n' + d.s1, d.s2, d.s3, d.s4, d.card ? `‘${d.card}’ — 이 사람이 진짜 바라는 것` : ''];
    const rows = SLOT.map(([name, how], i) => i < k
      ? `<div class="nt-slot on"><b><i>${'①②③④⑤'[i]}</i>${name}</b><p>${esc(txt[i]).replace(/\n/g, '<br>')}</p></div>`
      : `<div class="nt-slot"><b><i>${'①②③④⑤'[i]}</i>${name}</b><p class="lock">🔒 ${esc(how)}</p></div>`).join('');
    const cs = cardsAbout(v.castId);
    // 성향: ② 칸이 열리면 성격 · 윤리관 · 기질, ③ 칸이 열리면 연애 성향
    const D0 = FM.D || {}, rs = FM.ROMSTYLE && FM.ROMSTYLE[v.castId], mo = D0.MORAL && D0.MORAL[v.moral], te = D0.TEMPER && D0.TEMPER[v.temper], ls = D0.LOVESTYLE && D0.LOVESTYLE[v.loveStyle];
    const tags = FM.Rel ? FM.Rel.tagsOf(v) : [];
    // 우울 v2: 지금 보이는 모습 (중간 · 맥스 · 확정) 과 숨 쉴 구멍
    const GLd = FM.GLOOM && FM.GLOOM[v.castId], gph = FM.Gloom ? FM.Gloom.phase(v) : 0;
    const gl = !GLd ? '' : gph === 3 ? `🌧️ ${esc(GLd.max)}` : gph === 2 ? `🌧️ ${esc(GLd.max)} · 사흘 안에` : gph === 1 ? `🌫️ 요즘은 「${esc(GLd.hole)}」도 안 해요` : k >= 3 ? `🌿 숨 쉴 구멍: ${esc(GLd.hole)}` : '';
    const pro = k >= 2 ? `<div class="nt-pro">${tags.map(t => `<span>${esc(t)}</span>`).join('')}${mo ? `<span>${mo.icon} ${esc(mo.name)}</span>` : ''}${te ? `<span>${te.icon} ${esc(te.name)}</span>` : ''}${k >= 3 && ls ? `<span>${ls.icon} ${esc(ls.name)}</span>` : ''}${k >= 3 && rs ? `<em>💗 ${esc(rs.t)}</em>` : ''}${gl ? `<em>${gl}</em>` : ''}</div>` : '';
    return `<div class="nt-page"><div class="nt-meta">${esc(d.info)} · 과거 ${esc(d.w)} <span>${k}/5</span></div>${pro}${rows}${N.pageExtra ? N.pageExtra(v) : ''}
      ${cs.length ? `<div class="nt-cards"><h6>이 사람에 대한 카드</h6>${cs.map(cardHtml).join('')}</div>` : ''}</div>`;
  };
  const cardHtml = c => { const ok = st().cards[c.id] && st().cards[c.id].ok; return `<div class="nt-card ${c.rumor && !ok ? 'rumor' : ''} ${c.key ? 'key' : ''}"><b>${c.rumor && !ok ? '❓' : c.key ? '🗝️' : '🔑'} ${esc(c.title)}</b><p>${esc(c.text)}</p></div>`; };
  N.cardHtml = cardHtml;
  // 🔑 단서 수첩 — 스크랩북: 비밀 연쇄(테이프 붙은 카드 · 얼굴 · 조각) / 모은 카드
  let bookTab = 'chain';
  N.openBook = function () {
    const n = st(); if (!n) return;
    const byCast = cid => FM.Sim.get().villagers.find(v => v.castId === cid);
    const fc = cid => { const v = byCast(cid); return v && FM.Face ? `<span class="sb-f" title="${esc(v.name)}">${FM.Face.img(v, 34)}</span>` : ''; };
    const TAPE = ['#ffd3df', '#d9e4ff', '#fff0b3', '#d9f2df', '#e6dcfb', '#ffe0cc'];
    const defs = Object.values(CHAINS).filter(def => !def.book && (!def.small || N.chainState(def.id).ep > 0));
    const opened = defs.filter(d => N.chainState(d.id).ep > 0), solved = defs.filter(d => N.chainState(d.id).done);
    const chains = defs.map((def, k) => {
      const ch = N.chainState(def.id), tot = def.eps.length;
      const who = (def.cast || []).map(id => (DATA[id] || {}).n).filter(Boolean).join(' · ');
      const last = ch.ep ? def.eps[ch.ep - 1].title : '';
      return `<div class="sb-ch ${ch.done ? 'done' : ch.ep ? 'open' : 'lock'}" style="--tp:${TAPE[k % TAPE.length]};--rt:${(k % 3 - 1) * 0.6}deg">
        <i class="sb-tape"></i>
        <div class="sb-top"><b>${ch.ep ? esc(def.title) : '??? 의 비밀'}</b>${ch.done ? '<span class="sb-ok">진실을 알아냈어요</span>' : ''}</div>
        <div class="sb-who">${ch.ep ? (def.cast || []).map(fc).join('') : ''}<small>${ch.ep ? esc(who) : '아직 누구의 이야기인지 몰라요'}</small></div>
        <div class="sb-pc">${def.eps.map((e, i) => `<i class="${i < ch.ep ? 'on' : ''}" title="${i < ch.ep ? esc(e.title) : '?'}">${i < ch.ep ? i + 1 : '?'}</i>`).join('')}</div>
        <p class="sb-st">${ch.done ? `마지막 조각 「${esc(last)}」` : ch.ep ? `${ch.ep}/${tot} 조각 · 「${esc(last)}」까지` : '실마리가 없어요'}</p></div>`;
    }).join('');
    const ids = Object.keys(n.cards).filter(id => CARDS[id]);
    const body = bookTab === 'chain'
      ? `<div class="sb-grid">${chains || '<p class="sb-empty">아직 없어요</p>'}</div>`
      : `<div class="sb-cards">${ids.length ? ids.map(id => cardHtml(CARDS[id])).join('') : '<p class="sb-empty">장면을 보거나 주민들 이야기를 엿들으면 카드가 생겨요</p>'}</div>
         <p class="sb-tip">카드를 가진 주민에게 말을 걸면 <b>「알고 있어」</b>를 꺼낼 수 있어요. 너무 일찍 꺼내면 상처가 될 수도 있어요.</p>`;
    UI.modal('단서 수첩', `<div class="sb-book">
      <div class="sb-sum"><div><b>${opened.length}</b><small>찾은 비밀</small></div><div><b>${solved.length}</b><small>풀어낸 비밀</small></div><div><b>${ids.length}</b><small>모은 카드</small></div></div>
      <div class="nb-seg"><button data-bt="chain" class="${bookTab === 'chain' ? 'on' : ''}">비밀 연쇄</button><button data-bt="card" class="${bookTab === 'card' ? 'on' : ''}">단서 카드</button></div>
      ${body}</div>`, b => {
      const md = b.closest('.md'); if (md) md.classList.add('k-sheet', 'k-clue');
      b.querySelectorAll('[data-bt]').forEach(x => x.onclick = () => { bookTab = x.dataset.bt; N.openBook(); });
    }, true);
  };
})();
