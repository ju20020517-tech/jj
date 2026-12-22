/* =========================================================
 *  옛 게임 기능 끄기 (코드는 남기고 들어오는 길만 막음)
 *   · 머리 위 고민 풍선(짝사랑 · 질투 · 권태기 · 재회 · 옛 부탁 상담) → 새 게임은 주민 이야기 · 한 가지만 들어줘로
 *   · 옛 퀘스트 종류 → 새 게임 퀘스트만 (부탁 · 회복 · 병문안 · 아이 · 결혼 준비)
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM, Sim = FM.Sim, Soc = FM.Soc;
  if (!Sim || !Soc) return;
  const BALLOON_OK = new Set(['crushP', 'kid', 'marry']);
  const QUEST_OK = new Set(['errand', 'pact', 'gloom', 'hospital_care', 'kid_fever', 'kid_walk', 'wedding_prep']);
  FM.LEGACY = { BALLOON_OK, QUEST_OK };
  // 옛 고민 풍선을 알리던 notify — 지금 남아 있는 풍선(짝사랑 고백 · 아이 · 프러포즈)이거나 아이 일일 때만, 괄호 설명은 떼고
  const oN = FM.UI && FM.UI.notify;
  if (oN) FM.UI.notify = function (n) {
    if (!n) return;
    const ok = /👶|🧒/.test(n.text || '') || (n.v && n.v.balloon && BALLOON_OK.has(n.v.balloon.kind));
    if (!ok) return;
    return oN.call(this, Object.assign({}, n, { text: String(n.text || '').replace(/\s*\([^)]*풍선\)/, '') }));
  };

  const oBal = Sim.balloon;
  if (oBal) Sim.balloon = function (v, kind) { if (!BALLOON_OK.has(kind)) return; return oBal.apply(this, arguments); };
  const oAdd = Soc.addQuest;
  if (oAdd) Soc.addQuest = function (q) {
    if (!q || !QUEST_OK.has(q.type)) return null;
    if (q.type === 'errand' && !/한 가지만 들어줘/.test(q.title || '')) return null;   // 옛 부탁 상담은 빼고 새 「한 가지만 들어줘」만
    return oAdd.apply(this, arguments);
  };
  // 불러온 저장에 남은 옛 풍선 · 옛 퀘스트 정리
  function clean() {
    const s = Sim.get(); if (!s) return;
    for (const v of s.villagers) if (v.balloon && !BALLOON_OK.has(v.balloon.kind)) v.balloon = null;
    for (const q of s.quests || []) if (q.state === 'active' && !QUEST_OK.has(q.type)) q.state = 'dropped';
  }
  FM.bus.on('day', clean);
  const oInit = FM.UI && FM.UI.init;
  if (oInit) FM.UI.init = function () { const r = oInit.apply(this, arguments); try { clean(); } catch (e) { /* */ } return r; };
  FM.Legacy = { clean };
})();
