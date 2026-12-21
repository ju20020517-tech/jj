/* =========================================================
 *  📱 글래스 폰 — 오른쪽 위 폰 버튼 하나로 모든 메뉴
 *   (지금은 📒 섬 생활 수첩 모양: 왼쪽 면 = 메뉴, 오른쪽 면 = 오늘의 섬 / 앱 내용, 옆 색 책갈피)
 *   기존 사이드 패널(#side)을 폰 모양으로 바꾸고, 탭 대신 앱 아이콘 홈 화면.
 *   앱: 주민 · 퀘스트 · 소식 · 가방 · 지도 · 관계도 · 관찰 · 드라마 · 뉴스 · 앨범 · 우리 집 · 신의 툴 · 설정 · 도움말
 *   단축키: P 또는 Tab = 폰 열기/닫기
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM, UI = FM.UI;
  if (!UI) return;
  const $ = s => document.querySelector(s);
  const S = () => FM.Sim && FM.Sim.get();

  // [id, 아이콘, 이름, 배경, 동작(tab 이름이면 폰 안에서 열림 / 함수면 실행 후 폰 닫음), 배지 버튼 id]
  const APPS = [
    ['villagers', '👥', '주민', 'linear-gradient(135deg,#ffc8dc,#ff9ac8)', 'villagers'],
    ['love', '💞', '연애', 'linear-gradient(135deg,#ffd6e8,#ff7ab0)', 'love'],
    ['quest', '📜', '퀘스트', 'linear-gradient(135deg,#fff0b0,#ffd27a)', 'quest'],
    ['news', '📰', '소식', 'linear-gradient(135deg,#d0ecff,#8fc8ff)', 'news', 'rumorBadge'],
    ['bag', '🎒', '가방', 'linear-gradient(135deg,#d8f4c8,#9adc8a)', 'bag'],
    ['map', '🗺️', '지도', 'linear-gradient(135deg,#c8f4ec,#7ad8c8)', () => UI.toggleMap()],
    ['rel', '🕸️', '관계도', 'linear-gradient(135deg,#e8dcff,#b69cff)', () => FM.Drama && FM.Drama.openMap()],
    ['album', '📸', '앨범', 'linear-gradient(135deg,#ffe0f0,#ffb0d8)', () => FM.Photo && FM.Photo.album ? FM.Photo.album() : UI.toast('앨범이 아직 없어요')],
    ['tv', '📺', '뉴스', 'linear-gradient(135deg,#ffe0c8,#ffb07a)', () => click('#btnNews'), 'btnNews'],
    ['drama', '🎬', '장면', 'linear-gradient(135deg,#ffd0d8,#ff7a9a)', () => click('#btnCut'), 'btnCut'],
    ['home', '🏠', '우리 집', 'linear-gradient(135deg,#fff0d8,#ffc890)', () => click('#btnHome')],
    ['observe', '🏢', '관찰', 'linear-gradient(135deg,#d8e8ff,#9ab8f0)', () => click('#btnObserve')],
    ['god', '✨', '신의 툴', 'linear-gradient(135deg,#fff6c8,#ffe070)', 'god'],
  ];
  const DOCK = [
    ['settings', '⚙️', '설정', 'linear-gradient(135deg,#f0ecf4,#cfc6dc)', 'settings'],
    ['help', '❓', '도움말', 'linear-gradient(135deg,#e8f4ff,#bcd8f4)', 'help'],
  ];
  const TITLE = { villagers: '👥 주민', love: '💞 연애', quest: '📜 퀘스트', news: '📰 소식', bag: '🎒 가방', god: '✨ 신의 툴', settings: '⚙️ 설정', help: '❓ 도움말' };
  function click(sel) { const b = $(sel); if (b) b.click(); }

  // 📒 수첩용 그림 아이콘 (이모지 대신 한눈에 알아보게)
  const SVG = {
    // 관계도: 세 친구 얼굴이 선으로 이어지고 가운데 하트
    rel: `<svg viewBox="0 0 48 48"><g stroke="#8c6a4a" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="1 4.2"><line x1="24" y1="13" x2="12" y2="34"/><line x1="24" y1="13" x2="36" y2="34"/><line x1="12" y1="34" x2="36" y2="34"/></g>
      <path d="M24 30.5c-3.4-2.3-5.2-4.2-5.2-6.3 0-1.7 1.3-3 2.9-3 1 0 1.8.5 2.3 1.3.5-.8 1.3-1.3 2.3-1.3 1.6 0 2.9 1.3 2.9 3 0 2.1-1.8 4-5.2 6.3z" fill="#ff6f8f" stroke="#fff" stroke-width="1.4"/>
      <circle cx="24" cy="12" r="7.5" fill="#ffd3a8" stroke="#fff" stroke-width="2"/><path d="M17 11c1-5 13-5 14 0-3-2-11-2-14 0z" fill="#8a5a3a"/><circle cx="21.5" cy="13" r="1" fill="#5a3a28"/><circle cx="26.5" cy="13" r="1" fill="#5a3a28"/>
      <circle cx="11.5" cy="35" r="7.5" fill="#ffe0c8" stroke="#fff" stroke-width="2"/><path d="M4.5 33c.5-6 13.5-6 14 0-2-3-12-3-14 0z" fill="#f2c14e"/><circle cx="9.3" cy="36" r="1" fill="#5a3a28"/><circle cx="13.7" cy="36" r="1" fill="#5a3a28"/>
      <circle cx="36.5" cy="35" r="7.5" fill="#f6caa0" stroke="#fff" stroke-width="2"/><path d="M29.5 34c0-6 14-6 14 0-1.5-2.5-12.5-2.5-14 0z" fill="#4a3a5a"/><circle cx="34.3" cy="36" r="1" fill="#5a3a28"/><circle cx="38.7" cy="36" r="1" fill="#5a3a28"/></svg>`,
    // 앨범: 테이프 붙은 폴라로이드 두 장 (해 · 언덕 · 하트)
    album: `<svg viewBox="0 0 48 48"><g transform="rotate(-10 24 24)"><rect x="7" y="9" width="26" height="30" rx="2.5" fill="#fff" stroke="#e3c9a0" stroke-width="1.6"/><rect x="10" y="12" width="20" height="17" rx="1" fill="#bfe3ff"/></g>
      <g transform="rotate(8 26 26)"><rect x="15" y="10" width="27" height="31" rx="2.5" fill="#fff" stroke="#e3c9a0" stroke-width="1.6"/><rect x="18" y="13" width="21" height="18" rx="1" fill="#aee0ff"/>
      <circle cx="34" cy="18" r="3" fill="#ffd45c"/><path d="M18 31v-6c4-4 7-4 10 0 3-3 7-3 11 1v5z" fill="#7cc56a"/><path d="M25 37.2c-1.6-1.1-2.5-2-2.5-3 0-.8.6-1.4 1.4-1.4.5 0 .9.2 1.1.6.2-.4.6-.6 1.1-.6.8 0 1.4.6 1.4 1.4 0 1-.9 1.9-2.5 3z" fill="#ff6f8f"/>
      <rect x="23" y="6.5" width="11" height="5" rx="1" fill="#ffb3a8" opacity=".85" transform="rotate(-6 28 9)"/></g></svg>`,
    // 장면(드라마): 필름 구멍 달린 작은 영화 화면 + 재생 버튼 + 하트
    drama: `<svg viewBox="0 0 48 48"><rect x="5" y="10" width="38" height="28" rx="5" fill="#4a3a4a"/><g fill="#fff6e0">${[0, 1, 2, 3, 4].map(i => `<rect x="${9 + i * 7}" y="12.2" width="3.6" height="2.6" rx=".8"/><rect x="${9 + i * 7}" y="33.2" width="3.6" height="2.6" rx=".8"/>`).join('')}</g>
      <rect x="8" y="16.5" width="32" height="15" rx="2" fill="#ffd8e2"/><path d="M8 27c6-4 11-4 16 0s10 4 16 0v2.5a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2z" fill="#ffb3c6"/>
      <circle cx="24" cy="24" r="6" fill="#fff" stroke="#ff7a9a" stroke-width="1.6"/><path d="M22.2 21.2v5.6l4.6-2.8z" fill="#ff7a9a"/>
      <path d="M38.5 9.5c-2.3-1.6-3.6-2.8-3.6-4.3 0-1.1.9-2 2-2 .7 0 1.3.3 1.6.9.3-.6.9-.9 1.6-.9 1.1 0 2 .9 2 2 0 1.5-1.3 2.7-3.6 4.3z" fill="#ff6f8f" stroke="#fff" stroke-width="1"/></svg>`,
  };
  const ico = a => SVG[a[0]] ? `<i class="svg" style="background:${a[3]}">${SVG[a[0]]}</i>` : `<i style="background:${a[3]}">${a[1]}</i>`;
  // 수첩에서 뺀 메뉴: 뉴스(기능 없음) · 소식(오늘의 섬 '최근 소식'과 겹침) · 관찰 · 신의 툴(개발용)
  const HIDE = new Set(['tv', 'news', 'observe', 'god']);
  // 오른쪽 가장자리 색 책갈피
  const MARKS = [['today', '오늘', '#f7896b'], ['villagers', '주민', '#ff9ab5'], ['quest', '퀘스트', '#f2b43a'], ['bag', '가방', '#6cc05a'], ['settings', '설정', '#9fb5d8']];

  let scr = null;
  function build() {
    const side = $('#side'); if (!side || side.querySelector('.ph-scr')) return;
    scr = document.createElement('div'); scr.className = 'ph-scr'; scr.dataset.mode = 'home';
    scr.innerHTML = `<div class="ph-bar"><span id="phClock">--:--</span><span class="notch"></span><span>📶 🔋</span></div>
      <div class="ph-home"><div class="ph-hello" id="phHello">섬 생활 수첩</div><div class="ph-sub" id="phSub">오늘도 좋은 하루!</div>
        <div class="ph-apps">${APPS.filter(a => !HIDE.has(a[0])).map(a => `<button class="ph-app" data-app="${a[0]}">${ico(a)}${a[2]}</button>`).join('')}</div>
        <div class="ph-dock">${DOCK.map(a => `<button class="ph-app" data-app="${a[0]}">${ico(a)}</button>`).join('')}</div></div>
      <div class="nb-ring"></div>
      <div class="nb-right"><div class="ph-head"><button class="ph-back" id="phBack" title="오늘">◀</button><span id="phTitle"></span><button class="ph-back ph-x" id="phX2" title="닫기">✕</button></div>
        <div class="nb-today" id="nbToday"></div></div>
      <div class="nb-marks">${MARKS.map(m => `<button data-mark="${m[0]}" style="background:${m[2]}">${m[1]}</button>`).join('')}</div>
      <button class="nb-close" id="nbClose" title="닫기 (Esc)">✕</button>`;
    const body = $('#sideBody');
    side.insertBefore(scr, body); scr.querySelector('.nb-right').appendChild(body);
    scr.querySelectorAll('[data-mark]').forEach(b => b.onclick = () => { const k = b.dataset.mark; if (k === 'today') home(); else open(k); });
    $('#nbClose').onclick = () => close();
    scr.querySelectorAll('[data-app]').forEach(b => b.onclick = () => open(b.dataset.app));
    $('#phBack').onclick = () => home();
    $('#phX2').onclick = () => close();
  }
  function home() { if (!scr) return; scr.dataset.mode = 'home'; scr.querySelectorAll('.ph-app.on').forEach(b => b.classList.remove('on')); paint(); }
  function open(id) {
    const a = APPS.concat(DOCK).find(x => x[0] === id); if (!a) return;
    if (typeof a[4] === 'function') { close(); a[4](); return; }
    UI.tab(a[4]);
  }
  function show() { const s = $('#side'); if (!s) return; build(); s.classList.add('open'); home(); FM.Audio && FM.Audio.sfx && FM.Audio.sfx('page'); }
  function close() { const s = $('#side'); if (s) s.classList.remove('open'); }
  function toggle() { const s = $('#side'); if (s && s.classList.contains('open')) close(); else show(); }
  // 폰 안에서 탭을 열면 앱 화면으로
  const oTab = UI.tab;
  UI.tab = function (t) {
    const r = oTab.apply(this, arguments);
    try { build(); if (scr) { scr.dataset.mode = 'app'; $('#phTitle').textContent = TITLE[t] || ''; scr.querySelectorAll('.ph-app').forEach(b => b.classList.toggle('on', b.dataset.app === t)); } $('#side').classList.add('open'); } catch (e) { /* */ }
    return r;
  };
  function paint() {
    try {
      const st = S(); if (!st || !scr) return;
      const h = Math.floor((st.time % 1440) / 60), m = Math.floor(st.time % 60);
      $('#phClock').textContent = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
      const greet = h < 6 ? '🌙 깊은 밤이에요' : h < 11 ? '☀️ 좋은 아침!' : h < 17 ? '🌤️ 즐거운 오후!' : h < 21 ? '🌆 노을 지는 저녁' : '🌙 별이 예쁜 밤';
      $('#phHello').textContent = greet;
      $('#phSub').textContent = `${FM.Sim.time.day()}일차 · 🪙 ${Math.floor(st.player.coins).toLocaleString()}`;
      if (scr.dataset.mode === 'home' && $('#side').classList.contains('open')) paintToday(st, greet);
      let total = 0;
      for (const a of APPS) {
        const el = scr.querySelector(`[data-app="${a[0]}"]`); if (!el) continue;
        let n = 0;
        if (a[5]) { const b = $('#' + a[5]); n = b && b.dataset.badge ? +b.dataset.badge || 0 : 0; }
        let em = el.querySelector('em'); if (n) { if (!em) { em = document.createElement('em'); el.appendChild(em); } em.textContent = n; } else if (em) em.remove();
        total += n;
      }
      const pb = $('#btnPhone'); if (pb) pb.dataset.badge = total ? String(total) : '';
    } catch (e) { /* */ }
  }
  // 오른쪽 면: 오늘의 섬 (날씨 · 할 일 · 최근 소식)
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function paintToday(st, greet) {
    const el = $('#nbToday'); if (!el) return;
    const w = ($('#hudWeather') || {}).textContent || '', t = ($('#hudTime') || {}).textContent || '';
    const q = FM.Guide && FM.Guide.pinned ? FM.Guide.pinned() : null;
    const logs = (st.log || []).filter(e => e.imp >= 1 && e.text).slice(-5).reverse();
    const html = `<h4>📅 오늘의 섬</h4><p>${esc(t)} · ${esc(w)}</p><p>${esc(greet)} 🪙 ${Math.floor(st.player.coins).toLocaleString()}</p>
      <h4>📌 지금 할 일</h4><p>${q ? esc(q.title || q.name || '퀘스트') : '할 일이 없어요. 섬을 산책해 볼까요? 🌿'}</p>
      <h4>📰 최근 소식</h4>${logs.length ? logs.map(e => `<p><small>${esc(e.hm || '')}</small> ${esc(e.text)}</p>`).join('') : '<p>아직 조용한 하루예요.</p>'}`;
    if (el._h !== html) { el._h = html; el.innerHTML = html; }
  }
  UI.phone = { show, close, toggle, home, open, APPS };

  const oInit = UI.init;
  UI.init = function () {
    oInit.apply(this, arguments);
    const hb = $('.hud-btns');
    if (hb && !$('#btnPhone')) {
      const b = document.createElement('button'); b.id = 'btnPhone'; b.title = '섬 생활 수첩 (P / Tab)'; b.textContent = '📒'; hb.appendChild(b);
      b.onclick = toggle;
      for (const id of ['btnCut', 'btnNews', 'btnHome']) { const x = $('#' + id); if (x) x.style.display = 'none'; }
    }
    build(); close();
    setInterval(paint, 1000);
    document.addEventListener('keydown', e => {
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if ((e.code === 'KeyP' || e.code === 'Tab') && !UI.modalOpen()) { e.preventDefault(); toggle(); }
      else if (e.code === 'Escape' && $('#side') && $('#side').classList.contains('open') && !UI.modalOpen()) { if (scr && scr.dataset.mode === 'app') home(); else close(); }
    });
  };
})();
