// =========================================================
// 육아 v2 보완 — 앨범(메모 · 스티커 · 테두리 · 손도장 · 발도장 · 첫 그림 · 목소리 · 일기 · 가족사진 · 폰 사진 · 이모 사진)
//   · 첫 비밀 · 선물 · 반려동물(무지개다리) · 다락방 상자 · 우리 부모님은 원수래 · 몰래 하다 들킴
//   · 부부 상담 · 양육(부모가 떠나면) · 독립 후 일과 · 말버릇 · 인연 후보 · 본토 엽서 · 앨범 다시 보기 · 늦게 찾은 꿈
// =========================================================
(function () {
  'use strict';
  const FM = window.FM, Sim = FM.Sim, Soc = FM.Soc, KS = FM.Kids, KD = FM.KIDDATA;
  if (!KS || !KD) return;
  const P = 'P';
  const S = () => Sim.get();
  const pl = () => S().player;
  const day = () => Sim.time.day();
  const pick = a => a[(Math.random() * a.length) | 0];
  const chance = p => Math.random() < p;
  const key = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
  const byId = id => (id === P ? pl() : Sim.byId(id));
  const fpOf = (a, b) => ((S().rel[key(a, b)] || {}).friendship_point) || 0;
  const toast = t => FM.bus.emit('toast', t);
  const J = t => (FM.josa ? FM.josa(t) : t);
  const nm = id => (id === P ? pl().name || '나' : (byId(id) || {}).name || '누군가');
  const gOf = id => (id === P ? pl().gender || 'F' : (Soc.genderOf ? Soc.genderOf(id) : 'F'));
  const role = id => (gOf(id) === 'M' ? '아빠' : '엄마');
  const end = (title, line) => ({ outcome: 'next', endText: [title, line] });
  const narr = (text, icon, shot) => ({ narr: text, who: '내레이션', icon: icon || '🧸', shot: shot ? [shot] : undefined });
  const say = (k, text, bubble) => (bubble ? { say: k, text, bubble } : { say: k, text });
  const byCast = c => S().villagers.find(v => v.castId === c && !v.gGone);
  const X = KS.X, album = KS.album;
  const kids = () => S().villagers.filter(v => v.child);
  const grown = () => S().villagers.filter(v => v.grownUp && v.grownUp.k2);
  const ageOf = K => day() - (K.child.birthDay != null ? K.child.birthDay : day());
  const stg = K => (K.child.stage === 'CHILD' && ageOf(K) >= KS.AGE.TEEN ? 'TEEN' : K.child.stage);
  const parentsOf = K => ((K.child || K.grownUp || {}).parents || []).filter(id => id === P || byId(id));
  const mine = K => parentsOf(K).includes(P) || (X(K) && X(K).guard === P);
  const myRole = () => role(P);
  const spouseOf = K => parentsOf(K).map(byId).find(v => v && v !== pl() && !v.gGone && !(v.status && v.status.hospital));
  const castOf = (K, extra) => { const c = { K }; if (parentsOf(K).includes(P)) c.P = pl(); const sp = spouseOf(K); if (sp) c.A = sp; return Object.assign(c, extra || {}); };
  const KK = (k, j) => k + (/[가-힣]$/.test(k) ? ((k.charCodeAt(k.length - 1) - 0xac00) % 28 ? j[0] : j[1]) : j[1]);
  const K2 = KS.K2 = {};

  // ---------------------------------------------------------
  // 앨범 칸 더하기 (사진 · 그림 · 목소리 · 도장)
  // ---------------------------------------------------------
  function add(K, e) {
    const x = X(K); if (!x) return null;
    if (e.t && x.album.some(a => a.t === e.t)) return null;
    const it = Object.assign({ d: K.child ? ageOf(K) : 15, day: day(), h: x.h, st: K.child ? stg(K) : 'TEEN' }, e);
    if (x.split && x.split.with) it.own = x.split.with;
    x.album.push(it);
    return it;
  }
  K2.add = add;
  // 사진은 작게 줄여서 아이 기록 안에 같이 저장 (사진 정리 때 지워지지 않게)
  function shrink(url, w, cb) {
    try {
      const im = new Image();
      im.onload = () => { try { const c = document.createElement('canvas'); const r = w / im.width; c.width = w; c.height = Math.round(im.height * r); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); cb(c.toDataURL('image/jpeg', 0.72)); } catch (e) { cb(url); } };
      im.onerror = () => cb(null);
      im.src = url;
    } catch (e) { cb(null); }
  }
  function photoOf(people, bg, cap, cb) {
    try {
      if (!FM.Photo || !FM.Photo.render) return cb(null);
      const url = FM.Photo.render(people, bg, cap);
      shrink(url, 180, cb);
    } catch (e) { console.error('kids2 photo', e); cb(null); }
  }
  // 크레용 그림 (첫 그림 — 아이가 그린 그대로)
  const CRAY = ['#e8574a', '#f2a93b', '#4a90d9', '#5bb36a', '#9b6fd1', '#e86fa6', '#6b4a2f'];
  function drawing(K) {
    try {
      const c = document.createElement('canvas'); c.width = 180; c.height = 130;
      const g = c.getContext('2d'); g.fillStyle = '#fffdf6'; g.fillRect(0, 0, 180, 130);
      const jit = (n) => (Math.random() - 0.5) * n;
      g.lineCap = 'round'; g.lineJoin = 'round';
      const line = (col, w, pts) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(a + jit(2), b + jit(2)) : g.moveTo(a, b))); g.stroke(); };
      // 해
      g.strokeStyle = '#f2a93b'; g.lineWidth = 3; g.beginPath(); g.arc(150, 24, 12, 0, 7); g.stroke();
      for (let i = 0; i < 8; i++) { const a = i * 0.785; line('#f2a93b', 2, [[150 + Math.cos(a) * 16, 24 + Math.sin(a) * 16], [150 + Math.cos(a) * 24, 24 + Math.sin(a) * 24]]); }
      // 땅
      line('#5bb36a', 4, [[4, 118], [60, 115], [120, 119], [176, 116]]);
      // 집
      const tal = Object.entries(X(K).tal).sort((a, b) => b[1] - a[1])[0][0];
      line('#6b4a2f', 3, [[14, 112], [14, 72], [56, 72], [56, 112], [14, 112]]);
      line('#e8574a', 3, [[10, 74], [35, 50], [60, 74]]);
      line('#4a90d9', 2, [[28, 112], [28, 94], [40, 94], [40, 112]]);
      // 가족 (부모 + 아이 + 두 번째 어른)
      const who = parentsOf(K).length + 1 + (KS.aunt(K) ? 1 : 0);
      for (let i = 0; i < who; i++) {
        const x = 74 + i * 24, small = i === who - 1 - (KS.aunt(K) ? 1 : 0), h = small ? 22 : 32, col = CRAY[(i * 3 + 1) % CRAY.length];
        g.strokeStyle = col; g.lineWidth = 2.5; g.beginPath(); g.arc(x, 112 - h - 7, small ? 5 : 7, 0, 7); g.stroke();
        line(col, 2.5, [[x, 112 - h], [x, 112 - h / 2.4]]);
        line(col, 2.5, [[x - 8, 112 - h * 0.75], [x + 8, 112 - h * 0.75]]);
        line(col, 2.5, [[x - 6, 112], [x, 112 - h / 2.4], [x + 6, 112]]);
      }
      // 재능에 따라 한 가지 더 (음표 · 공 · 꽃 …)
      g.font = '16px sans-serif';
      g.fillText({ art: '🖍️', music: '🎵', sport: '⚽', write: '✏️', craft: '🧁', nature: '🌼' }[tal] || '⭐', 112, 30);
      return c.toDataURL('image/jpeg', 0.8);
    } catch (e) { return null; }
  }
  // 손도장 · 발도장
  function print(K, foot) {
    try {
      const c = document.createElement('canvas'); c.width = 130; c.height = 130;
      const g = c.getContext('2d'); g.fillStyle = '#fffdf6'; g.fillRect(0, 0, 130, 130);
      const col = foot ? '#6aa7d8' : '#e8807a'; g.fillStyle = col; g.globalAlpha = 0.85;
      const s = K.child.stage === 'BABY' ? 0.75 : 1;
      g.translate(65, 70); g.scale(s, s);
      if (!foot) {
        g.beginPath(); g.ellipse(0, 12, 22, 26, 0, 0, 7); g.fill();
        [[-20, -16, -0.5], [-9, -30, -0.15], [4, -33, 0], [16, -28, 0.2], [28, -4, 0.9]].forEach(([x, y, r]) => { g.beginPath(); g.ellipse(x, y, 5.5, 11, r, 0, 7); g.fill(); });
      } else {
        g.beginPath(); g.ellipse(0, 10, 18, 34, 0, 0, 7); g.fill();
        [[-13, -30, 6], [-3, -35, 5], [6, -34, 4.4], [13, -30, 4], [18, -24, 3.6]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
      }
      return c.toDataURL('image/jpeg', 0.8);
    } catch (e) { return null; }
  }
  // 목소리 다시 듣기 (높은 아이 목소리로 한 글자씩)
  K2.voice = function (K, text) {
    try {
      const chs = String(text || '').replace(/[^가-힣a-zA-Z!?]/g, '').split('').slice(0, 10);
      chs.forEach((ch, i) => setTimeout(() => { try { if (FM.Voice && FM.Voice.blip) FM.Voice.blip(K, ch, 1.45); } catch (e) { /* */ } }, i * 150));
    } catch (e) { /* */ }
  };

  // ---------------------------------------------------------
  // 육아 선택지 더하기: 도장 · 가족사진 · 선물 · 반려동물
  // ---------------------------------------------------------
  const GIFT = { g1: ['🧸 곰 인형', '🎼 오르골', '⚽ 작은 공', '📖 그림책'], g2: ['✏️ 필통', '👟 새 운동화', '🖍️ 크레파스', '📓 일기장'] };
  const PETS = { dog: ['🐶', '강아지', ['콩이', '보리', '두부']], cat: ['🐱', '고양이', ['나비', '치즈', '모모']], ham: ['🐹', '햄스터', ['쿠키', '도토리', '밤톨']], turtle: ['🐢', '거북이', ['느림보', '바위', '초록이']] };
  const oOpts = Soc.talkOptions;
  Soc.talkOptions = function (v) {
    let O = oOpts.apply(this, arguments);
    try {
      if (!v || !v.child || !Array.isArray(O) || !mine(v)) return O;
      const x = X(v), s = stg(v), a = ageOf(v), add2 = [];
      if (s === 'BABY' && !x.seen.printH) add2.push({ id: 'kd2:printH', label: '🖐️ 손도장 찍기' });
      if (s === 'TODDLER' && !x.seen.printF) add2.push({ id: 'kd2:printF', label: '🦶 발도장 찍기' });
      if (!x.seen['fam_' + s]) add2.push({ id: 'kd2:fam', label: '📷 사진관에서 가족사진' });
      if (a >= 1 && a <= 2 && !x.mem.gift1) add2.push({ id: 'kd2:gift:g1', label: '🎂 첫 생일 선물' });
      if (a >= KS.AGE.CHILD && a <= KS.AGE.CHILD + 2 && !x.mem.gift2) add2.push({ id: 'kd2:gift:g2', label: '🎒 입학 선물' });
      if (x.petAsk && !x.pet) add2.push({ id: 'kd2:pet', label: '🐾 반려동물 들이기' });
      if (x.pet && !x.pet.dead) add2.push({ id: 'kd2:petcare', label: `${PETS[x.pet.kind][0]} ${x.pet.name} 같이 돌보기` });
      const bi = O.findIndex(o => o.id === 'bye');
      O.splice(bi < 0 ? O.length : bi, 0, ...add2);
    } catch (e) { console.error('kids2 opts', e); }
    return O;
  };
  const back = (K, text) => ({ text: J(text), options: Soc.talkOptions(K), close: false });
  const oChoose = Soc.playerChoose;
  Soc.playerChoose = function (v, id, arg) {
    try {
      if (v && v.child && typeof id === 'string' && id.startsWith('kd2:')) return choose(v, id.slice(4));
    } catch (e) { console.error('kids2 act', e); }
    const r = oChoose.apply(this, arguments);
    try { if (v && v.child && typeof id === 'string' && id.startsWith('kd:') && mine(v)) firsts(v, id.slice(3)); } catch (e) { console.error('kids2 firsts', e); }
    return r;
  };
  function choose(K, k) {
    const x = X(K);
    if (k === 'printH' || k === 'printF') {
      const f = k === 'printF'; x.seen[k] = day();
      add(K, { t: f ? '발도장' : '손도장', line: f ? `${KS.say(K, '간지러워!')}` : '꼬물꼬물 다섯 손가락', img: print(K, f), kind: 'print' });
      return back(K, f ? '(발바닥에 물감을 묻히자 깔깔 웃는다) …콩! 앨범에 발도장이 찍혔어요.' : '(작은 손을 꾹) …앨범에 손도장이 찍혔어요.');
    }
    if (k === 'fam') { x.seen['fam_' + stg(K)] = day(); KS.queue('famPhoto', K.id, true); FM.Cut.manual(() => KS.runQ(true)); return { text: '사진관으로 가요.', options: [], close: true }; }
    if (k.startsWith('gift:')) {
      const g = k.slice(5);
      return { text: J(g === 'g1' ? `${K.name}의 첫 생일. 뭘 줄까?` : `${K.name}이(가) 내일 입학해요. 뭘 줄까?`), options: GIFT[g].map((t, i) => ({ id: `kd2:give:${g}:${i}`, label: t })).concat([{ id: 'bye', label: '나중에' }]) };
    }
    if (k.startsWith('give:')) {
      const [, g, i] = k.split(':'); const t = GIFT[g][+i];
      x.mem[g === 'g1' ? 'gift1' : 'gift2'] = t.replace(/^\S+\s/, '');
      const tal = { '곰 인형': null, '오르골': 'music', '작은 공': 'sport', '그림책': 'write', '필통': 'write', '새 운동화': 'sport', '크레파스': 'art', '일기장': 'write' }[x.mem[g === 'g1' ? 'gift1' : 'gift2']];
      if (tal) x.tal[tal] += 3;
      add(K, { t: g === 'g1' ? '첫 생일 선물' : '입학 선물', line: t, kind: 'gift' });
      return back(K, g === 'g1' ? `(${t}을 꼭 끌어안고 놓지 않는다)` : `(${t}을 들고 거울 앞에서 한참 서 있다) …고마워.`);
    }
    if (k === 'pet') return { text: J(`${K.name}이(가) 눈을 반짝여요. 어떤 아이를 데려올까?`), options: Object.entries(PETS).map(([pk, p]) => ({ id: 'kd2:adopt:' + pk, label: `${p[0]} ${p[1]}` })).concat([{ id: 'bye', label: '조금만 더 생각해 보자' }]) };
    if (k.startsWith('adopt:')) {
      const pk = k.slice(6), p = PETS[pk];
      x.pet = { kind: pk, name: pick(p[2]), day: day(), care: 0 };
      x.tal.nature += 3;
      add(K, { t: `${p[1]} ${x.pet.name}`, line: '우리 집에 온 날', kind: 'pet' });
      return back(K, `${p[0]} ${x.pet.name}! (이름은 ${KK(K.name, ['이가', '가'])} 지었어요) …${KS.say(K, '내가 매일 밥 줄 거야!')}`);
    }
    if (k === 'petcare') {
      x.pet.care++; x.tal.nature += 1; x.act = day();
      return back(K, `${PETS[x.pet.kind][0]} (${x.pet.name}의 밥그릇을 같이 채운다) ${KS.say(K, pick(['얘 오늘 나 보고 웃었어!', '쉿, 자는 중이야.', '얘는 내가 제일 좋대.']))}`);
    }
    return back(K, '…');
  }
  // 첫 그림 · 첫 노래 · 첫 비밀 (처음 한 번)
  function firsts(K, k) {
    const x = X(K); if (!x) return;
    if (k === 'draw' && !x.seen.firstDraw) { x.seen.firstDraw = day(); add(K, { t: '첫 그림', line: '우리 집이래요', img: drawing(K), kind: 'draw' }); toast('🖍️ 앨범에 첫 그림이 들어갔어요'); }
    if ((k === 'sing' || (k === 'lullaby' && x.lullaby >= 3)) && !x.seen.firstSong && stg(K) !== 'BABY') { x.seen.firstSong = day(); add(K, { t: '첫 노래', line: '「랄라 랄라」', voice: '랄라랄라랄', kind: 'voice' }); }
    if (k === 'lullaby' && x.lullaby >= 3 && !x.seen.firstSong && stg(K) === 'BABY') x.songSoon = true;
    if (k === 'worry' && stg(K) === 'CHILD' && !x.seen.secret) { x.seen.secret = day(); KS.queue('secret', K.id, true); }
  }

  // ---------------------------------------------------------
  // 새 드라마
  // ---------------------------------------------------------
  const SECRET = { sun: '나 사실… 반장 선거 나가고 싶어. 근데 떨어지면 어떡해?', snail: '…학교 뒤에 아기 새 둥지가 있어. 아무한테도 말 안 했어.', cat: '…나 몰래 고양이 밥 주고 있어. 매일.', squirrel: '나 학교 뒷산에 비밀 기지 만들었어! 쉿!', puppy: '…친구가 울어서 내 간식 줬어. 근데 그거 엄마가 싸 준 거라서…' };
  // 부모의 옛 비밀 (비밀 연쇄 당사자)
  const ATTIC = {
    c19: ['낡은 장부', '숫자 옆에 빨간 줄이 잔뜩 그어져 있어요', '…그건, 갚느라 오래 걸린 빚이야. 다 갚았어.'],
    c32: ['녹음 테이프', '라벨에 날짜만 적혀 있어요', '…그 노래, 아무한테도 들려준 적 없어.'],
    c34: ['녹음 테이프', '「마지막 방송」이라고 적혀 있어요', '…그날 끝까지 못 한 말이 거기 들어 있어.'],
    c10: ['가족사진', '처음 보는 얼굴이 한 명 더 있어요', '…그 사람도 우리 가족이었어. 언젠가 얘기해 줄게.'],
    c13: ['오래된 무전기', '주파수가 한 칸에 고정돼 있어요', '…아직 대답이 안 온 채널이야.'],
    c26: ['국화 사진', '뒷면에 이름 하나가 적혀 있어요', '…매년 그날, 페리를 한 번 쉬는 이유야.'],
    c28: ['처방전 묶음', '같은 이름이 몇 년 동안 반복돼요', '…끝까지 못 고친 환자가 한 명 있었어.'],
    c31: ['주소록', '절반이 줄로 지워져 있어요', '…소식이 끊긴 사람들이야. 내가 끊은 것도 있고.'],
  };
  const EP = {
    secret(K) {
      const x = X(K), t = SECRET[x.tmp];
      return { cast: castOf(K), place: 'playground', sub: '첫 비밀', epLabel: '성장 · 첫 비밀', dkind: 'growth', theme: 'chain', bgm: 'calm', beats: [
        narr(J(`잠들기 전. ${K.name}이(가) 이불 속에서 손짓해요. 귀 좀 빌려 달래요.`), '🤫', 'wide'),
        say('K', KS.say(K, t), 'small'),
        say('K', '…아무한테도 말하면 안 돼. 약속.'),
        { choice: { id: 'c', title: '나는…', opts: [{ v: 'keep', label: '🤙 새끼손가락 걸고 약속' }, { v: 'share', label: J(`💬 ${spouseOf(K) ? nm(spouseOf(K).id) + '한테만' : '나중에 같이'} 얘기하자`) }] }, then: {
          keep: [say('K', '(손가락을 꼭 건다) …헤헤.')], share: [say('K', '…에이. 그럼 비밀이 아니잖아.', 'small')] } },
        end('🤫 첫 비밀', '둘만 아는 이야기가 하나 생겼어요.'),
      ], resolve: r => { const v = (r && r.c) || 'keep'; x.mem.secret = v; x.mem.secretT = t; if (v === 'keep') x.ps.warm += 3; else x.conf -= 1; add(K, { t: '첫 비밀', line: v === 'keep' ? '(비밀이라 적을 수 없음)' : '들켜 버린 비밀', kind: 'moment' }); } };
    },
    famPhoto(K) {
      const x = X(K), a = KS.aunt(K) && byId(KS.aunt(K));
      const cast = castOf(K); const pho = byCast('c10') || byCast('c27');
      if (pho && !Object.values(cast).includes(pho)) cast.B = pho;
      const s = stg(K), sib = kids().filter(o => o !== K && parentsOf(o).length && parentsOf(o).every(id => parentsOf(K).includes(id)));
      return { cast, place: 'photo', sub: '가족사진', epLabel: '앨범 · 가족사진', dkind: 'growth', theme: 'chain', bgm: 'calm', beats: [
        narr(J(`사진관. 배경 천을 고르는 동안 ${K.name}이(가) 소품 모자를 세 개째 써 봐요.`), '📷', 'wide'),
        cast.B ? say('B', '자, 다들 이쪽 봐요. 하나, 둘—') : { silence: 600 },
        a ? { choice: { id: 'c', title: '한 자리 더 비워 둘까요?', opts: [{ v: 'aunt', label: J(`🧡 ${a.name}도 부르자`) }, { v: 'us', label: '👪 우리끼리' }] }, then: {
          aunt: [narr(J(`${a.name}이(가) 뛰어 들어와 맨 끝에 섰어요.`), '🧡'), say('K', '(두 번째 어른 손도 잡는다)')], us: [say('K', s === 'TEEN' ? '…빨리 찍어. (그래도 끝까지 웃는다)' : '(가운데에서 활짝)')] } } : say('K', s === 'TEEN' ? '…빨리 찍어. (그래도 끝까지 웃는다)' : '(가운데에서 활짝)'),
        say('K', '…김치!', 'small'),
        end('📷 가족사진', J(`${{ BABY: '아기', TODDLER: '아장아장', CHILD: '어린이', TEEN: '사춘기' }[s]} ${K.name}과(와) 함께.`)),
      ], resolve: r => {
        const withA = r && r.c === 'aunt' && a;
        const ppl = parentsOf(K).filter(id => id === P || (byId(id) && !byId(id).gGone)).map(id => ({ id, expr: 'happy', pose: 'stand' }));
        ppl.splice(1, 0, { id: K.id, expr: 'laugh', pose: 'pose' }); sib.slice(0, 2).forEach(o => ppl.push({ id: o.id, expr: 'happy', pose: 'stand' }));
        if (withA) { ppl.push({ id: a.id, expr: 'laugh', pose: 'stand' }); x.care[a.id] = (x.care[a.id] || 0) + 2; Soc.addFriend(a.id, P, 4, 3, '가족사진'); }
        const t = `가족사진 · ${{ BABY: '아기', TODDLER: '유아', CHILD: '어린이', TEEN: '사춘기' }[s]}`;
        const it = add(K, { t, line: withA ? J(`${a.name}도 함께`) : '우리 가족', kind: 'photo' });
        const its = sib.map(o => add(o, { t, line: J(`${K.name}과(와) 같이`), kind: 'photo' })).filter(Boolean);
        photoOf(ppl, 'studio', t, url => { if (!url) return; if (it) it.img = url; its.forEach(e => { e.img = url; }); });
      } };
    },
    rainbow(K) {
      const x = X(K), p = x.pet, PK = PETS[p.kind], ian = byCast('c29');
      const cast = castOf(K); if (ian) cast.B = ian;
      const cry = { sun: '(처음으로, 소리 없이 운다)', snail: '(삽을 꼭 쥐고 아무 말도 안 한다)', cat: '…안 울어. (등을 돌린다)', squirrel: '…어제까지 뛰어다녔는데. 왜?', puppy: `${p.name}… 나 두고 가면 안 되는데…` }[x.tmp];
      return { cast, place: 'park', sub: '무지개다리', epLabel: '아이 · 특별편', dkind: 'growth', theme: 'chain', bgm: 'piano', beats: [
        { weather: 'cloud' },
        narr(J(`아침에 ${PK[0]} ${p.name}이(가) 일어나지 않았어요.`), '🌈', 'wide'),
        say('K', KS.say(K, cry)),
        cast.B ? say('B', '…숲에 좋은 자리가 있어요. 햇빛이 오래 드는 데.') : { silence: 600 },
        cast.B ? say('B', '흙은 손으로 덮어 줘요. 삽 말고. 그래야 기억해요, 손이.') : narr('흙은 손으로 덮었어요.', '🤲'),
        { choice: { id: 'c', title: '나는…', opts: [{ v: 'with', label: '🤲 같이 흙을 덮는다' }, { v: 'alone', label: '🧍 혼자 작별하게 둔다' }, { v: 'stone', label: '🪨 이름을 새긴 돌을 놓자' }] }, then: {
          with: [say('K', '(두 손이 흙투성이가 된다) …잘 가.')], alone: [{ silence: 2200 }, narr(J(`한참 뒤, ${K.name}이(가) 먼저 걸어 나왔어요.`), '🌲')], stone: [say('K', `(돌에 삐뚤빼뚤) ${p.name} 여기 있음.`)] } },
        cast.B ? say('B', '…이제 이 숲에 올 이유가 하나 생긴 거예요.') : { silence: 400 },
        { weather: null },
        end('🌈 무지개다리', J(`${p.name}, 고마웠어.`)),
      ], resolve: r => { const v = (r && r.c) || 'with'; p.dead = day(); p.bye = v; x.mem.pet = v; if (ian) { x.care[ian.id] = (x.care[ian.id] || 0) + 2; } x.tal.nature += 2; add(K, { t: '무지개다리', line: J(`${p.name}, 숲에 잠들다`), kind: 'pet' }); } };
    },
    attic(K, it) {
      const pa = byId(it.p), A = ATTIC[pa && pa.castId]; if (!pa || !A) return null;
      const cast = { K, A: pa }; if (parentsOf(K).includes(P)) cast.P = pl();
      return { cast, place: 'apartment', sub: '다락방 상자', epLabel: '아이 · 특별편', dkind: 'chain', theme: 'chain', bgm: 'piano', beats: [
        { filter: 'sepia' },
        narr(J(`다락방 구석, 먼지 앉은 상자. ${K.name}이(가) ${A[0]}을(를) 꺼냈어요. ${A[1]}.`), '📦', 'wide'),
        say('K', KS.say(K, `${role(pa.id)}, 이거 뭐야?`)),
        { silence: 1600 },
        { choice: { id: 'c', title: J(`${pa.name}이(가) 말을 고르는 사이…`), opts: [{ v: 'tell', label: '💬 "얘기해 줘도 될 것 같아"' }, { v: 'box', label: '📦 상자를 다시 닫는다' }, { v: 'ask', label: '🫵 아이가 직접 묻게 둔다' }] }, then: {
          tell: [say('A', A[2]), say('K', '…그랬구나.', 'small')], box: [narr('뚜껑이 다시 닫혔어요. 하지만 아이는 상자 위치를 기억해요.', '📦')], ask: [say('K', '…말해 줘. 나 이제 애 아니야.'), say('A', A[2])] } },
        { filter: null },
        end('📦 다락방 상자', J(`${K.name}이(가) ${pa.name}의 옛 이야기를 알게 됐어요.`)),
      ], resolve: r => { const v = (r && r.c) || 'tell'; const x = X(K); x.mem.attic = v; if (v === 'box') x.shade += 1; else Soc.addFriend(K.id, pa.id, 6, 4, '다락방 상자'); add(K, { t: '다락방 상자', line: A[0], kind: 'moment' }); } };
    },
    foes(K, it) {
      const O = byId(it.o), pa = byId(it.pa), pb = byId(it.pb); if (!O || !pa || !pb) return null;
      const cast = { K, B: O, A: pa, C: pb, P: pl() };
      return { cast, place: 'playground', sub: '우리 부모님은 원수래', epLabel: '아이 · 특별편', dkind: 'chain', theme: 'chain', bgm: 'piano', beats: [
        narr(J(`놀이터. ${K.name}과(와) ${O.name}이(가) 미끄럼틀 밑에서 속닥거려요.`), '🛝', 'wide'),
        say('K', KS.say(K, `우리 ${role(pa.id)}가… 너네 집이랑 놀지 말래.`)),
        say('B', `…우리 ${role(pb.id)}도. 원수래. 원수가 뭐야?`, 'small'),
        say('K', '몰라. 근데 나 너랑 노는 거 좋아.'),
        { choice: { id: 'c', title: '지켜보던 나는…', opts: [{ v: 'kids', label: '🤫 아이들 편 — 비밀로 해 준다' }, { v: 'talk', label: J(`🕊️ ${pa.name}와(과) ${pb.name}을(를) 같이 불러 본다`) }, { v: 'none', label: '🙈 못 본 척한다' }] }, then: {
          kids: [say('K', '(새끼손가락) 우리 셋만 아는 거다!')],
          talk: [narr('놀이터 벤치. 두 어른이 처음으로 한 벤치에 앉았어요. 말은 거의 없었어요.', '🪑'), say('A', '…애들이 우리보다 낫네.', 'small'), say('C', '…그러게.', 'small')],
          none: [narr('해 질 녘, 두 아이는 각자 다른 방향으로 불려 갔어요.', '🌇')] } },
        end('🛝 우리 부모님은 원수래', J(`${K.name}과(와) ${O.name}은(는) 그래도 친구예요.`)),
      ], resolve: r => { const v = (r && r.c) || 'kids'; Soc.addFriend(K.id, O.id, 10, 8, '비밀 친구'); if (v === 'talk') { Soc.addFriend(pa.id, pb.id, 15, 10, '아이들 덕분에'); Soc.addFriend(pa.id, P, 3, 2); Soc.addFriend(pb.id, P, 3, 2); } if (v === 'kids') { X(K).care[P] = (X(K).care[P] || 0) + 1; X(O).care[P] = (X(O).care[P] || 0) + 1; } add(K, { t: '원수 집 친구', line: O.name, kind: 'moment' }); } };
    },
    sneak(K) {
      const x = X(K), d = x.dream || '그거';
      const where = (JOBPLACE[d] || ['plaza'])[0];
      return { cast: castOf(K), place: where, sub: '몰래 하다 들킴', epLabel: '성장 · 몰래', dkind: 'growth', theme: 'chain', bgm: 'piano', beats: [
        narr(J(`학원에 있어야 할 시간. ${K.name}이(가) 여기 있어요 — ${d} 흉내를 내면서.`), '🫣', 'wide'),
        say('K', '…! (얼어붙는다)'),
        say('K', KS.say(K, '…말하려고 했어. 진짜로.'), 'small'),
        { choice: { id: 'c', title: '나는…', opts: [{ v: 'ok', label: '🤝 "…그렇게 하고 싶었구나. 해 봐."' }, { v: 'no', label: '✋ "집에 가자."' }, { v: 'watch', label: '🪑 옆에 앉아서 끝까지 본다' }] }, then: {
          ok: [say('K', '…진짜? (눈이 빨개진다)')], no: [say('K', '…(가방을 메고 말없이 앞서 걷는다)', 'small')], watch: [{ silence: 1800 }, say('K', '…어땠어? 솔직히.'), narr('대답 대신 박수를 쳤어요.', '👏')] } },
        end('🫣 몰래 하다 들킴', J(`${K.name}의 꿈은 아직 그대로예요.`)),
      ], resolve: r => { const v = (r && r.c) || 'ok'; x.mem.sneak = v; if (v === 'no') { x.shade += 2; x.dreamResp = 'no'; } else { x.dreamResp = 'yes'; x.mem.dream = 'late'; } add(K, { t: '몰래 하다 들킴', line: v === 'no' ? '그날 집에 가는 길' : '결국 허락받은 날', kind: 'moment' }); } };
    },
    revisit(K) {
      const g = K.grownUp, x = g && g.k2; if (!x) return null;
      const give = x.albumTo === 'give', ps = (g.parents || []).filter(id => id !== P).map(byId).filter(Boolean);
      const memos = x.album.filter(e => e.memo).slice(-2);
      const pages = x.album.slice().sort((a, b) => a.d - b.d).filter(e => e.kind !== 'diary').slice(0, 4);
      const cast = { K }; if (!give) { cast.P = pl(); if (ps[0] && !ps[0].gGone) cast.A = ps[0]; }
      const beats = [narr(give ? J(`${K.name}의 새 집. 책장 맨 아래 칸에서 앨범을 꺼냈어요.`) : J(`${K.name}이(가) 오랜만에 집에 왔어요. 책장 앞에서 걸음이 멈췄어요.`), '📕', 'wide')];
      for (const e of pages) beats.push(narr(`— ${e.d}일. 「${e.t}」 ${e.line || ''}`, e.img ? '🖼️' : '📄'));
      for (const e of memos) beats.push(say('K', `…「${e.memo}」 이런 것도 써 놨네.`, 'small'));
      beats.push(say('K', give ? '(앨범을 덮고, 한참 그대로 앉아 있다)' : KS.say(K, '…이거, 나 생각보다 많이 컸었구나.')));
      beats.push(end('📕 앨범 다시 보기', J(`${K.name}이(가) 앨범을 넘겨 봤어요.`)));
      return { cast, place: 'apartment', sub: '앨범 다시 보기', epLabel: '아이 · 독립 뒤', dkind: 'growth', theme: 'chain', bgm: 'piano', beats, resolve: () => { if (give) { S().mail.push({ from: K.id, day: day(), kind: 'note', text: J(`📕 앨범 봤어. ${memos[0] ? `「${memos[0].memo}」라고 써 둔 거, 웃다가 울 뻔. ` : ''}…다음 주에 밥 먹으러 갈게. — ${K.name}`) }); FM.bus.emit('mail', {}); } Soc.addFriend(K.id, P, 6, 5, '앨범'); } };
    },
    lateDream(K) {
      const g = K.grownUp, x = g && g.k2; if (!x) return null;
      const t = Object.entries(x.tal).sort((a, b) => b[1] - a[1])[0][0];
      const col = KD.TAGCOL[(K.kidTags || [])[0]] != null ? KD.TAGCOL[K.kidTags[0]] : 3;
      const job = KD.JOB[t][0][col], m = KD.JOB[t][1].map(byCast).find(Boolean);
      const cast = { K }; if (m) cast.B = m;
      return { cast, place: (K.castWork && K.castWork.place) || 'conv', sub: '늦게 찾은 꿈', epLabel: '아이 · 독립 뒤', dkind: 'growth', theme: 'chain', bgm: 'calm', beats: [
        narr(J(`${x.job ? x.job.job : '알바'} 마감 시간. ${K.name}이(가) 계산대 뒤에서 ${{ art: '영수증 뒤에 그림을', music: '콧노래를', sport: '창고 박스를 번쩍번쩍', write: '손님 이야기를 수첩에', craft: '남는 재료로 뭔가를', nature: '가게 화분을' }[t]} 만지작거려요.`), '🌙', 'wide'),
        m ? say('B', J(`…그거, 계속 해 볼 생각 없어요? 내 쪽으로 와요. 자리 하나 있어요.`)) : narr('지나가던 손님이 한참을 보고 갔어요.', '👀'),
        say('K', KS.say(K, '…저요? 나 그런 거 해도 돼요?')),
        { silence: 1200 },
        say('K', '…해 볼게요.'),
        end('🌙 늦게 찾은 꿈', J(`${K.name}: ${x.job ? x.job.job : '알바'} → ${job}`)),
      ], resolve: () => { x.job = { job, tal: t }; K.kidJob = job; setWork(K, job); if (m) { Soc.addFriend(K.id, m.id, 30, 15, '사제'); x.mentor = m.id; } Sim.log('baby', J(`🌙 ${K.name}이(가) ${job}(으)로 새로 시작해요`), [K.id], 2); } };
    },
    counsel(K, it) {
      const pa = byId(it.a), pb = byId(it.b); if (!pa || !pb) return null;
      return { cast: { K, A: pa, B: pb }, place: 'apartment', sub: '싸움이 끝난 밤', epLabel: '육아 · 부부 상담', dkind: 'growth', theme: 'chain', bgm: 'calm', beats: [
        narr(J(`화해한 그날 밤. ${K.name}의 방문이 살짝 열려 있어요.`), '🕊️', 'wide'),
        say('A', '…아까 큰 소리 내서 미안.', 'small'),
        say('B', '나도.', 'small'),
        say('K', '(문틈에서 듣다가, 이불을 끝까지 덮는다) …다행이다.', 'small'),
        end('🕊️ 싸움이 끝난 밤', J(`${K.name}의 마음에 그늘이 남지 않았어요.`)),
      ] };
    },
  };
  Object.assign(KS.G, EP);

  // ---------------------------------------------------------
  // 직업 → 실제 일과
  // ---------------------------------------------------------
  const JOBPLACE = {
    '벽화 화가': ['alley', 10, 17, ['paint', 'sketch']], '화가': ['alley', 10, 17, ['paint', 'sketch']], '디자이너': ['mall', 11, 19, null], '미술 강사': ['school', 9, 16, null],
    '아이돌': ['busk', 16, 22, ['sing']], '작곡가': ['studio', 11, 19, null], '연주자': ['busk', 17, 22, ['play_guitar']], '버스커': ['busk', 17, 22, ['sing', 'play_guitar']],
    '축구 선수': ['beach', 8, 15, ['jog', 'workout']], '등대지기': ['lighthouse', 15, 23, ['watch_sea']], '자경단원': ['plaza', 8, 17, ['look_around']], '구조 요원': ['beach', 8, 16, ['watch_sea']],
    '방송 기자': ['office', 9, 18, null], '작가': ['library', 10, 17, null], '사서': ['library', 9, 17, null], '동화 작가': ['library', 10, 16, null],
    '푸드트럭 사장': ['plaza', 11, 19, null], '찻집 직원': ['teahouse', 11, 19, null], '목수': ['workshop', 8, 16, null], '제빵사': ['cafe', 6, 14, null],
    '숲 탐험가': ['waterfall', 8, 15, ['look_around', 'alone_sit']], '정원사': ['park', 7, 15, ['water_flowers', 'pull_weeds']], '연구원': ['observatory', 10, 18, ['stargaze']], '농부': ['farm', 6, 13, ['water_flowers', 'pull_weeds']],
    '편의점 알바': ['conv', 14, 22, null], '가게 알바': ['mall', 12, 20, null],
  };
  K2.JOBPLACE = JOBPLACE;
  function setWork(v, job) {
    const j = JOBPLACE[job] || ['plaza', 9, 17, null];
    const where = FM.CastJobs && FM.CastJobs.placeName ? FM.CastJobs.placeName(j[0]) : j[0];
    v.castWork = { place: j[0], from: j[1], to: j[2], off: [6], acts: j[3], where: String(where).replace(/\s*["“].*$/, ''), pay: 180, title: job };
    v.castJob = job;
    v.job = 'cast_' + v.id;
    if (Sim.JOB_NAMES) Sim.JOB_NAMES[v.job] = `${job} — ${v.castWork.where}`;
  }
  K2.setWork = setWork;

  // ---------------------------------------------------------
  // 인연 후보 (다 자란 아이) · 친척 제외 · 말버릇
  // ---------------------------------------------------------
  const RD = FM.ROMDATA || {};
  function romFor(v) {
    const job = v.kidJob || '일', t = (v.kidTags || ['다정'])[0];
    const j = JOBPLACE[job] || ['plaza'];
    const soft = ['조용', '감성', '다정'].includes(t);
    return { n: v.name, c: [], solo: 40, grown: true,
      conf: [`${job}의 고백`, soft ? '…어릴 때부터 이 섬에서 자랐는데, 이런 기분은 처음이에요.' : '나 이 섬에서 태어나서 웬만한 건 다 해 봤거든. 근데 이건 처음이야. 너 좋아해.'],
      date: ['어릴 적 단골 자리', j[0], '여기, 나 어릴 때 맨날 오던 데야. 너한테 처음 보여 주는 거야.'],
      daily: ['일 끝나고', `오늘 ${job} 하다가 네 생각 났어. 진짜로.`],
      jeal: ['괜히 퉁명', '…아니야. 아무것도. (그런데 계속 쳐다본다)'],
      crisis: ['부모님 얼굴', '…우리 엄마 아빠처럼 되면 어떡하지. 그게 제일 무서워.'],
      prop: ['어릴 적 약속 장소', 'lighthouse', '어릴 때 여기서 아무도 몰래 약속했었어. 크면 제일 좋아하는 사람이랑 다시 오겠다고.'],
      wed: ['섬에서 자란 신부·신랑', '이 섬 사람들, 다 내 이모 삼촌이야. 오늘 다 왔어.'],
      newly: ['새싹 마을 신혼집', '…우리 엄마 아빠도 처음엔 이랬을까?'] };
  }
  function grownCast(v) {
    if (!v || !v.grownUp || !v.grownUp.k2 || v.gGone) return;
    if (!v.castId) v.castId = 'g_' + v.id;
    if (String(v.castId).startsWith('g_') && !RD[v.castId]) RD[v.castId] = romFor(v);
  }
  K2.grownCast = grownCast;
  const ensureGrown = () => { try { for (const v of grown()) { grownCast(v); if (v.kidJob && !v.castWork) setWork(v, v.kidJob); } } catch (e) { /* */ } };
  // 친척: 부모 · 형제 · 조부모 · 삼촌·이모 · 사촌 (아이 · 다 자란 아이 모두)
  const parentIds = id => { const v = byId(id); if (!v) return []; const c = v.child || v.grownUp; return (c && c.parents) || []; };
  const ancestors = id => { const a1 = parentIds(id), a2 = [].concat(...a1.map(parentIds)); return a1.concat(a2); };
  const oFam = Soc.family;
  Soc.family = function (a, b) {
    if (oFam && oFam.apply(this, arguments)) return true;
    try {
      const A = ancestors(a), B = ancestors(b);
      if (A.includes(b) || B.includes(a)) return true;
      if (A.some(x => B.includes(x))) return true;
    } catch (e) { /* */ }
    return false;
  };
  // 말버릇: 부모 한쪽 말버릇을 살짝 바꿈
  const SOFTEN = { grandma: 'warm', butler: 'polite', chuuni: 'dreamy', idol: 'cute', vendor: 'hyper', dad: 'warm', posh: 'polite', formal: 'polite' };
  function speechFor(v) {
    const ps = (v.grownUp.parents || []).filter(id => id !== P).map(byId).filter(Boolean);
    const from = chance(0.7) && ps.length ? pick(ps) : null;
    const base = from && FM.Speech ? FM.Speech.speechOf(from) : pick(['warm', 'shy', 'cool', 'hyper', 'polite', 'dreamy']);
    return { sp: SOFTEN[base] || base, from: from ? from.id : null };
  }

  // ---------------------------------------------------------
  // 독립 (가장 바깥): 일과 · 말버릇 · 인연 후보 · 앨범 다시 보기 · 늦게 찾은 꿈
  // ---------------------------------------------------------
  if (FM.Life && FM.Life.independence) {
    const oInd = FM.Life.independence;
    FM.Life.independence = function (v) {
      const was = !!(v && v.child);
      const r = oInd.apply(this, arguments);
      try {
        if (was && v.grownUp && v.grownUp.k2) {
          const x = v.grownUp.k2;
          if (v.kidJob) setWork(v, v.kidJob);
          const s = speechFor(v); v.speech = s.sp; x.speechFrom = s.from;
          grownCast(v);
          x.grownDay = day();
          if (x.job && x.job.late) x.lateAt = day() + 4;
        }
      } catch (e) { console.error('kids2 indep', e); }
      return r;
    };
  }

  // ---------------------------------------------------------
  // 편지: 메모 · 선물 · 반려동물 · 첫 비밀도 기억
  // ---------------------------------------------------------
  const oLL = KS.letterLines;
  KS.letterLines = function (K) {
    const L = oLL.apply(this, arguments), x = X(K), m = x.mem, extra = [];
    if (m.gift1) extra.push(`돌 때 받은 ${m.gift1}, 아직 내 방에 있어.`);
    if (m.gift2) extra.push(`입학 날 받은 ${m.gift2}. 그거 들고 학교 가는 길이 제일 좋았어.`);
    if (m.secret === 'keep') extra.push('그때 그 비밀, 끝까지 지켜 줬지. 나 다 알아.');
    if (x.pet && x.pet.dead) extra.push(`${x.pet.name} 묻어 주던 날, 흙 묻은 손 같이 씻어 줬던 거 기억해.`);
    if (m.sneak === 'watch') extra.push('몰래 하다 들킨 날, 옆에 앉아서 끝까지 봐 준 거. 그날 결심했어.');
    const memos = x.album.filter(e => e.memo).sort(() => Math.random() - 0.5).slice(0, 2);
    const mq = memos.map(e => `앨범에 「${e.memo}」라고 써 놨더라. …몰래 봤어.`);
    const base = L.filter(t => !/기억나는 게 많지 않아/.test(t) || !(extra.length + mq.length));
    return mq.concat(base.slice(0, 3), extra.slice(0, 2)).slice(0, 5);
  };

  // ---------------------------------------------------------
  // 하루: 일기 · 이모 사진 · 반려동물 · 다락방 · 원수래 · 양육 · 엽서 · 선생님 쪽지
  // ---------------------------------------------------------
  const DIARY = {
    milk: null, hug: '오늘 엄마 아빠가 꼭 안아 줬다. 숨 막혔다. 좋았다.', book: '자기 전에 책을 읽어 줬다. 목소리가 자꾸 졸렸다.', scold: '혼났다. 내가 잘못한 건 맞다. 그래도 조금 억울하다.',
    homework: '숙제를 같이 했다. 틀린 걸 고칠 때 엄마 아빠 얼굴이 진지했다.', school: '학교까지 같이 걸었다. 손을 잡을까 말까 고민했다.', worry: '고민을 말했다. 다 듣고 아무 말 안 하고 머리를 쓰다듬어 줬다.',
    praise: '칭찬받았다!!! 오늘은 좋은 날.', money: '용돈을 받았다. 반은 저금할 거다. (아마도)', cook: '같이 요리를 했다. 계란 껍질이 들어갔다. 그래도 맛있었다.', draw: '같이 그림을 그렸다. 내가 더 잘 그렸다.',
    sing: '같이 노래를 불렀다. 엄마 아빠 음치다. 비밀.', ball: '공을 찼다. 내가 이겼다. 봐준 것 같다.', write: '같이 글을 썼다. 이 일기도 사실 그때 배운 거다.', shop: '가게 놀이를 했다. 사과를 천 원에 팔았다. 손님이 깎아 달랬다.',
    bugs: '무당벌레를 봤다. 점이 일곱 개였다.', alone: '혼자 해냈다. 아무도 안 도와줬다. 그래서 더 뿌듯하다.', wait: '방에 있었다. 문 밖에서 기다려 줬다. 나갈 걸 그랬나.', talk: '말을 걸어 왔다. 귀찮은 척했다. 사실 안 귀찮았다.',
    room: '방에 포스터를 붙였다! 허락받았다.', dream: '나중에 뭐 할지 얘기했다. 아직 모르겠다. 아니, 조금 안다.', curfew: '통금 열 시. 너무하다.', entrust: '오늘은 이모네 집에 있었다. 재밌었는데, 저녁엔 집 생각이 났다.',
  };
  function diaryDaily(K) {
    const x = X(K), s = stg(K); if (s !== 'CHILD' && s !== 'TEEN') return;
    x.diary = x.diary || []; const prev = x.dsnap || {}; x.dsnap = Object.assign({}, x.cnt);
    const did = Object.keys(x.cnt).filter(k => (x.cnt[k] || 0) > (prev[k] || 0) && DIARY[k]);
    let t;
    if (did.length) t = DIARY[pick(did)];
    else if (KS.aunt(K) && chance(0.5)) t = J(`엄마 아빠는 바빴다. ${nm(KS.aunt(K))} 집에서 저녁을 먹었다.`);
    else t = pick(['오늘은 별일 없었다.', '집에 불이 늦게 켜졌다. 기다리다 잤다.', '혼자 TV를 봤다. 재미없었다.']);
    if (x.pet && !x.pet.dead && chance(0.3)) t += ` ${x.pet.name}이 내 발을 베고 잤다.`;
    if (s === 'TEEN' && chance(0.4)) t = t.replace(/다\.$/, '다. …뭐, 그렇다고.');
    x.diary.push({ day: day(), d: ageOf(K), t });
    if (x.diary.length > 12) x.diary.shift();
  }
  const NOTE = [
    (K, x, T) => `요즘 ${K.name}은(는) ${KD.TAL[T][0]} 시간에 눈이 제일 반짝여요.`,
    (K, x) => `${KD.TMP[x.tmp].hint.split('.')[0]}… 그게 ${K.name}의 좋은 점이에요.`,
    (K, x) => (x.shade >= 5 ? `요즘 ${K.name}이(가) 쉬는 시간에 창밖을 오래 봐요. 집에서는 어떤가요?` : `${K.name}이(가) 오늘 친구를 도와줬어요. 아무도 시키지 않았는데요.`),
    (K, x) => (x.need ? `${K.name}이(가) 요즘 ${{ homework: '숙제를 혼자 끙끙', play: '쉬는 시간마다 운동장으로', praise: '발표 후에 제 얼굴을 자주', worry: '뭔가 말하려다 그만두곤', alone: '혼자 있는 시간을 좀 더', recog: '인정받고 싶은 눈치를' }[x.need] || '조금 달라 보여'}… 해요.` : `${K.name}은(는) 요즘 웃음이 많아요.`),
  ];
  function teacher(K) {
    const x = X(K), T = byCast('c39'); if (!T) return;
    const top = Object.entries(x.tal).sort((a, b) => b[1] - a[1])[0][0];
    x.noteN = (x.noteN || 0) + 1;
    const t = NOTE[(x.noteN - 1) % NOTE.length](K, x, top);
    S().mail.push({ from: T.id, day: day(), kind: 'note', text: J(`📝 ${K.name} 어머님 아버님께. ${t} — 태양`) }); FM.bus.emit('mail', {});
  }
  function auntPhoto(K) {
    const a = KS.aunt(K), av = a && byId(a); if (!av || a === P) return;
    const x = X(K), s = stg(K);
    const what = pick({ BABY: ['낮잠 자다 웃었어요', '제 손가락을 꼭 쥐었어요'], TODDLER: ['모래성을 혼자 세 개 쌓았어요', '제 신발을 신고 돌아다녔어요'], CHILD: ['오늘 숙제 다 하고 놀았어요', '빵 반죽을 같이 했어요'], TEEN: ['오늘은 말을 좀 많이 했어요', '저한테만 고민 하나 얘기했어요(비밀)'] }[s] || ['잘 놀았어요']);
    const it = add(K, { t: `오늘 이랬어요 · ${day()}일`, line: J(`${av.name}: ${what}`), kind: 'mail' });
    S().mail.push({ from: a, day: day(), kind: 'note', text: J(`📷 「오늘 이랬어요」 — ${K.name}이(가) ${what}. 사진 동봉! — ${av.name}`) }); FM.bus.emit('mail', {});
    if (it) photoOf([{ id: av.id, expr: 'happy', pose: 'stand' }, { id: K.id, expr: 'laugh', pose: 'pose' }], 'sky', '오늘 이랬어요', url => { if (url) it.img = url; });
  }
  function custody(K) {
    const x = X(K), ps = (K.child.parents || []);
    const gone = ps.filter(id => id !== P && byId(id) && byId(id).gGone);
    if (!gone.length) { if (x.guard && x.guardFor && !ps.some(id => byId(id) && byId(id).gGone)) { x.guard = null; x.guardFor = null; } return; }
    if (x.guardFor === gone[0]) return;
    x.guardFor = gone[0];
    const left = ps.find(id => id === P || (byId(id) && !byId(id).gGone));
    if (left) { x.guard = left; Sim.log('baby', J(`🏠 ${nm(gone[0])}이(가) 섬을 떠나서, ${K.name}은(는) ${left === P ? '내가' : nm(left) + '이(가)'} 맡아요`), [K.id], 2); }
    else {
      const a = KS.aunt(K) || (Object.entries(x.care).sort((p, q) => q[1] - p[1])[0] || [P])[0];
      x.guard = a; x.care[a] = (x.care[a] || 0) + 5;
      Sim.log('baby', J(`🏠 ${K.name}을(를) ${a === P ? '내가' : nm(a) + '이(가)'} 맡기로 했어요`), [K.id], 2);
      if (a === P) toast(J(`🏠 ${K.name}을(를) 당분간 내가 맡아요`));
    }
    x.shade += 2;
  }
  function foesCheck() {
    const ks = kids().filter(k => ageOf(k) >= KS.AGE.CHILD), sx = KS.state();
    sx.foes = sx.foes || {};
    for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) {
      const A = ks[i], B = ks[j], kk = key(A.id, B.id); if (sx.foes[kk]) continue;
      if (fpOf(A.id, B.id) < 30) continue;
      const pa = parentsOf(A).filter(id => id !== P), pb = parentsOf(B).filter(id => id !== P);
      for (const a of pa) for (const b of pb) if (fpOf(a, b) <= -30) { sx.foes[kk] = day(); KS.queue('foes', A.id, false, { o: B.id, pa: a, pb: b }); return; }
    }
  }
  function postcards() {
    for (const v of grown()) {
      const x = v.grownUp.k2; if (!x.mainland) continue;
      if (day() - (x.postAt || x.grownDay || day()) < 6) continue;
      x.postAt = day();
      const ps = v.grownUp.parents || []; if (!ps.includes(P) && (x.care[P] || 0) < 6) continue;
      const t = pick([`본토는 시끄러워. 섬 파도 소리가 그리워.`, `${v.kidJob || '일'} 하느라 바빠. 그래도 밥은 잘 먹어.`, `오늘 바다를 봤는데, 우리 섬 바다 색이 아니었어.`, `여기 사람들은 이름을 잘 안 불러. 섬에선 다 불러 줬는데.`]);
      S().mail.push({ from: v.id, day: day(), kind: 'note', text: J(`🏞️ 엽서 — ${t} 잘 지내. — ${v.name}`) }); FM.bus.emit('mail', {});
    }
  }
  function phonePhotos() {
    const st0 = S(), sx = KS.state(); sx.phSeen = sx.phSeen || {};
    for (const [id, ph] of Object.entries(st0.photos || {})) {
      if (sx.phSeen[id]) continue; sx.phSeen[id] = 1;
      for (const w of ph.who || []) {
        const K = byId(w); if (!K || !K.child || !mine(K)) continue;
        const x = X(K); const n = x.album.filter(e => e.kind === 'cam').length; if (n >= 6) continue;
        const it = add(K, { t: `📸 ${ph.cap || '사진'} · ${ph.day || day()}일`, line: ph.cap || '', kind: 'cam' });
        if (it && ph.url) shrink(ph.url, 180, url => { if (url) it.img = url; });
      }
    }
  }
  function daily() {
    for (const K of kids()) {
      const x = X(K), a = ageOf(K), s = stg(K), my = mine(K);
      custody(K);
      if (x.counsel && day() - x.counsel <= 7) x.shade = Math.max(0, x.shade - 0.5);
      if (my) {
        diaryDaily(K);
        if (KS.aunt(K) && chance(0.18)) auntPhoto(K);
        if (a >= 7 && day() - (x.noteAt || -99) >= 3 && s !== 'BABY') { x.noteAt = day(); teacher(K); }
        if (x.songSoon && s !== 'BABY' && !x.seen.firstSong) { x.seen.firstSong = day(); add(K, { t: '첫 노래', line: '자장가를 따라 불렀어요', voice: '자장자장자장', kind: 'voice' }); }
        // 반려동물: 어린이 때 졸라요 · 사춘기에 이별
        if (s === 'CHILD' && a <= 9 && !x.petAsk && chance(0.35)) { x.petAsk = day(); toast(J(`🐾 ${K.name}: "${KS.say(K, '나 동물 키우고 싶어… 내가 다 돌볼게!')}"`)); }
        if (x.pet && !x.pet.dead && !x.seen.rainbow && (a >= 12 || (x.pet.kind === 'ham' && day() - x.pet.day >= 4))) { x.seen.rainbow = day(); KS.queue('rainbow', K.id); }
        // 다락방 상자: 사춘기, 부모가 비밀 연쇄 당사자
        if (s === 'TEEN' && !x.seen.attic) { const pa = parentsOf(K).map(byId).find(v => v && v !== pl() && ATTIC[v.castId]); if (pa && chance(0.5)) { x.seen.attic = day(); KS.queue('attic', K.id, false, { p: pa.id }); } }
        // 반대한 꿈 → 몰래 하다 들킴
        if (x.dreamResp === 'no' && !x.seen.sneak && x.seen.dream && day() - x.seen.dream >= 1) { x.seen.sneak = day(); KS.queue('sneak', K.id); }
      } else if ((x.care[P] || 0) >= 6 && s === 'TEEN' && !x.seen.attic) {
        const pa = parentsOf(K).map(byId).find(v => v && ATTIC[v.castId]); if (pa && chance(0.25)) { x.seen.attic = day(); KS.queue('attic', K.id, false, { p: pa.id }); }
      }
    }
    foesCheck();
    for (const v of grown()) {
      const x = v.grownUp.k2;
      if (x.albumTo && !x.revisit && x.grownDay != null && day() - x.grownDay >= 3 && !x.mainland && v.grownUp.parents.includes(P)) { x.revisit = day(); KS.queue('revisit', v.id); }
      if (x.lateAt && day() >= x.lateAt && !x.late2 && !x.mainland) { x.late2 = day(); KS.queue('lateDream', v.id); }
    }
    postcards();
  }
  // 이혼하면 앨범이 두 권 · 부부 상담 (중재로 화해하면 그늘 대신 안도)
  FM.bus.on('log', e => {
    try {
      if (!e) return;
      if (e.type === 'divorce') {
        for (const K of kids()) { const ps = parentsOf(K); if (!ps.includes(P)) continue; if ((e.who || []).filter(id => ps.includes(id)).length >= 2) { const x = X(K); x.split = { day: day(), other: ps.find(id => id !== P), with: P }; } }
      }
      if (e.type === 'rel' && /화해했어요 \(플레이어의 강제 중재\)/.test(e.text || '')) {
        const [a, b] = e.who || [];
        for (const K of kids()) { const ps = parentsOf(K); if (ps.includes(a) && ps.includes(b)) { const x = X(K); x.counsel = day(); x.shade = Math.max(0, x.shade - 2); KS.queue('counsel', K.id, false, { a, b }); } }
      }
    } catch (er) { /* */ }
  });
  // 부부 싸움 직후 중재가 있었다면 그늘이 쌓이지 않음
  if (FM.Moral && FM.Moral.recordFight) {
    const oRF = FM.Moral.recordFight;
    FM.Moral.recordFight = function (a, b) {
      const keep = kids().map(K => [K, X(K) && X(K).shade]);
      const r = oRF.apply(this, arguments);
      try { for (const [K, sh] of keep) { const x = X(K); if (x && x.counsel && day() - x.counsel <= 7 && sh != null) x.shade = sh; } } catch (e) { /* */ }
      return r;
    };
  }

  let lastDay = -1;
  FM.bus.on('hour', h => {
    try {
      const sx = KS.state(); if (!sx) return;
      ensureGrown();
      phonePhotos();
      if (h >= 8 && lastDay !== day() && sx.day === day()) { lastDay = day(); daily(); }
    } catch (e) { console.error('kids2', e); }
  });
  FM.bus.on('villagers', ensureGrown);
  K2.daily = daily;

  // ---------------------------------------------------------
  // 수첩: 앨범 (단계별 페이지 · 빈칸 · 메모 · 스티커 · 테두리 · 목소리 · 일기 · 반려동물)
  // ---------------------------------------------------------
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const STK = ['', '⭐', '💛', '🌈', '🐣', '🍀', '🎈', '🌙'];
  const FRM = ['', 'wood', 'flower', 'star'];
  const STAGES = [['BABY', '🍼 아기', ['처음 만난 날', '처음 웃은 이유', '손도장', '38.9도']], ['TODDLER', '🧸 유아', ['세 걸음', '첫 단어', '발도장', '첫 노래', '첫 친구']], ['CHILD', '🎒 어린이', ['깨진 꽃병', '무대 위의 너', '첫 그림', '받아쓰기 0점', '첫 비밀', '섬 끝 등대까지']], ['TEEN', '🚪 사춘기', ['문 닫힌 방', '나 이거 하고 싶어']]];
  const stOfDay = d => (d < KS.AGE.TODDLER ? 'BABY' : d < KS.AGE.CHILD ? 'TODDLER' : d < KS.AGE.TEEN ? 'CHILD' : 'TEEN');
  const oPage = KS.page;
  KS.page = function (K) {
    const html = oPage.apply(this, arguments);
    try {
      const x = X(K); if (!x) return html;
      const head = html.split('<h4 class="kd-ab">')[0];
      const my = mine(K) || (K.grownUp && (K.grownUp.parents || []).includes(P));
      const chips = [];
      if (K.grownUp && K.speech && FM.Speech) { const sp = FM.Speech.SPEECH[K.speech]; chips.push(`🗣️ 말버릇: ${sp ? sp.name : K.speech}${x.speechFrom ? ` (${nm(x.speechFrom)} 닮음)` : ''}`); }
      if (K.grownUp && K.castWork) chips.push(`🕘 ${K.castWork.where} ${K.castWork.from}시~${K.castWork.to}시`);
      if (x.guard && x.guardFor) chips.push(`🏠 지금은 ${nm(x.guard)}이(가) 맡고 있어요`);
      if (x.split) chips.push(`📕 앨범이 두 권이 됐어요 — 한 권은 ${nm(x.split.other)}의 집에`);
      const own = e => !e.own || e.own === P || !x.split;
      const items = x.album.filter(own).map((e, i) => Object.assign({ i: x.album.indexOf(e) }, e));
      const kid = K.id;
      const card = e => `<div class="kd2-c ${e.frm ? 'f-' + e.frm : ''}" data-i="${e.i}">
        ${e.img ? `<img src="${e.img}" alt="">` : `<div class="kd2-ph">${e.kind === 'voice' ? '🎙️' : e.kind === 'pet' ? '🐾' : '📄'}</div>`}
        ${e.stk ? `<span class="kd2-stk">${e.stk}</span>` : ''}
        <b><i>${e.d}일</i> ${esc(e.t)}</b><p>${esc(e.line || '')} <span class="kd-h">📏 ${e.h}cm</span></p>
        ${e.memo ? `<p class="kd2-memo">✏️ ${esc(e.memo)}</p>` : ''}
        ${my ? `<div class="kd2-tools">${e.voice || e.t === '첫 단어' ? `<button data-kd2="voice" data-k="${kid}" data-i="${e.i}">🔊</button>` : ''}<button data-kd2="memo" data-k="${kid}" data-i="${e.i}">✏️</button><button data-kd2="stk" data-k="${kid}" data-i="${e.i}">⭐</button><button data-kd2="frm" data-k="${kid}" data-i="${e.i}">🖼️</button></div>` : ''}
      </div>`;
      let pages = '';
      if (my) {
        for (const [code, label, slots] of STAGES) {
          const its = items.filter(e => (e.st || stOfDay(e.d)) === code).sort((p, q) => p.d - q.d);
          const missing = slots.filter(t => !items.some(e => e.t === t));
          if (!its.length && K.child && STAGES.findIndex(s => s[0] === code) > STAGES.findIndex(s => s[0] === stOfDay(ageOf(K)))) continue;
          pages += `<section class="kd2-pg"><h5>${label}</h5><div class="kd2-grid">${its.map(card).join('')}${missing.map(t => `<div class="kd2-c kd2-empty"><div class="kd2-ph">?</div><b>${esc(t)}</b><p>아직 못 본 순간</p></div>`).join('')}</div></section>`;
        }
        if (x.pet && x.pet.dead) { const pk = PETS[x.pet.kind]; pages += `<section class="kd2-pg kd2-pet"><h5>${pk[0]} ${esc(x.pet.name)}의 페이지</h5><p>${x.pet.day}일에 우리 집에 와서, ${x.pet.dead}일에 숲에 잠들었어요. ${x.pet.bye === 'stone' ? '이름을 새긴 돌이 있어요.' : x.pet.bye === 'alone' ? `${esc(K.name)}이 혼자 작별했어요.` : '같이 흙을 덮었어요.'}</p></section>`; }
        if (x.diary && x.diary.length) pages += `<section class="kd2-pg kd2-diary"><h5>📓 ${esc(K.name)}의 일기 <small>(몰래 봄)</small></h5>${x.diary.slice(-5).reverse().map(d => `<p><i>${d.d}일</i> ${esc(d.t)}</p>`).join('')}</section>`;
      } else {
        pages = `<div class="kd2-grid">${items.sort((p, q) => p.d - q.d).map(card).join('') || '<p class="nt-empty">아직 남은 사진이 없어요.</p>'}</div>`;
      }
      const title = `<h4 class="kd-ab">📒 ${my ? '육아 앨범' : (x.care[P] || 0) >= 6 ? '조카 사진' : '자라는 모습'}</h4>`;
      const head2 = chips.length ? head.replace(/<\/div>(\s*)$/, `${chips.map(c => `<em>${esc(c)}</em>`).join('')}</div>$1`) : head;
      return `${head2}${title}${pages}</div>`;
    } catch (e) { console.error('kids2 page', e); return html; }
  };
  if (FM.Note && FM.Note.page) {
    const oNP = FM.Note.page;
    FM.Note.page = function (v) {
      try { if (v && v.grownUp && v.grownUp.k2 && String(v.castId || '').startsWith('g_')) return KS.page(v); } catch (e) { console.error('kids2 note', e); }
      return oNP.apply(this, arguments);
    };
  }
  document.addEventListener('click', ev => {
    const b = ev.target && ev.target.closest && ev.target.closest('[data-kd2]'); if (!b) return;
    ev.preventDefault(); ev.stopPropagation();
    try {
      const K = byId(b.dataset.k), x = K && X(K), e = x && x.album[+b.dataset.i]; if (!e) return;
      const c = b.closest('.kd2-c');
      const k = b.dataset.kd2;
      if (k === 'voice') return K2.voice(K, e.voice || (x.mem.word || '엄마'));
      if (k === 'memo') {
        const t = window.prompt('이 사진에 한 줄 메모', e.memo || ''); if (t == null) return;
        e.memo = t.trim().slice(0, 40) || undefined;
        let m = c.querySelector('.kd2-memo'); if (!e.memo) { if (m) m.remove(); return; }
        if (!m) { m = document.createElement('p'); m.className = 'kd2-memo'; c.querySelector('.kd2-tools').before(m); } m.textContent = '✏️ ' + e.memo;
      }
      if (k === 'stk') {
        e.stk = STK[(STK.indexOf(e.stk || '') + 1) % STK.length] || undefined;
        let s = c.querySelector('.kd2-stk'); if (!e.stk) { if (s) s.remove(); return; }
        if (!s) { s = document.createElement('span'); s.className = 'kd2-stk'; c.prepend(s); } s.textContent = e.stk;
      }
      if (k === 'frm') { const n = FRM[(FRM.indexOf(e.frm || '') + 1) % FRM.length]; FRM.forEach(f => f && c.classList.remove('f-' + f)); e.frm = n || undefined; if (n) c.classList.add('f-' + n); }
    } catch (er) { console.error('kids2 album ui', er); }
  }, true);

  // 신의 툴
  if (FM.Vig && FM.Vig.KINDS) {
    Object.assign(FM.Vig.KINDS, { kd2Pet: '🌈 무지개다리 (내 아이)', kd2Attic: '📦 다락방 상자 (내 아이)', kd2Foes: '🛝 우리 부모님은 원수래', kd2Fam: '📷 가족사진 (내 아이)' });
    const oRun = FM.Vig.run;
    FM.Vig.run = function (kind) {
      const K = kids().find(mine);
      if (kind === 'kd2Pet') { if (!K) return FM.UI.toast('내 아이가 없어요'); const x = X(K); if (!x.pet) x.pet = { kind: 'dog', name: '콩이', day: day() - 5, care: 3 }; x.pet.dead = 0; queueRun('rainbow', K.id); return; }
      if (kind === 'kd2Fam') { if (!K) return FM.UI.toast('내 아이가 없어요'); queueRun('famPhoto', K.id); return; }
      if (kind === 'kd2Attic') { if (!K) return FM.UI.toast('내 아이가 없어요'); const pa = parentsOf(K).map(byId).find(v => v && v !== pl()); if (!pa) return; if (!ATTIC[pa.castId]) ATTIC[pa.castId] = ATTIC.c13; queueRun('attic', K.id, { p: pa.id }); return; }
      if (kind === 'kd2Foes') {
        const ks = kids(); if (ks.length < 2) return FM.UI.toast('아이가 둘 이상 있어야 해요');
        const [A, B] = ks; const pa = parentsOf(A).find(id => id !== P), pb = parentsOf(B).find(id => id !== P); if (!pa || !pb) return;
        queueRun('foes', A.id, { o: B.id, pa, pb }); return;
      }
      return oRun.apply(this, arguments);
    };
  }
  function queueRun(ep, id, extra) { const sx = KS.state(); sx.q = sx.q.filter(it => !(it.ep === ep && it.id === id)); KS.queue(ep, id, true, extra); FM.Cut.manual(() => KS.runQ(true)); }
})();
