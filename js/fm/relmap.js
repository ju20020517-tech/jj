/* =========================================================
 *  🕸️ 관계도 — 채워 가는 방식 (스토리 바이블 「관계도」)
 *   · 처음엔 플레이어와 인사한 주민 얼굴만. 말 걸기 전 주민은 실루엣
 *   · 선이 생기는 법: 직접 보기(서로 다른 날 5번) · 대화 중 언급 · 소문(점선 ?) · 드라마 시청 · 비밀 연쇄 · 유진 사진
 *   · 정보 단계: ? → 추측 → 확인 → 자세히
 *   · 하루에 새로 확정되는 선은 3개까지, 확인한 지 3일 지나면 흐려짐
 *   · 완성률 10 · 25 · 50 · 75 · 100% 보상, 선마다 메모 · 핀
 *   · 🗞️ 소문 탭: 들은 소문 목록 (뉴스·소식 앱 대신)
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM, Sim = FM.Sim, Soc = FM.Soc, UI = FM.UI, RX = FM.Rel;
  if (!Sim || !Soc || !UI || !RX) return;
  const P = 'P';
  const S = () => Sim.get();
  const day = () => Sim.time.day();
  const pick = a => a[(Math.random() * a.length) | 0];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const toast = t => FM.bus.emit('toast', t);
  const key = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
  const relRO = (a, b) => S().rel[key(a, b)] || null;
  const byId = id => Sim.byId(id);
  const nm = id => (byId(id) || {}).name || '?';
  const J = t => (FM.josa ? FM.josa(t) : t);
  const RM = (FM.RelMap = {});
  const CAP = 3;
  const V = () => S().villagers.filter(v => !v.child && v.castId && RX.TAGS[v.castId]);

  // ---------------------------------------------------------
  // 저장 상태
  // ---------------------------------------------------------
  function st() {
    const s = S(); if (!s) return null;
    const m = s.rmap || (s.rmap = { know: {}, met: {}, conf: { day: 0, n: 0 }, pend: [], reward: {}, all: false, keyDone: {} });
    if (m.conf.day !== day()) m.conf = { day: day(), n: 0 };
    if (!m.seeded) {
      m.seeded = true;
      for (const v of V()) { const r = relRO(v.id, P); if (r && (r.friendship_point || 0) > 8) m.met[v.id] = 1; }
    }
    return m;
  }
  RM.state = st;
  const K = (a, b) => { const m = st(); const k = key(a, b); return m.know[k] || (m.know[k] = { lv: -1, seen: 0, sd: 0 }); };
  const KRO = (a, b) => st().know[key(a, b)] || null;

  // 지금 실제 관계 (관계도 색)
  const CHAINS = [{ id: 'B', cast: ['c13', 'c26', 'c38'] }];
  function chainOf(A, B) {
    for (const c of CHAINS) if (c.cast.includes(A.castId) && c.cast.includes(B.castId)) return c;
    return null;
  }
  function actual(a, b) {
    const A = byId(a), B = byId(b); if (!A || !B) return 'plain';
    const r = relRO(a, b); if (!r) return 'plain';
    if (r.status === 'DATING' || r.status === 'MARRIED') return 'love';
    const ch = chainOf(A, B);
    if (ch && FM.Note && FM.Note.chainState && FM.Note.chainState(ch.id).done) return 'key';
    if (r.bond === 'RIVAL' || r.bond === 'RIVAL_FRIEND') return 'rival';
    if (r.bond === 'MENTOR') return 'mentor';
    if (r.bond === 'GUARD') return 'guard';
    const s = r.friendship_stage;
    return s === 'FOE' ? 'foe' : s === 'AWKWARD' ? 'awk' : s === 'BEST_FRIEND' ? 'best' : s === 'FRIEND' || s === 'GOOD_FRIEND' ? 'friend' : 'plain';
  }
  RM.actual = actual;
  const KIND = {
    friend: { name: '친구', c: '#4cae6e', w: 2.4, dash: '' },
    best: { name: '절친', c: '#2f9a58', w: 4.6, dash: '' },
    foe: { name: '앙숙', c: '#d9483b', w: 3, dash: '' },
    awk: { name: '껄끄러움', c: '#d9483b', w: 2, dash: '5 4' },
    rival: { name: '라이벌', c: '#e7b416', w: 2.6, dash: '', mid: '⚡' },
    mentor: { name: '사제', c: '#5b8fc9', w: 2.6, dash: '', mid: '📖' },
    guard: { name: '보호자', c: '#8a7a5c', w: 2.6, dash: '', mid: '☂️' },
    love: { name: '연애', c: '#ef6f9a', w: 3.4, dash: '' },
    key: { name: '비밀 연쇄', c: '#b08a3e', w: 2.6, dash: '', mid: '🔑' },
    plain: { name: '아는 사이', c: '#a7a196', w: 1.4, dash: '' },
  };
  RM.KIND = KIND;

  // ---------------------------------------------------------
  // 선 알아내기
  // ---------------------------------------------------------
  const MSG = (o, n, A, B) => {
    const bad = x => x === 'foe' || x === 'awk', good = x => x === 'friend' || x === 'best';
    if (bad(o) && !bad(n)) return `어? ${A}와(과) ${B}, 화해했네`;
    if (!bad(o) && bad(n)) return `어? ${A}와(과) ${B}, 사이가 틀어졌네`;
    if (o === 'friend' && n === 'best') return `${A}와(과) ${B}, 더 가까워졌네`;
    if (good(o) && n === 'plain') return `${A}와(과) ${B}, 요즘 좀 멀어졌나 봐`;
    if (n === 'love') return `어머, ${A}와(과) ${B}… 사귀나 봐`;
    if (n === 'crush') return `${A}와(과) ${B}… 한쪽이 좋아하고 있었어`;
    if (n === 'affair') return `${A}와(과) ${B}… 몰래 만나는 사이였어`;
    return `${A}와(과) ${B} 사이가 달라졌어요`;
  };
  // src: seen · talk · drama · chain · photo · detail
  function confirm(a, b, src, quiet) {
    if (!a || !b || a === b || a === P || b === P) return false;
    const A = byId(a), B = byId(b); if (!A || !B || A.child || B.child) return false;
    const m = st(), k = K(a, b), now = RM.actual(a, b);
    if (k.lv >= 2) {
      const old = k.kind; k.kind = now; k.at = day();
      if (src === 'detail') k.lv = 3;
      if (old !== now && !quiet && now !== 'plain') toast(`🕸️ ${J(MSG(old, now, A.name, B.name))}`);
      return true;
    }
    if (m.conf.n >= CAP && src !== 'chain') {
      if (!m.pend.some(p => p[0] === a && p[1] === b)) m.pend.push([a, b, src]);
      return false;
    }
    if (src !== 'chain') m.conf.n++;
    const wasGuess = k.lv === 1, guess = k.guess, fake = k.fake;
    k.lv = src === 'detail' ? 3 : 2; k.kind = now; k.at = day(); k.src = src;
    if (wasGuess && (fake || (guess && guess !== now))) { k.torn = day(); k.fake = false; if (!quiet) toast(`✂️ 소문이 틀렸어요 — ${J(`${A.name}와(과) ${B.name}`)}은(는) 사실 ${KIND[now].name}`); }
    else if (!quiet && now !== 'plain') toast(`🕸️ 관계도에 새 선: ${J(`${A.name} — ${B.name}`)} (${KIND[now].name})`);
    reward();
    return true;
  }
  RM.confirm = confirm;
  // 회색 흐린 선 '?'
  function faint(a, b) { const k = K(a, b); if (k.lv < 0) k.lv = 0; }
  // 소문으로 그린 점선 '추측'
  function guess(a, b, kind, fake) {
    const k = K(a, b); if (k.lv >= 2) return;
    k.lv = 1; k.guess = kind; k.fake = !!fake; k.gday = day();
  }
  RM.guess = guess;
  // 직접 보기: 서로 다른 날 5번
  function sight(a, b) {
    const k = K(a, b);
    if (k.sd === day()) return;
    k.sd = day(); k.seen = (k.seen || 0) + 1;
    if (k.seen >= 5 || (k.lv >= 2 && day() - (k.at || 0) >= 1)) confirm(a, b, 'seen');
    else faint(a, b);
  }
  RM.sight = sight;
  FM.bus.on('day', () => {
    try {
      const m = st(); if (!m) return;
      const q = m.pend.splice(0, CAP);
      for (const [a, b, src] of q) confirm(a, b, src);
    } catch (e) { console.error('rmap day', e); }
  });
  // 매시간: 플레이어 근처에서 붙어 있는 두 사람
  FM.bus.on('hour', () => {
    try {
      const p = S().player; if (!p) return;
      const vs = V().filter(v => v.loc === p.loc && Math.hypot(v.x - p.x, v.z - p.z) < 18 && !(v.act && v.act.id === 'sleep'));
      for (let i = 0; i < vs.length; i++) for (let j = i + 1; j < vs.length; j++) if (Math.hypot(vs[i].x - vs[j].x, vs[i].z - vs[j].z) < 4) sight(vs[i].id, vs[j].id);
      keyLines();
    } catch (e) { console.error('rmap hour', e); }
  });
  FM.bus.on('rxMeet', e => { try { if (e.seen) sight(e.a, e.b); } catch (er) { /* */ } });
  // 드라마를 보면 그 드라마의 관계 하나 (A–B)
  FM.bus.on('rxDramaSeen', e => { try { confirm(e.a, e.b, 'drama'); } catch (er) { /* */ } });
  if (FM.Cut && FM.Cut.enqueue) {
    const oEnq = FM.Cut.enqueue;
    FM.Cut.enqueue = function (c) {
      try {
        if (c && c.cast && c.cast.A && c.cast.B && c.dkind !== 'relation' && !c._rm) {
          c._rm = 1; const a = c.cast.A.id, b = c.cast.B.id, o = c.resolve;
          c.resolve = function () { try { confirm(a, b, 'drama'); } catch (e) { /* */ } return o ? o.apply(this, arguments) : undefined; };
        }
      } catch (e) { /* */ }
      return oEnq.apply(this, arguments);
    };
  }
  // 비밀 연쇄가 풀리면 열쇠 선
  function keyLines() {
    const m = st();
    for (const c of CHAINS) {
      if (m.keyDone[c.id] || !FM.Note || !FM.Note.chainState || !FM.Note.chainState(c.id).done) continue;
      m.keyDone[c.id] = day();
      const vs = c.cast.map(id => S().villagers.find(v => v.castId === id)).filter(Boolean);
      for (let i = 0; i < vs.length; i++) for (let j = i + 1; j < vs.length; j++) confirm(vs[i].id, vs[j].id, 'chain', true);
      toast('🔑 관계도에 열쇠 선이 이어졌어요');
    }
  }
  // 소문을 들으면 점선
  const RK = { couple: 'love', wedding: 'love', fight: 'awk', friend: 'friend' };
  FM.bus.on('rumor', r => {
    try {
      const w = (r.who || []).filter(id => id !== P && byId(id)); if (w.length < 2 || !RK[r.kind]) return;
      guess(w[0], w[1], RK[r.kind], r.fake);
    } catch (e) { /* */ }
  });
  // 유진의 증거 사진(직업 상호작용) → 실선
  if (FM.JobInt) FM.bus.on('relPhoto', e => { try { confirm(e.a, e.b, 'photo'); } catch (er) { /* */ } });

  // ---------------------------------------------------------
  // 대화: 얼굴 채우기 · "요즘 친한 사람 있어?"
  // ---------------------------------------------------------
  const oTalk = Soc.playerTalk;
  Soc.playerTalk = function (v) {
    try { if (v && !v.child) { const m = st(); if (m && !m.met[v.id]) m.met[v.id] = day() || 1; } } catch (e) { /* */ }
    return oTalk.apply(this, arguments);
  };
  const pfp = v => (relRO(v.id, P) || {}).friendship_point || 0;
  function ask(v) {
    const m = st(); const back = Soc.talkOptions(v);
    const f = pfp(v);
    if (f < 30) return { text: pick(['음… 아직 잘 모르겠어요. 섬 사람들이랑 그렇게 친하진 않아서.', '그런 얘기는… 좀 더 친해지면요?']), options: back };
    if ((m.asked || (m.asked = {}))[v.id] === day()) return { text: '오늘은 아까 다 말했잖아~', options: back };
    m.asked[v.id] = day();
    const rels = V().filter(o => o.id !== v.id).map(o => ({ o, r: relRO(v.id, o.id) })).filter(x => x.r);
    const unknown = x => { const k = KRO(v.id, x.o.id); return !k || k.lv < 2; };
    const friends = rels.filter(x => x.r.friendship_point >= 30).sort((x, y) => (unknown(y) - unknown(x)) || (y.r.friendship_point - x.r.friendship_point));
    const lines = [];
    const t = friends[0];
    if (t) { lines.push(t.r.friendship_point >= 70 ? `${t.o.name}? 제 절친이에요. 말 안 해도 다 알아요.` : `요즘 ${t.o.name}(이)랑 자주 놀아요!`); confirm(v.id, t.o.id, 'talk', true); }
    if (f >= 70) {
      const bad = rels.filter(x => x.r.friendship_point <= -20).sort((x, y) => x.r.friendship_point - y.r.friendship_point)[0];
      if (bad) { lines.push(`…솔직히 ${bad.o.name}은(는) 좀 불편해요. 이건 우리끼리 얘기예요.`); confirm(v.id, bad.o.id, 'talk', true); }
      // 둘 다와 절친이면 관계 이력까지 (자세히)
      if (t && pfp(t.o) >= 70) { confirm(v.id, t.o.id, 'detail', true); lines.push(`${t.o.name}(이)랑은… 있잖아요, 처음엔 별로였어요. 근데 어느 날부터 그냥 편해졌어요.`); }
    }
    if (!lines.length) return { text: '요즘은… 딱히 친한 사람이 없네요. 혼자가 편해서요.', options: back };
    toast('🕸️ 관계도에 적었어요');
    return { text: J(lines.join(' ')), options: back };
  }
  const oChoose = Soc.playerChoose;
  Soc.playerChoose = function (v, id, arg) {
    if (id === 'rmAsk' && v) { try { return ask(v); } catch (e) { console.error('rmAsk', e); } }
    const r = oChoose.apply(this, arguments);
    try {
      if (id === 'tmOthers' && r && r.options && !r.options.some(o => o.id === 'rmAsk')) r.options.splice(1, 0, { id: 'rmAsk', label: '👥 요즘 친한 사람 있어?' });
      if (id === 'rumorCheck' && FM.Rumor) {
        const rr = FM.Rumor.book().find(x => x.key === arg);
        const w = rr && (rr.who || []).filter(x => x !== P && byId(x));
        if (rr && w && w.length >= 2) { if (rr.debunked) { const k = K(w[0], w[1]); if (k.lv === 1) { k.fake = true; confirm(w[0], w[1], 'talk'); } } else if (rr.sure) confirm(w[0], w[1], 'talk', true); }
      }
    } catch (e) { /* */ }
    return r;
  };

  // ---------------------------------------------------------
  // 완성률 · 보상
  // ---------------------------------------------------------
  function progress() {
    const vs = V(); let tot = 0, got = 0;
    for (let i = 0; i < vs.length; i++) for (let j = i + 1; j < vs.length; j++) {
      const a = vs[i].id, b = vs[j].id;
      if (actual(a, b) === 'plain') continue;
      tot++; const k = KRO(a, b); if (k && k.lv >= 2) got++;
    }
    return { tot, got, pct: tot ? Math.floor(got / tot * 100) : 0 };
  }
  RM.progress = progress;
  const REWARD = [[10, 300, '🎁 관계도 10% — 300코인'], [25, 800, '🎁 관계도 25% — 800코인'], [50, 1500, '🎁 관계도 50% — 1,500코인'], [75, 2500, '🎁 관계도 75% — 2,500코인'], [100, 5000, '🏅 칭호 「섬의 모든 걸 아는 사람」 + 5,000코인']];
  function reward() {
    const m = st(); if (m.all) return;
    const p = progress(); if (p.tot < 5) return;
    for (const [n, coins, label] of REWARD) if (p.pct >= n && !m.reward[n]) {
      m.reward[n] = day(); S().player.coins += coins;
      if (n === 100) S().player.title = '섬의 모든 걸 아는 사람';
      toast(label);
    }
  }

  // ---------------------------------------------------------
  // 화면
  // ---------------------------------------------------------
  let tab = 'map', sel = null, edit = null;
  const face = (v, s) => (FM.Face && FM.Face.url ? FM.Face.url(v) : '');
  function edges() {
    const m = st(), out = [];
    // 흐린 '?' 선은 두 번 이상 본 것만, 최근 것 위주로 (너무 많으면 관계도가 지저분해짐)
    const faintOK = new Set(Object.keys(m.know).filter(k => m.know[k].lv === 0 && (m.know[k].seen || 0) >= 2).sort((x, y) => (m.know[y].seen - m.know[x].seen) || (m.know[y].sd - m.know[x].sd)).slice(0, 24));
    for (const k in m.know) {
      const e = m.know[k]; if (e.lv < 0 || (e.lv === 0 && !faintOK.has(k) && !(sel && k.split('|').includes(sel) && (e.seen || 0) >= 2))) continue;
      const [a, b] = k.split('|'); if (!byId(a) || !byId(b)) continue;
      out.push({ a, b, e });
    }
    return out;
  }
  function allEdges() {
    const vs = V(), out = [];
    for (let i = 0; i < vs.length; i++) for (let j = i + 1; j < vs.length; j++) {
      const a = vs[i].id, b = vs[j].id, kd = actual(a, b);
      if (kd !== 'plain') out.push({ a, b, e: { lv: 2, kind: kd, at: day() } });
    }
    return out;
  }
  function lineSvg(x1, y1, x2, y2, e, hi) {
    const old = e.lv >= 2 && day() - (e.at || 0) >= 3;
    let c, w, dash, op = hi ? 1 : 0.8, mid = '';
    if (e.lv === 0) { c = '#b9b2a6'; w = 1.2; dash = '2 4'; op = 0.55; mid = '?'; }
    else if (e.lv === 1) { const g = KIND[e.guess] || KIND.plain; c = g.c; w = 1.6; dash = '1.5 4'; op = 0.75; mid = '?'; }
    else { const g = KIND[e.kind] || KIND.plain; c = g.c; w = g.w; dash = g.dash; mid = g.mid || ''; if (old) op = 0.38; }
    if (sel && !hi) op *= 0.18;
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" ${dash ? `stroke-dasharray="${dash}"` : ''} stroke-linecap="round" opacity="${op.toFixed(2)}"/>`
      + (mid && (hi || (!sel && e.lv !== 0)) ? `<text x="${mx}" y="${my + 4}" text-anchor="middle" font-size="${mid === '?' ? 10 : 11}" font-weight="800" fill="${mid === '?' ? '#8f887c' : c}" opacity="${Math.min(1, op + 0.2).toFixed(2)}">${mid}</text>` : '')
      + (e.torn === day() && hi ? `<text x="${mx}" y="${my - 6}" text-anchor="middle" font-size="12">✂️</text>` : '');
  }
  function mapHtml() {
    const m = st(), vs = V(), cx = 210, cy = 210;
    const pos = {};
    // 아는 주민은 안쪽 고리(얼굴), 아직 모르는 주민은 바깥 고리(작은 실루엣)
    const met = vs.filter(v => m.all || m.met[v.id]), unk = vs.filter(v => !(m.all || m.met[v.id]));
    const R1 = unk.length ? Math.max(92, Math.min(150, 70 + met.length * 7)) : Math.max(110, Math.min(178, 80 + met.length * 5)), R2 = 192;
    met.forEach((v, i) => { const a = i / met.length * Math.PI * 2 - Math.PI / 2; pos[v.id] = [cx + Math.cos(a) * R1, cy + Math.sin(a) * R1]; });
    unk.forEach((v, i) => { const a = (i + 0.5) / unk.length * Math.PI * 2 - Math.PI / 2; pos[v.id] = [cx + Math.cos(a) * R2, cy + Math.sin(a) * R2]; });
    const E = m.all ? allEdges() : edges();
    const hi = e => sel && (e.a === sel || e.b === sel);
    const lines = E.filter(e => !hi(e)).concat(E.filter(hi)).map(e => lineSvg(pos[e.a][0], pos[e.a][1], pos[e.b][0], pos[e.b][1], e.e, hi(e))).join('');
    const PAL = ['#ffd3df', '#d9e4ff', '#fff0b3', '#d9f2df', '#e6dcfb', '#ffe0cc'];
    const nodes = met.map((v, i) => {
      const [x, y] = pos[v.id]; const on = sel === v.id, r = on ? 21 : met.length > 24 ? 14 : 17;
      return `<g class="rm-n${on ? ' on' : ''}" data-v="${v.id}" style="cursor:pointer">
        <circle cx="${x}" cy="${y}" r="${r + 2.5}" fill="#fff" stroke="${on ? '#ff9a7a' : PAL[i % PAL.length]}" stroke-width="${on ? 3.5 : 3}"/>
        <image href="${face(v)}" x="${x - r}" y="${y - r}" width="${r * 2}" height="${r * 2}" clip-path="url(#rmClip)"/>
        <text x="${x}" y="${y + r + 14}" text-anchor="middle" font-size="10" fill="#6a523f" stroke="#fffaf3" stroke-width="3" paint-order="stroke" font-family="Jua, sans-serif">${esc(v.name)}</text></g>`;
    }).join('') + unk.map(v => {
      const [x, y] = pos[v.id];
      return `<g class="rm-n unk" data-v="${v.id}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="7.5" fill="#f3e9dc" stroke="#fff" stroke-width="2"/><circle cx="${x}" cy="${y - 1.6}" r="2.2" fill="#d6c6b2"/><path d="M${x - 3.6},${y + 4.2} q3.6,-5 7.2,0" fill="#d6c6b2"/></g>`;
    }).join('');
    const pl = S().player, meImg = pl && FM.Face && FM.Face.url ? (() => { try { return FM.Face.url(pl); } catch (e) { return ''; } })() : '';
    const p = progress();
    const svg = `<svg class="rm-svg" viewBox="0 0 420 420" role="img" aria-label="관계도"><defs><clipPath id="rmClip" clipPathUnits="objectBoundingBox"><circle cx=".5" cy=".5" r=".5"/></clipPath></defs>${lines}${met.length ? `<circle cx="${cx}" cy="${cy}" r="${R1}" fill="none" stroke="#f6e2d4" stroke-width="1.5" stroke-dasharray="3 6"/>` : ""}<g class="rm-me"><circle cx="${cx}" cy="${cy}" r="27" fill="#fff" stroke="#a9dcf2" stroke-width="4"/>${meImg ? `<image href="${meImg}" x="${cx - 24}" y="${cy - 24}" width="48" height="48" clip-path="url(#rmClip)"/>` : ''}<text x="${cx}" y="${cy + 44}" text-anchor="middle" font-size="11" fill="#5d8fb0" stroke="#fffaf3" stroke-width="3" paint-order="stroke" font-family="Jua, sans-serif">나</text></g>${nodes}</svg>`;
    const marks = REWARD.map(([n]) => `<i style="left:${n}%" class="${m.reward[n] ? 'got' : ''}" title="${n}%"></i>`).join('');
    return `<div class="rm-top"><div class="rm-pct"><b>${m.all ? '전부 보기' : p.pct + '%'}</b><small>${m.all ? '신의 툴 — 완성률 보상 없음' : `알아낸 관계 ${p.got} / ${p.tot}`}</small></div>
        <div class="rm-bar"><span style="width:${m.all ? 100 : p.pct}%"></span>${marks}</div></div>
      <div class="rm-wrap">${svg}</div>
      <div class="rm-leg">${['friend', 'best', 'awk', 'foe', 'rival', 'love', 'crush', 'affair', 'key'].filter(k => KIND[k]).map(k => `<span><svg width="22" height="8"><line x1="1" y1="4" x2="21" y2="4" stroke="${KIND[k].c}" stroke-width="${Math.min(4, KIND[k].w)}" ${KIND[k].dash ? `stroke-dasharray="${KIND[k].dash}"` : ''}/></svg>${KIND[k].mid || ''}${KIND[k].name}</span>`).join('')}<span><svg width="22" height="8"><line x1="1" y1="4" x2="21" y2="4" stroke="#b9b2a6" stroke-width="1.4" stroke-dasharray="2 4"/></svg>?·추측</span></div>
      ${sel ? detail(sel) : `<p class="rm-tip">얼굴을 누르면 그 주민에 대해 아는 것만 보여요. 같이 있는 모습을 서로 다른 날 다섯 번 보거나, 친구에게 물어보거나, 장면을 보면 선이 이어져요.</p>`}`;
  }
  const LV = ['?', '추측', '확인', '자세히'];
  function detail(id) {
    const m = st(), v = byId(id); if (!v) return '';
    const met = m.all || m.met[id];
    const E = (m.all ? allEdges() : edges()).filter(e => e.a === id || e.b === id);
    const known = E.map(x => {
      const o = byId(x.a === id ? x.b : x.a), e = x.e, k = key(x.a, x.b);
      const kn = e.lv >= 2 ? KIND[e.kind] || KIND.plain : e.lv === 1 ? KIND[e.guess] || KIND.plain : null;
      const ago = e.lv >= 2 ? (day() - (e.at || 0) >= 3 ? ` · <em>${day() - e.at}일 전 정보</em>` : day() - (e.at || 0) >= 1 ? ` · ${day() - e.at}일 전` : ' · 오늘') : '';
      const r = relRO(x.a, x.b) || {};
      const more = e.lv >= 3 ? `<div class="rm-hist">${esc([r.history, r.fought ? `${r.fought}일차에 처음 다퉜어요` : '', r.argues ? `말다툼 ${r.argues}번` : '', r.resolved ? '화해한 적 있어요' : ''].filter(Boolean).join(' · ') || '특별한 일 없이 천천히 가까워졌어요')}</div>` : '';
      const memo = (m.memo || {})[k] || '';
      return `<li class="${(m.pin || {})[k] ? 'pin' : ''}"><img src="${face(o)}" alt=""><div><b>${esc(o.name)}</b> <span class="rm-k" style="--c:${kn ? kn.c : '#b9b2a6'}">${kn ? esc((RM.kindName && RM.kindName(x.a, x.b, e.lv >= 2 ? e.kind : e.guess)) || kn.name) : '뭔가 있는 것 같아요'}</span> <small>${LV[e.lv]}${e.lv === 1 ? ' · 소문' : ''}${ago}${e.torn ? ' · ✂️ 바로잡음' : ''}</small>${more}
        ${edit === k ? `<input class="rm-memo-in" data-memo="${k}" maxlength="40" value="${esc(memo)}" placeholder="메모 (예: 둘이 수상함)">` : memo ? `<div class="rm-memo">✏️ ${esc(memo)}</div>` : ''}</div>
        <span class="rm-act"><button data-pin="${k}" title="핀">${(m.pin || {})[k] ? '📌' : '📍'}</button><button data-edit="${k}" title="메모">✏️</button></span></li>`;
    }).join('');
    const unknownN = V().length - 1 - E.length;
    const tags = met ? RX.tagsOf(v).map(t => `<span class="rm-tag">${t}</span>`).join('') : '';
    return `<div class="rm-det"><div class="rm-dh">${met ? `<img src="${face(v)}" alt="">` : '<span class="rm-sil">?</span>'}<div><b>${met ? esc(v.name) : '아직 말을 안 걸어 본 주민'}</b>${tags}</div><button data-close="1">✕</button></div>
      <ul>${known || ''}${unknownN > 0 ? `<li class="unk"><span class="rm-sil">?</span><div>??? <small>다른 주민 ${unknownN}명과의 관계는 아직 몰라요</small></div></li>` : ''}</ul></div>`;
  }
  function rumorHtml() {
    const R = FM.Rumor; const list = R ? R.book().filter(r => !(r.who || []).includes(P) && (r.who || []).some(id => byId(id) && String(r.text).includes(byId(id).name))).reverse() : [];
    if (!list.length) return '<p class="rm-tip">아직 들은 소문이 없어요. 주민과 이야기하거나 엿들으면 여기 적혀요.</p>';
    return `<ul class="rm-rum">${list.map(r => {
      const ppl = (r.who || []).map(byId).filter(Boolean).slice(0, 2);
      const how = r.src === 'told' && r.by ? `${nm(r.by)}에게 들음` : r.src === 'heard' ? '엿들음' : '직접 봄';
      const sure = r.debunked ? '<span class="rm-s bad">❌ 헛소문</span>' : r.sure ? '<span class="rm-s ok">✔ 사실</span>' : '<span class="rm-s">? 확인 전</span>';
      return `<li class="${r.debunked ? 'deb' : ''}"><span class="rm-ri">${r.icon || '🗞️'}</span><div><p>${esc(J(r.text))}</p><small>${r.day}일차 · ${esc(how)}</small></div><span class="rm-rf">${ppl.map(v => `<img src="${face(v)}" alt="">`).join('')}${sure}</span></li>`;
    }).join('')}</ul><p class="rm-tip">💡 소문 속 당사자에게 말을 걸어 <b>🔍 그 소문, 사실이야?</b> 하고 물어보면 확인할 수 있어요. 소문만으로는 관계도에 점선(?)만 그려져요.</p>`;
  }
  function paint(body) {
    if (!body) return;
    const n = FM.Rumor ? FM.Rumor.book().filter(r => (r.at || 0) > (S().rumorSeen || 0)).length : 0;
    body.innerHTML = `<div class="rm"><div class="nb-seg rm-tabs"><button data-tab="map" class="${tab === 'map' ? 'on' : ''}">관계도</button><button data-tab="rum" class="${tab === 'rum' ? 'on' : ''}">들은 소문${n && tab !== 'rum' ? ` <i>${n}</i>` : ''}</button></div>${tab === 'map' ? mapHtml() : rumorHtml()}</div>`;
    if (tab === 'rum') { S().rumorSeen = S().time; const b = document.getElementById('rumorBadge'); if (b) b.dataset.badge = ''; }
    body.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; sel = null; edit = null; paint(body); });
    body.querySelectorAll('.rm-n').forEach(g => g.onclick = () => { sel = sel === g.dataset.v ? null : g.dataset.v; edit = null; paint(body); });
    const m = st();
    body.querySelectorAll('[data-close]').forEach(b => b.onclick = () => { sel = null; paint(body); });
    body.querySelectorAll('[data-pin]').forEach(b => b.onclick = () => { const k = b.dataset.pin; m.pin = m.pin || {}; if (m.pin[k]) delete m.pin[k]; else m.pin[k] = day(); paint(body); });
    body.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => { edit = edit === b.dataset.edit ? null : b.dataset.edit; paint(body); const i = body.querySelector('.rm-memo-in'); if (i) i.focus(); });
    body.querySelectorAll('[data-memo]').forEach(i => {
      const save = () => { m.memo = m.memo || {}; const t = i.value.trim(); if (t) m.memo[i.dataset.memo] = t; else delete m.memo[i.dataset.memo]; edit = null; paint(body); };
      i.onkeydown = e => { if (e.key === 'Enter') save(); };
      i.onblur = save;
    });
  }
  RM.open = function (id) {
    if (!st()) return;
    tab = 'map'; sel = id && byId(id) && !byId(id).child && id !== P ? id : null; edit = null;
    reward();
    UI.modal('관계도', '', b => { const md = b.closest('.md'); if (md) md.classList.add('k-sheet', 'k-rel'); paint(b); }, true);
  };
  RM.openRumors = function () { tab = 'rum'; sel = null; UI.modal('관계도', '', b => { const md = b.closest('.md'); if (md) md.classList.add('k-sheet', 'k-rel'); paint(b); }, true); };
  // 예전 관계도(전부 보이는 것)를 대신함
  if (FM.Drama) { FM.Drama.openMapGod = FM.Drama.openMapAll; FM.Drama.openMap = id => RM.open(id); FM.Drama.openMapAll = () => RM.open(); }

  // 신의 툴: 관계도 전부 보기 (켜는 동안 보상 없음)
  if (FM.Vig && FM.Vig.KINDS) {
    FM.Vig.KINDS.rmAll = '🕸️ 관계도 전부 보기 켜기/끄기 (켜면 완성률 보상 없음)';
    const oRun = FM.Vig.run;
    FM.Vig.run = function (kind) {
      if (kind === 'rmAll') { const m = st(); m.all = !m.all; return toast(m.all ? '🕸️ 관계도 전부 보기 ON (보상 없음)' : '🕸️ 관계도 전부 보기 OFF'); }
      return oRun.apply(this, arguments);
    };
  }
})();
