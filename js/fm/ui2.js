/* =========================================================
 *  UI 2 — 주민 카드 목록(얼굴), 탭형 프로필, 주민 중심 관계도,
 *  찐구모아 뉴스 방송, 우리 집 꾸미기 버튼, 3D 타이틀 화면
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM, ISLE = window.ISLE, D = FM.D, Sim = FM.Sim, Soc = FM.Soc, UI = FM.UI;
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const J = t => FM.josa(t);
  const st = () => Sim.get();
  const G = () => FM.G;
  const P = 'P';
  const face = (v, px, cls) => FM.Face.img(v, px, cls);
  const pct = n => Math.max(0, Math.min(100, Math.round(n || 0)));
  const who = id => (id === P ? st().player : Sim.byId(id));
  const kwName = k => (D.kw(k) ? D.kw(k).name : k);
  const growth = v => (v.child ? (D.GROWTH.find(g => g.id === v.child.stage) || {}).name : '');
  UI.face = face;

  function locName(v) {
    if (v.loc === 'island') { const d = FM.T.district(v.x, v.z); return FM.MAP.DISTRICTS[d].short + ' 지구'; }
    if (v.loc === 'metro') return v.taxi ? '택시' : '기차';
    return FM.INTERIORS[v.loc] ? FM.INTERIORS[v.loc].name : v.loc;
  }
  const homeName = id => (FM.INTERIORS[id] ? FM.INTERIORS[id].name : '없음');
  const actName = v => (v.act ? v.act.name : v.moving ? '이동 중' : (D.STATES[v.state] || {}).ko || '쉬는 중');
  function mood(v) {
    if (v.status && v.status.hospital) return ['🤒', '아파요'];
    if (v.state === 'SLEEP' || (v.act && /잠|sleep/.test(v.act.name))) return ['😴', '쿨쿨'];
    if (v.hunger > 75) return ['🍙', '배고파요'];
    if (v.depression > 60) return ['😢', '우울해요'];
    if (v.stress > 65) return ['😣', '스트레스'];
    if (v.energy < 20) return ['🥱', '피곤해요'];
    if (Soc.partnerOf(v.id)) return ['🥰', '행복해요'];
    return v.stress < 30 ? ['😊', '기분 좋아요'] : ['🙂', '보통이에요'];
  }
  const bar = (n, c, label) => `<div class="bar2" title="${esc(label || '')}"><i style="width:${pct(n)}%;background:${c}"></i></div>`;
  const hearts = n => { const k = Math.round(pct(n) / 20); return `<span class="hearts">${'♥'.repeat(k)}<em>${'♥'.repeat(5 - k)}</em></span>`; };

  // 두 사람 관계의 한 줄 이름
  const KIND_LABEL = { DATING: '💕 연인', MARRIED: '💍 부부', EX: '💔 옛 연인', EX_LOVER: '💔 옛 연인', ENEMY: '☠️ 원수', RIVAL_LOVE: '⚔️ 연적', OLD_FRIEND: '📼 옛친구', AFFAIR: '🔥 비밀 연애' };
  function relLabel(a, b) {
    const k = FM.Drama && FM.Drama.kindOf ? FM.Drama.kindOf(a, b) : null;
    if (k) return { k, text: KIND_LABEL[k] || (FM.Will.BONDS || {})[k] || k };
    const r = Soc.rel(a, b);
    return { k: null, text: Soc.stageName(r.friendship_stage) };
  }

  // =========================================================
  // 주민 목록 — 얼굴 카드
  // =========================================================
  const VF = { q: '', f: 'all', sort: 'name' };
  let vKey = '';
  UI.pv = function (body) {
    const s = st(); if (!s) return;
    if (!body.querySelector('.vlist2')) {
      vKey = '';
      body.innerHTML = `<div class="vtools">
          <input id="vq" placeholder="🔍 이름 검색" value="${esc(VF.q)}">
          <button class="btn small" id="addV">➕ 이주</button>
        </div>
        <div class="chips vfilt">${Object.entries({ all: '전체', need: '❗ 고민', love: '💕 커플', single: '💭 솔로', kid: '👶 아이', near: '📍 근처' }).map(([k, l]) => `<button data-f="${k}" class="${VF.f === k ? 'on' : ''}">${l}</button>`).join('')}
          <select id="vsort"><option value="name">가나다순</option><option value="close">나와 친한 순</option><option value="stress">스트레스 순</option></select></div>
        <div class="vcount muted"></div>
        <div class="vlist2"></div>`;
      body.querySelector('#vsort').value = VF.sort;
      body.querySelector('#vq').oninput = e => { VF.q = e.target.value.trim(); vKey = ''; UI.pv(body); };
      body.querySelector('#vsort').onchange = e => { VF.sort = e.target.value; vKey = ''; UI.pv(body); };
      body.querySelectorAll('.vfilt [data-f]').forEach(b => b.onclick = () => { VF.f = b.dataset.f; body.querySelectorAll('.vfilt [data-f]').forEach(x => x.classList.toggle('on', x === b)); vKey = ''; UI.pv(body); });
      body.querySelector('#addV').onclick = () => UI.addVillager();
    }
    const p = s.player;
    let vs = s.villagers.slice();
    if (VF.q) vs = vs.filter(v => v.name.includes(VF.q) || (v.nick || '').includes(VF.q));
    if (VF.f === 'need') vs = vs.filter(v => v.balloon);
    if (VF.f === 'love') vs = vs.filter(v => Soc.partnerOf(v.id));
    if (VF.f === 'single') vs = vs.filter(v => !v.child && !Soc.partnerOf(v.id));
    if (VF.f === 'kid') vs = vs.filter(v => v.child);
    if (VF.f === 'near') vs = vs.filter(v => v.loc === p.loc && Math.hypot(v.x - p.x, v.z - p.z) < 30);
    if (VF.sort === 'name') vs.sort((a, b) => a.name.localeCompare(b.name, 'ko'));
    if (VF.sort === 'close') vs.sort((a, b) => Soc.rel(b.id, P).friendship_point - Soc.rel(a.id, P).friendship_point);
    if (VF.sort === 'stress') vs.sort((a, b) => b.stress - a.stress);
    const adults = s.villagers.filter(v => !v.child).length;
    body.querySelector('.vcount').textContent = `주민 ${adults}/${Sim.MAX_VILLAGERS}명${s.villagers.length > adults ? ` · 아이 ${s.villagers.length - adults}명` : ''} · 표시 ${vs.length}명`;
    const list = body.querySelector('.vlist2');
    const key = vs.map(v => v.id + (v.balloon ? '!' : '') + (Soc.partnerOf(v.id) || '') + (v.child ? v.child.stage : '')).join(',');
    if (key !== vKey) {
      vKey = key;
      list.innerHTML = vs.length ? vs.map(v => `<div class="vcard" data-id="${v.id}">
          <div class="vface">${face(v, 52)}${v.balloon ? `<span class="vbal ${v.balloon.color}">${v.balloon.kind === 'marry' ? '💍' : '!'}</span>` : ''}<span class="vmood"></span></div>
          <div class="vmain"><div class="vname"><b>${esc(v.name)}</b>${v.child ? `<small class="tag">👶 ${growth(v)}</small>` : ''}${Soc.partnerOf(v.id) ? `<small class="tag pink">💕 ${esc(Sim.nameOf(Soc.partnerOf(v.id)))}</small>` : ''}</div>
            <div class="vsub">${!FM.Know || FM.Know.tier(v) >= 2 ? esc(v.title) : '❔ 아직 잘 모르는 사이'}</div><div class="vloc"></div></div>
          <div class="vside"><span class="vrel"></span><button class="vgo" title="찾아가기">📍</button></div></div>`).join('') : '<p class="muted center">조건에 맞는 주민이 없어요</p>';
      list.querySelectorAll('.vcard').forEach(c => {
        const v = Sim.byId(c.dataset.id);
        c.onclick = e => { if (e.target.closest('.vgo')) return UI.goTo(v); UI.showProfile(v); };
      });
    }
    list.querySelectorAll('.vcard').forEach(c => {
      const v = Sim.byId(c.dataset.id); if (!v) return;
      const m = mood(v);
      c.querySelector('.vmood').textContent = m[0]; c.querySelector('.vmood').title = m[1];
      c.querySelector('.vloc').textContent = `📍 ${locName(v)} · ${actName(v)}`;
      c.querySelector('.vrel').innerHTML = hearts(Soc.rel(v.id, P).friendship_point);
    });
  };

  // =========================================================
  // 프로필 — 탭형
  // =========================================================
  // 가족: 쌍둥이 · 남매 · 부모 · 자녀 + 아이의 성장 기록 (첫 마디 · 돌잡이 · 다음 성장까지)
  function familyKv(v) {
    const st = Sim.get(), out = [];
    const nm = id => (id === P ? st.player.name : Sim.nameOf(id));
    for (const id of v.siblings || []) if (Sim.byId(id)) out.push(`${v.twin === id ? '👯 쌍둥이' : '👫 남매'} ${esc(nm(id))}`);
    const par = (v.child && v.child.parents) || (v.grownUp && v.grownUp.parents) || [];
    if (par.length) out.push(`👪 부모 ${par.map(id => esc(nm(id))).join(' · ')}`);
    const kids = st.villagers.filter(o => o !== v && ((o.child && o.child.parents.includes(v.id)) || (o.grownUp && o.grownUp.parents.includes(v.id))));
    if (kids.length) out.push(`🍼 자녀 ${kids.map(o => esc(o.name) + (o.child ? ` (${{ BABY: '아기', TODDLER: '유아', CHILD: '어린이' }[o.child.stage] || ''})` : '')).join(' · ')}`);
    if (v.child) {
      const c = v.child, age = Sim.time.day() - (c.birthDay || Sim.time.day()), DP = D.PARENT;
      const next = c.stage === 'BABY' ? DP.babyDays : c.stage === 'TODDLER' ? DP.babyDays + DP.toddlerDays : (FM.Life && FM.Life.INDEP_DAY) || 15;
      const nxt = { BABY: '걸음마', TODDLER: '입학', CHILD: '독립' }[c.stage];
      out.push(`📅 ${age}일째${nxt ? ` · ${nxt}까지 ${Math.max(0, next - age)}일` : ''}`);
      const memo = [c.firstWord && `첫 마디 "${c.firstWord}"`, c.dol && `돌잡이 ${c.dol}`, c.vig && `추억 ${Object.keys(c.vig).length}편`].filter(Boolean);
      if (memo.length) out.push('📸 ' + esc(memo.join(' · ')));
    }
    let extra = '';
    if (FM.StoryVig && !v.child) {
      const pg = FM.StoryVig.progress(v);
      if (pg.story) extra += `<div class="kv"><span>스토리</span><b>📖 ${pg.ep}/5화${pg.ep < 5 ? ' · 더 친해지면 다음 화' : ' · 완결!'}</b></div>`;
      if (pg.pasts.length) extra += `<div class="kv"><span>과거 인연</span><b>${pg.pasts.map(x => `${esc(x.kind)} · ${esc(x.other.name)}`).join('<br>')}</b></div>`;
    }
    return (out.length ? `<div class="kv"><span>가족</span><b>${out.join('<br>')}</b></div>` : '') + extra;
  }
  let pfTab = 'info';
  // 🔒 해금 (smalltalk.js FM.Know) — 없으면 다 보임
  const KN = () => FM.Know;
  const tierOf = v => (KN() ? KN().tier(v) : 4);
  const canK = (v, need, fact) => (KN() ? KN().can(v, need, fact) : true);
  const lockK = need => (KN() ? KN().lock(need) : '');
  const lockCard = (title, need) => `<section class="pf-card kn-locked"><h5>${title}</h5><p class="kn-lock">${KN() ? KN().lockTxt(need) : ''}</p></section>`;
  UI.showProfile = function (v, tab) {
    if (!v || v.staff) return;
    if (tab) pfTab = tab;
    const ks = [v.keys.L1, v.keys.L2, v.keys.L3, v.keys.L4];
    const TABS = [['info', '개요', '#f58664', `📋 오늘의 ${v.name}`], ['note', '알아가기', '#7d9fd8', `🔑 내가 아는 ${v.name}`], ['rel', '관계', '#f59ab0', `👥 ${v.name}의 사람들`], ['love', '가족', '#f2b43a', '💞 사랑과 가족'], ['home', '집', '#55b98d', '🏡 사는 곳']];
    const rp = Soc.rel(v.id, P), m = mood(v), hn = Math.max(0, Math.min(5, Math.round((rp.friendship_point || 0) / 20)));
    const kk = k => !KN() || KN().keyKnown(v, k);
    const tags = ks.map((k, i) => kk(k) ? `<span class="k l${i + 1}" title="${esc(D.kw(k).desc || '')}">${D.kw(k).icon || ''} ${D.kw(k).name}</span>` : `<span class="k kn-q" title="수다로 알아 가 보세요">❔ ???</span>`).join('') + (tierOf(v) >= 2 ? (v.extraMain || []).map(k => `<span class="k l1">${D.kw(k).icon} ${D.kw(k).name}</span>`).join('') : '') + (FM.Moral && tierOf(v) >= 3 ? FM.Moral.chips(v) : '');
    UI.modal('', `
      <div class="pb">
        <div class="pb-pg pb-l">
          <div class="pb-pol"><i class="tp a"></i><i class="tp b"></i>${FM.Face.img(v, 176, 'pb-photo', null, 'photo')}<b>${esc(v.name)}${v.nick ? ` <small>'${esc(v.nick)}'</small>` : ''}</b></div>
          <div class="pb-notes">
            <div class="sn y">📍 ${esc(locName(v))}<small>${esc(actName(v))}</small></div>
            <div class="sn g">${canK(v, 1, 'mood') ? `${m[0]} ${esc(m[1])}` : '❔ 기분은 아직 몰라요'}</div>
            <div class="sn p"><span class="hs">${'♥'.repeat(hn)}<em>${'♡'.repeat(5 - hn)}</em></span><small>${esc(Soc.stageName(rp.friendship_stage) || '')}${rp.permanent ? ' 💎' : ''}</small></div>
          </div>
          <div class="pb-quote">${tierOf(v) >= 2 ? `“${esc(v.title)}”` : '<span class="kn-lock">❔ 어떤 사람인지 아직 잘 몰라요</span>'}${v.child ? ` <small>👶 ${growth(v)}</small>` : ''}</div>
          <div class="pb-tags pf-kw">${tags}</div>
          <div class="pb-th">${tierOf(v) >= 2 ? `💭 ${esc(Sim.thought(v))}` : `💭 <i class="kn-lock">${KN() ? KN().lockTxt(2) : ''}</i>`}</div>
          <div class="pb-acts"><button class="pb-main" data-a="talk">💬 말 걸기</button><button data-a="go">📍 찾아가기</button><button data-a="room">🏠 방 보기</button><button class="pb-ic" data-a="map" title="관계도">🕸️</button><button class="pb-ic" data-a="voice" title="목소리 듣기">🔊</button></div>
        </div>
        <div class="pb-ring"></div>
        <div class="pb-pg pb-r"><h3 class="pb-h"></h3><div class="pf-body pb-body"></div></div>
        <div class="pb-marks">${TABS.map(([k, l, c]) => `<button data-t="${k}" style="--c:${c}">${l}</button>`).join('')}</div>
        <button class="pb-x" title="닫기">✕</button>
      </div>`, b => {
      const md = b.closest('.md'); md.classList.add('pfbook');
      const paint = () => {
        b.querySelectorAll('.pb-marks button').forEach(x => x.classList.toggle('on', x.dataset.t === pfTab));
        const T = TABS.find(t => t[0] === pfTab);
        b.querySelector('.pb-h').textContent = T[3];
        const pb = b.querySelector('.pb-body');
        const NEED = { rel: 2, love: 3, home: 1 }, nd = NEED[pfTab] || 0;
        pb.innerHTML = (nd && !canK(v, nd, pfTab === 'home' ? 'home' : null)) ? `<div class="kn-page"><div class="kn-big">🔒</div><b>${KN().lockTxt(nd)}</b><p>말을 걸고, 수다를 떨고, 작은 선물을 건네며 가까워져 보세요.</p></div>` : ({ info: pfInfo, note: v2 => (FM.Note ? FM.Note.page(v2) : ''), rel: pfRel, love: pfLove, home: pfHome })[pfTab](v);
        pb.scrollTop = 0;
        pb.querySelectorAll('[data-open]').forEach(x => x.onclick = () => { const o = Sim.byId(x.dataset.open); if (o) UI.showProfile(o); });
        if (pfTab === 'home') bindHome(pb, v, paint);
      };
      b.querySelectorAll('.pb-marks button').forEach(x => x.onclick = () => { pfTab = x.dataset.t; paint(); });
      b.querySelector('.pb-x').onclick = () => UI.closeModal();
      b.querySelector('[data-a=talk]').onclick = () => { UI.closeModal(); UI.phone && UI.phone.close(); UI.goTo(v); setTimeout(() => UI.talk(v), 500); };
      b.querySelector('[data-a=go]').onclick = () => { UI.closeModal(); UI.phone && UI.phone.close(); UI.goTo(v); };
      b.querySelector('[data-a=map]').onclick = () => FM.Drama.openMap(v.id);
      b.querySelector('[data-a=voice]').onclick = () => { if (!FM.Audio.on) FM.Audio.enable(true); const t = Sim.thought(v); v.bubble = { text: t, until: Sim.get().realT + 3 }; if (FM.Voice) FM.Audio.speak(FM.Voice.of(v), t); };
      b.querySelector('[data-a=room]').onclick = () => { UI.closeModal(); UI.phone && UI.phone.close(); if (v.home.startsWith('apt')) G().observe(v.home); else G().observeInterior(v.home); };
      paint();
    }, true);
  };

  function pfInfo(v) {
    const S2 = v.stats, rp = Soc.rel(v.id, P);
    const ex = D.COMBO_EXAMPLES.find(e => e.keys.every((k, i) => [v.keys.L1, v.keys.L2, v.keys.L3, v.keys.L4][i] === k));
    const m = mood(v);
    const topActs = Object.entries(S2.acts).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([a]) => (D.ACTIONS[a] || {}).name || a);
    return `
      <div class="pf-grid">
        <section class="pf-card"><h5>${m[0]} 지금</h5>
          <div class="kv"><span>위치</span><b>${esc(locName(v))}</b></div>
          <div class="kv"><span>하는 일</span><b>${esc(actName(v))}</b></div>
          ${tierOf(v) >= 1 ? `<div class="kv"><span>일정</span><b>${esc(v.blockLabel || '-')}</b></div>${FM.Schedule && FM.Schedule.describe(v) ? `<div class="kv"><span>오늘 일정표</span><b>${esc(FM.Schedule.describe(v))}</b></div>` : ''}` : `<div class="kv"><span>일정</span><b>${lockK(1)}</b></div>`}
          <div class="kv"><span>기분</span><b>${canK(v, 1, 'mood') ? m[1] : lockK(1)}</b></div>
          ${v.status.hospital ? `<div class="kv"><span>🏥 입원</span><b>${esc(v.status.disease)}</b></div>` : ''}
        </section>
        ${tierOf(v) < 3 ? lockCard('📊 컨디션', 3) : `<section class="pf-card"><h5>📊 컨디션</h5>
          <div class="stat"><span>🍙 배부름</span>${bar(100 - v.hunger, '#ffb86b')}</div>
          <div class="stat"><span>⚡ 에너지</span>${bar(v.energy, '#7fd47f')}</div>
          <div class="stat"><span>😣 스트레스</span>${bar(v.stress, '#ff8a8a')}</div>
          <div class="stat"><span>🌧️ 우울</span>${bar(v.depression, '#8aa8ff')}</div>
          <div class="stat"><span>⭐ 평판</span>${bar(v.reputation, '#ffd84a')}</div>
        </section>`}
        <section class="pf-card"><h5>🙋 나와의 사이</h5>
          <div class="kv"><span>관계</span><b>${Soc.stageName(rp.friendship_stage)}${rp.permanent ? ' 💎' : ''}</b></div>
          <div class="stat"><span>친밀도</span>${bar(rp.friendship_point, '#ff9ec4')}</div>
          <div class="stat"><span>신뢰도</span>${bar(rp.trust_level, '#8fd0ff')}</div>
          ${tierOf(v) >= 3 ? `<div class="stat"><span>💗 설렘</span>${bar(Soc.F(v.id, P).romance, '#ff6f9f')}</div>` : ''}
        </section>
        <section class="pf-card"><h5>💼 생활</h5>
          <div class="kv"><span>직업</span><b>${canK(v, 1, 'job') ? (Sim.JOB_NAMES[v.job] || '-') : lockK(1)}</b></div>
          ${tierOf(v) >= 3 ? `<div class="kv"><span>지갑</span><b>🪙 ${Math.floor(v.coins).toLocaleString()}${v.debt ? ` <small class="neg">(빚 ${v.debt})</small>` : ''}</b></div>` : ''}
          <div class="kv"><span>집</span><b>${canK(v, 1, 'home') ? esc(homeName(v.home)) : lockK(1)}</b></div>
          ${tierOf(v) >= 2 ? familyKv(v) : ''}
          <div class="kv"><span>자주 하는 일</span><b>${tierOf(v) >= 2 ? esc(topActs.join(', ') || '-') : lockK(2)}</b></div>
        </section>
      </div>
      ${FM.Needs && tierOf(v) >= 3 ? pfMind(v) : ''}
      <section class="pf-card wide"><h5>🎁 취향</h5>
        ${(() => { const lk = KN() ? KN().likesKnown(v) : v.giftLikes, t = tierOf(v), dk = t >= 3 || (KN() && KN().facts(v).dislike);
          return `<p>좋아하는 선물: <b>${lk.length ? esc(lk.map(x => (D.ITEMS[x] || {}).name || x).join(', ')) : ''}</b>${lk.length < v.giftLikes.length ? ` ${lk.length ? '· ' : ''}<span class="kn-lock">❔ ${v.giftLikes.length - lk.length}개 더 — 「요즘 뭐 좋아해?」로 물어보세요</span>` : ''}${v.giftDislikes.length && dk ? ` · 싫어하는 선물: ${esc(v.giftDislikes.map(x => (D.ITEMS[x] || {}).name || x).join(', '))}` : ''}<br>
        관심사: ${t >= 2 ? v.likesKeys.map(kwName).join(', ') + (v.likesSpecies ? ` · 좋아하는 종: ${(ISLE.SPECIES[v.likesSpecies] || {}).name || ''}` : '') : lockK(2)}${v.quirks.length && t >= 3 ? `<br>숨은 특징: ${v.quirks.map(esc).join(', ')}` : ''}</p>`; })()}
        ${ex && tierOf(v) >= 3 ? `<p class="pf-ex">📖 <b>${ex.title}</b> — ${esc(ex.pattern)}<br>💬 "${esc(ex.line)}"</p>` : ''}
      </section>`;
  }

  // 자율 의지 — 5대 욕구 · 3단 기억 · 지금 하고 싶은 말
  function pfMind(v) {
    const N = FM.Needs, n = N.of(v), m = N.mem(v);
    const top = Object.entries(n).sort((a, b) => b[1] - a[1])[0];
    const line = N.compose(v, top[0]);
    const memRow = (arr, label) => arr.length ? `<div class="mem-tier"><b>${label}</b>${arr.slice(-3).reverse().map(e => `<span>${esc(N.agoTxt(e.t))} · ${esc(e.text)}</span>`).join('')}</div>` : '';
    return `<section class="pf-card wide mind"><h5>🧠 자율 의지 엔진</h5>
      <div class="needs">${Object.entries(N.NEEDS).map(([k, d]) => `<div class="stat"><span>${d.icon} ${d.name}</span>${bar(n[k], n[k] >= 80 ? '#ff5d6d' : d.color)}</div>`).join('')}${v.guilt > 1 ? `<div class="stat"><span>😔 죄책감</span>${bar(v.guilt, '#6a5a8a')}</div>` : ''}</div>
      <div class="synth"><small>지금 가장 큰 욕구: <b>${N.NEEDS[top[0]].icon} ${N.NEEDS[top[0]].name} ${Math.round(top[1])}</b>${top[1] >= 80 ? ' — 곧 먼저 말을 걸어올 거예요!' : ''}</small>
        <div class="syn-row"><em>도입</em>${esc(line.Intro)}</div>${line.Memory_Ref ? `<div class="syn-row"><em>기억</em>${esc(line.Memory_Ref)}</div>` : ''}<div class="syn-row"><em>의도</em>${esc(line.Intent)}</div><div class="syn-row"><em>떡밥</em>${esc(line.Hook)}</div></div>
      ${memRow(m.short, '⏱️ 단기 기억 (48시간)')}${memRow(m.mid, '📅 중기 기억 (30일)')}${memRow(m.long, '💎 장기 기억 (영구)')}
    </section>`;
  }
  function relRows(v, limit) {
    const s = st();
    const others = s.villagers.filter(o => o !== v && Soc.hasRel(v.id, o.id)).map(o => ({ o, r: Soc.rel(v.id, o.id), f: Soc.F(v.id, o.id).romance, g: Soc.F(o.id, v.id).romance, L: relLabel(v.id, o.id) }));
    const pri = x => (x.L.k ? 200 : 0) + Math.max(x.f, x.g) * 0.8 + x.r.friendship_point;
    others.sort((a, b) => pri(b) - pri(a));
    return others.slice(0, limit || 40);
  }
  const fightTxt = r => {
    const f = r.fights || [];
    if (r.grudge > 0) return `<div class="rr-grudge">⚔️ 싸운 기록 ${f.length}회 · 🧊 앙금 ${Math.round(r.grudge)} <small>(최근 ${f.length ? `${f[f.length - 1].day}일차 ${esc(f[f.length - 1].why)}` : ''}) — 화해 전까지 남아요</small></div>`;
    if (f.length && r.resolved) return `<div class="rr-hist">🕊️ ${f.length}번 싸웠지만 화해함 (${r.resolved.day}일차)</div>`;
    return '';
  };
  function pfRel(v) {
    const rows = relRows(v);
    const drama = FM.Drama && FM.Drama.dramaLines ? FM.Drama.dramaLines(v.id) : [];
    return `${drama.length ? `<section class="pf-card drama"><h5>🎭 얽힌 드라마</h5>${drama.map(x => `<div>${esc(x)}</div>`).join('')}</section>` : ''}
      <div class="rel-list">${rows.length ? rows.map(({ o, r, f, g, L }) => `<div class="rel-row" data-open="${o.id}">
        ${face(o, 42)}
        <div class="rr-main"><div><b>${esc(o.name)}</b> <span class="rbadge ${L.k ? 'k' : ''}">${esc(L.text)}</span>${r.misunderstanding && r.misunderstanding.until > Sim.time.day() ? ' <span class="rbadge bad">😤 오해</span>' : ''}</div>
          <div class="stat mini"><span>친밀</span>${bar(r.friendship_point, '#7fcf9a')}</div>
          ${f > 10 || g > 10 ? `<div class="rr-love">💗 ${esc(v.name)}→ ${pct(f)} · ←${esc(o.name)} ${pct(g)}</div>` : ''}
          ${FM.Drama.histOf(v.id, o.id) ? `<div class="rr-hist">📜 ${esc(FM.Drama.histOf(v.id, o.id))}</div>` : ''}${fightTxt(r)}</div></div>`).join('') : '<p class="muted center">아직 친해진 주민이 없어요</p>'}</div>`;
  }

  function pfLove(v) {
    const life = FM.L.MAIN_LIFE[v.keys.L1];
    const m = Soc.marriageOf(v.id), kids = Soc.childrenOf(v.id);
    const pt = Soc.partnerOf(v.id);
    const cr = v.crush;
    const jl = v.jealousy && v.jealousy.meter > 0 ? v.jealousy : null;
    const person = id => { const o = who(id); return o ? `<span class="pchip" ${id !== P ? `data-open="${id}"` : ''}>${face(o, 26)} ${esc(id === P ? o.name + ' (나)' : o.name)}</span>` : '?'; };
    const CR_STAGE = { SECRET: '몰래 좋아하는 중', HINT: '티 내는 중', CONFESS: '고백 준비 중' };
    return `<div class="pf-grid">
      <section class="pf-card"><h5>💕 연애</h5>
        <div class="kv"><span>지금</span><b>${pt ? `${person(pt)}와(과) ${m ? '결혼' : '연애'} 중` : '솔로'}</b></div>
        <div class="kv"><span>연애 스타일</span><b>${D.LOVE_ARCH[v.loveArch].name}</b></div>
        <p class="muted">${esc(D.LOVE_ARCH[v.loveArch].desc)}</p>
        <div class="kv"><span>질투 유형</span><b>${esc(D.JEALOUS_TYPES[v.jealType])}</b></div>
      </section>
      <section class="pf-card"><h5>💗 마음</h5>
        ${cr ? `<div class="kv"><span>짝사랑</span><b>${person(cr.target)}</b></div><div class="stat"><span>마음 크기</span>${bar(cr.intensity, '#ff6f9f')}</div><div class="kv"><span>단계</span><b>${CR_STAGE[cr.stage] || cr.stage}</b></div>` : '<p class="muted">지금은 짝사랑하는 사람이 없어요</p>'}
        ${jl ? `<div class="stat"><span>⚡ 질투</span>${bar(jl.meter, '#ffae42')}</div>${jl.rival ? `<div class="kv"><span>신경 쓰이는 사람</span><b>${person(jl.rival)}</b></div>` : ''}` : ''}
      </section>
      ${m ? `<section class="pf-card"><h5>💍 결혼</h5>
        <div class="kv"><span>배우자</span><b>${person(m.spouse_a_id === v.id ? m.spouse_b_id : m.spouse_a_id)}</b></div>
        <div class="kv"><span>결혼한 날</span><b>${m.wedding_day}일차</b></div>
        <div class="stat"><span>만족도</span>${bar(m.marital_satisfaction, '#ff9ec4')}</div>
        <div class="kv"><span>신혼집</span><b>${esc(homeName(m.matrimonial_home_id))}</b></div></section>` : ''}
      <section class="pf-card"><h5>👨‍👩‍👧 가족</h5>
        ${v.child ? `<div class="kv"><span>부모</span><b>${v.child.parents.map(person).join(' ')}</b></div><div class="kv"><span>성장</span><b>${growth(v)} (${v.child.birthDay}일차 출생)</b></div>${v.child.third ? `<div class="kv"><span>후천 성격</span><b>${kwName(v.child.third)}</b></div>` : ''}` : ''}
        ${v.child && v.child.edu ? `<div class="kv"><span>받은 교육</span><b>${Object.entries(v.child.edu).map(([k, n]) => `${D.L1[k].icon}${n}`).join(' ')}</b></div>` : ''}
        ${v.child && FM.Life ? `<div class="kv"><span>독립까지</span><b>${Math.max(0, FM.Life.INDEP_DAY - (Sim.time.day() - v.child.birthDay))}일</b></div>` : ''}
        ${v.grownUp ? `<div class="kv"><span>🏰 가문</span><b>${esc(v.grownUp.house)} ${v.grownUp.gen}세</b></div><div class="kv"><span>부모</span><b>${v.grownUp.parents.map(person).join(' ')}</b></div><div class="kv"><span>성격 유래</span><b>${esc(v.grownUp.why)}</b></div>` : ''}
        ${kids.length ? `<div class="kv"><span>자녀</span><b>${kids.map(k => person(k.id)).join(' ')}</b></div>` : v.child ? '' : '<p class="muted">아직 자녀가 없어요</p>'}
        <button class="btn small" id="pfFam">🌳 마을 가계도</button>
      </section>
    </div>
    ${tierOf(v) < 4 ? lockCard('📖 이 주민의 사랑법', 4) : `<section class="pf-card wide"><h5>📖 ${D.L1[v.keys.L1].name} 성격의 사랑법</h5>
      <p>💕 ${esc(life.love)}<br>💬 "${esc(life.loveLine)}"<br>💍 ${esc(life.marriage)}<br>👶 ${esc(life.parenting)}</p></section>`}`;
  }

  function pfHome(v) {
    const opts = Sim.homeOptions ? Sim.homeOptions(v) : [];
    const roommates = st().villagers.filter(o => o !== v && o.home === v.home);
    const KIND = { apt: '🏢 아파트', villa: '🏡 빌라 (독채)', villaL: '🏘️ 큰 빌라', ug: '🕳️ 지하 아파트' };
    const room = st().rooms[v.home];
    return `<section class="pf-card wide"><h5>🏠 지금 사는 집</h5>
        <div class="kv"><span>집</span><b>${esc(homeName(v.home))}</b></div>
        ${roommates.length ? `<div class="kv"><span>같이 사는 주민</span><b>${roommates.map(o => `<span class="pchip" data-open="${o.id}">${face(o, 24)} ${esc(o.name)}</span>`).join(' ')}</b></div>` : ''}
        ${room && room.roomStyle && FM.RoomKit && FM.RoomKit.STYLES[room.roomStyle] ? `<div class="kv"><span>방 스타일</span><b>${esc(FM.RoomKit.STYLES[room.roomStyle].name)}</b></div>` : ''}
        <div class="md-actions"><button class="btn small" id="hmEdit">🎨 방 꾸며주기</button><button class="btn small ghost" id="hmObs">🔭 방 관찰</button></div>
      </section>
      ${v.child ? '<p class="muted">아이는 부모님과 함께 살아요.</p>' : `<section class="pf-card wide"><h5>🚚 이사 보내기</h5>
        ${opts.length ? `<div class="home-opts">${opts.map(o => `<button data-home="${o.id}"><b>${KIND[o.kind]}</b><span>${esc(homeName(o.id))}</span>${o.used ? `<small>${o.used}명이 살아요 · 최대 5명</small>` : '<small>빈 집</small>'}</button>`).join('')}</div>` : '<p class="muted">비어 있는 집이 없어요.</p>'}
        <p class="muted">한 집에 5명까지 살 수 있어요. 연인 · 가족 · 절친이 사는 집만 고를 수 있고, 사이가 나쁘면 같이 못 살아요.</p></section>`}`;
  }
  function bindHome(pb, v, repaint) {
    const e = pb.querySelector('#hmEdit'); if (e) e.onclick = () => { UI.closeModal(); UI.openRoomEditor(v.home); };
    const o = pb.querySelector('#hmObs'); if (o) o.onclick = () => { UI.closeModal(); if (v.home.startsWith('apt')) G().observe(v.home); else G().observeInterior(v.home); };
    pb.querySelectorAll('[data-home]').forEach(b => b.onclick = () => {
      const iid = b.dataset.home;
      if (!confirm(`${v.name}을(를) ${homeName(iid)}(으)로 이사 보낼까요?`)) return;
      Soc.moveHome(v, iid);
      FM.Sim.say && FM.Sim.say(v, FM.L.sty ? FM.L.sty(v, '새 집이다! 두근두근해') : '새 집이다!');
      UI.toast(`🚚 ${v.name} → ${homeName(iid)} 이사 완료!`);
      G().rebuildInterior && G().rebuildInterior();
      repaint();
    });
  }
  // 사랑 탭의 가계도 버튼 (탭 전환 뒤 바인딩)
  document.addEventListener('click', e => { if (e.target && e.target.id === 'pfFam') UI.familyTree(); });

  // =========================================================
  // 관계도 — 주민을 고르면 그 주민 중심으로
  // =========================================================
  let mapSel = null;
  FM.Drama.openMap = function (id) {
    const s = st();
    const vs = s.villagers.filter(v => !v.gone);
    if (id) mapSel = id;
    if (!mapSel || (mapSel !== P && !Sim.byId(mapSel))) mapSel = (vs.find(v => Soc.partnerOf(v.id)) || vs[0] || {}).id || P;
    UI.modal('🕸️ 관계도', `<div class="em-pick">${[P].concat(vs.map(v => v.id)).map(i => { const o = who(i); return `<button data-sel="${i}" class="${i === mapSel ? 'on' : ''}" title="${esc(o.name)}">${face(o, 40)}<small>${esc(i === P ? '나' : o.name)}</small></button>`; }).join('')}<button class="all" data-all="1">🌐<small>전체</small></button></div>
      <div class="em-wrap"><div class="em-svg"></div><div class="em-side"></div></div>`, b => {
      const draw = () => {
        b.querySelectorAll('[data-sel]').forEach(x => x.classList.toggle('on', x.dataset.sel === mapSel));
        b.querySelector('.em-svg').innerHTML = egoSvg(mapSel);
        b.querySelector('.em-side').innerHTML = egoSide(mapSel);
        b.querySelectorAll('.em-svg [data-n], .em-side [data-n]').forEach(x => x.onclick = () => { mapSel = x.dataset.n; draw(); const btn = b.querySelector(`[data-sel="${mapSel}"]`); if (btn) btn.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); });
        b.querySelectorAll('.em-side [data-prof]').forEach(x => x.onclick = () => UI.showProfile(Sim.byId(x.dataset.prof), 'rel'));
      };
      b.querySelectorAll('[data-sel]').forEach(x => x.onclick = () => { mapSel = x.dataset.sel; draw(); });
      b.querySelector('[data-all]').onclick = () => FM.Drama.openMapAll();
      draw();
      const cur = b.querySelector('.em-pick .on'); if (cur) cur.scrollIntoView({ block: 'nearest', inline: 'center' });
    }, true);
  };
  function egoList(id) {
    const s = st();
    const all = s.villagers.filter(v => !v.gone && v.id !== id).map(v => v.id).concat(id === P ? [] : [P]);
    const rom = (a, b) => Soc.F(a, b).romance;
    return all.filter(o => Soc.hasRel(id, o)).map(o => {
      const r = Soc.rel(id, o); const L = relLabel(id, o);
      return { o, r, L, out: rom(id, o), inn: rom(o, id) };
    }).sort((a, b) => ((b.L.k ? 300 : 0) + Math.max(b.out, b.inn) + b.r.friendship_point) - ((a.L.k ? 300 : 0) + Math.max(a.out, a.inn) + a.r.friendship_point));
  }
  function egoSvg(id) {
    const W = 460, H = 440, cx = W / 2, cy = H / 2;
    const list = egoList(id);
    const EDGE = FM.Drama.EDGE;
    const inner = list.filter(x => x.L.k || x.out >= 45 || x.inn >= 45 || x.r.friendship_point >= 55);
    const outer = list.filter(x => !inner.includes(x));
    const ring = (arr, R, off) => arr.forEach((x, i) => { const a = (i + off) / arr.length * Math.PI * 2 - Math.PI / 2; x.x = cx + Math.cos(a) * R; x.y = cy + Math.sin(a) * R; });
    if (!outer.length) ring(inner, Math.min(175, 95 + inner.length * 7), 0);
    else { ring(inner, 112, 0); ring(outer, 186, 0.5); }
    const img = (v, x, y, r, sel) => `<g transform="translate(${x},${y})"><circle r="${r + 3}" fill="${sel ? '#fff1a8' : '#fffaf2'}" stroke="${sel ? '#ffb13d' : '#ead8c0'}" stroke-width="${sel ? 3 : 2}"/><image href="${FM.Face.url(v)}" x="${-r}" y="${-r}" width="${r * 2}" height="${r * 2}" clip-path="url(#emc${r})"/></g>`;
    const me = who(id);
    const lines = list.map(x => {
      const e = x.L.k ? EDGE[x.L.k] : null;
      const c = e ? e[0] : x.r.friendship_point >= 50 ? '#9ed8a8' : '#d9cfc2', w = e ? e[1] + 0.5 : 1 + x.r.friendship_point / 40, dash = e ? e[2] : x.r.friendship_point < 25 ? '3 4' : '';
      return `<line x1="${cx}" y1="${cy}" x2="${x.x}" y2="${x.y}" stroke="${c}" stroke-width="${w}" ${dash ? `stroke-dasharray="${dash}"` : ''} stroke-linecap="round" opacity=".9"/>`;
    }).join('');
    const arrows = list.map(x => {
      let s2 = '';
      const curve = (x1, y1, x2, y2, k) => { const mx = (x1 + x2) / 2 + (y2 - y1) * k, my = (y1 + y2) / 2 - (x2 - x1) * k; const t = 0.8; const ex = x1 + (x2 - x1) * t, ey = y1 + (y2 - y1) * t; return `<path d="M${x1},${y1} Q${mx},${my} ${ex},${ey}" stroke="#ff7fa8" stroke-width="2" fill="none" stroke-dasharray="5 3" marker-end="url(#emArr)"/>`; };
      if (x.out >= 45 && x.L.k !== 'DATING' && x.L.k !== 'MARRIED') s2 += curve(cx, cy, x.x, x.y, 0.12);
      if (x.inn >= 45 && x.L.k !== 'DATING' && x.L.k !== 'MARRIED') s2 += curve(x.x, x.y, cx, cy, 0.12);
      return s2;
    }).join('');
    const labels = list.filter(x => x.L.k || x.out >= 45 || x.inn >= 45).map(x => {
      const t = x.L.k ? x.L.text : x.out >= 45 && x.inn >= 45 ? '💞 서로 설렘' : x.out >= 45 ? '💘 짝사랑' : '💌 짝사랑 받음';
      const lx = cx + (x.x - cx) * 0.56, ly = cy + (x.y - cy) * 0.56;
      return `<g transform="translate(${lx},${ly})"><rect x="${-t.length * 5.4}" y="-10" width="${t.length * 10.8}" height="19" rx="9.5" fill="#fff" stroke="#f0dcc8"/><text y="4.5" text-anchor="middle" font-size="11" fill="#6a4a38">${esc(t)}</text></g>`;
    }).join('');
    const nodes = list.map(x => { const v = who(x.o); return `<g data-n="${x.o}" style="cursor:pointer">${img(v, x.x, x.y, 19)}<text x="${x.x}" y="${x.y + 35}" text-anchor="middle" font-size="11.5" fill="#4a3428" stroke="#fffaf0" stroke-width="3" paint-order="stroke">${esc(x.o === P ? '나' : v.name)}</text></g>`; }).join('');
    return `<svg viewBox="0 0 ${W} ${H}">
      <defs><clipPath id="emc19"><circle r="19"/></clipPath><clipPath id="emc34"><circle r="34"/></clipPath>
      <marker id="emArr" markerWidth="9" markerHeight="9" refX="7" refY="3.5" orient="auto"><path d="M0,0 L8,3.5 L0,7 z" fill="#ff7fa8"/></marker>
      <radialGradient id="emBg"><stop offset="0" stop-color="#fff7e8"/><stop offset="1" stop-color="#fff7e8" stop-opacity="0"/></radialGradient></defs>
      <circle cx="${cx}" cy="${cy}" r="210" fill="url(#emBg)"/>
      ${outer.length ? `<circle cx="${cx}" cy="${cy}" r="186" fill="none" stroke="#f1e4d2" stroke-dasharray="2 6"/>` : ''}
      ${lines}${arrows}${labels}${nodes}
      ${img(me, cx, cy, 34, true)}<text x="${cx}" y="${cy + 54}" text-anchor="middle" font-size="14" fill="#3b2b20" stroke="#fffaf0" stroke-width="4" paint-order="stroke">${esc(id === P ? me.name + ' (나)' : me.name)}</text>
      ${list.length ? '' : `<text x="${cx}" y="${cy + 90}" text-anchor="middle" font-size="13" fill="#9a8a78">아직 아는 사람이 없어요</text>`}
    </svg>`;
  }
  function egoSide(id) {
    const list = egoList(id);
    const me = who(id);
    const drama = id === P ? [] : FM.Drama.dramaLines(id);
    const groups = [['💞 특별한 사이', list.filter(x => x.L.k || x.out >= 45 || x.inn >= 45)], ['🤝 친구', list.filter(x => !x.L.k && x.out < 45 && x.inn < 45 && x.r.friendship_point >= 35)], ['🙂 아는 사이', list.filter(x => !x.L.k && x.out < 45 && x.inn < 45 && x.r.friendship_point < 35)]];
    return `<div class="em-me">${face(me, 46)}<div><b>${esc(id === P ? me.name + ' (나)' : me.name)}</b><small>${id === P ? '플레이어' : esc(me.title)}</small></div>${id !== P ? `<button class="btn small ghost" data-prof="${id}">프로필</button>` : ''}</div>
      ${drama.length ? `<div class="em-drama">${drama.map(x => `<div>🎭 ${esc(x)}</div>`).join('')}</div>` : ''}
      ${groups.filter(g => g[1].length).map(([t, arr]) => `<h5>${t} <small>${arr.length}</small></h5>${arr.map(x => { const v = who(x.o); const h = x.o !== P && id !== P ? FM.Drama.histOf(id, x.o) : ''; return `<div class="em-row" data-n="${x.o}">${face(v, 30)}<div><b>${esc(x.o === P ? '나' : v.name)}</b> <span class="rbadge ${x.L.k ? 'k' : ''}">${esc(x.L.text)}</span>${bar(x.r.friendship_point, '#7fcf9a')}${x.out > 10 || x.inn > 10 ? `<small class="rr-love">💗 → ${pct(x.out)} · ← ${pct(x.inn)}</small>` : ''}${h ? `<small class="rr-hist">📜 ${esc(h)}</small>` : ''}</div></div>`; }).join('')}`).join('') || '<p class="muted">아직 관계가 없어요</p>'}
      <p class="muted em-legend">선: <span style="color:#ff5d8a">━ 연인</span> <span style="color:#3ab86a">━ 절친</span> <span style="color:#ff9a3a">━ 라이벌</span> <span style="color:#2b2b30">━ 원수</span> <span style="color:#9aa3ad">┅ 옛 연인</span> <span style="color:#ff7fa8">⇢ 짝사랑</span><br>이름을 누르면 그 주민 중심으로 바뀌어요</p>`;
  }

  // =========================================================
  // 찐구모아 뉴스 — 방송 화면
  // =========================================================
  let showState = null;
  const unseen = () => (st() && st().news ? st().news.filter(n => n.seen === false).length : 0);
  function episodeFallback() {
    const s = st();
    const src = s.log.filter(e => e.imp >= 2 && !e.secret).slice(-5);
    const cards = src.map(e => ({ text: e.text.replace(/^[^\s]+\s/, ''), who: (e.who || []).slice(0, 3), icon: (e.text.match(/^(\S+)\s/) || [])[1] || '📰' }));
    if (!cards.length) cards.push({ text: `${s.villagers.length}명의 주민이 사는 찐구 모아 와르르 섬에 오신 걸 환영합니다! 오늘도 즐거운 하루 보내세요`, who: s.villagers.slice(0, 3).map(v => v.id), icon: '🏝️' });
    const anc = (FM.Ev && FM.Ev.staffById('s_anchor')) || s.villagers.find(v => v.job === 'anchor');
    return { day: Sim.time.day(), hm: Sim.time.hm(), cards, anchorId: anc ? anc.id : null, special: true };
  }
  UI.newsShow = function (ep) {
    const s = st(); if (!s) return;
    if (!ep) ep = s.news.filter(n => n.seen === false)[0] || s.news[s.news.length - 1] || episodeFallback();
    const cards = ep.cards || (ep.items || []).map(t => ({ text: t, who: [], icon: '📰' }));
    if (!cards.length) return;
    ep.seen = true;
    closeNews();
    const el = document.createElement('div'); el.id = 'newsShow';
    const anchor = ep.anchorId && Sim.byId(ep.anchorId);
    const auto = s.flags.autoNews !== false;
    el.innerHTML = `<div class="ns-tv">
      <div class="ns-top"><span class="ns-logo">찐구모아 <b>NEWS</b></span><span class="ns-live">● LIVE</span><span class="ns-time">${ep.day}일차 ${ep.hm}${ep.special ? ' · 특별 방송' : ''}</span><button class="ns-x" title="닫기">✕</button></div>
      <div class="ns-stage">
        <div class="ns-anchor"><div class="ns-desk"></div><div class="ns-aface">${anchor ? `<img class="face a0" src="${FM.Face.url(anchor)}"><img class="face a1" src="${FM.Face.url(anchor, 'happy')}">` : '<span class="ns-mic">🎙️</span>'}</div><div class="ns-aname">${anchor ? esc(anchor.name) : '찐구모아'} 앵커</div></div>
        <div class="ns-card"></div>
      </div>
      <div class="ns-bottom"><div class="ns-ticker"><span>${cards.map(c => esc(J(c.text))).join('  ◆  ')}</span></div>
        <div class="ns-nav"><button data-n="-1">◀</button><span class="ns-dots">${cards.map((_, i) => `<i data-i="${i}"></i>`).join('')}</span><button data-n="1">▶</button>
        <label class="ns-auto"><input type="checkbox" ${auto ? 'checked' : ''}> 새 뉴스 자동 방송</label><button class="ns-arch">📼 지난 방송</button></div></div>
    </div>`;
    document.body.appendChild(el);
    FM.Audio && FM.Audio.sfx && FM.Audio.sfx('chime');
    showState = { el, cards, i: -1, timer: null, talkT: null, anchorV: anchor || null };
    el.onclick = e => { if (e.target === el) closeNews(); };
    el.querySelector('.ns-x').onclick = closeNews;
    el.querySelectorAll('[data-n]').forEach(b => b.onclick = () => showCard(showState.i + +b.dataset.n));
    el.querySelectorAll('.ns-dots i').forEach(b => b.onclick = () => showCard(+b.dataset.i));
    el.querySelector('.ns-auto input').onchange = e => { s.flags.autoNews = e.target.checked; };
    el.querySelector('.ns-arch').onclick = () => { closeNews(); newsArchive(); };
    showCard(0);
    paintNewsBadge();
  };
  function showCard(i) {
    const S2 = showState; if (!S2) return;
    if (i >= S2.cards.length) return closeNews();
    i = Math.max(0, i); S2.i = i;
    const c = S2.cards[i];
    const ppl = (c.who || []).map(who).filter(Boolean);
    const box = S2.el.querySelector('.ns-card');
    box.innerHTML = `<div class="ns-no">${i + 1} / ${S2.cards.length}</div><div class="ns-icon">${esc(c.icon || '📰')}</div>
      ${ppl.length ? `<div class="ns-ppl">${ppl.map(v => `<div>${face(v, 76)}<small>${esc(v === st().player ? '나' : v.name)}</small></div>`).join('')}</div>` : ''}
      <div class="ns-head"></div>`;
    box.classList.remove('in'); void box.offsetWidth; box.classList.add('in');
    S2.el.querySelectorAll('.ns-dots i').forEach((d, k) => d.classList.toggle('on', k === i));
    // 타자기 + 앵커 입 모양
    const text = J(c.text); let k = 0; const head = box.querySelector('.ns-head');
    clearInterval(S2.talkT); clearTimeout(S2.timer);
    const af = S2.el.querySelector('.ns-aface');
    S2.talkT = setInterval(() => {
      k += 2; head.textContent = text.slice(0, k);
      if (S2.anchorV && FM.Voice && text[k - 1] && text[k - 1] !== ' ') FM.Voice.blip(S2.anchorV, text[k - 1]);
      if (af) af.classList.toggle('talk', (k / 2) % 2 === 1);
      if (k >= text.length) { clearInterval(S2.talkT); if (af) af.classList.remove('talk'); S2.timer = setTimeout(() => showCard(S2.i + 1), 3800); }
    }, 45);
    FM.Audio && FM.Audio.sfx && FM.Audio.sfx('pop');
  }
  function closeNews() {
    if (!showState) { const o = $('#newsShow'); if (o) o.remove(); return; }
    clearInterval(showState.talkT); clearTimeout(showState.timer);
    showState.el.remove(); showState = null;
  }
  UI.closeNews = closeNews;
  function newsArchive() {
    const s = st();
    const eps = s.news.slice().reverse();
    UI.modal('📼 지난 방송', eps.length ? `<div class="ns-arc">${eps.map((n, i) => `<button data-e="${s.news.length - 1 - i}"><b>${n.day}일차 ${n.hm}</b>${n.seen === false ? '<span class="new">NEW</span>' : ''}<span>${esc(J((n.cards ? n.cards[0].text : n.items[0]) || ''))}</span></button>`).join('')}</div>` : '<p class="muted">아직 방송이 없어요. 매일 9시·19시에 뉴스가 나와요!</p>', b => {
      b.querySelectorAll('[data-e]').forEach(x => x.onclick = () => { UI.closeModal(); UI.newsShow(s.news[+x.dataset.e]); });
    });
  }
  UI.newsArchive = newsArchive;
  function paintNewsBadge() {
    const b = $('#btnNews'); if (!b) return;
    const n = unseen();
    b.dataset.badge = n ? String(n) : '';
    b.classList.toggle('pulse', !!n);
  }
  // 속보 티커
  function breaking(e) {
    const bx = $('#breaking'); if (!bx) return;
    const people = (e.who || []).map(who).filter(Boolean).slice(0, 2);
    bx.innerHTML = `<span class="bk-tag">섬 소식</span>${people.map(v => face(v, 28)).join('')}<span class="bk-t">${esc(J(e.text))}</span>`;
    bx.hidden = false; bx.classList.remove('in'); void bx.offsetWidth; bx.classList.add('in');
    clearTimeout(bx._t); bx._t = setTimeout(() => { bx.hidden = true; }, 6500);
    bx.onclick = () => { bx.hidden = true; };
  }
  const BREAK_TYPES = { couple: 1, breakup: 1, wedding: 1, engage: 1, baby: 1, affair: 1, triangle: 1, confess: 1, divorce: 1 };

  // 소식 탭 — 방송 보기 + 기록(얼굴)
  let nf = 'all';
  UI.pn = function (body) {
    const s = st();
    const R = s.rankings || {};
    const types = { all: '전체', couple: '💕 연애', friend: '🤝 우정', crush: '💗 짝사랑', breakup: '💔 이별', wedding: '💒 결혼', baby: '👶 육아', rel: '🎭 드라마', news: '📺 뉴스' };
    const logs = s.log.filter(e => !e.secret && (nf === 'all' || e.type === nf || (nf === 'wedding' && e.type === 'engage') || (nf === 'couple' && ['confess', 'date', 'romance'].includes(e.type)) || (nf === 'rel' && ['affair', 'triangle', 'rel', 'jealous'].includes(e.type)))).slice(-70).reverse();
    const last = s.news[s.news.length - 1];
    const rk = (arr, f) => (arr || []).map((x, i) => { const v = s.villagers.find(o => o.name === x.name); return `<span>${i + 1}. ${v ? face(v, 22) : ''} ${esc(x.name)}${f ? ` <small>${f(x)}</small>` : ''}</span>`; }).join('') || '<span class="muted">-</span>';
    body.innerHTML = `
      <h4>🏆 섬 랭킹</h4>
      <div class="rank2"><div><b>👑 인싸</b>${rk(R.insider)}</div><div><b>💰 부자</b>${rk(R.rich)}</div><div><b>💘 설렘 유발자</b>${rk(R.love)}</div><div><b>💸 빚쟁이</b>${rk((R.debt || []).filter(x => x.val > 0), x => x.val)}</div></div>
      ${s.album && s.album.length ? `<h4>📸 앨범</h4><ul class="list">${s.album.map(a => `<li>${a.day}일차 · ${esc(J(a.title))} (${a.who.length}명)</li>`).join('')}</ul>` : ''}
      <h4>🗞️ 섬 소식</h4><div class="chips">${Object.entries(types).map(([k, v]) => `<button data-f="${k}" class="${nf === k ? 'on' : ''}">${v}</button>`).join('')}</div>
      <div class="log2">${logs.map(e => { const ppl = (e.who || []).map(who).filter(Boolean).slice(0, 2); return `<div class="lg ${e.imp >= 2 ? 'hi' : ''}"><div class="lg-f">${ppl.map(v => face(v, 30)).join('') || '<span class="lg-i">📰</span>'}</div><div><small>${e.day}일 ${e.hm}</small><span>${esc(e.text)}</span></div></div>`; }).join('') || '<p class="muted">아직 소식이 없어요</p>'}</div>`;
    body.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { nf = b.dataset.f; UI.pn(body); });
  };

  // =========================================================
  // HUD — 뉴스 · 우리 집 버튼, 속보 줄
  // =========================================================
  const origInit = UI.init;
  UI.init = function () {
    const hb = $('.hud-btns');
    if (hb && !$('#btnNews')) {
      const mk = (id, t, txt) => { const b = document.createElement('button'); b.id = id; b.title = t; b.textContent = txt; hb.insertBefore(b, hb.firstChild); return b; };
      mk('btnHome', '우리 집 꾸미기 (H)', '🏠');
    }
    if (!$('#breaking')) { const d = document.createElement('div'); d.id = 'breaking'; d.hidden = true; $('#hud').appendChild(d); }
    origInit();
    if ($('#hudTitle')) $('#hudTitle').onclick = () => UI.toTitle();
    $('#btnHome').onclick = () => UI.myHome();
    FM.bus.on('news', () => {
      paintNewsBadge();
      const s = st();
      void s;
    });
    // 섬 소식 속보 줄은 없앰 (뉴스 기능 삭제)
    void breaking; void BREAK_TYPES;
    document.addEventListener('keydown', e => {
      if (/INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName || '')) return;
      if ((e.key === 'h' || e.key === 'H') && !UI.modalOpen() && !UI.editing) UI.myHome();
      if (e.key === 'Escape' && showState) closeNews();
    });
    paintNewsBadge();
    setInterval(paintNewsBadge, 2000);
    // 이어하기: 못 본 뉴스가 있으면 잠시 뒤 틀어 줌
    if (unseen()) setTimeout(() => { if (!UI.modalOpen()) UI.newsShow(); }, 2500);
  };
  // 시작(타이틀) 화면으로 돌아가기 — 저장 후 새로 불러옴
  UI.toTitle = function () {
    UI.modal('🏝️ 시작 화면으로', `<div class="tt-confirm"><div class="big">🏝️</div><p>지금까지의 섬 생활을 저장하고<br>시작 화면으로 돌아갈까요?</p>
      <div class="md-actions"><button class="btn" id="ttGo">💾 저장하고 돌아가기</button><button class="btn ghost" id="ttNo">계속 놀기</button></div></div>`, b => {
      b.querySelector('#ttNo').onclick = () => UI.closeModal();
      b.querySelector('#ttGo').onclick = () => { try { G().save(); } catch (e) { /* 무시 */ } $('#fade') && $('#fade').classList.add('on'); setTimeout(() => location.reload(), 250); };
    });
  };
  UI.myHome = function () {
    const p = st().player;
    if (UI.editing) return UI.closeEditor();
    if (p.loc !== 'home_p_in') { G().fade && G().fade(0.4); G().enterInterior('home_p_in'); }
    setTimeout(() => UI.openRoomEditor('home_p_in'), 350);
    UI.toast('🏠 우리 집 꾸미기! 가구를 끌어서 옮기고, 스타일을 한 번에 바꿀 수도 있어요');
  };

  // =========================================================
  // 3D 타이틀 화면
  // =========================================================
  let T3 = null;
  const WAVE = (c, t) => { c.armR.rotation.x = 0; c.armR.rotation.z = 2.5 + Math.sin(t * 12) * 0.35; c.head.rotation.z = 0.12; };
  const tPose = (m, c, t) => (m === 'wave' ? WAVE : FM.Anim.POSES[m] || WAVE)(c, t);
  function titleScene(cv) {
    const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
    const coarse = matchMedia('(pointer: coarse)').matches;
    R.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 1.4 : 2));
    R.outputEncoding = THREE.sRGBEncoding;
    R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
    const AC = FM.AC, PM = FM.PM, A = FM.Anim && FM.Anim.POSES;
    const own = { g: [], m: [], t: [] };   // 이 장면에서 만든 것만 정리 (게임과 같이 쓰는 키트 재질은 건드리지 않음)
    const G_ = g => (own.g.push(g), g), M_ = m => (own.m.push(m), m);
    const lam = c => M_(new THREE.MeshLambertMaterial({ color: c }));
    const mesh = (g, m, x = 0, y = 0, z = 0, sh = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = sh; o.receiveShadow = true; return o; };
    const rep = (t, x, y) => { const c = t.clone(); c.needsUpdate = true; c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(x, y); own.t.push(c); return c; };
    const hr = new Date().getHours(), night = hr >= 19 || hr < 5 ? 1 : 0, dusk = hr >= 17 && hr < 19 ? 1 : 0;

    const scene = new THREE.Scene();
    // 하늘: 위는 맑은 하늘색 → 아래는 연한 크림 (저녁 · 밤엔 노을 · 남색)
    const sky = document.createElement('canvas'); sky.width = 4; sky.height = 256; { const g = sky.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
      const cs = night ? ['#2b3a6e', '#5a5f9a', '#c79bb0'] : dusk ? ['#7fb2e8', '#ffc3a0', '#ffe6c4'] : ['#79c6f2', '#b8e4fb', '#f4fbef'];
      gr.addColorStop(0, cs[0]); gr.addColorStop(0.55, cs[1]); gr.addColorStop(1, cs[2]); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); }
    const skyT = new THREE.CanvasTexture(sky); skyT.encoding = THREE.sRGBEncoding; own.t.push(skyT); scene.background = skyT;
    scene.fog = new THREE.Fog(night ? 0x5a5f8a : dusk ? 0xffd9bc : 0xd8f0f6, 26, 70);
    const cam = new THREE.PerspectiveCamera(38, 1, 0.1, 200);
    const hemi = new THREE.HemisphereLight(night ? 0x9aa8e0 : 0xfff4d8, night ? 0x3a4a5a : 0x4a7a5a, night ? 0.45 : 0.6); scene.add(hemi); scene.add(new THREE.AmbientLight(0xffe8d0, night ? 0.12 : 0.2));
    const sun = new THREE.DirectionalLight(night ? 0xb8c4ff : dusk ? 0xffc890 : 0xfff0d0, night ? 0.3 : 1.2); sun.position.set(-7, 15, 9); sun.castShadow = true;
    sun.shadow.mapSize.set(coarse ? 1024 : 2048, coarse ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 20, bottom: -14, near: 1, far: 60 }); sun.shadow.bias = -0.0006;
    scene.add(sun);

    // ── 숲속 공터: 큰 나무가 양옆 · 위를 감싸고, 가운데로 흙길, 오른쪽에 오두막 (청록 안개로 깊이감)
    scene.fog = new THREE.Fog(night ? 0x3a4a6a : dusk ? 0xd8b89a : 0x7cc8b0, 20, 80);
    scene.background = new THREE.Color(night ? 0x2a3550 : dusk ? 0xe8c8a0 : 0x9ed8c4);
    const grass = mesh(G_(new THREE.PlaneGeometry(140, 110)), M_(new THREE.MeshLambertMaterial({ map: rep(AC.grass(), 26, 20), color: night ? 0x5a8a4a : 0x8fd05a })), 0, 0, -20, false);
    grass.rotation.x = -Math.PI / 2; scene.add(grass);
    // 흙길: 왼쪽 앞에서 들어와 오두막 앞을 지나 오른쪽 숲으로
    const roadPts = [[-5, 16], [-2.6, 9], [-0.4, 4.2], [2.6, 1.8], [7, 0.9], [12, 0.2], [19, -1.5], [26, -4]];
    { const cur = new THREE.CatmullRomCurve3(roadPts.map(([x, z]) => new THREE.Vector3(x, 0, z))), N = 90, pos = [], uv = [], idx = [];
      for (let i = 0; i <= N; i++) { const k = i / N, p = cur.getPoint(k), tg = cur.getTangent(k), nx = -tg.z, nz = tg.x, W = 1.25 + Math.sin(k * 17) * 0.12; pos.push(p.x + nx * W, 0.03, p.z + nz * W, p.x - nx * W, 0.03, p.z - nz * W); uv.push(0, k * 12, 1, k * 12); if (i) { const q = i * 2 - 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
      const g = G_(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
      scene.add(mesh(g, M_(new THREE.MeshLambertMaterial({ map: rep(AC.dirt(), 1, 1), color: 0xe8c89a })), 0, 0, 0, false)); }
    const onRoad = (x, z, pad) => { for (let i = 1; i < roadPts.length; i++) { const [ax, az] = roadPts[i - 1], [bx, bz] = roadPts[i], dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz, t2 = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L)); if (Math.hypot(ax + dx * t2 - x, az + dz * t2 - z) < 1.4 + pad) return true; } return false; };

    // 오두막 (게임의 우리 집 키트 · 코티지)
    try {
      const cot = PM.building({ id: 'home_t', x: 0, z: 0, bld: { type: 'villa', w: 7, d: 6, h: 5 }, door: [0, 3] }, 'chalet');
      cot.position.set(6.4, 0, -4.2); cot.rotation.y = -0.42; cot.scale.setScalar(0.92);
      cot.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); scene.add(cot);
    } catch (e) { console.warn('title cottage', e); }

    // 나무: 굵은 줄기 + 층층이 몽글몽글한 잎 (위는 햇살 받은 노랑 연두, 아래는 짙은 초록)
    const lumpy = (r, k, d) => { const g = new THREE.SphereGeometry(r, d ? 18 : 28, d ? 12 : 18), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + k * Math.sin(x * 3.1 + y * 1.7) * Math.cos(z * 2.3 - y) + k * 0.5 * Math.sin(x * 7 + z * 5); p.setXYZ(i, x * n, y * n, z * n); } g.computeVertexNormals(); return G_(g); };
    const leafG = lumpy(1, 0.12), leafG2 = lumpy(1, 0.18, 2);
    const LEAF = night ? [0x2f5a48, 0x3f6e52, 0x5a8a5a, 0x6a9a62] : [0x2f8a4a, 0x58b83a, 0xa8d632, 0xe8e04a];
    const leafMs = LEAF.map(c => AC.tm('leaf', c)), barkM = AC.tm('bark', 0x8a5e3e);
    const sway = [];
    const bigTree = (x, z, h, r, crown) => {
      const t = new THREE.Group();
      const tr = mesh(G_(new THREE.CylinderGeometry(r * 0.7, r, h, 12, 4)), barkM, 0, h / 2, 0); t.add(tr);
      // 뿌리 퍼짐 · 굵은 가지
      t.add(mesh(G_(new THREE.CylinderGeometry(r * 1.05, r * 1.6, 0.8, 12)), barkM, 0, 0.4, 0));
      for (let i = 0; i < 3; i++) { const br = mesh(G_(new THREE.CylinderGeometry(r * 0.22, r * 0.38, h * 0.45, 8)), barkM, 0, 0, 0); const a = i * 2.1 + x; br.position.set(Math.cos(a) * r * 0.9, h * 0.82, Math.sin(a) * r * 0.9); br.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7); t.add(br); }
      // 잎 덩어리: 위로 갈수록 밝게
      const n = Math.round(crown * 7);
      for (let i = 0; i < n; i++) { const a = i * 2.39996 + x, rr = Math.sqrt((i + 0.5) / n) * crown * 2.1, yy = h + 0.6 + Math.sin(i * 1.7) * crown * 0.55 + (1 - rr / (crown * 2.1)) * crown * 0.9;
        const k = Math.min(3, Math.max(0, Math.floor((yy - h) / (crown * 0.45) + (Math.sin(i * 3.3) * 0.5 + 0.5) * 1.6)));
        const l = mesh(i % 3 ? leafG : leafG2, leafMs[k], Math.cos(a) * rr, yy, Math.sin(a) * rr); l.scale.set(crown * (0.9 + (i % 4) * 0.12), crown * (0.65 + (i % 3) * 0.1), crown * (0.9 + (i % 5) * 0.08)); l.rotation.y = i; t.add(l); }
      t.position.set(x, 0, z); scene.add(t); sway.push({ t, ph: x * 0.7 }); return t;
    };
    // 앞 · 옆 큰 나무 (화면 틀) — 위쪽을 잎이 덮도록
    bigTree(-8.6, 3.2, 7.5, 0.95, 2.6); bigTree(-12, -6, 8.5, 0.8, 2.8); bigTree(13.5, 3.5, 8, 0.9, 2.7); bigTree(1.2, -11, 8.5, 0.75, 2.8);
    bigTree(-3.5, -17, 9, 0.7, 2.6); bigTree(10, -15, 9, 0.7, 2.5); bigTree(17, -9, 8.5, 0.8, 2.6); bigTree(-18, -14, 9, 0.75, 2.8);
    // 먼 숲 (안개 속으로)
    for (let i = 0; i < 16; i++) { const x = -34 + i * 4.6 + Math.sin(i * 7) * 1.5, z = -26 - (i % 3) * 5; bigTree(x, z, 9 + (i % 4), 0.6, 2.4 + (i % 3) * 0.3); }
    // 덤불 · 꽃 · 풀잎
    const bush = (x, z, s, k) => { const b = mesh(leafG, leafMs[k], x, s * 0.42, z); b.scale.set(s * 1.2, s * 0.75, s); b.rotation.y = x; scene.add(b); return b; };
    [[-4.6, -2.5, 1.1, 1], [-6, -1, 0.9, 2], [1.6, -5.2, 1.0, 1], [3, -6.2, 0.9, 2], [10.2, -1.6, 1.1, 1], [11.5, -0.2, 0.8, 2], [-9.6, 6.4, 1.4, 1], [-7.8, 7.8, 1.0, 2], [9.4, 7.6, 1.5, 1], [7.6, 8.6, 1.0, 2], [-1, -8, 1.3, 0], [15, -3, 1.3, 1]]
      .forEach(([x, z, s, k]) => bush(x, z, s, k));
    const fcol = [0x6aa8ff, 0x8fc4ff, 0xffffff, 0xffd84a, 0xff8fb1];
    const fG = G_(new THREE.IcosahedronGeometry(0.07, 1)), fMs = fcol.map(c => M_(new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.12 })));
    for (let i = 0; i < 140; i++) { const x = -14 + Math.random() * 30, z = -8 + Math.random() * 19; if (onRoad(x, z, 0.2)) continue; const f = mesh(fG, fMs[i % (i % 7 ? 2 : 5)], x, 0.16 + Math.random() * 0.1, z, false); scene.add(f); }
    // 풀잎 다발 (앞쪽 가득 · 흐리게 보이며 깊이감)
    { const blade = G_(new THREE.ConeGeometry(0.05, 0.62, 3)); blade.translate(0, 0.31, 0);
      const bm = M_(new THREE.MeshLambertMaterial({ color: 0xffffff })), pts = [];
      for (let i = 0; i < 2000; i++) { const x = -16 + Math.random() * 34, z = -9 + Math.random() * 21; if (onRoad(x, z, -0.2)) continue; if (z < 2 && Math.random() < 0.5) continue; pts.push([x, z]); }
      const im = new THREE.InstancedMesh(blade, bm, pts.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), ps = new THREE.Vector3(), col = new THREE.Color();
      pts.forEach(([x, z], i) => { const near = Math.max(0, (z - 3) / 9); ps.set(x, 0, z); q.setFromEuler(new THREE.Euler((Math.random() - 0.5) * 0.5, Math.random() * 6, (Math.random() - 0.5) * 0.5)); sc.set(1 + near * 0.6, 0.5 + Math.random() * 0.6 + near * 0.5, 1 + near * 0.6); m4.compose(ps, q, sc); im.setMatrixAt(i, m4);
        im.setColorAt(i, col.set(LEAF[Math.min(3, Math.floor(Math.random() * 3.2 + (night ? 0 : 0.3)))])); });
      im.receiveShadow = true; scene.add(im); }

    // 쓰러진 통나무 · 나무 울타리 · 전구 줄 · 바깥 테이블
    const wood = AC.tm('plank', 0x9a6a44);
    { const lg = mesh(G_(new THREE.CylinderGeometry(0.55, 0.62, 4.2, 14)), barkM, -6.6, 0.5, 0.6); lg.rotation.set(0, 0.5, Math.PI / 2); scene.add(lg);
      const cap = mesh(G_(new THREE.CircleGeometry(0.55, 14)), lam(0xd9b07a), 0, 0, 0, false); cap.position.set(-6.6 + Math.cos(0.5) * 2.1, 0.5, 0.6 - Math.sin(0.5) * 2.1); cap.rotation.y = Math.PI / 2 + 0.5; scene.add(cap); }
    const fence = (x0, z0, x1, z1, n) => { for (let i = 0; i <= n; i++) { const k = i / n, x = x0 + (x1 - x0) * k, z = z0 + (z1 - z0) * k; scene.add(mesh(G_(new THREE.BoxGeometry(0.18, 1, 0.18)), wood, x, 0.5, z)); if (i) { const px = x0 + (x1 - x0) * (k - 0.5 / n), pz = z0 + (z1 - z0) * (k - 0.5 / n), L = Math.hypot(x1 - x0, z1 - z0) / n; for (const yy of [0.45, 0.8]) { const r = mesh(G_(new THREE.BoxGeometry(L, 0.11, 0.08)), wood, px, yy, pz); r.rotation.y = -Math.atan2(z1 - z0, x1 - x0); scene.add(r); } } } };
    fence(-1.4, 7.6, 1.6, 8.4, 2); fence(5.5, 6.2, 9, 5.4, 2); fence(-3.4, -4.6, -0.4, -5.6, 2);
    const iron = lam(0x6a4a34);
    const table = new THREE.Group(); table.add(mesh(G_(new THREE.CylinderGeometry(0.6, 0.6, 0.07, 20)), wood, 0, 0.74, 0)); table.add(mesh(G_(new THREE.CylinderGeometry(0.06, 0.07, 0.72, 8)), iron, 0, 0.37, 0));
    table.add(mesh(G_(new THREE.CylinderGeometry(0.07, 0.055, 0.1, 12)), lam(0x6fae6a), 0.16, 0.83, 0.05)); table.add(mesh(G_(new THREE.CylinderGeometry(0.07, 0.055, 0.1, 12)), lam(0xff9a8a), -0.18, 0.83, -0.12));
    table.position.set(1.8, 0, -1.2); scene.add(table);
    const stool = (x, z) => { const c = new THREE.Group(); c.add(mesh(G_(new THREE.CylinderGeometry(0.26, 0.26, 0.08, 14)), wood, 0, 0.46, 0)); c.add(mesh(G_(new THREE.CylinderGeometry(0.06, 0.08, 0.44, 8)), iron, 0, 0.22, 0)); c.position.set(x, 0, z); scene.add(c); };
    stool(0.9, -0.8); stool(2.7, -0.8);
    const lightMs = [];
    { const posts = [[-2.8, -3.2], [0.4, -3.8], [3.6, -2.6]]; posts.forEach(([x, z]) => scene.add(mesh(G_(new THREE.BoxGeometry(0.14, 2.6, 0.14)), wood, x, 1.3, z)));
      const bm = M_(new THREE.MeshLambertMaterial({ color: 0xfff1c4, emissive: 0xffc870, emissiveIntensity: night || dusk ? 1 : 0.45 })); lightMs.push(bm); const bulbG = G_(new THREE.SphereGeometry(0.06, 8, 6)), wm = lam(0x3a3030);
      const ends = posts.map(([x, z]) => new THREE.Vector3(x, 2.55, z)).concat([new THREE.Vector3(5.2, 3.4, -3.0)]);
      for (let s2 = 1; s2 < ends.length; s2++) { const a2 = ends[s2 - 1], b2 = ends[s2], pts = []; for (let i = 0; i <= 10; i++) { const k = i / 10, p = a2.clone().lerp(b2, k); p.y -= Math.sin(k * Math.PI) * 0.45; pts.push(p); if (i && i < 10) scene.add(mesh(bulbG, bm, p.x, p.y - 0.08, p.z, false)); } scene.add(new THREE.Mesh(G_(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.01, 4)), wm)); } }
    if (night || dusk) { const pl = new THREE.PointLight(0xffc880, night ? 1.2 : 0.6, 10, 2); pl.position.set(1, 2.4, -2.6); scene.add(pl); }
    if (AC.setNight) try { AC.setNight(night ? 1 : dusk ? 0.4 : 0); } catch (e) { /* */ }

    // 떠다니는 꽃가루 · 빛 먼지 + 떨어지는 잎
    const petG = G_(new THREE.PlaneGeometry(0.1, 0.07)), petMs = [M_(new THREE.MeshBasicMaterial({ color: 0xfff6c0, side: THREE.DoubleSide, transparent: true, opacity: 0.85, fog: false })), M_(new THREE.MeshBasicMaterial({ color: 0xb8e06a, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })), M_(new THREE.MeshBasicMaterial({ color: 0xe8d85a, side: THREE.DoubleSide, transparent: true, opacity: 0.9 }))];
    const petals = []; for (let i = 0; i < 46; i++) { const p = new THREE.Mesh(petG, petMs[i % 3]); p.position.set(-10 + Math.random() * 22, Math.random() * 7, -6 + Math.random() * 13); scene.add(p); petals.push({ p, s: 0.15 + Math.random() * 0.3, ph: Math.random() * 9 }); }
    const clouds = [];

    // 주민들
    const human = () => ISLE.normalizeLook(Object.assign(ISLE.randomLook(), { species: 'human' }));
    const mk = () => { const c = ISLE.M.character(human()); c.root.traverse(o => { if (o.isMesh) o.castShadow = true; }); c.root.scale.setScalar(1.15); scene.add(c.root); return c; };
    const sitter = mk(); sitter.root.position.set(0.9, 0, -0.8); sitter.root.rotation.y = 1.05; sitter.seatH = 0.5 / 1.15;
    const reader = mk(); reader.root.position.set(2.7, 0, -0.8); reader.root.rotation.y = -1.05; reader.seatH = 0.5 / 1.15;
    const gardener = mk(); gardener.root.position.set(-3.3, 0, -2.4); gardener.root.rotation.y = -0.55;
    const walker = mk(); const walkPath = new THREE.CatmullRomCurve3(roadPts.slice(3, 7).map(([x, z]) => new THREE.Vector3(x, 0.03, z)));
    let wk = 0.15, wdir = 1, wpause = 0;
    const water = { material: { opacity: 1 } };
    const FOCUS = new THREE.Vector3(2.2, 1.2, -1.2);

    // 나 (캐릭터 만들기 미리보기) — 테라스 앞에 서서 손 흔들기
    const pv = new THREE.Group(); pv.position.set(-0.3, 0.03, 3.4); scene.add(pv); pv.visible = false;
    let me = null;
    const setMe = look => { if (me) pv.remove(me.root); me = ISLE.M.character(look); me.root.traverse(o => { if (o.isMesh) o.castShadow = true; }); me.root.scale.setScalar(1.15); pv.add(me.root); };


    // ── 그림처럼: 붓 터치(쿠와하라) + 초점 밖 흐림(앞 잎 · 먼 숲) + 따뜻한 색감 · 나뭇잎 사이 빛줄기 · 종이 결
    const rt = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: true });
    rt.texture.encoding = THREE.sRGBEncoding; rt.depthTexture = new THREE.DepthTexture(4, 4); rt.depthTexture.type = THREE.UnsignedIntType;
    const postU = { tC: { value: rt.texture }, tD: { value: rt.depthTexture }, res: { value: new THREE.Vector2(4, 4) }, cn: { value: 0.1 }, cf: { value: 200 }, focus: { value: 14 }, range: { value: 9 }, t: { value: 0 }, brush: { value: 1.6 }, night: { value: night ? 1 : dusk ? 0.5 : 0 } };
    const postM = M_(new THREE.ShaderMaterial({ uniforms: postU, depthTest: false, depthWrite: false,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: `
        #include <packing>
        uniform sampler2D tC; uniform sampler2D tD; uniform vec2 res; uniform float cn, cf, focus, range, t, brush, night; varying vec2 vUv;
        float vz(vec2 uv){ return -perspectiveDepthToViewZ(texture2D(tD, uv).x, cn, cf); }
        vec3 kuwa(vec2 uv, float r){
          vec3 m0=vec3(0.),m1=vec3(0.),m2=vec3(0.),m3=vec3(0.),s0=vec3(0.),s1=vec3(0.),s2=vec3(0.),s3=vec3(0.);
          for (int j=-3;j<=3;j++) for (int i=-3;i<=3;i++){
            vec3 c = texture2D(tC, uv + vec2(float(i), float(j)) * r / res).rgb;
            if (i<=0 && j<=0){ m0+=c; s0+=c*c; } if (i>=0 && j<=0){ m1+=c; s1+=c*c; }
            if (i<=0 && j>=0){ m2+=c; s2+=c*c; } if (i>=0 && j>=0){ m3+=c; s3+=c*c; } }
          float n = 16.0; m0/=n; m1/=n; m2/=n; m3/=n;
          float v0=dot(abs(s0/n-m0*m0),vec3(1.)), v1=dot(abs(s1/n-m1*m1),vec3(1.)), v2=dot(abs(s2/n-m2*m2),vec3(1.)), v3=dot(abs(s3/n-m3*m3),vec3(1.));
          vec3 o=m0; float v=v0; if(v1<v){v=v1;o=m1;} if(v2<v){v=v2;o=m2;} if(v3<v){o=m3;} return o; }
        float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        void main(){
          float z = vz(vUv);
          float coc = clamp(abs(z - focus) / range, 0.0, 1.0); coc = z < focus ? coc * 1.25 : coc;   // 앞 잎은 더 흐리게
          vec3 sharp = kuwa(vUv, brush);
          vec3 blur = vec3(0.); float bw = 0.;
          for (int k = 0; k < 16; k++){ float a = float(k) * 2.39996, rr = sqrt((float(k) + 0.5) / 16.0);
            vec2 o = vec2(cos(a), sin(a)) * rr * (2.0 + coc * 11.0) / res; blur += texture2D(tC, vUv + o).rgb; bw += 1.0; }
          blur /= bw;
          vec3 col = mix(sharp, blur, smoothstep(0.12, 0.85, coc));
          // 색감: 살짝 진하게 · 따뜻하게 · 그림자에 청록 · 밝은 곳에 노랑
          float l = dot(col, vec3(0.299, 0.587, 0.114));
          col = mix(vec3(l), col, 1.32);
          col *= mix(vec3(1.04, 1.0, 0.92), vec3(0.86, 0.9, 1.08), night);
          col = mix(col, col * vec3(0.9, 1.0, 1.04), (1.0 - smoothstep(0.15, 0.55, l)) * 0.35);
          // 나뭇잎 사이로 내리는 빛줄기 (왼쪽 위에서)
          vec2 L = vec2(0.12, 1.15); vec2 d = vUv - L; float ang = atan(d.x, -d.y);
          float rays = pow(max(0., sin(ang * 9.0 + t * 0.12) * 0.5 + sin(ang * 4.0 - t * 0.08) * 0.5), 3.0) * smoothstep(1.4, 0.1, length(d));
          col += vec3(1.0, 0.94, 0.72) * rays * 0.07 * (1.0 - night);
          // 은은한 빛 번짐 (밝은 곳)
          col += max(vec3(0.), blur - 0.72) * 0.35;
          // 가장자리 어둡게 + 종이 결
          vec2 q = vUv - 0.5; col *= 1.0 - dot(q, q) * 0.55;
          col += (h21(floor(vUv * res / 1.5)) - 0.5) * 0.025;
          gl_FragColor = linearToOutputTexel(vec4(col, 1.0));
        }` }));
    const postS = new THREE.Scene(), postC = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    postS.add(new THREE.Mesh(G_(new THREE.PlaneGeometry(2, 2)), postM));
    const postScale = coarse ? 0.75 : 1;
    const resize = () => { const w = cv.clientWidth || innerWidth, h = cv.clientHeight || innerHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
      const pr = R.getPixelRatio() * postScale, W = Math.max(4, Math.round(w * pr)), H = Math.max(4, Math.round(h * pr)); rt.setSize(W, H); postU.res.value.set(W, H); postU.brush.value = Math.max(1.2, Math.min(3.2, W / 620)); };
    window.addEventListener('resize', resize); resize();
    // 카메라: 눈높이에서 테라스를 바라보며 아주 천천히 흔들림 · 만들기 모드에선 나에게 다가감
    const camA = { p: new THREE.Vector3(), l: new THREE.Vector3() }, camB = { p: new THREE.Vector3(), l: new THREE.Vector3() };
    let focus = 0;
    let t = 0, raf = 0, last = performance.now(), alive = true, sh = 0;
    const loop = now => {
      if (!alive) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
      const portrait = cam.aspect < 0.9;
      // 가로: 로고가 왼쪽에 오도록 장면을 오른쪽에 · 세로: 테라스를 가운데
      if (portrait) { camA.p.set(0.6 + Math.sin(t * 0.07) * 0.4, 2.3, 16.5); camA.l.set(3.4, 3.2, -2.5); camB.p.set(-0.3, 4.6, 17.5); camB.l.set(-0.3, -1.6, 3.4); }
      else { camA.p.set(-3.2 + Math.sin(t * 0.07) * 0.6, 2.0, 12.5); camA.l.set(2.6, 3.0, -2); camB.p.set(-2.8, 1.8, 7.6); camB.l.set(-0.1, 1.15, 2.9); }
      focus += ((pv.visible ? 1 : 0) - focus) * Math.min(1, dt * 2.5);
      const e = focus * focus * (3 - 2 * focus);
      cam.position.lerpVectors(camA.p, camB.p, e); const look = new THREE.Vector3().lerpVectors(camA.l, camB.l, e); cam.lookAt(look);
      for (const s of sway) s.t.rotation.z = Math.sin(t * 0.8 + s.ph) * 0.012;
      for (const c of clouds) { c.position.x += dt * 0.6; if (c.position.x > 60) c.position.x = -60; }
      for (const p of petals) { p.p.position.y -= p.s * dt; p.p.position.x += Math.sin(t * 0.9 + p.ph) * dt * 0.5 + dt * 0.25; p.p.rotation.set(t * 1.7 + p.ph, t * 1.1, t * 0.6 + p.ph); if (p.p.position.y < 0.05) { p.p.position.y = 5 + Math.random() * 2; p.p.position.x = -10 + Math.random() * 20; } }
      water.material.opacity = 0.88 + Math.sin(t * 1.3) * 0.04;
      ISLE.M.animate(sitter, dt, 0); if (A) (A.drink && (Math.sin(t * 0.5) > 0.2) ? A.drink : A.sit)(sitter, t);
      ISLE.M.animate(reader, dt, 0); if (A && A.read) { A._sitBase && A._sitBase(reader); A.read(reader, t); }
      ISLE.M.animate(gardener, dt, 0); if (A && A.water) A.water(gardener, t);
      // 지나가는 주민: 길을 따라 걷다가 끝에서 잠깐 멈추고 돌아옴
      if (wpause > 0) { wpause -= dt; ISLE.M.animate(walker, dt, 0); if (A && A.look) A.look(walker, t); }
      else { wk += wdir * dt * 0.03; if (wk > 0.98 || wk < 0.02) { wdir *= -1; wpause = 2.5; wk = Math.max(0.02, Math.min(0.98, wk)); }
        const p = walkPath.getPoint(wk), tg = walkPath.getTangent(wk); walker.root.position.copy(p); walker.root.rotation.y = Math.atan2(tg.x * wdir, tg.z * wdir); ISLE.M.animate(walker, dt, 0.7); }
      if (pv.visible && me) { ISLE.M.animate(me, dt, 0); WAVE(me, t); pv.rotation.y = -0.35 + Math.sin(t * 0.6) * 0.15; }
      if ((sh = (sh + 1) % 2) === 0) R.shadowMap.needsUpdate = true;
      postU.t.value = t; postU.cn.value = cam.near; postU.cf.value = cam.far;
      postU.focus.value = cam.position.distanceTo(e > 0.5 ? pv.position : FOCUS); postU.range.value = 11 + (1 - e) * 6;
      R.setRenderTarget(rt); R.render(scene, cam); R.setRenderTarget(null); R.render(postS, postC);
      raf = requestAnimationFrame(loop);
    };
    R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = true;
    raf = requestAnimationFrame(loop);
    return {
      setMe, showMe: on => { pv.visible = on; },
      // 지금 장면을 사진으로 (섬으로 가는 화면 배경) — 내 캐릭터는 빼고 찍음
      snap() {
        try { const v = pv.visible; pv.visible = false; R.setRenderTarget(rt); R.render(scene, cam); R.setRenderTarget(null); R.render(postS, postC); const u = cv.toDataURL('image/jpeg', 0.82); pv.visible = v; return u; } catch (e) { return null; }
      },
      dispose() {
        alive = false; cancelAnimationFrame(raf); window.removeEventListener('resize', resize);
        if (AC.setNight) try { AC.setNight(0); } catch (e) { /* */ }
        own.g.forEach(g => g.dispose()); own.m.forEach(m => m.dispose()); own.t.forEach(x => x.dispose()); rt.dispose();
        R.dispose(); try { R.forceContextLoss(); } catch (e) { /* 무시 */ }
      },
    };
  }

  // ---------------------------------------------------------
  // 캐릭터 만들기 (시작 화면 안) — 얼굴 · 머리 · 몸 · 옷 · 소품
  // ---------------------------------------------------------
  const CR_TABS = [['face', '얼굴'], ['hair', '머리'], ['body', '몸'], ['cloth', '옷'], ['acc', '소품']];
  const hx = n => '#' + (n >>> 0).toString(16).padStart(6, '0').slice(-6);
  const crChips = (k, opts, cur) => `<div class="cr-chips">${opts.map(([v, l]) => `<button data-k="${k}" data-v="${v}" class="${String(cur) === String(v) ? 'on' : ''}">${l}</button>`).join('')}</div>`;
  const crSw = (k, pal, cur) => `<div class="cr-sw">${pal.map(c => `<button data-k="${k}" data-v="${c}" data-n="1" style="--c:${hx(c)}" class="${cur === c ? 'on' : ''}" aria-label="${hx(c)}"></button>`).join('')}</div>`;
  const crG = (t, h) => `<div class="cr-g"><b>${t}</b>${h}</div>`;
  const ents = (o, only) => Object.entries(o || {}).filter(([k]) => !only || only.includes(k));
  function crPanel(tab, l) {
    const O = ISLE.CHAR_OPT || {}, PAL = ISLE.CHAR_PALETTE || {}, HN = (ISLE.Person && ISLE.Person.HAIR_NAMES) || O.hairStyle || {};
    const SKIN = [0xfff0e0, 0xffdcc4, 0xffd2b4, 0xf2bc94, 0xe0a478, 0xc4855a, 0x9a6440, 0x6e4630];
    const HAIR = [0x1f1f26, 0x2b201c, 0x3a2a24, 0x5a3a2a, 0x7a4a30, 0x8a5a3b, 0xb07a4a, 0xd9a86a, 0xf2c46d, 0xfff0b0, 0xe8735a, 0xff8fb1, 0xb69cff, 0x7a8cff, 0x4fc1c9, 0x9aa3ad];
    const CL = PAL.cloth || [0xffffff, 0x3a3a3a];
    if (tab === 'face') return crG('피부색', crSw('skin', SKIN, l.skin))
      + crG('눈 모양', crChips('eyeKit', [['round', '동글'], ['big', '큰 눈'], ['calm', '아몬드'], ['droopy', '처진 눈'], ['sharp', '올라간 눈'], ['sleepy', '졸린 눈'], ['smile', '눈웃음'], ['dot', '점 눈'], ['lash', '속눈썹']], l.eyeKit))
      + crG('눈동자 색', crSw('eyeColor', [0x2b201c, 0x3a2a20, 0x6a3a2a, 0x4a6a8a, 0x1f5f7a, 0x3a5a3a, 0x3a2a60, 0x7a4a6a], l.eyeColor))
      + crG('눈썹', crChips('brows', ents(O.brows).filter(([k]) => k !== 'none'), l.brows))
      + crG('입', crChips('mouth', ents(O.mouth).filter(([k]) => k !== 'none'), l.mouth))
      + crG('볼터치', crSw('blush', [0xff9a88, 0xff7a95, 0xffa07a, 0xffb3d0, 0xe8a0a0], l.blush))
      + crG('포인트', crChips('freckles', [[false, '주근깨 없음'], [true, '주근깨']], !!l.freckles) + crChips('mole', [['', '점 없음'], ['L', '왼쪽 점'], ['R', '오른쪽 점']], l.mole || '') + crChips('lashes', [[false, '속눈썹 짧게'], [true, '속눈썹 길게']], !!l.lashes));
    if (tab === 'hair') return crG('머리 모양', crChips('hairStyle', ents(HN), l.hairStyle)) + crG('머리 색', crSw('hair', HAIR, l.hair));
    if (tab === 'body') return crG('키', crChips('height', [[0.9, '아담'], [0.95, '조금 작게'], [1, '보통'], [1.05, '조금 크게'], [1.1, '훤칠']].map(([v, t]) => [v, t]), l.height || 1).replace(/data-k="height"/g, 'data-k="height" data-n="1"'))
      + crG('체형', crChips('width', [[0.9, '마른'], [1, '보통'], [1.08, '든든한']], l.width || 1).replace(/data-k="width"/g, 'data-k="width" data-n="1"'));
    if (tab === 'cloth') return crG('윗옷', crChips('top', ents(O.top).filter(([k]) => k !== 'uniform'), l.top)) + crG('윗옷 색', crSw('shirt', CL, l.shirt))
      + crG('무늬', crChips('pattern', ents(O.pattern), l.pattern)) + crG('무늬 색', crSw('shirt2', CL, l.shirt2))
      + crG('아래옷', crChips('bottom', ents(O.bottom).filter(([k]) => k !== 'none'), l.bottom)) + crG('아래옷 색', crSw('pants', CL, l.pants))
      + crG('신발', crChips('shoeType', [['sneaker', '운동화'], ['loafer', '로퍼'], ['boots', '부츠'], ['mary', '메리제인']], l.shoeType || 'sneaker')) + crG('신발 색', crSw('shoes', CL, l.shoes));
    return crG('모자 · 머리 장식', crChips('hat', ents(O.hat).filter(([k]) => !['halo', 'horns', 'crown', 'nightcap'].includes(k)), l.hat)) + crG('모자 색', crSw('hatColor', CL, l.hatColor))
      + crG('안경', crChips('glasses', ents(O.glasses), l.glasses)) + crG('안경 색', crSw('glassesColor', [0x3a3a3a, 0x8a5a3b, 0xd9b44a, 0xff6f61, 0x3a7bd5, 0xffffff], l.glassesColor))
      + crG('액세서리', crChips('acc', ents(O.acc).filter(([k]) => !['wings', 'cape', 'mustache'].includes(k)), l.acc)) + crG('액세서리 색', crSw('accColor', CL, l.accColor));
  }
  UI.startScreen = function () {
    const el = $('#start');
    el.classList.add('title3d');
    const has = FM.G.anySave ? FM.G.anySave() : FM.G.hasSave();
    const esc2 = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const logo = '<span class="l1">' + '찐구모아'.split('').map((ch, i) => `<i style="--d:${i * 0.09}s;--r:${[-4, 3, -2, 4][i]}deg">${ch}</i>`).join('') + '</span><span class="l2">' + '와르르섬'.split('').map((ch, i) => `<i style="--d:${0.36 + i * 0.09}s;--r:${[3, -3, 2, -4][i]}deg">${ch}</i>`).join('') + '</span>';
    el.classList.add('t2');
    el.innerHTML = `<canvas id="titleCv"></canvas>
      <div class="t2-logo"><h1>${logo}</h1>
        <svg class="t2-swoosh" viewBox="0 0 300 40" aria-hidden="true"><path d="M8 26 C 60 6, 120 36, 180 18 S 270 10, 292 22" /><circle cx="296" cy="28" r="4"/><circle cx="286" cy="34" r="2.6"/></svg>
        <p>평범한 내가 이 섬에선 우주최강?!</p></div>
      <button class="t2-press" id="t2Press"><span class="t2-dot"></span>화면을 눌러 주세요</button>
      <div class="t2-card" id="ttMenu" hidden><div class="t2-in">
        <div class="t2-list" id="ttSlots">${[1, 2, 3].map(n => { const m = FM.G.slotInfo ? FM.G.slotInfo(n) : null; return m
          ? `<div class="t2-item tt-slot full" data-s="${n}" tabindex="0"><span>${esc2(m.name)}의 섬<small>${m.day}일째${m.at ? ' · ' + new Date(m.at).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' }) : ''}</small></span><button class="tt-del" data-del="${n}" title="지우기">✕</button></div>`
          : `<div class="t2-item tt-slot empty" data-s="${n}" tabindex="0"><span>새 섬 만들기<small>${n}번 칸</small></span></div>`; }).join('')}</div>
        <div class="t2-sep"></div>
        <div class="t2-item t2-sub" id="t2Set" tabindex="0"><span>설정</span></div>
      </div></div>
      <div class="t2-card t2-setc" id="t2SetCard" hidden><div class="t2-in">
        <h3>설정</h3><div id="t2SetBody"></div>
        <div class="t2-item t2-sub" id="t2SetBack" tabindex="0"><span>돌아가기</span></div>
      </div></div>
      <div class="t2-ver">Ver. 1.0</div>
      <div class="tt-new" id="ttPanel" hidden>
        <h3>🏝️ 새 섬 만들기</h3>
        <label class="tt-f"><span>내 이름</span><input id="stName" maxlength="8" value="나"></label>
        <div class="tt-f"><span>성별</span><div class="tt-keys" id="ttSex"><button data-g="F" class="on">👩 여자</button><button data-g="M">👨 남자</button></div></div>
        <div class="tt-f"><span>내 모습 꾸미기 <small class="tt-hint">손 흔드는 게 나예요</small></span>
          <div class="cr-tabs" id="crTabs">${CR_TABS.map((t, i) => `<button data-t="${t[0]}" class="${i ? '' : 'on'}">${t[1]}</button>`).join('')}<button class="tt-mini" id="ttRoll" title="무작위">🎲</button></div>
          <div class="cr-body" id="crBody"></div></div>
        <div class="tt-f"><span>나의 성격</span><div class="tt-keys" id="ttKeys">${Object.entries(D.L1).map(([k, v], i) => `<button data-k="${k}" class="${i === 0 ? 'on' : ''}">${v.icon} ${v.name}</button>`).join('')}</div></div>
        <label class="tt-f"><span>처음 주민 수 <b id="ttCnt">40</b>명</span><input id="stCount" type="range" min="4" max="40" value="40"></label>
        <div class="tt-row"><button class="tt-btn ghost" id="ttBack">← 뒤로</button><button class="tt-btn main" id="stNew">🏝️ 섬으로 출발!</button></div>
      </div>`;
    el.hidden = false;
    try { T3 = titleScene($('#titleCv')); } catch (e) { console.warn('title3d', e); T3 = null; }
    let sex = 'F';
    let look = ISLE.normalizeLook(Object.assign(ISLE.randomLook(sex), { species: 'human', gender: sex }));
    let key = Object.keys(D.L1)[0];
    let tab = CR_TABS[0][0];
    const paintCr = () => { $('#crBody').innerHTML = crPanel(tab, look); };
    const apply = () => { look = ISLE.normalizeLook(Object.assign({}, look, { species: 'human', gender: sex })); if (T3) T3.setMe(look); paintCr(); };
    const roll = () => { look = ISLE.normalizeLook(Object.assign(ISLE.randomLook(sex), { species: 'human', gender: sex })); if (T3) T3.setMe(look); paintCr(); };
    $('#crTabs').querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tab = b.dataset.t; $('#crTabs').querySelectorAll('[data-t]').forEach(x => x.classList.toggle('on', x === b)); paintCr(); });
    $('#crBody').onclick = e => {
      const b = e.target.closest('[data-k]'); if (!b) return;
      const k = b.dataset.k; let v = b.dataset.v;
      if (b.dataset.n != null) v = +v; else if (v === 'true' || v === 'false') v = v === 'true'; else if (v === '') v = null;
      look[k] = v; apply();
    };
    paintCr();
    $('#ttSex').querySelectorAll('[data-g]').forEach(b => b.onclick = () => { sex = b.dataset.g; $('#ttSex').querySelectorAll('[data-g]').forEach(x => x.classList.toggle('on', x === b)); roll(); });
    if (T3) T3.setMe(look);
    const openNew = () => { $('#ttMenu').hidden = true; $('#ttPanel').hidden = false; el.classList.add('mk'); if (T3) T3.showMe(true); };
    $('#ttSlots').onclick = e => {
      const d = e.target.closest('[data-del]');
      if (d) { e.stopPropagation(); const n = +d.dataset.del; if (confirm(`${n}번 칸의 섬을 지울까요? 되돌릴 수 없어요.`)) { FM.G.deleteSlot(n); UI.startScreen(); } return; }
      const sl = e.target.closest('[data-s]'); if (!sl) return;
      const n = +sl.dataset.s; FM.G.setSlot(n);
      if (sl.classList.contains('full')) go(false); else openNew();
    };
    $('#ttBack').onclick = () => { $('#ttMenu').hidden = false; $('#ttPanel').hidden = true; el.classList.remove('mk'); if (T3) T3.showMe(false); };
    // 화면을 눌러 주세요 → 메뉴 카드 · 설정 카드 · 방향키 / 엔터
    const showMenu = () => { $('#t2Press').hidden = true; $('#t2SetCard').hidden = true; $('#ttMenu').hidden = false; el.classList.add('menu'); const f = $('#ttMenu .t2-item'); if (f) f.focus({ preventScroll: true }); };
    $('#t2Press').onclick = showMenu;
    el.addEventListener('pointerdown', e => { if (!$('#t2Press').hidden && !e.target.closest('.t2-card, .tt-new')) { e.preventDefault(); showMenu(); } });
    const prefsHtml = () => { const Pf = FM.Prefs && FM.Prefs.get ? FM.Prefs.get() : {}; const row = (t, k, list) => `<div class="t2-row"><b>${t}</b><div>${list.map(([v, l]) => `<button data-pf="${k}" data-v="${v}" class="${String(Pf[k]) === String(v) ? 'on' : ''}">${l}</button>`).join('')}</div></div>`;
      return row('화질', 'gfx', [['auto', '자동'], ['high', '높음'], ['low', '낮음']]) + row('배터리 절약', 'fps30', [[false, '끔'], [true, '켬']]) + row('드라마 넘김', 'speed', [[1, '천천히'], [2, '보통'], [3, '빠르게']]) + row('글자 크기', 'fs', [['s', '작게'], ['m', '보통'], ['l', '크게']]) + row('진동', 'vibe', [[true, '켬'], [false, '끔']]); };
    const openSet = () => { $('#ttMenu').hidden = true; $('#t2SetCard').hidden = false; $('#t2SetBody').innerHTML = prefsHtml(); };
    $('#t2Set').onclick = openSet;
    $('#t2SetBack').onclick = showMenu;
    $('#t2SetBody').onclick = e => { const b = e.target.closest('[data-pf]'); if (!b || !FM.Prefs || !FM.Prefs.set) return; const raw = b.dataset.v; FM.Prefs.set(b.dataset.pf, raw === 'true' ? true : raw === 'false' ? false : /^\d+$/.test(raw) ? +raw : raw); $('#t2SetBody').innerHTML = prefsHtml(); };
    const onKey = e => {
      if (el.hidden) { document.removeEventListener('keydown', onKey); return; }
      if (!$('#ttPanel').hidden) return;
      if (!$('#t2Press').hidden && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); showMenu(); return; }
      const card = !$('#ttMenu').hidden ? $('#ttMenu') : !$('#t2SetCard').hidden ? $('#t2SetCard') : null; if (!card) return;
      const items = [...card.querySelectorAll('.t2-item')], i = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const n = items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]; n && n.focus(); }
      else if (e.key === 'Enter' && i >= 0) { e.preventDefault(); items[i].click(); }
      else if (e.key === 'Escape' && card === $('#t2SetCard')) showMenu();
    };
    document.addEventListener('keydown', onKey);
    $('#ttRoll').onclick = roll;
    $('#stCount').oninput = e => { $('#ttCnt').textContent = e.target.value; };
    $('#ttKeys').querySelectorAll('[data-k]').forEach(b => b.onclick = () => { key = b.dataset.k; $('#ttKeys').querySelectorAll('[data-k]').forEach(x => x.classList.toggle('on', x === b)); });
    const go = fresh => {
      const opts = fresh ? { fresh: true, playerName: $('#stName').value.trim() || '나', playerLook: look, playerGender: sex, count: Math.max(4, Math.min(40, +$('#stCount').value || 12)), imported: [],
        playerKeys: { L1: key, L2: Sim.u.pick(Object.keys(D.L2)), L3: Sim.u.pick(Object.keys(D.L3)), L4: Sim.u.pick(Object.keys(D.L4)) } } : {};
      if (T3 && FM.LoadScreen) FM.LoadScreen.bg(T3.snap());   // 캔버스가 화면에 있을 때 찍기
      el.hidden = true; el.innerHTML = ''; $('#loading').hidden = false;
      if (T3) { T3.dispose(); T3 = null; }
      setTimeout(() => FM.G.start(opts), 50);
    };
    if ($('#stContinue')) $('#stContinue').onclick = () => go(false);
    $('#stNew').onclick = () => { if (FM.G.hasSave() && !confirm('저장된 섬을 지우고 새로 시작할까요?')) return; go(true); };
    $('#loading').hidden = true;
  };
})();
