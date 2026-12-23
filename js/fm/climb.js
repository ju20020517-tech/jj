/* =========================================================
 *  🪜 나무 위 비밀기지 오르기
 *   · 줄사다리 앞에서 [비밀기지 올라가기] → 판자 바닥 위로 (판잣집 앞 난간 안쪽만 걸어 다님)
 *   · 위에서는 언제든 [사다리로 내려가기]
 *   · 올라가 있는 동안만 그 자리 바닥 높이를 판자 높이로 봄 (주민은 그대로 땅 위)
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM, T = FM.T, Sim = FM.Sim;
  if (!T || !Sim || !FM.MAP || !FM.MAP.P.treehouse || !FM.Play) return;
  const P = FM.MAP.P.treehouse;
  // 비밀기지 모양 기준 (places4.js treehouse): 판자 위 4.3m · 판잣집 앞쪽 띠만 걸을 수 있음 · 사다리는 앞쪽 2.5m
  const X0 = P.x - 1.75, X1 = P.x + 1.75, Z0 = P.z + 1.0, Z1 = P.z + 2.15;
  const LADDER = [P.x, P.z + 3.0];
  let baseY = null;
  const deckY = () => { if (baseY === null) baseY = T.height(P.x, P.z) - 0.05; return baseY + 4.32; };
  const TH = FM.TreeHouse = { on: false };
  const inDeck = (x, z) => x > X0 - 0.4 && x < X1 + 0.4 && z > Z0 - 1.4 && z < Z1 + 0.5;

  const oGround = T.groundY;
  T.groundY = function (x, z) { if (TH.on && inDeck(x, z)) return deckY(); return oGround.apply(this, arguments); };

  const player = () => Sim.get() && Sim.get().player;
  function up() {
    const p = player(); if (!p) return;
    TH.on = true; p.x = P.x + 0.4; p.z = Z1 - 0.3; p.ry = Math.PI;
    if (FM.Audio && FM.Audio.sfx) FM.Audio.sfx('pop');
    FM.UI.toast('🪜 영차, 영차… 비밀기지에 올라왔어요!');
  }
  function down() {
    const p = player(); if (!p) return;
    TH.on = false; p.x = LADDER[0]; p.z = LADDER[1] + 0.4; p.ry = 0;
    if (FM.Audio && FM.Audio.sfx) FM.Audio.sfx('pop');
    FM.UI.toast('🪜 사다리를 타고 내려왔어요');
  }
  TH.up = up; TH.down = down;

  const oOpt = FM.Play.options;
  FM.Play.options = function (add) {
    const r = oOpt.apply(this, arguments);
    try {
      const p = player();
      if (p && p.loc === 'island') {
        if (TH.on) add(0.5, '🪜 사다리로 내려가기', down);
        else if (Math.hypot(p.x - LADDER[0], p.z - LADDER[1]) < 2.0) add(0.8, '🪜 비밀기지 올라가기', up);
      }
    } catch (e) { console.warn('treehouse', e); }
    return r;
  };

  // 위에 있는 동안: 난간 안쪽에만 머물게 · 섬 밖으로 나가거나 이동하면 자동으로 내려옴
  const loop = () => {
    try {
      const p = player();
      if (TH.on && p) {
        if (p.loc !== 'island' || Math.hypot(p.x - P.x, p.z - P.z) > 8) TH.on = false;
        else { p.x = Math.min(X1, Math.max(X0, p.x)); p.z = Math.min(Z1, Math.max(Z0, p.z)); }
      }
    } catch (e) { /* */ }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
})();
