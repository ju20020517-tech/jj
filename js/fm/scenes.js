/* =========================================================
 *  🎬 장면 — 다시 보기
 *   · 주민 이야기: 주민마다 「○○의 이야기」 5편 + 연애/친밀 루트 3편 (본 회차만 제목, 못 본 회차는 ???)
 *   · 섬의 비밀: 비밀 연쇄 회차
 *   · 최근 장면: 최근 이틀 동안 본 장면 (관계 변화 · 모임 · 섬 사건 등) + 보관
 *   다시 보기는 수치 · 선택 결과에 영향 없음
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM, UI = FM.UI, Sim = FM.Sim, N = FM.Note, Cut = FM.Cut;
  if (!UI || !N || !Cut) return;
  const $ = s => document.querySelector(s);
  const S = () => Sim.get();
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const face = (v, n) => (v && FM.Face ? FM.Face.img(v, n) : '');
  const byCast = cid => S().villagers.find(v => v.castId === cid);
  let tab = 'v', sel = null;

  const chainsOf = cid => ['S_' + cid, 'R_' + cid].map(id => N.CHAINS[id]).filter(Boolean);
  function replayChain(id, k) {
    const def = N.CHAINS[id], ch = N.chainState(id); if (!def || !ch || k >= ch.ep) return;
    if (Cut.playing()) return;
    let c = null;
    try { c = def.eps[k].make(Object.assign({}, ch, { picks: Object.assign({}, ch.picks) })); } catch (e) { console.error('replay', e); }
    if (!c) return UI.toast('지금은 등장인물이 자리에 없어서 다시 볼 수 없어요. 조금 뒤에 다시 해 보세요');
    c.replay = true; c.key = 'replay'; c.theme = c.theme || 'chain'; c.sub = c.sub || def.eps[k].title;
    c.epLabel = (def.label ? def.label(k) : `${def.title} · ${k + 1}화`) + ' · 다시 보기';
    delete c.resolve;
    UI.closeModal(); UI.phone && UI.phone.close();
    Cut.play(c);
  }
  const epList = def => {
    const ch = N.chainState(def.id);
    return `<div class="sc-eps"><h5>${esc(def.title)} <small>${ch.ep}/${def.eps.length}</small></h5>${def.eps.map((e, i) => i < ch.ep
      ? `<button class="sc-ep" data-rp="${def.id}|${i}"><i>${i + 1}</i><b>${esc(e.title)}</b><span>다시 보기</span></button>`
      : `<div class="sc-ep lock"><i>${i + 1}</i><b>???</b><span>아직 못 본 이야기</span></div>`).join('')}</div>`;
  };
  function viewVillagers() {
    if (sel) {
      const v = byCast(sel), defs = chainsOf(sel);
      return `<button class="sc-back" data-back>‹ 주민 목록</button>
        <div class="sc-who">${face(v, 64)}<div><b>${esc(v ? v.name : '')}</b><small>${esc(v && v.title || '')}</small></div></div>
        ${defs.map(epList).join('')}`;
    }
    const vs = S().villagers.filter(v => v.castId && chainsOf(v.castId).length && !v.child);
    const rows = vs.map(v => {
      const defs = chainsOf(v.castId), seen = defs.reduce((a, d) => a + N.chainState(d.id).ep, 0), tot = defs.reduce((a, d) => a + d.eps.length, 0);
      return { v, seen, tot };
    }).sort((a, b) => b.seen - a.seen);
    return `<p class="sc-hint">친해질수록 주민의 이야기가 한 편씩 열려요</p><div class="sc-grid">${rows.map(r => `<button class="sc-v ${r.seen ? '' : 'none'}" data-cid="${r.v.castId}"><span class="sc-f">${face(r.v, 52)}</span><b>${esc(r.v.name)}</b><span class="sc-bar"><i style="width:${r.tot ? r.seen / r.tot * 100 : 0}%"></i></span><small>${r.seen}/${r.tot}편</small></button>`).join('')}</div>`;
  }
  function viewSecrets() {
    const defs = Object.values(N.CHAINS).filter(d => !d.book && N.chainState(d.id).ep > 0);
    return defs.length ? defs.map(epList).join('') : '<div class="sc-empty"><b>아직 본 비밀 이야기가 없어요</b><span>섬 곳곳에서 수상한 장면을 보게 되면 여기에 모여요</span></div>';
  }
  function viewRecent() {
    const list = (S().dramaAlbum || []).slice(0, 30);
    if (!list.length) return '<div class="sc-empty"><b>최근에 본 장면이 없어요</b><span>본 장면은 이틀 동안 남아요. 보관하면 계속 남아요</span></div>';
    return `<div class="sc-list">${list.map(e => {
      const ppl = Object.values(e.cast || {}).map(c => c.id === 'P' ? null : Sim.byId(c.id)).filter(Boolean).slice(0, 3);
      return `<div class="sc-rc"><span class="sc-fs">${ppl.map(v => `<i>${face(v, 34)}</i>`).join('')}</span><div class="sc-t"><b>${esc(e.sub || e.title || '장면')}</b><small>${e.day}일째 ${esc(e.hm || '')}${e.venueName ? ' · ' + esc(e.venueName) : ''}</small></div>
        <button class="sc-pin ${e.pinned ? 'on' : ''}" data-pin="${e.id}" title="보관">${e.pinned ? '보관됨' : '보관'}</button><button class="sc-play" data-ra="${e.id}">다시 보기</button></div>`;
    }).join('')}</div>${UI.dramaAlbum ? '<button class="sc-old" data-old>공유 코드 · 편집</button>' : ''}`;
  }
  function open() {
    const html = `<div class="sc-book"><div class="nb-seg">${[['v', '주민 이야기'], ['s', '섬의 비밀'], ['r', '최근 장면']].map(([k, t]) => `<button data-t="${k}" class="${tab === k ? 'on' : ''}">${t}</button>`).join('')}</div>
      ${tab === 'v' ? viewVillagers() : tab === 's' ? viewSecrets() : viewRecent()}</div>`;
    UI.modal('장면', html, b => {
      const md = b.closest('.md'); if (md) md.classList.add('k-sheet', 'k-scene');
      b.querySelectorAll('[data-t]').forEach(x => x.onclick = () => { tab = x.dataset.t; sel = null; open(); });
      b.querySelectorAll('[data-cid]').forEach(x => x.onclick = () => { sel = x.dataset.cid; open(); });
      const bk = b.querySelector('[data-back]'); if (bk) bk.onclick = () => { sel = null; open(); };
      b.querySelectorAll('[data-rp]').forEach(x => x.onclick = () => { const [id, k] = x.dataset.rp.split('|'); replayChain(id, +k); });
      b.querySelectorAll('[data-ra]').forEach(x => x.onclick = () => { const e = (S().dramaAlbum || []).find(a => a.id === x.dataset.ra); if (e && Cut.replay) { UI.phone && UI.phone.close(); Cut.replay(e); } });
      b.querySelectorAll('[data-pin]').forEach(x => x.onclick = () => { const e = (S().dramaAlbum || []).find(a => a.id === x.dataset.pin); if (e) { e.pinned = !e.pinned; open(); } });
      const old = b.querySelector('[data-old]'); if (old) old.onclick = () => UI.dramaAlbum();
    }, true);
  }
  const oInit = UI.init;
  UI.init = function () {
    const r = oInit.apply(this, arguments);
    try { const b = $('#btnCut'); if (b) { b.onclick = open; b.title = '장면 다시 보기'; } } catch (e) { /* */ }
    return r;
  };
  FM.Scenes = { open, replayChain };
})();
