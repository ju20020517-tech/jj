/* 위쪽 상태 바 접기 · 펴기 (🍃 버튼, 상태는 기기에 기억) */
(() => {
  'use strict';
  const KEY = 'fm_hud_min';
  const get = () => { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } };
  const set = v => { try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) { /* ignore */ } };
  function apply(min) {
    document.body.classList.toggle('hud-min', min);
    const b = document.getElementById('hudFold');
    if (b) { b.textContent = min ? '🍃' : '▴'; b.title = min ? '상태 바 펼치기' : '상태 바 접기'; }
  }
  function init() {
    const top = document.querySelector('.hud-top'); if (!top || document.getElementById('hudFold')) return;
    const b = document.createElement('button'); b.id = 'hudFold';
    b.addEventListener('click', e => { e.stopPropagation(); const m = !document.body.classList.contains('hud-min'); set(m); apply(m); });
    top.insertBefore(b, top.firstChild);
    apply(get());
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
