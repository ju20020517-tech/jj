/* =========================================================
 *  ⭐ 직업 상호작용 + 주민 대사 1차 (인사 · 근무 중)
 *   데이터: jobdata1.js · jobdata2.js (FM.JOBDATA)
 *   규칙 (스토리 바이블 「직업 상호작용 규칙」)
 *    · 근무 시간에 근무지에서만 열림. 쉬는 날엔 "오늘은 쉬는 날이에요"
 *    · 코인을 내고 아이템 · 버프 · 정보 · 친밀도를 얻음. 친밀도 70부터 10% 할인
 *    · 친밀도가 높아야 열리는 숨은 메뉴가 있음
 *    · 우울 중간이면 실수가 잦고, 맥스 직전이면 "오늘 휴업"
 *    · 같은 상호작용은 하루 한 번
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM, Sim = FM.Sim, Soc = FM.Soc, D = FM.D;
  const JD = FM.JOBDATA || {};
  if (!Sim || !Soc) return;
  const P = 'P';
  const S = () => Sim.get();
  const pl = () => S().player;
  const day = () => Sim.time.day(), hour = () => Sim.time.hour();
  const pick = a => a[(Math.random() * a.length) | 0];
  const toast = t => FM.bus.emit('toast', FM.josa ? FM.josa(t) : t);
  const fp = v => (Soc.rel(v.id, P).friendship_point || 0);
  const Job = FM.CastJobs;
  const JI = (FM.JobInt = { DATA: JD });
  const itemName = id => (D.ITEMS[id] || {}).name || id;

  // ---------------------------------------------------------
  // 상태
  // ---------------------------------------------------------
  const working = v => !!(Job && Job.working(v));
  function atWork(v) {
    const j = Job && Job.jobOf(v); if (!j) return false;
    if (j.place === 'home') return v.loc === v.home;
    const P0 = FM.MAP.P[j.place]; if (!P0) return false;
    if (P0.interior && v.loc === P0.interior) return true;
    return v.loc === 'island' && Math.hypot(v.x - P0.x, v.z - P0.z) < 18;
  }
  JI.atWork = atWork;
  const onDuty = v => working(v) && atWork(v);
  JI.onDuty = onDuty;
  const closed = v => (v.depression || 0) >= 80;
  // 경제 (설계 「경제」): 직업 상호작용은 하루 수입(약 1,500🪙)의 10~30% 안 · 친밀도 70부터 10% 할인
  //  데이터의 pay(20~250)를 110~460 범위로 펴서 씀
  const base = n => (n > 0 ? Math.round((80 + n * 1.5) / 10) * 10 : 0);
  const price = (v, n) => Math.round(base(n) * (fp(v) >= 70 ? 0.9 : 1));

  // ---------------------------------------------------------
  // 버프: 예절 (하루 동안 플레이어가 얻는 친밀도 +20%)
  // ---------------------------------------------------------
  const buffOn = k => { const b = pl().buffs; return !!(b && b[k] === day()); };
  JI.buffOn = buffOn;
  const oAdd = Soc.addFriend;
  Soc.addFriend = function (a, b, dfp, dtr, why) {
    if (dfp > 0 && (a === P || b === P) && buffOn('manners')) dfp = Math.round(dfp * 1.2 * 10) / 10;
    return oAdd.call(this, a, b, dfp, dtr, why);
  };

  // ---------------------------------------------------------
  // 정보 (힌트)
  // ---------------------------------------------------------
  const V = () => S().villagers.filter(v => !v.child && !v.staff);
  const WEATHER_KO = { sunny: '☀️ 맑음', cloudy: '☁️ 흐림', rain: '🌧️ 비', fog: '🌁 안개', windy: '🌬️ 강한 바람' };
  // 이미 있는 관계 기록만 읽음 (없는 쌍을 새로 만들지 않음)
  const relRO = (a, b) => S().rel[a < b ? a + '|' + b : b + '|' + a] || {};
  const romRO = (a, b) => ((S().dir || {})[a + '>' + b] || {}).romance || 0;
  function pairs(score) {
    const vs = V(), out = [];
    for (let i = 0; i < vs.length; i++) for (let j = i + 1; j < vs.length; j++) { const s = score(vs[i], vs[j]); if (s > 0) out.push([s, vs[i], vs[j]]); }
    return out.sort((x, y) => y[0] - x[0]);
  }
  const HINT = {
    weather: () => { const w = FM.Ev && FM.Ev.peekWeather ? FM.Ev.peekWeather() : null; return w ? `내일은 ${WEATHER_KO[w.type] || w.type}. 틀리면 관제실 책임이다. …아마 안 틀려. 교신 끝.` : '내일 날씨 자료가 아직 안 들어왔다.'; },
    fortune: () => {
      const ch = FM.Note && FM.Note.CHAINS && Object.values(FM.Note.CHAINS).map(d => [d, FM.Note.chainState(d.id)]).find(([d, c]) => !c.done && c.ep > 0);
      if (ch) return `「탑」 카드… 누군가 오래 숨긴 게 무너지려고 해. ${ch[0].title}… 이 단어가 떠올라. …카드가 그러래.`;
      const w = FM.Ev && FM.Ev.peekWeather ? FM.Ev.peekWeather() : null;
      return pick(['「별」 카드. 오늘 선물 하나가 생각보다 큰 마음으로 돌아올 거야. …카드가 그러래.', '「달」 카드. 오늘 들은 소문 하나는 반쯤 거짓말이야. 확인하고 써.', `「태양」 카드. 내일은 ${w && w.type === 'rain' ? '비가 오는데도 ' : ''}좋은 소식이 있어. …아마.`]);
    },
    compat: () => {
      const top = pairs((a, b) => (relRO(a.id, b.id).friendship_point || 0) + romRO(a.id, b.id) * 2)[0];
      return top ? `오늘 카드에 계속 두 이름이 같이 떠. ${top[1].name}, 그리고 ${top[2].name}. 둘 사이에 뭔가 흐르고 있어.` : '…오늘은 카드가 조용해.';
    },
    fate: () => {
      const ps = pairs((a, b) => romRO(a.id, b.id) + romRO(b.id, a.id)).filter(p => p[0] >= 10).slice(0, 2);
      if (!ps.length) return '요즘은 다들 눈이 멀뚱멀뚱해. 아직 아무도 아무 생각 없어. 호호.';
      return ps.map(p => `${p[1].name}이(가) ${p[2].name}을(를) 볼 때 눈이 달라`).join('. 그리고 ') + '. 이건 비밀이야.';
    },
    gloom: () => {
      const g = V().filter(v => (v.depression || 0) >= 50).sort((a, b) => b.depression - a.depression).slice(0, 2);
      return g.length ? `요즘 잠을 못 자는 사람이 있어요. 이름 첫 글자만… ${g.map(v => `「${v.name[0]}」`).join(', ')}. 가 보세요. 괜찮을까요….` : '요즘은 다들 잘 자는 것 같아요. 다행이에요.';
    },
    route: () => {
      const o = pick(V()); const d = FM.Schedule && FM.Schedule.describe ? FM.Schedule.describe(o) : '';
      return `${o.name} 씨는… ${d || '요즘 ' + ((Job && Job.jobOf(o) || {}).where || '섬 여기저기') + '에 자주 들러요'}. (작게) 저한테 들었다고 하지 마세요.`;
    },
    relpic: () => {
      const top = pairs((a, b) => relRO(a.id, b.id).friendship_point || 0)[(Math.random() * 3) | 0];
      if (top) FM.bus.emit('relPhoto', { a: top[1].id, b: top[2].id });
      return top ? `${top[1].name}(이)랑 ${top[2].name}, 둘이 몰래 만나는 거 찍혔어요. 친구인지 그 이상인지는… 사진만으론 몰라요!` : '이번 주는 건진 게 없어요.';
    },
    lost: () => pick(['광장 분수 근처에서 반짝이는 거 봤다는 사람이 있어요.', '도서관 3번 서가 밑에 뭐가 떨어져 있대요.', '해변 푸드트럭 뒤에 누가 놓고 간 가방이 있대요.']),
    rumorFix: () => {
      const n = FM.Note && FM.Note.state(); if (!n) return '';
      const r = Object.keys(n.cards).find(id => FM.Note.CARDS[id] && FM.Note.CARDS[id].rumor && !n.cards[id].ok);
      if (!r) return '근데 지금 정정할 소문이 없네? 섬이 평화롭다. 속보!';
      FM.Note.verify(r);
      return `(「${FM.Note.CARDS[r].title}」 — 봄이가 당사자한테 확인했대요. 수첩의 ❓가 지워졌어요.)`;
    },
    kid: () => {
      const kids = S().villagers.filter(c => c.child && (c.child.parents || []).includes(P));
      if (!kids.length) return '반 아이들 얘기만 해도 하루가 모자라요! 하하. 언젠가 당신 아이도 제 반에 오면 좋겠네요.';
      const k = pick(kids); return `${k.name}요? 오늘 급식에서 당근을 남겼지만 친구 몫까지 챙겼어요. 마음이 큰 아이예요.`;
    },
  };

  // ---------------------------------------------------------
  // 효과 적용 → 결과 한 줄
  // ---------------------------------------------------------
  function giveItem(id, n = 1) { if (!D.ITEMS[id]) return ''; const inv = pl().inv; inv[id] = (inv[id] || 0) + n; return `${itemName(id)} +${n}`; }
  function apply(v, e, half) {
    const out = [];
    const k = half ? 0.5 : 1;
    if (e.item) { const [id, n] = Array.isArray(e.item) ? e.item : [e.item, 1]; const t = giveItem(id, n); if (t) out.push('🎁 ' + t); }
    if (e.item2) { const t = giveItem(e.item2[0], e.item2[1]); if (t) out.push('🎁 ' + t); }
    if (e.st) { const p = pl(); p.stamina = Math.max(0, Math.min(100, (p.stamina || 0) + Math.round(e.st * k))); out.push(`⚡ 체력 ${e.st > 0 ? '+' : ''}${Math.round(e.st * k)}`); }
    if (e.coins) { pl().coins += Math.round(e.coins * k); out.push(`🪙 +${Math.round(e.coins * k)}`); }
    if (e.buff) { const p = pl(); p.buffs = p.buffs || {}; p.buffs[e.buff] = day(); out.push('🎩 오늘 하루 예절 버프 (친밀도 +20%)'); }
    if (e.photo && FM.Photo && FM.Photo.save) { try { FM.Photo.save([pl(), v], e.photo, `${v.name}의 ${e.photo === 'studio' ? '사진' : '순간'}`); out.push('📸 앨범에 사진 저장'); } catch (er) { /* */ } }
    if (e.kid) {
      const kids = S().villagers.filter(c => c.child && (c.child.parents || []).includes(P) && c.loc === pl().loc && Math.hypot(c.x - pl().x, c.z - pl().z) < 12);
      for (const c of kids) { c.child.talent = c.child.talent || {}; c.child.talent[e.kid] = (c.child.talent[e.kid] || 0) + 5; out.push(`🧒 ${c.name} ${e.kid === 'sport' ? '운동' : '미술'} 재능 +5`); }
    }
    if (e.fp) { Soc.addFriend(v.id, P, e.fp * k, e.fp * k * 0.6, '직업 상호작용'); out.push(`💗 친밀도 +${Math.round(e.fp * k * (buffOn('manners') ? 1.2 : 1) * 10) / 10}`); }
    return out;
  }
  const said = (text, extra) => text + (extra ? `\n\n${extra}` : '');

  // ---------------------------------------------------------
  // 대화 메뉴 · 선택
  // ---------------------------------------------------------
  const oOpts = Soc.talkOptions;
  Soc.talkOptions = function (v) {
    const out = oOpts.apply(this, arguments) || [];
    if (!v || v.child || !JD[v.castId] || out.some(o => o.id === 'wake')) return out;
    if (!onDuty(v)) return out;   // 근무 시간에 근무지에 있을 때만 (길에서 만난 꽃집 주인에게 꽃 사기 X)
    const i = out.findIndex(o => o.id === 'gift');
    out.splice(i < 0 ? 1 : i + 1, 0, { id: 'jobInt', label: '⭐ 일하는 곳 이용하기' });
    // 6칸 넘으면: 기타 → 다른 주민 이야기 순으로 뺌
    const core = ['chat', 'gift', 'jobInt', 'noteKnow', 'tmLove', 'bye'];
    while (out.length > 6) { let j = out.findIndex(o => !core.includes(o.id) && o.id !== 'tmOthers' && !/^q[A-Z]/.test(o.id) && o.id !== 'care'); if (j < 0) j = out.findIndex(o => o.id === 'tmOthers'); if (j < 0) break; out.splice(j, 1); }
    return out;
  };
  const back = { id: 'menu', label: '↩️ 돌아가기' };
  const bye = { id: 'bye', label: '👋 잘 가' };
  function menu(v) {
    const d = JD[v.castId];
    if (!working(v)) return { text: '오늘은 쉬는 날이에요. 다음에 와 주세요.', options: [back, bye] };
    if (!atWork(v)) return { text: '지금은 가게에 없어. 일하는 곳으로 와 줘.', options: [back, bye] };
    if (closed(v)) return { text: '(가게 앞에 「오늘 휴업」 팻말이 걸려 있다.) …미안. 오늘은 못 하겠어.', options: [back, bye] };
    const used = v.jobUsed && v.jobUsed.d === day() ? v.jobUsed : {};
    const opts = d.ints.map(t => {
      const lock = t.need && fp(v) < t.need, done = used[t.k] || (t.once && (v.jobOnce || {})[t.k]);
      const cost = t.pay ? ` · 🪙${price(v, t.pay)}` : '';
      return { id: 'jobDo', arg: t.k, label: `${t.l}${cost}${lock ? ' 🔒' : ''}${done ? ' ✔' : ''}`, disabled: !!(lock || done), hint: lock ? `친밀도 ${t.need} 이상` : '오늘은 이미 했어요' };
    });
    return { text: pick(d.w), options: opts.concat([back]) };
  }
  function doInt(v, k) {
    const d = JD[v.castId], t = d && d.ints.find(x => x.k === k); if (!t) return null;
    if (!onDuty(v) || closed(v)) return menu(v);
    if (t.need && fp(v) < t.need) return { text: '…그건 아직이야. 조금 더 친해지면.', options: [back] };
    const cost = price(v, t.pay || 0);
    if (cost && pl().coins < cost) return { text: `코인이 모자라. (🪙${cost} 필요)`, options: [back] };
    if (cost) pl().coins -= cost;
    v.jobUsed = v.jobUsed && v.jobUsed.d === day() ? v.jobUsed : { d: day() }; v.jobUsed[k] = true;
    if (t.once) { v.jobOnce = v.jobOnce || {}; v.jobOnce[k] = true; }
    if (t.guess) return { text: said(t.say, t.guess.q), options: t.guess.opts.map(([g, l]) => ({ id: 'jobGuess', arg: k + '|' + g, label: l })) };
    // 우울 중간: 실수
    const oops = (v.depression || 0) >= 50 && Math.random() < 0.35;
    let text = t.say;
    if (t.hint && HINT[t.hint]) text += ' ' + HINT[t.hint]();
    if (oops) text = '(손이 미끄러졌다) …아. 미안. 오늘 좀 이상하네. ' + text;
    const res = apply(v, t, oops);
    if (cost) res.unshift(`🪙 -${cost}${fp(v) >= 70 ? ' (단골 할인)' : ''}`);
    return { text: said(text, res.join(' · ')), options: [{ id: 'jobInt', label: '⭐ 다른 것도 하기' }, back, bye] };
  }
  function doGuess(v, arg) {
    const [k] = String(arg).split('|');
    const t = (JD[v.castId] || { ints: [] }).ints.find(x => x.k === k); if (!t || !t.guess) return null;
    const g = t.guess, win = Math.random() < g.p, r = win ? g.win : g.lose;
    const res = apply(v, r, false);
    if (t.pay) res.unshift(`🪙 -${price(v, t.pay)}`);
    return { text: said((win ? '✅ ' : '') + r.say, res.join(' · ')), options: [{ id: 'jobInt', label: '⭐ 다른 것도 하기' }, back, bye] };
  }
  const oChoose = Soc.playerChoose;
  Soc.playerChoose = function (v, id, arg) {
    try {
      if (id === 'jobInt' && v && JD[v.castId]) return menu(v);
      if (id === 'jobDo' && v) { const r = doInt(v, arg); if (r) return r; }
      if (id === 'jobGuess' && v) { const r = doGuess(v, arg); if (r) return r; }
    } catch (e) { console.error('jobint', e); }
    return oChoose.apply(this, arguments);
  };

  // ---------------------------------------------------------
  // 주민 대사 1차: 그날 첫 인사 · 근무 중 대사 · 말버릇
  // ---------------------------------------------------------
  const tier = v => { const f = fp(v); return f < 30 ? 0 : f < 65 ? 1 : 2; };
  const slot = () => { const h = hour(); return h >= 5 && h < 11 ? 0 : h >= 11 && h < 18 ? 1 : 2; };
  JI.greet = v => { if (FM.Lines2 && FM.Lines2.greet) { const g = FM.Lines2.greet(v); if (g) return g; } const d = JD[v.castId]; return d && d.g[tier(v)][slot()]; };
  JI.workLine = v => { const d = JD[v.castId]; return d && pick(d.w); };
  const oTalk = Soc.playerTalk;
  Soc.playerTalk = function (v) {
    const r = oTalk.apply(this, arguments);
    try {
      const d = v && JD[v.castId];
      if (!d || !r || !r.options || v.child || v.balloon) return r;
      const ids = r.options.map(o => o.id);
      if (ids.includes('wake') || ids.includes('storyGo') || !(r.norm || ids.includes('menu'))) return r;   // 자는 중 · 스토리 · 특별한 대화는 그대로
      if (v.greetDay !== day()) {
        v.greetDay = day();
        return { text: JI.greet(v), options: r.options, norm: true };
      }
      if (working(v) && Math.random() < 0.5) {
        v.tic = (v.tic || 0) + 1;
        return { text: (FM.Lines2 && FM.Lines2.workLine ? FM.Lines2.workLine(v) : pick(d.w)) + (v.tic % 3 === 0 ? ` …${d.tic}` : ''), options: r.options, norm: true };
      }
    } catch (e) { console.error('lines', e); }
    return r;
  };
  // 근무 중 혼잣말 (근처에 있으면 말풍선으로 들림)
  FM.bus.on('hour', () => {
    try {
      const p = pl(); if (!p) return;
      const near = V().filter(v => JD[v.castId] && working(v) && v.loc === p.loc && Math.hypot(v.x - p.x, v.z - p.z) < 25);
      for (const v of near.slice(0, 2)) if (Math.random() < 0.5) Sim.say(v, FM.Lines2 && FM.Lines2.workLine ? FM.Lines2.workLine(v) : pick(JD[v.castId].w), 4);
    } catch (e) { /* */ }
  });
})();
