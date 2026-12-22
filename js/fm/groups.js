/* =========================================================
 *  모임 — 친구 이상인 주민 셋 이상이 서로 이어지면 모임이 생겨요.
 *   · 이름은 구성원의 공통 취미로 · 정기 모임 장소 · 요일
 *   · 모임 날 그 시간엔 구성원이 실제로 그 장소에 모여요 (지도에 보임)
 *   · 드라마: 결성 · 정기 모임 일상 · 「끼워 줄래?」 · 「모임 해체 위기」
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM, Sim = FM.Sim, Soc = FM.Soc;
  if (!Sim || !Soc || !FM.Cut) return;
  const S = () => Sim.get();
  const day = () => Sim.time.day(), hour = () => Sim.time.hour();
  const pick = a => a[(Math.random() * a.length) | 0];
  const chance = p => Math.random() < p;
  const key = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
  const relRO = (a, b) => S().rel[key(a, b)] || null;
  const stage = (a, b) => (relRO(a, b) || {}).friendship_stage;
  const fr = (a, b) => ['FRIEND', 'GOOD_FRIEND', 'BEST_FRIEND'].includes(stage(a, b));
  const adults = () => S().villagers.filter(v => !v.child && !v.staff && !v.visitor && v.castId);
  const awake = v => v && !v.sceneId && !v.talkingToPlayer && !(v.status && v.status.hospital) && v.loc !== 'metro' && !(Sim.asleep && Sim.asleep(v, hour()));
  const st = () => { const s = S(); return s.groups || (s.groups = { list: [], n: 0, dDay: -1 }); };
  const DAYS = ['월', '화', '수', '목', '금', '토', '일'];

  // 취미 → [모임 이름, 장소, 요일(0=월), 시작 시각]
  const KIND = {
    fish: ['새벽 낚시회', 'fishpier', 5, 6], ghost: ['섬 괴담 동호회', 'alley', 4, 21], food: ['맛집 탐방단', 'matsuri', 2, 19],
    band: ['몰래 밴드', 'busk', 3, 20], cat: ['고양이 집사회', 'library', 6, 15], art: ['스케치 산책회', 'cliff_lawn', 1, 16],
    green: ['흙 묻은 손 모임', 'orchard', 0, 9], sport: ['새벽 운동반', 'beach', 2, 7], talk: ['수다 회관', 'cafe', 4, 15],
  };
  const HOBBY = {
    c18: ['fish'], c26: ['fish'], c38: ['fish', 'sport'], c35: ['fish', 'food'], c23: ['fish'],
    c03: ['ghost'], c27: ['ghost', 'art'], c37: ['ghost'], c05: ['ghost', 'green'], c15: ['ghost'],
    c31: ['food', 'talk'], c11: ['food'], c19: ['food'], c36: ['food'], c34: ['food', 'talk'],
    c12: ['band'], c21: ['band', 'art'], c32: ['band'], c02: ['band', 'talk'],
    c08: ['cat'], c20: ['cat'], c04: ['cat'], c33: ['cat'], c14: ['cat', 'talk'], c28: ['cat'],
    c24: ['art'], c40: ['art'], c10: ['art'], c30: ['art'], c07: ['art'],
    c06: ['green'], c22: ['green'], c01: ['green'], c25: ['green'], c29: ['green'], c17: ['green'],
    c16: ['sport'], c13: ['sport'], c09: ['sport'], c39: ['sport', 'talk'],
  };
  function kindOf(ids) {
    const n = {};
    for (const id of ids) { const v = Sim.byId(id); for (const h of (v && HOBBY[v.castId]) || []) n[h] = (n[h] || 0) + 1; }
    const used = new Set(st().list.filter(g => !g.gone).map(g => g.kind));
    const best = Object.entries(n).filter(([k, c]) => c >= 2 && !used.has(k)).sort((a, b) => b[1] - a[1])[0];
    return best ? best[0] : (used.has('talk') ? null : 'talk');
  }
  const inGroup = id => st().list.find(g => !g.gone && g.ids.includes(id));
  const members = g => g.ids.map(id => Sim.byId(id)).filter(Boolean);
  const gName = g => KIND[g.kind][0];

  // ---------------------------------------------------------
  // 드라마
  // ---------------------------------------------------------
  const line = (who, text, small) => { const b = { say: who, text }; if (small) b.bubble = 'small'; return b; };
  const N = t => ({ narr: t, who: '' });
  function castOf(vs) { const c = {}; ['A', 'B', 'C', 'D'].forEach((k, i) => { if (vs[i]) c[k] = vs[i]; }); return c; }
  function playC(c, force) { return force ? FM.Cut.manual(() => FM.Cut.enqueue(c, true)) : FM.Cut.enqueue(c); }
  function base(g, sub, vs, beats, extra) {
    return Object.assign({ cast: castOf(vs), beats, place: KIND[g.kind][1], dkind: 'group', theme: 'chain', sub, epLabel: `모임 · ${gName(g)}`, bgm: 'calm' }, extra || {});
  }
  function formDrama(g) {
    const vs = members(g).slice(0, 4), [A, B, C] = vs, nm = gName(g), [, , wd, h] = KIND[g.kind];
    return base(g, `${nm} 결성`, vs, [
      N('셋이 같은 자리에 앉은 게, 벌써 몇 번째인지 모르겠다.'),
      line('A', '우리 맨날 이렇게 모이는데.'),
      line('B', '…그러게. 약속한 것도 아닌데.'),
      { silence: 1800 },
      line('C', '그럼 약속하자. 이름도 붙이고.'),
      line('A', `${nm}. 어때?`),
      line('B', '…촌스러워.', true),
      line('C', '그래서 좋아.'),
      N(`${DAYS[wd]}요일 ${h}시. 그렇게 정해졌다.`),
      { zoomOut: 'A', t: 2800 },
      { outcome: 'next', endText: [`${nm} 결성`, `${vs.map(v => v.name).join(' · ')}`] },
    ]);
  }
  const MEET = {
    fish: ['N:새벽 다섯 시 반. 아직 깜깜한 부두에 찌 불빛이 몇 개.', 'A:…입질 왔다.', 'B:쉿.', '_', 'C:오늘은 아무도 못 잡을 것 같은데.', 'A:그래도 나오는 거지, 뭐.'],
    ghost: ['N:골목 끝 가로등 하나. 손전등 불빛 셋.', 'A:여기서 밤마다 발소리가 난대.', 'B:…그거 너 발소리야.', 'C:조용. 들려?', '_', 'A:…고양이네.', 'b:다음 주에 다시 오자.'],
    food: ['N:포장마차 불빛 아래 젓가락이 오간다.', 'A:이번 주 점수, 몇 점?', 'B:칠 점. 국물이 아쉬워.', 'C:난 구 점. 같이 먹으니까.', 'a:…그건 반칙이야.'],
    band: ['N:버스킹 무대 뒤. 아무도 모르는 연습 시간.', 'A:하나, 둘—', 'N:음이 한 번 어긋나고, 다시 맞는다.', 'B:…방금 거 좋았다.', 'C:녹음 안 했지?', 'a:안 했어. 그래서 좋은 거야.'],
    cat: ['N:창가 자리. 고양이 사진이 테이블 위에 펼쳐진다.', 'A:이번 주 우리 애 사진.', 'B:…또 자는 사진이네.', 'C:자는 게 제일 예뻐.', 'b:인정.'],
    art: ['N:언덕 잔디. 스케치북 세 권이 나란히.', 'A:노을 색, 아직 안 나와.', 'B:5분만 더 기다려 봐.', '_', 'C:…지금.', 'N:세 사람의 연필이 동시에 움직인다.'],
    green: ['N:흙 냄새 나는 오전. 장갑 낀 손들.', 'A:이 싹, 지난주엔 없었는데.', 'B:우리가 물 줬잖아.', 'C:…다음 주엔 꽃 피겠다.', 'a:그럼 다음 주에도 와야겠네.'],
    sport: ['N:해 뜨기 직전의 모래사장. 발자국이 나란히 찍힌다.', 'A:한 바퀴 더!', 'B:…숨 좀 쉬고.', 'C:오늘은 끝까지 같이 가자.', 'N:파도가 발자국을 지운다. 내일 또 찍힐 자리.'],
    talk: ['N:늘 앉는 구석 자리. 찻잔이 비어도 아무도 일어나지 않는다.', 'A:그래서, 이번 주엔 무슨 일 있었어?', 'B:별일 없었어. 그게 좋았어.', 'C:…나도.', 'a:그럼 별일 없는 얘기나 하자.'],
  };
  const bt = l => { if (l === '_') return { silence: 1800 }; const k = l[0], t = l.slice(2); if (k === 'N') return N(t); return line(k.toUpperCase(), t, k !== k.toUpperCase()); };
  function meetDrama(g) {
    const vs = members(g).filter(awake).slice(0, 3); if (vs.length < 3) return null;
    return base(g, '정기 모임', vs, MEET[g.kind].map(bt).concat([{ zoomOut: 'A', t: 2600 }, { outcome: 'next', endText: [gName(g), `${DAYS[KIND[g.kind][2]]}요일의 정기 모임`] }]),
      { resolve: () => { const ms = members(g); for (let i = 0; i < ms.length; i++) for (let j = i + 1; j < ms.length; j++) Soc.addFriend(ms[i].id, ms[j].id, 2, 1, '정기 모임'); } });
  }
  function joinDrama(g, X) {
    const vs = members(g).filter(awake).slice(0, 2); if (vs.length < 2) return null;
    const P = S().player; const nm = gName(g);
    const cast = { A: X, B: vs[0], C: vs[1], P };
    return { cast, place: KIND[g.kind][1], dkind: 'group', theme: 'chain', sub: '끼워 줄래?', epLabel: `모임 · ${nm}`, bgm: 'calm', byPlayer: true,
      beats: [
        N(`${nm} 모임 자리. 조금 떨어진 곳에 ${X.name}이(가) 서성인다.`),
        line('B', '그래서 다음 주엔—', true),
        N('웃음소리. 그쪽을 힐끔 보다가, 다시 딴 데를 본다.'),
        line('A', '…', true),
        line('P', '(저기 계속 서 있네)', true),
        { choice: { id: 'jn', title: `${X.name}을(를) 소개해 줄까?`, opts: [{ v: 'y', label: '"이쪽은 내 친구야. 같이 해도 돼?"' }, { v: 'n', label: '(그냥 지나간다)' }] },
          then: {
            y: [line('P', `${X.name}, 이리 와. 얘들아, 같이 해도 되지?`), line('B', '…어? 당연하지.'), line('C', '자리 하나 더 가져올게.'), line('A', '…고마워.', true), N('의자가 하나 늘었다.')],
            n: [N(`${X.name}은(는) 한참 서 있다가, 조용히 돌아섰다.`)],
          } },
        { zoomOut: 'A', t: 2600 },
        { outcome: 'next', endText: ['끼워 줄래?', nm] },
      ],
      resolve: r => {
        if (r && r.jn === 'y' && !inGroup(X.id) && g.ids.length < 6) { g.ids.push(X.id); for (const m of members(g)) if (m !== X) Soc.addFriend(m.id, X.id, 8, 4, '모임 합류'); Soc.addFriend(X.id, 'P', 6, 3, '모임 소개'); FM.UI && FM.UI.toast(`${X.name}이(가) ${nm}에 들어갔어요`); }
        else g.asked = Object.assign(g.asked || {}, { [X.id]: day() });
      } };
  }
  function crisisDrama(g, A, B) {
    const others = members(g).filter(v => v !== A && v !== B && awake(v)); const C = others[0];
    const nm = gName(g);
    const cast = { A, B }; if (C) cast.C = C;
    const beats = [
      N(`${nm} 모임 날. 늘 앉던 자리 둘이 서로 가장 멀리 떨어져 있다.`),
      line('A', '…쟤 오면 나 안 와.'),
      line('B', '나도 마찬가지야.'),
      { silence: 2400 },
    ];
    if (C) beats.push(line('C', '…그럼 이 모임, 오늘이 마지막이야?'), N('대답이 없다.'));
    beats.push({ zoomOut: 'A', t: 2800 }, { outcome: 'next', endText: ['모임 해체 위기', `${nm}이(가) 흔들리고 있어요`] });
    return { cast, beats, place: KIND[g.kind][1], dkind: 'group', theme: 'chain', sub: '모임 해체 위기', epLabel: `모임 · ${nm}`, bgm: 'piano' };
  }

  // ---------------------------------------------------------
  // 하루 점검: 결성 · 위기 · 해체 · 끼워 줄래?
  // ---------------------------------------------------------
  function daily() {
    const x = st(); const vs = adults();
    // 위기 → 사흘 안에 화해 못 하면 해체
    for (const g of x.list) {
      if (g.gone) continue;
      g.ids = g.ids.filter(id => Sim.byId(id));
      if (g.crisis) {
        const [a, b] = g.crisis.pair; const s0 = stage(a, b);
        if (s0 && s0 !== 'FOE' && s0 !== 'AWKWARD') { g.crisis = null; }
        else if (day() - g.crisis.d >= 3) { g.ids = g.ids.filter(id => id !== b); g.crisis = null; FM.UI && FM.UI.toast(`${Sim.nameOf(b)}이(가) ${gName(g)}를 떠났어요`); }
      }
      if (g.ids.length < 3) { g.gone = day(); FM.UI && FM.UI.toast(`${gName(g)}이(가) 흩어졌어요`); continue; }
      if (!g.crisis) {
        for (let i = 0; i < g.ids.length; i++) for (let j = i + 1; j < g.ids.length; j++) {
          const s0 = stage(g.ids[i], g.ids[j]);
          if (s0 === 'FOE' || s0 === 'AWKWARD') { g.crisis = { pair: [g.ids[i], g.ids[j]], d: day() }; const c = crisisDrama(g, Sim.byId(g.ids[i]), Sim.byId(g.ids[j])); if (c) playC(c); i = 99; break; }
        }
      }
    }
    // 결성: 서로 다 친구인 세 사람 (모임 없는 사람끼리)
    if (x.list.filter(g => !g.gone).length < 6) {
      const free = vs.filter(v => !inGroup(v.id));
      outer: for (let i = 0; i < free.length; i++) for (let j = i + 1; j < free.length; j++) {
        if (!fr(free[i].id, free[j].id)) continue;
        for (let k = j + 1; k < free.length; k++) {
          if (!fr(free[i].id, free[k].id) || !fr(free[j].id, free[k].id)) continue;
          const ids = [free[i].id, free[j].id, free[k].id];
          const kind = kindOf(ids); if (!kind) continue;
          // 셋 모두와 친한 사람이 더 있으면 함께
          for (const v of free) if (!ids.includes(v.id) && ids.length < 5 && ids.every(id => fr(id, v.id))) ids.push(v.id);
          const g = { id: 'g' + (++x.n), kind, ids, since: day() };
          x.list.push(g);
          playC(formDrama(g));
          break outer;
        }
      }
    }
    // 끼워 줄래?: 모임 구성원 한 명과만 친한 바깥 사람 (플레이어가 근처에 있을 때 정기 모임에서)
  }
  FM.bus.on('day', () => { try { daily(); } catch (e) { console.error('groups day', e); } });

  // 정기 모임: 그 요일 그 시각에 구성원이 장소로 모임
  const weekday = () => ((day() - 1) % 7 + 7) % 7;
  function gather(g) {
    const [, place, , ] = KIND[g.kind]; const d = Sim.placeDoor && Sim.placeDoor(place); if (!d) return 0;
    let n = 0;
    members(g).forEach((v, i) => {
      if (!awake(v) || v.act && v.act.id === 'work') return;
      const a = (i / g.ids.length) * Math.PI * 2;
      if (Sim.planRoute(v, { loc: 'island', x: d.x + Math.cos(a) * 1.6, z: d.z + 2.2 + Math.sin(a) * 1.6 })) { v.groupMeet = { g: g.id, until: S().time + 120 }; n++; }
    });
    return n;
  }
  FM.bus.on('hour', h => {
    try {
      const x = st();
      for (const g of x.list) {
        if (g.gone || g.crisis) continue;
        const [, , wd, hh] = KIND[g.kind];
        if (weekday() !== wd || h !== hh || g.lastMeet === day()) continue;
        g.lastMeet = day();
        if (gather(g) < 3) continue;
        // 모임 드라마: 한 주 걸러 한 번, 하루 하나
        if (x.dDay !== day() && (g.meets = (g.meets || 0) + 1) % 2 === 1) { const c = meetDrama(g); if (c && playC(c) !== false) x.dDay = day(); }
        // 바깥에서 맴도는 사람: 구성원 한 명과 친구 · 모임 없음
        const X = adults().find(v => !inGroup(v.id) && awake(v) && g.ids.some(id => fr(id, v.id)) && !(g.asked && g.asked[v.id] && day() - g.asked[v.id] < 7));
        const p = S().player;
        if (X && g.ids.length < 6 && chance(0.6) && p && p.loc === 'island') {
          const c = joinDrama(g, X); if (c) setTimeout(() => playC(c, true), 1500);
        }
      }
    } catch (e) { console.error('groups hour', e); }
  });

  // 수첩 프로필에 소속 모임 한 줄
  const oPE = FM.Note && FM.Note.pageExtra;
  if (FM.Note) FM.Note.pageExtra = v => { const g = inGroup(v.id); const s0 = oPE ? oPE(v) : ''; if (!g) return s0; const [nm, pl, wd, h] = KIND[g.kind]; const plN = (FM.MAP && FM.MAP.P[pl] && FM.MAP.P[pl].name) || pl; return s0 + `<div class="nt-solo"><b>모임</b> ${nm} · ${DAYS[wd]}요일 ${h}시 · ${plN}<br><small>${members(g).map(m => m.name).join(' · ')}</small></div>`; };

  FM.Groups = { st, KIND, HOBBY, daily, gather, inGroup, form: formDrama, meet: meetDrama, join: joinDrama, crisis: crisisDrama };
  if (FM.Vig && FM.Vig.KINDS) {
    FM.Vig.KINDS.grpMeet = '모임 정기 모임 드라마';
    const o = FM.Vig.run;
    FM.Vig.run = function (kind) {
      if (kind === 'grpMeet') {
        let g = st().list.find(g => !g.gone);
        if (!g) { const vs = adults().filter(awake).slice(0, 3); if (vs.length < 3) return FM.UI.toast('주민이 부족해요'); g = { id: 'gT', kind: kindOf(vs.map(v => v.id)) || 'talk', ids: vs.map(v => v.id), since: day() }; }
        const c = meetDrama(g) || formDrama(g); return playC(c, true);
      }
      return o.apply(this, arguments);
    };
  }
})();
