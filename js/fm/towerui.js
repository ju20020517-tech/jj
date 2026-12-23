/* =========================================================
 *  🏢 시티 타워 창 — 건물 정면 그대로: 층마다 창문, 창문마다 사는 주민
 *   · 집에 있으면 창에 불이 켜지고, 외출 중이면 커튼이 내려가 있음
 *   · 창문을 누르면 그 방으로 바로 들어감 · 꼭대기 지붕의 "전경 관찰" 버튼
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM, UI = FM && FM.UI;
  if (!UI) return;
  const CSS = `
  .twm{margin:-4px -2px 0;font-family:'Jua',sans-serif}
  .twm-roof{position:relative;margin:0 6px;padding:12px 14px 16px;border-radius:18px 18px 0 0;background:linear-gradient(#f59a7e,#ec8466);color:#fffaf2;display:flex;align-items:center;gap:10px;box-shadow:inset 0 -6px 0 #0000001a}
  .twm-roof:after{content:'';position:absolute;left:-6px;right:-6px;bottom:-6px;height:10px;border-radius:6px;background:#d9735a}
  .twm-roof .sg{flex:1;min-width:0}.twm-roof b{display:block;font-size:19px;font-weight:normal;letter-spacing:.5px}.twm-roof small{display:block;font-size:12px;opacity:.9;margin-top:1px}
  .twm-obs{border:0;cursor:pointer;font:15px 'Jua',sans-serif;padding:8px 14px;border-radius:999px;background:#fffaf2;color:#c9604a;box-shadow:0 3px 0 #0000001f;white-space:nowrap}
  .twm-obs:active{transform:translateY(2px);box-shadow:0 1px 0 #0000001f}
  .twm-body{margin:0 10px;padding:10px 12px 4px;background:#fbf3e6 repeating-linear-gradient(0deg,transparent 0 27px,#f1e4d0 27px 29px);border-left:3px solid #ead9c0;border-right:3px solid #ead9c0}
  .twm-fl{display:flex;align-items:stretch;gap:8px;padding:6px 0 10px;border-bottom:4px solid #e8d5ba}
  .twm-fl:last-child{border-bottom:0}
  .twm-no{flex:0 0 30px;display:flex;align-items:center;justify-content:center}.twm-no span{display:inline-block;padding:3px 6px;border-radius:8px;background:#7a5a44;color:#fffaf2;font-size:12px}
  .twm-wins{flex:1;display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
  .twm-win{position:relative;border:0;padding:0;background:none;cursor:pointer;font:inherit;color:#5a4232;text-align:center}
  .twm-win .gl{position:relative;height:66px;border-radius:12px 12px 4px 4px;border:4px solid #fffaf2;background:linear-gradient(#5b6c9a,#46557f);box-shadow:0 2px 0 #d8c4a8,inset 0 0 0 1px #0000001a;overflow:hidden;display:flex;align-items:flex-end;justify-content:center;padding-bottom:6px;transition:transform .12s}
  .twm-win .gl:before{content:'';position:absolute;left:50%;top:0;bottom:0;width:3px;margin-left:-1.5px;background:#fffaf2cc}
  .twm-win.lit .gl{background:radial-gradient(ellipse at 50% 30%,#fff3c4,#ffd98a 70%,#f5c06a)}
  .twm-win.out .gl:after{content:'';position:absolute;left:0;right:0;top:0;height:46%;background:repeating-linear-gradient(90deg,#f3b7a8 0 8px,#eaa494 8px 10px);border-bottom:3px solid #d98a78}
  .twm-win .box{position:absolute;left:-2px;right:-2px;bottom:-3px;height:9px;border-radius:3px;background:#ec8466;box-shadow:0 -4px 0 -1px #8fcf7a inset}
  .twm-win .faces{position:relative;z-index:1;display:flex}.twm-win .faces img,.twm-win .faces .face{width:28px;height:28px;border-radius:50%;border:2px solid #fffaf2;margin-left:-9px;background:#fff}.twm-win .faces>:first-child{margin-left:0}
  .twm-win .nm{display:block;margin-top:6px;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .twm-win .stt{display:block;font-size:10.5px;color:#a88a70;margin-top:1px}
  .twm-win.lit .stt{color:#e0894a}
  .twm-win:not(.empty):hover .gl{transform:translateY(-2px)}
  .twm-win.empty{cursor:default}.twm-win.empty .gl{background:linear-gradient(#cfd6e4,#bfc8da)}.twm-win.empty .gl:after{content:'빈 방';position:absolute;inset:0;display:grid;place-items:center;color:#fffaf2;font-size:12px}
  .twm-win.empty .nm{color:#bba791}
  .twm-door{margin:0 10px;height:30px;border-radius:0 0 10px 10px;background:#e8d5ba;display:flex;align-items:center;justify-content:center;gap:10px;color:#7a5a44;font-size:12px}
  .twm-door i{font-style:normal;display:inline-block;width:40px;height:22px;border-radius:8px 8px 0 0;background:#8fcf9a;box-shadow:inset 0 -3px 0 #0000001a;align-self:flex-end}
  @media (max-width:560px){.twm-wins{gap:6px}.twm-win .gl{height:56px}.twm-win .faces img,.twm-win .faces .face{width:24px;height:24px}.twm-roof b{font-size:17px}}`;
  let cssOn = false;
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  UI.apartmentMenu = function () {
    const st = FM.Sim.get();
    if (!cssOn) { const el = document.createElement('style'); el.textContent = CSS; document.head.appendChild(el); cssOn = true; }
    const occ = id => st.villagers.filter(v => v.home === id && !v.away);
    const face = v => (FM.Face && FM.Face.img ? FM.Face.img(v, 28) : '🙂');
    const rooms = FM.APT_ROOMS.filter(id => FM.INTERIORS[id]);
    const lived = rooms.filter(id => occ(id).length).length, people = rooms.reduce((n, id) => n + occ(id).length, 0);
    const homeNow = rooms.reduce((n, id) => n + occ(id).filter(v => v.loc === id).length, 0);
    const win = id => {
      const o = occ(id), I = FM.INTERIORS[id];
      if (!o.length) return `<button class="twm-win empty" disabled><div class="gl"><span class="box"></span></div><span class="nm">${esc(I.name)}</span><span class="stt">입주 대기</span></button>`;
      const inside = o.filter(v => v.loc === id).length;
      return `<button class="twm-win ${inside ? 'lit' : 'out'}" data-r="${id}"><div class="gl"><span class="faces">${o.slice(0, 3).map(face).join('')}</span><span class="box"></span></div><span class="nm">${esc(o.map(v => v.name).join(' · '))}</span><span class="stt">${esc(I.name)} · ${inside ? '집에 있어요' : '외출 중'}</span></button>`;
    };
    const floors = [];
    for (let fl = 5; fl >= 1; fl--) { const rs = rooms.filter(id => FM.INTERIORS[id].floor === fl); if (rs.length) floors.push(`<div class="twm-fl"><div class="twm-no"><span>${fl}F</span></div><div class="twm-wins">${rs.map(win).join('')}</div></div>`); }
    UI.modal('🏢 시티 타워', `<div class="twm">
      <div class="twm-roof"><div class="sg"><b>창문마다 이웃이 살아요</b><small>🚪 ${lived}/${rooms.length}호 입주 · 🧑‍🤝‍🧑 ${people}명 · 💡 지금 ${homeNow}명 집에</small></div><button class="twm-obs" id="apObs">🔭 전경 관찰</button></div>
      <div class="twm-body">${floors.join('')}</div>
      <div class="twm-door"><span>창문을 누르면 그 방으로 들어가요</span><i></i><span>불 켜진 창 = 집에 있어요</span></div></div>`, b => {
      b.querySelector('#apObs').onclick = () => { UI.closeModal(); FM.G.observe(); };
      b.querySelectorAll('[data-r]').forEach(x => x.onclick = () => { UI.closeModal(); FM.G.enterInterior(x.dataset.r); });
    });
  };
})();
