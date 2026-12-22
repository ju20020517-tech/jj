/* =========================================================
 *  수첩 페이지 새로 그리기 — 퀘스트 · 가방 · 설정 · 도움말
 *   (옛 게임 기능은 화면에서 빼고 새 게임에 맞게)
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM, UI = FM.UI, Sim = FM.Sim, Soc = FM.Soc, D = FM.D;
  if (!UI || !Sim) return;
  const $ = s => document.querySelector(s);
  const S = () => Sim.get();
  const P = 'P';
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const J = t => (FM.josa ? FM.josa(t) : t);
  const face = (v, n = 34) => (v && FM.Face ? FM.Face.img(v, n) : '');

  // ---------------------------------------------------------
  // 퀘스트
  // ---------------------------------------------------------
  const QT = {   // 종류별 색 · 이름
    errand: ['#fff0b3', '#e6ac3a', '부탁'], pact: ['#d9e4ff', '#5a7fc4', '약속'], gloom: ['#e6dcfb', '#9c84dc', '마음 돌봄'],
    hospital_care: ['#d7f0f2', '#3f97a6', '병문안'], kid_fever: ['#ffd9c7', '#e88f6a', '아이'], kid_walk: ['#ffd9c7', '#e88f6a', '아이'],
    wedding_prep: ['#ffd3df', '#ec7196', '결혼 준비'],
  };
  const qtype = q => QT[q.type] || ['#fff4e3', '#c99a6a', '퀘스트'];
  const stripIco = t => String(t || '').replace(/^\p{Extended_Pictographic}\uFE0F?\s*/u, '');
  let qOld = false;
  function paintQuests(body) {
    const st = S(), Gd = FM.Guide;
    const all = (st.quests || []).slice().reverse();
    const act = all.filter(q => q.state === 'active' && (!FM.LEGACY || FM.LEGACY.QUEST_OK.has(q.type)));
    const old = all.filter(q => q.state === 'done' && (!FM.LEGACY || FM.LEGACY.QUEST_OK.has(q.type))).slice(0, 15);
    const pin = Gd.pinned();
    const card = q => {
      const [bg, ink, nm] = qtype(q), g = q.giver && q.giver !== P ? Sim.byId(q.giver) : null;
      const steps = Gd.questSteps(q), nowI = steps.findIndex(x => !x.done), dest = Gd.questDest(q);
      const pct = steps.length ? Math.round(steps.filter(x => x.done).length / steps.length * 100) : 0;
      return `<div class="nq ${pin && pin.id === q.id ? 'pin' : ''}" data-q="${q.id}" style="--qb:${bg};--qi:${ink}">
        <div class="nq-top">${g ? `<span class="nq-face">${face(g, 40)}</span>` : ''}<div class="nq-tt"><span class="nq-tag">${nm}</span><b>${esc(J(stripIco(q.title)))}</b><small>${esc(Gd.timeLeft(q))}</small></div>${pin && pin.id === q.id ? '<span class="nq-pinned">화면에 표시 중</span>' : ''}</div>
        ${q.desc ? `<p class="nq-desc">${esc(J(q.desc))}</p>` : ''}
        ${steps.length ? `<div class="nq-bar"><i style="width:${pct}%"></i></div><ol class="nq-steps">${steps.map((x, i) => `<li class="${x.done ? 'ok' : i === nowI ? 'now' : ''}">${esc(x.text)}</li>`).join('')}</ol>` : ''}
        <div class="nq-foot"><span class="nq-rw">보상 · ${esc(Gd.reward(q))}</span><span class="nq-btns">${dest ? '<button class="main" data-a="walk">걸어서 가기</button><button data-a="tp">바로 가기</button>' : ''}${pin && pin.id === q.id ? '' : '<button data-a="pin">표시</button>'}<button class="ghost" data-a="quit">그만두기</button></span></div>
      </div>`;
    };
    body.innerHTML = `<div class="nb-pg">
      <div class="nb-hero" style="--hb:#fff0b3"><b>진행 중 ${act.length}</b><span>주민의 부탁 · 약속 · 마음 돌봄이 여기에 모여요</span></div>
      ${act.length ? act.map(card).join('') : `<div class="nb-empty"><i>${(FM.ICO && FM.ICO.sunny) || ''}</i><b>지금은 할 일이 없어요</b><span>친해진 주민이 「한 가지만 들어줘」 하고 부탁해 오면 여기에 적혀요</span></div>`}
      ${old.length ? `<button class="nb-more" id="nqOld">${qOld ? '지난 퀘스트 접기' : `끝낸 퀘스트 ${old.length}개 보기`}</button>${qOld ? `<ul class="nq-old">${old.map(q => `<li><span>${esc(J(stripIco(q.title)))}</span><small>${q.day}일째</small></li>`).join('')}</ul>` : ''}` : ''}
    </div>`;
    body.querySelectorAll('.nq[data-q]').forEach(c => {
      const q = st.quests.find(x => x.id === c.dataset.q); if (!q) return;
      c.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
        const a = b.dataset.a, dest = Gd.questDest(q);
        if (a === 'quit') { UI.quitQuest(q); return; }
        Gd.pin(q);
        if (a === 'tp' && dest) { UI.phone && UI.phone.close(); Gd.teleport(dest); }
        else if (a === 'walk' && dest) { UI.phone && UI.phone.close(); Gd.walkTo(dest); }
        UI.paint(); if (a === 'pin') paintQuests(body);
      });
    });
    const ob = body.querySelector('#nqOld'); if (ob) ob.onclick = () => { qOld = !qOld; paintQuests(body); };
  }

  // ---------------------------------------------------------
  // 가방
  // ---------------------------------------------------------
  const OLD_ITEMS = new Set(['vacuum', 'truth_tea', 'wish_coin', 'auto_ticket', 'face_copy', 'dream_item', 'float_pill', 'time_capsule', 'clean_kit']);
  const isOld = k => OLD_ITEMS.has(k) || /^ticket_/.test(k);
  FM.OLD_ITEMS = { has: isOld };
  const CAT = [['all', '전체'], ['food', '먹을 것'], ['gift', '선물'], ['tool', '도구']];
  const catOf = it => it.tool ? 'tool' : it.stamina ? 'food' : 'gift';
  const TILE = { food: '#ffe6cc', gift: '#ffd3df', tool: '#cfeaf8' };
  let bagCat = 'all';
  function paintBag(body) {
    const p = S().player;
    const inv = Object.entries(p.inv || {}).filter(([k, n]) => n > 0 && !isOld(k));
    const list = inv.filter(([k]) => bagCat === 'all' || catOf(D.ITEMS[k] || {}) === bagCat);
    const hl = FM.HOUSE_LEVELS && FM.HOUSE_LEVELS[(p.houseLevel || 1) - 1];
    body.innerHTML = `<div class="nb-pg">
      <div class="nb-wallet"><div><i>${(FM.ICO && FM.ICO.coin) || ''}</i><b>${Math.floor(p.coins).toLocaleString()}</b><small>코인</small></div><div><i>${(FM.ICO && FM.ICO.bolt) || ''}</i><b>${Math.round(p.stamina)}</b><small>체력</small></div>${hl ? `<div><i class="nb-hi">🏠</i><b>${esc(hl.name)}</b><small>우리 집</small></div>` : ''}</div>
      <div class="nb-seg">${CAT.map(([k, l]) => `<button data-c="${k}" class="${bagCat === k ? 'on' : ''}">${l}</button>`).join('')}</div>
      ${list.length ? `<div class="nb-items">${list.map(([k, n]) => { const it = D.ITEMS[k] || { name: k, icon: '❔' }, c = catOf(it); return `<div class="nb-it" style="--tile:${TILE[c]}"><span class="nb-ii">${it.icon}</span><b>${esc(it.name)}</b><small>${n}개${it.stamina ? ` · 체력 +${it.stamina}` : ''}</small>${it.stamina ? `<button data-eat="${k}">먹기</button>` : ''}</div>`; }).join('')}</div>`
        : `<div class="nb-empty"><b>${bagCat === 'all' ? '가방이 비어 있어요' : '이 칸엔 아무것도 없어요'}</b><span>가게에서 사거나 주민에게 받은 물건이 여기에 담겨요</span></div>`}
    </div>`;
    body.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { bagCat = b.dataset.c; paintBag(body); });
    body.querySelectorAll('[data-eat]').forEach(b => b.onclick = () => {
      const k = b.dataset.eat, it = D.ITEMS[k];
      if (Soc.takeItem(k)) { p.stamina = Math.min(100, p.stamina + it.stamina); UI.toast(`${it.icon} ${it.name} 냠냠! 체력 +${it.stamina}`); FM.Audio && FM.Audio.sfx && FM.Audio.sfx('eat'); paintBag(body); UI.paint(); }
    });
  }

  // ---------------------------------------------------------
  // 설정 — 이미 붙은 칸들을 묶음 카드로 다시 배치
  // ---------------------------------------------------------
  function paintSettings(body) {
    const fieldOf = sel => { const e = body.querySelector(sel); return e ? e.closest('.field') : null; };
    const name = fieldOf('#setName'), traits = fieldOf('[data-l]'), speed = fieldOf('[data-sp]'), vol = fieldOf('#setVol');
    const pf = body.querySelector('.pf-box');
    const btns = ['#setTitle', '#setSkip', '#setSave', '#setReset'].map(s => body.querySelector(s)).filter(Boolean);
    const dr = body.querySelector('[data-dr]'); if (dr) dr.closest('.field').remove();   // 옛 다이어리의 드라마 빈도
    const mk = (title, color, kids) => { const c = document.createElement('section'); c.className = 'nb-set'; c.style.setProperty('--sc', color); c.innerHTML = `<h4>${title}</h4>`; kids.filter(Boolean).forEach(k => c.appendChild(k)); return c; };
    if (traits) { const t = traits.firstChild; if (t && t.nodeType === 3) { const lb = document.createElement('span'); lb.className = 'nb-lb'; lb.textContent = '나의 성격'; t.replaceWith(lb); } traits.classList.add('nb-traits'); }
    if (speed) { const t = speed.firstChild; if (t && t.nodeType === 3) t.textContent = '시간 흐름 '; speed.querySelectorAll('[data-sp]').forEach(b => { const n = +b.dataset.sp; b.textContent = n === 0 ? '멈춤' : n === 1 ? '보통' : n === 4 ? '빠르게' : n === 15 ? '아주 빠르게' : '순식간'; if (n === 60) b.remove(); b.onclick = () => { S().speed = n; speed.querySelectorAll('[data-sp]').forEach(x => x.classList.toggle('on', x === b)); UI.paint(); }; }); }
    if (vol) { const t = vol.firstChild; if (t && t.nodeType === 3) t.textContent = '소리 크기 '; }
    const save = document.createElement('div'); save.className = 'nb-set-btns';
    btns.forEach(b => { b.className = 'nb-btn' + (b.id === 'setReset' ? ' warn' : ''); b.textContent = { setTitle: '시작 화면으로', setSkip: '1시간 건너뛰기', setSave: '지금 저장', setReset: '섬 처음부터 다시' }[b.id]; save.appendChild(b); });
    const note = body.querySelector('p.muted');
    const wrap = document.createElement('div'); wrap.className = 'nb-pg';
    wrap.append(
      mk('나', '#ffd3df', [name, traits]),
      mk('게임', '#fff0b3', [speed, vol]),
      pf ? mk('화면 · 편의', '#cfeaf8', [pf]) : null,
      mk('저장', '#e6dcfb', [save, note]),
    );
    body.innerHTML = ''; body.appendChild(wrap);
    if (note) note.className = 'nb-note';
  }

  // ---------------------------------------------------------
  // 도움말
  // ---------------------------------------------------------
  const HELP = [
    ['#ffd9c7', '움직이기', ['휴대폰: 왼쪽 아래 조이스틱으로 걷고, 땅을 누르면 그곳까지 걸어가요', '키보드: WASD · 방향키로 걷기, Shift 달리기, E · Space 말 걸기 · 들어가기', '두 손가락이나 휠로 화면을 당기고 밀 수 있어요']],
    ['#ffd3df', '주민과 친해지기', ['말을 걸고, 선물하고, 부탁을 들어주면 조금씩 가까워져요', '친해지면 「너한테만 할 얘기가 있어」 하고 주민의 이야기가 열려요', '말투는 사람마다 달라요. 무뚝뚝한 주민도 속은 따뜻할 수 있어요']],
    ['#e6dcfb', '섬의 이야기', ['주민끼리도 친해지고, 다투고, 사랑에 빠져요. 그 순간이 장면으로 펼쳐져요', '본 장면은 수첩 → 장면에서 다시 볼 수 있어요', '관계도는 직접 보고 들은 만큼만 채워져요']],
    ['#d9e4ff', '단서 수첩', ['주민의 비밀은 여러 단서로 이어져 있어요', '대화 · 엿듣기 · 장소에서 얻은 단서가 수첩 → 단서에 모여요']],
    ['#fff0b3', '퀘스트', ['「한 가지만 들어줘」 부탁, 같이 하기로 한 약속, 마음이 지친 주민 돌보기가 있어요', '퀘스트를 화면에 표시하면 왼쪽 위에 다음 할 일과 방향이 떠요']],
    ['#cfeaf8', '지도', ['오른쪽 위 지도 버튼 또는 M 키', '가고 싶은 곳을 누르면 걸어서 가거나 바로 갈 수 있어요']],
    ['#d6f1e6', '저장', ['하루가 바뀔 때, 장면이 끝날 때 자동으로 저장돼요', '저장 칸은 3개. 시작 화면에서 고를 수 있어요']],
  ];
  function paintHelp(body) {
    body.innerHTML = `<div class="nb-pg">${HELP.map(([c, t, list]) => `<section class="nb-help" style="--sc:${c}"><h4>${t}</h4><ul>${list.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>`).join('')}</div>`;
  }

  const VIEW = { quest: paintQuests, bag: paintBag, settings: paintSettings, help: paintHelp };
  const oTab = UI.tab;
  UI.tab = function (t) {
    const r = oTab.apply(this, arguments);
    try { const body = $('#sideBody'); if (VIEW[t] && body) { VIEW[t](body); body.scrollTop = 0; } } catch (e) { console.error('nb', t, e); }
    return r;
  };
  // 가방 속 옛 물건 정리 (불러온 저장 포함)
  function cleanInv() { const s = S(); if (!s || !s.player || !s.player.inv) return; for (const k of Object.keys(s.player.inv)) if (isOld(k)) delete s.player.inv[k]; }
  FM.bus.on('day', cleanInv);
  const oInit = UI.init;
  UI.init = function () { const r = oInit.apply(this, arguments); try { cleanInv(); } catch (e) { /* */ } return r; };
  FM.NB = { paintQuests, paintBag, paintSettings, paintHelp };
})();
