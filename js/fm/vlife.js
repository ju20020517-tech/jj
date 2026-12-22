// =========================================================
// 주민 행동 · 반응 (8가지)
//  1) 먼저 다가오기   2) 약속 기억   3) 선물 다시 쓰기(입기 · 방에 두기)   4) 소문 반응
//  5) 둘이 같이 다니기 6) 날씨 반응(우산 · 별 보기)   7) 작은 사건(넘어짐 · 물건 · 고양이)   8) 기분 표현(혼자 앉기 · 서성이기 → 상담)
// 모든 연출은 Sim.scene(짧은 장면)과 일정 슬롯(FM.Schedule)만 써서 기존 흐름을 해치지 않음
// =========================================================
(function () {
  const FM = window.FM, Sim = FM.Sim, Soc = FM.Soc, W = FM.Will, Sch = FM.Schedule;
  if (!Sim || !Soc || !Sch) return;
  const P = 'P';
  const S = () => Sim.get();
  const day = () => Sim.time.day(), hour = () => Sim.time.hour();
  const rnd = (a, b) => a + Math.random() * (b - a), chance = p => Math.random() < p;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const sty = (v, t) => (W && W.sty ? W.sty(v, t) : t);
  const toast = t => { try { FM.UI && FM.UI.toast && FM.UI.toast(t); } catch (e) { /* */ } };
  const remember = (v, k, t, x) => { try { W && W.remember && W.remember(v, k, t, x); } catch (e) { /* */ } };
  const pl = () => S().player;
  const byId = id => Sim.byId(id);
  const rel = (a, b) => Soc.rel(a, b) || {};
  const fp = v => rel(v.id, P).friendship_point || 0;
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const lover = v => Soc.partnerOf(v.id) === P;
  const st = () => { const s = S(); return s.vlife || (s.vlife = { greet: {}, promises: [], deeds: [], pairs: { d: 0, list: [] }, mood: {}, gossipN: { d: 0, n: 0 }, lastPartner: null }); };
  const adults = () => S().villagers.filter(v => !v.child && !v.staff && !v.visitor && !v.gone);
  const asleep = v => (v.act && /sleep|nap/.test(v.act.id || '')) || v.state === 'SLEEP';
  const onDuty = v => !!(FM.JobInt && FM.JobInt.onDuty && FM.JobInt.onDuty(v));
  const free = v => v && !v.sceneId && !v.talkingToPlayer && !asleep(v) && !onDuty(v) && !(v.status && v.status.hospital);
  const talkingNow = () => { const d = document.getElementById('dialog'); return d && !d.hidden; };
  const sameLoc = (v, p) => v.loc === p.loc;
  const scene = def => { try { return Sim.scene(def); } catch (e) { console.error('vlife scene', e); return null; } };

  // ---------------------------------------------------------
  // 1) 먼저 다가오기 — 친밀도에 따라 손 흔들기 → 걸어와 인사 → 달려와 반기기
  // ---------------------------------------------------------
  const GREET = {
    wave: ['안녕~', '어, 왔네!', '좋은 하루!', '오늘 날씨 좋다!'],
    come: ['여기서 다 보네! 뭐 해?', '마침 보고 싶었는데!', '같이 좀 걸을래?', '오늘 뭐 했어?'],
    run: ['찾았다! 어디 갔었어~', '보고 싶었어!', '오늘 하루 어땠어? 다 말해 줘!', '헤헤, 또 만났네!'],
  };
  function greet(now) {
    const p = pl(); if (!p || talkingNow()) return;
    const g = st().greet; if ((g._t || 0) > now) return;
    const d = day();
    const cand = adults().filter(v => free(v) && sameLoc(v, p) && dist(v, p) < 14 && dist(v, p) > 2.2 && fp(v) >= 30 && g[v.id] !== d && !(v.vlSulk >= d - 1));
    if (!cand.length) return;
    const v = cand.sort((a, b) => fp(b) - fp(a))[0];
    g[v.id] = d; g._t = now + rnd(25, 45);
    const f = fp(v), L = lover(v);
    if (f < 55 && !L) {
      scene({ title: '인사', actors: { A: v }, steps: [{ face: 'A', at: P }, { pose: 'A', p: 'wave', t: 0.1 }, { emote: 'A', e: '👋', t: 2 }, { say: 'A', text: sty(v, pick(GREET.wave)), t: 2.6 }] });
    } else if (f < 80 && !L) {
      scene({ title: '인사', actors: { A: v }, steps: [{ emote: 'A', e: '❗', t: 1.2 }, { go: 'A', to: { actor: P, near: 1.4 }, max: 14 }, { face: 'A', at: P }, { pose: 'A', p: 'talk', t: 0.1 }, { say: 'A', text: sty(v, pick(GREET.come)), t: 3 }] });
    } else {
      scene({ title: '반가움', actors: { A: v }, steps: [{ emote: 'A', e: L ? '💗' : '❗', t: 1.2 }, { go: 'A', to: { actor: P, near: 1.1 }, run: true, max: 14 }, { face: 'A', at: P }, { pose: 'A', p: 'cheer', t: 0.1 }, { emote: 'A', e: L ? '🥰' : '😆', t: 2 }, { say: 'A', text: sty(v, L ? pick(['자기야! 여기 있었구나!', '보고 싶었어… 진짜로.', '헤헤, 오늘 같이 있자!']) : pick(GREET.run)), t: 3.2 }] });
    }
  }

  // ---------------------------------------------------------
  // 2) 약속 기억 — 이야기하기 ▸ 📅 약속 잡기 → 그 시간에 그 장소로 감. 오면 기뻐하고, 안 오면 서운해함
  // ---------------------------------------------------------
  const PLACES = [['park', '센트럴 파크'], ['beach', '해수욕장'], ['cliff', '노을 절벽'], ['ferry', '선착장']].filter(([k]) => FM.MAP && FM.MAP.P[k]);
  const slotFor = (place, from, to, name) => { const o = (Sch.OUT || []).find(x => x[0] === place); return { from, to, place, name: name || (o ? o[3] : place), inside: false, acts: (o && o[6]) || ['look_around', 'sit_bench'], promise: true }; };
  const putSlot = (v, s) => {
    if (!v.sched) return;
    const keep = [];
    for (const x of v.sched.slots) {
      if (x.to <= s.from - 0.3 || x.from >= s.to) keep.push(x);
      else if (x.from < s.from - 0.9) keep.push(Object.assign({}, x, { to: s.from - 0.3 }));   // 앞부분만 남김
    }
    keep.push(s); keep.sort((a, b) => a.from - b.from); v.sched.slots = keep; v._slot = null;
  };
  const fmtH = h => `${h < 12 ? '오전' : '오후'} ${h % 12 === 0 ? 12 : h % 12}시`;
  const busyAt = (v, h) => { try { return !!(FM.CastJobs && FM.CastJobs.working && FM.CastJobs.working(v, h)); } catch (e) { return false; } };
  function promiseMenu(v) {
    const ps = st().promises.filter(x => x.state === 'set');
    const mine = ps.find(x => x.v === v.id);
    if (mine) { const pn = (PLACES.find(q => q[0] === mine.place) || [, mine.place])[1]; return { text: sty(v, `${mine.day === day() ? '오늘' : '내일'} ${fmtH(mine.h)}, ${pn} 맞지? 안 잊었어!`), options: [{ id: 'chat', label: '↩️ 돌아가기', arg: 'back' }] }; }
    if (ps.length >= 3) return { text: '(약속이 벌써 세 개다. 먼저 지키고 나서 잡자.)', options: [{ id: 'chat', label: '↩️ 돌아가기', arg: 'back' }] };
    const h = hour(), opts = [];
    if (h < 16) opts.push([day(), 18, '오늘 저녁 6시']);
    opts.push([day() + 1, 10, '내일 오전 10시'], [day() + 1, 15, '내일 오후 3시'], [day() + 1, 19, '내일 저녁 7시']);
    return { text: sty(v, '약속? 좋아! 언제 볼까?'), options: opts.map(([d, hh, l]) => ({ id: 'vlPrW', label: `🕒 ${l}`, arg: `${d}|${hh}` })).concat([{ id: 'chat', label: '↩️ 돌아가기', arg: 'back' }]) };
  }
  function promiseWhere(v, arg) {
    return { text: sty(v, '어디서?'), options: PLACES.map(([k, n]) => ({ id: 'vlPrSet', label: `📍 ${n}`, arg: `${arg}|${k}` })).concat([{ id: 'vlPromise', label: '↩️ 다시 고르기' }]) };
  }
  function promiseSet(v, arg) {
    const [d, h, place] = arg.split('|'); const dd = +d, hh = +h;
    if (busyAt(v, hh) || busyAt(v, hh + 1)) return { text: sty(v, `아, 그 시간엔 일하는 중이라… 다른 시간은 어때?`), options: [{ id: 'vlPromise', label: '📅 다른 시간 고르기' }, { id: 'chat', label: '↩️ 돌아가기', arg: 'back' }] };
    const pn = (PLACES.find(q => q[0] === place) || [, place])[1];
    st().promises.push({ v: v.id, place, day: dd, h: hh, state: 'set' });
    if (dd === day() && v.sched && v.sched.day === dd) putSlot(v, slotFor(place, hh, hh + 1.5, `${pn} 약속`));
    remember(v, 'promise', `${pl().name}(이)랑 ${dd === day() ? '오늘' : '내일'} ${fmtH(hh)}에 ${pn}에서 만나기로 했어`);
    toast(`📅 ${v.name}와(과) ${dd === day() ? '오늘' : '내일'} ${fmtH(hh)}, ${pn}에서 만나기로 했어요`);
    return { text: sty(v, `${dd === day() ? '이따' : '내일'} ${fmtH(hh)}, ${pn}! 꼭 와야 해. 기다릴게.`), options: [{ id: 'chat', label: '💬 다른 이야기', arg: 'back' }, { id: 'bye', label: '👋 잘 가' }] };
  }
  // 아침에 일정이 새로 짜일 때 약속을 끼워 넣음
  const oPlan = Sch.plan;
  Sch.plan = function (v) {
    const r = oPlan.apply(this, arguments);
    try {
      const d = v.sched && v.sched.day;
      for (const x of st().promises) if (x.state === 'set' && x.v === v.id && x.day === d) putSlot(v, slotFor(x.place, x.h, x.h + 1.5, `${(PLACES.find(q => q[0] === x.place) || [, x.place])[1]} 약속`));
      for (const x of st().pairs.list) if (x.d === d && x.b === v.id && x.slot) putSlot(v, Object.assign({}, x.slot));
    } catch (e) { console.error('vlife plan', e); }
    return r;
  };
  function promises() {
    const s = st(), p = pl(), d = day(), h = hour();
    for (const x of s.promises) {
      if (x.state !== 'set') continue;
      const v = byId(x.v); if (!v) { x.state = 'gone'; continue; }
      const late = d > x.day || (d === x.day && h >= x.h + 1.5);
      if (d === x.day && h >= x.h - 0.25 && !late && p && sameLoc(v, p) && dist(v, p) < 7 && !v.sceneId) {
        x.state = 'kept';
        Soc.addFriend(v.id, P, 8, 8, '약속을 지킴');
        remember(v, 'promise', `${p.name}(이)랑 한 약속, 진짜 와 줬어`);
        Sim.log && Sim.log('rel', `📅 ${p.name}이(가) ${v.name}와(과)의 약속을 지켰어요`, [v.id, P], 1);
        scene({ title: '약속', actors: { A: v }, steps: [{ face: 'A', at: P }, { pose: 'A', p: 'cheer', t: 0.1 }, { emote: 'A', e: '💗', t: 2 }, { say: 'A', text: sty(v, pick(['진짜 왔네! 헤헤, 기다렸어.', '왔구나! 안 올까 봐 조금 걱정했어.', '딱 맞춰 왔네. 역시!'])), t: 3.4 }] });
      } else if (late) {
        x.state = 'broken';
        Soc.addFriend(v.id, P, -6, -10, '약속을 어김');
        v.vlSulk = day();
        remember(v, 'promise', `${p ? p.name : '그 애'}(이)가 약속 장소에 안 왔어. 한참 기다렸는데`);
        toast(`😢 ${v.name}이(가) 약속 장소에서 한참 기다렸어요…`);
      }
    }
    if (s.promises.length > 30) s.promises = s.promises.filter(x => x.state === 'set').concat(s.promises.filter(x => x.state !== 'set').slice(-10));
  }
  FM.bus.on('hour', h => {
    try {
      for (const x of st().promises) {
        if (x.state !== 'set' || x.day !== day()) continue;
        const v = byId(x.v), pn = (PLACES.find(q => q[0] === x.place) || [, x.place])[1];
        if (v && (h === x.h - 1 || (h === 7 && x.h > 9))) toast(`📅 ${fmtH(x.h)}, ${pn}에서 ${v.name}와(과) 약속이 있어요`);
      }
    } catch (e) { /* */ }
  });

  // ---------------------------------------------------------
  // 3) 선물 다시 쓰기 — 옷 · 소품은 실제로 하고 다니고, 인형 · 꽃 · 초는 그 주민 방에 놓임
  // ---------------------------------------------------------
  const WEAR = { sunglasses: { glasses: 'sun', n: '선글라스' }, necklace: { acc: 'necklace', accColor: 0xfff4ea, n: '목걸이' } };
  const DECOR = { plush: 'plush_bear', claw_plush: 'plush_bear', claw_plush_rare: 'plush_bear', rose: 'vase_flowers', tulip: 'vase_flowers', bouquet: 'vase_flowers', candle: 'candle_stand', crystal: 'crystal_ball' };
  function placeDecor(v, type) {
    const room = S().rooms && S().rooms[v.home], I = FM.INTERIORS && FM.INTERIORS[v.home], F = FM.FURN && FM.FURN[type];
    if (!room || !room.furn || !F) return false;
    if (room.furn.filter(f => f.gift).length >= 4) { const i = room.furn.findIndex(f => f.gift); room.furn.splice(i, 1); }
    const w = (I && I.w) || 8, d = (I && I.d) || 6, hx = w / 2 - 0.6, hz = d / 2 - 0.6;
    const R = f => { const G = FM.FURN[f.type] || { w: 1, d: 1 }; return [f.x - G.w / 2, f.z - G.d / 2, f.x + G.w / 2, f.z + G.d / 2]; };
    const used = room.furn.filter(f => FM.FURN[f.type] && !FM.FURN[f.type].ceiling && FM.FURN[f.type].layer !== 'light' || f.type === 'candle_stand').map(R);
    const door = I && I.door ? [I.door.x - 1, I.door.z - 1.3, I.door.x + 1, I.door.z + 1.3] : [-1, hz - 0.6, 1, hz + 1];
    used.push(door);
    const hit = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
    for (let k = 0; k < 120; k++) {
      // 벽 쪽부터
      const side = k % 4, t = Math.random() * 2 - 1;
      const x = side < 2 ? t * hx : (side === 2 ? -hx : hx), z = side < 2 ? (side === 0 ? -hz : hz) : t * hz;
      const r = [x - F.w / 2 - 0.1, z - F.d / 2 - 0.1, x + F.w / 2 + 0.1, z + F.d / 2 + 0.1];
      if (!used.some(u => hit(u, r))) { room.furn.push({ type, x: +x.toFixed(2), z: +z.toFixed(2), rot: side === 0 ? 0 : side === 1 ? 180 : side === 2 ? 90 : 270, gift: P, giftDay: day() }); return true; }
    }
    return false;
  }
  const oGift = Soc.playerGift;
  Soc.playerGift = function (v, itemId) {
    const inv = pl() && pl().inv, n0 = inv ? inv[itemId] || 0 : 0;
    const r = oGift.apply(this, arguments);
    try {
      if (!v || !itemId || !inv || (inv[itemId] || 0) >= n0) return r;   // 실제로 건넨 경우만
      const it = (FM.D.ITEMS || {})[itemId] || {};
      if (WEAR[itemId]) {
        v.giftWear = Object.assign({}, v.giftWear || {}, WEAR[itemId], { k: itemId, d: day() });
        v.giftTalk = sty(v, pick([`네가 준 ${WEAR[itemId].n}, 오늘도 하고 나왔어. 어울려?`, `이 ${WEAR[itemId].n}? 너한테 받은 거야. 자랑하고 다니는 중!`]));
      } else if (DECOR[itemId] && fp(v) >= 25 && placeDecor(v, DECOR[itemId])) {
        v.giftTalk = sty(v, pick([`네가 준 ${it.name || '선물'}, 방에 잘 보이는 데 뒀어. 볼 때마다 생각나.`, `${it.name || '선물'}? 침대 옆에 뒀지! 놀러 오면 보여 줄게.`]));
      }
    } catch (e) { console.error('vlife gift', e); }
    return r;
  };

  // ---------------------------------------------------------
  // 4) 소문 반응 — 내가 한 일(이간질 · 폭로 · 연애 · 화해)을 근처 주민 둘이 수군댐
  // ---------------------------------------------------------
  const BAD = ['badmouth', 'sabotage', 'faction', 'expose', 'breakup', 'affair', 'triangle', 'enemy'], GOOD = ['praise', 'reconcile', 'recon2', 'introduce', 'bestie', 'matchmake'];
  const deed = (k, about) => { const s = st(); s.deeds.push({ k, about, d: day() }); if (s.deeds.length > 12) s.deeds.shift(); };
  const GOSSIP = {
    bad: [['들었어? {p}이(가) {a} 얘길 이상하게 하고 다닌대.', '…진짜? 조심해야겠다.'], ['{p} 말이야, 사람 사이 갈라놓는 거 좋아한대.', '헐… 나도 뭐 들은 거 있나?']],
    love: [['{p}이(가) {a}(이)랑 사귄대!', '꺄, 어쩐지! 둘이 잘 어울려.'], ['{p}랑 {a}, 어제 같이 걷는 거 봤어.', '진짜? 부럽다…']],
    good: [['{p}이(가) {a} 도와줬대. 착하지?', '응, 나도 들었어.'], ['{p} 덕분에 화해한 사람이 있대.', '오, 좋은 사람이네.']],
    split: [['{p}(이)랑 {a}, 헤어졌대…', '헐. 괜찮으려나.']],
  };
  function gossip(now) {
    const s = st(), p = pl(); if (!p || talkingNow()) return;
    if (s.gossipN.d !== day()) s.gossipN = { d: day(), n: 0, t: 0 };
    if (s.gossipN.n >= 5 || (s.gossipN.t || 0) > now) return;
    const recent = s.deeds.filter(x => day() - x.d <= 2); if (!recent.length) return;
    const near = adults().filter(v => free(v) && !v.moving && sameLoc(v, p) && dist(v, p) < 11 && dist(v, p) > 2.5);
    let pair = null;
    for (let i = 0; i < near.length && !pair; i++) for (let j = i + 1; j < near.length; j++) if (dist(near[i], near[j]) < 4) { pair = [near[i], near[j]]; break; }
    if (!pair) return;
    const x = recent[recent.length - 1], A = pair[0], B = pair[1], ab = byId(x.about);
    const L = pick(GOSSIP[x.k] || GOSSIP.good), fill = t => t.replace('{p}', p.name).replace('{a}', ab ? ab.name : '누구');
    s.gossipN.n++; s.gossipN.t = now + rnd(40, 70);
    const look = x.k === 'bad' ? '😒' : x.k === 'love' ? '😏' : x.k === 'split' ? '😢' : '😊';
    scene({ title: '수군수군', actors: { A, B }, steps: [{ face: 'A', at: 'B' }, { face: 'B', at: 'A' }, { emote: 'A', e: '🤫', t: 1 }, { say: 'A', text: sty(A, fill(L[0])), t: 3 }, { emote: 'B', e: x.k === 'bad' ? '😲' : '👀', t: 1.2 }, { say: 'B', text: sty(B, fill(L[1])), t: 2.6 }, { par: [{ face: 'A', at: P }, { face: 'B', at: P }] }, { par: [{ emote: 'A', e: look, t: 2 }, { emote: 'B', e: '👀', t: 2 }] }] });
    if (x.k === 'bad') { Soc.addFriend(A.id, P, -1, -3, '나쁜 소문'); Soc.addFriend(B.id, P, -1, -3, '나쁜 소문'); }
    if (x.k === 'good') { Soc.addFriend(A.id, P, 1, 2, '좋은 소문'); Soc.addFriend(B.id, P, 1, 2, '좋은 소문'); }
  }
  function watchPartner() {
    const s = st(), pt = Soc.partnerOf(P) || null;
    if (pt !== s.lastPartner) { if (pt) deed('love', pt); else if (s.lastPartner) deed('split', s.lastPartner); s.lastPartner = pt; }
  }

  // ---------------------------------------------------------
  // 5) 둘이 같이 다니기 — 연인 · 절친 · 아주 친한 사이가 만나서 같은 곳으로 함께 감
  // ---------------------------------------------------------
  function pairsToday() {
    const s = st(); if (s.pairs.d === day()) return; s.pairs = { d: day(), list: [] };
    const vs = adults(), seen = new Set(), list = [];
    for (const a of vs) {
      if (seen.has(a.id)) continue;
      const pt = Soc.partnerOf(a.id);
      let b = pt && pt !== P ? byId(pt) : null;
      if (!b) { const bf = vs.filter(o => o.id !== a.id && !seen.has(o.id) && (rel(a.id, o.id).bond === 'BESTIE' || ((rel(a.id, o.id).friendship_point || 0) >= 70 && (rel(o.id, a.id).friendship_point || 0) >= 70))); b = bf.length ? pick(bf) : null; }
      if (!b || seen.has(b.id) || b.gone || b.child) continue;
      if (!chance(pt ? 0.75 : 0.45)) continue;
      seen.add(a.id); seen.add(b.id); list.push({ d: day(), a: a.id, b: b.id, lover: !!pt, slot: null, started: false });
      if (list.length >= 6) break;
    }
    s.pairs.list = list;
  }
  function pairs() {
    pairsToday();
    const h = hour();
    for (const x of st().pairs.list) {
      const a = byId(x.a), b = byId(x.b); if (!a || !b) continue;
      if (!x.slot) {
        if (!a.sched || a.sched.day !== day() || !b.sched || b.sched.day !== day()) continue;
        const pd = k => { const q = FM.MAP.P[k], d = q && (q.door || [q.x, q.z]); return d ? Math.hypot(d[0] - a.x, d[1] - a.z) : 999; };
        let s = a.sched.slots.find(q => q.from >= h + 0.6 && !q.promise && pd(q.place) < 70 && Sch.LEISURE && Sch.LEISURE.has && Sch.LEISURE.has(q.place) && !busyAt(b, q.from) && !busyAt(b, Math.min(23, q.to - 0.1)))
          || a.sched.slots.find(q => q.from >= h + 0.6 && !q.promise && pd(q.place) < 70 && !busyAt(b, q.from) && !busyAt(b, Math.min(23, q.to - 0.1)));
        if (!s) {   // 둘 다 쉬는 저녁 시간에 산책 일정을 새로 만듦
          let t = Math.max(Math.ceil(h + 1), 17);
          while (t < 21 && (busyAt(a, t) || busyAt(b, t) || busyAt(a, t + 1) || busyAt(b, t + 1))) t++;
          if (t >= 21 || !PLACES.length) { x.slot = 'none'; continue; }
          const pk = PLACES.slice().sort((m, n) => pd(m[0]) - pd(n[0]))[0]; s = slotFor(pk[0], t, t + 1.5, `${pk[1]} 산책`); delete s.promise; putSlot(a, Object.assign({}, s));
        }
        x.slot = Object.assign({}, s, { name: s.name, pair: true }); putSlot(b, Object.assign({}, x.slot));
      }
      if (x.slot === 'none' || x.started) continue;
      // 둘 다 그 장소에 오면: 만나서 인사 → 나란히 걸으며 한 바퀴 → 마주 보고 수다
      if (h >= x.slot.from - 0.2 && h < x.slot.to - 0.3 && free(a) && free(b) && a.loc === 'island' && b.loc === 'island' && dist(a, b) < 16) {
        x.started = true;
        const line = x.lover ? pick(['왔어? 보고 싶었어.', '오늘은 천천히 걷자.', '손, 줘.']) : pick(['왔냐! 좀 걷자.', '여기 사람 많다~', '오늘 뭐 했어?']);
        const pts = [0, 1, 2].map(i => { const ang = Math.random() * 6.28, r = rnd(3, 7); return { dx: Math.sin(ang) * r, dz: Math.cos(ang) * r }; });
        const steps = [{ go: 'B', to: { actor: a.id, near: 1.0 }, max: 20 }, { par: [{ face: 'A', at: 'B' }, { face: 'B', at: 'A' }] },
          { emote: 'A', e: x.lover ? '💕' : '😄', t: 1.4 }, { say: 'B', text: sty(b, line), t: 2.6 },
          { do: () => { if (x.lover) { a.hand = b.id; b.hand = a.id; } } }];
        for (const q of pts) steps.push({ par: [{ go: 'A', to: { place: x.slot.place, dx: q.dx, dz: q.dz }, slow: true, max: 18 }, { go: 'B', to: { place: x.slot.place, dx: q.dx + 0.9, dz: q.dz }, slow: true, max: 18 }] });
        steps.push({ do: () => { a.hand = null; b.hand = null; } }, { par: [{ face: 'A', at: 'B' }, { face: 'B', at: 'A' }] },
          { par: [{ pose: 'A', p: 'chatter', t: 0.1 }, { pose: 'B', p: 'chatter', t: 0.1 }] }, { say: 'A', text: sty(a, x.lover ? pick(['…다음에 또 같이 오자.', '오늘 좋았다.']) : pick(['아 웃겨 ㅋㅋ', '그래서 걔가 뭐랬는데?'])), t: 2.6 }, { wait: 8 });
        scene({ title: x.lover ? '데이트 산책' : '같이 걷기', actors: { A: a, B: b }, steps, onEnd: () => { a.hand = null; b.hand = null; Soc.addFriend(a.id, b.id, 3, 2, '같이 다님'); } });
      }
    }
  }

  // ---------------------------------------------------------
  // 6) 날씨 반응 — 비: 몇 명은 뛰어감 / 맑은 밤: 멈춰서 별 보기
  // ---------------------------------------------------------
  const hsh = s => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };
  function weather(now) {
    const w = S().weather && S().weather.type, wet = w === 'rain' || w === 'storm' || w === 'snow';
    for (const v of S().villagers) {
      if (v.umb) v.umb = null;   // 예전 저장의 우산 지우기
      if (v.child && v.child.stage === 'BABY') continue;
      const cover = wet && v.loc === 'island' && hsh(v.id) % 5 === 0;
      v.rainCover = cover || null;
      if (cover && v.moving && !v.sceneId) { v.run = true; if (chance(0.01)) Sim.emote(v, '💦', 1.6); }
    }
    // 맑은 밤 별 보기
    const h = hour(), p = pl();
    if (w === 'sunny' && (h >= 20.5 || h < 1.5) && p && p.loc === 'island') {
      const s = st(); if ((s.starT || 0) > now) return;
      const v = adults().find(v => free(v) && v.loc === 'island' && dist(v, p) < 22 && !v.moving && !(s.star || {})[v.id]);
      if (!v) return;
      s.starT = now + rnd(12, 25); s.star = s.star && s.star.d === day() ? s.star : { d: day() }; s.star[v.id] = 1;
      scene({ title: '별 보기', actors: { A: v }, steps: [{ pose: 'A', p: 'lookUp', t: 0.1 }, { emote: 'A', e: '🌟', t: 2.4 }, { say: 'A', text: sty(v, pick(['와… 오늘 별 진짜 많다.', '저기, 별똥별!', '…이런 밤엔 아무 생각 안 나서 좋아.', '저 별 이름 뭐였더라.'])), t: 3.2 }, { wait: 5 }] });
    }
  }

  // ---------------------------------------------------------
  // 7) 작은 사건 — 넘어짐 · 물건 떨어뜨림 · 고양이 쫓기. 도와주면 친해짐
  // ---------------------------------------------------------
  const INC = {
    trip: { e: '💫', say: ['아야…!', '으앗, 돌부리…', '아 진짜, 창피해…'], pose: 'rubKnee', opt: '🤲 괜찮아? 일으켜 주기', thx: ['고마워… 아무도 못 봤지?', '헤헤, 덕분에 살았다.', '…방금 건 못 본 걸로 해 줘.'] },
    drop: { e: '❓', say: ['어? 어디 갔지…', '분명 주머니에 있었는데…', '방금 뭐 떨어졌지?'], pose: 'search', opt: '🔍 같이 찾아 주기', thx: ['찾았다! 고마워, 진짜로.', '와, 눈 좋다! 덕분에 찾았어.', '휴… 큰일 날 뻔했어.'] },
    cat: { e: '🐱', say: ['어, 고양이다!', '냥이야, 이리 와~', '잠깐만, 쟤 너무 귀여워!'], pose: 'crouch', opt: '🐱 같이 쓰다듬기', thx: ['봤어? 골골송 부른다!', '얘 이름 지어 줄까?', '헤헤, 같이 보니까 더 귀엽다.'] },
  };
  const AN = () => FM.Animals;
  function incident(now) {
    const s = st(), p = pl(); if (!p || p.loc !== 'island' || talkingNow()) return;
    if ((s.incT || 0) > now) return;
    s.incT = now + rnd(35, 70);
    const v = adults().find(v => free(v) && v.moving && v.loc === 'island' && dist(v, p) < 16 && dist(v, p) > 3); if (!v) return;
    const cat = AN() && AN().near(v.x, v.z, 14, 'cat');
    const ks = ['trip', 'drop'].concat(cat ? ['cat', 'cat'] : []);
    const k = pick(ks), I = INC[k];
    v.incident = { k, until: S().realT + 30 };
    let steps;
    if (k === 'trip') {
      steps = [{ pose: 'A', p: 'trip', t: 0.1 }, { wait: 0.5 }, { emote: 'A', e: I.e, t: 1.4 }, { wait: 1.8 }, { say: 'A', text: sty(v, pick(I.say)), t: 2.6 }, { pose: 'A', p: 'rubKnee', t: 0.1 }, { wait: 10 }];
    } else if (k === 'drop') {
      const o = AN() && AN().drop(v.x, v.z, v.ry || 0); v.incident.obj = o;
      const ox = o ? o.x1 : v.x, oz = o ? o.z1 : v.z;
      steps = [{ emote: 'A', e: I.e, t: 1.4 }, { say: 'A', text: sty(v, pick(I.say)), t: 2.4 }, { pose: 'A', p: 'search', t: 0.1 }, { wait: 9 },
        { go: 'A', to: { loc: 'island', x: ox, z: oz }, max: 6 }, { pose: 'A', p: 'pickUp', t: 0.1 }, { wait: 0.9 }, { do: () => { if (o) AN().pickUp(o); } }, { emote: 'A', e: '😮‍💨', t: 1.4 }, { wait: 1 }];
    } else {
      const c = cat; v.incident.cat = c;
      const ang = Math.atan2(v.x - c.x, v.z - c.z);
      AN().hold(c, { sec: 22, pose: 'sit', x: c.x, z: c.z, face: v });
      steps = [{ emote: 'A', e: I.e, t: 1.4 }, { say: 'A', text: sty(v, pick(I.say)), t: 2.2 }, { go: 'A', to: { loc: 'island', x: c.x + Math.sin(ang) * 0.75, z: c.z + Math.cos(ang) * 0.75 }, run: true, max: 10 },
        { face: 'A', at: { x: c.x, z: c.z } }, { pose: 'A', p: 'pet', t: 0.1 }, { do: () => AN().purr(c, 9) }, { wait: 10 }];
    }
    scene({ title: '작은 사건', actors: { A: v }, steps, onEnd: () => {
      if (v.incident && v.incident.k === k) v.incident.until = Math.min(v.incident.until, S().realT + 6);
      if (k === 'cat' && cat) AN().release(cat);
      if (k === 'drop' && v.incident && v.incident.obj) { AN().pickUp(v.incident.obj); }
    } });
  }

  // ---------------------------------------------------------
  // 7-2) 동물과 주민 — 쉬고 있는 주민이 근처 고양이 · 강아지를 쓰다듬거나 공을 던져 줌
  // ---------------------------------------------------------
  const PET_LINE = { cat: ['어머, 너 또 왔구나.', '쉿… 자는 거 깨우지 말자.', '오늘은 만지게 해 주는 거야?', '골골송 들린다~'], dog: ['옳지 옳지, 착하다!', '누가 이렇게 귀여워?', '자, 가져와!', '꼬리 봐, 헬리콥터야 ㅋㅋ'] };
  function animalsLife(now) {
    const s = st(), p = pl(); if (!AN() || !p || p.loc !== 'island') return;
    if ((s.anT || 0) > now) return; s.anT = now + rnd(14, 28);
    const list = AN().list().filter(a => !a.hold && Math.hypot(a.x - p.x, a.z - p.z) < 28);
    for (const a of list.sort(() => Math.random() - 0.5)) {
      // 아이와 자기 반려동물
      if (a.owner) {
        const K = byId(a.owner); if (!K || K.loc !== 'island' || K.sceneId || K.moving || asleep(K)) continue;
        AN().hold(a, { sec: 8, pose: a.kind === 'dog' ? 'sit' : 'lie', face: K }); AN().purr(a, 6);
        scene({ title: '반려동물', actors: { A: K }, steps: [{ face: 'A', at: { x: a.x, z: a.z } }, { pose: 'A', p: 'pet', t: 0.1 }, { say: 'A', text: pick([`${a.name}, 착하지~`, `${a.name}아, 사랑해!`, `${a.name}! 이리 와!`]), t: 2.4 }, { wait: 4 }], onEnd: () => AN().release(a) });
        return;
      }
      const v = adults().find(v => free(v) && !v.moving && v.loc === 'island' && !(v.act && (v.act.seatH || v.act.lie)) && v.state !== 'SIT_REST' && dist(v, a) < 9);
      if (!v) continue;
      const ang = Math.atan2(v.x - a.x, v.z - a.z), dog = a.kind === 'dog';
      AN().hold(a, { sec: 20, pose: dog ? 'sit' : (chance(0.4) ? 'lie' : 'sit'), x: a.x, z: a.z, face: v });
      const play = dog && chance(0.4);
      const steps = [{ emote: 'A', e: dog ? '🐶' : '🐱', t: 1.2 }, { go: 'A', to: { loc: 'island', x: a.x + Math.sin(ang) * 0.8, z: a.z + Math.cos(ang) * 0.8 }, max: 10 }, { face: 'A', at: { x: a.x, z: a.z } }];
      if (play) steps.push({ pose: 'A', p: 'throwBall', t: 0.1 }, { say: 'A', text: sty(v, '자, 가져와!'), t: 2 }, { do: () => { const r = rnd(3, 5), b = Math.random() * 6.28; a.hold = Object.assign({}, a.hold, { x: a.x + Math.sin(b) * r, z: a.z + Math.cos(b) * r }); a.fast = true; } }, { wait: 2.2 }, { do: () => { a.hold = Object.assign({}, a.hold, { x: v.x - Math.sin(ang) * 0.8, z: v.z - Math.cos(ang) * 0.8 }); a.fast = true; AN().purr(a, 3); } }, { wait: 2.5 });
      else steps.push({ pose: 'A', p: chance(0.3) ? 'feed' : 'pet', t: 0.1 }, { do: () => AN().purr(a, 6) }, { emote: 'A', e: '🥰', t: 1.6 }, { say: 'A', text: sty(v, pick(PET_LINE[a.kind])), t: 2.6 }, { wait: 3 });
      scene({ title: dog ? '강아지랑' : '고양이랑', actors: { A: v }, steps, onEnd: () => AN().release(a) });
      return;
    }
  }

  // ---------------------------------------------------------
  // 8) 기분 표현 — 우울하면 혼자 앉아 있고, 화나면 바닷가를 서성임 → 말 걸면 상담
  // ---------------------------------------------------------
  const gloomOn = v => { try { const s = S().gloom; return !!(s && s[v.id] && s[v.id].ph); } catch (e) { return false; } };
  function mood(now) {
    const s = st(); if ((s.moodT || 0) > now) return; s.moodT = now + rnd(20, 40);
    const h = hour(); if (h < 8 || h > 21) return;
    const busy = adults().filter(v => v.moodOut && S().realT < v.moodOut.until).length; if (busy >= 2) return;
    const v = adults().find(v => free(v) && !gloomOn(v) && s.mood[v.id] !== day() && ((v.depression || 0) >= 40 || (v.stress || 0) >= 70) && !(v.moodOut && S().realT < v.moodOut.until));
    if (!v) return;
    s.mood[v.id] = day();
    const sad = (v.depression || 0) >= 40;
    v.moodOut = { k: sad ? 'sad' : 'angry', until: S().realT + 75 };
    const steps = sad
      ? [{ go: 'A', to: { place: chance(0.5) ? 'beach' : 'park', spot: 'bench' }, slow: true, max: 70 }, { pose: 'A', p: 'sadSit', t: 0.1 }, { emote: 'A', e: '😔', t: 3 }, { wait: 20 }, { emote: 'A', e: '💭', t: 3 }, { wait: 25 }]
      : [{ go: 'A', to: { place: 'beach', spot: 'sea' }, max: 70 }, { emote: 'A', e: '😤', t: 2 }];
    if (!sad) { for (let i = 0; i < 5; i++) steps.push({ go: 'A', to: { place: 'beach', spot: 'sea', dx: i % 2 ? 2.5 : -2.5 }, max: 12 }, { emote: 'A', e: i % 2 ? '💢' : '😤', t: 1.6 }, { wait: 3 }); }
    scene({ title: sad ? '혼자 있고 싶은 날' : '속상한 날', actors: { A: v }, steps, onEnd: () => { if (v.moodOut) v.moodOut.until = Math.min(v.moodOut.until, S().realT + 20); } });
  }
  const COUNSEL = {
    sad: { open: ['…그냥, 요즘 좀 그래. 이유는 나도 잘 모르겠어.', '아무 일 없어. …아니, 사실 좀 있어.', '혼자 있고 싶었는데… 막상 와 주니까 좋네.'],
      opts: [['stay', '🫂 말없이 옆에 있어 주기'], ['cheer', '💪 "기운 내! 너답지 않아"'], ['walk', '🚶 "같이 좀 걸을래?"']] },
    angry: { open: ['…지금 말 걸면 화풀이할 것 같아.', '아 진짜, 다 짜증 나.', '아무것도 묻지 마. …아니, 들어 줄래?'],
      opts: [['listen', '👂 "다 말해 봐, 들을게"'], ['calm', '🍵 "일단 따뜻한 거 마시자"'], ['joke', '😜 장난으로 풀어 주기']] },
  };
  const warm = v => { const k = v.keys || {}; return ['WARM', 'ROMANTIC', 'GENTLE', 'KIND', 'SHY', 'INTROVERT'].some(x => Object.values(k).includes(x)); };
  const loud = v => { const k = v.keys || {}; return ['EXTROVERT', 'ATHLETIC', 'FUN', 'TOMBOY', 'LOUD', 'PASSIONATE'].some(x => Object.values(k).includes(x)); };
  function counsel(v, how) {
    const k = v.moodOut ? v.moodOut.k : 'sad';
    let good;
    if (how === 'stay' || how === 'listen') good = true;
    else if (how === 'cheer' || how === 'joke') good = loud(v);
    else good = warm(v) || chance(0.6);
    const back = [{ id: 'chat', label: '💬 다른 이야기', arg: 'back' }, { id: 'bye', label: '👋 잘 가' }];
    if (v.sceneId) { try { const sc = { id: v.sceneId }; Sim.endScene && Sim.endScene((Sim.scenes || []).find(x => x.id === sc.id)); } catch (e) { /* */ } }
    v.moodOut = null;
    if (good) {
      v.depression = Math.max(0, (v.depression || 0) - (k === 'sad' ? 18 : 6)); v.stress = Math.max(0, (v.stress || 0) - (k === 'angry' ? 25 : 8));
      Soc.addFriend(v.id, P, 8, 10, '힘들 때 곁에 있어 줌'); remember(v, 'comfort', `힘들 때 ${pl().name}이(가) 곁에 있어 줬어`);
      return { text: sty(v, pick(k === 'sad' ? ['…고마워. 조금은 가벼워졌어.', '이상하다. 아무 말 안 했는데 괜찮아졌어.', '응… 내일은 좀 나을 것 같아.'] : ['…후. 들어 줘서 고마워. 좀 풀렸어.', '미안, 너한테까지 날 세워서.', '그래, 별것도 아닌 일이었네.'])), options: back };
    }
    v.stress = Math.min(100, (v.stress || 0) + 4); Soc.addFriend(v.id, P, -2, 0, '서툰 위로');
    return { text: sty(v, pick(['…지금 그런 말 듣고 싶은 게 아니었어.', '응… 알았어. 그만 가 봐.', '…너는 모르잖아.'])), options: back };
  }

  // ---------------------------------------------------------
  // 대화: 사건 돕기 · 상담 · 약속 · 선물 자랑 · 약속 어긴 다음 날
  // ---------------------------------------------------------
  const oOpts = Soc.talkOptions;
  Soc.talkOptions = function (v) {
    const out = oOpts.apply(this, arguments) || [];
    try {
      if (!v || v.child || out.some(o => o.id === 'wake')) return out;
      const now = S().realT;
      if (v.incident && now < v.incident.until) out.unshift({ id: 'vlHelp', label: INC[v.incident.k].opt });
      if (v.moodOut && now < v.moodOut.until) out.unshift({ id: 'vlMood', label: v.moodOut.k === 'sad' ? '🫂 무슨 일 있어?' : '🫂 왜 그렇게 화났어?' });
    } catch (e) { /* */ }
    return out;
  };
  const oTalk = Soc.playerTalk;
  Soc.playerTalk = function (v) {
    const r = oTalk.apply(this, arguments);
    try {
      if (!v || !r || r.close) return r;
      if (v.vlSulk >= day() - 1 && !v.vlSulkSaid) { v.vlSulkSaid = true; r.text = sty(v, pick(['…어제 약속. 나 한참 기다렸어.', '왔네. 어제는 왜 안 왔어? …됐어, 이유 안 물을게.', '약속, 잊은 거지? 난 기다렸는데.'])); }
      else if (v.giftTalk) { r.text = v.giftTalk; v.giftTalk = null; }
    } catch (e) { /* */ }
    return r;
  };
  const oChoose = Soc.playerChoose;
  Soc.playerChoose = function (v, id, arg) {
    try {
      if (id === 'vlHelp' && v && v.incident) {
        const I = INC[v.incident.k], inc = v.incident; v.incident = null;
        try { if (inc.obj) AN().pickUp(inc.obj); if (inc.cat) { AN().purr(inc.cat, 4); setTimeout(() => AN().release(inc.cat), 4000); } } catch (e) { /* */ }
        Soc.addFriend(v.id, P, 6, 5, '곤란할 때 도와줌'); remember(v, 'help', `${pl().name}이(가) 곤란할 때 도와줬어`);
        if (v.sceneId) { const sc = (Sim.scenes || []).find(x => x.id === v.sceneId); if (sc && Sim.endScene) Sim.endScene(sc); }
        return { text: sty(v, pick(I.thx)), options: [{ id: 'chat', label: '💬 이야기하기' }, { id: 'bye', label: '👋 잘 가' }] };
      }
      if (id === 'vlMood' && v) { const C = COUNSEL[(v.moodOut && v.moodOut.k) || 'sad']; return { text: sty(v, pick(C.open)), options: C.opts.map(([k, l]) => ({ id: 'vlMoodDo', label: l, arg: k })) }; }
      if (id === 'vlMoodDo' && v) return counsel(v, arg);
      if (id === 'vlPromise' && v) return promiseMenu(v);
      if (id === 'vlPrW' && v) return promiseWhere(v, arg);
      if (id === 'vlPrSet' && v) return promiseSet(v, arg);
      if (id === 'indDo' && arg) { const [mode, oid] = String(arg).split('|'); if (BAD.includes(mode)) deed('bad', oid || (v && v.id)); else if (GOOD.includes(mode)) deed('good', v && v.id); }
    } catch (e) { console.error('vlife choose', e); }
    const r = oChoose.apply(this, arguments);
    try {
      // 이야기하기 안에 📅 약속 잡기 (일반 친구부터)
      if (id === 'chat' && v && r && r.options && r.options.some(o => o.id === 'tmInfo') && Soc.stageAtLeast(v.id, P, 'FRIEND') && !r.options.some(o => o.id === 'vlPromise')) {
        const i = r.options.findIndex(o => o.id === 'menu');
        r.options.splice(i < 0 ? r.options.length : i, 0, { id: 'vlPromise', label: '📅 약속 잡기', sub: '시간 · 장소 정해서 만나기' });
      }
    } catch (e) { /* */ }
    return r;
  };

  // ---------------------------------------------------------
  // 일상 몸짓 — 하품 · 머리 긁기 · 시계 보기 · 신발끈 · 돌 차기 · 흥얼거리기 · 날씨 몸짓
  // (기존 행동 고르기에 가끔 섞여 들어감)
  // ---------------------------------------------------------
  const D = FM.D || FM.DATA;
  const MICRO = {
    yawn: { name: '하품', state: 'WATCH_LOOK', pose: 'yawn', emote: '🥱', dur: 3 },
    scratch_head: { name: '머리 긁적', state: 'WATCH_LOOK', pose: 'scratchHead', dur: 3 },
    check_watch: { name: '시계 보기', state: 'WATCH_LOOK', pose: 'checkWatch', emote: '⌚', dur: 3 },
    tie_shoe: { name: '신발끈 묶기', state: 'INTERACT_OBJ', pose: 'tieShoe', emote: '👟', dur: 4 },
    kick_stone: { name: '돌멩이 차기', state: 'WATCH_LOOK', pose: 'kickStone', dur: 5 },
    hum_sway: { name: '흥얼거리기', state: 'WATCH_LOOK', pose: 'hum', emote: '🎵', dur: 6 },
    wave_far: { name: '손 흔들기', state: 'WATCH_LOOK', pose: 'wave', emote: '👋', dur: 2.5 },
    catch_rain: { name: '빗방울 받기', state: 'WATCH_LOOK', pose: 'catchRain', emote: '💧', dur: 4 },
    shake_off: { name: '물기 털기', state: 'WATCH_LOOK', pose: 'shakeOff', emote: '💦', dur: 2.5 },
    hold_hat: { name: '머리 누르기', state: 'WATCH_LOOK', pose: 'holdHat', emote: '🍃', dur: 4 },
    shade_eyes: { name: '햇빛 가리기', state: 'WATCH_LOOK', pose: 'shade', emote: '☀️', dur: 3 },
  };
  if (D && D.ACTIONS) for (const [k, a] of Object.entries(MICRO)) if (!D.ACTIONS[k]) D.ACTIONS[k] = a;
  Sim.actHook = function (v, sp, add, h) {
    if (!D || !D.ACTIONS || (sp && (sp.seat || sp.lie))) return;
    const w = S().weather && S().weather.type, out = v.loc === 'island';
    add('scratch_head', 3); add('check_watch', 2); add('hum_sway', 3); add('kick_stone', 2); add('tie_shoe', 1.5);
    if (h < 10 || h >= 21) add('yawn', 5);
    if (out && (w === 'rain' || w === 'storm')) { add('catch_rain', 5); add('shake_off', 4); }
    if (out && w === 'windy') add('hold_hat', 6);
    if (out && w === 'sunny' && h >= 11 && h < 16) add('shade_eyes', 4);
    if (out && adults().some(o => o !== v && o.loc === v.loc && dist(o, v) < 12 && Soc.stageAtLeast && Soc.stageAtLeast(v.id, o.id, 'FRIEND'))) add('wave_far', 3);
  };

  // ---------------------------------------------------------
  // 루프: 1초마다 (실제 시간)
  // ---------------------------------------------------------
  let acc = 0;
  const oTick = Sim.tick;
  Sim.tick = function (dtR) {
    oTick.apply(this, arguments);
    acc += dtR || 0; if (acc < 1) return; acc = 0;
    const s = S(); if (!s || !s.player || (s.intro && s.intro.s < 3)) return;
    const now = s.realT;
    for (const [name, f] of [['greet', greet], ['promise', promises], ['gossip', gossip], ['partner', watchPartner], ['pairs', pairs], ['weather', weather], ['incident', incident], ['animals', animalsLife], ['mood', mood]]) {
      try { f(now); } catch (e) { console.error('vlife ' + name, e); }
    }
  };
  FM.VLife = { st, greet, promises, gossip, pairs, weather, incident, animalsLife, mood, placeDecor, deed };
})();
