/* =========================================================
 *  예시 드라마 — 하나의 일상 「꽃말 컨설팅」
 *  새 드라마 형식(연출·BGM 설계)으로 쓴 첫 회차
 *   훅 → 쌓기(웃음 3번) → 뒤집기(3초 침묵) → 선택 → 여운 → 엔딩 카드 → 다음 화 예고
 *  신의 툴 > 드라마 목록의 「🌼 하나 · 꽃말 컨설팅」으로 바로 볼 수 있어요
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM, Sim = FM.Sim, Cut = FM.Cut;
  const S = () => Sim.get();
  const byCast = id => S().villagers.find(v => v.castId === id);

  function hanaFlower() {
    const A = byCast('c01'), B = byCast('c14');   // 하나 · 말순
    if (!A || !B) return null;
    const beats = [
      // 훅 (0~5초)
      { sfx: 'bell' },
      { say: 'B', text: '꽃 한 다발 주구려. 오늘이 우리 영감 생일이거든.', shot: 'two' },
      { emo: 'A', e: '✨' },
      // 쌓기 (웃음 세 번)
      { say: 'A', text: '생일이요? 그럼 해바라기 어떠세요! 꽃말이 「당신만 바라봐요」예요!', bubble: 'shake' },
      { say: 'B', text: '영감은 노란색이라면 질색했어. 병아리 같다고.' },
      { emo: 'A', e: '💦' },
      { say: 'A', text: '그, 그럼 빨간 장미! 「열렬한 사랑」!' },
      { say: 'B', text: '호호, 우리가? 맨날 리모컨 갖고 싸웠는데.' },
      { pose: 'A', p: 'point', t: 900 },
      { say: 'A', text: '안개꽃! 「맑은 마음」! 이건 진짜 무난해요!' },
      { say: 'B', text: '영감은 안개꽃 보면 재채기했지. 에취!' },
      { sfx: 'pop' }, { emo: 'A', e: '😵' },
      // 뒤집기 (35~60초)
      { say: 'B', text: '…근데 그 사람, 간 지 오늘로 딱 십 년이야.' },
      { silence: 3000 },
      { say: 'B', text: '생일상 차려 놓고 꽃 사러 오는 거. 나 혼자 하는 장난이지 뭐.', bubble: 'small' },
      { cutin: 'A' },
      { say: 'A', text: '(손님이 우셔야 하는데… 왜 내가…)', bubble: 'thought' },
      // 선택
      { choice: { id: 'flower', title: '🌸 하나가 고를 꽃은?', opts: [{ v: 'forget', label: '💙 물망초 — 「나를 잊지 마세요」' }, { v: 'daisy', label: '🤍 데이지 — 「마음속에 숨긴 사랑」' }] },
        then: {
          forget: [
            { say: 'A', text: '물망초요. 꽃말은 「나를 잊지 마세요」…' },
            { say: 'B', text: '잊긴 누가 잊어. 십 년째 리모컨을 못 버렸는데.' },
          ],
          daisy: [
            { say: 'A', text: '데이지요. 「마음속에 숨긴 사랑」… 싸우면서도 좋아하셨던 거잖아요.' },
            { say: 'B', text: '…영감한테는 비밀이야. 저승 가서 놀릴 거니까.' },
          ],
        } },
      { pose: 'A', p: 'cry', t: 1400 },
      { say: 'A', text: '흐아앙… 죄송해요오… 꽃집이 울면 안 되는데…', bubble: 'shake', hot: false },
      { say: 'B', text: '아이고, 꽃집 아가씨가 왜 울어. 자, 손수건.' },
      { emo: 'B', e: '🧣' },
      // 여운 (말없는 컷)
      { trans: 'petals' },
      { pose: 'A', p: 'wipeTear', t: 1200 },
      { emo: 'B', e: '🌼' },
      { zoomOut: 'B', t: 3200 },
      { outcome: 'happy', endText: ['🌼 꽃말 컨설팅', '꽃값은 받지 않았다. 대신 손수건을 받았다.'] },
    ];
    return {
      theme: 'friend', dkind: 'daily', cast: { A, B }, beats, place: 'cliff',
      key: [A.id, B.id].sort().join('|') + '|hanaFlower',
      sub: '하나 · 꽃말 컨설팅', bgm: 'piano', trans: 'petals',
      preview: '(하나) 비 오는 날엔… 손님 대신 꽃들이랑 얘기해요.',
      resolve: () => { try { FM.Soc.addFriend(A.id, B.id, 6, 6); } catch (e) { /* 무시 */ } },
    };
  }
  FM.DramaSample = { hanaFlower };

  // 신의 툴 목록에 추가
  if (FM.Vig && FM.Vig.KINDS) {
    FM.Vig.KINDS.s_hanaFlower = '🌼 하나 · 꽃말 컨설팅 (예시)';
    const origRun = FM.Vig.run;
    FM.Vig.run = function (kind) {
      if (kind === 's_hanaFlower') { const c = hanaFlower(); if (c) { c.resolve = null; return Cut.enqueue(c, true); } return FM.UI.toast('🌼 하나나 말순이 섬에 없어요'); }
      return origRun.apply(this, arguments);
    };
  }
})();
