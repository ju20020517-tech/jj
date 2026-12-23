/* =========================================================
 *  ⛵ 섬으로 가는 화면 — 시작 화면과 같은 파스텔 · 크림 톤
 *   · 하늘 · 흘러가는 구름 · 잔물결 바다 · 출렁이는 작은 배 · 분홍 지붕 집이 있는 섬
 *   · 로고 + "섬으로 가는 중" 알약 + 한 줄 팁
 *   · 애니메이션은 transform / opacity 만 → 섬을 짓느라 바빠도 계속 움직임
 * ========================================================= */
(() => {
  'use strict';
  const el = document.getElementById('loading');
  if (!el) return;
  const TIPS = [
    '주민이랑 수다를 떨면 그 주민의 이야기가 수첩에 하나씩 적혀요',
    '작은 선물은 하루에 한 번, 주민마다 건넬 수 있어요',
    '친해질수록 주민 프로필이 더 많이 열려요',
    '달리기 버튼을 한 번 누르면 계속 달려요',
    '나무 위 비밀기지는 줄사다리로 올라갈 수 있어요',
    '밤이 되면 섬의 음악도 바뀌어요',
  ];
  const logo = '<span class="l1">' + '찐구모아'.split('').map((c, i) => `<i style="--d:${i * 0.08}s">${c}</i>`).join('') + '</span><span class="l2">' + '와르르섬'.split('').map((c, i) => `<i style="--d:${0.32 + i * 0.08}s">${c}</i>`).join('') + '</span>';
  el.innerHTML = `
    <div class="ld-sky"></div>
    <div class="ld-sun"></div>
    <div class="ld-cloud c1"></div><div class="ld-cloud c2"></div><div class="ld-cloud c3"></div>
    <div class="ld-bird b1"></div><div class="ld-bird b2"></div>
    <svg class="ld-isle" viewBox="0 0 260 150" aria-hidden="true">
      <ellipse cx="130" cy="128" rx="128" ry="20" fill="#f3e2b8"/>
      <path d="M14 128 C 40 92, 90 80, 130 82 S 222 92, 246 128 Z" fill="#9fd88a"/>
      <path d="M30 128 C 60 104, 100 98, 130 99 S 200 104, 230 128 Z" fill="#b8e6a0"/>
      <rect x="40" y="70" width="7" height="40" rx="3" fill="#a7774f"/><circle cx="44" cy="64" r="18" fill="#7cc66a"/><circle cx="34" cy="72" r="12" fill="#8fd27a"/>
      <rect x="208" y="76" width="6" height="34" rx="3" fill="#a7774f"/><circle cx="211" cy="70" r="15" fill="#7cc66a"/><circle cx="221" cy="77" r="10" fill="#8fd27a"/>
      <rect x="104" y="66" width="56" height="38" rx="4" fill="#fff8ec"/>
      <path d="M96 70 L132 42 L168 70 Z" fill="#f4a3b4"/><path d="M96 70 L132 42 L168 70" fill="none" stroke="#e88aa0" stroke-width="3" stroke-linejoin="round"/>
      <rect x="126" y="82" width="13" height="22" rx="6" fill="#a9775a"/>
      <rect x="110" y="76" width="11" height="10" rx="2" fill="#bfe3f2"/><rect x="144" y="76" width="11" height="10" rx="2" fill="#bfe3f2"/>
      <circle cx="78" cy="112" r="4" fill="#ffd1dc"/><circle cx="86" cy="115" r="3" fill="#fff3a8"/><circle cx="180" cy="113" r="4" fill="#ffd1dc"/><circle cx="188" cy="110" r="3" fill="#fff"/>
    </svg>
    <div class="ld-sea"><div class="ld-wave w1"></div><div class="ld-wave w2"></div><div class="ld-wave w3"></div></div>
    <div class="ld-boatwrap"><svg class="ld-boat" viewBox="0 0 120 100" aria-hidden="true">
      <path d="M58 10 L58 66" stroke="#8a6040" stroke-width="4" stroke-linecap="round"/>
      <path d="M62 14 C 88 26, 98 46, 96 62 L62 62 Z" fill="#fff8ec" stroke="#eadcc4" stroke-width="2"/>
      <path d="M54 22 C 38 32, 30 48, 32 62 L54 62 Z" fill="#ffd9c4" stroke="#f2c2a8" stroke-width="2"/>
      <path d="M50 10 L58 6 L58 14 Z" fill="#f58664"/>
      <path d="M12 66 L108 66 C 102 84, 90 90, 60 90 C 30 90, 18 84, 12 66 Z" fill="#f58664"/>
      <path d="M16 72 L104 72" stroke="#fff3e6" stroke-width="3"/>
      <circle cx="40" cy="79" r="3.5" fill="#fff3e6"/><circle cx="60" cy="80" r="3.5" fill="#fff3e6"/><circle cx="80" cy="79" r="3.5" fill="#fff3e6"/>
    </svg></div>
    <div class="ld-logo t2-logo"><h1>${logo}</h1></div>
    <div class="ld-pill"><span class="ld-dots"><i></i><i></i><i></i></span>섬으로 가는 중</div>
    <div class="ld-tip"></div>`;
  const css = document.createElement('style');
  css.textContent = `
  #loading { display: block !important; overflow: hidden; background: none !important; font-size: 16px !important; z-index: 60; transition: opacity .5s ease; }
  #loading[hidden] { display: none !important; }
  #loading .ld-sky { position: absolute; inset: 0; background: linear-gradient(180deg, #bfe6f7 0%, #dff2f2 38%, #fff4df 62%, #ffe9d6 100%); }
  #loading .ld-sun { position: absolute; left: 50%; top: 22%; width: 150px; height: 150px; margin-left: -75px; border-radius: 50%; background: radial-gradient(circle, #fff7d6 0%, #ffe9b0 45%, rgba(255,233,176,0) 70%); animation: ldPulse 4s ease-in-out infinite; }
  #loading .ld-cloud { position: absolute; height: 34px; border-radius: 40px; background: #fffdf7; opacity: .95; box-shadow: 0 6px 0 rgba(200,170,140,.12); will-change: transform; }
  #loading .ld-cloud::before, #loading .ld-cloud::after { content: ''; position: absolute; background: #fffdf7; border-radius: 50%; }
  #loading .ld-cloud::before { width: 46%; height: 150%; left: 14%; top: -62%; }
  #loading .ld-cloud::after { width: 34%; height: 120%; right: 16%; top: -40%; }
  #loading .c1 { width: 150px; top: 12%; left: -20%; animation: ldDrift 38s linear infinite; }
  #loading .c2 { width: 110px; top: 26%; left: -20%; animation: ldDrift 52s linear infinite; animation-delay: -20s; transform: scale(.8); }
  #loading .c3 { width: 180px; top: 6%; left: -25%; animation: ldDrift 64s linear infinite; animation-delay: -40s; opacity: .8; }
  #loading .ld-bird { position: absolute; width: 18px; height: 8px; border-top: 3px solid #8a7a6a; border-radius: 50% 50% 0 0; opacity: .55; animation: ldBird 14s linear infinite; }
  #loading .ld-bird::after { content: ''; position: absolute; left: 14px; top: -3px; width: 18px; height: 8px; border-top: 3px solid #8a7a6a; border-radius: 50% 50% 0 0; }
  #loading .b1 { top: 30%; left: -5%; } #loading .b2 { top: 34%; left: -9%; animation-delay: -1.4s; transform: scale(.7); }
  #loading .ld-isle { position: absolute; left: 50%; bottom: 31%; width: min(54vw, 380px); transform: translateX(-10%); filter: drop-shadow(0 6px 0 rgba(160,130,100,.12)); }
  #loading .ld-sea { position: absolute; left: 0; right: 0; bottom: 0; height: 33%; background: linear-gradient(180deg, #9fdcea 0%, #82cfe0 60%, #74c3d8 100%); overflow: hidden; }
  #loading .ld-wave { position: absolute; left: -50%; width: 200%; height: 14px; background: radial-gradient(circle at 20px -4px, transparent 14px, rgba(255,255,255,.75) 15px, rgba(255,255,255,.75) 17px, transparent 18px) repeat-x; background-size: 40px 14px; will-change: transform; }
  #loading .w1 { top: 6px; animation: ldWave 6s linear infinite; }
  #loading .w2 { top: 34%; opacity: .6; animation: ldWave 9s linear infinite reverse; }
  #loading .w3 { top: 68%; opacity: .45; animation: ldWave 12s linear infinite; }
  #loading .ld-boatwrap { position: absolute; bottom: 21%; left: 14%; width: min(22vw, 150px); animation: ldSail 9s ease-in-out infinite alternate; will-change: transform; }
  #loading .ld-boat { width: 100%; display: block; transform-origin: 50% 90%; animation: ldBob 2.6s ease-in-out infinite; filter: drop-shadow(0 5px 0 rgba(60,110,130,.18)); }
  #loading .ld-logo { position: absolute; left: 50%; top: 7%; transform: translateX(-50%) scale(.72); transform-origin: 50% 0; text-align: center; }
  #loading .ld-logo h1 { margin: 0; font: normal clamp(40px, 6vw, 80px)/0.98 'Jua', sans-serif; letter-spacing: -1px; }
  #loading .ld-logo h1 > span { display: block; white-space: nowrap; }
  #loading .ld-logo h1 .l2 { margin-top: -0.06em; font-size: 1.04em; }
  #loading .ld-logo i { display: inline-block; font-style: normal; color: #fffaf1; -webkit-text-stroke: 0.13em #4a3528; paint-order: stroke fill; text-shadow: 0 0.07em 0 #4a3528, 0 0.12em 0.18em rgba(40,60,40,.25); animation: ldHop 2.4s ease-in-out infinite; animation-delay: var(--d); }
  #loading .ld-logo h1 .l2 i:last-child { color: #ffe27a; }
  #loading .ld-pill { position: absolute; left: 50%; bottom: 9%; transform: translateX(-50%); display: flex; align-items: center; gap: 10px; padding: 11px 24px 11px 18px; border-radius: 30px; background: #fffaf0; color: #6a4a34; font-weight: 800; font-size: 17px; letter-spacing: .5px; box-shadow: 0 4px 0 #ead8bf, 0 10px 24px rgba(120,90,60,.15); white-space: nowrap; }
  #loading .ld-dots { display: inline-flex; gap: 4px; }
  #loading .ld-dots i { width: 8px; height: 8px; border-radius: 50%; background: #7dc49a; animation: ldDot 1.2s ease-in-out infinite; }
  #loading .ld-dots i:nth-child(2) { animation-delay: .15s; background: #f4a3b4; } #loading .ld-dots i:nth-child(3) { animation-delay: .3s; background: #f6c65b; }
  #loading .ld-tip { position: absolute; left: 50%; bottom: calc(9% - 34px); transform: translateX(-50%); width: min(88vw, 560px); text-align: center; color: #fff; font-size: 13px; font-weight: 700; text-shadow: 0 1px 2px rgba(40,90,110,.45); }
  @keyframes ldDrift { from { transform: translateX(0); } to { transform: translateX(140vw); } }
  @keyframes ldBird { from { transform: translate(0, 0); } 50% { transform: translate(60vw, -4vh); } to { transform: translate(120vw, 2vh); } }
  @keyframes ldWave { from { transform: translateX(0); } to { transform: translateX(40px); } }
  @keyframes ldSail { from { transform: translateX(0); } to { transform: translateX(14vw); } }
  @keyframes ldBob { 0%, 100% { transform: rotate(-3deg) translateY(0); } 50% { transform: rotate(3deg) translateY(-6px); } }
  @keyframes ldPulse { 0%, 100% { transform: scale(1); opacity: .9; } 50% { transform: scale(1.08); opacity: 1; } }
  @keyframes ldHop { 0%, 70%, 100% { transform: translateY(0); } 80% { transform: translateY(-6px); } }
  @keyframes ldDot { 0%, 100% { transform: translateY(0); opacity: .6; } 40% { transform: translateY(-5px); opacity: 1; } }
  @media (max-height: 480px) { #loading .ld-logo { transform: translateX(-50%) scale(.55); } #loading .ld-isle { bottom: 30%; width: 40vw; } }
  `;
  document.head.appendChild(css);
  // 보일 때마다 팁 바꾸기
  const tip = () => { const t = el.querySelector('.ld-tip'); if (t) t.textContent = '💡 ' + TIPS[Math.floor(Math.random() * TIPS.length)]; };
  tip();
  new MutationObserver(() => { if (!el.hidden) tip(); }).observe(el, { attributes: true, attributeFilter: ['hidden'] });
})();
