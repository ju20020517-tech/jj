/* =========================================================
 *  🎬 못 본 장면 알림 — 위쪽 가운데에 남아 있는 작은 알약
 *   · 못 본 드라마가 있으면 "🎬 새 장면 N · 보러 가기" (누르면 가장 중요한 것부터 바로 재생)
 *   · 드라마 재생 중 · 창이 열려 있을 때는 숨김
 *   · 옆의 ✕ 로 그날은 접어 둘 수 있음 (새 장면이 생기면 다시 나옴)
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM;
  if (!FM || !FM.Cut) return;
  const $ = s => document.querySelector(s);
  const css = document.createElement('style');
  css.textContent = `
  #cutPill { position: absolute; left: calc(env(safe-area-inset-left, 0px) + 14px); top: calc(env(safe-area-inset-top, 0px) + 104px); z-index: 30; display: flex; align-items: center; gap: 8px; padding: 6px 8px 6px 6px; border-radius: 999px; background: rgba(255,250,240,.96); color: #5a4232; font: 15px 'Jua', sans-serif; box-shadow: 0 3px 0 rgba(74,53,40,.22), 0 8px 20px rgba(60,40,20,.18); cursor: pointer; white-space: nowrap; animation: cpIn .45s cubic-bezier(.3,1.5,.5,1); }
  #cutPill[hidden] { display: none; }
  #cutPill .cp-ic { width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; background: linear-gradient(160deg, #ffb3a3, #f58664); color: #fff; font-size: 15px; box-shadow: inset 0 -2px 0 rgba(0,0,0,.08); animation: cpBeat 2.4s ease-in-out infinite; }
  #cutPill .cp-faces { display: flex; } #cutPill .cp-faces img, #cutPill .cp-faces .face { width: 26px; height: 26px; border-radius: 50%; margin-left: -7px; border: 2px solid #fffaf0; background: #fff; }
  #cutPill .cp-faces > :first-child { margin-left: 0; }
  #cutPill b { font-weight: normal; } #cutPill .cp-n { display: inline-block; min-width: 20px; padding: 0 6px; margin-left: 4px; border-radius: 999px; background: #f58664; color: #fff; font-size: 13px; line-height: 20px; text-align: center; }
  #cutPill .cp-go { padding: 4px 10px; border-radius: 999px; background: #7fbf86; color: #fff; font-size: 13px; }
  #cutPill .cp-x { width: 22px; height: 22px; border-radius: 50%; display: grid; place-items: center; color: #b39a82; font-size: 12px; }
  @keyframes cpIn { from { opacity: 0; transform: translateY(-10px) scale(.9); } to { opacity: 1; transform: none; } }
  @keyframes cpBeat { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.1); } }
  @media (max-width: 700px) { #cutPill { top: calc(env(safe-area-inset-top, 0px) + 86px); font-size: 14px; } }
  `;
  document.head.appendChild(css);
  let el = null, dismissed = { day: -1, n: 0 }, lastKey = '';
  const ensure = () => {
    if (el) return el;
    const hud = $('#hud'); if (!hud) return null;
    el = document.createElement('div'); el.id = 'cutPill'; el.hidden = true; hud.appendChild(el);
    el.addEventListener('click', e => {
      if (e.target.closest('.cp-x')) { const d = FM.Sim.time.day(); dismissed = { day: d, n: FM.Cut.queueLength() }; el.hidden = true; return; }
      el.hidden = true;
      try { FM.Cut.playNext(); } catch (err) { console.warn('cutPill', err); }
    });
    return el;
  };
  const tick = () => {
    try {
      const e = ensure(); if (!e) return;
      const G = FM.G, S = FM.Sim && FM.Sim.get && FM.Sim.get();
      const n = FM.Cut.queueLength ? FM.Cut.queueLength() : 0;
      const busy = !S || !G || G.cine || (FM.Cut.playing && FM.Cut.playing()) || (FM.UI.modalOpen && FM.UI.modalOpen()) || ($('#hud') && $('#hud').hidden) || ($('#dialog') && !$('#dialog').hidden);
      const d = FM.Sim.time.day();
      const hide = !n || busy || (dismissed.day === d && n <= dismissed.n);
      if (hide) { e.hidden = true; return; }
      const q = FM.Cut.queue(), c = q[0];
      const key = n + ':' + (c && (c.key || c.sub || c.theme));
      if (key !== lastKey || e.hidden) {
        lastKey = key;
        const vs = c ? Object.values(c.cast || {}).filter(v => v && v.id !== 'P').slice(0, 3) : [];
        const big = c && c.prio === 1;
        e.innerHTML = `<span class="cp-ic">${big ? '❗' : '🎬'}</span><span class="cp-faces">${vs.map(v => FM.Face.img(v, 26)).join('')}</span><b>${big ? '큰 사건이 벌어졌어요' : '못 본 장면'}<span class="cp-n">${n}</span></b><span class="cp-go">보러 가기</span><span class="cp-x" title="오늘은 접어 두기">✕</span>`;
        e.hidden = false;
      }
    } catch (err) { /* */ }
  };
  setInterval(tick, 1000);
})();
