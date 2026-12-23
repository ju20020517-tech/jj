/* =========================================================
 *  🗺️ 그림 지도 — 섬 일러스트 위 장소 스티커를 눌러 이동
 *   · 지구마다 다른 파스텔 땅색 (중앙 버터 · 북쪽 라벤더 · 서쪽 민트 · 동쪽 분홍 · 남쪽 하늘)
 *   · 장소를 누르면 말풍선 카드: 지금 거기 있는 주민 · 걸어서 가기 · 바로 가기 · 들어가기
 *   · 손가락 두 개 / 휠로 확대, 끌어서 이동
 *   옛 지도(#map: 레이어 · 검색 · 범례 · 목록)는 쓰지 않음
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM, UI = FM.UI, Sim = FM.Sim, MAP = FM.MAP;
  if (!UI || !MAP) return;
  const $ = s => document.querySelector(s);
  const S = () => Sim.get();
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const J = t => (FM.josa ? FM.josa(t) : t);
  const { minX, maxX, minZ, maxZ } = MAP.SIZE;
  const W = maxX - minX, H = maxZ - minZ;
  const px = x => ((x - minX) / W * 100).toFixed(2) + '%';
  const pz = z => ((z - minZ) / H * 100).toFixed(2) + '%';

  const DIST = {
    CORE: { n: '중앙', land: '#fff1c4', deep: '#ffe39a', ink: '#d79a2b' },
    NORTH: { n: '북쪽 언덕', land: '#e9e0fb', deep: '#d6c8f6', ink: '#8e74d3' },
    WEST: { n: '서쪽 마을', land: '#d9f2df', deep: '#bfe8cb', ink: '#4fae7c' },
    EAST: { n: '동쪽 거리', land: '#ffe0ea', deep: '#ffc9da', ink: '#e0708f' },
    SOUTH: { n: '남쪽 바닷가', land: '#d8eef9', deep: '#bfe2f4', ink: '#4f9fc8' },
  };
  const ICON = { apartment: '🏢', plaza: '⛲', cafe: '☕', metro: '🚉', train: '🚂', flowershop: '💐', studio: '📮', lighthouse: '🗼', skylounge: '🍽️', mall: '🛍️', arcade: '🕹️', sushi: '🍣', pub: '🥟', club: '🎷', conv: '🏪', alley: '🍢', office: '🏢', photo: '📷', matsuri: '🏮',
    ctower: '📡', warehouse: '📦', breakwater: '🌊', cityhall: '🏛️', medical: '🏥', beach: '🏖️', beachbar: '🥥', ferry: '⛴️', fishpier: '🎣',
    orchard: '🍎', memorial: '🕊️', bridge: '🌉', cliff: '🌅', cliff_lawn: '🌿', cathedral: '⛪', observatory: '🔭', waterfall: '💧', onsen: '♨️', farm: '🥕',
    pavilion: '🌳', treehouse: '🛖', home_p: '🏠', park: '🌲', playground: '🛝', school: '🏫', library: '📚', workshop: '🧶', teahouse: '🍵', busk: '🎸', seacave: '🌌' };
  const label = p => (FM.Guide ? FM.Guide.shortName(p) : p.name).replace(/^(\d+층|24시|미식 골목:)\s*/, '');
  const isVilla = p => /^villa\d+/.test(p.id);
  const MAJOR = ['home_p', 'plaza', 'apartment', 'cafe', 'metro', 'flowershop', 'studio', 'beach', 'ferry', 'lighthouse', 'mall', 'cathedral', 'observatory', 'onsen', 'park', 'school', 'library', 'medical', 'cityhall', 'arcade', 'orchard', 'matsuri', 'office'];
  const prio = id => { const i = MAJOR.indexOf(id); return i < 0 ? 99 : i; };

  // ---------------------------------------------------------
  // 배경 그림 (한 번만)
  // ---------------------------------------------------------
  let bg = null;
  function nearestDistrict(x, z, pts) {
    let best = 'CORE', bd = 1e9;
    for (const p of pts) { const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < bd) { bd = d; best = p.district; } }
    return best;
  }
  function background() {
    if (bg) return bg;
    const CW = 1120, CH = Math.round(CW * H / W);
    const SW = 280, SH = Math.round(SW * H / W);
    const pts = Object.values(MAP.P).filter(p => p.district && DIST[p.district] && !MAP.isHidden(p));
    const land = document.createElement('canvas'); land.width = SW; land.height = SH;
    const mask = document.createElement('canvas'); mask.width = SW; mask.height = SH;
    const water = document.createElement('canvas'); water.width = SW; water.height = SH;
    const lg = land.getContext('2d'), mg = mask.getContext('2d'), wg = water.getContext('2d');
    for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) {
      const wx = minX + (x + 0.5) / SW * W, wz = minZ + (y + 0.5) / SH * H;
      const h = FM.T.height(wx, wz), wet = FM.T.inWater(wx, wz);
      if (h < 0.15) continue;
      mg.fillStyle = '#fff'; mg.fillRect(x, y, 1, 1);
      if (wet) { wg.fillStyle = '#9fd8f2'; wg.fillRect(x, y, 1, 1); continue; }
      const d = DIST[nearestDistrict(wx, wz, pts)];  // eslint-disable-line
      const dk = nearestDistrict(wx, wz, pts);
      lg.fillStyle = h < 1.2 ? '#fbe9c6' : h > 18 && dk === 'NORTH' ? d.deep : d.land;
      lg.fillRect(x, y, 1, 1);
    }
    const c = document.createElement('canvas'); c.width = CW; c.height = CH;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    // 바다 + 물결 무늬
    const sea = g.createLinearGradient(0, 0, 0, CH); sea.addColorStop(0, '#bfe9f7'); sea.addColorStop(1, '#a6dcf1');
    g.fillStyle = sea; g.fillRect(0, 0, CW, CH);
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2.4; g.lineCap = 'round';
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 70; i++) { const x = rnd() * CW, y = rnd() * CH; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 7, y - 6, x + 14, y); g.quadraticCurveTo(x + 21, y + 6, x + 28, y); g.stroke(); }
    // 해안: 흰 테두리 → 모래 → 땅
    g.save(); g.filter = 'blur(10px)'; g.globalAlpha = .9; g.drawImage(mask, -10, -10, CW + 20, CH + 20); g.restore();
    g.save(); g.filter = 'blur(2px)'; g.drawImage(mask, -5, -5, CW + 10, CH + 10); g.restore();
    const lc = document.createElement('canvas'); lc.width = CW; lc.height = CH; const lx = lc.getContext('2d');
    lx.filter = 'blur(14px)'; lx.drawImage(land, 0, 0, CW, CH); lx.filter = 'blur(2px)'; lx.globalAlpha = .55; lx.drawImage(land, 0, 0, CW, CH); lx.globalAlpha = 1;
    lx.filter = 'blur(1.5px)'; lx.globalCompositeOperation = 'destination-in'; lx.drawImage(mask, 0, 0, CW, CH);
    g.drawImage(lc, 0, 0);
    g.save(); g.filter = 'blur(2px)'; g.drawImage(water, 0, 0, CW, CH); g.restore();
    const sx = x => (x - minX) / W * CW, sz = z => (z - minZ) / H * CH;
    // 길: 크림색 굵은 길 + 옅은 테두리
    const road = (w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; for (const [a, b] of MAP.E) { const A = MAP.N[a], B = MAP.N[b]; if (!A || !B) continue; g.beginPath(); g.moveTo(sx(A[0]), sz(A[1])); g.lineTo(sx(B[0]), sz(B[1])); g.stroke(); } };
    road(9, 'rgba(214,180,140,.35)'); road(6, '#fffaf0');
    // 동글동글 나무 (길 · 장소에서 떨어진 땅 위에만)
    const near = (x, z) => pts.some(p => Math.hypot(p.x - x, p.z - z) < (p.r || 9)) || MAP.E.some(([a, b]) => { const A = MAP.N[a], B = MAP.N[b]; if (!A || !B) return false; const vx = B[0] - A[0], vz = B[1] - A[1], L = vx * vx + vz * vz || 1; const t = Math.max(0, Math.min(1, ((x - A[0]) * vx + (z - A[1]) * vz) / L)); return Math.hypot(A[0] + vx * t - x, A[1] + vz * t - z) < 5; });
    const TREE = { CORE: ['#bfe6a8', '#ffd2dc'], NORTH: ['#c9b8f0', '#ffd2dc'], WEST: ['#a9e0b8', '#c6ecb0'], EAST: ['#ffc2d4', '#ffe0a8'], SOUTH: ['#bfe6a8', '#a9dcf2'] };
    let placed = 0;
    for (let i = 0; i < 900 && placed < 90; i++) {
      const x = minX + rnd() * W, z = minZ + rnd() * H;
      if (FM.T.height(x, z) < 1.4 || FM.T.inWater(x, z) || near(x, z)) continue;
      const d = nearestDistrict(x, z, pts), col = TREE[d][rnd() < .7 ? 0 : 1], r = 5 + rnd() * 3;
      const X = sx(x), Y = sz(z);
      g.fillStyle = 'rgba(120,90,60,.13)'; g.beginPath(); g.ellipse(X, Y + r * 1.9, r * 1.1, r * .38, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#e2bf98'; g.beginPath(); g.roundRect ? g.roundRect(X - 1.8, Y + r * .6, 3.6, r * 1.3, 1.5) : g.rect(X - 1.8, Y + r * .6, 3.6, r * 1.3); g.fill();
      g.fillStyle = col; g.strokeStyle = '#fff'; g.lineWidth = 2;
      g.beginPath(); g.arc(X - r * .55, Y + r * .15, r * .75, 0, Math.PI * 2); g.arc(X + r * .55, Y + r * .15, r * .75, 0, Math.PI * 2); g.arc(X, Y - r * .35, r * .85, 0, Math.PI * 2); g.stroke(); g.fill();
      g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(X - r * .3, Y - r * .55, r * .25, 0, Math.PI * 2); g.fill();
      placed++;
    }
    bg = c.toDataURL('image/png'); return bg;
  }

  // ---------------------------------------------------------
  // 화면
  // ---------------------------------------------------------
  let el = null, sel = null, showV = false, filt = 'ALL', view = { s: 1, x: 0, y: 0 };
  function build() {
    if (el) return;
    el = document.createElement('div'); el.id = 'imap'; el.hidden = true;
    el.innerHTML = `<div class="im-card">
      <div class="im-head"><b class="im-title">섬 지도</b>
        <div class="im-chips"><button data-f="ALL" class="on">전체</button>${Object.entries(DIST).map(([k, d]) => `<button data-f="${k}" style="--dc:${d.land};--di:${d.ink}">${d.n}</button>`).join('')}</div>
        <button class="im-tg" id="imV">주민 보기</button><button class="im-x" id="imX" aria-label="닫기">✕</button></div>
      <div class="im-stage" id="imStage"><div class="im-pan" id="imPan"><img class="im-bg" id="imBg" alt=""><div class="im-pins" id="imPins"></div><div class="im-pins im-dyn" id="imDyn"></div></div>
        <div class="im-zoom"><button data-z="1">＋</button><button data-z="-1">－</button></div>
        <div class="im-pop" id="imPop" hidden></div></div></div>`;
    document.getElementById('hud').appendChild(el);
    $('#imX').onclick = close;
    el.addEventListener('click', e => { if (e.target === el) close(); });
    $('#imV').onclick = () => { showV = !showV; $('#imV').classList.toggle('on', showV); dyn(); };
    el.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { filt = b.dataset.f; el.querySelectorAll('[data-f]').forEach(x => x.classList.toggle('on', x === b)); focusDistrict(); pins(); });
    el.querySelectorAll('[data-z]').forEach(b => b.onclick = () => zoomAt(+b.dataset.z > 0 ? 1.35 : 1 / 1.35));
    panInput();
  }
  function applyView() {
    const st = $('#imStage'), pan = $('#imPan'); if (!st) return;
    const r = st.getBoundingClientRect(), pw = pan.offsetWidth * view.s, ph = pan.offsetHeight * view.s;
    const mx = Math.max(0, (pw - r.width) / 2 + 40), my = Math.max(0, (ph - r.height) / 2 + 40);
    view.x = Math.max(-mx, Math.min(mx, view.x)); view.y = Math.max(-my, Math.min(my, view.y));
    pan.style.transform = `translate(calc(-50% + ${view.x}px), calc(-50% + ${view.y}px)) scale(${view.s})`;
    pan.style.setProperty('--inv', (1 / view.s).toFixed(3));
    declutter();
  }
  function zoomAt(f) { view.s = Math.max(1, Math.min(2.6, view.s * f)); if (view.s === 1) { view.x = 0; view.y = 0; } applyView(); }
  function focusDistrict() {
    if (filt === 'ALL') { view = { s: 1, x: 0, y: 0 }; return applyView(); }
    const ps = Object.values(MAP.P).filter(p => p.district === filt && !MAP.isHidden(p));
    const cx = ps.reduce((a, p) => a + p.x, 0) / ps.length, cz = ps.reduce((a, p) => a + p.z, 0) / ps.length;
    const pan = $('#imPan'); view.s = 1.7;
    view.x = -((cx - minX) / W - .5) * pan.offsetWidth * view.s; view.y = -((cz - minZ) / H - .5) * pan.offsetHeight * view.s;
    applyView();
  }
  function panInput() {
    const st = $('#imStage'); const pts = new Map(); let base = null, moved = false;
    st.addEventListener('pointerdown', e => { if (e.target.closest('.im-pop,.im-zoom')) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); base = { v: Object.assign({}, view), pts: new Map([...pts].map(([k, p]) => [k, Object.assign({}, p)])) }; moved = false; });
    st.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId) || !base) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const a = [...pts.values()], b0 = [...base.pts.values()];
      if (a.length === 1 && b0.length >= 1) { const dx = a[0].x - b0[0].x, dy = a[0].y - b0[0].y; if (Math.hypot(dx, dy) > 6) moved = true; if (moved) { view.x = base.v.x + dx; view.y = base.v.y + dy; applyView(); } }
      else if (a.length >= 2 && b0.length >= 2) { moved = true; const d0 = Math.hypot(b0[0].x - b0[1].x, b0[0].y - b0[1].y) || 1, d1 = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); view.s = Math.max(1, Math.min(2.6, base.v.s * d1 / d0)); applyView(); }
    });
    const up = e => { pts.delete(e.pointerId); if (!pts.size) base = null; else base = { v: Object.assign({}, view), pts: new Map([...pts].map(([k, p]) => [k, Object.assign({}, p)])) }; };
    st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
    st.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; return; } if (!e.target.closest('.im-pin,.im-pop,.im-zoom')) { sel = null; pop(); pins(); } }, true);
    st.addEventListener('wheel', e => { e.preventDefault(); zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15); }, { passive: false });
  }
  const whoAt = p => S().villagers.filter(v => !v.gone && ((p.interior && v.loc === p.interior) || (v.loc === 'island' && Math.hypot(v.x - p.x, v.z - p.z) < (p.r || 12))));
  function pins() {
    const box = $('#imPins'); if (!box) return;
    const list = Object.values(FM.Guide.places()).flat();
    let html = '';
    for (const p of list) {
      const dim = filt !== 'ALL' && p.district !== filt, d = DIST[p.district] || DIST.CORE, on = sel && sel.type === 'place' && sel.id === p.id;
      const small = isVilla(p) && p.id !== 'home_p';
      html += `<button class="im-pin ${small ? 'sm' : ''} ${on ? 'on' : ''} ${dim ? 'dim' : ''}" data-p="${p.id}" style="left:${px(p.x)};top:${pz(p.z)};--di:${d.ink};--dc:${d.land}"><i>${small ? '🏡' : ICON[p.id] || '📍'}</i>${small ? '' : `<span>${esc(label(p))}</span>`}</button>`;
    }
    if (box._h !== html) {
      box._h = html; box.innerHTML = html;
      box.querySelectorAll('[data-p]').forEach(b => b.onclick = e => { e.stopPropagation(); sel = { type: 'place', id: b.dataset.p }; FM.Audio && FM.Audio.sfx && FM.Audio.sfx('ui'); pins(); dyn(); pop(); });
    }
    declutter(); dyn();
  }
  // 이름표가 겹치면 덜 중요한 쪽을 숨김 (확대하면 더 많이 보임)
  let dcRaf = 0;
  function declutter() {
    cancelAnimationFrame(dcRaf);
    dcRaf = requestAnimationFrame(() => {
      const box = $('#imPins'); if (!box || el.hidden) return;
      const items = [...box.querySelectorAll('.im-pin:not(.sm)')].map(b => ({ b, id: b.dataset.p, on: b.classList.contains('on') }));
      items.sort((a, c) => (c.on - a.on) || (prio(a.id) - prio(c.id)));
      const placed = [], icons = [...box.querySelectorAll('.im-pin i')].map(i => i.getBoundingClientRect());
      for (const it of items) {
        const sp = it.b.querySelector('span'); if (!sp) continue;
        sp.classList.remove('nolb');
        const r = sp.getBoundingClientRect(), own = it.b.querySelector('i').getBoundingClientRect();
        const hit = q => !(r.right + 2 < q.left || r.left - 2 > q.right || r.bottom + 1 < q.top || r.top - 1 > q.bottom);
        if (!it.on && (placed.some(hit) || icons.some(q => q !== own && q.left !== own.left && hit(q)))) sp.classList.add('nolb');
        else placed.push(r);
      }
    });
  }
  // 움직이는 것: 나 · 주민 · 퀘스트 별
  function dyn() {
    const box = $('#imDyn'); if (!box) return;
    const s = S();
    const qd = FM.Guide.pinned() && FM.Guide.questDest(FM.Guide.pinned()), qpos = qd && FM.Guide.resolve(qd);
    let html = '';
    if (showV) for (const v of s.villagers) if (v.loc === 'island' && !v.gone && !v.staff) html += `<button class="im-v ${sel && sel.type === 'v' && sel.id === v.id ? 'on' : ''}" data-v="${v.id}" style="left:${px(v.x)};top:${pz(v.z)}">${FM.Face ? FM.Face.img(v, 30) : esc(v.name[0])}</button>`;
    // 오늘 일정 표시 (아직 안 끝난 것만)
    if (FM.Sched) { const h = Math.floor((s.time % 1440) / 60); for (const e of FM.Sched.today()) { if (!e.place || h > (e.h2 || e.h + 1)) continue; const P0 = MAP.P[e.place]; if (!P0) continue; html += `<button class="im-ev ${e.k}" data-evp="${e.place}" style="left:${px(P0.x)};top:${pz(P0.z)}"><i></i><b>${esc(e.t)}</b><small>${e.h2 ? `${e.h}~${e.h2}시` : `${e.h}시`}</small></button>`; } }
    if (qpos) html += `<span class="im-star" style="left:${px(qpos.x)};top:${pz(qpos.z)}">★</span>`;
    const p = s.player, pp = p.loc === 'island' ? p : (FM.INTERIORS[p.loc] && Sim.placeDoor(FM.INTERIORS[p.loc].place));
    if (pp) html += `<span class="im-me" style="left:${px(pp.x)};top:${pz(pp.z)}"><b>나</b></span>`;
    if (box._h === html) return;
    box._h = html; box.innerHTML = html;
    box.querySelectorAll('[data-v]').forEach(b => b.onclick = e => { e.stopPropagation(); sel = { type: 'v', id: b.dataset.v }; pins(); pop(); });
    box.querySelectorAll('[data-evp]').forEach(b => b.onclick = e => { e.stopPropagation(); sel = { type: 'place', id: b.dataset.evp }; pins(); pop(); });
  }
  function pop() {
    const box = $('#imPop'); if (!box) return;
    if (!sel) { box.hidden = true; return; }
    let html = '', dest = null, enter = false;
    if (sel.type === 'place') {
      const p = MAP.P[sel.id]; if (!p) { box.hidden = true; return; }
      const d = DIST[p.district] || DIST.CORE, who = whoAt(p);
      dest = { place: p.id }; enter = !!(p.interior && !p.plot);
      const desc = (p.desc || '').split(/[.!?。]\s|\n/)[0];
      html = `<div class="ip-top" style="--dc:${d.land};--di:${d.ink}"><i>${isVilla(p) ? '🏡' : ICON[p.id] || '📍'}</i><div><span class="ip-d">${d.n}</span><b>${esc(label(p))}</b></div></div>
        ${desc ? `<p class="ip-desc">${esc(desc)}</p>` : ''}
        ${(() => { const ev = FM.Sched ? FM.Sched.today().filter(e => e.place === p.id) : []; return ev.length ? `<p class="ip-ev">${ev.map(e => `오늘 ${e.h2 ? `${e.h}~${e.h2}시` : `${e.h}시`} · ${esc(e.t)}`).join('<br>')}</p>` : ''; })()}
        <div class="ip-who">${who.length ? `<small>지금 여기</small><span>${who.slice(0, 7).map(v => `<em title="${esc(v.name)}">${FM.Face ? FM.Face.img(v, 30) : ''}</em>`).join('')}${who.length > 7 ? `<em class="more">+${who.length - 7}</em>` : ''}</span>` : '<small>지금은 아무도 없어요</small>'}</div>`;
    } else {
      const v = Sim.byId(sel.id); if (!v) { box.hidden = true; return; }
      const w = FM.Guide.whereIs ? FM.Guide.whereIs(v) : null;
      dest = { villager: v.id };
      html = `<div class="ip-top" style="--dc:#ffe0ea;--di:#e0708f"><i class="face">${FM.Face ? FM.Face.img(v, 44) : ''}</i><div><span class="ip-d">주민</span><b>${esc(v.name)}</b></div></div>${w ? `<p class="ip-desc">${esc(J(w.label))}</p>` : ''}`;
    }
    html += `<div class="ip-go"><button class="main" data-go="walk">걸어서 가기</button><button data-go="tp">바로 가기</button>${enter ? '<button data-go="enter">들어가기</button>' : ''}</div><button class="ip-x" data-go="x" aria-label="닫기">✕</button>`;
    box.innerHTML = html; box.hidden = false;
    box.querySelectorAll('[data-go]').forEach(b => b.onclick = e => {
      e.stopPropagation();
      const k = b.dataset.go; if (k === 'x') { sel = null; pop(); pins(); return; }
      close();
      if (k === 'walk') FM.Guide.walkTo(dest); else FM.Guide.teleport(dest, { enter: k === 'enter' });
    });
  }
  let tick = null;
  function open(s) {
    build(); const old = $('#map'); if (old) old.hidden = true;
    UI.phone && UI.phone.close && UI.phone.close();
    if (!$('#imBg').src) $('#imBg').src = background();
    el.hidden = false; document.body.classList.add('imap-open');
    if (s && s.type) sel = s; pins(); pop();
    requestAnimationFrame(() => {
      // 세로 화면(휴대폰)에서는 섬이 화면 높이에 꽉 차게 시작
      const st = $('#imStage'), pan = $('#imPan');
      if (st && pan && filt === 'ALL' && view.s === 1 && st.clientHeight > pan.offsetHeight * 1.15) view.s = Math.min(2.6, st.clientHeight / pan.offsetHeight * .96);
      applyView();
    });
    clearInterval(tick); tick = setInterval(() => { if (!el.hidden) dyn(); }, 1500);
  }
  function close() { if (!el) return; el.hidden = true; document.body.classList.remove('imap-open'); clearInterval(tick); }
  UI.toggleMap = function (s) { if (el && !el.hidden && !s) close(); else open(s); };
  UI.openMapAt = s => open(s);
  UI.imap = { open, close, background };
  // 게임이 켜지고 조금 뒤 한가할 때 지도 그림을 미리 만들어 둠 (처음 열 때 기다리지 않게)
  const oInit = UI.init;
  UI.init = function () { const r = oInit.apply(this, arguments); setTimeout(() => { const f = () => { try { background(); } catch (e) { /* */ } }; window.requestIdleCallback ? requestIdleCallback(f, { timeout: 8000 }) : f(); }, 5000); return r; };
  document.addEventListener('keydown', e => { if (e.code === 'Escape' && el && !el.hidden) { e.stopPropagation(); close(); } }, true);
  window.addEventListener('resize', () => { if (el && !el.hidden) applyView(); });
})();
