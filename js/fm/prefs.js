/* =========================================================
 *  기기 설정 (저장 칸과 상관없이 이 기기에 저장)
 *   · 화질: 자동 / 높음 / 낮음 — 자동은 프레임이 떨어지면 해상도 → 그림자 순서로 낮춤
 *   · 배터리 절약: 30fps
 *   · 드라마 넘김 속도 3단계 · 글자 크기 3단계 · 진동 끄기
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM, G = FM.G, UI = FM.UI;
  if (!G || !UI) return;
  const KEY = 'fm-prefs';
  const DEF = { gfx: 'auto', fps30: false, speed: 2, fs: 'm', vibe: true };
  const P = (() => { try { return Object.assign({}, DEF, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return Object.assign({}, DEF); } })();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) { /* */ } };
  const MOBILE = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
  const DPR = window.devicePixelRatio || 1;

  // ---------------------------------------------------------
  // 화질 단계: 2 높음 · 1 중간 · 0 낮음
  // ---------------------------------------------------------
  let level = -1;
  function setLevel(n) {
    if (n === level || !G.renderer) return;
    level = n;
    const r = G.renderer, sun = FM.W && FM.W.sun && FM.W.sun();
    r.setPixelRatio(Math.min(DPR, n === 2 ? (MOBILE ? 1.35 : 1.75) : n === 1 ? 1 : 0.8));
    const w = window.innerWidth, h = window.innerHeight; r.setSize(w, h, false);
    if (sun) {
      const size = n === 2 ? 1536 : 1024;
      if (sun.shadow.mapSize.x !== size) { sun.shadow.mapSize.set(size, size); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
      sun.castShadow = n > 0;
    }
    r.shadowMap.type = n === 2 ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
    r.shadowMap.needsUpdate = true;
  }
  FM.Prefs = { get: () => P, level: () => level, setLevel, set: (k, v) => { P[k] = v; save(); try { if (k === 'gfx' || k === 'fps30') { if (G.renderer) applyGfx(); } else applyText(); if (k === 'vibe' && v && FM.vibe) FM.vibe(30); } catch (e) { /* */ } } };

  // 자동: 2초 평균이 40fps 아래면 한 단계 낮춤 · 20초 넘게 넉넉하면 한 번만 다시 올려 봄
  let acc = 0, n = 0, good = 0, raised = false;
  G.onFrame = gap => {
    if (P.gfx !== 'auto' || document.hidden) return;
    if (gap > 250) return;   // 탭 전환 · 일시 정지 직후는 빼고
    acc += gap; n++;
    if (acc < 2000) return;
    const avg = acc / n; acc = 0; n = 0;
    const target = P.fps30 ? 1000 / 26 : 1000 / 40;
    if (avg > target && level > 0) { setLevel(level - 1); good = 0; }
    else if (avg < (P.fps30 ? 1000 / 31 : 1000 / 56)) { if (++good >= 10 && level < 2 && !raised) { raised = true; setLevel(level + 1); } }
    else good = 0;
  };
  function applyGfx() {
    G.fpsCap = P.fps30 ? 30 : 0;
    if (P.gfx === 'high') setLevel(2); else if (P.gfx === 'low') setLevel(0);
    else { raised = false; setLevel(MOBILE ? 1 : 2); }   // 자동: 모바일은 중간부터 시작
  }

  // ---------------------------------------------------------
  // 드라마 넘김 속도 · 글자 크기 · 진동
  // ---------------------------------------------------------
  function applyText() {
    if (FM.Cut) FM.Cut.speedMul = [1.45, 1, 0.7][P.speed - 1] || 1;
    document.body.dataset.fs = P.fs;
  }
  FM.vibe = ms => { if (P.vibe && navigator.vibrate) try { navigator.vibrate(ms || 20); } catch (e) { /* */ } };
  // 드라마 선택지 · 타이밍 버튼이 뜰 때 짧게
  FM.bus.on('cutPlay', () => {
    const el = document.getElementById('cutscene'); if (!el || el._vibeObs) return;
    el._vibeObs = new MutationObserver(m => { for (const x of m) for (const nd of x.addedNodes) if (nd.nodeType === 1 && (nd.matches('.cs-vote,.cs-qte') || nd.querySelector && nd.querySelector('.cs-vote,.cs-qte'))) return FM.vibe(18); });
    el._vibeObs.observe(el, { childList: true, subtree: true });
  });

  // ---------------------------------------------------------
  // 설정 화면에 붙이기
  // ---------------------------------------------------------
  const chips = (k, list) => `<div class="chips">${list.map(([v, l]) => `<button data-pf="${k}" data-v="${v}" class="${String(P[k]) === String(v) ? 'on' : ''}">${l}</button>`).join('')}</div>`;
  const oTab = UI.tab;
  UI.tab = function (t) {
    const r = oTab.apply(this, arguments);
    if (t === 'settings') try {
      const body = document.getElementById('sideBody'); if (!body) return r;
      const box = document.createElement('div'); box.className = 'pf-box';
      box.innerHTML = `
        <div class="field">화질 ${chips('gfx', [['auto', '자동'], ['high', '높음'], ['low', '낮음']])}</div>
        <div class="field">배터리 절약 (30fps) ${chips('fps30', [[false, '끔'], [true, '켬']])}</div>
        <div class="field">드라마 넘김 속도 ${chips('speed', [[1, '천천히'], [2, '보통'], [3, '빠르게']])}</div>
        <div class="field">글자 크기 ${chips('fs', [['s', '작게'], ['m', '보통'], ['l', '크게']])}</div>
        <div class="field">진동 ${chips('vibe', [[true, '켬'], [false, '끔']])}</div>`;
      const ref = body.querySelector('#setVol'); const host = ref ? ref.closest('.field') : null;
      if (host) host.after(box); else body.prepend(box);
      box.onclick = e => {
        const b = e.target.closest('[data-pf]'); if (!b) return;
        const k = b.dataset.pf, raw = b.dataset.v;
        P[k] = raw === 'true' ? true : raw === 'false' ? false : /^\d+$/.test(raw) ? +raw : raw;
        save();
        box.querySelectorAll(`[data-pf="${k}"]`).forEach(x => x.classList.toggle('on', x === b));
        if (k === 'gfx' || k === 'fps30') applyGfx(); else applyText();
        if (k === 'vibe' && P.vibe) FM.vibe(30);
      };
    } catch (e) { console.error('prefs settings', e); }
    return r;
  };

  // 게임이 시작돼 렌더러가 생기면 적용
  const oInit = UI.init;
  UI.init = function () { const r = oInit.apply(this, arguments); try { applyGfx(); applyText(); } catch (e) { console.error('prefs', e); } return r; };
  applyText();
})();
