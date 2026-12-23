/* =========================================================
 *  ⚓ 비밀 연쇄 B 「해군의 밤」 — 강선장 · 진우 · 수아 (무거움)
 *   7년 전 해군 야간 훈련. 당직 지휘관 강선장의 판단 실수로 막내 한수현(수아의 오빠)이 실종.
 *   진우가 기록상 책임을 대신 지고 전역. 수아는 진우를 원망하고, 강선장은 익명으로 국화를 놓는다.
 *
 *   1화 「기관실 앞 순찰로」  저절로 (수아·진우 중 한 명과 말을 텄으면)
 *   2화 「국화」               다음 날 새벽 (5~8시)
 *   3화 「버려진 국화」        2화 뒤 낮 — 말할지 말지 선택
 *   4화 「대신 진 사람」       진우에게 🔑「익명의 국화」를 내밀면
 *   5화 「녹음 테이프」        강선장에게 🔑「대신 진 책임」을 내밀면 — 등을 밀지, 기다릴지
 *   6화 「마지막 교신」        5화의 선택에 따라 다음 날 / 이틀 뒤 저녁
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM, Sim = FM.Sim, Soc = FM.Soc, N = FM.Note;
  if (!Sim || !Soc || !N || !FM.Cut) return;
  const P = 'P';
  const S = () => Sim.get();
  const day = () => Sim.time.day(), hour = () => Sim.time.hour();
  const byCast = id => S().villagers.find(v => v.castId === id);
  const fp = (v, o = P) => (Soc.rel(v.id, o).friendship_point || 0);
  const awake = v => v && !(v.act && v.act.id === 'sleep') && !(v.status && v.status.hospital) && !v.sceneId;
  const SUA = 'c13', KANG = 'c26', JIN = 'c38', BOM = 'c31';

  // ---------------------------------------------------------
  // 카드
  // ---------------------------------------------------------
  N.card({ id: 'b_patrol', about: SUA, chain: 'B', title: '기관실 앞 순찰로', text: '수아는 섬의 다른 곳은 대충 돌면서, 진우의 기관실 앞만 하루 세 번 순찰한다. 진우는 한 번도 반박하지 않는다.' });
  N.card({ id: 'b_rumor', about: JIN, chain: 'B', rumor: true, src: BOM, title: '해군에서 쫓겨난 기관사', text: '봄이 왈: "진우 씨, 해군에서 사고 쳐서 쫓겨났대. 사람이 다쳤다나 죽었다나."' });
  N.card({ id: 'b_mum', about: KANG, chain: 'B', key: true, show: [JIN, SUA], title: '익명의 국화', text: '새벽 바람의 곶. 강선장이 이름 없는 흰 국화를 놓으며 "올해도 왔다, 수현아"라고 했다.' });
  N.card({ id: 'b_thrown', about: SUA, chain: 'B', past: true, show: [JIN, KANG], title: '버려진 국화', text: '수아는 오빠 기일마다 놓이는 국화가 진우 것이라 믿고, 7년째 바다에 던져 버린다.' });
  N.card({ id: 'b_blame', about: JIN, chain: 'B', key: true, past: true, show: [KANG, SUA], title: '대신 진 책임', text: '그날 밤 항로를 정한 건 강선장. 순찰 교대에 10분 늦었던 진우는 자기 탓도 있다며 기록에 자기 이름을 썼다.' });
  N.card({ id: 'b_tape', about: SUA, chain: 'B', key: true, past: true, title: '오빠의 마지막 교신', text: '"선배들 탓 아니에요. 제가 난간을 놓쳤어요." 7년 만에 도착한 한수현의 마지막 무전.' });

  const cast = () => ({ sua: byCast(SUA), kang: byCast(KANG), jin: byCast(JIN), bom: byCast(BOM), me: S().player });
  // 바람의 곶: 등대 앞 잔디에서 등대와 바다 쪽을 바라보게
  const CAPE = { loc: 'island', x: 116.5, z: 36, place: 'lighthouse', yaw: -Math.PI / 2 };
  const end = (title, line) => ({ outcome: 'next', endText: [title, line] });

  // ---------------------------------------------------------
  // 회차
  // ---------------------------------------------------------
  const eps = [
    { // 1화
      title: '기관실 앞 순찰로',
      when: () => { const c = cast(); const n = N.state(); return day() >= 1 && hour() >= 9 && hour() <= 17 && awake(c.sua) && awake(c.jin) && ((n.slots[SUA] || 0) + (n.slots[JIN] || 0) > 0) && Math.random() < 0.5; },
      make: () => {
        const c = cast(); if (!c.sua || !c.jin) return null;
        const C = { A: c.sua, B: c.jin, P: c.me }; if (c.bom) C.C = c.bom;
        const beats = [
          { narr: '파도역 기관실 앞. 오늘도 같은 시각, 같은 발소리.', who: '파도역', icon: '🚉', shot: ['wide'] },
          { say: 'A', text: '박진우 기관사. 기관실 문, 또 열려 있네요. 규정 위반입니다.', shot: 'two' },
          { say: 'B', text: '보고합니다. 환기 중이었습니다. 바로 닫겠습니다.' },
          { say: 'A', text: '어제도 환기, 그제도 환기. 벌점 1점.' },
          { say: 'B', text: '…알겠습니다.', bubble: 'small' },
          { say: 'A', text: '작업복 단추 하나 풀렸어요. 1점 추가.' },
          { say: 'B', text: '알겠습니다.', bubble: 'small' },
          { silence: 2200 },
        ];
        if (C.C) beats.push(
          { say: 'C', text: '(소곤소곤) 야, 봤지? 수아 저거 매일이야. 딴 데는 대충 돌면서 여기만 하루 세 번!', bubble: 'small' },
          { say: 'C', text: '근데 있잖아… 진우 씨, 해군에서 사고 쳐서 쫓겨났대. 사람이 다쳤다나, 죽었다나.', bubble: 'small' });
        beats.push(
          { say: 'P', text: '(…한 마디도 안 하네. 왜지?)', bubble: 'thought' },
          { choice: { id: 'e1', title: '어떻게 할까?', opts: [{ v: 'speak', label: '🫢 "수아 씨, 좀 너무하잖아요"' }, { v: 'watch', label: '🤐 조용히 지켜본다' }] },
            then: {
              speak: [{ say: 'A', text: '모르면 빠지세요. 이건 저랑 저 사람 일입니다.' }, { say: 'B', text: '…괜찮습니다. 수아 씨 말이 맞습니다.', bubble: 'small' }],
              watch: [{ say: 'A', text: '내일 또 오겠습니다.' }],
            } },
          { zoomOut: 'B', t: 3000 },
          { say: 'B', text: '…네. 문 열어 두겠습니다.', bubble: 'small' },
          end('🚉 기관실 앞 순찰로', '진우는 끝까지 한 마디도 반박하지 않았다.'));
        return { cast: C, beats, place: 'metro', bgm: 'piano',
          resolve: r => { N.give('b_patrol'); if (C.C) N.give('b_rumor'); if (r.e1 === 'speak') { Soc.addFriend(c.sua.id, P, -3, -2, '참견'); Soc.addFriend(c.jin.id, P, 5, 4, '편들어 줌'); } } };
      },
    },
    { // 2화
      title: '국화',
      when: ch => day() > ch.at && hour() >= 5 && hour() <= 8 && awake(cast().kang),
      make: () => {
        const c = cast(); if (!c.kang) return null;
        return { cast: { A: c.kang, P: c.me }, venue: CAPE, bgm: 'calm', beats: [
          { weather: 'cloud' },
          { narr: '새벽 다섯 시. 바람의 곶. 아직 아무도 없는 시간.', who: '바람의 곶', icon: '🌊', shot: ['wide'] },
          { say: 'A', text: '…올해도 왔다, 수현아.', bubble: 'small', shot: 'close' },
          { say: 'A', text: '흰 국화. 네가 좋아했는지는 모르겠다. 물어본 적이 없으니까.' },
          { silence: 2600 },
          { say: 'A', text: '(욱…) 바닷바람만 맡아도 이 모양이니. 선장 자격이 없지.', bubble: 'small' },
          { say: 'A', text: '…거기 누구 있습니까?', shot: 'close' },
          { say: 'P', text: '(들켰다—)', bubble: 'thought' },
          { choice: { id: 'e2', title: '뭐라고 할까?', opts: [{ v: 'sorry', label: '🙇 "산책하다가… 죄송해요"' }, { v: 'ask', label: '🤔 "그 꽃, 누구한테 주는 거예요?"' }] },
            then: {
              sorry: [{ say: 'A', text: '승객분이 일찍도 나오셨군요. 아무것도 못 보신 겁니다. 아시겠죠?' }],
              ask: [{ say: 'A', text: '…VIP 고객님께만 알려 드리는 정보입니다. 고객님은 일반석이시고요.' }, { say: 'A', text: '(작게) …옛날 동료입니다.', bubble: 'small' }],
            } },
          { zoomOut: 'A', t: 3200 },
          end('🌼 국화', '이름 없는 꽃은 올해도 같은 자리에 놓였다.'),
        ], resolve: r => { N.give('b_mum'); if (r.e2 === 'ask') Soc.addFriend(c.kang.id, P, 3, 2, '조심스러운 질문'); } };
      },
    },
    { // 3화
      title: '버려진 국화',
      when: ch => (day() > ch.at || hour() >= (ch.atH || 0) + 3) && hour() >= 10 && hour() <= 18 && awake(cast().sua),
      make: () => {
        const c = cast(); if (!c.sua) return null;
        return { cast: { A: c.sua, P: c.me }, venue: CAPE, bgm: 'rain', beats: [
          { narr: '같은 날 오후. 같은 자리.', who: '바람의 곶', icon: '🌊', shot: ['wide'] },
          { say: 'A', text: '…또.', bubble: 'small', shot: 'close' },
          { say: 'A', text: '7년째. 기일마다 꼬박꼬박. 이름도 없이.' },
          { say: 'A', text: '박진우. 이런다고 오빠가 돌아와요?' },
          { narr: '수아는 꽃다발을 바다로 던졌다.', who: '', icon: '🌊' },
          { trans: 'wave' },
          { silence: 2600 },
          { say: 'A', text: '…뭘 봐요. 순찰 중입니다.' },
          { choice: { id: 'e3', title: '수아에게 말할까?', opts: [{ v: 'tell', label: '🗣️ "그거… 진우 씨가 놓은 게 아니에요"' }, { v: 'silent', label: '🤐 아무 말도 하지 않는다' }] },
            then: {
              tell: [{ say: 'A', text: '…뭐라고요?' }, { silence: 1800 }, { say: 'A', text: '증거 있어요? 없으면 그 사람 편 들지 마세요.' }, { say: 'A', text: '(…그런데 왜 이렇게 마음이 불편하지.)', bubble: 'thought' }],
              silent: [{ say: 'A', text: '오늘 오빠 기일이에요. …오늘은 벌점 안 매길게요.', bubble: 'small' }],
            } },
          { zoomOut: 'A', t: 3000 },
          end('🌊 버려진 국화', '수아는 일곱 번째 국화를 버렸다. 보낸 사람이 누군지도 모른 채.'),
        ], resolve: r => { N.give('b_thrown'); if (r.e3 === 'tell') { Soc.addFriend(c.sua.id, P, -2, 4, '불편한 진실의 조각'); N.chainState('B').doubt = true; } } };
      },
    },
    { // 4화 — 진우에게 🔑 익명의 국화
      title: '대신 진 사람',
      make: () => {
        const c = cast(); if (!c.jin) return null;
        return { cast: { A: c.jin, P: c.me }, place: 'metro', bgm: 'calm', beats: [
          { say: 'A', text: '…강선장님이, 국화를.', bubble: 'small', shot: 'close' },
          { silence: 2200 },
          { say: 'A', text: '보고합니다. 지금부터는 보고서에 없는 이야기입니다.' },
          { filter: 'sepia' }, { weather: 'storm' },
          { narr: '7년 전. 해군 야간 훈련. 파도가 갑판을 넘었다.', who: '7년 전', icon: '🌊', shot: ['wide'] },
          { film: [{ text: '"우현으로 돌린다!" — 당직 지휘관 강 대위' }, { text: '"막내야, 난간 잡아!"' }, { text: '…무전이 끊겼다.' }] },
          { say: 'A', text: '그날 저는 규칙 하나를 어겼습니다. 순찰 교대에 10분 늦었습니다.' },
          { say: 'A', text: '항로를 정한 건 선배님이었습니다. 하지만 제가 10분만 일찍 갔다면… 수현이 옆에 제가 있었을 겁니다.' },
          { weather: null }, { filter: null },
          { say: 'A', text: '그래서 기록에 제 이름을 썼습니다. 선배님은 계속 배를 타야 하는 사람이니까요.' },
          { say: 'A', text: '수아 씨가 매일 오는 거, 압니다. 그래서 문을 열어 둡니다. …원망할 곳이라도 있어야 하니까.', bubble: 'small' },
          { silence: 2600 },
          { choice: { id: 'e4', title: '뭐라고 할까?', opts: [{ v: 'carry', label: '🫂 "혼자 다 짊어지지 마요"' }, { v: 'truth', label: '❗ "수아 씨는 진실을 알아야 해요"' }] },
            then: {
              carry: [{ narr: '기관실 구석에서 길고양이 한 마리가 나와 진우의 발목에 몸을 비볐다.', who: '', icon: '🐈' }, { say: 'A', text: '…오구, 너까지 걱정하냐. 누가 이렇게 착하대.', bubble: 'small' }, { say: 'A', text: '…이상입니다.' }],
              truth: [{ say: 'A', text: '선배님을 원망하게 만들 순 없습니다. 이건 명령이 아니라 부탁입니다. …말하지 말아 주십시오.' }],
            } },
          { zoomOut: 'A', t: 3000 },
          end('⚓ 대신 진 사람', '"선배는 잘못 없습니다." 진우는 오늘도 그렇게 보고했다.'),
        ], resolve: r => { N.give('b_blame'); N.verify('b_rumor'); Soc.addFriend(c.jin.id, P, r.e4 === 'carry' ? 10 : 5, 8, '그날 밤 이야기'); } };
      },
    },
    { // 5화 — 강선장에게 🔑 대신 진 책임
      title: '녹음 테이프',
      make: () => {
        const c = cast(); if (!c.kang) return null;
        return { cast: { A: c.kang, P: c.me }, place: 'ferry', bgm: 'piano', beats: [
          { narr: '페리 터미널. 마지막 배가 떠난 뒤.', who: '페리 터미널', icon: '⛴️', shot: ['wide'] },
          { say: 'A', text: '…진우가 그렇게 말했습니까. "선배는 잘못 없다"고.', shot: 'close' },
          { silence: 2200 },
          { say: 'A', text: '틀렸습니다. 우현으로 돌리자고 한 건 저였어요. 파도를 못 읽었죠.' },
          { say: 'A', text: '진우는 불명예를 입었고, 저는 이 모자를 받았습니다. …멀미약 숨기기 딱 좋은 모자.', bubble: 'small' },
          { say: 'A', text: '(품에서 낡은 카세트테이프를 꺼낸다) 수현이의 마지막 무전입니다. 7년 동안 한 번도 못 틀었어요.' },
          { say: 'A', text: '이걸 수아 씨에게 건네면… 저는 이 배에서 내려야겠죠.' },
          { choice: { id: 'e5', title: '강선장에게', opts: [{ v: 'push', label: '👐 "지금 가요. 같이 가 줄게요"' }, { v: 'wait', label: '⏳ "준비될 때까지 기다릴게요"' }] },
            then: {
              push: [{ say: 'A', text: '…VIP석 하나 비워 두죠. 평생 무료로.' }, { say: 'A', text: '(작게) 고맙습니다.', bubble: 'small' }],
              wait: [{ say: 'A', text: '기다려 준다는 말, 처음 들어 봅니다.' }, { say: 'A', text: '…이틀만 주세요.', bubble: 'small' }],
            } },
          { zoomOut: 'A', t: 3000 },
          end('📼 녹음 테이프', '7년 동안 감지 않은 테이프가, 처음으로 주머니 밖으로 나왔다.'),
        ], resolve: r => { Soc.addFriend(c.kang.id, P, r.e5 === 'wait' ? 10 : 6, 8, '털어놓은 밤'); N.markGood(JIN); } };
      },
    },
    { // 6화
      title: '마지막 교신',
      when: ch => { const c = cast(); return day() >= ch.at + (ch.picks.e5 === 'wait' ? 2 : 1) && hour() >= 16 && hour() <= 20 && awake(c.sua) && awake(c.jin) && awake(c.kang); },
      make: ch => {
        const c = cast(); if (!c.sua || !c.jin || !c.kang) return null;
        const sorry = fp(c.sua) >= 35 || ch.picks.e3 === 'tell' || ch.doubt;
        const quit = ch.picks.e5 === 'push';
        const beats = [
          { weather: 'cloud' },
          { narr: '저녁. 바람의 곶.', who: '바람의 곶', icon: '🌅', shot: ['wide'] },
          { say: 'C', text: '수아 씨, 진우. 7년 늦었습니다.' },
          { say: 'A', text: '…강선장님이 왜 여기 계세요. 그리고 저 사람은 왜—' },
          { say: 'C', text: '국화, 제가 놓았습니다. 매년.' },
          { silence: 2200 },
          { say: 'C', text: '그날 밤 지휘관은 저였어요. 진우는… 제 잘못을 대신 졌습니다.' },
          { say: 'A', text: '거짓말. 보고서에는—', bubble: 'shake' },
          { say: 'C', text: '보고서는 진우가 썼으니까요. …이걸 들어 주세요.' },
          { slow: 2400 },
          { narr: '"…치직… 선배님들, 들리세요? …제가 난간을 놓쳤어요. 선배들 탓 아니에요. 진우 형한테, 미안하다고— 치직…"', who: '📻 한수현', icon: '📻' },
          { silence: 3600 },
          { pose: 'A', p: 'kneelCry', t: 1800 },
        ];
        if (sorry) beats.push(
          { say: 'A', text: '…오빠 바보. 끝까지 남 걱정만 하고.', bubble: 'small' },
          { say: 'A', text: '박진우 씨. …7년 동안, 매일. 죄송했습니다.' },
          { say: 'B', text: '보고합니다. …괜찮습니다. 정말, 괜찮습니다.', bubble: 'small' },
          { pose: 'B', p: 'bow', t: 1200 });
        else beats.push(
          { say: 'A', text: '…오늘은 순찰 안 합니다.', bubble: 'small' },
          { narr: '수아는 아무에게도 사과하지 않고 곶을 내려갔다. 아직은.', who: '', icon: '🌊' },
          { say: 'B', text: '…문은 계속 열어 두겠습니다.', bubble: 'small' });
        beats.push(quit
          ? { say: 'C', text: '선장직은 내려놓겠습니다. 이번엔 제 이름으로 책임지겠습니다.' }
          : { say: 'C', text: '배는 계속 몰겠습니다. 수현이가 못 본 바다까지. …멀미약은 두 배로 챙기고요.' });
        beats.push({ zoomOut: 'A', t: 3400 }, end('📻 마지막 교신', '"선배들 탓 아니에요." 7년 만에 도착한 무전.'));
        return { cast: { A: c.sua, B: c.jin, C: c.kang, P: c.me }, venue: CAPE, bgm: 'calm', beats,
          resolve: () => {
            N.give('b_tape');
            Soc.addFriend(c.sua.id, c.jin.id, sorry ? 30 : 10, sorry ? 25 : 8, '마지막 교신');
            Soc.addFriend(c.sua.id, c.kang.id, 5, 10, '마지막 교신');
            Soc.addFriend(c.jin.id, c.kang.id, 10, 10, '7년 만의 자백');
            Soc.addFriend(c.sua.id, P, 10, 12, '진실을 같이 들어 줌');
            c.sua.depression = Math.max(0, (c.sua.depression || 0) - 25);
            c.jin.depression = Math.max(0, (c.jin.depression || 0) - 20);
            ch.ending = { sorry, quit };
            N.markGood(SUA); N.markGood(KANG);
          } };
      },
    },
  ];

  // ---------------------------------------------------------
  // 카드를 내밀었을 때 (연쇄 전용 반응)
  // ---------------------------------------------------------
  const bye = { id: 'bye', label: '👋 잘 가' };
  const go = (k, text) => { const ch = N.chainState('B'); if (ch.ep === k && ch.queued !== k) N.play('B', k, true); return { text, close: true, options: [] }; };
  const react = {
    [JIN + ':b_mum']: (v, ch) => {
      if (ch.ep < 3) return null;
      if (fp(v) < 20) return { text: '…보고드릴 내용이 없습니다.', options: [bye] };
      return go(3, '…잠깐, 기관실로 와 주시겠습니까.');
    },
    [JIN + ':b_rumor']: () => ({ text: '…사실입니다. 기록상으로는, 제 책임입니다.', options: [bye] }),
    [JIN + ':b_thrown']: () => ({ text: '…알고 있습니다. 버려도 됩니다. 버릴 곳이 있어야 하니까요.', options: [bye] }),
    [KANG + ':b_blame']: (v, ch) => {
      if (ch.ep < 4) return null;
      if (fp(v) < 15) return { text: '일반석 고객님과 나눌 이야기는 아닌 것 같군요.', options: [bye] };
      return go(4, '…여기서 할 얘기가 아니군요. 터미널로 가시죠.');
    },
    [KANG + ':b_thrown']: () => ({ text: '…버린다고요. 그렇겠죠. 받을 이유가 없으니까.', options: [bye] }),
    [SUA + ':b_mum']: (v, ch) => { ch.doubt = true; return { text: '…강선장님이? 왜 그분이 오빠한테… 아니, 됐어요. 순찰 가야 해요.', options: [bye] }; },
    [SUA + ':b_blame']: (v, ch) => {
      if (ch.ep >= 6) return null;
      Soc.addFriend(v.id, P, -6, -4, '증거 없는 편들기');
      return { text: '그걸 누가 증명하는데요? 증거도 없이 그 사람 편 들지 마세요.', options: [{ id: 'bye', label: '😶 …미안해요' }] };
    },
    [SUA + ':b_patrol']: () => ({ text: '순찰 동선은 자경단 재량입니다. 사적인 질문은 받지 않습니다.', options: [bye] }),
  };
  eps.forEach((e, k) => { const m0 = e.make; e.make = function (ch) { const c = m0.apply(this, arguments); if (c && c.beats && FM.chainFrame) try { FM.chainFrame(c.beats, '해군의 밤', k, eps.length, e.title, eps[k + 1] && eps[k + 1].title, 'LB' + k); } catch (er) { /* 그대로 */ } return c; }; });
  N.chain('B', { title: '해군의 밤', cast: [KANG, JIN, SUA], eps, react });

  // 신의 툴: 다음 화 바로 보기 (조건 무시)
  if (FM.Vig && FM.Vig.KINDS) {
    FM.Vig.KINDS.chainB = '⚓ 비밀 연쇄 「해군의 밤」 다음 화';
    const origRun = FM.Vig.run;
    FM.Vig.run = function (kind) {
      if (kind === 'chainB') {
        const ch = N.chainState('B');
        if (ch.done) return FM.UI.toast('⚓ 「해군의 밤」은 이미 끝까지 봤어요');
        if (ch.ep === 3) N.give('b_mum', true);
        if (ch.ep === 4) N.give('b_blame', true);
        if (!N.play('B', ch.ep, true)) FM.UI.toast('⚓ 수아·진우·강선장 중 누군가 섬에 없어요');
        return;
      }
      return origRun.apply(this, arguments);
    };
  }
})();
