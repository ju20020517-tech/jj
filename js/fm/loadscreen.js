/* 로고 글자는 처음부터 보이게: 섬을 짓느라 화면이 바쁘면(아이폰·아이패드) 등장 애니메이션이 멈춰 글자가 투명한 채로 남았음 */
/* =========================================================
 *  🍃 섬으로 가는 화면 — 시작 화면이 그대로 이어지는 느낌
 *   · 배경: 시작 화면 3D 장면을 찍은 사진(FM.LoadScreen.bg)을 부드럽게 흐리고 천천히 다가감
 *   · 시작 화면과 같은 로고 · 같은 크림색 알약 · 꽃잎과 잎사귀가 살랑살랑
 *   · 애니메이션은 transform / opacity 만 → 섬을 짓느라 바빠도 계속 움직임
 * ========================================================= */
(() => {
  'use strict';
  const el = document.getElementById('loading');
  if (!el) return;
  const TIPS = [
    '주민이랑 수다를 떨면 그 주민 이야기가 수첩에 하나씩 적혀요',
    '작은 선물은 하루에 한 번, 주민마다 건넬 수 있어요',
    '친해질수록 주민 프로필이 더 많이 열려요',
    '달리기 버튼을 한 번 누르면 계속 달려요',
    '나무 위 비밀기지는 줄사다리로 올라갈 수 있어요',
    '밤이 되면 섬의 음악도 바뀌어요',
  ];
  const logo = '<span class="l1">' + '찐구모아'.split('').map((c, i) => `<i style="--d:${i * 0.09}s;--r:${[-4, 3, -2, 4][i]}deg">${c}</i>`).join('') + '</span><span class="l2">' + '와르르섬'.split('').map((c, i) => `<i style="--d:${0.36 + i * 0.09}s;--r:${[3, -3, 2, -4][i]}deg">${c}</i>`).join('') + '</span>';
  // 떨어지는 꽃잎 · 잎사귀 (위치 · 속도 · 색 고정 → 매번 같은 리듬)
  const FALL = [[8, 0, 11, '#f7b6c6'], [19, -4, 13, '#a6d98f'], [31, -7, 10, '#ffe39a'], [44, -2, 14, '#f7b6c6'], [57, -9, 12, '#a6d98f'], [68, -5, 11, '#fff3dc'], [79, -1, 13, '#f7b6c6'], [90, -6, 12, '#a6d98f'], [25, -10, 15, '#fff3dc'], [73, -11, 14, '#ffe39a']];
  el.innerHTML = `
    <div class="ld-bg"></div>
    <div class="ld-wash"></div>
    <div class="ld-glow"></div>
    ${FALL.map(([x, d, s, c], i) => `<i class="ld-leaf${i % 3 === 1 ? ' lf' : ''}" style="left:${x}%;--c:${c};animation-delay:${d}s;animation-duration:${s}s"></i>`).join('')}
    <div class="ld-logo"><h1>${logo}</h1><p>평범한 내가 이 섬에선 우주최강?!</p></div>
    <div class="ld-pill">
      <span class="ld-track"><svg viewBox="0 0 160 16" preserveAspectRatio="none" aria-hidden="true"><path d="M0 9 Q 10 3 20 9 T 40 9 T 60 9 T 80 9 T 100 9 T 120 9 T 140 9 T 160 9" /></svg><b class="ld-boat">⛵</b></span>
      <span class="ld-txt">섬으로 가는 중<span class="ld-dots"><i>.</i><i>.</i><i>.</i></span></span>
    </div>
    <div class="ld-tip"></div>`;
  const css = document.createElement('style');
  css.textContent = `
  #loading { display: block !important; overflow: hidden; background: #cfe9d6 !important; font-size: 16px !important; z-index: 60; }
  #loading[hidden] { display: none !important; }
  #loading .ld-bg { position: absolute; inset: -4%; background: radial-gradient(ellipse at 50% 30%, #fffbe8 0%, #e3f3d6 45%, #b9dfb8 100%) center/cover no-repeat; filter: blur(5px) saturate(1.08) brightness(1.03); transform: scale(1.06); animation: ldKen 18s ease-in-out infinite alternate; will-change: transform; }
  #loading.has-bg .ld-bg { background-image: var(--bg); }
  #loading .ld-wash { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(255,251,238,.38) 0%, rgba(255,250,240,.12) 40%, rgba(255,244,224,.18) 70%, rgba(255,238,214,.55) 100%); }
  #loading .ld-glow { position: absolute; left: 50%; top: 36%; width: 70vmin; height: 70vmin; margin: -35vmin 0 0 -35vmin; border-radius: 50%; background: radial-gradient(circle, rgba(255,252,232,.55) 0%, rgba(255,252,232,0) 65%); animation: ldPulse 5s ease-in-out infinite; }
  #loading .ld-leaf { position: absolute; top: -6%; width: 12px; height: 9px; border-radius: 60% 0 60% 0; background: var(--c); opacity: .9; box-shadow: 0 1px 0 rgba(90,70,50,.12); animation: ldFall linear infinite; will-change: transform; }
  #loading .ld-leaf.lf { width: 14px; height: 7px; border-radius: 0 80% 0 80%; }
  #loading .ld-logo { position: absolute; left: 50%; top: 30%; transform: translate(-50%, -50%); width: min(520px, 86vw); text-align: center; pointer-events: none; }
  #loading .ld-logo h1 { margin: 0; font: normal clamp(46px, 7.2vw, 96px)/0.98 'Jua', sans-serif; letter-spacing: -1px; }
  #loading .ld-logo h1 > span { display: block; white-space: nowrap; }
  #loading .ld-logo h1 .l2 { margin-top: -0.06em; font-size: 1.04em; }
  #loading .ld-logo h1 i { display: inline-block; font-style: normal; color: #fffaf1; -webkit-text-stroke: 0.13em #4a3528; paint-order: stroke fill; text-shadow: 0 0.07em 0 #4a3528, 0 0.12em 0.18em rgba(40,60,40,.35); transform: rotate(var(--r)); animation: ldBobL 4.5s ease-in-out var(--d) infinite; }
  #loading .ld-logo h1 .l2 i:last-child { color: #ffe27a; }
  #loading .ld-logo p { margin: 6px 0 0; font: 16px 'Jua', sans-serif; color: #fffaf1; text-shadow: 0 1px 0 #4a3528, 0 0 1px #4a3528, 0 2px 6px rgba(40,50,30,.45); }
  #loading .ld-pill { position: absolute; left: 50%; bottom: 13vh; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 12px 26px 11px; border-radius: 26px; background: rgba(255,250,240,.92); color: #5a4232; font: 17px 'Jua', sans-serif; box-shadow: 0 3px 0 rgba(74,53,40,.25), 0 10px 26px rgba(30,60,40,.22); white-space: nowrap; }
  #loading .ld-track { position: relative; display: block; width: 170px; height: 18px; }
  #loading .ld-track svg { position: absolute; left: 0; top: 5px; width: 100%; height: 12px; }
  #loading .ld-track path { fill: none; stroke: #9fd3e0; stroke-width: 2.4; stroke-linecap: round; stroke-dasharray: 3 5; animation: ldDash 1.4s linear infinite; }
  #loading .ld-boat { position: absolute; left: 0; top: -6px; font-size: 18px; font-weight: normal; animation: ldSail 6s ease-in-out infinite; will-change: transform; }
  #loading .ld-dots i { display: inline-block; font-style: normal; animation: ldDot 1.2s ease-in-out infinite; }
  #loading .ld-dots i:nth-child(2) { animation-delay: .15s; } #loading .ld-dots i:nth-child(3) { animation-delay: .3s; }
  #loading .ld-tip { position: absolute; left: 50%; bottom: 6vh; transform: translateX(-50%); max-width: 88vw; padding: 6px 14px; border-radius: 999px; background: rgba(74,53,40,.42); color: #fffaf1; font: 13px 'Jua', sans-serif; letter-spacing: .2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  @keyframes ldKen { from { transform: scale(1.06) translate(0, 0); } to { transform: scale(1.14) translate(-1.2%, -1%); } }
  @keyframes ldPulse { 0%, 100% { transform: scale(1); opacity: .8; } 50% { transform: scale(1.06); opacity: 1; } }
  @keyframes ldFall { 0% { transform: translate(0, 0) rotate(0deg); } 25% { transform: translate(4vw, 28vh) rotate(90deg); } 50% { transform: translate(-2vw, 56vh) rotate(200deg); } 75% { transform: translate(3vw, 84vh) rotate(290deg); } 100% { transform: translate(-1vw, 112vh) rotate(380deg); } }
  @keyframes ldIn { from { opacity: 0; transform: translateY(-22px) scale(.6) rotate(var(--r)); } to { opacity: 1; transform: rotate(var(--r)); } }
  @keyframes ldBobL { 0%, 100% { transform: rotate(var(--r)) translateY(0); } 50% { transform: rotate(calc(var(--r) * -0.4)) translateY(-3px); } }
  @keyframes ldSail { 0% { transform: translateX(0) rotate(-6deg); } 25% { transform: translateX(38px) translateY(-2px) rotate(5deg); } 50% { transform: translateX(76px) rotate(-5deg); } 75% { transform: translateX(114px) translateY(-2px) rotate(5deg); } 100% { transform: translateX(150px) rotate(-6deg); } }
  @keyframes ldDash { to { stroke-dashoffset: -16; } }
  @keyframes ldDot { 0%, 100% { opacity: .3; } 40% { opacity: 1; } }
  @media (max-height: 480px) { #loading .ld-logo { top: 33%; } #loading .ld-logo h1 { font-size: clamp(38px, 6vw, 64px); } #loading .ld-pill { bottom: 15vh; } }
  `;
  document.head.appendChild(css);
  const tip = () => { const t = el.querySelector('.ld-tip'); if (t) t.textContent = '🍃 ' + TIPS[Math.floor(Math.random() * TIPS.length)]; };
  tip();
  new MutationObserver(() => { if (!el.hidden) tip(); }).observe(el, { attributes: true, attributeFilter: ['hidden'] });
  // 시작 화면 장면 사진을 배경으로 (ui2.js 가 섬으로 출발할 때 넘겨줌)
  window.FM = window.FM || {};
  window.FM.LoadScreen = {
    bg(url) {
      if (!url) return;
      el.style.setProperty('--bg', `url("${url}")`);
      el.classList.add('has-bg');
    },
  };
})();
