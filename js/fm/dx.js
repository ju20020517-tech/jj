/* =========================================================
 *  드라마 늘리기 — 원래 대본 사이에 장면(줄)을 끼워 넣어 한 편을 1분 이상으로
 *   FM.DX.d(castId, '일상·상호작용 제목', [[i, '줄', …], …])  → D2DATA 의 s 에서 i번째 줄 뒤에 끼움 (i = -1 이면 맨 앞)
 *   FM.DX.s(castId, '이야기 제목', [[i, '줄', …], …])          → FM.SOLO 의 eps / rom / fr 의 l 에서 i번째 줄 뒤에 끼움
 *   FM.DX.o(castId, '제목', 선택지번호, [[i, '줄', …]])        → 그 회차 선택지 결과 줄에 끼움
 *   i 는 언제나 '원래 대본' 기준 (뒤에서부터 끼우므로 서로 밀리지 않음)
 *   FM.DX.cut('컷신 제목', { a:[…], z:[…], br:{ 선택값:[…] }, all:[…], sty:1 })
 *     → 재생 직전 컷신 대본(beats)에 끼움. a = 첫 장면 뒤, z = 선택지(없으면 마무리) 앞,
 *       br = 그 선택 결과 끝, all = 모든 선택 결과 끝. 줄 형식: 'N:해설' 'A:대사' 'a:작게' 'T:속마음' '_2400'
 *       제목 대신 'L:회차 표시(epLabel)', 겹치는 제목은 '제목|회차 표시' 로도 걸 수 있음. {A} {B} {C} 는 그 배역 이름. 그 배역이 없는 편이면 그 줄은 건너뜀. sty:1 이면 주민 말투를 입힘
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM; if (!FM) return;
  const ins = (arr, adds) => {
    if (!arr || !adds) return;
    for (const [i, ...ls] of adds.slice().sort((a, b) => b[0] - a[0])) arr.splice(Math.min(arr.length, i + 1), 0, ...ls);
  };
  const findD = (cid, t) => { const D = FM.D2DATA && FM.D2DATA[cid]; if (!D) return null; return (D.d || []).concat(D.i || []).find(e => e.t === t) || null; };
  // 같은 제목이 둘 이상이면 '제목#2' 처럼 몇 번째인지 적음
  const findS = (cid, t) => { const D = FM.SOLO && FM.SOLO[cid]; if (!D) return null; const m = /^(.*)#(\d+)$/.exec(t); const tt = m ? m[1] : t, n = m ? +m[2] : 1; return (D.eps || []).concat(D.rom || [], D.fr || []).filter(e => e.t === tt)[n - 1] || null; };
  const miss = [];
  // ── 컷신 대본 늘리기 ──
  const CUT = {};
  const beat = (str, C, sty) => {
    if (typeof str !== 'string') return str;
    const nm = k => (C[k] ? (C[k].id === 'P' ? '나' : C[k].name) : '');
    const fill = t => t.replace(/\{([A-Z])\}/g, (_, k) => nm(k));
    if (str[0] === '_') return { silence: +str.slice(1) || 2400 };
    const m = /^([A-Za-z]):(.*)$/s.exec(str); if (!m) return { narr: fill(str) };
    const r = m[1], t = fill(m[2]);
    if (r === 'N') return { narr: t };
    if (r === 'T') return C.P ? { say: 'P', text: t, bubble: 'thought' } : null;
    const R = r.toUpperCase(); const v = C[R]; if (!v) return null;
    const tx = sty && v.id !== 'P' && FM.L && FM.L.sty ? FM.L.sty(v, t) : t;
    return r === R ? { say: R, text: tx } : { say: R, text: tx, bubble: 'small' };
  };
  // 줄 하나가 배열이면 그중 하나를 골라 씀 (고른 것이 배열이면 여러 줄), 함수면 배역을 받아 줄(들)을 돌려줌
  const ex = (x, C) => { if (typeof x === 'function') { const r = x(C); return Array.isArray(r) ? r : r ? [r] : []; } if (Array.isArray(x)) { const p = x[Math.floor(Math.random() * x.length)]; return Array.isArray(p) ? p : [p]; } return [x]; };
  const mk = (ls, C, sty) => (ls || []).flatMap(x => ex(x, C)).map(x => beat(x, C, sty)).filter(Boolean);
  const tailAt = bs => { let i = bs.length; while (i > 0 && !(bs[i - 1].say || bs[i - 1].narr || bs[i - 1].silence || bs[i - 1].choice)) i--; return i; };
  function grow(c) {
    const key = c && (c.title || c.sub); const X = (c && c.xkey && CUT[c.xkey]) || (key && c.epLabel && CUT[key + '|' + c.epLabel]) || (key && CUT[key]) || (c && c.epLabel && CUT['L:' + c.epLabel]); if (!X || !Array.isArray(c.beats) || c._dx) return c;
    c._dx = 1; const C = c.cast || {}; const bs = c.beats;
    const ci = bs.findIndex(b => b.choice);
    const zi = ci >= 0 ? ci : tailAt(bs);
    if (X.z) bs.splice(zi, 0, ...mk(X.z, C, X.sty));
    if (X.a) bs.splice(Math.min(1, bs.length), 0, ...mk(X.a, C, X.sty));
    const cb = bs.find(b => b.choice);
    if (cb && cb.then && (X.br || X.all)) for (const v of Object.keys(cb.then)) {
      const arr = cb.then[v] = cb.then[v] || []; const add = mk((X.br && X.br[v]) || [], C, X.sty).concat(mk(X.all, C, X.sty));
      arr.splice(tailAt(arr), 0, ...add);
    }
    return c;
  }
  if (FM.Cut && FM.Cut.enqueue && !FM.Cut.enqueue._dx) {
    const e0 = FM.Cut.enqueue; FM.Cut.enqueue = function (c, f) { try { grow(c); } catch (e) { /* 원본 그대로 */ } return e0.call(this, c, f); }; FM.Cut.enqueue._dx = 1;
  }
  FM.DX = {
    d(cid, t, adds) { if (FM.D2_NEW && FM.D2_NEW.has(cid + '|' + t)) return; const E = findD(cid, t); if (!E) { miss.push(cid + ' ' + t); return; } ins(E.s, adds); },
    alt(cid, t, adds) { if (FM.D2_NEW && FM.D2_NEW.has(cid + '|' + t)) return; const E = findD(cid, t); if (!E || !E.alt) { miss.push(cid + ' ' + t + ' alt'); return; } ins(E.alt, adds); },
    di(cid, t, k, adds) { const E = findD(cid, t); const o = E && E.c && E.c.o[k]; if (!o) { miss.push(cid + ' ' + t + ' #' + k); return; } o[3] = o[3] || []; ins(o[3], adds); },
    s(cid, t, adds) { if (FM.SOLO_NEW && FM.SOLO_NEW.has(cid)) return; const E = findS(cid, t); if (!E) { miss.push(cid + ' ' + t); return; } ins(E.l, adds); },
    o(cid, t, k, adds) { if (FM.SOLO_NEW && FM.SOLO_NEW.has(cid)) return; const E = findS(cid, t); const o = E && E.c && E.c.o[k]; if (!o) { miss.push(cid + ' ' + t + ' #' + k); return; } ins(o[1], adds); },
    cut(t, x) {
      const o = CUT[t] = CUT[t] || {};
      for (const [k, v] of Object.entries(x)) {
        if (Array.isArray(v)) o[k] = (o[k] || []).concat(v);
        else if (v && typeof v === 'object') { o[k] = o[k] || {}; for (const [b, ls] of Object.entries(v)) o[k][b] = (o[k][b] || []).concat(ls); }
        else o[k] = v;
      }
    },
    grow,
    miss,
  };
})();
