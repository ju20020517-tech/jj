/* =========================================================
 *  앱(안드로이드)에서만: 뒤로 가기 버튼 · 전체 화면 · 백그라운드 저장
 *   웹 브라우저에서는 아무것도 안 함
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM;
  const Cap = window.Capacitor;
  if (!Cap || !Cap.isNativePlatform || !Cap.isNativePlatform()) return;
  // 번들러 없이: 네이티브 브리지가 만든 플러그인을 이름으로 가져옴
  const get = n => (Cap.Plugins && Cap.Plugins[n]) || (Cap.registerPlugin ? Cap.registerPlugin(n) : null);
  const PL = { App: get('App'), StatusBar: get('StatusBar') };
  const $ = s => document.querySelector(s);

  // 전체 화면: 상태 표시줄 숨김
  try { PL.StatusBar && PL.StatusBar.hide(); PL.StatusBar && PL.StatusBar.setOverlaysWebView && PL.StatusBar.setOverlaysWebView({ overlay: true }); } catch (e) { /* */ }

  // 뒤로 가기: 열린 창을 하나씩 닫고, 아무것도 없으면 두 번 눌러 종료
  let lastBack = 0;
  const esc = () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }));
  function onBack() {
    const UI = FM.UI;
    // 드라마 중: 대사 기록이 열려 있으면 닫고, 아니면 아무것도 안 함 (건너뛰기는 버튼으로만)
    if (FM.Cut && FM.Cut.playing && FM.Cut.playing()) {
      const lb = $('#cutscene .cs-logbox'); if (lb && !lb.hidden) lb.click();
      return;
    }
    const side = $('#side');
    const open = (side && side.classList.contains('open')) || (UI.modalOpen && UI.modalOpen()) || ($('#map') && !$('#map').hidden) || (FM.G && FM.G.view === 'observe');
    if (open) { esc(); return; }
    if ($('#start') && !$('#start').hidden) { if (PL.App) PL.App.exitApp(); return; }
    const now = Date.now();
    if (now - lastBack < 2000) { try { FM.G && FM.G.save(); } catch (e) { /* */ } if (PL.App) PL.App.exitApp(); return; }
    lastBack = now;
    UI.toast && UI.toast('한 번 더 누르면 게임을 닫아요');
  }
  try { PL.App && PL.App.addListener('backButton', onBack); } catch (e) { /* */ }

  // 앱이 뒤로 가면 바로 저장 · 다시 오면 상태 표시줄 다시 숨김
  try {
    PL.App && PL.App.addListener('appStateChange', s => {
      if (!s.isActive) { try { FM.G && FM.G.save(); } catch (e) { /* */ } }
      else { try { PL.StatusBar && PL.StatusBar.hide(); } catch (e) { /* */ } }
    });
  } catch (e) { /* */ }
})();
