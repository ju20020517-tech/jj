/* =========================================================
 *  👶 육아 v2 데이터 (스토리 바이블 「아기 성장」)
 *   기질 · 육아 방식 · 이모삼촌 버릇 · 재능 · 첫 태그 · 직업 · 어른이 된 모습
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM;
  const K = (FM.KIDDATA = {});
  // 기질 (태어날 때) — 수첩에는 "요즘 이런 아이 같아"로만
  K.TMP = {
    sun: { name: '해바라기', icon: '🌻', hint: '사람만 보면 방긋. 혼자 두면 서럽게 울어요', cry: '혼자 남겨질 때', smile: '사람이 많을 때' },
    snail: { name: '달팽이', icon: '🐌', hint: '느리고 조용해요. 큰 소리에 깜짝 놀라요', cry: '큰 소리, 낯선 사람', smile: '같은 노래를 반복해 줄 때' },
    cat: { name: '고양이', icon: '🐈', hint: '뭐든 혼자 해 보려 해요. 도와주면 운다니까요', cry: '도와줄 때', smile: '스스로 해냈을 때' },
    squirrel: { name: '다람쥐', icon: '🐿️', hint: '눈 깜짝할 새 사라져요. 처음 보는 건 다 만져 봐야 해요', cry: '못 만지게 할 때', smile: '처음 보는 걸 볼 때' },
    puppy: { name: '강아지', icon: '🐶', hint: '눈치가 빨라요. 엄마 아빠 목소리가 커지면 먼저 울어요', cry: '부모가 싸울 때', smile: '누가 칭찬받을 때' },
  };
  // 부모 성격 태그 → 기질 확률
  K.TAG_TMP = { 활발: { sun: 2, squirrel: 2 }, 다정: { puppy: 2, sun: 1 }, 조용: { snail: 3 }, 감성: { snail: 2, puppy: 1 }, 까칠: { cat: 3 }, 성실: { cat: 1, puppy: 2 }, 엉뚱: { squirrel: 3 }, 허세: { sun: 2, cat: 1 } };
  // 육아 방식
  K.STYLE = {
    warm: { name: '따뜻한 울타리', icon: '🏡', left: '안정감. 실패해도 다시 해요' },
    free: { name: '자유로운 바람', icon: '🍃', left: '용기. 대신 섬을 떠나고 싶어 해요' },
    strict: { name: '엄한 등대', icon: '🗼', left: '책임감. 대신 부모 앞에서 울지 않아요' },
    busy: { name: '바쁜 부모', icon: '💼', left: '일찍 철이 들어요. 이모·삼촌을 더 따라요' },
  };
  // 부모 성격 태그 → 주민 부부가 자동으로 기우는 방식
  K.TAG_STYLE = { 다정: 'warm', 감성: 'warm', 활발: 'free', 엉뚱: 'free', 성실: 'strict', 까칠: 'strict', 허세: 'busy', 조용: 'busy' };
  // 기질 × 방식 → 첫 번째 태그
  K.TAG1 = {
    sun: { warm: '다정', free: '활발', strict: '성실', busy: '허세' },
    snail: { warm: '감성', free: '조용', strict: '성실', busy: '조용' },
    cat: { warm: '감성', free: '엉뚱', strict: '까칠', busy: '까칠' },
    squirrel: { warm: '활발', free: '엉뚱', strict: '허세', busy: '활발' },
    puppy: { warm: '다정', free: '활발', strict: '성실', busy: '감성' },
  };
  // 자라서 어떤 어른이 되나
  K.ADULT = {
    sun: { warm: '섬 축제 기획자', free: '본토 방송인. 명절마다 돌아와요', strict: '자경단장 (수아의 후계자)', busy: '섬 모든 집의 막내 노릇' },
    snail: { warm: '시인, 헌책방 주인', free: '섬 등대지기', strict: '말 없는 의사', busy: '다은 같은 사서' },
    cat: { warm: '목수 (하루의 제자)', free: '원양 선장. 몇 년에 한 번 엽서', strict: '가출했다가 돌아와 가게를 물려받음', busy: '혼자 창업, 성공하지만 외로움' },
    squirrel: { warm: '곤충학자 (민지와 공동 연구)', free: '탐험가. 섬을 떠나요', strict: '발명가', busy: '사고뭉치였다가 소방관' },
    puppy: { warm: '선생님 (태양의 제자)', free: '간호사', strict: '부모와 같은 일', busy: '너무 일찍 어른이 된 아이' },
  };
  // 섬 이모 · 삼촌이 남기는 것
  K.AUNT = {
    c22: ['독설', '첫 문장이 "그거 별로야"', '그거 별로야. '],
    c11: ['새벽 4시 기상', '빵 반죽을 치대요', '(손에 밀가루) '],
    c38: ['보고 말투', '"엄마, 보고합니다"', '보고합니다. '],
    c37: ['손재주와 작은 거짓말', '동전이 귀 뒤에서 나와요', '(짠!) '],
    c14: ['화투와 뜨개질', '목도리를 떠요', '고도리! '],
    c18: ['기다리는 법', '바다를 무서워하지 않아요', '…기다리면 와. '],
    c10: ['사진 구도 잔소리', '"거기 말고 왼쪽"', '구도가 별로네. '],
    c35: ['아이돌 춤', '응원봉을 흔들어요', '(응원봉 흔들) '],
    c08: ['책', '조용히 관찰하는 눈', '(책을 덮으며) '],
    c23: ['길치 (유전 아님)', '집에 오는 길을 자주 잃어요', '여기 어디지? '],
  };
  // 재능 놀이
  K.TAL = { art: ['미술', '🎨'], music: ['음악', '🎵'], sport: ['운동', '⚽'], write: ['글', '✏️'], craft: ['손재주', '🧺'], nature: ['자연', '🐞'] };
  // 재능 × 성향 → 직업 · 함께 일하게 되는 주민
  K.JOB = {
    art: [['벽화 화가', '화가', '디자이너', '미술 강사'], ['c24', 'c40', 'c30']],
    music: [['아이돌', '작곡가', '연주자', '버스커'], ['c32', 'c12', 'c21']],
    sport: [['축구 선수', '등대지기', '자경단원', '구조 요원'], ['c16', 'c13']],
    write: [['방송 기자', '작가', '사서', '동화 작가'], ['c31', 'c15', 'c08']],
    craft: [['푸드트럭 사장', '찻집 직원', '목수', '제빵사'], ['c11', 'c04', 'c17', 'c35']],
    nature: [['숲 탐험가', '정원사', '연구원', '농부'], ['c29', 'c06', 'c05']],
  };
  K.TAGCOL = { 활발: 0, 허세: 0, 조용: 1, 감성: 1, 성실: 2, 까칠: 2, 다정: 3, 엉뚱: 3 };
  // 육아 행동 [이름, 단계, 방식, 재능, 채워 주는 필요, 아이 반응]
  K.ACT = {
    milk: ['🍼 우유 주기', 'BABY', null, null, 'hungry', '(꿀꺽꿀꺽… 끄억) 꺄르르'],
    sleep: ['💤 재우기', 'BABY', 'warm', null, 'sleepy', '(토닥토닥… 새근새근)'],
    lullaby: ['🎶 자장가 불러 주기', 'BABY', 'warm', 'music', 'sleepy', '(눈꺼풀이 스르르…)'],
    diaper: ['🧷 기저귀 갈기', 'BABY', null, null, 'diaper', '(뽀송뽀송) 우응~'],
    hug: ['🤗 안아 주기', 'BABY TODDLER', 'warm', null, 'hug scared', '(폭 안긴다)'],
    peek: ['🙈 까꿍 놀이', 'BABY', 'free', null, 'hug', '까르르르!'],
    stroll: ['🚼 유모차 산책', 'BABY', 'free', 'nature', null, '(바람 냄새에 눈이 동그래진다)'],
    walk: ['👣 걸음마 연습', 'TODDLER', 'free', 'sport', 'play', '아장… 아장… 꽈당! …헤헤'],
    word: ['🗣️ 말 가르치기', 'TODDLER', 'strict', 'write', 'bored', '어… 마…? 아…빠?'],
    play: ['🧱 같이 놀기 (블록 · 모래 · 숨바꼭질)', 'TODDLER', 'free', 'craft', 'play bored', '또! 또 해!'],
    book: ['📖 동화책', 'TODDLER CHILD', 'warm', 'write', 'bored scared', '그래서? 그래서 어떻게 됐어?'],
    bath: ['🛁 목욕', 'TODDLER', null, null, null, '첨벙첨벙! 오리 어딨어?'],
    feed: ['🥄 밥 먹이기', 'TODDLER', null, null, 'hungry', '냠… 시금치는 싫어'],
    scold: ['✋ 훈육', 'TODDLER CHILD', 'strict', null, null, '…(입을 삐죽) 알았어'],
    homework: ['📝 숙제 봐 주기', 'CHILD', 'strict', 'write', 'homework', '이거 맞아? 아 틀렸다…'],
    school: ['🎒 학교 데려다주기', 'CHILD', 'warm', null, null, '이따 데리러 와야 돼!'],
    worry: ['💭 고민 들어주기', 'CHILD TEEN', 'warm', null, 'worry', '…있잖아, 아무한테도 말하지 마'],
    praise: ['👏 칭찬하기', 'CHILD', 'warm', null, 'praise recog', '진짜? 나 잘했어?'],
    money: ['🪙 용돈 주기', 'CHILD', null, null, null, '아싸! 아껴 쓸게! (아마도)'],
    cook: ['🍳 같이 요리', 'CHILD', 'free', 'craft', 'play', '계란 깨기는 내가 할래!'],
    draw: ['🎨 그림 그리기', 'CHILD', 'free', 'art', 'play', '봐 봐! 이거 우리 집이야'],
    sing: ['🎵 노래 · 악기', 'CHILD', 'free', 'music', 'play', '랄랄라~ 박수!'],
    ball: ['⚽ 공놀이 · 달리기', 'CHILD', 'free', 'sport', 'play', '슛! 골인!!'],
    write: ['✏️ 글쓰기', 'CHILD', 'warm', 'write', null, '오늘의 일기: 엄마 아빠랑 글을 썼다. 끝.'],
    shop: ['🧺 가게 놀이', 'CHILD', 'free', 'craft', 'play', '어서 오세요~ 사과 하나에 천 원!'],
    bugs: ['🐞 곤충 · 꽃 관찰', 'CHILD', 'free', 'nature', 'play', '이거 봐! 다리가 여섯 개야!'],
    alone: ['🌱 혼자 해 보게 두기', 'CHILD', 'free', null, null, '(혼자 끙끙… 해냈다!)'],
    wait: ['🚪 기다려 주기', 'TEEN', 'warm', null, 'alone', '(문 너머 조용) …고마워'],
    talk: ['💬 대화 시도', 'TEEN', null, null, 'worry recog', '…뭐. 그냥 그래.'],
    room: ['🛋️ 방 꾸미기 허락', 'TEEN', 'free', 'art', 'recog', '진짜? 벽에 포스터 붙여도 돼?'],
    dream: ['🌟 진로 이야기', 'TEEN', null, null, 'recog', '…나중에 뭐 할지? 아직 몰라. 아니, 조금은 알아.'],
    curfew: ['⏰ 통금 정하기', 'TEEN', 'strict', null, null, '열 시? 아 진짜…'],
  };
  K.NEED = {
    BABY: { hungry: '🍼', sleepy: '💤', diaper: '🧷', hug: '🤗' },
    TODDLER: { hungry: '🍽️', play: '🧸', bored: '🥱', scared: '😨' },
    CHILD: { homework: '📝', play: '⚽', praise: '⭐', worry: '💭' },
    TEEN: { alone: '🚪', recog: '⭐', worry: '💭' },
  };
})();
