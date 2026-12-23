/* =========================================================
 *  HUD — 시간 · 날씨 카드 (구름 모양 크림 카드) + 오른쪽 코인 · 체력 · 지도 · 소리
 *   게임 날짜: 계절 주마다 달이 바뀜 (봄 4월 · 여름 7월 · 가을 10월 · 겨울 12월)
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM, UI = FM.UI, Sim = FM.Sim;
  if (!UI || !Sim) return;
  const $ = s => document.querySelector(s);
  const WD = ['월', '화', '수', '목', '금', '토', '일'];

  // 아이콘 (선 굵은 손그림 느낌)
  const ICO = {
    clock: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="12.5" fill="none" stroke="currentColor" stroke-width="3"/><path d="M16 9v7.5l5 3" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    sunny: '<svg viewBox="0 0 32 32"><g stroke="#f4a63a" stroke-width="2.6" stroke-linecap="round"><path d="M16 2.5v4M16 25.5v4M2.5 16h4M25.5 16h4M6.4 6.4l2.8 2.8M22.8 22.8l2.8 2.8M6.4 25.6l2.8-2.8M22.8 9.2l2.8-2.8"/></g><circle cx="16" cy="16" r="6.6" fill="#ffc94a" stroke="#f4a63a" stroke-width="2"/></svg>',
    cloudy: '<svg viewBox="0 0 32 32"><path d="M9 24h14.5a5.5 5.5 0 0 0 .6-11A7.5 7.5 0 0 0 10 11.5 6.2 6.2 0 0 0 9 24z" fill="#eef3fb" stroke="#9fb3d1" stroke-width="2.4" stroke-linejoin="round"/></svg>',
    rain: '<svg viewBox="0 0 32 32"><path d="M9 19h14.5a5 5 0 0 0 .6-10A7 7 0 0 0 10.5 8 5.6 5.6 0 0 0 9 19z" fill="#e3ecf8" stroke="#8aa4cc" stroke-width="2.3" stroke-linejoin="round"/><g stroke="#6fb3e8" stroke-width="2.4" stroke-linecap="round"><path d="M11 23l-1.5 4M17 23l-1.5 4M23 23l-1.5 4"/></g></svg>',
    fog: '<svg viewBox="0 0 32 32"><g stroke="#a9b6c8" stroke-width="2.8" stroke-linecap="round"><path d="M5 11h16M9 16h18M5 21h15M12 26h12"/></g></svg>',
    windy: '<svg viewBox="0 0 32 32"><g fill="none" stroke="#7fc3c9" stroke-width="2.8" stroke-linecap="round"><path d="M4 12h16a4 4 0 1 0-4-4"/><path d="M4 18h21a4 4 0 1 1-4 4"/><path d="M4 24h9"/></g></svg>',
    night: '<svg viewBox="0 0 32 32"><path d="M21.5 22.5A10 10 0 0 1 12 6.5a10 10 0 1 0 13.4 13.4 9.9 9.9 0 0 1-3.9 2.6z" fill="#ffe39a" stroke="#e8b752" stroke-width="2"/></svg>',
    coin: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="12" fill="#ffd35a" stroke="#e9a93a" stroke-width="2.4"/><circle cx="16" cy="16" r="7.4" fill="none" stroke="#f2b84a" stroke-width="1.8"/><path d="M16 11.5v9M13.5 13.5h4a1.8 1.8 0 0 1 0 3.6h-3a1.8 1.8 0 0 0 0 3.6h4" fill="none" stroke="#c9862a" stroke-width="1.8" stroke-linecap="round"/></svg>',
    bolt: '<svg viewBox="0 0 32 32"><path d="M18 3L7 18h7l-2 11 11-15h-7z" fill="#ffd35a" stroke="#e9a93a" stroke-width="2.2" stroke-linejoin="round"/></svg>',
    map: '<svg viewBox="0 0 32 32"><path d="M4 8l7-3 10 3 7-3v19l-7 3-10-3-7 3z" fill="#bfe6f5" stroke="#5aa9cc" stroke-width="2.2" stroke-linejoin="round"/><path d="M11 5v19M21 8v19" stroke="#5aa9cc" stroke-width="2"/><circle cx="16" cy="14" r="2.6" fill="#ff8aa6"/></svg>',
    soundOn: '<svg viewBox="0 0 32 32"><path d="M5 12h5l7-6v20l-7-6H5z" fill="#ffc7d6" stroke="#e57f9c" stroke-width="2.2" stroke-linejoin="round"/><path d="M21 11a6 6 0 0 1 0 10M24.5 7.5a11 11 0 0 1 0 17" fill="none" stroke="#e57f9c" stroke-width="2.2" stroke-linecap="round"/></svg>',
    soundOff: '<svg viewBox="0 0 32 32"><path d="M5 12h5l7-6v20l-7-6H5z" fill="#eee5f5" stroke="#a796c4" stroke-width="2.2" stroke-linejoin="round"/><path d="M21 12l7 8M28 12l-7 8" stroke="#a796c4" stroke-width="2.4" stroke-linecap="round"/></svg>',
  };
  FM.ICO = Object.assign(FM.ICO || {}, ICO);
  const MONTH = [4, 7, 10, 12];

  function date() {
    const d = Sim.time.day();
    const season = Math.floor(d / 7) % 4;        // island2 의 계절과 같은 계산
    return { m: MONTH[season], dd: 8 + (d % 7) * 3, wd: WD[Sim.time.weekday()] };
  }
  let lastWx = '', lastSnd = null;
  function paint() {
    const s = Sim.get(); if (!s || !$('#hudClock')) return;
    const mins = Math.floor(s.time % 1440), h = Math.floor(mins / 60), m = mins % 60;
    $('#hcAp').textContent = h < 12 ? 'AM' : 'PM';
    $('#hcHm').textContent = `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, '0')}`;
    const dt = date();
    $('#hcDate').textContent = `${dt.m}월 ${dt.dd}일`;
    const wd = $('#hcWd'); wd.textContent = dt.wd; wd.dataset.d = dt.wd;
    const type = s.weather.type, night = h >= 20 || h < 5;
    const wx = type === 'sunny' && night ? 'night' : ICO[type] ? type : 'sunny';
    if (wx !== lastWx) { $('#hcWx').innerHTML = ICO[wx]; $('#hcWx').title = (FM.Ev && FM.Ev.WEATHER[type] || '').replace(/^\S+\s/, ''); lastWx = wx; }
    $('#hudCoins').textContent = Math.floor(s.player.coins).toLocaleString();
    const sb = $('#btnSound'); if (lastSnd !== FM.Audio.on || !sb.querySelector('svg')) { $('#btnSound').innerHTML = FM.Audio.on ? ICO.soundOn : ICO.soundOff; lastSnd = FM.Audio.on; }
  }
  const oPaint = UI.paint;
  UI.paint = function () { const r = oPaint.apply(this, arguments); try { paint(); } catch (e) { /* */ } return r; };
  const oInit = UI.init;
  UI.init = function () {
    const r = oInit.apply(this, arguments);
    try {
      $('#hcClock').innerHTML = ICO.clock;
      document.querySelectorAll('.hp-ico.coin').forEach(e => { e.innerHTML = ICO.coin; });
      document.querySelectorAll('.hp-ico.bolt').forEach(e => { e.innerHTML = ICO.bolt; });
      $('#btnMap').innerHTML = ICO.map;
      lastSnd = null; lastWx = '';
      // 시간 카드를 누르면 오늘 페이지
      $('#hudClock').onclick = () => { if (UI.phone && UI.phone.show) UI.phone.show(); };
      paint();
    } catch (e) { console.error('hud2', e); }
    return r;
  };
  FM.HUD2 = { date, ICO };
})();
