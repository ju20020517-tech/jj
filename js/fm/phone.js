/* =========================================================
 *  📱 글래스 폰 — 오른쪽 위 폰 버튼 하나로 모든 메뉴
 *   (지금은 📒 섬 생활 수첩 모양: 왼쪽 면 = 메뉴, 오른쪽 면 = 오늘의 섬 / 앱 내용, 옆 색 책갈피)
 *   기존 사이드 패널(#side)을 폰 모양으로 바꾸고, 탭 대신 앱 아이콘 홈 화면.
 *   앱: 주민 · 퀘스트 · 가방 · 지도 · 관계도(+소문) · 관찰 · 드라마 · 앨범 · 우리 집 · 신의 툴 · 설정 · 도움말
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
    ['villagers', '👥', '주민', '#ffd9c7', 'villagers'],
    ['clue', '🔑', '단서', '#d9e4ff', () => FM.Note && FM.Note.openBook()],
    ['love', '💞', '연애', '#ffd3df', 'love'],
    ['quest', '📜', '퀘스트', '#fff0b3', 'quest'],
    ['bag', '🎒', '가방', '#d6f1e6', 'bag'],
    ['map', '🗺️', '지도', '#cfeaf8', () => UI.toggleMap()],
    ['rel', '🕸️', '관계도', '#e6dcfb', () => FM.Drama && FM.Drama.openMap(), 'rumorBadge'],
    ['album', '📸', '앨범', '#ffe6cc', () => FM.Photo && FM.Photo.album ? FM.Photo.album() : UI.toast('앨범이 아직 없어요')],
    ['drama', '🎬', '장면', '#ffdcd6', () => click('#btnCut'), 'btnCut'],
    ['home', '🏠', '우리 집', '#fff1c9', () => click('#btnHome')],
    ['observe', '🏢', '관찰', '#d8e8ff', () => click('#btnObserve')],
    ['god', '✨', '신의 툴', '#fff6c8', 'god'],
  ];
  const DOCK = [
    ['settings', '⚙️', '설정', '#e9e3f7', 'settings'],
    ['help', '❓', '도움말', '#d7f0f2', 'help'],
  ];
  const TITLE = { villagers: '주민', love: '연애', quest: '퀘스트', bag: '가방', god: '신의 툴', settings: '설정', help: '도움말' };
  function click(sel) { const b = $(sel); if (b) b.click(); }

  // 📒 수첩용 그림 아이콘 (이모지 대신 한눈에 알아보게)
  const SVG = {
    villagers: `<svg viewBox="0 0 48 48"><circle cx="17" cy="19" r="8" fill="#ffe2c4" stroke="#e88f6a" stroke-width="2.2"/><path d="M9.5 17c1-6 14-6 15 0-3-2.5-12-2.5-15 0z" fill="#b2774f"/><circle cx="31.5" cy="21" r="7.4" fill="#ffd9b8" stroke="#e88f6a" stroke-width="2.2"/><path d="M24.5 20c0-6 14-6 14 0-2-2-12-2-14 0z" fill="#f4c14e"/><path d="M5 40c1-7 6-10 12-10s11 3 12 10z" fill="#ffb59a" stroke="#e88f6a" stroke-width="2.2" stroke-linejoin="round"/><path d="M20 41c1-6 5.5-9 11.5-9S42 35 43 41z" fill="#a9dcf2" stroke="#5fb2dc" stroke-width="2.2" stroke-linejoin="round"/><circle cx="14.6" cy="20" r="1" fill="#6a523f"/><circle cx="19.4" cy="20" r="1" fill="#6a523f"/><circle cx="29.4" cy="22" r="1" fill="#6a523f"/><circle cx="33.6" cy="22" r="1" fill="#6a523f"/></svg>`,
    clue: `<svg viewBox="0 0 48 48"><rect x="9" y="7" width="26" height="34" rx="4" fill="#fff" stroke="#7d9fd8" stroke-width="2.4"/><path d="M15 16h14M15 22h14M15 28h8" stroke="#c7d5f2" stroke-width="2.4" stroke-linecap="round"/><circle cx="30" cy="30" r="7.5" fill="#eaf1ff" stroke="#5a7fc4" stroke-width="2.8"/><path d="M35.5 35.5l5 5" stroke="#5a7fc4" stroke-width="3.4" stroke-linecap="round"/><path d="M27.5 28.5a3 3 0 0 1 3-2" stroke="#fff" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg>`,
    love: `<svg viewBox="0 0 48 48"><path d="M24 40C12 32 6.5 26 6.5 19.2 6.5 14 10.4 10 15.4 10c3.6 0 6.6 2 8.6 5 2-3 5-5 8.6-5 5 0 8.9 4 8.9 9.2C41.5 26 36 32 24 40z" fill="#ff9fb8" stroke="#ec7196" stroke-width="2.4" stroke-linejoin="round"/><path d="M13 18.5a4.4 4.4 0 0 1 4-4" stroke="#fff" stroke-width="2.4" stroke-linecap="round" fill="none"/><circle cx="36.5" cy="9.5" r="2" fill="#ffd35a"/><circle cx="41" cy="15" r="1.3" fill="#ffd35a"/></svg>`,
    quest: `<svg viewBox="0 0 48 48"><rect x="10" y="9" width="28" height="33" rx="4" fill="#fffdf4" stroke="#e6ac3a" stroke-width="2.4"/><rect x="17" y="5.5" width="14" height="7" rx="3" fill="#ffd35a" stroke="#e6ac3a" stroke-width="2.2"/><path d="M16 21l3 3 5-6" fill="none" stroke="#63c3a0" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M27 21h6" stroke="#f0d79a" stroke-width="2.6" stroke-linecap="round"/><rect x="16" y="29" width="6" height="6" rx="1.6" fill="none" stroke="#f0c56a" stroke-width="2.2"/><path d="M27 32h6" stroke="#f0d79a" stroke-width="2.6" stroke-linecap="round"/></svg>`,
    bag: `<svg viewBox="0 0 48 48"><path d="M17 15v-3a7 7 0 0 1 14 0v3" fill="none" stroke="#4aa985" stroke-width="2.6" stroke-linecap="round"/><path d="M9.5 18a4 4 0 0 1 4-4h21a4 4 0 0 1 4 4v18a6 6 0 0 1-6 6h-17a6 6 0 0 1-6-6z" fill="#8fdcbc" stroke="#4aa985" stroke-width="2.6"/><rect x="16" y="25" width="16" height="10" rx="3" fill="#d6f5e9" stroke="#4aa985" stroke-width="2.2"/><path d="M24 25v4" stroke="#4aa985" stroke-width="2.2" stroke-linecap="round"/><circle cx="35" cy="12" r="3" fill="#ffb3c6"/></svg>`,
    map: `<svg viewBox="0 0 48 48"><path d="M6 12l11-4 14 4 11-4v28l-11 4-14-4-11 4z" fill="#bfe6f5" stroke="#4f9fc8" stroke-width="2.4" stroke-linejoin="round"/><path d="M17 8v28M31 12v28" stroke="#4f9fc8" stroke-width="2"/><path d="M10 24c3-4 6-5 9-2" stroke="#8fd3a7" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M24 30c0-2 4-5 4-8a4 4 0 0 0-8 0c0 3 4 6 4 8z" fill="#ff8aa6" stroke="#fff" stroke-width="1.4"/></svg>`,
    home: `<svg viewBox="0 0 48 48"><path d="M7 23L24 9l17 14" fill="none" stroke="#f08a6a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M11 21v17a3 3 0 0 0 3 3h20a3 3 0 0 0 3-3V21L24 11z" fill="#fff4d6" stroke="#e5a24f" stroke-width="2.4" stroke-linejoin="round"/><path d="M8 23L24 10l16 13" fill="none" stroke="#ff9f86" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><rect x="20" y="28" width="8" height="13" rx="2" fill="#ffc890" stroke="#e5a24f" stroke-width="2"/><rect x="29.5" y="23" width="5" height="5" rx="1" fill="#a9dcf2"/><path d="M24 23c-1.2-.8-2-1.5-2-2.3 0-.6.5-1 1-1 .4 0 .8.2 1 .5.2-.3.6-.5 1-.5.5 0 1 .4 1 1 0 .8-.8 1.5-2 2.3z" fill="#ff7a9a"/></svg>`,
    settings: `<svg viewBox="0 0 48 48"><g transform="translate(24 24)"><path d="M-3.5-17h7l1 5 4.4 1.8 4.2-2.9 5 5-2.9 4.2L17-3.5v7l-5 1-1.8 4.4 2.9 4.2-5 5-4.2-2.9L-3.5 17h-7" fill="none"/></g><circle cx="24" cy="24" r="13" fill="#d5c6f5" stroke="#9c84dc" stroke-width="2.4"/><g stroke="#9c84dc" stroke-width="5" stroke-linecap="round"><path d="M24 6.5v4M24 37.5v4M6.5 24h4M37.5 24h4M11.6 11.6l2.8 2.8M33.6 33.6l2.8 2.8M11.6 36.4l2.8-2.8M33.6 14.4l2.8-2.8"/></g><circle cx="24" cy="24" r="5" fill="#fff" stroke="#9c84dc" stroke-width="2.4"/></svg>`,
    help: `<svg viewBox="0 0 48 48"><path d="M9 21c0-8 6.5-13 15-13s15 5 15 13-6.5 13-15 13c-1.6 0-3.1-.2-4.5-.6L12 37l1.6-6.4C10.6 28.3 9 24.9 9 21z" fill="#bdeaf0" stroke="#55b3c2" stroke-width="2.4" stroke-linejoin="round"/><path d="M19.5 17.5a4.6 4.6 0 1 1 6.4 4.2c-1.2.5-1.9 1.3-1.9 2.6" fill="none" stroke="#3f97a6" stroke-width="2.8" stroke-linecap="round"/><circle cx="24" cy="28.6" r="1.8" fill="#3f97a6"/></svg>`,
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
  const ico = a => SVG[a[0]] ? `<i class="svg" style="--tile:${a[3]}">${SVG[a[0]]}</i>` : `<i style="--tile:${a[3]}">${a[1]}</i>`;
  // 수첩에서 뺀 메뉴: 관찰 · 신의 툴(개발용)  (뉴스·소식 앱은 없앰 — 소문은 관계도의 🗞️ 소문 탭)
  const HIDE = new Set(['tv', 'news', 'observe', 'god']);
  // 오른쪽 가장자리 색 책갈피
  const MARKS = [['today', '오늘', '#ffab91'], ['villagers', '주민', '#ff9fbb'], ['quest', '퀘스트', '#ffd166'], ['bag', '가방', '#8fd8bd'], ['settings', '설정', '#b9a6ec']];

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
  function show() { const s = $('#side'); if (!s) return; build(); s.classList.add('open'); const pb = $('#btnPhone'); if (pb) pb.classList.add('on'); home(); FM.Audio && FM.Audio.sfx && FM.Audio.sfx('page'); }
  function close() { const s = $('#side'); if (s) s.classList.remove('open'); const pb = $('#btnPhone'); if (pb) pb.classList.remove('on'); }
  function toggle() { const s = $('#side'); if (s && s.classList.contains('open')) close(); else show(); }
  // 폰 안에서 탭을 열면 앱 화면으로
  const oTab = UI.tab;
  UI.tab = function (t) {
    const r = oTab.apply(this, arguments);
    try { build(); if (scr) { scr.dataset.mode = 'app'; $('#phTitle').textContent = TITLE[t] || ''; scr.querySelectorAll('.ph-app').forEach(b => b.classList.toggle('on', b.dataset.app === t)); } $('#side').classList.add('open'); } catch (e) { /* */ }
    return r;
  };
  const GREET = [[6, '깊은 밤이에요', 'night'], [11, '좋은 아침!', 'sunny'], [17, '즐거운 오후!', 'sunny'], [21, '노을 지는 저녁', 'sunny'], [24, '별이 예쁜 밤', 'night']];
  function paint() {
    try {
      const st = S(); if (!st || !scr) return;
      const h = Math.floor((st.time % 1440) / 60), m = Math.floor(st.time % 60);
      $('#phClock').textContent = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
      const g = GREET.find(x => h < x[0]) || GREET[4];
      const ic = FM.ICO && FM.ICO[g[2]] ? `<i class="nb-gi">${FM.ICO[g[2]]}</i>` : '';
      const hh = `${ic}${g[1]}`; if ($('#phHello')._h !== hh) { $('#phHello')._h = hh; $('#phHello').innerHTML = hh; }
      const dt = FM.HUD2 ? FM.HUD2.date() : null;
      $('#phSub').textContent = dt ? `${dt.m}월 ${dt.dd}일 ${dt.wd}요일 · ${FM.Sim.time.day()}일째` : `${FM.Sim.time.day()}일째`;
      if (scr.dataset.mode === 'home' && $('#side').classList.contains('open')) paintToday(st, g[1]);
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
  // 오른쪽 면: 오늘 (날짜 카드 · 지금 할 일 · 다가오는 일 · 섬 친구)
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const SEASON = [['봄', '#ffc4d3'], ['여름', '#a9dcf2'], ['가을', '#ffc890'], ['겨울', '#d5c6f5']];
  // 섬 일정 — 하루 단위 (모임 · 낚시 대회 · 플리마켓 · 아이 성장 · 계절). 지도 · 오늘 면이 같이 씀
  function sched(st, d) {
    const P = 'P', wd = (d - 1) % 7, ev = [];
    const G = FM.Groups && st.groups ? st.groups.list || [] : [];
    for (const g of G) { if (g.gone) continue; const K = FM.Groups.KIND[g.kind]; if (K && K[2] === wd) ev.push({ k: 'group', t: K[0], h: K[3], place: K[1] }); }
    if (wd === 5) { ev.push({ k: 'fish', t: '낚시 대회', h: 9, h2: 15, place: 'fishpier' }); ev.push({ k: 'market', t: '주말 플리마켓', h: 13, place: 'workshop' }); }
    for (const k of st.villagers.filter(x => x.child && x.child.parents && x.child.parents.includes(P))) {
      const age = d - (k.child.birthDay || d), DP = FM.D.PARENT || {};
      if (age === DP.babyDays) ev.push({ k: 'kid', t: `${k.name} 걸음마` });
      if (age === DP.babyDays + DP.toddlerDays) ev.push({ k: 'kid', t: `${k.name} 입학` });
    }
    if (d > FM.Sim.time.day() && d % 7 === 0) ev.push({ k: 'season', t: `${SEASON[Math.floor(d / 7) % 4][0]}이 와요` });
    if (d === FM.Sim.time.day()) { const hh = Math.floor((st.time % 1440) / 60); for (let i = ev.length - 1; i >= 0; i--) if (ev[i].h != null && hh > (ev[i].h2 || ev[i].h + 1)) ev.splice(i, 1); }   // 오늘 이미 끝난 일은 빼기
    return ev.sort((x, y) => (x.h == null ? 99 : x.h) - (y.h == null ? 99 : y.h));
  }
  FM.Sched = { on: d => sched(FM.Sim.get(), d), today: () => sched(FM.Sim.get(), FM.Sim.time.day()) };
  function upcoming(st, n) {
    const day = FM.Sim.time.day(), out = [];
    for (let i = 0; i < n; i++) {
      const d = day + i, ev = sched(st, d).map(e => [e.k, e.h != null ? `${e.t} ${e.h}시` : e.t]);
      if (ev.length) out.push({ i, wd: (d - 1) % 7, ev });
    }
    return out;
  }
  const EV_ICO = { group: '🫶', fish: '🎣', market: '🧺', kid: '👣', season: '🌸' };
  const WDN = ['월', '화', '수', '목', '금', '토', '일'];
  function paintToday(st) {
    const el = $('#nbToday'); if (!el) return;
    const dt = FM.HUD2 ? FM.HUD2.date() : { m: 4, dd: 1, wd: '월' };
    const sn = SEASON[Math.floor(FM.Sim.time.day() / 7) % 4];
    const h = Math.floor((st.time % 1440) / 60), mi = Math.floor(st.time % 60);
    const wx = st.weather ? st.weather.type : 'sunny', wxn = ((FM.Ev && FM.Ev.WEATHER[wx]) || '').replace(/^\S+\s/, '');
    const wxi = FM.ICO ? FM.ICO[wx === 'sunny' && (h >= 20 || h < 5) ? 'night' : wx] || '' : '';
    const q = FM.Guide && FM.Guide.pinned ? FM.Guide.pinned() : null;
    const act = (st.quests || []).filter(x => x.state === 'active');
    const P = 'P', fr = st.villagers.filter(v => !v.child && FM.Soc && FM.Soc.hasRel(v.id, P) && FM.Soc.stageAtLeast(v.id, P, 'FRIEND')).length;
    const ups = upcoming(st, 7).slice(0, 4);
    const step = q && FM.Guide.nextStep ? FM.Guide.nextStep(q) : null;
    const html = `<div class="td-date" style="--sn:${sn[1]}"><div class="td-big"><b>${dt.m}월 ${dt.dd}일</b><span class="td-wd" data-d="${dt.wd}">${dt.wd}</span></div>
        <div class="td-sub"><span class="td-sn">${sn[0]}</span><span>${h < 12 ? '오전' : '오후'} ${h % 12 || 12}:${String(mi).padStart(2, '0')}</span><span class="td-wx">${wxi}${esc(wxn)}</span></div></div>
      <div class="td-card td-now"><div class="td-h"><i class="td-dot" style="background:#ffd166"></i>지금 할 일</div>
        ${q ? `<div class="td-q"><b>${esc(FM.josa ? FM.josa(q.title) : q.title)}</b>${step ? `<small>${esc(step.text)}</small>` : ''}</div><div class="td-btns"><button data-td="walk">걸어서 가기</button><button data-td="quest">퀘스트 보기</button></div>`
          : act.length ? `<div class="td-q"><b>진행 중인 퀘스트 ${act.length}개</b><small>하나를 골라 화면에 띄워 보세요</small></div><div class="td-btns"><button data-td="quest">퀘스트 보기</button></div>`
          : `<div class="td-q"><b>오늘은 여유로운 날</b><small>섬을 걷다 보면 누군가 말을 걸어올지도 몰라요</small></div>`}</div>
      <div class="td-card"><div class="td-h"><i class="td-dot" style="background:#a9dcf2"></i>다가오는 일</div>
        ${ups.length ? `<ul class="td-ups">${ups.map(u => `<li><span class="td-when">${u.i === 0 ? '오늘' : u.i === 1 ? '내일' : `${WDN[u.wd]}요일`}</span><span>${u.ev.slice(0, 3).map(e => `${EV_ICO[e[0]]} ${esc(e[1])}`).join('<br>')}</span></li>`).join('')}</ul>` : '<p class="td-empty">이번 주는 조용해요</p>'}</div>
      <div class="td-stats"><div><b>${st.villagers.filter(v => !v.child && !v.gone).length}</b><small>섬 주민</small></div><div><b>${fr}</b><small>친구</small></div><div><b>${act.length}</b><small>퀘스트</small></div></div>`;
    if (el._h !== html) {
      el._h = html; el.innerHTML = html;
      el.querySelectorAll('[data-td]').forEach(b => b.onclick = () => {
        const k = b.dataset.td;
        if (k === 'quest') open('quest');
        else if (k === 'walk' && q) { const d = FM.Guide.questDest(q); if (d) { close(); FM.Guide.walkTo(d); } else open('quest'); }
      });
    }
  }
  UI.phone = { show, close, toggle, home, open, APPS };

  const NB_SVG = `<svg class="nb-svg" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="nbCov" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc2b0"/><stop offset="1" stop-color="#f58f8f"/></linearGradient></defs><ellipse cx="33" cy="59" rx="20" ry="3" fill="rgba(70,45,20,.18)"/><path d="M37 50v11l3.2-2.6 3.2 2.6V50z" fill="#f2b43a" stroke="#7a5a48" stroke-width="2" stroke-linejoin="round"/><rect x="15" y="9" width="38" height="45" rx="5" fill="#fffaf0" stroke="#7a5a48" stroke-width="2.5"/><path d="M23 20h24M23 27h24M23 34h24M23 41h18" stroke="#ead8b0" stroke-width="2" stroke-linecap="round"/><g class="nb-cov"><rect x="10" y="7" width="38" height="47" rx="6" fill="url(#nbCov)" stroke="#7a5a48" stroke-width="2.5"/><rect x="12.5" y="9.5" width="6" height="42" rx="2.5" fill="rgba(160,60,60,.16)"/><path d="M21.5 11v39" stroke="rgba(255,255,255,.6)" stroke-width="1.6" stroke-dasharray="3 3"/><rect x="24" y="17" width="16" height="12" rx="3" fill="#fff8e2" stroke="#7a5a48" stroke-width="2"/><path d="M32 27c-2.2-1.5-3.4-2.6-3.4-3.9 0-1 .8-1.8 1.8-1.8.7 0 1.2.3 1.6.8.4-.5.9-.8 1.6-.8 1 0 1.8.8 1.8 1.8 0 1.3-1.2 2.4-3.4 3.9z" fill="#ff8aa6"/><rect x="41" y="7" width="4.5" height="47" fill="#ffd166" stroke="#7a5a48" stroke-width="2"/><rect x="25" y="34" width="13" height="2.5" rx="1.2" fill="rgba(255,255,255,.45)"/></g></svg><span class="nb-tag">수첩</span>`;
  const oInit = UI.init;
  UI.init = function () {
    oInit.apply(this, arguments);
    const hb = $('.hud-btns');
    if (hb && !$('#btnPhone')) {
      const b = document.createElement('button'); b.id = 'btnPhone'; b.title = '섬 생활 수첩 (P / Tab)'; b.innerHTML = NB_SVG; hb.appendChild(b);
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
