/* =========================================================
 *  🎵 배경음악 자동 재생
 *   · 소리는 기본으로 켬 (🔊 버튼으로 끄면 그 선택을 기억)
 *   · 시작 화면: 잔잔한 「섬의 아침 오르골」
 *   · 브라우저가 첫 터치 전 소리를 막으면 → 화면을 처음 누르는 순간 바로 재생
 *     (앱에서는 웹뷰 제한을 풀어서 켜자마자 나옴)
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM, Au = FM && FM.Audio;
  if (!Au || !Au.TRACKS) return;
  const KEY = 'fm-sound';

  // 시작 화면 곡 — 느린 오르골 + 은은한 패드 (F · Em · Dm · C)
  Au.TRACKS.title = { name: '섬의 아침 오르골', bpm: 70, chords: [[65, 69, 72, 76], [64, 67, 71, 74], [62, 65, 69, 72], [60, 64, 67, 71]], mel: 'piano', inst: 'triangle', pad: true, quiet: true };

  // 켜고 끌 때: 선택 기억 + 이미 정해진 곡이 있으면 다시 울림 (꺼진 채 곡만 바뀐 경우 대비)
  const oEnable = Au.enable;
  let booting = true;
  Au.enable = function (on) {
    oEnable.call(this, on);
    if (!booting) { try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) { /* */ } }
    if (on && Au.cur) { const k = Au.cur; Au.cur = null; Au.play(k); }
  };

  const want = () => { try { return localStorage.getItem(KEY) !== '0'; } catch (e) { return true; } };
  if (want()) {
    Au.enable(true);
    if (!Au.cur) Au.play('title');
  }
  booting = false;

  // 막혀 있으면 첫 터치 · 키 입력에 풀기 (+ 앱 웹뷰는 조금 뒤 저절로 풀리기도 함)
  const ctxOf = () => { try { return Au._ctx ? Au._ctx() : null; } catch (e) { return null; } };
  const unlock = () => {
    if (!Au.on) return;
    Au.enable(true);   // 내부에서 resume
  };
  ['pointerdown', 'touchstart', 'keydown', 'click'].forEach(ev => window.addEventListener(ev, unlock, { capture: true, passive: true }));
  let tries = 0;
  const retry = setInterval(() => { if (++tries > 10 || !Au.on) return clearInterval(retry); const c = ctxOf(); if (!c || c.state === 'running') return clearInterval(retry); try { c.resume(); } catch (e) { /* */ } }, 800);

  // 시작 화면으로 돌아오면 다시 시작 곡
  if (FM.UI && FM.UI.startScreen) {
    const oStart = FM.UI.startScreen;
    FM.UI.startScreen = function () { const r = oStart.apply(this, arguments); if (Au.on) Au.play('title'); return r; };
  }
})();
