/* =========================================================
 *  ☕ 수다 떨기 — 그 주민 본인 이야기 · 사소한 이야기로 친해지기
 *   · 「이야기하기」 맨 위에 [☕ ○○랑 수다 떨기] → 주제 7가지
 *   · 주제마다 주민 한 명당 하루 1번 친밀도가 오름 (같은 날 또 물으면 "아까 얘기했잖아")
 *   · 수다로 알게 된 것(직업 · 집 · 좋아하는 것 · 입맛 · 성격)은 프로필에 바로 적힘 → FM.Know
 *
 *  🔒 FM.Know — 프로필 해금
 *   · 친밀도 단계: 0 처음 · 1 얼굴 익힘(15) · 2 친구(30) · 3 친한 친구(60) · 4 절친(85)
 *   · 연인 · 배우자 · 내 아이는 처음부터 다 보임
 *   · 수다로 직접 들은 정보는 단계와 상관없이 보임
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM, Soc = FM.Soc, Sim = FM.Sim, D = FM.D;
  if (!Soc || !Sim || !D) return;
  const P = 'P';
  const S = () => Sim.get();
  const day = () => Sim.time.day();
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const sty = (v, t) => (FM.L && FM.L.sty ? FM.L.sty(v, t) : t);
  // 받침에 맞는 조사: {it}이(가) → 꽃이 / 간식이 / 차가
  const jong = w => { const c = (w || '').trim().slice(-1).charCodeAt(0); return c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 !== 0; };
  const josa = (t, w) => t.replace('{it}이(가)', w + (jong(w) ? '이' : '가')).replace('{it}은(는)', w + (jong(w) ? '은' : '는')).replace('{it}', w);
  const fpOf = v => (Soc.rel(v.id, P).friendship_point || 0);

  // ---------------------------------------------------------
  // 🔒 알게 된 것 · 해금 단계
  // ---------------------------------------------------------
  const TIER_FP = [0, 15, 30, 60, 85];
  const TIER_NAME = ['처음 만난 사이', '얼굴 익힌 이웃', '친구', '친한 친구', '절친'];
  const facts = v => { const st = S(); st.known = st.known || {}; return (st.known[v.id] = st.known[v.id] || {}); };
  function tier(v) {
    if (!v) return 0;
    if (Soc.partnerOf && Soc.partnerOf(v.id) === P) return 4;
    if (v.child && v.child.parents && v.child.parents.includes(P)) return 4;
    if (v.grownUp && v.grownUp.parents && v.grownUp.parents.includes(P)) return 4;
    const fp = fpOf(v);
    let t = 0; for (let i = 0; i < TIER_FP.length; i++) if (fp >= TIER_FP[i]) t = i;
    return t;
  }
  // 이 항목을 볼 수 있나? (단계 or 수다로 직접 들음)
  const can = (v, need, fact) => tier(v) >= need || !!(fact && facts(v)[fact]);
  // 잠긴 칸 표시
  const lockTxt = need => `🔒 ${TIER_NAME[need]}가 되면 알 수 있어요`;
  const lock = need => `<span class="kn-lock">${lockTxt(need)}</span>`;
  const keyKnown = (v, k) => tier(v) >= 2 || (facts(v).keys || []).includes(k);
  const likesKnown = v => tier(v) >= 2 ? v.giftLikes.slice() : (facts(v).likes || []).filter(x => v.giftLikes.includes(x));
  FM.Know = { tier, can, facts, lock, lockTxt, keyKnown, likesKnown, TIER_FP, TIER_NAME };

  // ---------------------------------------------------------
  // 대사 재료
  // ---------------------------------------------------------
  // 좋아하는 선물은 '종류' 이름(food · luxury …) — 한국어로
  const TAG = { flower: '꽃', plant: '화분', romance: '분위기 있는 것', poem: '시집', book: '책', food: '맛있는 음식', snack: '간식', music: '음악', sport: '운동용품', fashion: '예쁜 옷', science: '신기한 도구', fishing: '낚시 도구', plush: '인형', candle: '향초', crystal: '반짝이는 돌', game: '게임', art: '그림 도구', coffee: '커피', tea: '차', sweet: '단 것', drink: '음료', cute: '귀여운 것', party: '파티 용품', star: '별 모양 물건', craft: '만들기 재료', cook: '요리 재료', toy: '장난감', luxury: '고급스러운 물건', weird: '특이한 물건', nature: '자연에서 온 것', bug: '곤충', shell: '조개껍데기', jewel: '보석', perfume: '향수', cosmetic: '화장품', fruit: '과일', bread: '빵', dessert: '디저트', cake: '케이크', antique: '오래된 물건', vintage: '빈티지 물건', camera: '카메라', photo: '사진', letter: '편지', stationery: '문구', gadget: '전자기기', tool: '공구', plushie: '인형', wine: '와인', sea: '바다 물건', health: '건강식품', clean: '청소 도구', occult: '신비한 물건', gold: '금빛 물건', red: '빨간 것', sports: '운동용품', bag: '가방', hat: '모자', accessory: '액세서리', pet: '동물 용품', instrument: '악기', comic: '만화책', gaming: '게임', shoes: '신발', cooking: '요리 재료', spicy: '매운 음식', cheap: '싸고 실용적인 것', handmade: '손으로 만든 것', smart: '똑똑해 보이는 물건', retro: '레트로 물건', board: '보드게임', glass: '유리 공예품', ribbon: '리본', pastel: '파스텔색 물건', dark: '어두운 색 물건' };
  const itemName = id => { const it = (D.ITEMS || {})[id]; return it ? it.name : TAG[id] || id; };
  FM.Know.giftName = itemName;
  const jobName = v => ((Sim.JOB_NAMES || {})[v.job] || '').split(/\s+—\s+/)[0].replace(/\s*\(.*\)\s*/, '').trim() || null;
  const homeName = id => (FM.INTERIORS && FM.INTERIORS[id] ? FM.INTERIORS[id].name : null);

  // 안부 — 기분 3단계 × 성격
  const HOW = {
    good: {
      ROMANTIC: ['오늘 하늘 봤어? 구름이 꼭 리본 같더라', '좋은 일이 생길 것 같은 날이야'],
      ATHLETIC: ['아침에 한 바퀴 뛰고 왔더니 몸이 가벼워!', '컨디션 최고! 지금이라면 섬 두 바퀴도 가능해'],
      SCHOLARLY: ['오늘 재밌는 걸 하나 발견했어. 개미가 줄을 두 줄로 서더라', '생각이 잘 정리되는 날이야'],
      LAZY: ['아침에 먹은 빵이 진짜 맛있었어… 그걸로 오늘은 성공이야', '낮잠 한 번 잘 잤더니 세상이 다 예뻐 보여'],
      EXTROVERT: ['오늘 벌써 다섯 명이랑 인사했어! 너가 여섯 번째!', '기분 완전 좋아! 오늘 뭐 재밌는 거 없나?'],
      INTROVERT: ['…오늘은 조용해서 좋아', '좋아. 책이 잘 읽혀'],
      SNOB: ['나쁘지 않은 하루야. 홍차 온도가 딱 맞았거든', '오늘은 모든 게 제자리에 있어서 만족스러워'],
      CRANKY: ['…뭐, 나쁘진 않아. 별로 좋지도 않고', '오늘은 짜증 나는 일이 하나도 없었어. 신기하게'],
      ARTISTIC: ['오늘은 모든 게 파스텔색으로 보여!', '머릿속에서 노래가 계속 나와. 들어 볼래? …아니 농담'],
      ANXIOUS: ['오, 오늘은 아무 일도 안 일어났어! 그게 제일 좋아', '괜찮은 날이야… 아직까진'],
    },
    ok: {
      ROMANTIC: ['그냥저냥이야. 그래도 너 보니까 조금 나아졌어', '평범한 날. 평범한 것도 좋지만'],
      ATHLETIC: ['그럭저럭! 땀 좀 흘리면 나아질 거야', '보통이야. 몸이 좀 근질근질해'],
      SCHOLARLY: ['평범해. 오늘 읽은 책은 반쯤 재밌었어', '그럭저럭. 궁금한 게 하나 생겼는데 아직 못 풀었어'],
      LAZY: ['졸려… 근데 원래 늘 졸려', '배가 살짝 고픈 거 빼면 괜찮아'],
      EXTROVERT: ['오늘은 좀 심심해! 무슨 소식 없어?', '그냥 그래. 누가 파티라도 열었으면'],
      INTROVERT: ['…그냥, 평소랑 같아', '나쁘지 않아. 조용히 지나가는 중'],
      SNOB: ['평범한 하루지. 평범함도 품위 있게 보내야 하지만', '그럭저럭이야. 날씨가 조금 아쉬워'],
      CRANKY: ['그걸 왜 물어. …그냥 그래', '보통. 됐지?'],
      ARTISTIC: ['오늘은 회색 하루야. 회색에도 여러 가지가 있지만', '음… 영감이 잠깐 산책 나갔어'],
      ANXIOUS: ['괜찮은 것 같아…? 아마도?', '그냥 그래. 가스 불 끄고 나왔는지만 계속 생각나'],
    },
    bad: {
      ROMANTIC: ['오늘은 마음이 좀 축축해', '…괜히 쓸쓸한 날이 있잖아. 오늘이 그래'],
      ATHLETIC: ['오늘은 기운이 하나도 없어. 나답지 않지?', '몸이 무거워… 어제 너무 달렸나'],
      SCHOLARLY: ['머리가 안 돌아가. 같은 줄만 다섯 번 읽었어', '오늘은 아무것도 궁금하지가 않아. 이상하지'],
      LAZY: ['배고프고 졸리고… 둘 다 해결이 안 돼', '오늘은 이불 밖이 너무 위험해'],
      EXTROVERT: ['오늘은 아무도 나랑 안 놀아 줘…', '기분이 좀 가라앉았어. 그래도 너 보니까 낫다'],
      INTROVERT: ['…오늘은 좀 혼자 있고 싶어', '사람이 많아서 지쳤어'],
      SNOB: ['오늘은 모든 게 엉망이야. 넥타이까지 비뚤어졌어', '…말하고 싶지 않은 날이야'],
      CRANKY: ['건드리지 마. 오늘 기분 별로야', '…알면서 묻냐'],
      ARTISTIC: ['오늘은 물감이 다 말라 버린 기분이야', '세상이 흑백이야. 진짜로'],
      ANXIOUS: ['오, 오늘은 다 잘못될 것 같아…', '심장이 계속 두근거려. 나쁜 쪽으로'],
    },
  };
  // 밥 — 출연진은 대본(eat), 나머지는 성격
  const EAT = {
    ROMANTIC: ['오늘 점심은 창가 자리에서 먹었어. 맛은… 분위기 맛?', '디저트는 꼭 예쁜 접시에 먹어야 해'],
    ATHLETIC: ['닭가슴살에 고구마! 근데 사실 떡볶이가 먹고 싶어', '밥은 두 공기가 기본이지'],
    SCHOLARLY: ['밥 먹으면서 책 읽다가 국을 쏟았어', '먹는 순서를 바꾸면 맛이 달라지는지 실험 중이야'],
    LAZY: ['방금 먹었는데 벌써 다음 끼니가 기대돼', '오늘 간식만 세 번 먹었어. 비밀이야'],
    EXTROVERT: ['점심은 무조건 여럿이 먹어야 맛있어. 다음엔 같이 먹자!', '포장마차 이모네 어묵 먹어 봤어? 꼭 먹어 봐!'],
    INTROVERT: ['…혼자 조용히 먹었어. 그게 제일 맛있어', '도시락 싸 왔어. 아무도 없는 벤치에서 먹을 거야'],
    SNOB: ['식사는 코스로 해야 제맛이지. 섬에선 쉽지 않지만', '빵은 반드시 손으로 뜯어 먹어야 해. 그게 예의야'],
    CRANKY: ['대충 먹었어. 컵라면. …왜, 맛있거든', '밥? 먹었어. 그건 왜 궁금한데'],
    ARTISTIC: ['오늘은 노란 음식만 먹는 날이야. 계란, 바나나, 카레!', '음식 색깔 맞춰서 먹으면 더 맛있어'],
    ANXIOUS: ['유통기한 세 번 확인하고 먹었어…', '새로운 메뉴는 무서워서 늘 먹던 걸로 시켰어'],
  };
  // 좋아하는 것
  const LIKE = [
    '요즘은 {it}에 빠져 있어. 보기만 해도 기분이 좋아져',
    '{it} 좋아해. 누가 주면 하루 종일 웃고 다닐걸',
    '사실… {it}이(가) 제일 좋아. 아무한테도 말 안 했는데',
    '{it}! 이건 진짜 못 참아',
  ];
  const DISLIKE = ['…{it}은(는) 좀 별로야. 받으면 표정 관리가 안 돼', '{it}? 으, 그건 좀…'];
  // 일
  const WORK = {
    DILIGENT: ['{job} 일은 재밌어. 할 일 목록 지우는 맛에 살아', '오늘 할 일 벌써 다 끝냈어!'],
    SLOTH: ['{job}… 일은 내일의 내가 할 거야', '일? 출근은 했어. 그게 중요하지'],
    CURIOUS: ['{job} 일 하면 매일 새로운 사람을 봐서 좋아', '일하다 보면 궁금한 게 자꾸 생겨'],
    HOMEBODY: ['{job} 일 끝나면 바로 집이야. 집이 최고야', '일은 괜찮은데 퇴근이 제일 좋아'],
    WANDERER: ['{job} 일 하다가도 자꾸 바다 쪽으로 걸어가게 돼', '한자리에 오래 있는 건 좀 답답해'],
    BUSYBODY: ['{job} 일 하면서 섬 소식은 다 듣지! 궁금한 거 있어?', '일보다 손님들 얘기가 더 재밌어'],
    NIGHT_OWL: ['{job} 일은 오후부터가 진짜야. 아침엔 내가 아니야', '밤에 일이 제일 잘 돼'],
    EARLY_BIRD: ['{job} 일은 아침 일찍 시작해야 제맛이지', '해 뜨기 전에 하루 준비 끝!'],
  };
  const NOJOB = ['일? 지금은 쉬는 중이야. 섬 구경이 내 일이지', '아직 일은 안 해. 뭘 하면 좋을까?'];
  const HOME = ['나는 {home}에 살아. 놀러 와도 돼… 미리 말만 해 줘', '집은 {home}이야. 창문으로 보는 풍경이 좋아'];
  // 너는 어떤 사람이야? — 성격 하나씩 털어놓기 (L1 → L3 → L2 → L4)
  const SELF_ORDER = [['L1', 8], ['L3', 18], ['L2', 28], ['L4', 40]];
  const SELF = {
    ROMANTIC: '나는 분위기에 약해. 노을이나 꽃 같은 거 보면 마음이 몽글몽글해져', ATHLETIC: '몸 움직이는 게 제일 좋아. 가만히 있으면 오히려 피곤해',
    SCHOLARLY: '궁금한 게 생기면 끝까지 알아내야 해. 그래서 밤을 자주 새', LAZY: '맛있는 거 먹고 푹 자는 게 인생의 전부 아닐까?',
    EXTROVERT: '사람 만나는 게 좋아! 혼자 있으면 시들시들해져', INTROVERT: '…혼자 있는 시간이 꼭 필요해. 너랑 있는 건 괜찮지만',
    SNOB: '예의랑 품위는 포기 못 해. 좋은 건 좋은 거니까', CRANKY: '나 원래 말투가 이래. 속은… 아니 됐어',
    ARTISTIC: '남들이랑 똑같은 건 재미없어. 내 방식대로 사는 게 좋아', ANXIOUS: '걱정이 좀 많아. 괜찮다고 말해 주면 진짜 괜찮아져',
    DILIGENT: '해야 할 일은 미루지 않아. 미루면 잠이 안 와', SLOTH: '서두를 필요 있나? 천천히 가도 다 도착해',
    CURIOUS: '새로운 건 일단 만져 봐야 해. 그래서 자주 혼나', HOMEBODY: '집이 제일 좋아. 이불은 세상에서 제일 안전한 곳이야',
    WANDERER: '한곳에 오래 있으면 발이 근질거려. 섬 구석구석 다 가 봤어', BUSYBODY: '남 일에 관심이 많아. 오지랖이라고들 하는데… 걱정돼서 그래',
    NIGHT_OWL: '밤이 좋아. 다들 잘 때 깨어 있으면 세상이 내 거 같아', EARLY_BIRD: '아침형이야. 해 뜨는 거 보면서 하루 시작하는 게 좋아',
    WARM: '친구가 힘들어하면 그냥 못 지나쳐. 따뜻한 차라도 타 줘야 해', FORMAL: '선은 지키는 편이야. 대신 한번 믿으면 끝까지 믿어',
    CYNICAL: '좋은 말은 잘 못 해. 그래도 진심 없는 말은 안 해', CUTE: '귀여운 게 좋아! 나도 귀엽다는 말 듣는 거 좋아해',
    PRANKSTER: '장난치는 게 좋아. 웃는 얼굴 보려고 하는 거야, 진짜로', DREAMY: '자주 멍하니 있어. 머릿속에선 엄청 바쁜데',
    PASSIONATE: '하나에 빠지면 끝까지 가. 반만 하는 건 못 해', SHY: '처음엔 말을 잘 못 해. …지금도 조금 떨려',
    GARDEN: '흙 만지는 게 좋아. 꽃이 피는 걸 보면 다 보상받는 기분이야', FOOD: '맛집 지도가 머릿속에 다 있어. 물어보면 알려 줄게',
    STUDY: '책 읽는 게 제일 좋아. 도서관이 두 번째 집이야', FISHING: '낚싯대 드리우고 기다리는 시간이 좋아. 안 잡혀도 괜찮아',
    FASHION: '옷 고르는 데 한 시간은 기본이야. 오늘 옷 어때?', MUSIC: '음악 없인 못 살아. 걸을 때도 머릿속에서 노래가 나와',
    GOSSIP: '연애 얘기 좋아해! 누가 누굴 좋아하는지 다 알고 싶어', CLEAN: '깨끗한 게 좋아. 정리된 방을 보면 마음이 편해져',
    OCCULT: '운세나 별자리 믿는 편이야. 오늘 네 운세도 봐 줄까?', FITNESS: '운동기구 앞에 서면 설레. 이상하지?',
  };
  // 날씨
  const WEATHER = {
    sunny: ['날씨 진짜 좋다. 이런 날은 밖에 있어야 해', '햇볕이 따끈따끈해. 고양이처럼 누워 있고 싶어'],
    rain: ['비 오는 소리 좋지 않아? 창가에 앉아 있고 싶어', '우산 챙겼어? 나는 까먹었어…'],
    snow: ['눈이다! 눈사람 만들 사람?', '발자국 남기면서 걷는 거 좋아'],
    cloudy: ['구름이 잔뜩이네. 비 올까?', '흐린 날은 이상하게 차분해져'],
  };

  // ---------------------------------------------------------
  // 주제
  // ---------------------------------------------------------
  const TOPICS = [
    { k: 'how', label: '🙋 오늘 어때?', sub: '안부 묻기', fp: 1.5 },
    { k: 'eat', label: '🍙 밥은 먹었어?', sub: '입맛 알기', fp: 1 },
    { k: 'like', label: '🎁 요즘 뭐 좋아해?', sub: '취향 알기', fp: 1.5 },
    { k: 'work', label: '💼 요즘 뭐 하고 지내?', sub: '일 · 사는 곳', fp: 1 },
    { k: 'self', label: '🔑 너는 어떤 사람이야?', sub: '성격 알기 · 친할수록 더', fp: 2 },
    { k: 'weather', label: '🌤️ 날씨 얘기', sub: '가볍게', fp: 0.7 },
    { k: 'any', label: '💭 아무 얘기나 하자', sub: '요즘 생각 · 관심사', fp: 0.7 },
    { k: 'praise', label: '😊 칭찬하기', sub: '기분 좋게 해 주기', fp: 1 },
  ];
  const used = v => { const st = S(); st.smallTalk = st.smallTalk || {}; const x = st.smallTalk[v.id]; if (!x || x.d !== day()) st.smallTalk[v.id] = { d: day(), k: {} }; return st.smallTalk[v.id].k; };
  const left = v => { const u = used(v); return TOPICS.filter(t => !u[t.k]).length; };

  function menu(v) {
    const u = used(v);
    return TOPICS.map(t => ({ id: 'stDo', arg: t.k, label: t.label, sub: t.sub + (u[t.k] ? '' : ' · 오늘 첫 얘기 ♥') }))
      .concat([{ id: 'chat', label: '↩️ 돌아가기', arg: 'back' }]);
  }

  const moodKey = v => { const m = v.mood == null ? 60 - (v.stress || 0) * 0.4 : v.mood; return (v.depression || 0) > 60 || m < 35 ? 'bad' : m >= 65 ? 'good' : 'ok'; };

  function talk(v, k) {
    const f = facts(v), L1 = v.keys.L1, t = tier(v);
    switch (k) {
      case 'how': {
        f.mood = day();
        const mk = moodKey(v), line = pick((HOW[mk][L1]) || HOW[mk].ROMANTIC);
        const act = v.act && v.act.name ? `(${v.act.name} 중이었다)` : '';
        return { text: sty(v, line), note: act };
      }
      case 'eat': {
        f.food = true;
        const E = FM.D2DATA && v.castId && FM.D2DATA[v.castId] && FM.D2DATA[v.castId].eat;
        if (E && E.length >= 2) return { text: sty(v, E[1]), note: `(${E[0]})` };
        return { text: sty(v, pick(EAT[L1] || EAT.LAZY)) };
      }
      case 'like': {
        const L = v.giftLikes || [], known = f.likes = f.likes || [];
        const next = L.find(x => !known.includes(x));
        if (next) { known.push(next); return { text: sty(v, josa(pick(LIKE), itemName(next))), learn: `🎁 좋아하는 것: ${itemName(next)}` }; }
        const dl = (v.giftDislikes || [])[0];
        if (dl && !f.dislike && t >= 1) { f.dislike = true; return { text: sty(v, josa(pick(DISLIKE), itemName(dl))), learn: `🙅 싫어하는 것: ${itemName(dl)}` }; }
        const again = known.length ? itemName(pick(known)) : null;   // 다 말했으면 아는 것 중 하나로 다시 수다
        return { text: sty(v, again ? josa(pick(['역시 {it}이(가) 최고야. 볼 때마다 좋아', '요즘도 {it} 생각뿐이야', '{it} 얘기하니까 또 갖고 싶다', '어제도 {it} 구경하다 시간 다 갔어']), again) : pick(['음… 요즘은 딱히 없어', '좋아하는 거? 너랑 얘기하는 거?'])) };
      }
      case 'work': {
        const j = jobName(v), first = !f.job;
        f.job = true;
        if (!first && !f.home && homeName(v.home)) { f.home = true; return { text: sty(v, pick(HOME).replace('{home}', homeName(v.home))), learn: `🏠 사는 곳: ${homeName(v.home)}` }; }
        const pool = j ? (WORK[v.keys.L2] || WORK.DILIGENT).map(s => s.replace('{job}', j)) : NOJOB;
        return { text: sty(v, pick(pool)), learn: first && j ? `💼 직업: ${j}` : null };
      }
      case 'self': {
        const ks = f.keys = f.keys || [], fp = fpOf(v);
        for (const [slot, need] of SELF_ORDER) {
          const key = v.keys[slot]; if (!key || ks.includes(key)) continue;
          if (fp < need && t < 2) return { text: sty(v, pick(['에이, 그런 건… 좀 더 친해지면 말해 줄게', '나에 대해? 음… 아직 비밀이야', '갑자기? …다음에, 다음에 얘기해 줄게'])), noFp: true, hint: `조금 더 친해지면 털어놓을 것 같아요 (친밀도 ${need})` };
          ks.push(key);
          const kw = D.kw(key) || {};
          let line = SELF[key];
          if (!line) { const tp = FM.L && FM.L.TOPIC && FM.L.TOPIC[key]; line = `다들 '${kw.name || '특이한'}' 스타일이라고 하더라. ` + (tp && tp.length ? pick(tp) : '…맞는 것 같기도 해'); }
          return { text: sty(v, line), learn: `🔑 성격: ${kw.icon || ''} ${kw.name || key}` };
        }
        return { text: sty(v, pick(['너는 이제 나를 거의 다 알잖아', '더 알고 싶어? …나머진 같이 지내면서 알게 될 거야'])) };
      }
      case 'any': {
        const pool = [];
        try { if (FM.L && FM.L.topic) pool.push(FM.L.topic(v)); } catch (e) { /* */ }
        const tp = FM.L && FM.L.TOPIC; for (const k of [v.keys.L1, v.keys.L4, v.keys.L3]) if (tp && tp[k]) pool.push(...tp[k].map(x => sty(v, x)));
        try { if (FM.Sim.thought) pool.push(sty(v, FM.Sim.thought(v))); } catch (e) { /* */ }
        return { text: pool.length ? pick(pool) : sty(v, '음… 그냥 이렇게 얘기하는 것도 좋다') };
      }
      case 'weather': {
        const w = (S().weather && S().weather.type) || 'sunny';
        return { text: sty(v, pick(WEATHER[w] || WEATHER.sunny)) };
      }
    }
    return null;
  }

  // ---------------------------------------------------------
  // 대화 연결
  // ---------------------------------------------------------
  const oChoose = Soc.playerChoose;
  Soc.playerChoose = function (v, id, arg) {
    if (v && !v.child && id === 'stMenu') {
      return { text: sty(v, pick(['응! 무슨 얘기 할까?', '수다? 좋아!', '뭐가 궁금해?'])), options: menu(v) };
    }
    if (v && !v.child && id === 'stDo') {
      const T = TOPICS.find(t => t.k === arg), u = used(v);
      if (!T) return { text: '…', options: menu(v) };
      let r;
      if (arg === 'praise') {
        const pr = u.praise ? null : oChoose.call(this, v, 'praise');   // 칭찬 효과(자신감 · 친밀도)는 하루 한 번, 대답은 언제든
        r = { text: (pr && pr.text) || sty(v, pick(['헤헤… 또? 쑥스럽게', '오늘 칭찬 너무 많이 듣는다!', '진짜? …듣기 좋은 말이네', '너도 오늘 멋져'])), noFp: true };   // 칭찬은 원래 칭찬 처리(+1)를 그대로 씀
      } else r = talk(v, arg);
      if (!r) return { text: '…', options: menu(v) };
      // 횟수 제한 없음 — 주제마다 그날 첫 얘기는 크게, 그 뒤로는 조금씩 (하루 덤 3까지)
      if (!r.noFp) {
        if (!u[arg]) { u[arg] = true; Soc.addFriend(v.id, P, T.fp, T.fp / 2, '수다'); }
        else if ((u._extra || 0) < 3) { u._extra = (u._extra || 0) + 0.25; Soc.addFriend(v.id, P, 0.25, 0.1, '수다'); }
      } else if (arg === 'praise') u[arg] = true;
      if (r.learn && FM.UI && FM.UI.toast) FM.UI.toast(`📒 알게 됐어요 — ${r.learn}`);
      else if (r.hint && FM.UI && FM.UI.toast) FM.UI.toast(`💭 ${r.hint}`);
      if (Sim.emote && !r.noFp) Sim.emote(v, pick(['😊', '🎵', '💬', '☺️']));
      return { text: (r.note ? r.note + '\n' : '') + r.text, options: menu(v) };
    }
    const res = oChoose.apply(this, arguments);
    // 「이야기하기」 메뉴 맨 위에 수다 떨기
    try {
      if (v && !v.child && (id === 'chat' || id === 'tmOthers') && res && Array.isArray(res.options) && !res.options.some(o => o.id === 'stMenu')) {
        const n = left(v);
        res.options.unshift({ id: 'stMenu', label: `☕ ${v.name}랑 수다 떨기`, sub: n ? `${v.name} 이야기 듣기 · 오늘 첫 얘기 ${n}개 ♥` : `${v.name} 이야기 듣기 · 언제든 계속` });
      }
    } catch (e) { /* */ }
    return res;
  };
})();
