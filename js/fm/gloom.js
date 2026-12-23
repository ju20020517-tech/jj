/* =========================================================
 *  🌧️ 우울 v2 (스토리 바이블 「우울」)
 *   · 게이지 0~100 — 주민마다 차는 속도가 다름 (매우 느림 ×0.5 ~ 매우 빠름 ×2)
 *   · 원인: 공통(실연 · 이혼 · 친한 주민이 떠남 · 플레이어가 오래 안 찾아옴 · 혐성이 들킴 · 비밀이 퍼짐)
 *           + 주민마다 개인 원인 (공통보다 2배로 참)
 *   · 내려감: 대화 · 좋아하는 선물 · 같이 밥 · 그 사람만의 「숨 쉴 구멍」 · 무엇보다 「회복 열쇠」
 *   · 50 「중간」 드라마 · 100 「맥스」 드라마 — 아무도 "힘들다"고 말하지 않음 (습관이 멈추거나 이상해짐)
 *   · 맥스 뒤 사흘 안에 열쇠를 건네면 「돌아오는」 드라마 · 놓치면 결과 확정
 *       떠남 — 집이 비고 엽서가 옴 → 「돌아와」 (엽서 속 풍경 세 곳 → 수색 → 찾아냄)
 *       흑화 — 성격이 뒤집혀 모두에게 적대 · 가게 · 대화 막힘 → 「가면 벗기기」 3단계
 *       폭주 — 섬 전체 사건 · 피해가 남고 다른 주민 우울 상승 → 「수습」 (같이 치울 주민 셋 → 화해)
 *   · 플레이어 배우자가 50↑ → 부부 일상이 어두운 버전 · 부모가 맥스 → 아이에게 「엄마/아빠가 이상해」
 *   · 연출: 자해 · 극단 선택은 절대 직접 보여 주지 않음. 가장 어두워도 잠적 → 수색 → 찾아냄
 *           소리가 끊기고 · 색이 빠지고 · 익숙한 물건이 사라지는 것으로
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM, Sim = FM.Sim, Soc = FM.Soc;
  if (!Sim || !Soc || !FM.GLOOM) return;
  const GD = FM.GLOOM;
  const P = 'P';
  const S = () => Sim.get();
  const day = () => Sim.time.day(), hour = () => Sim.time.hour();
  const pick = a => a[(Math.random() * a.length) | 0];
  const chance = p => Math.random() < p;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const key = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
  const byId = id => (id === P ? S().player : Sim.byId(id));
  const fpOf = (a, b) => ((S().rel[key(a, b)] || {}).friendship_point) || 0;
  const toast = t => FM.bus.emit('toast', t);
  const J = t => (FM.josa ? FM.josa(t) : t);
  const tagsOf = v => (FM.Rel ? FM.Rel.tagsOf(v) : []);
  const by = (v, m) => { for (const t of tagsOf(v)) if (m[t]) return m[t]; return m._; };
  const GL = v => (v && GD[v.castId]) || null;
  const adult = v => v && !v.child && v.id !== P && !v.staff && !v.visitor && GL(v);
  const adults = () => S().villagers.filter(adult);
  const byCast = c => S().villagers.find(v => v.castId === c);
  const end = (title, line) => ({ outcome: 'next', endText: [title, line] });
  const KJ = (k, j) => '「' + k + '」' + J(k + j).slice(k.length);   // 「열쇠」 뒤 조사
  const TYPE = { L: '떠남', D: '흑화', R: '폭주' };
  const GM = (FM.Gloom = {});
  GM.MID = 50; GM.MAX = 100; GM.WINDOW = 3; GM.POST_EVERY = 5;

  function st() {
    const s = S(); if (!s) return null;
    const x = s.gloom || (s.gloom = {});
    for (const [k, v] of [['v', {}], ['keys', {}], ['q', []], ['prev', {}], ['seen', {}], ['scar', []]]) if (!x[k]) x[k] = v;
    return x;
  }
  GM.state = st;
  const G = id => { const x = st(); return x.v[id] || (x.v[id] = { ph: 0 }); };
  GM.phase = v => (v && st() && st().v[v.id] ? st().v[v.id].ph : 0);
  GM.locked = v => GM.phase(v) === 3;
  GM.gone = v => !!(v && v.gGone);
  GM.dark = v => !!(v && v.gDark);

  // ---------------------------------------------------------
  // 게이지: 원인 · 속도
  // ---------------------------------------------------------
  function add(v, n, why) {
    if (!adult(v)) return;
    const x = st(), g = GL(v);
    const k = n > 0 ? g.sp : 1;
    v.depression = clamp((v.depression || 0) + n * k, 0, 100);
    x.prev[v.id] = v.depression;
    if (n > 0 && why) { (v.depLog = v.depLog || []).push({ t: S().time, why, n: Math.round(n * k) }); if (v.depLog.length > 8) v.depLog.shift(); }
  }
  GM.add = add;
  // 다른 파일에서 부르는 공통 원인 (혐성이 들킴 · 비밀이 퍼짐 · 친한 주민이 떠남 …)
  GM.cause = (v, n, why) => add(v, n, why);
  // 개인 원인 — 공통보다 2배
  GM.personal = v => { const g = GL(v); if (!g || GM.gone(v)) return; add(v, 16, g.cause); Sim.log('mood', `🌫️ ${v.name} — ${g.cause}`, [v.id], 1); };
  // 주민마다 차는 속도: 지난 한 시간 동안 오른 만큼에 배수를 곱함 (어느 파일에서 올렸든)
  function scale() {
    const x = st();
    for (const v of adults()) {
      const p = x.prev[v.id], d = v.depression || 0;
      if (p != null && d > p) v.depression = clamp(p + (d - p) * GL(v).sp, 0, 100);
      // 해금 순서: 1주차엔 중간(50)까지 안 차고, 2주차엔 맥스(100)까지 안 참 · 오르는 속도도 조금 느리게
      if (p != null && v.depression > p) v.depression = p + (v.depression - p) * 0.75;
      if (day() < 8 && v.depression >= GM.MID) v.depression = GM.MID - 1;
      else if (day() < 15 && v.depression >= 100 && G(v.id).ph < 2) v.depression = 99;
      // 결과가 확정된 동안은 바닥으로 안 내려감
      if (G(v.id).ph === 3 && v.depression < 80) v.depression = 80;
      x.prev[v.id] = v.depression;
    }
  }

  // ---------------------------------------------------------
  // 단계: 0 보통 → 1 중간(50) → 2 맥스(100, 사흘) → 3 확정 (떠남 · 흑화 · 폭주)
  // ---------------------------------------------------------
  function holderOf(v) {
    const g = GL(v), x = G(v.id);
    if (x.hold && byId(x.hold) && !GM.gone(byId(x.hold))) return byId(x.hold);
    let h = g.holder && byCast(g.holder);
    if (!h || h === v || GM.gone(h)) h = adults().filter(o => o !== v && !GM.gone(o) && !GM.dark(o)).sort((a, b) => fpOf(v.id, b.id) - fpOf(v.id, a.id))[0];
    x.hold = h ? h.id : null;
    return h || null;
  }
  GM.holderOf = holderOf;
  function stages() {
    for (const v of adults()) {
      const x = G(v.id), d = v.depression || 0;
      if (x.ph === 0 && d >= GM.MID && !(x.back && day() - x.back < 5)) { x.ph = 1; x.since = day(); holderOf(v); queue('mid', v.id); }
      else if (x.ph === 1 && d >= GM.MAX - 0.5) { x.ph = 2; x.dl = day() + GM.WINDOW; v.status.withdrawn = true; queue('max', v.id, true); }
      else if (x.ph === 1 && d < 30) { x.ph = 0; }
      else if (x.ph === 2 && day() > x.dl) lock(v);
    }
  }
  function lock(v) {
    const g = GL(v), x = G(v.id);
    x.ph = 3; x.type = g.type; x.at = day(); x.mask = 0; x.talk = {}; x.clue = 0; x.help = [];
    v.status.withdrawn = false;
    if (g.type === 'L') leave(v);
    else if (g.type === 'D') { v.gDark = true; addQ(v, '🎭 가면 벗기기', `${v.name}의 얼굴이 달라졌어요. ① 사흘 동안 말 걸기 → ② 「${g.key}」 찾기 → ③ 건네기`); }
    else riot(v);
    queue('lock', v.id, true);
    // 아이에게: 「엄마/아빠가 이상해」
    for (const c of (Soc.childrenOf ? Soc.childrenOf(v.id) : []).filter(c => c.child)) queue('kid', v.id, false, { k: c.id });
  }
  function addQ(v, title, desc) {
    if (!Soc.addQuest) return;
    const q = Soc.addQuest({ type: 'gloom', title, giver: v.id, target: v.id, desc });
    G(v.id).qid = q.id;
  }
  function doneQ(v, ok, msg) {
    const x = G(v.id), q = x.qid && S().quests.find(q => q.id === x.qid);
    if (q && q.state === 'active' && Soc.finishQuest) Soc.finishQuest(q, ok, msg);
    x.qid = null;
  }
  // 돌아옴: 모든 상태 원래대로
  function restore(v, to) {
    const x = G(v.id);
    if (v.gGone) unhide(v);
    v.gDark = false; v.status.withdrawn = false;
    x.ph = 0; x.type = null; x.dl = 0; x.back = day();
    delete st().keys[v.id];
    v.depression = to; st().prev[v.id] = to;
    doneQ(v, true, J(`${v.name}이(가) 돌아왔어요`));
  }
  GM.restore = restore;

  // 떠남: 집이 비고, 엽서가 옴
  const SPOTS = ['lighthouse', 'seacave', 'waterfall', 'observatory', 'breakwater', 'cliff', 'memorial', 'treehouse', 'onsen', 'bridge', 'orchard', 'fishpier'];
  function hide(v) {
    const sc = v.sceneId && Sim.scenes && Sim.scenes.find(s => s.id === v.sceneId);
    if (sc && Sim.endScene) Sim.endScene(sc, true);
    Sim.freeUse && Sim.freeUse(v); Sim.releaseSpot && Sim.releaseSpot(v);
    v.route = null; v.act = null; v.pose = null; v.prop = null; v.moving = false; v.pendingAct = null; v.following = false;
    v.gGone = true; v.away = true;
    v.status.hospital = true; v.status.disease = '섬을 떠남 (행방불명)'; v.status.admitT = 0; v.status.mind = false; v.status.injuryUntil = 0;
    v.loc = 'med_in'; v.x = 0; v.z = 0;
    if (FM.Chars) { FM.Chars.hidden = FM.Chars.hidden || new Set(); FM.Chars.hidden.add(v.id); }
  }
  function unhide(v) {
    v.gGone = false; v.away = false;
    v.status.hospital = false; v.status.disease = null;
    if (FM.Chars && FM.Chars.hidden) FM.Chars.hidden.delete(v.id);
    const MP = FM.MAP && FM.MAP.P, h = MP && (MP.ferry || MP.plaza);
    v.loc = 'island'; v.x = h ? h.x : 0; v.z = h ? h.z + 3 : 0; v.idleT = 0.5;
  }
  function leave(v) {
    hide(v);
    const x = G(v.id); x.post = day() + 1; x.hint = null;
    addQ(v, '📮 돌아와', `${v.name}이(가) 섬을 떠났어요. 엽서 속 풍경을 찾아가 보세요 (세 곳).`);
    // 친한 주민이 떠남 — 공통 원인
    for (const o of adults()) if (o !== v && !GM.gone(o) && fpOf(v.id, o.id) >= 50) add(o, 12, J(`${v.name}이(가) 떠남`));
  }
  function postcard(v) {
    const x = G(v.id);
    const used = x.used || (x.used = []);
    const p = pick(SPOTS.filter(s => !used.includes(s) && FM.MAP.P[s])) || 'lighthouse';
    x.hint = p; used.push(p); x.post = day() + GM.POST_EVERY;
    const nmP = (FM.MAP.P[p] || {}).name || p;
    const scene = { lighthouse: '하얀 등대가 보이는 언덕', seacave: '별이 비치는 동굴 입구', waterfall: '수련이 뜬 폭포 아래', observatory: '별이 쏟아지는 캠핑장', breakwater: '빨간 등대 옆 방파제', cliff: '노을 진 가제보', memorial: '바람 부는 언덕의 정원', treehouse: '나무 위 작은 기지', onsen: '김이 오르는 노천 온천', bridge: '구름 위 흔들다리', orchard: '사과나무 사이 길', fishpier: '은빛 낚시 부두' }[p] || nmP;
    S().mail.push({ from: v.id, day: day(), kind: 'postcard', text: `(주소 없는 엽서. 앞면엔 ${scene} 사진, 뒷면엔 한 줄뿐) ${pick(['…잘 지내.', '여긴 조용해.', '바람이 좋아.', '…', '밥은 먹고 다녀.'])}` });
    FM.bus.emit('mail', {});
    toast(`📮 ${v.name}에게서 엽서가 왔어요. 사진 속 풍경… 어디서 본 것 같아요.`);
  }
  // 플레이어가 엽서 속 장소에 가면 단서
  function clueCheck() {
    const x = st(); if (!x) return;
    const p = S().player; if (!p || p.loc !== 'island') return;
    for (const [id, g] of Object.entries(x.v)) {
      if (g.ph !== 3 || g.type !== 'L' || !g.hint) continue;
      const M = FM.MAP.P[g.hint]; if (!M || Math.hypot(p.x - M.x, p.z - M.z) > 14) continue;
      const v = byId(id); if (!v) continue;
      g.hint = null; g.clue = (g.clue || 0) + 1;
      if (g.clue >= 3) { queue('found', id, true); toast(J(`🧭 세 번째 흔적. ${v.name}이(가) 있을 곳이 보여요…`)); }
      else { toast(J(`🔎 ${v.name}의 흔적을 찾았어요 (${g.clue}/3) — ${pick(['벤치에 남은 체온', '모래 위 발자국', '접힌 영수증', '익숙한 향기', '벽에 적힌 날짜'])}`)); g.post = Math.min(g.post, day() + 1); }
      Sim.log('mood', J(`📮 ${v.name}의 흔적 ${g.clue}/3`), [id], 1);
    }
  }
  GM.clueCheck = clueCheck;
  setInterval(() => { try { if (S()) clueCheck(); } catch (e) { /* */ } }, 3000);

  // 폭주: 섬 전체 사건 · 피해 · 다른 주민 우울 상승
  function riot(v) {
    const g = GL(v);
    st().scar.push({ by: v.id, place: g.at, what: g.max, until: day() + 7 });
    for (const o of adults()) if (o !== v && !GM.gone(o)) add(o, fpOf(v.id, o.id) >= 30 ? 10 : 4, J(`${v.name}의 ${g.max}`));
    for (const o of adults()) if (o !== v) Soc.addFriend(v.id, o.id, -6, 0);
    Sim.log('drama', J(`💥 ${v.name} — ${g.max}. 섬이 발칵 뒤집혔어요.`), [v.id], 3);
    addQ(v, '🧹 수습', `${v.name}의 「${g.max}」 뒷정리. 같이 치울 주민 세 명을 모은 뒤 ${v.name}에게 가 보세요.`);
  }

  // ---------------------------------------------------------
  // 숨 쉴 구멍 · 플레이어가 오래 안 찾아옴 · 개인 원인 (하루 한 번)
  // ---------------------------------------------------------
  const free = v => v && !v.sceneId && !v.talkingToPlayer && !(v.status && v.status.hospital) && !(v.act && v.act.id === 'sleep') && !v.following;
  function hole(v) {
    const g = GL(v);
    const done = () => { add(v, -8); Sim.log('mood', `🌿 ${v.name} — ${g.hole}`, [v.id], 1); };
    if (!free(v) || !Sim.scene || !FM.MAP.P[g.holeAt]) return done();
    try {
      Sim.scene({ title: g.hole, actors: { A: v }, steps: [{ go: 'A', to: { place: g.holeAt } }, { pose: 'A', p: 'sway', t: 6 }], onEnd: done });
    } catch (e) { done(); }
  }
  function daily() {
    const x = st();
    const lt = (S().player.lastTalk || {});
    for (const v of adults()) {
      const g = G(v.id);
      if (GM.gone(v)) { if (g.ph === 3 && g.type === 'L' && day() >= (g.post || 0) && (g.clue || 0) < 3) postcard(v); continue; }
      // 개인 원인
      if (chance(0.045)) GM.personal(v);
      // 플레이어가 오래 안 찾아옴
      if (fpOf(v.id, P) >= 40 && day() - (lt[v.id] || 0) >= 5) add(v, 2, '플레이어가 오래 안 찾아옴');
      // 숨 쉴 구멍 (중간 이후엔 멈춤)
      if (g.ph === 0 && (v.depression || 0) >= 12 && chance(0.6)) hole(v);
      // 흑화: 주변이 멀어짐
      if (v.gDark) for (const o of adults()) if (o !== v && fpOf(v.id, o.id) > -30 && chance(0.3)) Soc.addFriend(v.id, o.id, -2, 0);
    }
    x.scar = x.scar.filter(s => s.until >= day());
  }

  // ---------------------------------------------------------
  // 내려감: 대화 · 좋아하는 선물 · 같이 밥
  // ---------------------------------------------------------
  FM.bus.on('rxMeet', e => {
    try {
      if (!e) return;
      const a = byId(e.a), b = byId(e.b); if (!adult(a) || !adult(b)) return;
      if (e.kind === 'meal') { add(a, -3); add(b, -3); }
      if (a.gDark || b.gDark) Soc.addFriend(a.id, b.id, -2, 0);
    } catch (er) { /* */ }
  });
  // 비밀이 허락 없이 퍼짐
  FM.bus.on('rumor', r => {
    try {
      if (!r || r.src !== 'told') return;
      const x = st();
      for (const id of r.who || []) { const v = byId(id); if (!adult(v)) continue; const k = 'ru' + id; if (x.seen[k] === day()) continue; x.seen[k] = day(); add(v, 3, '내 이야기가 소문으로 퍼짐'); }
    } catch (er) { /* */ }
  });

  // ---------------------------------------------------------
  // 대화 · 선택지
  // ---------------------------------------------------------
  const DARK = {
    까칠: ['볼일 없으면 가.', '그 얼굴로 쳐다보지 마.', '…또 너야?'],
    다정: ['이제 다정한 거 안 해. 해 봤자니까.', '웃어 줄 이유가 없어.', '착한 척 그만할래.'],
    활발: ['재밌는 거? 없어. 하나도.', '시끄러. 너 말이야.', '텐션? 그런 거 원래 없었어.'],
    조용: ['……', '…말 걸지 마.', '(대답 대신 등을 돌린다)'],
    허세: ['넌 내 상대가 안 돼.', '감히 나한테 말을 걸어?', '흥. 꺼져.'],
    _: ['…가.', '할 말 없어.', '…왜.'],
  };
  const QUIET = {   // 맥스 직후 · 사흘 (아직 확정 전): 말은 하지만 어딘가 비어 있음
    까칠: ['…응. 괜찮아. 신경 꺼.', '오늘은 그냥 그래.'],
    다정: ['아, 응… 미안. 뭐라고 했어?', '괜찮아. 진짜야.'],
    활발: ['…어? 아, 하하. 응.', '오늘은 좀 조용히 있고 싶네.'],
    _: ['…응.', '그냥… 아무것도 하기 싫어서.'],
  };
  const oTalk = Soc.playerTalk;
  Soc.playerTalk = function (v) {
    const r = oTalk.apply(this, arguments);
    try {
      if (!adult(v) || !r) return r;
      const x = st(), g = G(v.id), d = GL(v);
      // 대화로 조금 내려감 (하루 한 번)
      const k = 't' + v.id;
      if (x.seen[k] !== day() && g.ph < 3) { x.seen[k] = day(); add(v, -4); }
      if (v.gDark) {
        if (g.talk && !g.talk[day()]) { g.talk[day()] = 1; g.mask = Object.keys(g.talk).length; if (g.mask === 3) toast(J(`🎭 ${v.name}의 가면에 금이 갔어요 (①/③). 이제 ${KJ(d.key, '을(를)')} 찾아요.`)); }
        r.text = J(chance(0.5) ? d.dark : pick(by(v, DARK)));
        r.options = Soc.talkOptions(v);
      } else if (g.ph === 2) r.text = J(pick(by(v, QUIET)));
    } catch (e) { console.error('gloom talk', e); }
    return r;
  };
  const oOpts = Soc.talkOptions;
  Soc.talkOptions = function (v) {
    let O = oOpts.apply(this, arguments);
    try {
      if (!adult(v)) return O;
      const x = st(), g = G(v.id), d = GL(v);
      const add2 = [];
      // 흑화: 가게 · 대화가 막힘 (작별만 남음)
      if (v.gDark) O = O.filter(o => o.id === 'bye');
      // 열쇠 건네기
      if (x.keys[v.id] && g.ph >= 1 && !(g.ph === 3 && g.type !== 'D')) add2.push({ id: 'glKey', label: `🔑 「${d.key}」` });
      // 수습: 화해
      if (g.ph === 3 && g.type === 'R' && (g.help || []).length >= 3) add2.push({ id: 'glFix', label: '🤝 "다 같이 치웠어. 이제 너만 오면 돼."' });
      // 이 주민이 다른 주민의 열쇠를 가짐
      for (const [id, o] of Object.entries(x.v)) {
        if (id === v.id || !o.ph || x.keys[id] || (o.ph === 3 && o.type !== 'D')) continue;
        if (o.ph === 3 && o.type === 'D' && (o.mask || 0) < 3) continue;
        if (o.hold !== v.id) continue;
        const t = byId(id); if (t) add2.push({ id: 'glAsk', label: J(`🔑 ${t.name} 말인데… 뭔가 아는 거 있어?`), arg: id });
      }
      // 수습: 같이 치울 주민 모으기
      for (const [id, o] of Object.entries(x.v)) {
        if (id === v.id || o.ph !== 3 || o.type !== 'R' || (o.help || []).includes(v.id) || (o.help || []).length >= 3) continue;
        const t = byId(id); if (t) add2.push({ id: 'glHelp', label: J(`🧹 ${t.name} 일, 같이 수습해 줄래?`), arg: id });
      }
      if (add2.length) { const bi = O.findIndex(o => o.id === 'bye'); O.splice(bi < 0 ? O.length : bi, 0, ...add2); }
    } catch (e) { console.error('gloom opts', e); }
    return O;
  };
  const oChoose = Soc.playerChoose;
  Soc.playerChoose = function (v, id, arg) {
    try {
      if (v && id === 'glAsk') {
        const t = byId(arg), d = GL(t); if (!t || !d) return { text: '…?', options: Soc.talkOptions(v) };
        if (fpOf(v.id, P) < 15) return { text: J(by(v, { 까칠: `${t.name} 일을 네가 왜 물어.`, 다정: `…미안. 아직 너한테 말할 수 있는 얘기가 아니야.`, _: `…글쎄. 잘 모르겠는데.` })), options: Soc.talkOptions(v) };
        st().keys[t.id] = true;
        toast(`🔑 회복 열쇠: 「${d.key}」`);
        Sim.log('mood', J(`🔑 ${v.name}에게서 ${t.name}의 「${d.key}」 이야기를 들었어요`), [v.id, t.id], 1);
        if (GM.dark(t)) toast(J(`🎭 가면 벗기기 ②/③ — 이제 ${t.name}에게 건네 보세요.`));
        return { text: J(by(v, { 까칠: `…「${d.key}」. 그거 하나면 돼. ${t.name}한테는 내가 말했다고 하지 마.`, 다정: `있잖아… 「${d.key}」. ${t.name}한테 그게 제일 필요할 거야. 부탁해.`, 활발: `「${d.key}」! 그거야 그거! 빨리 가져다줘!`, _: `…「${d.key}」. ${t.name}한테 가 봐.` })), options: Soc.talkOptions(v) };
      }
      if (v && id === 'glKey' && adult(v)) {
        const g = G(v.id), d = GL(v);
        if (g.ph === 3 && g.type === 'D' && (g.mask || 0) < 3) return { text: J(d.dark), options: Soc.talkOptions(v) };
        delete st().keys[v.id];
        const kind = g.ph === 1 ? 'soft' : g.ph === 2 ? 'back' : 'unmask';
        queue(kind, v.id, true); FM.Cut && FM.Cut.manual ? FM.Cut.manual(() => runQ(true)) : runQ(true);
        return { text: '…', options: [], close: true };
      }
      if (v && id === 'glHelp') {
        const g = G(arg), t = byId(arg); if (!t) return { text: '…?', options: Soc.talkOptions(v) };
        if (fpOf(v.id, P) < 5 && fpOf(v.id, t.id) < 20) return { text: J(by(v, { 까칠: `내가 왜 ${t.name} 뒤치다꺼리를 해.`, _: `…미안, 난 좀.` })), options: Soc.talkOptions(v) };
        (g.help = g.help || []).push(v.id); add(v, -3);
        toast(J(`🧹 수습 ${g.help.length}/3 — ${v.name} 합류`));
        if (g.help.length >= 3) toast(J(`🤝 이제 ${t.name}에게 가 보세요.`));
        return { text: J(by(v, { 까칠: `…쳇. 이번만이야. 빗자루 어딨어.`, 다정: `당연하지. ${t.name}도 혼자 두면 안 돼.`, 활발: `오케이! 치우는 건 자신 있어!`, _: `…응. 같이 하자.` })), options: Soc.talkOptions(v) };
      }
      if (v && id === 'glFix') { queue('fix', v.id, true); FM.Cut && FM.Cut.manual ? FM.Cut.manual(() => runQ(true)) : runQ(true); return { text: '…', options: [], close: true }; }
      // 좋아하는 선물 → 크게 내려감
      if (v && id === 'gift' && arg && adult(v)) {
        const b = fpOf(v.id, P);
        const r = oChoose.apply(this, arguments);
        if (fpOf(v.id, P) - b >= 5) add(v, -10);
        return r;
      }
      // 부부 일상: 배우자 우울 50↑ → 어두운 버전
      if (v && ['workTalk', 'dinnerTogether', 'loveHug'].includes(id) && adult(v) && (v.depression || 0) >= GM.MID && Soc.partnerOf(v.id) === P) {
        const r = oChoose.apply(this, arguments);
        if (r && r.text) r.text = J(darkCouple(v, id));
        if (id === 'dinnerTogether') add(v, -6);
        return r;
      }
    } catch (e) { console.error('gloom choose', e); }
    return oChoose.apply(this, arguments);
  };
  const DC = {
    workTalk: ['…그냥 그랬어. 별일 없었어.', '일? 아… 응. 했어.', '(대답하려다 그만두고 웃기만 한다)'],
    dinnerTogether: ['(숟가락을 몇 번 들었다 놓는다) …맛있다. 응.', '배가 안 고프네. 너 많이 먹어.', '…오늘은 조용히 먹자.'],
    loveHug: ['(안긴 채로 한참 말이 없다)', '…조금만 이러고 있자.', '…응. 고마워.'],
  };
  const darkCouple = (v, id) => { const d = GL(v); return id === 'workTalk' && chance(0.4) ? `요즘은 ${d.hole}도 안 해. …그냥, 그렇게 됐어.` : pick(DC[id]); };
  // 아침 문자도 어둡게
  FM.bus.on('hour', h => {
    try {
      if (h !== 8) return;
      const L = S() && S().love; if (!L || !L.msgs || !L.msgs[0]) return;
      const m = L.msgs[0], v = byId(m.v);
      if (m.day === day() && adult(v) && (v.depression || 0) >= GM.MID && !m.dk) { m.dk = 1; m.text = pick(['…일어났어.', '오늘은 늦게 들어갈게.', '아침 챙겨 먹어. 난 생각 없어서.', '…']); }
    } catch (e) { /* */ }
  });

  // ---------------------------------------------------------
  // 드라마 (저장 가능한 대기열)
  // ---------------------------------------------------------
  function queue(ep, id, front, extra) {
    const x = st();
    if (x.q.some(it => it.ep === ep && it.id === id)) return;
    const it = Object.assign({ ep, id }, extra || {});
    if (front) x.q.unshift(it); else x.q.push(it);
  }
  GM.queue = queue;
  const say = (k, text, bubble) => (bubble ? { say: k, text, bubble } : { say: k, text });
  const narr = (text, icon, shot) => ({ narr: text, who: '내레이션', icon: icon || '🌧️', shot: shot ? [shot] : undefined });
  const EP = {
    mid(A) {
      const d = GL(A), B = holderOf(A);
      const cast = B && B !== A && !GM.gone(B) ? { A, B } : { A };
      return { cast, place: d.at, sub: d.mid, epLabel: '우울 · 중간', dkind: 'depMid', bgm: 'piano', beats: [
        { filter: 'gray' },
        narr(d.midN, '🌫️', 'wide'),
        narr(J(`며칠 전부터였어요. 「${d.cause}」. 그날 이후 ${A.name}의 하루가 조금씩 느려졌어요.`), '🕰️'),
        { silence: 2200 },
        say('A', by(A, { 까칠: '…뭘 봐. 아무 일 없어.', 다정: '아, 왔어? 응… 오늘은 그냥 좀 쉬려고.', 활발: '어? 아, 하하… 오늘은 좀 귀찮네!', 조용: '……', 허세: '가끔은 이런 날도 있는 거지.', _: '…응. 그냥.' }), 'small'),
        say('P', '(대답이 너무 빨라. 준비해 둔 말처럼.)', 'thought'),
        narr(J(`늘 하던 「${d.hole}」도, 요즘은 하지 않아요.`), '🍂'),
        narr(J(`${A.name}이(가) 무언가를 하려다 손을 멈춰요. 한참 그 자세로 있다가, 그냥 내려놓아요.`), '🤲'),
        { silence: 2400 },
        say('A', by(A, { 까칠: '…밥? 먹었어. 아마. 기억 안 나.', 다정: '나 진짜 괜찮아. 걱정하게 해서 미안해.', 활발: '요즘 그냥 좀 졸려! 봄이라 그런가? 아, 지금 봄 아닌가.', 조용: '…(고개만 끄덕인다)', 허세: '피곤한 건 원래 강한 사람의 특권이야.', _: '…괜찮아. 진짜로.' }), 'small'),
        narr(J(`창밖은 맑은데, ${A.name}의 자리에만 해가 들지 않는 것 같아요.`), '🌥️'),
        cast.B ? narr(J(`그날 오후, ${B.name}이(가) 멀리서 ${A.name}을(를) 한참 바라보다 걸음을 돌렸어요.`), '👀') : { silence: 800 },
        cast.B ? say('B', J(by(B, { 까칠: `…${A.name} 요즘 이상해. 신경 쓰이게.`, 다정: `${A.name}… 요즘 「${d.hole}」 안 하더라. 무슨 일 있나 봐.`, 활발: `야, ${A.name} 요즘 진짜 이상하지 않아?`, _: `…${A.name}, 요즘 좀 달라.` }))) : { silence: 600 },
        cast.B ? say('B', J(by(B, { 까칠: '내가 물어보면 또 아무 일 없다고 하겠지. …그래서 안 물어봤어.', 다정: '말을 걸면 웃어 주는데, 그 웃음이 너무 얇아.', 활발: '같이 놀자고 했더니 다음에 하재. 세 번째야.', _: '어떻게 해야 할지 모르겠어.' })), 'small') : narr(J(`아무도 묻지 않았어요. ${A.name}도 말하지 않았어요.`), '🤐'),
        say('P', J(`(「${d.hole}」… 그걸 다시 하게 만들 무언가가 있을 거야.)`), 'thought'),
        { filter: null },
        end(`🌫️ ${d.mid}`, cast.B ? J(`${B.name}이(가) 뭔가 알고 있을지도 몰라요.`) : J(`${A.name}에게 필요한 걸 찾아봐요.`)),
      ] };
    },
    max(A) {
      const d = GL(A);
      const tail = { L: [narr(J(`밤이 깊었어요. ${A.name}의 집 창문에 불이 꺼졌어요.`), '🌑'), narr('현관 앞에 가방 하나가 세워져 있었어요. 아주 작은 가방이었어요.', '🧳'), { silence: 2600 }, narr(J(`다음 날 아침 첫 배가 떠날 때, 갑판 끝에 서 있던 사람을 본 주민은 없었어요.`), '⛴️')],
        D: [{ filter: 'night' }, narr(J(`${A.name}이(가) 사람들 앞에 섰어요. 웃고 있었어요. 그런데 눈이 웃지 않았어요.`), '🎭'), say('A', J(d.dark)), { silence: 1600 }, narr('그 말을 들은 주민들이 하나둘 고개를 돌렸어요. 아무도 대꾸하지 못했어요.', '🌑')],
        R: [{ weather: 'storm' }, narr('섬 여기저기서 웅성거림이 번져요.', '⚡', 'wide'), narr(J(`누군가 ${A.name}을(를) 말리려 했지만, 그 손이 허공에서 멈췄어요.`), '✋'), { silence: 2000 }, narr('폭풍처럼 지나간 자리에 부서진 것들이 남았어요.', '💥')] }[d.type];
      return { cast: { A }, place: d.at, sub: d.max, epLabel: '우울 · 맥스', dkind: 'depMax', bgm: 'piano', beats: [
        { weather: 'rain' }, { filter: 'gray' },
        narr(J(`「${d.mid}」 뒤로도 아무것도 나아지지 않았어요. 「${d.hole}」은(는) 이제 기억 속에만 있어요.`), '🌧️', 'wide'),
        narr(d.maxN, '🌧️', 'wide'),
        { silence: 3000 },
        say('A', by(A, { 까칠: '…다들 시끄러워. 좀 내버려 둬.', 다정: '…미안. 오늘은 아무도 못 만날 것 같아.', 활발: '……하하. 웃는 거 어떻게 하는 거였지.', 조용: '……', 허세: '괜찮다고 했잖아. 몇 번을 말해.', _: '……' }), 'small'),
        narr(J(`빗소리가 커져요. ${A.name}의 대답은 그 소리에 묻혀 잘 들리지 않았어요.`), '☔'),
        ...tail,
        { zoomOut: 'A', t: 2800 },
        narr(J(`${A.name}이(가) 아끼던 것 하나가 아직 남아 있어요. 「${d.key}」. 그게 마지막 실마리예요.`), '🔑'),
        { filter: null }, { weather: null },
        end(`🌧️ ${d.max}`, `사흘 안에 ${KJ(d.key, '을(를)')} 찾아 건네면, 아직 돌아올 수 있어요.`),
      ] };
    },
    lock(A) {
      const d = GL(A);
      const L = { L: [narr(J(`사흘이 지났어요. ${A.name}의 집은 비어 있어요.`), '🏚️', 'wide'), narr('문 앞에 쌓인 우편물. 늘 있던 물건들이 하나씩 사라졌어요.', '📭'), { silence: 2400 },
          say('B', J(`…${A.name}, 진짜 갔구나. 인사도 없이.`), 'small'),
          narr(J(`창문 너머로 보이는 방. 「${d.hole}」에 쓰던 물건만 제자리에 남아 있어요. 가져가지 못한 건지, 두고 간 건지.`), '🪟'),
          say('B', by(holderOf(A) || A, { 까칠: '…바보. 말을 하지. 한마디만 했으면 됐잖아.', 다정: '내가 조금만 더 일찍 물어봤으면… 아니야. 지금이라도 찾을 거야.', 활발: '돌아올 거야. 걔 원래 길 잃어도 결국 돌아오는 애야.', _: '…돌아오겠지.' })),
          { silence: 2000 }, narr('섬의 하루는 똑같이 흘러가요. 한 자리만 빼고.', '🌊'), narr(J(`${A.name}의 문 앞에, 누군가 꽃 한 송이를 놓고 갔어요.`), '🌼'),
          end('📮 돌아와', '한 달에 한 번쯤, 주소 없는 엽서가 올 거예요. 사진 속 풍경을 찾아가 보세요.')],
        D: [{ filter: 'night' }, narr(J(`${A.name}의 얼굴이 달라졌어요. 늘 하던 인사도, 웃음도.`), '🎭', 'wide'), narr('지나가는 주민에게 먼저 말을 걸어요. 그런데 그 말이 하나같이 차가워요.', '🥶'), say('A', J(d.dark)), { silence: 2200 },
          say('A', by(A, { 까칠: '왜. 원래 나 이랬어. 몰랐어?', 다정: '…착하게 굴면 뭐가 남는데. 아무것도 안 남더라.', 활발: '하하! 이게 진짜 나야. 재밌지?', 허세: '이제야 좀 솔직해진 거야. 축하해 줘.', _: '…이게 나야.' })),
          narr(J(`그 가면 뒤 어딘가에, 「${d.hole}」을(를) 하던 ${A.name}이(가) 아직 있을 거예요.`), '🕯️'), { silence: 1800 }, narr('가면은 혼자서는 벗을 수 없어요. 누군가 끝까지 말을 걸어 줘야 해요.', '🗝️'), { filter: null },
          end('🎭 가면 벗기기', J(`① 사흘 동안 말 걸기 → ② 「${d.key}」 찾기 → ③ 건네기`))],
        R: [{ weather: 'storm' }, narr(J(`${d.max}. 그 뒤로 섬엔 상처가 남았어요.`), '💥', 'wide'), narr('다른 주민들의 얼굴에도 그림자가 졌어요.', '🌫️'), { silence: 2400 },
          say('A', by(A, { 까칠: '…쳐다보지 마. 나도 알아. 내가 뭘 했는지.', 다정: '…내가 그랬어? 정말 내가?', 활발: '…하하. 어떡하지. 이번엔 진짜 망쳤다.', _: '……' }), 'small'),
          narr(J(`부서진 것들 사이에 ${A.name}이(가) 혼자 서 있어요. 아무도 가까이 가지 않아요.`), '🧍'), narr('수군거림이 들려요. 「원래 저런 사람이었나?」「아니, 저런 사람 아니었어.」', '🗣️'), { silence: 2000 },
          narr('혼자 치울 수 있는 크기가 아니에요. 같이 치워 줄 사람이 필요해요.', '🧹'), { weather: null },
          end('🧹 수습', J(`같이 치울 주민 세 명을 모아 ${A.name}에게 가 보세요.`))] }[d.type];
      const cast = d.type === 'L' ? {} : { A };
      if (d.type === 'L') { const B = holderOf(A); if (B) cast.B = B; else return null; }
      return { cast, place: d.at, sub: d.max, epLabel: `우울 · ${TYPE[d.type]}`, dkind: 'depMax', bgm: 'piano', beats: L };
    },
    soft(A) {
      const d = GL(A);
      return { cast: { A }, place: d.at, sub: d.key, epLabel: '우울 · 회복', dkind: 'depMid', bgm: 'calm', resolve: () => { add(A, -35); G(A.id).ph = 0; }, beats: [
        narr(J(`${A.name}을(를) 찾아갔어요. 오늘도 「${d.hole}」 자리는 비어 있었어요.`), '🚪', 'wide'),
        say('A', by(A, { 까칠: '…또 왔어? 할 말 없다니까.', 다정: '아… 왔구나. 앉아. 차라도 줄까?', 활발: '어! 왔어? 하하, 나 오늘 좀 멍했는데.', _: '…왔어?' }), 'small'),
        { silence: 1600 },
        narr(J(`말없이 ${KJ(d.key, '을(를)')} 건넸어요.`), '🔑'),
        narr(J(`${A.name}이(가) 그걸 받아 들고 한참 움직이지 않아요. 손끝이 조금 떨려요.`), '🤲'),
        { silence: 2400 },
        say('A', by(A, { 까칠: '…이걸 어떻게. …고마워. 한 번만 말한다.', 다정: '……아. (한참 들여다본다) …고마워.', 활발: '…헐. 이거… 하하, 왜 눈물이 나지.', _: '……고마워.' })),
        say('A', J(by(A, { 까칠: `「${d.cause}」… 그거 별거 아니라고 생각했어. 근데 아니었나 봐.`, 다정: `사실 「${d.cause}」 뒤로 계속 마음이 무거웠어. 아무한테도 말 못 했어.`, 활발: `「${d.cause}」. 그냥 웃고 넘기면 될 줄 알았는데, 안 넘어가더라.`, _: `「${d.cause}」… 그게 계속 남아 있었어.` })), 'small'),
        say('P', '(이제야 말해 줬어.)', 'thought'),
        { silence: 1800 },
        narr(J(`다음 날, ${A.name}은(는) 다시 「${d.hole}」 시간을 가졌어요.`), '🌿'),
        narr('처음엔 조금 서툴렀어요. 그래도 손이 기억하고 있었어요.', '🌱'),
        end('🌿 숨 쉴 구멍', J(`${A.name}의 습관이 돌아왔어요.`)),
      ] };
    },
    back(A) {
      const d = GL(A);
      return { cast: { A }, place: d.at, sub: d.key, epLabel: '우울 · 돌아오는', dkind: 'depMax', bgm: 'calm', resolve: () => restore(A, 30), beats: [
        { filter: 'gray' }, { weather: 'rain' },
        narr(J(`엽서 속 풍경을 따라 여기까지 왔어요. 문 앞에 섰어요.`), '🧭', 'wide'),
        narr(J(`문이 아주 조금 열렸어요. ${KJ(d.key, '을(를)')} 건넸어요.`), '🔑', 'wide'),
        { silence: 2600 },
        narr(J(`문틈 사이로 ${A.name}의 손이 나와 그걸 받아요. 한참 동안 아무 소리도 없어요.`), '🚪'),
        say('A', by(A, { 까칠: '…어떻게 찾았어. 주소도 안 썼는데.', 다정: '…여기까지 와 준 거야?', 활발: '…하하. 들켰네. 숨바꼭질 소질 없나 봐.', _: '…어떻게 왔어.' }), 'small'),
        say('P', '엽서 보고. 네가 보낸 풍경, 다 기억해 뒀어.'),
        { silence: 2200 },
        { filter: null }, { weather: null },
        narr(d.back, '☀️'),
        say('A', by(A, { 까칠: '…배고파. 뭐 먹으러 가.', 다정: '…오래 기다리게 했지. 미안. 그리고 고마워.', 활발: '…야, 나 진짜 오래 잤나 봐. 밖이 이렇게 밝았나?', 조용: '……(작게 웃는다)', 허세: '…흥. 이번 한 번만 신세 진 걸로 해 둔다.', _: '…다녀왔어.' })),
        narr(J(`돌아오는 배 위에서 ${A.name}은(는) 섬이 보일 때까지 한 번도 뒤를 돌아보지 않았어요.`), '⛴️'),
        end('☀️ 돌아온 날', J(`${A.name}이(가) 다시 섬으로 돌아왔어요.`)),
      ] };
    },
    found(A) {
      const d = GL(A);
      const fr = adults().filter(o => o !== A && !GM.gone(o) && !GM.dark(o)).sort((a, b) => fpOf(A.id, b.id) - fpOf(A.id, a.id)).slice(0, 2);
      const cast = { A }; if (fr[0]) cast.B = fr[0]; if (fr[1]) cast.C = fr[1];
      unhide(A);
      return { cast, place: G(A.id).used ? G(A.id).used[G(A.id).used.length - 1] : 'lighthouse', sub: '수색', epLabel: '우울 · 찾아냄', dkind: 'depMax', bgm: 'piano', resolve: () => restore(A, 40), beats: [
        { weather: 'cloud' },
        narr('엽서 세 장의 풍경을 이으니, 한 곳이 남았어요.', '🧭', 'wide'),
        narr('바람이 세요. 발밑 풀이 한쪽으로 누워 있어요. 누군가 며칠 동안 같은 길을 오간 자국.', '🌾'),
        cast.B ? say('B', J(`${A.name}! …${A.name}!`)) : { silence: 800 },
        cast.C ? say('C', '여기 발자국! 이쪽이야!') : { silence: 600 },
        { silence: 2200 },
        narr(J(`${A.name}은(는) 그곳에 혼자 앉아 있었어요.`), '🌊', 'wide'),
        narr(J(`무릎 위에 아무것도 없어요. 「${d.hole}」에 쓰던 물건도, 휴대폰도. 그냥 바다만 보고 있었어요.`), '🌫️'),
        say('A', by(A, { 까칠: '…어떻게 알았어. 엽서에 주소도 안 썼는데.', 다정: '…찾으러 와 줬구나.', 활발: '…하하. 숨바꼭질은 내가 졌네.', _: '…어떻게 알았어.' })),
        say('P', '엽서마다 같은 바다가 찍혀 있었어. 여기서 보는 바다.'),
        { silence: 2000 },
        { weather: null },
        cast.B ? say('B', by(fr[0], { 까칠: '바보야. 가자. 다들 기다려.', 다정: '…같이 가자. 집에.', _: '가자. 다들 기다려.' })) : { silence: 600 },
        say('A', by(A, { 까칠: '…다들? 거짓말.', 다정: '…나 같은 걸 기다렸어?', 활발: '…진짜? 하하… 진짜로?', _: '…정말?' }), 'small'),
        narr(d.back, '☀️'),
        end('🏠 돌아와', J(`${A.name}이(가) 섬으로 돌아왔어요.`)),
      ] };
    },
    unmask(A) {
      const d = GL(A);
      return { cast: { A }, place: d.at, sub: '가면 벗기기', epLabel: '우울 · 가면 벗기기 ③', dkind: 'depMax', bgm: 'piano', resolve: () => restore(A, 35), beats: [
        { filter: 'night' },
        narr(J(`사흘째. 오늘도 ${A.name}을(를) 찾아갔어요.`), '🌙', 'wide'),
        say('A', J(d.dark)),
        say('A', by(A, { 까칠: '…또 왔네. 사흘 내내. 질리지도 않아?', 다정: '왜 자꾸 와. 나 이제 그런 사람 아닌데.', 활발: '하하, 끈질기다! 근데 소용없어.', _: '…또 왔어?' }), 'small'),
        { silence: 1800 },
        narr(J(`말없이 ${KJ(d.key, '을(를)')} 내밀었어요.`), '🔑'),
        narr(J(`${A.name}의 웃음이 멈춰요. 가면 같던 얼굴에 금이 가요.`), '🎭'),
        { silence: 2600 },
        { filter: null },
        say('A', by(A, { 까칠: '……치사하게. 이런 걸 가져오면, 내가 뭐라고 해.', 다정: '…이걸 보니까, 내가 어떤 얼굴이었는지 생각나.', 활발: '…아. 이거 반칙이다, 진짜.', _: '……' })),
        say('A', J(`…「${d.cause}」. 그날부터 다 귀찮았어. 착한 척하는 것도, 웃는 것도.`), 'small'),
        say('P', '알아. 그래서 사흘 동안 왔어.'),
        narr(d.back, '☀️'),
        end('🎭 가면을 벗은 날', J(`${A.name}이(가) 원래 얼굴로 돌아왔어요.`)),
      ] };
    },
    fix(A) {
      const d = GL(A), g = G(A.id);
      const hs = (g.help || []).map(byId).filter(h => h && !GM.gone(h)).slice(0, 2);
      const cast = { A }; if (hs[0]) cast.B = hs[0]; if (hs[1]) cast.C = hs[1];
      return { cast, place: d.at, sub: '수습', epLabel: '우울 · 수습', dkind: 'depMax', bgm: 'calm', resolve: () => {
        restore(A, 35);
        for (const h of (g.help || []).map(byId).filter(Boolean)) Soc.addFriend(A.id, h.id, 12, 4);
        for (const o of adults()) if (o !== A) add(o, -5);
        st().scar = st().scar.filter(s => s.by !== A.id);
      }, beats: [
        narr(J(`${d.max} — 그 자리를 다 같이 치우기로 했어요.`), '🧹', 'wide'),
        narr('빗자루, 양동이, 장갑. 하나씩 들고 모였어요. 처음엔 아무도 말이 없었어요.', '🪣'),
        cast.C ? say('C', J(by(hs[1], { 까칠: '…시작하자. 해 지기 전에.', 다정: '천천히 하자. 다 같이 하면 금방이야.', 활발: '자, 영차! 누가 제일 많이 치우나 시합!', _: '시작하자.' }))) : { silence: 800 },
        narr(J(`${A.name}이(가) 조금 떨어진 곳에 서 있어요. 다가오지도, 떠나지도 못하고.`), '🧍'),
        { silence: 2000 },
        narr(J(`누군가 ${A.name}에게 빗자루 하나를 건넸어요. ${A.name}이(가) 그걸 받았어요.`), '🧹'),
        cast.B ? say('B', J(by(hs[0], { 까칠: `…${A.name}, 너 이거 빚이다.`, 다정: `${A.name}, 다 치웠어. 이제 괜찮아.`, 활발: `봐! 다 치웠지?! 우리 손 빠르다!`, _: `…다 치웠어.` }))) : { silence: 600 },
        { silence: 1800 },
        say('A', by(A, { 까칠: '…미안. 한 번만 말한다.', 다정: '…미안해. 정말로.', 활발: '…나, 진짜 무슨 짓을 한 거지. 미안해, 다들.', _: '…미안.' })),
        say('A', J(`「${d.cause}」… 그거 혼자 삼키다가 이렇게 됐어. 다음엔 말할게.`), 'small'),
        narr(d.back, '☀️'),
        end('🤝 수습', J(`${A.name}이(가) 다시 섬 사람들 사이로 돌아왔어요.`)),
      ] };
    },
    kid(A, it) {
      const K = byId(it.k); if (!K || !K.child) return null;
      const mom = Soc.genderOf && Soc.genderOf(A.id) === 'F';
      const call = mom ? '엄마' : '아빠';
      if (K.child.env) K.child.env.neglect = (K.child.env.neglect || 0) + 2;
      K.shadow = day();
      const kx = FM.Kids && FM.Kids.X ? FM.Kids.X(K) : null; if (kx) kx.shade += 3;
      const pup = kx && kx.tmp === 'puppy';
      const cast = GM.gone(A) ? { K } : { K, A };
      return { cast, place: 'playground', sub: `${call}가 이상해`, epLabel: '우울 · 아이', dkind: 'depMid', theme: 'chain', bgm: 'piano', beats: [
        narr(J(`${K.name}은(는) 요즘 ${call} 눈치를 봐요.`), '🧸', 'wide'),
        say('K', `…${call}, 오늘은 안 웃어?`, 'small'),
        cast.A ? { silence: 2000 } : narr(J(`${call}의 자리가 비어 있어요.`), '🪑'),
        cast.A ? say('A', '…응? 아, 아니야. 놀다 와.', 'small') : { silence: 1200 },
        narr(J(`놀이터 그네가 혼자 흔들려요. ${K.name}은(는) 그네에 앉지 않고 모래만 손가락으로 파요.`), '🛝'),
        { silence: 1800 },
        say('K', `${call}는 요즘 밥도 조금 먹어. 내가 반찬 남겨도 아무 말 안 해.`, 'small'),
        cast.A ? narr(J(`${A.name}이(가) 벤치에 앉아 먼 곳을 봐요. ${K.name}이(가) 몇 번 손을 흔들었는데, 보지 못했어요.`), '🪑') : narr(J(`${K.name}은(는) 현관문 쪽을 자꾸 돌아봐요. 문은 열리지 않아요.`), '🚪'),
        say('K', `…내가 말 잘 들으면, ${call}도 다시 웃을까?`, 'small'),
        { silence: 2000 },
        pup ? narr(J(`${K.name}은(는) 그날 ${call} 몫까지 이불을 펴고, 물컵을 머리맡에 놓아 뒀어요.`), '🥛') : narr(J(`${K.name}은(는) 그날 그림을 회색으로만 칠했어요.`), '🖍️'),
        narr(J(`그림 구석에 작게 적혀 있었어요. 「${call} 웃는 얼굴 — 다음에 그릴 거」.`), '🖼️'),
        end(`🧸 ${call}가 이상해`, J(`${K.name}의 마음에도 작은 그림자가 졌어요.`)),
      ] };
    },
  };
  GM.EP = EP;
  const awake = v => v && !(v.act && v.act.id === 'sleep') && !v.sceneId && !(v.status && v.status.hospital && !v.gGone);
  function runQ(force) {
    const x = st(); if (!x || !x.q.length || !FM.Cut) return false;
    for (let i = 0; i < x.q.length; i++) {
      const it = x.q[i], A = byId(it.id);
      if (!A) { x.q.splice(i--, 1); continue; }
      if (!force && it.ep !== 'lock' && it.ep !== 'found' && !GM.gone(A) && !awake(A)) continue;
      x.q.splice(i, 1);
      let c = null; try { c = EP[it.ep](A, it); } catch (e) { console.error('gloom ep', it.ep, e); }
      if (!c) return true;
      c.theme = c.theme || 'chain';
      try { gscene(it.ep, A, c); } catch (e) { /* 장면 없이 */ }
      const ok = FM.Cut.enqueue(c) !== false;
      if (!ok) { if ((it.tries = (it.tries || 0) + 1) < 6) x.q.push(it); else if (c.resolve) c.resolve({}); }
      return true;
    }
    return false;
  }
  // 주민별 장면 (gloomscene.js)
  function gscene(ep, A, c) {
    const bs = c.beats; if (!Array.isArray(bs)) return;
    if (A.castId === 'c22') for (let i = bs.length - 1; i >= 0; i--) if (bs[i].say === 'A' && /고마워/.test(bs[i].text || '')) bs.splice(i, 1);
    const S = FM.GLOOMSCENE && FM.GLOOMSCENE[A.castId]; if (!S) return;
    const mk = ls => (ls || []).map(x => {
      if (x[0] === '_') return { silence: +x.slice(1) || 1800 };
      const m = /^([NAaT]):(.*)$/s.exec(x); if (!m) return null;
      if (m[1] === 'N') return { narr: m[2], who: '내레이션' };
      if (m[1] === 'T') return { say: 'P', text: m[2], bubble: 'thought' };
      return m[1] === 'A' ? { say: 'A', text: m[2] } : { say: 'A', text: m[2], bubble: 'small' };
    }).filter(Boolean);
    if (!c.cast || c.cast.A !== A) return;
    if (A.castId === 'c33') {   // 세바스찬은 옛 존댓말로
      const ARC = { mid: ['…송구하옵니다. 소인은 괜찮사옵니다.', '…식사는 하였사옵니다. 아마도 그러하옵니다.'], max: ['…부디 소인을 내버려 두시옵소서.'], soft: ['…또 오셨사옵니까.'], back: ['…어찌 찾으셨사옵니까. 주소도 남기지 않았사온데.'] }[ep] || ['…그러하옵니다.'];
      let n = 0; for (const b of bs) if (b.say === 'A' && b.text && b.text !== '……' && !/「/.test(b.text) && !/사옵|시옵|옵니다/.test(b.text)) b.text = ARC[Math.min(n++, ARC.length - 1)];
    }
    if (ep === 'mid') { let i = -1; for (let k = bs.length - 1; k >= 0; k--) if (bs[k].filter === null) { i = k; break; } if (i < 0) i = bs.length - 1; bs.splice(i, 0, ...mk(S.mid)); }
    else if (ep === 'max') { const i = bs.findIndex(b => b.zoomOut); bs.splice(i < 0 ? bs.length - 1 : i, 0, ...mk(S.max)); }
    else if (ep === 'soft' || ep === 'back' || ep === 'found' || ep === 'unmask' || ep === 'fix') {
      const h = mk(S.heal); if (!h.length) return;
      const e = bs.findIndex(b => b.outcome || b.endText);
      const big = []; for (let k = 0; k < (e < 0 ? bs.length : e); k++) if (bs[k].say === 'A' && (!bs[k].bubble || (ep === 'soft' && /「/.test(bs[k].text || '')))) big.push(k);
      if (ep === 'soft' && big.length) { const at = big[0]; for (let j = big.length - 1; j >= 0; j--) bs.splice(big[j], 1); bs.splice(at, 0, ...h); }
      else if (big.length) bs.splice(big[big.length - 1], 1, ...h);
      else bs.splice(e < 0 ? bs.length : e, 0, ...h);
      const e2 = bs.findIndex(b => b.outcome || b.endText), nmA = A.name;
      const tail = ep === 'soft' ? [{ narr: '창밖으로 해가 기운다. 며칠째 닫혀 있던 창문이, 조금 열린다.', who: '내레이션' }, { silence: 1600 }, { narr: J(`${nmA}이(가) 아주 오랜만에, 내일 할 일 하나를 떠올린다. 아주 작은 일이다. 그래도 내일이 생겼다.`), who: '내레이션' }]
        : ep === 'back' ? [{ narr: '배가 섬에 닿는다. 부두에 몇 사람이 나와 서 있다. 아무도 어디 갔었냐고 묻지 않는다.', who: '내레이션' }, { silence: 1600 }, { narr: J(`누군가 ${nmA}의 가방을 말없이 받아 든다. 그게 전부였다. 그걸로 충분했다.`), who: '내레이션' }] : [];
      bs.splice(e2 < 0 ? bs.length : e2, 0, ...tail);
    }
  }
  GM.runQ = runQ;

  // ---------------------------------------------------------
  // 이전 우울 단계(60 틀어박힘 · 85 입원)를 대신함 · 떠난 주민은 아무것도 안 함
  // ---------------------------------------------------------
  const oThink = Sim.thinkHook;
  Sim.thinkHook = function (v, blk) {
    if (v && v.gGone) { v.route = null; v.act = null; v.idleT = 30; return true; }
    return oThink ? oThink.apply(this, arguments) : false;
  };
  // 저장 불러오기: 숨김 다시 적용
  function reapply() {
    for (const v of adults()) if (v.gGone && FM.Chars) { FM.Chars.hidden = FM.Chars.hidden || new Set(); FM.Chars.hidden.add(v.id); }
  }
  FM.bus.on('villagers', () => { try { reapply(); } catch (e) { /* */ } });

  FM.bus.on('hour', () => {
    try {
      const x = st(); if (!x) return;
      scale(); stages();
      if (hour() >= 8 && x.day !== day()) { x.day = day(); daily(); reapply(); }
      if (hour() >= 8 && hour() <= 22) runQ();
    } catch (e) { console.error('gloom', e); }
  });

  // 신의 툴
  if (FM.Vig && FM.Vig.KINDS) {
    Object.assign(FM.Vig.KINDS, { glMid: '🌫️ 우울 중간 드라마 보기', glMax: '🌧️ 우울 맥스 드라마 보기', glLock: '⏳ 우울 사흘 지나 확정시키기', glKey: '🔑 회복 열쇠 하나 얻기', glNext: '🌧️ 우울 다음 회차 바로 보기' });
    const oRun = FM.Vig.run;
    FM.Vig.run = function (kind) {
      const x = st();
      const target = ph => adults().filter(v => !GM.gone(v) && G(v.id).ph === ph).sort((a, b) => b.depression - a.depression)[0] || adults().filter(v => !GM.gone(v) && G(v.id).ph === 0).sort(() => Math.random() - 0.5)[0];
      if (kind === 'glMid') { const v = target(0); if (!v) return; v.depression = 55; x.prev[v.id] = 55; G(v.id).ph = 0; stages(); return FM.Cut.manual(() => runQ(true)); }
      if (kind === 'glMax') { const v = target(1); if (!v) return; if (G(v.id).ph === 0) { G(v.id).ph = 1; holderOf(v); } v.depression = 100; x.prev[v.id] = 100; stages(); return FM.Cut.manual(() => runQ(true)); }
      if (kind === 'glLock') { const v = adults().find(v => G(v.id).ph === 2); if (!v) return FM.UI.toast('맥스 상태인 주민이 없어요'); lock(v); return FM.Cut.manual(() => runQ(true)); }
      if (kind === 'glKey') { const v = adults().find(v => G(v.id).ph >= 1 && !x.keys[v.id]); if (!v) return FM.UI.toast('열쇠가 필요한 주민이 없어요'); x.keys[v.id] = true; if (v.gDark) G(v.id).mask = 3; return FM.UI.toast(`🔑 ${v.name}: 「${GL(v).key}」`); }
      if (kind === 'glNext') { if (!x.q.length) return FM.UI.toast('대기 중인 회차가 없어요'); return FM.Cut.manual(() => runQ(true)); }
      return oRun.apply(this, arguments);
    };
  }
})();
