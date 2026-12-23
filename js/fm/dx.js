/* =========================================================
 *  드라마 늘리기 — 원래 대본 사이에 장면(줄)을 끼워 넣어 한 편을 1분 이상으로
 *   FM.DX.d(castId, '일상·상호작용 제목', [[i, '줄', …], …])  → D2DATA 의 s 에서 i번째 줄 뒤에 끼움 (i = -1 이면 맨 앞)
 *   FM.DX.s(castId, '이야기 제목', [[i, '줄', …], …])          → FM.SOLO 의 eps / rom / fr 의 l 에서 i번째 줄 뒤에 끼움
 *   FM.DX.o(castId, '제목', 선택지번호, [[i, '줄', …]])        → 그 회차 선택지 결과 줄에 끼움
 *   i 는 언제나 '원래 대본' 기준 (뒤에서부터 끼우므로 서로 밀리지 않음)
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
  FM.DX = {
    d(cid, t, adds) { const E = findD(cid, t); if (!E) { miss.push(cid + ' ' + t); return; } ins(E.s, adds); },
    di(cid, t, k, adds) { const E = findD(cid, t); const o = E && E.c && E.c.o[k]; if (!o) { miss.push(cid + ' ' + t + ' #' + k); return; } o[3] = o[3] || []; ins(o[3], adds); },
    s(cid, t, adds) { const E = findS(cid, t); if (!E) { miss.push(cid + ' ' + t); return; } ins(E.l, adds); },
    o(cid, t, k, adds) { const E = findS(cid, t); const o = E && E.c && E.c.o[k]; if (!o) { miss.push(cid + ' ' + t + ' #' + k); return; } ins(o[1], adds); },
    miss,
  };
})();
