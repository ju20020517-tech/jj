/* =========================================================
 *  🧑‍🤝‍🧑 주민 40명 성향 고정 (스토리 바이블 「주민 40명」 성격 · 연애 루트 기준)
 *   예전에는 성격 키에서 무작위로 뽑던 것들을, 새 스토리에 맞게 사람마다 정해 둬요.
 *   tags:  성격 궁합 태그 2개 (relations.js)
 *   L3:    말투 (WARM 다정 · FORMAL 격식 · CYNICAL 츤데레 · CUTE 애교 · PRANKSTER 장난 · DREAMY 몽상 · PASSIONATE 열정 · SHY 쑥스러움)
 *   L2:    생활 리듬 (바꿔야 하는 사람만)
 *   val:   가치관 두 개 (values.js)
 *   moral: 윤리관 (천사표 SAINT · 정직 HONEST · 정의 JUSTICE · 의리 LOYAL · 평범 ORDINARY · 실속 PRAGMATIC
 *                  · 기회주의 OPPORTUNIST · 허풍 LIAR · 뻔뻔 SHAMELESS · 악동 RASCAL)
 *   temper: 기질 (평화 PEACEFUL · 뒤끝 없음 FORGIVING · 예민 SENSITIVE · 뒤끝 GRUDGE · 다혈질 HOTHEAD)
 *   love:  연애 성향 (바람둥이 PLAYBOY · 순애보 DEVOTED · 팔랑귀 SPINELESS · 금사빠 FAST · 밀당 PUSHPULL
 *                  · 집착 OBSESSIVE · 쿨 COOL · 무관심 NOLOVE)
 *   arch:  고백 방식 (직진 BOLD · 해바라기 SHY · 츤데레 TSUNDERE · 자유 FREE)
 *   jeal:  질투 방식 (PA 은근한 견제 · CF 직접 충돌 · DP 의기소침)
 *   → 바람 유혹(윤리관 × 연애 성향 × 가치관), 싸움 · 화해(기질), 고백 · 짝사랑(연애 성향 · 고백 방식),
 *     대화 말투, 궁합이 모두 이 값으로 움직여요.
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM, Sim = FM.Sim, D = FM.D;
  if (!Sim || !D) return;
  const REV = 1;
  const J = { PA: 'PASSIVE_AGGRESSIVE', CF: 'CONFRONTATIONAL', DP: 'DEPRESSIVE' };
  const C = (tags, L3, val, moral, temper, love, arch, jeal, L2) => ({ tags: tags.split(' '), L3, val: val.split(' '), moral, temper, love, arch, jeal: J[jeal], L2 });
  FM.CASTPRO = {
    c01: C('조용 감성', 'SHY', 'LOVE HARMONY', 'SAINT', 'SENSITIVE', 'DEVOTED', 'SHY', 'PA'),            // 하나 — 소심한 꽃말 오타쿠
    c02: C('까칠 허세', 'CUTE', 'FAME MONEY', 'OPPORTUNIST', 'SENSITIVE', 'PUSHPULL', 'TSUNDERE', 'PA'), // 유리 — 계정용 미소 + 본계 독설
    c03: C('허세 엉뚱', 'DREAMY', 'FREEDOM FAME', 'LIAR', 'SENSITIVE', 'PUSHPULL', 'SHY', 'PA'),         // 세아 — 사기 점술가 겁쟁이
    c04: C('까칠 성실', 'FORMAL', 'TRADITION HARMONY', 'HONEST', 'GRUDGE', 'DEVOTED', 'TSUNDERE', 'PA'),  // 지수 — 우아한 독설가
    c05: C('활발 엉뚱', 'PRANKSTER', 'FREEDOM GROWTH', 'RASCAL', 'FORGIVING', 'FAST', 'BOLD', 'PA'),     // 민지 — 야생 말괄량이 학자
    c06: C('다정 감성', 'WARM', 'LOVE GROWTH', 'HONEST', 'PEACEFUL', 'DEVOTED', 'SHY', 'PA'),             // 소라 — 식물 집착 순애
    c07: C('활발 엉뚱', 'CUTE', 'FRIENDSHIP FUN', 'ORDINARY', 'FORGIVING', 'FAST', 'BOLD', 'PA'),         // 은비 — 해맑은 사고뭉치
    c08: C('조용 까칠', 'SHY', 'GROWTH FREEDOM', 'PRAGMATIC', 'GRUDGE', 'DEVOTED', 'SHY', 'PA'),          // 다은 — 조용한 관찰자 + 숨은 독설 리뷰어
    c09: C('활발 까칠', 'PASSIONATE', 'FUN GROWTH', 'PRAGMATIC', 'HOTHEAD', 'FAST', 'BOLD', 'CF'),       // 나비 — 패배 못 참는 승부욕
    c10: C('까칠 성실', 'CYNICAL', 'GROWTH FAME', 'PRAGMATIC', 'GRUDGE', 'PUSHPULL', 'TSUNDERE', 'PA'),   // 레아 — 얼음 여왕 츤데레
    c11: C('까칠 다정', 'CYNICAL', 'GROWTH FRIENDSHIP', 'ORDINARY', 'HOTHEAD', 'PUSHPULL', 'TSUNDERE', 'PA', 'EARLY_BIRD'), // 보미 — 손 큰 츤데레 장인
    c12: C('활발 까칠', 'PASSIONATE', 'FAME GROWTH', 'SHAMELESS', 'HOTHEAD', 'FAST', 'BOLD', 'CF'),      // 아린 — 독설 라이벌 열정가
    c13: C('성실 감성', 'FORMAL', 'TRADITION FAMILY', 'JUSTICE', 'GRUDGE', 'DEVOTED', 'TSUNDERE', 'CF'),  // 수아 — 철벽 리더 + 인형 덕후
    c14: C('엉뚱 다정', 'PRANKSTER', 'FAMILY FUN', 'RASCAL', 'FORGIVING', 'NOLOVE', 'FREE', 'PA'),        // 말순 — 장난꾸러기 고수 할머니
    c15: C('감성 엉뚱', 'DREAMY', 'LOVE FAME', 'LIAR', 'SENSITIVE', 'FAST', 'SHY', 'PA'),                 // 루나 — 망상 폭주 로맨티스트
    c16: C('허세 활발', 'PASSIONATE', 'FRIENDSHIP FAME', 'LOYAL', 'HOTHEAD', 'FAST', 'BOLD', 'CF'),       // 준 — 허세 열혈 겁쟁이
    c17: C('다정 활발', 'WARM', 'FRIENDSHIP HARMONY', 'ORDINARY', 'PEACEFUL', 'SPINELESS', 'BOLD', 'DP'), // 하루 — 거절 못 하는 인싸 호구
    c18: C('조용 다정', 'DREAMY', 'FREEDOM HARMONY', 'HONEST', 'PEACEFUL', 'COOL', 'SHY', 'DP'),          // 해원 — 느긋한 은인 찾기
    c19: C('성실 허세', 'FORMAL', 'MONEY TRADITION', 'PRAGMATIC', 'GRUDGE', 'DEVOTED', 'SHY', 'PA'),      // 도윤 — 완벽한 신사 가면
    c20: C('감성 까칠', 'SHY', 'GROWTH LOVE', 'LIAR', 'SENSITIVE', 'DEVOTED', 'SHY', 'PA'),               // 시우 — 다정한 문학 소년 + 밤의 악플러
    c21: C('허세 활발', 'PRANKSTER', 'FUN FREEDOM', 'RASCAL', 'FORGIVING', 'PLAYBOY', 'FREE', 'PA'),      // 레오 — 날라리 플러터 / 클래식 도련님
    c22: C('까칠 성실', 'CYNICAL', 'TRADITION FAMILY', 'HONEST', 'HOTHEAD', 'PUSHPULL', 'TSUNDERE', 'PA'),// 태오 — 정통 츤데레
    c23: C('허세 엉뚱', 'FORMAL', 'FAME FREEDOM', 'LIAR', 'HOTHEAD', 'COOL', 'BOLD', 'PA'),               // 키라 — 카리스마 길치
    c24: C('감성 까칠', 'DREAMY', 'FREEDOM GROWTH', 'ORDINARY', 'SENSITIVE', 'FAST', 'FREE', 'PA'),       // 민호 — 몽상가 독설 예술가
    c25: C('엉뚱 조용', 'CUTE', 'GROWTH FRIENDSHIP', 'SAINT', 'FORGIVING', 'DEVOTED', 'SHY', 'DP'),       // 동희 — 덜렁이 밤형 천재
    c26: C('허세 성실', 'FORMAL', 'MONEY FAME', 'OPPORTUNIST', 'GRUDGE', 'PUSHPULL', 'TSUNDERE', 'PA'),   // 강선장 — 예의 바른 속물
    c27: C('엉뚱 활발', 'PRANKSTER', 'FUN FRIENDSHIP', 'RASCAL', 'FORGIVING', 'OBSESSIVE', 'SHY', 'PA'),  // 유진 — 장난꾸러기 관찰광
    c28: C('조용 다정', 'CYNICAL', 'HARMONY FAMILY', 'HONEST', 'GRUDGE', 'DEVOTED', 'TSUNDERE', 'PA'),    // 진 — 무뚝뚝 걱정쟁이
    c29: C('엉뚱 조용', 'WARM', 'FREEDOM HARMONY', 'ORDINARY', 'PEACEFUL', 'NOLOVE', 'SHY', 'DP'),        // 이안 — 다정한 얼굴의 무관심 천연
    c30: C('허세 활발', 'PRANKSTER', 'FREEDOM LOVE', 'SHAMELESS', 'FORGIVING', 'PLAYBOY', 'FREE', 'CF'),  // 로이 — 능글 바람둥이
    c31: C('활발 다정', 'PASSIONATE', 'FRIENDSHIP FUN', 'LOYAL', 'FORGIVING', 'FAST', 'BOLD', 'PA'),      // 봄이 — 확성기 의리파
    c32: C('활발 감성', 'PASSIONATE', 'FAME FRIENDSHIP', 'PRAGMATIC', 'SENSITIVE', 'DEVOTED', 'SHY', 'DP'),// 모모 — 가짜 텐션 내향인
    c33: C('성실 엉뚱', 'FORMAL', 'TRADITION HARMONY', 'HONEST', 'GRUDGE', 'NOLOVE', 'SHY', 'PA'),        // 세바스찬 — 완벽주의 집사 + 숨은 오타쿠
    c34: C('까칠 조용', 'CYNICAL', 'FREEDOM FRIENDSHIP', 'ORDINARY', 'PEACEFUL', 'COOL', 'SHY', 'DP'),    // 도도 — 무기력 냉소 + 숨은 천재 보컬
    c35: C('다정 엉뚱', 'WARM', 'FUN FRIENDSHIP', 'ORDINARY', 'HOTHEAD', 'NOLOVE', 'BOLD', 'PA'),         // 만수 — 아이돌 덕후 아저씨
    c36: C('활발 성실', 'PASSIONATE', 'FAMILY TRADITION', 'JUSTICE', 'GRUDGE', 'DEVOTED', 'BOLD', 'PA'),  // 하윤 — 무협 걸크러시
    c37: C('엉뚱 허세', 'PRANKSTER', 'FUN FAMILY', 'LIAR', 'FORGIVING', 'PUSHPULL', 'FREE', 'PA'),        // 카이 — 거짓말쟁이 트릭스터
    c38: C('성실 조용', 'FORMAL', 'FAMILY TRADITION', 'HONEST', 'PEACEFUL', 'DEVOTED', 'SHY', 'DP'),      // 진우 — FM 로봇 + 고양이 바보
    c39: C('활발 다정', 'WARM', 'HARMONY GROWTH', 'SAINT', 'SENSITIVE', 'DEVOTED', 'SHY', 'DP'),          // 태양 — 가면 쓴 햇살
    c40: C('조용 감성', 'CYNICAL', 'FREEDOM GROWTH', 'ORDINARY', 'SENSITIVE', 'COOL', 'TSUNDERE', 'PA'),  // 소이 — 다크 쿨데레
  };
  const CP = (FM.CastPro = {});
  CP.of = v => (v && FM.CASTPRO[v.castId]) || null;
  function apply(v) {
    const p = CP.of(v); if (!p || v.child) return false;
    let re = false;
    if (v.keys && p.L3 && D.L3[p.L3] && v.keys.L3 !== p.L3) { v.keys.L3 = p.L3; re = true; }
    if (v.keys && p.L2 && D.L2[p.L2] && v.keys.L2 !== p.L2) { v.keys.L2 = p.L2; re = true; }
    if (re && Sim.derive) Sim.derive(v);
    if (D.VALUES && D.VALUES[p.val[0]]) { v.value = p.val[0]; v.value2 = p.val[1] && p.val[1] !== p.val[0] ? p.val[1] : v.value2; }
    if (D.MORAL && D.MORAL[p.moral]) v.moral = p.moral;
    if (D.TEMPER && D.TEMPER[p.temper]) v.temper = p.temper;
    if (D.LOVESTYLE && D.LOVESTYLE[p.love]) v.loveStyle = p.love;
    if (D.LOVE_ARCH && D.LOVE_ARCH[p.arch]) v.loveArch = p.arch;
    if (p.jeal) v.jealType = p.jeal;
    v.castPro = REV;
    return true;
  }
  CP.apply = apply;
  function applyAll() {
    const s = Sim.get && Sim.get(); if (!s) return;
    if (s.flags) s.flags.ethicsV2 = true;          // 예전 무작위 윤리관 재배분은 하지 않아요
    for (const v of s.villagers) {
      const p = CP.of(v); if (!p || v.child) continue;
      // derive()가 다시 돌면 고백 방식이 덮어써지므로, 어긋난 사람만 다시 맞춰요
      if (v.castPro !== REV || v.loveArch !== p.arch || v.moral !== p.moral || v.loveStyle !== p.love || (v.keys && v.keys.L3 !== p.L3)) apply(v);
    }
  }
  CP.applyAll = applyAll;
  const oNew = Sim.newGame;
  Sim.newGame = function () { const r = oNew.apply(this, arguments); try { applyAll(); } catch (e) { console.error('castpro', e); } return r; };
  const oLoad = Sim.load;
  Sim.load = function () { const r = oLoad.apply(this, arguments); try { applyAll(); } catch (e) { console.error('castpro', e); } return r; };
  FM.bus.on('villagers', () => { try { applyAll(); } catch (e) { /* */ } });
  FM.bus.on('hour', () => { try { applyAll(); } catch (e) { /* */ } });
})();
