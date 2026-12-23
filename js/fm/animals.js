// =========================================================
// 섬의 동물 · 떨어진 물건
//  - 길고양이(마을 곳곳) · 강아지(반려동물 파크) · 아이가 키우는 반려동물(아이를 따라다님)
//  - 걷기 / 앉기 / 웅크려 자기 / 꼬리 흔들기, 사람이 다가오면 강아지는 반기고 고양이는 앉거나 피함
//  - 주민 장면에서 쓰는 API: near · hold · release · drop(물건) · pickUp
//  - 저장하지 않음(매번 새로 배치). 섬 화면일 때만 그림
// =========================================================
(function () {
  const FM = window.FM, ISLE = window.ISLE, T = FM.T;
  if (!FM.W || !ISLE || !ISLE.M || !ISLE.M.h) return;
  const H = ISLE.M.h, { sphere, box, cyl, capsule, mesh } = H;
  const mat = c => H.mat(c);
  const S = () => FM.Sim.get();
  const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
  const ok = (x, z) => { try { return !T.inWater(x, z) && T.height(x, z) > 0.15; } catch (e) { return true; } };
  const canWalk = (x0, z0, x1, z1) => { try { return T.canWalk ? T.canWalk(x0, z0, x1, z1) : true; } catch (e) { return true; } };

  // ---------------------------------------------------------
  // 모델
  // ---------------------------------------------------------
  const CAT_COL = [[0xf2a65a, 0xfff1de], [0x9a9aa8, 0xeeeef2], [0x3b3640, 0x3b3640], [0xfbf6ee, 0xf0c9a8], [0xc9a27a, 0xfff6e8]];
  const DOG_COL = [[0xf3dfb8, 0xfff6e6, 0xc79a62], [0xc98a4a, 0xf6e3c6, 0x8a5a33], [0xfbfbf8, 0xffffff, 0x9a6a44], [0x45403c, 0xd8c6b0, 0x2e2a28], [0xe8c48a, 0xfff2da, 0xd8a868]];
  function build(kind, col, collar) {
    const cat = kind === 'cat';
    const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
    const [c0, c1, c2] = col, m0 = mat(c0), m1 = mat(c1), m2 = mat(c2 || c0), dark = mat(0x2a2326), pink = mat(0xf2a0a8);
    const L = cat ? 0.3 : 0.34, R = cat ? 0.15 : 0.18, legH = cat ? 0.2 : 0.24;
    const torso = mesh(capsule(R, L), m0, 0, legH + R * 0.85, 0); torso.rotation.x = Math.PI / 2; body.add(torso);
    const belly = mesh(sphere(R * 0.9), m1, 0, legH + R * 0.62, 0.02); belly.scale.set(0.9, 0.7, 1.6); body.add(belly);
    // 머리
    const head = new THREE.Group(); head.position.set(0, legH + R * 1.7, L / 2 + R * 0.75); body.add(head);
    const hr = cat ? 0.17 : 0.19;
    const sk = mesh(sphere(hr), m0, 0, 0, 0); sk.scale.set(1.08, 0.95, 0.98); head.add(sk);
    const muz = mesh(sphere(hr * (cat ? 0.5 : 0.6)), m1, 0, -hr * 0.32, hr * 0.78); muz.scale.set(1.25, 0.8, cat ? 0.7 : 1.05); head.add(muz);
    head.add(mesh(sphere(cat ? 0.03 : 0.042), cat ? pink : dark, 0, -hr * (cat ? 0.12 : 0.1), hr * (cat ? 1.07 : 1.24)));
    for (const sx of [-1, 1]) {
      const eye = mesh(sphere(0.032), dark, sx * hr * 0.42, hr * 0.12, hr * 0.86); eye.scale.set(0.8, 1.15, 0.6); head.add(eye);
      head.add(mesh(sphere(0.011), mat(0xffffff), sx * hr * 0.42 + 0.01, hr * 0.2, hr * 0.93));
      if (cat) {   // 뾰족 귀
        const ear = mesh(H.roundCone(0.085, 0.17), m0, sx * hr * 0.55, hr * 0.7, -0.02); ear.rotation.z = -sx * 0.35; ear.rotation.x = -0.1; head.add(ear);
        const inn = mesh(H.roundCone(0.05, 0.11), pink, sx * hr * 0.55, hr * 0.72, 0.015); inn.rotation.z = -sx * 0.35; inn.rotation.x = -0.1; head.add(inn);
      } else {     // 늘어진 귀
        const ear = mesh(sphere(0.1), m2, sx * hr * 0.92, hr * 0.12, -0.02); ear.scale.set(0.45, 1.25, 0.8); ear.rotation.z = sx * 0.25; head.add(ear);
      }
      head.add(mesh(sphere(0.028), mat(cat ? 0xffb3b8 : 0xffb0a0), sx * hr * 0.62, -hr * 0.22, hr * 0.7));   // 볼터치
    }
    if (collar) { const cl = mesh(new THREE.TorusGeometry(hr * 0.78, 0.022, 6, 18), mat(collar), 0, -hr * 0.62, -hr * 0.12); cl.rotation.x = Math.PI / 2 - 0.25; head.add(cl); head.add(mesh(sphere(0.03), mat(0xffd84a), 0, -hr * 0.86, hr * 0.55)); }
    // 다리 (엉덩이 피벗)
    const legs = [];
    for (const [lx, lz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
      const g = new THREE.Group(); g.position.set(lx * R * 0.55, legH + 0.02, lz * L * 0.45); body.add(g);
      const lg = mesh(cyl(0.045, 0.05, legH), lz > 0 ? m0 : m0, 0, -legH / 2, 0); g.add(lg);
      g.add(mesh(sphere(0.055), m1, 0, -legH + 0.02, 0.015));
      legs.push(g);
    }
    // 꼬리
    const tail = new THREE.Group(); tail.position.set(0, legH + R * 1.1, -L / 2 - R * 0.75); body.add(tail);
    if (cat) { const t1 = mesh(cyl(0.035, 0.04, 0.42), m0, 0, 0.2, 0); tail.add(t1); tail.add(mesh(sphere(0.04), c0 === 0xf2a65a ? m1 : m0, 0, 0.42, 0)); tail.rotation.x = -0.5; }
    else { const t1 = mesh(cyl(0.035, 0.05, 0.2), m0, 0, 0.1, 0); tail.add(t1); tail.add(mesh(sphere(0.045), m1, 0, 0.21, 0)); tail.rotation.x = -0.7; }
    root.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
    torso.castShadow = true;   // 그림자는 몸통만 (모바일 부담 줄이기)
    return { root, body, head, legs, tail, cat, legH, R };
  }

  // 떨어진 물건
  const DROP = {
    keys: () => { const g = new THREE.Group(); const ring = mesh(new THREE.TorusGeometry(0.07, 0.014, 6, 16), mat(0xd8d8e0), 0, 0.02, 0); ring.rotation.x = Math.PI / 2; g.add(ring); const k = mesh(box(0.04, 0.02, 0.16, 0.01), mat(0xf2c94c), 0.07, 0.02, 0.08); k.rotation.y = 0.6; g.add(k); return g; },
    wallet: () => { const g = new THREE.Group(); g.add(mesh(box(0.22, 0.06, 0.15, 0.02), mat(0xb5603a), 0, 0.03, 0)); g.add(mesh(box(0.05, 0.065, 0.06, 0.01), mat(0xf2c94c), 0.1, 0.03, 0)); return g; },
    apple: () => { const g = new THREE.Group(); g.add(mesh(sphere(0.09), mat(0xe2463f), 0, 0.09, 0)); const st = mesh(cyl(0.008, 0.01, 0.05), mat(0x6b4a2b), 0, 0.19, 0); g.add(st); const lf = mesh(sphere(0.03), mat(0x6cc070), 0.03, 0.2, 0); lf.scale.set(1.4, 0.4, 0.8); g.add(lf); return g; },
    hat: () => { const g = new THREE.Group(); g.add(mesh(cyl(0.2, 0.2, 0.02), mat(0xf2d9a0), 0, 0.01, 0)); g.add(mesh(cyl(0.11, 0.12, 0.12), mat(0xf2d9a0), 0, 0.08, 0)); g.add(mesh(cyl(0.122, 0.122, 0.03), mat(0xff8fb1), 0, 0.05, 0)); return g; },
    letter: () => { const g = new THREE.Group(); g.add(mesh(box(0.2, 0.01, 0.13, 0.005), mat(0xfff8ec), 0, 0.01, 0)); g.add(mesh(sphere(0.022), mat(0xe2463f), 0, 0.02, 0)); return g; },
  };

  // 하트 · zZ 말풍선 (동물 위)
  const fxTex = {};
  function fxTexture(k) {
    if (fxTex[k]) return fxTex[k];
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d');
    if (k === 'heart') { g.fillStyle = '#ff6f91'; g.beginPath(); g.moveTo(32, 54); g.bezierCurveTo(4, 34, 10, 8, 32, 22); g.bezierCurveTo(54, 8, 60, 34, 32, 54); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 4; g.stroke(); }
    else if (k === 'note') { g.fillStyle = '#7aa8ff'; g.font = 'bold 44px sans-serif'; g.textAlign = 'center'; g.fillText('♪', 32, 48); }
    else { g.fillStyle = '#8fa4d8'; g.font = 'bold 30px sans-serif'; g.fillText('z', 14, 50); g.font = 'bold 40px sans-serif'; g.fillText('Z', 30, 34); }
    const t = new THREE.CanvasTexture(cv); fxTex[k] = t; return t;
  }

  // ---------------------------------------------------------
  // 상태
  // ---------------------------------------------------------
  const A = { list: [], drops: [], fx: [], group: null, built: false, t: 0 };
  const CAT_HOMES = [[-80, 18], [-71, 16], [-28, 10], [0, 70], [-30, 84], [36, -2], [-72, 38], [-92, 64]];
  const CAT_NAMES = ['치즈', '나비', '까망', '두부', '호떡', '모찌', '보리', '구름'];
  const DOG_NAMES = ['몽이', '해피', '초코', '별이', '감자'];
  function freeNear(x, z, r) { for (let i = 0; i < 14; i++) { const a = Math.random() * 6.283, d = Math.random() * r, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; if (ok(px, pz) && canWalk(x, z, px, pz)) return [px, pz]; } return [x, z]; }
  function add(o) {
    const col = o.kind === 'cat' ? CAT_COL[o.ci % CAT_COL.length] : DOG_COL[o.ci % DOG_COL.length];
    const m = build(o.kind, col, o.collar);
    const a = Object.assign({ id: 'an' + A.list.length + '_' + Math.floor(Math.random() * 1e5), x: o.home[0], z: o.home[1], ry: Math.random() * 6.28, mode: 'idle', t: rnd(1, 4), tx: null, tz: null, wag: 0, sitK: 0, lieK: 0, walkP: 0, rad: o.kind === 'cat' ? 6 : 5 }, o, { m });
    m.root.scale.setScalar(o.kind === 'cat' ? 1.3 : 1.45);
    A.group.add(m.root); A.list.push(a); return a;
  }
  function spawn() {
    if (A.built || !FM.W.scene) return;
    A.group = new THREE.Group(); A.group.name = 'animals'; FM.W.scene.add(A.group); A.built = true;
    CAT_HOMES.forEach(([x, z], i) => { if (!ok(x, z)) return; add({ kind: 'cat', ci: i, home: [x, z], name: CAT_NAMES[i % CAT_NAMES.length], x: x + rnd(-2, 2), z: z + rnd(-2, 2) }); });
    for (let i = 0; i < 4; i++) add({ kind: 'dog', ci: i, home: [-62 + rnd(-2, 2), 27 + rnd(-2, 2)], name: DOG_NAMES[i], collar: [0xff6f91, 0x5aa9ff, 0xffb347, 0x7fcf9a][i], rad: 6 });
  }

  // 아이 반려동물: 섬에 나온 아이를 따라다님
  function syncKidPets() {
    const kids = S().villagers.filter(v => v.child && v.child.k2 && v.child.k2.pet && !v.child.k2.pet.dead && ['dog', 'cat'].includes(v.child.k2.pet.kind));
    for (const K of kids) {
      const p = K.child.k2.pet;
      let a = A.list.find(q => q.owner === K.id);
      if (!a) a = add({ kind: p.kind, ci: (p.name.charCodeAt(0) || 0) % 5, home: [K.x, K.z], name: p.name, owner: K.id, collar: p.kind === 'dog' ? 0xff6f91 : 0x9b87f5, x: K.x - 1, z: K.z - 1 });
      a.ownerOut = K.loc === 'island';
      if (!a.ownerOut) { a.m.root.visible = false; continue; }
      if (!a.m.root.visible) { a.x = K.x - 1; a.z = K.z - 1; }
    }
    for (const a of A.list) if (a.owner && !kids.some(K => K.id === a.owner)) { A.group.remove(a.m.root); a.dead = true; }
    A.list = A.list.filter(a => !a.dead);
  }

  // ---------------------------------------------------------
  // 행동
  // ---------------------------------------------------------
  const ents = () => { const s = S(); return s.villagers.filter(v => v.loc === 'island').concat([s.player].filter(p => p && p.loc === 'island')); };
  function think(a, dt, near) {
    const s = S();
    if (a.hold) {   // 장면이 붙잡고 있음
      if (s.realT > a.hold.until) { a.hold = null; a.mode = 'idle'; a.t = rnd(1, 3); }
      else { a.tx = a.hold.x; a.tz = a.hold.z; a.mode = a.hold.x != null && Math.hypot(a.hold.x - a.x, a.hold.z - a.z) > 0.25 ? 'walk' : a.hold.pose || 'sit'; if (a.hold.face) a.faceTo = a.hold.face; return; }
    }
    // 주인 따라가기
    if (a.owner) {
      const K = FM.Sim.byId(a.owner);
      if (K && K.loc === 'island') {
        const d = Math.hypot(K.x - a.x, K.z - a.z);
        if (d > 2.2) { const ang = Math.atan2(a.x - K.x, a.z - K.z); a.tx = K.x + Math.sin(ang) * 1.3; a.tz = K.z + Math.cos(ang) * 1.3; a.mode = 'walk'; a.fast = d > 5; return; }
        if (a.mode === 'walk') { a.mode = K.moving ? 'idle' : 'sit'; a.t = rnd(2, 5); a.faceTo = K; }
      }
    }
    // 가까운 사람 반응
    const n = near;
    if (n && n.d < (a.kind === 'dog' ? 5 : 3)) {
      if (a.kind === 'dog' && !a.owner && n.d > 1.1 && (a.likeT || 0) < s.realT) { a.tx = n.e.x + (a.x - n.e.x) / n.d * 0.9; a.tz = n.e.z + (a.z - n.e.z) / n.d * 0.9; a.mode = 'walk'; a.fast = true; a.wag = 2; if (n.d < 1.6) a.likeT = s.realT + rnd(8, 16); return; }
      if (a.kind === 'cat' && n.e.run && n.d < 2.5 && a.mode !== 'flee') { const ang = Math.atan2(a.x - n.e.x, a.z - n.e.z); const [fx, fz] = [a.x + Math.sin(ang) * 4, a.z + Math.cos(ang) * 4]; if (ok(fx, fz) && canWalk(a.x, a.z, fx, fz)) { a.tx = fx; a.tz = fz; a.mode = 'walk'; a.fast = true; a.t = 4; return; } }
      if (a.mode !== 'walk') { a.faceTo = n.e; if (a.kind === 'dog') a.wag = 1.5; }
    }
    a.t -= dt;
    if (a.mode === 'walk') return;
    if (a.t > 0) return;
    const r = Math.random();
    if (a.kind === 'cat') {
      if (r < 0.35) { const [x, z] = freeNear(a.home[0], a.home[1], a.rad); a.tx = x; a.tz = z; a.mode = 'walk'; a.fast = false; }
      else if (r < 0.6) { a.mode = 'sit'; a.t = rnd(5, 12); }
      else if (r < 0.8) { a.mode = 'lie'; a.t = rnd(10, 25); }
      else { a.mode = 'groom'; a.t = rnd(3, 6); }
    } else {
      if (r < 0.55) { const [x, z] = freeNear(a.home[0], a.home[1], a.rad); a.tx = x; a.tz = z; a.mode = 'walk'; a.fast = Math.random() < 0.3; }
      else if (r < 0.8) { a.mode = 'sit'; a.t = rnd(3, 8); }
      else if (r < 0.92) { a.mode = 'sniff'; a.t = rnd(2, 4); }
      else { a.mode = 'lie'; a.t = rnd(6, 14); }
    }
  }
  function move(a, dt) {
    if (a.mode !== 'walk' || a.tx == null) return false;
    const dx = a.tx - a.x, dz = a.tz - a.z, d = Math.hypot(dx, dz);
    if (d < 0.2) { a.mode = a.hold ? (a.hold.pose || 'sit') : 'idle'; a.t = rnd(1.5, 4); a.fast = false; return false; }
    const sp = (a.fast ? (a.kind === 'cat' ? 3.6 : 4.2) : (a.kind === 'cat' ? 1.3 : 1.7)) * dt;
    const nx = a.x + dx / d * Math.min(sp, d), nz = a.z + dz / d * Math.min(sp, d);
    if (!a.hold && !a.owner && !canWalk(a.x, a.z, nx, nz)) { a.mode = 'idle'; a.t = rnd(0.5, 1.5); return false; }
    a.x = nx; a.z = nz; a.ry = Math.atan2(dx, dz); return true;
  }
  function pose(a, dt, walking) {
    const m = a.m, t = A.t + a.x;
    a.walkP += dt * (walking ? (a.fast ? 16 : 9) : 0);
    const sw = walking ? Math.sin(a.walkP) * (a.fast ? 0.7 : 0.45) : 0;
    const sit = !walking && (a.mode === 'sit' || a.mode === 'groom'), lie = !walking && a.mode === 'lie';
    a.sitK += ((sit ? 1 : 0) - a.sitK) * Math.min(1, dt * 6); a.lieK += ((lie ? 1 : 0) - a.lieK) * Math.min(1, dt * 4);
    m.legs[0].rotation.x = sw + a.sitK * 0.42; m.legs[1].rotation.x = -sw + a.sitK * 0.42; m.legs[2].rotation.x = -sw - a.sitK * 1.35; m.legs[3].rotation.x = sw - a.sitK * 1.35;
    for (const l of m.legs) l.rotation.z = 0;
    if (a.lieK > 0.01) { m.legs[0].rotation.x = m.legs[1].rotation.x = -1.3 * a.lieK; m.legs[2].rotation.x = m.legs[3].rotation.x = 1.3 * a.lieK; }
    m.body.rotation.x = -0.42 * a.sitK; m.body.position.y = -0.05 * a.sitK - (m.legH - 0.02) * a.lieK + (walking ? Math.abs(Math.sin(a.walkP)) * 0.03 : 0);
    m.body.position.z = -0.08 * a.sitK;
    m.head.rotation.x = 0.42 * a.sitK + (a.mode === 'sniff' ? 0.6 : 0) + (a.mode === 'groom' ? 0.5 + Math.sin(t * 9) * 0.15 : 0) + (lie && a.kind === 'cat' ? 0.3 : 0);
    m.head.rotation.y = a.lookY || 0; m.head.rotation.z = a.mode === 'groom' ? 0.35 : Math.sin(t * 0.7) * 0.06;
    // 꼬리
    a.wag = Math.max(0, a.wag - dt * 0.5);
    if (a.kind === 'dog') { m.tail.rotation.z = Math.sin(t * (a.wag > 0.2 ? 22 : 4)) * (a.wag > 0.2 ? 0.7 : 0.15); m.tail.rotation.x = -0.7 - a.wag * 0.15; }
    else { m.tail.rotation.z = Math.sin(t * 1.6) * 0.35; m.tail.rotation.x = -0.5 + (walking ? -0.4 : 0) + a.lieK * 1.1; }
  }

  function addFx(x, y, z, k) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: fxTexture(k), transparent: true, depthWrite: false }));
    sp.scale.setScalar(0.42); sp.position.set(x, y, z); A.group.add(sp); A.fx.push({ sp, t: 0, k });
  }

  function update(dt) {
    const s = S(); if (!s || !s.player) return;
    spawn(); if (!A.group) return;
    A.t += dt;
    const view = FM.G && FM.G.view, p = s.player, show = p.loc === 'island' || view === 'observe';
    A.group.visible = !!show;
    if ((A.kt = (A.kt || 0) - dt) < 0) { A.kt = 1; try { syncKidPets(); } catch (e) { /* */ } }
    const es = ents(), cx = p.loc === 'island' ? p.x : 0, cz = p.loc === 'island' ? p.z : 0;
    for (const a of A.list) {
      if (a.owner && !a.ownerOut) continue;
      const far = Math.hypot(a.x - cx, a.z - cz) > 48;
      a.m.root.visible = !far;
      // 가장 가까운 사람
      let n = null;
      if (!far) for (const e of es) { const d = Math.hypot(e.x - a.x, e.z - a.z); if (d < 6 && (!n || d < n.d)) n = { e, d }; }
      a.faceTo = null;
      think(a, dt, n);
      const walking = move(a, dt * (far ? 1 : 1));
      if (far) continue;
      if (!walking && a.faceTo) { const ang = Math.atan2(a.faceTo.x - a.x, a.faceTo.z - a.z); let d = ang - a.ry; d = Math.atan2(Math.sin(d), Math.cos(d)); if (a.lieK < 0.5) a.ry += d * Math.min(1, dt * 4); }
      let d = a.ry - a.m.root.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); a.m.root.rotation.y += d * Math.min(1, dt * 8);
      a.m.root.position.set(a.x, T.groundY ? T.groundY(a.x, a.z) : T.height(a.x, a.z), a.z);
      pose(a, dt, walking);
      if (a.mode === 'lie' && a.kind === 'cat' && (a.zt = (a.zt || 0) - dt) < 0) { a.zt = rnd(2.5, 4); addFx(a.x, a.m.root.position.y + 0.7, a.z, 'z'); }
      if (a.purr && (a.ht = (a.ht || 0) - dt) < 0) { a.ht = 0.7; addFx(a.x + rnd(-0.15, 0.15), a.m.root.position.y + 0.85, a.z, a.kind === 'cat' && Math.random() < 0.3 ? 'note' : 'heart'); }
      if (a.purr && s.realT > a.purr) a.purr = 0;
    }
    // 하트 · zZ
    for (const f of A.fx) { f.t += dt; f.sp.position.y += dt * 0.45; f.sp.material.opacity = Math.max(0, 1 - f.t / 1.6); }
    A.fx = A.fx.filter(f => { if (f.t > 1.6) { A.group.remove(f.sp); f.sp.material.dispose(); return false; } return true; });
    // 떨어진 물건: 굴러가다 멈춤
    for (const o of A.drops) {
      if (o.v && o.k < 1) { o.k = Math.min(1, o.k + dt * 1.4); const e = 1 - (1 - o.k) * (1 - o.k); o.x = o.x0 + (o.x1 - o.x0) * e; o.z = o.z0 + (o.z1 - o.z0) * e; o.obj.rotation.y += dt * 6 * (1 - o.k); }
      o.obj.position.set(o.x, (T.groundY ? T.groundY(o.x, o.z) : 0) + 0.01, o.z);
      o.obj.visible = p.loc === 'island';
    }
  }

  // FM.W.update(섬 화면 매 프레임)에 붙음
  const oUp = FM.W.update;
  FM.W.update = function (dt) { const r = oUp.apply(this, arguments); try { update(dt); } catch (e) { if (!A.err) { A.err = 1; console.error('animals', e); } } return r; };

  // ---------------------------------------------------------
  // API
  // ---------------------------------------------------------
  FM.Animals = {
    list: () => A.list.filter(a => !a.owner || a.ownerOut),
    near(x, z, r, kind, free = true) {
      let best = null, bd = r;
      for (const a of FM.Animals.list()) { if (kind && a.kind !== kind) continue; if (free && (a.hold || a.owner)) continue; const d = Math.hypot(a.x - x, a.z - z); if (d < bd) { bd = d; best = a; } }
      return best;
    },
    // 장면에서 붙잡기: (x,z)로 걸어가 pose로 머묾 (sec 초)
    hold(a, o) { a.hold = Object.assign({ until: S().realT + (o.sec || 10), pose: 'sit' }, o); },
    release(a) { if (a) { a.hold = null; a.mode = 'idle'; a.t = rnd(1, 3); } },
    purr(a, sec = 3) { a.purr = S().realT + sec; a.wag = 3; },
    // 물건 떨어뜨리기: 발밑에서 조금 굴러감
    drop(x, z, ry, kind) {
      kind = kind || pick(Object.keys(DROP));
      if (!A.group) spawn(); if (!A.group) return null;
      const obj = DROP[kind](); obj.scale.setScalar(2); A.group.add(obj);
      let x1 = x, z1 = z;
      for (let i = 0; i < 6; i++) { const a = ry + Math.PI + rnd(-1.2, 1.2), d = rnd(1.2, 2.4), px = x + Math.sin(a) * d, pz = z + Math.cos(a) * d; if (ok(px, pz) && canWalk(x, z, px, pz)) { x1 = px; z1 = pz; break; } }
      const o = { obj, kind, x, z, x0: x, z0: z, x1, z1, k: 0, v: true, born: S().realT };
      A.drops.push(o); return o;
    },
    pickUp(o) { if (!o) return; A.group.remove(o.obj); A.drops = A.drops.filter(q => q !== o); },
    _A: A, _sync: () => syncKidPets(),
  };

  // 오래된 물건 치우기
  setInterval(() => { try { const s = S(); if (!s) return; for (const o of A.drops.slice()) if (s.realT - o.born > 120) FM.Animals.pickUp(o); } catch (e) { /* */ } }, 5000);

  // ---------------------------------------------------------
  // 플레이어: 가까이 가면 쓰다듬기
  // ---------------------------------------------------------
  if (FM.Play && FM.Play.options) {
    const oOpt = FM.Play.options;
    FM.Play.options = function (add2) {
      oOpt.apply(this, arguments);
      try {
        const p = S().player; if (p.loc !== 'island' || p.busy) return;
        const a = FM.Animals.near(p.x, p.z, 1.8, null, false); if (!a || a.mode === 'walk' && a.fast) return;
        const nm = a.owner ? `${a.kind === 'dog' ? '🐶' : '🐱'} ${a.name}` : a.kind === 'dog' ? `🐶 강아지 ${a.name}` : '🐱 고양이';
        add2(Math.hypot(a.x - p.x, a.z - p.z) + 0.3, `${nm} 쓰다듬기`, () => petByPlayer(a));
      } catch (e) { /* */ }
    };
  }
  function petByPlayer(a) {
    const p = S().player;
    p.ry = Math.atan2(a.x - p.x, a.z - p.z); p.busy = true; p.pose = 'pet';
    FM.Animals.hold(a, { sec: 3.2, pose: a.kind === 'cat' && Math.random() < 0.4 ? 'lie' : 'sit', face: p });
    FM.Animals.purr(a, 2.8);
    try { FM.Audio && FM.Audio.sfx && FM.Audio.sfx('pop'); } catch (e) { /* */ }
    setTimeout(() => { p.busy = false; p.pose = null; }, 2600);
    const L = a.kind === 'dog' ? ['꼬리가 프로펠러처럼 돌아가요!', '손바닥을 핥아요. 간지러워!', '배를 보여 줘요. 더 만져 달래요.'] : ['골골골… 눈을 가늘게 떠요.', '머리를 손에 비벼요.', '…만지게 해 준 거, 영광인 줄 알래요.'];
    try { FM.UI.toast(`${a.kind === 'dog' ? '🐶' : '🐱'} ${pick(L)}`); } catch (e) { /* */ }
  }
})();
