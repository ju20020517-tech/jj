/* =========================================================
 *  주민 이야기 (40명 × 5편) + 플레이어 연애 루트 (고백 · 질투 · 위기)
 *   데이터는 solo1.js ~ solo8.js 에서 FM.solo(castId, {...}) 로 넣어요.
 *   · 이야기: 친밀도가 쌓이면 대화에 「📖 요즘 무슨 일 있어?」가 떠요 → 그 회차 재생
 *   · 연애 루트: 설렘이 차오르면 주민 쪽에서 먼저 「💗 …할 말이 있는 눈치다」
 *   · 연애 없는 어른 셋(말순 · 만수 · 세바스찬)은 친밀 루트 3편
 *  줄 표기 (문자열): 'A:대사' 'a:작은 대사' 'B:' 'b:' 'C:' 'P:' 'p:' · 'T:플레이어 속마음' 't:A 속마음'
 *                   'N:해설' · '_' 또는 '_3000' 침묵 · 'F:회상1|회상2' 세피아 회상 · 'Z' 멀어지는 카메라
 *  {o} = 질투 편의 '그 사람' 이름 · {me} = 플레이어 이름
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM, Sim = FM.Sim, Soc = FM.Soc, N = FM.Note;
  if (!Sim || !Soc || !N || !FM.Cut) return;
  const P = 'P';
  const S = () => Sim.get();
  const day = () => Sim.time.day(), hour = () => Sim.time.hour();
  const byCast = id => S().villagers.find(v => v.castId === id);
  const rel = v => Soc.rel(v.id, P);
  const fp = v => (v ? rel(v).friendship_point || 0 : 0);
  const rom = v => (v ? (Soc.F(v.id, P) || {}).romance || 0 : 0);
  const awake = v => v && !(v.act && v.act.id === 'sleep') && !(v.status && v.status.hospital) && !v.sceneId;
  const st = () => { const s = S(); return s.solo || (s.solo = { day: -1, n: 0 }); };
  const SOLO = (FM.SOLO = {});
  const FP = [4, 14, 28, 42, 58];          // 이야기 n편을 보려면 필요한 친밀도
  const FR = [50, 65, 80];                 // 친밀 루트 (연애 없는 어른)
  const PER_DAY = 2;                       // 하루에 볼 수 있는 이야기 수 (섬 전체)

  // 줄 → 비트 ---------------------------------------------------
  function beat(l, sub) {
    l = sub(l);
    if (l === 'Z') return { zoomOut: 'A', t: 2600 };
    if (l[0] === '_') return { silence: +l.slice(1) || 2200 };
    if (l === '!') return { fx: 'shock' };   // 애니식 충격 컷
    const k = l[0], t = l.slice(2);
    if (k === 'N') return { narr: t, who: '' };
    if (k === 'F') return [{ filter: 'sepia' }, { film: t.split('|').map(x => ({ text: x })) }, { filter: null }];
    if (k === 'T') return { say: 'P', text: t, bubble: 'thought' };
    if (k === 't') return { say: 'A', text: t, bubble: 'thought' };
    const up = k.toUpperCase(); const b = { say: up, text: t }; if (k !== up) b.bubble = 'small';
    return b;
  }
  const beats = (ls, sub) => (ls || []).flatMap(l => { const b = beat(l, sub); return Array.isArray(b) ? b : [b]; });

  // 회차 하나 → 드라마 --------------------------------------------
  // e: { t 제목, at 장소, w:[castId…] 함께 나오는 사람, l:[줄], c:{ q, o:[[선택지, [줄], 친밀도±, 설렘±]] }, e 마지막 한 줄, k 카드 줌 }
  function makeEp(cid, d, e, extra) {
    return ch => {
      const A = byCast(cid); if (!A) return null;
      const C = { A, P: S().player };
      const keys = ['B', 'C', 'D'];
      for (const [i, w] of (e.w || []).entries()) { const v = w === '@o' ? extra && extra.o : byCast(w); if (!v || !awake(v)) return null; C[keys[i]] = v; }
      const sub = s => s.replace(/\{o\}/g, extra && extra.o ? extra.o.name : '그 사람').replace(/\{me\}/g, C.P.name || '너');
      const b = beats(e.l, sub);
      if (e.c) {
        const then = {};
        e.c.o.forEach((o, i) => { then['o' + i] = beats(o[1], sub); });
        b.push({ choice: { id: 'sc', title: sub(e.c.q), opts: e.c.o.map((o, i) => ({ v: 'o' + i, label: sub(o[0]) })) }, then });
      }
      if (e.x) b.push({ filter: null }, ...beats(e.x, sub));   // C파트: 엔딩 직전의 짧은 후일담
      if (extra && extra.next) b.push({ silence: 900 }, { narr: '다음 화 ― 「' + extra.next + '」', who: '' });   // 다음 화 예고
      b.push({ zoomOut: 'A', t: 3000 }, { outcome: 'next', endText: [e.t, sub(e.e || '')] });
      return {
        cast: C, beats: b, place: e.at || d.at || 'plaza', bgm: e.bgm || d.bgm || 'calm',
        resolve: r => {
          r = r || {};
          const i = r.sc ? +String(r.sc).slice(1) : -1, o = e.c && e.c.o[i];
          if (o && o[2]) Soc.addFriend(A.id, P, o[2], Math.round(o[2] / 2), e.t);
          if (o && o[3]) Soc.addRomance(A.id, P, o[3], e.t);
          if (!e.c) Soc.addFriend(A.id, P, 3, 2, e.t);
          if (e.k && d.card) N.give('solo_' + cid);
          if (e.res) e.res(r, C, ch, i);
          if (extra && extra.res) extra.res(r, C, ch, i);
        },
      };
    };
  }

  // 연애 시작 (플레이어 고백과 같은 처리)
  function startDating(v) {
    const r = rel(v), p = S().player;
    r.status = 'DATING'; r.since = day(); r.lastDate = day(); r.bond = null; p.lover = v.id;
    if (Soc.endCrush) try { Soc.endCrush(v); } catch (e) { /* 무시 */ }
    Sim.log('couple', `💕 ${v.name}이(가) ${p.name}에게 고백해서 연인이 되었어요!`, [P, v.id], 3, { newsKind: 'couple' });
    if (FM.RelMap && FM.RelMap.confirm) try { FM.RelMap.confirm(v.id, P, 'drama', true); } catch (e) { /* 무시 */ }
  }
  const datingMe = v => rel(v).status === 'DATING' || rel(v).status === 'MARRIED' || Soc.partnerOf(P) === v.id;
  // 질투 편의 '그 사람': 플레이어와 가장 친한 다른 주민
  const rivalFor = v => S().villagers.filter(o => o !== v && o.castId && !o.child && awake(o)).sort((a, b) => fp(b) - fp(a))[0];

  // 등록 -----------------------------------------------------------
  FM.solo = function (cid, d) {
    SOLO[cid] = d;
    const nm = (FM.NOTE_DATA && FM.NOTE_DATA[cid] && FM.NOTE_DATA[cid].n) || d.n || cid;
    if (d.card) N.card({ id: 'solo_' + cid, about: cid, chain: 'S_' + cid, title: d.card[0], text: d.card[1], key: true });
    // ① 이야기 5편
    N.chain('S_' + cid, {
      title: `${nm}의 이야기`, cast: [cid], book: 'solo', label: k => `${nm}의 이야기 · ${k + 1}/5`,
      doneMsg: () => `📖 「${nm}의 이야기」 — 다섯 편을 다 봤어요`,
      eps: d.eps.map((e, i) => ({ title: e.t, make: makeEp(cid, d, e, d.eps[i + 1] ? { next: d.eps[i + 1].t } : null) })),
    });
    // ② 연애 루트 (또는 친밀 루트)
    if (d.rom) {
      const R = d.rom, ex = {};
      const eps = [
        { title: R[0].t, make: ch => makeEp(cid, d, R[0], { res: (r, C, c2, i) => {
          const v = C.A;
          if (i === 0) startDating(v);
          else { Soc.addRomance(v.id, P, -18, '고백 거절'); const s2 = N.chainState('R_' + cid); s2.no = true; }
        } })(ch) },
        { title: R[1].t, make: ch => { ex.o = rivalFor(byCast(cid)); return makeEp(cid, d, R[1], ex)(ch); } },
        { title: R[2].t, make: ch => makeEp(cid, d, R[2], { res: (r, C, c2, i) => {
          if (i === 0) { Soc.addRomance(C.A.id, P, 15, '위기를 넘김'); rel(C.A).boredom = 0; }
          else Soc.addRomance(C.A.id, P, -12, '위기');
        } })(ch) },
      ];
      N.chain('R_' + cid, { title: `${nm} 연애 루트`, cast: [cid], book: 'rom', label: k => `${nm} · ${['고백', '질투', '위기'][k]}`,
        doneMsg: s2 => (s2.no ? null : `💞 「${nm}」 연애 루트를 끝까지 함께했어요`), eps });
    } else if (d.fr) {
      N.chain('R_' + cid, { title: d.frTitle || `${nm} 친밀 루트`, cast: [cid], book: 'rom', label: k => `${d.frTitle || nm + ' 친밀 루트'} · ${k + 1}/3`,
        doneMsg: () => `🤝 「${d.frTitle || nm + ' 친밀 루트'}」 — ${d.frDone || '끝까지 함께했어요'}`,
        eps: d.fr.map(e => ({ title: e.t, make: makeEp(cid, d, e) })) });
    }
  };

  // C파트 붙이기: FM.soloX(cid, { '회차 제목': [줄…] })
  FM.soloX = function (cid, map) { const d = SOLO[cid]; if (!d) return; for (const e of [...d.eps, ...(d.rom || []), ...(d.fr || [])]) if (map[e.t]) e.x = map[e.t]; };

  // 다음 회차를 볼 수 있나 ------------------------------------------
  const today = () => { const s = st(); if (s.day !== day()) { s.day = day(); s.n = 0; } return s; };
  const inH = h => { const x = hour(); return x >= h[0] && x <= h[1]; };
  function nextSolo(v) {
    const d = SOLO[v.castId]; if (!d) return null;
    const ch = N.chainState('S_' + v.castId); if (!ch || ch.done) return null;
    const e = d.eps[ch.ep]; if (!e) return null;
    if (fp(v) < FP[ch.ep] || (ch.ep > 0 && day() < ch.at + 1) || !inH(e.h || [7, 22])) return null;
    if ((e.w || []).some(w => !awake(byCast(w)))) return null;
    return ch.ep;
  }
  function nextRom(v) {
    const d = SOLO[v.castId]; if (!d || (!d.rom && !d.fr)) return null;
    const ch = N.chainState('R_' + v.castId); if (!ch || ch.done) return null;
    if (d.fr) { const e = d.fr[ch.ep]; if (!e || fp(v) < FR[ch.ep] || (ch.ep > 0 && day() < ch.at + 2) || (e.w || []).some(w => !awake(byCast(w)))) return null; return ch.ep; }
    if (!Soc.canRomance || !Soc.canRomance(v.id, P)) return null;
    if (ch.ep === 0) {
      if (datingMe(v)) { ch.ep = 1; ch.at = day(); return null; }    // 플레이어가 먼저 고백해서 사귀게 됨
      if (Soc.partnerOf(P) || Soc.partnerOf(v.id) || rom(v) < 50 || fp(v) < 45) return null;
      if (day() < (FM.UNLOCK ? FM.UNLOCK.love : 8)) return null;   // 해금: 플레이어 연애는 2주차부터
      return 0;
    }
    if (!datingMe(v)) return null;
    const since = rel(v).since || ch.at;
    if (ch.ep === 1 && day() >= Math.max(since + 2, ch.at + 1) && rivalFor(v)) return 1;
    if (ch.ep === 2 && day() >= ch.at + 3) return 2;
    return null;
  }
  FM.Solo = { next: nextSolo, nextRom, FP, st };

  // 대화창에 회차 입구 ------------------------------------------------
  const oOpts = Soc.talkOptions;
  Soc.talkOptions = function (v) {
    const O = oOpts.apply(this, arguments);
    try {
      if (!v || !v.castId || !SOLO[v.castId] || v.balloon) return O;
      const add = [];
      if (today().n < PER_DAY) {
        if (nextRom(v) != null) add.push({ id: 'soloRom', label: SOLO[v.castId].fr ? '🍵 (뭔가 같이 하고 싶은 눈치다)' : '💗 (…할 말이 있는 눈치다)' });
        else if (nextSolo(v) != null) add.push({ id: 'soloEp', label: '📖 "요즘 무슨 일 있어?"' });
      }
      if (add.length) O.splice(0, 0, ...add);
    } catch (e) { console.error('solo opts', e); }
    return O;
  };
  const oChoose = Soc.playerChoose;
  Soc.playerChoose = function (v, id) {
    if (id === 'soloEp' || id === 'soloRom') {
      const rom2 = id === 'soloRom', k = rom2 ? nextRom(v) : nextSolo(v);
      if (k == null) return { text: '…아, 아니야. 다음에 말할게.', options: Soc.talkOptions(v) };
      today().n++;
      setTimeout(() => N.play((rom2 ? 'R_' : 'S_') + v.castId, k, true), 60);
      return { text: '…', close: true, options: [] };
    }
    return oChoose.apply(this, arguments);
  };

  // 수첩 프로필에 이야기 · 루트 진행 ------------------------------------
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  N.pageExtra = v => {
    const d = SOLO[v.castId]; if (!d) return '';
    const ch = N.chainState('S_' + v.castId) || { ep: 0 };
    const rows = d.eps.map((e, i) => i < ch.ep ? `<li class="on">${i + 1}. ${esc(e.t)}</li>` : i === ch.ep ? `<li>${i + 1}. ??? <small>친밀도 ${FP[i]}</small></li>` : `<li class="lock">${i + 1}. ???</li>`).join('');
    const rc = N.chainState('R_' + v.castId) || { ep: 0 };
    const rl = d.rom ? d.rom : d.fr;
    const rr = !rl || rc.ep === 0 ? '' : `<h6>${d.fr ? '🤝 ' + esc(d.frTitle || '친밀 루트') : '💗 연애 루트'}</h6><ul class="so-eps">${rl.map((e, i) => i < rc.ep ? `<li class="on">${esc(e.t)}</li>` : '<li class="lock">???</li>').join('')}</ul>`;
    return `<div class="nt-solo"><h6>📖 ${esc(v.name)}의 이야기 <small>${ch.ep}/5</small></h6><ul class="so-eps">${rows}</ul>${rr}</div>`;
  };

  // 신의 도구 ----------------------------------------------------------
  if (FM.Vig && FM.Vig.KINDS) {
    FM.Vig.KINDS.solo = '📖 가까운 주민 이야기 다음 편';
    const orig = FM.Vig.run;
    FM.Vig.run = function (kind) {
      if (kind === 'solo') {
        const p = S().player;
        const vs = S().villagers.filter(v => v.castId && SOLO[v.castId] && awake(v)).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z));
        for (const v of vs) { const ch = N.chainState('S_' + v.castId); if (ch.done) continue; if (N.play('S_' + v.castId, ch.ep, true)) return; }
        return FM.UI.toast('볼 수 있는 이야기가 없어요');
      }
      return orig.apply(this, arguments);
    };
  }
})();
