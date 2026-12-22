// =========================================================
// 직원(NPC) 외형 고정 — 직업에 맞는 옷 · 머리 · 나이대
//  예전에는 동물 외형을 사람으로 바꿀 때 해시로 머리 · 성별이 정해져서 직업과 안 맞았음
//  여기서 한 사람씩 직접 정해 두고, 새 게임 · 불러오기 · 직원 추가 때마다 다시 덮어씀
// =========================================================
(function () {
  const FM = window.FM, ISLE = window.ISLE, Sim = FM.Sim;
  if (!Sim || !FM.Ev || !ISLE || !ISLE.normalizeLook) return;
  const SK = { fair: 0xffdcc4, light: 0xffd2b4, warm: 0xf2bc94, tan: 0xe0a478, brown: 0xc4855a, deep: 0x9a6440 };
  const HR = { black: 0x1f1f26, dark: 0x2b201c, brown: 0x5a3a2a, choco: 0x7a4a30, light: 0xb07a4a, gray: 0x9a9aa0, silver: 0xcfcfd2, white: 0xe8e8ea, wine: 0x6a2a3a, pink: 0xd87a9a, navy: 0x2a2a4a };
  const WHITE = 0xffffff, BLACK = 0x1a1a22;
  // g: 성별, s: 피부, h: [머리색, 머리모양], e: [눈 모양, 눈빛], o: 옷
  function P(g, s, h, e, o) {
    const f = g === 'F';
    return Object.assign({
      species: 'human', gender: g, skin: SK[s] || s, hair: HR[h[0]] || h[0], hairStyle: h[1],
      eyeKit: e[0], eyes: e[2] || 'dot', eyeColor: e[1] || 0x3a2a20, lashes: f, brows: e[3] || 'thin', mouth: e[4] || 'smile', blush: 0xff9a88, marking: 'none',
      pattern: 'plain', bottom: f ? 'skirt' : 'pants', pants: 0x3a4258, shoes: 0x4a3a30, shoeType: f ? 'loafer' : 'loafer',
      hat: 'none', hatColor: WHITE, glasses: 'none', glassesColor: 0x3a3a3a, acc: 'none', accColor: 0xd8b040, height: 1, width: 1,
    }, o);
  }
  const LOOKS = {
    // ---- 관공서 · 회사 ----
    s_boss: P('M', 'warm', ['gray', 'slick'], ['sharp', 0x3a2a20, 'smug', 'thick'], { top: 'vest', shirt: 0x2f3b4e, shirt2: WHITE, pants: 0x2f3b4e, acc: 'tie', accColor: 0xb03030, glasses: 'square', width: 1.12 }),
    s_clerk: P('F', 'light', ['black', 'bobbang'], ['droopy', 0x3a2a20, 'dot', 'worried'], { top: 'cardigan', shirt: 0x8aa0c8, shirt2: WHITE, bottom: 'pants', pants: 0x3a4a6a, glasses: 'round' }),
    s_judge: P('M', 'fair', ['silver', 'sideswept'], ['sharp', 0x2b201c, 'dot', 'thick', 'flat'], { top: 'coat', shirt: 0x1e1e26, shirt2: WHITE, pants: BLACK, glasses: 'square', height: 1.04 }),
    // ---- 병원 ----
    s_doctor: P('M', 'light', ['dark', 'centerpart'], ['calm', 0x3a2a20], { top: 'coat', shirt: WHITE, shirt2: 0x8fe3c0, pants: 0x4a5a6a, glasses: 'round', acc: 'pendant', accColor: 0x6a7a8a }),
    s_nurse1: P('F', 'fair', ['brown', 'bun'], ['round', 0x4a3020], { top: 'dress', shirt: 0xffd6e4, shirt2: WHITE, hat: 'headband', hatColor: WHITE, shoes: WHITE }),
    s_nurse2: P('F', 'light', ['dark', 'pony'], ['droopy', 0x3a2a20], { top: 'dress', shirt: 0xcfe8ff, shirt2: WHITE, hat: 'headband', hatColor: WHITE, shoes: WHITE }),
    // ---- 가게 ----
    s_barista: P('F', 'light', ['choco', 'pony'], ['round', 0x4a3020], { top: 'apron', shirt: 0x8a5a3b, shirt2: 0xfff4e6, bottom: 'pants', pants: 0x2a2a30 }),
    s_stylist: P('F', 'fair', ['pink', 'longwave'], ['sharp', 0x6a3a5a, 'dot', 'thin'], { top: 'jacket', shirt: 0xff8fb1, shirt2: WHITE, bottom: 'pleats', pants: BLACK, acc: 'earring', accColor: 0xf2c94c, shoeType: 'boots' }),
    s_grocer: P('F', 'warm', ['dark', 'lowbun'], ['round', 0x3a2a20], { top: 'apron', shirt: 0x2e5a4a, shirt2: 0xfbf6ec, bottom: 'pants', pants: 0x5a4a3a, width: 1.06 }),
    s_clerk2: P('M', 'light', ['light', 'shaggy'], ['sleepy', 0x3a2a20, 'sleepy'], { top: 'vest', shirt: 0x7ad0a0, shirt2: WHITE, bottom: 'pants', pants: 0x3a4258, shoeType: 'sneaker' }),
    s_tea: P('F', 'warm', ['silver', 'lowbun'], ['calm', 0x3a2a20, 'happy'], { top: 'kimono', shirt: 0x7a5a8a, shirt2: 0xe8dcc8, bottom: 'longskirt', pants: 0x5a4a6a }),
    s_pocha: P('F', 'tan', ['dark', 'curlybob'], ['round', 0x3a2a20, 'happy', 'thick', 'grin'], { top: 'apron', shirt: 0xff6f61, shirt2: 0xfff0e0, bottom: 'pants', pants: 0x4a3a3a, width: 1.12 }),
    s_pharm: null,   // 이미 사람 외형으로 정해져 있음
    // ---- 식당 · 바 ----
    s_chef: P('M', 'warm', ['black', 'buzz'], ['sharp', 0x2b201c, 'dot', 'thick', 'flat'], { top: 'apron', shirt: WHITE, shirt2: 0x2a3a5a, acc: 'mustache' }),
    s_sushi_w: P('F', 'fair', ['dark', 'pony'], ['round', 0x3a2a20], { top: 'kimono', shirt: 0x2a4a8a, shirt2: WHITE, bottom: 'pants', pants: 0x2a2a3a }),
    s_pub: P('M', 'tan', ['black', 'boyshort'], ['round', 0x2b201c, 'happy', 'thick', 'grin'], { top: 'apron', shirt: 0xc0392b, shirt2: WHITE, acc: 'mustache', width: 1.18 }),
    s_pub_w: P('F', 'light', ['black', 'odango'], ['sharp', 0x2b201c], { top: 'dress', shirt: 0xd8282a, shirt2: 0xf4d040, acc: 'earring', accColor: 0xf4d040 }),
    s_dj: P('M', 'light', ['black', 'manbun'], ['sharp', 0x3a2a20, 'smug'], { top: 'vest', shirt: 0x5a1a2a, shirt2: WHITE, pants: BLACK, acc: 'tie', accColor: BLACK }),
    s_waiter: P('M', 'fair', ['dark', 'sideswept'], ['calm', 0x3a2a20], { top: 'vest', shirt: BLACK, shirt2: WHITE, pants: BLACK, acc: 'bowtie', accColor: BLACK }),
    // ---- 학교 · 도서관 · 그 밖의 시설 ----
    s_teacher: P('F', 'light', ['brown', 'halfup'], ['droopy', 0x4a3020], { top: 'cardigan', shirt: 0x5fb070, shirt2: WHITE, bottom: 'longskirt', pants: 0xe8dcc8, glasses: 'round' }),
    s_librarian: null,
    s_astro: null,
    s_photo: P('M', 'warm', ['brown', 'wavyshort'], ['round', 0x3a2a20, 'happy'], { top: 'knitvest', shirt: 0x8a6a4a, shirt2: WHITE, hat: 'beret', hatColor: 0x2f4b6e, acc: 'camera', glasses: 'round' }),
    s_carpenter: P('M', 'tan', ['dark', 'tiedlong'], ['sharp', 0x2b201c, 'dot', 'thick'], { top: 'overalls', shirt: 0x4a6a9a, shirt2: 0xe8dcc8, hat: 'bandana', hatColor: 0xd8b070, shoeType: 'boots', width: 1.1 }),
    s_arcade: P('M', 'light', ['navy', 'spiky'], ['round', 0x3a4a8a, 'wink'], { top: 'varsity', shirt: 0xff6ab8, shirt2: 0x4ae0ff, bottom: 'jeans', pants: 0x4a5a8a, hat: 'cap', hatColor: 0x4ae0ff, acc: 'neckphones', shoeType: 'sneaker' }),
    s_onsen: P('F', 'fair', ['black', 'lowbun'], ['calm', 0x2b201c], { top: 'kimono', shirt: 0x3a4a8a, shirt2: WHITE, bottom: 'longskirt', pants: 0x3a4a8a, hat: 'hairclip', hatColor: 0xd83a3a }),
    s_priest: P('M', 'fair', ['gray', 'sideswept'], ['calm', 0x3a2a20, 'dot', 'thin'], { top: 'coat', shirt: BLACK, shirt2: WHITE, pants: BLACK, acc: 'pendant', accColor: 0xd8b040 }),
    // ---- 섬 바깥 ----
    s_captain: P('M', 'tan', ['silver', 'boyshort'], ['round', 0x3a2a20, 'happy', 'thick', 'grin'], { top: 'uniform', shirt: 0x2f4b6e, shirt2: WHITE, pants: 0x2f4b6e, hat: 'captain', hatColor: WHITE, acc: 'mustache', shoeType: 'boots' }),
    s_farmer: P('M', 'brown', ['white', 'grandpa'], ['sleepy', 0x3a2a20, 'happy', 'thick'], { top: 'overalls', shirt: 0x5a7ab0, shirt2: 0xf4e0b0, hat: 'straw', hatColor: 0xe8c060, acc: 'mustache', shoeType: 'boots' }),
    s_bait: P('M', 'brown', ['choco', 'boyshort'], ['round', 0x2b201c, 'dot', 'thick', 'grin'], { top: 'jacket', shirt: 0x6a7a4a, shirt2: WHITE, bottom: 'shorts', pants: 0x5a6a7a, hat: 'bucket', hatColor: 0x7a8a5a, shoeType: 'boots' }),
  };
  // 마츠리 노점 상인: 노점 색 핫피 + 흰 머리띠, 사람마다 다른 얼굴
  const YATAI = {
    goldfish: ['F', 'fair', ['brown', 'sidepony'], ['round']], takoyaki: ['M', 'tan', ['black', 'buzz'], ['round', 0x2b201c, 'happy', 'thick', 'grin'], { width: 1.12 }],
    cotton: ['F', 'light', ['light', 'curlybob'], ['droopy']], yakisoba: ['M', 'warm', ['dark', 'spiky'], ['sharp', 0x2b201c, 'dot', 'thick', 'grin']],
    shooting: ['M', 'light', ['black', 'slick'], ['sharp', 0x2b201c, 'smug']], kakigori: ['F', 'fair', ['dark', 'bobbang'], ['round', 0x4a3020]],
    ringo: ['F', 'warm', ['choco', 'braids'], ['round']], omen: ['M', 'fair', ['wine', 'manbun'], ['calm', 0x3a2a20, 'smug']],
  };
  function lookFor(s) {
    if (LOOKS[s.id] !== undefined) return LOOKS[s.id];
    const m = /^s_yatai_(\w+)$/.exec(s.id);
    if (m && YATAI[m[1]]) { const [g, sk, h, e, o] = YATAI[m[1]]; const c = (s.look && s.look.shirt) || 0xd8282a; return P(g, sk, h, e, Object.assign(g === 'F' ? { top: 'kimono', shirt: c, shirt2: WHITE, bottom: 'longskirt', pants: c } : { top: 'jacket', shirt: c, shirt2: WHITE, bottom: 'pants', pants: 0x2a2a3a, hat: ['takoyaki', 'yakisoba'].includes(m[1]) ? 'bandana' : 'none', hatColor: WHITE }, { shoeType: 'sneaker' }, o || {})); }   // 남자는 핫피(재킷), 여자는 유카타
    return null;
  }
  // 주민 직업과 겹치거나 해 주는 일이 없는 직원은 뺌 (가게 물건 · 기능은 주민이나 노점 · 다른 직원이 그대로 맡음)
  //  사진관(c10 · c27) · 공방 목공소(c17) · 오락실(c07 · c09) · 천문대(c03) · 선장(c26) · 텃밭(c06) · 스카이라운지(c19) · 학교(c39) · 반점(c36) · 타코야키 노점(c35)
  //  초밥집 점원(셰프가 있음)
  const REMOVE = ['s_photo', 's_carpenter', 's_arcade', 's_astro', 's_captain', 's_farmer', 's_waiter', 's_teacher', 's_pub', 's_pub_w', 's_sushi_w', 's_yatai_takoyaki'];
  function apply() {
    const E = FM.Ev; if (E.staff) for (let i = E.staff.length - 1; i >= 0; i--) if (REMOVE.includes(E.staff[i].id)) E.staff.splice(i, 1);   // 같은 배열을 다른 곳에서 들고 있을 수 있어 제자리에서 뺌
    for (const s of FM.Ev.staff || []) {
      if (s._lookFixed) continue;
      const L = lookFor(s);
      if (L) s.look = ISLE.normalizeLook(Object.assign({}, L));
      s._lookFixed = true;
    }
  }
  FM.StaffLook = { apply, LOOKS, lookFor };
  // 직원 목록이 새로 만들어지거나(새 게임 · 불러오기) 직원이 추가되면 다시 적용
  let acc = 0;
  const oTick = Sim.tick;
  Sim.tick = function (dt) { const r = oTick.apply(this, arguments); acc += dt || 0; if (acc > 0.5) { acc = 0; try { apply(); } catch (e) { /* */ } } return r; };
  const oLoad = Sim.load;
  if (oLoad) Sim.load = function () { const r = oLoad.apply(this, arguments); try { apply(); } catch (e) { /* */ } return r; };
  try { apply(); } catch (e) { /* */ }
})();
