/* =========================================================
 *  숨겨진 지하 아파트 "B1 언더하우스"
 *   · 섬에 빈 집(아파트 · 빌라)이 하나도 없는데 누군가 꼭 집이 필요할 때만 발견됨
 *     (아이 독립 · 이혼 · 사이가 틀어져 나가야 할 때). 새 이웃 초대는 지하를 열지 않음
 *   · 발견되면 시티 타워 옆에 지하 계단 입구가 생기고, 지도에도 표시됨
 *   · 로비(세탁실 · 우편함 · 오락기 · 라운지) + 지하 3개 층 24호실, 집세는 아파트의 절반
 *   · 섬 최대 인구가 지하 호실 수만큼 늘어남
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM, Sim = FM.Sim, MAP = FM.MAP;
  if (!Sim || !FM.UG_ROOMS) return;
  const S = () => Sim.get();
  const ROOMS = FM.UG_ROOMS;
  const BASE_MAX = Sim.MAX_VILLAGERS;
  const isOpen = () => { const st = S(); return !!(st && st.ug && st.ug.open); };
  const Ug = (FM.Ug = { isOpen, ROOMS });

  function freeUg() {
    const used = new Set(S().villagers.map(v => v.home));
    return ROOMS.find(r => !used.has(r)) || null;
  }
  function unlock(reason) {
    const st = S(); if (!st || isOpen()) return;
    st.ug = { open: true, day: Sim.time.day() };
    Sim.MAX_VILLAGERS = BASE_MAX + ROOMS.length;
    Sim.log('move', '🕳️ 섬에 빈 집이 없어지자… 시티 타워 옆 낡은 계단 아래에서 숨겨진 지하 아파트 "B1 언더하우스"가 발견됐어요!', [], 3);
    FM.bus.emit('toast', '🕳️ 숨겨진 장소 발견! 시티 타워 옆에 지하 아파트 입구가 열렸어요 (' + ROOMS.length + '호실)');
    build();
    FM.bus.emit('ugOpen', reason || '');
  }
  Ug.unlock = unlock;

  // 빈 집 찾기: 지상 집이 없으면 지하 아파트를 열고 지하 호실 배정
  const baseFree = Sim.freeHome;
  Sim.freeHome = function (prefer) {
    const h = baseFree.apply(this, arguments);
    if (h) return h;
    const st = S(); if (!st) return null;
    if (!isOpen()) unlock('full');
    return freeUg();
  };
  // 빈 집이 있는지만 확인 (지하를 열지 않음) — 새 이웃 초대처럼 '꼭 필요한' 게 아닐 때 씀
  Sim.hasFreeHome = function () { return !!baseFree.apply(this, arguments) || (isOpen() && !!freeUg()); };
  const baseOpts = Sim.homeOptions;
  Sim.homeOptions = function () {
    const out = baseOpts.apply(this, arguments);
    if (isOpen()) { const r = freeUg(); if (r) out.push({ id: r, kind: 'ug', cap: 1, used: 0 }); }
    return out;
  };

  // 지하 호실 집세 (아파트의 절반)
  FM.bus.on('hour', h => {
    if (h !== 0 || !isOpen()) return;
    const rent = Math.round(((FM.D && FM.D.ECON && FM.D.ECON.rent) || 60) / 2);
    for (const v of S().villagers) if (!v.child && v.home && v.home.startsWith('ug-')) { if (v.coins >= rent) v.coins -= rent; else { v.debt = (v.debt || 0) + rent - v.coins; v.coins = 0; } }
  });

  // ---------------------------------------------------------
  // 입구 3D (계단 + 철제 아치 + 네온 간판)
  // ---------------------------------------------------------
  let built = null;
  function build() {
    const W = FM.W; if (!W || !W.scene || built || !isOpen()) return;
    const P = MAP.P.underground, T = FM.T;
    const g = new THREE.Group();
    const y0 = T && T.groundY ? T.groundY(P.x, P.z) : 0;
    g.position.set(P.x, y0, P.z);
    const mat = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 });
    const box = (w, h, d, c, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
    // 바닥 구멍 테두리 + 어두운 계단
    box(3.2, 0.25, 4.2, 0x8a8078, 0, 0.12, 0);
    box(2.4, 0.06, 3.4, 0x1e1a22, 0, 0.26, 0);
    for (let i = 0; i < 5; i++) box(2.2, 0.08, 0.5, 0x5a5560 - i * 0x080808, 0, 0.24 - i * 0.02, 1.3 - i * 0.6);
    // 난간
    for (const sx of [-1.25, 1.25]) { box(0.08, 0.9, 3.4, 0x3a3a44, sx, 0.7, 0); box(0.12, 0.12, 3.5, 0xd8a83a, sx, 1.18, 0); }
    // 아치 + 간판
    for (const sx of [-1.45, 1.45]) box(0.18, 2.6, 0.18, 0x2b2b30, sx, 1.3, -1.9);
    box(3.1, 0.18, 0.2, 0x2b2b30, 0, 2.6, -1.9);
    const sign = FM.PM && FM.PM.ctex ? FM.PM.ctex('ug-sign', 256, 64, (c, w, h) => { c.fillStyle = '#20182a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ff7eb6'; c.lineWidth = 4; c.strokeRect(4, 4, w - 8, h - 8); c.fillStyle = '#ffd2ea'; c.font = 'bold 30px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('B1 언더하우스', w / 2, h / 2 + 2); }) : null;
    const sm = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.65), new THREE.MeshBasicMaterial({ map: sign, color: sign ? 0xffffff : 0xff7eb6 }));
    sm.position.set(0, 3.05, -1.88); g.add(sm);
    const sb = sm.clone(); sb.rotation.y = Math.PI; sb.position.z = -1.92; g.add(sb);
    // 따뜻한 조명
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffd890 }));
    lamp.position.set(0, 2.35, -1.9); g.add(lamp);
    const pl = new THREE.PointLight(0xffc880, 0.8, 7); pl.position.set(0, 1.6, 0); g.add(pl);
    g.rotation.y = Math.PI; // 계단이 타워 반대쪽(남쪽)으로 열림
    W.scene.add(g);
    built = g;
  }
  Ug.build = build;
  // 월드가 만들어진 뒤 · 불러오기 후 입구 복원
  const tryBuild = () => { try { if (isOpen()) { Sim.MAX_VILLAGERS = Math.max(Sim.MAX_VILLAGERS, BASE_MAX + ROOMS.length); build(); } } catch (e) { console.error('ug build', e); } };
  FM.bus.on('hour', tryBuild);
  setTimeout(tryBuild, 2500);
  if (Sim.load) { const oLoad = Sim.load; Sim.load = function () { const r = oLoad.apply(this, arguments); if (built && !isOpen()) { built.parent && built.parent.remove(built); built = null; } setTimeout(tryBuild, 600); return r; }; }

  // ---------------------------------------------------------
  // 입구 메뉴 (로비 / 호실 방문)
  // ---------------------------------------------------------
  const UI = FM.UI;
  // 입구 메뉴: 땅 아래로 내려가는 단면도 — 맨 위 간판과 계단, 로비, 층마다 문 8개
  const CSS = `
  .ugm{--ink:#5b4636;margin:-4px -2px 0}
  .ugm-top{position:relative;border-radius:18px 18px 0 0;padding:14px 16px 12px;background:linear-gradient(#bfe6ff 0 58%,#9fd88a 58% 72%,#8a6a52 72%);overflow:hidden}
  .-top:before{content:'';position:absolute;left:58%;top:8px;width:46px;height:14px;border-radius:9px;background:#fff;box-shadow:22px -6px 0 2px #fff,40px 2px 0 -2px #fff;opacity:.9}
  .ugm-sign{position:relative;display:inline-flex;align-items:center;gap:8px;margin-left:auto;float:right;background:#2a2036;color:#ffd2ea;border:3px solid #ff7eb6;border-radius:12px;padding:6px 12px;font-weight:800;letter-spacing:.06em;box-shadow:0 0 12px #ff7eb688}
  .ugm-sign i{width:8px;height:8px;border-radius:50%;background:#ffd890;box-shadow:0 0 8px #ffd890}
  .ugm-hi{position:relative;display:inline-block;color:#3d4f6a;font-weight:800;font-size:15px;margin-top:2px;background:#ffffffcc;border-radius:12px;padding:6px 10px}
  .ugm-hi small{display:block;font-weight:600;opacity:.95;margin-top:2px}
  .ugm-stat{position:relative;clear:both;display:flex;gap:6px;margin-top:22px}
  .ugm-stat span{background:#fffaf2;color:var(--ink);border-radius:999px;padding:4px 10px;font-size:12px;font-weight:700;box-shadow:0 2px 0 #0002}
  .ugm-lobby{display:flex;align-items:center;gap:12px;width:100%;border:0;cursor:pointer;text-align:left;padding:12px 14px;background:repeating-linear-gradient(90deg,#f8e2d4 0 22px,#f3d6c4 22px 44px);color:var(--ink);border-bottom:4px solid #e0b898;font:inherit}
  .ugm-lobby:hover{filter:brightness(1.04)}
  .ugm-lobby .ic{flex:none;width:46px;height:46px;border-radius:14px;background:#fff;display:grid;place-items:center;font-size:24px;box-shadow:0 3px 0 #e0b898}
  .ugm-lobby b{display:block;font-size:15px}.ugm-lobby small{opacity:.8}
  .ugm-lobby .go{margin-left:auto;background:#ff9b7a;color:#fff;border-radius:999px;padding:6px 12px;font-weight:800;box-shadow:0 3px 0 #d87a5a}
  .ugm-fl{position:relative;padding:10px 12px 12px}
  .ugm-fl h5{display:flex;align-items:center;gap:6px;margin:0 0 8px;font-size:13px}
  .ugm-fl h5 em{font-style:normal;margin-left:auto;font-size:11px;opacity:.8}
  .ugm-fl.sun{background:linear-gradient(#fff3dc,#ffe7c4);color:#6a4a2a}
  .ugm-fl.brick{background:#f2ddd0 repeating-linear-gradient(0deg,transparent 0 13px,#e6c4b2 13px 15px);color:#6a3a2a}
  .ugm-fl.neon{background:linear-gradient(#2c2848,#221d38);color:#ffe0f2;border-radius:0 0 18px 18px}
  .ugm-doors{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
  .ugm-door{position:relative;border:0;padding:0;cursor:pointer;font:inherit;background:none;color:inherit}
  .ugm-door .dr{position:relative;height:64px;border-radius:16px 16px 6px 6px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:6px;box-shadow:inset 0 -6px 0 #0001,0 3px 0 #0002;transition:transform .12s}
  .ugm-door:hover .dr{transform:translateY(-2px)}
  .sun .ugm-door .dr{background:#ffd9a8}.brick .ugm-door .dr{background:#c97a5e}.neon .ugm-door .dr{background:#4a3f78;box-shadow:inset 0 -6px 0 #0003,0 0 0 2px #ff7eb655}
  .ugm-door .dr:before{content:'';position:absolute;right:9px;top:34px;width:6px;height:6px;border-radius:50%;background:#ffd36a}
  .ugm-door .no{position:absolute;top:6px;left:50%;transform:translateX(-50%);background:#fffaf2;color:#5b4636;font-size:10px;font-weight:800;border-radius:6px;padding:1px 6px}
  .ugm-door .faces{display:flex}.ugm-door .faces img{width:26px;height:26px;border-radius:50%;border:2px solid #fff;margin-left:-8px;background:#fff}.ugm-door .faces img:first-child{margin-left:0}
  .ugm-door .nm{display:block;margin-top:4px;font-size:11px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .ugm-door.empty{cursor:default}.ugm-door.empty .dr{opacity:.45}.ugm-door.empty .nm{opacity:.6}
  .ugm-door.empty .dr:after{content:'🪴';position:absolute;bottom:6px;font-size:18px}
  @media (max-width:520px){.ugm-doors{grid-template-columns:repeat(4,1fr);gap:6px}.ugm-door .dr{height:56px}}`;
  let cssOn = false;
  if (UI) UI.undergroundMenu = function () {
    const st = S();
    if (!cssOn) { const el = document.createElement('style'); el.textContent = CSS; document.head.appendChild(el); cssOn = true; }
    const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const occ = id => st.villagers.filter(v => v.home === id);
    const face = v => (FM.Face && FM.Face.img ? FM.Face.img(v, 26) : '🙂');
    const lived = ROOMS.filter(id => occ(id).length).length, people = st.villagers.filter(v => v.home && v.home.startsWith('ug-')).length;
    const rent = Math.round(((FM.D && FM.D.ECON && FM.D.ECON.rent) || 60) / 2);
    const FL = [null, ['sun', '☀️', 'B1 햇살 반지하', '창으로 꽃밭이 보여요'], ['brick', '🧱', 'B2 벽돌층', '따뜻한 붉은 벽돌'], ['neon', '🌃', 'B3 네온 로프트', '밤이 제일 예뻐요']];
    const floor = fl => { const [cls, ic, nm, sub] = FL[fl]; const rs = ROOMS.filter(id => FM.INTERIORS[id].floor === -fl);
      return `<section class="ugm-fl ${cls}"><h5>${ic} ${nm}<em>${sub} · ${rs.filter(id => occ(id).length).length}/${rs.length}</em></h5><div class="ugm-doors">${rs.map(id => { const o = occ(id), no = id.slice(4);
        return `<button class="ugm-door ${o.length ? '' : 'empty'}" ${o.length ? `data-r="${id}"` : 'disabled'}><div class="dr"><span class="no">${no}</span>${o.length ? `<span class="faces">${o.slice(0, 3).map(face).join('')}</span>` : ''}</div><span class="nm">${o.length ? esc(o.map(v => v.name).join(' · ')) : '빈 방'}</span></button>`; }).join('')}</div></section>`; };
    UI.modal('🕳️ 지하 아파트', `<div class="ugm">
      <div class="ugm-top"><span class="ugm-sign"><i></i>B1 UNDERHOUSE<i></i></span><div class="ugm-hi">시티 타워 아래 숨은 우리 동네<small>계단을 내려가면 아늑한 방들이 모여 있어요</small></div>
        <div class="ugm-stat"><span>🚪 ${lived}/${ROOMS.length}호 입주</span><span>🧑‍🤝‍🧑 ${people}명</span><span>🪙 집세 ${rent}/일</span></div></div>
      <button class="ugm-lobby" id="ugLobby"><span class="ic">🪴</span><span><b>로비로 내려가기</b><small>햇살 정원창 · 큰 화분 · 붙박이 책장 · 빨래 코너</small></span><span class="go">내려가기</span></button>
      ${[1, 2, 3].map(floor).join('')}</div>`, b => {
      b.querySelector('#ugLobby').onclick = () => { UI.closeModal(); FM.G.enterInterior('ug_lobby'); };
      b.querySelectorAll('[data-r]').forEach(x => x.onclick = () => { UI.closeModal(); FM.G.enterInterior(x.dataset.r); });
    });
  };
})();
