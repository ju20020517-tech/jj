/* =========================================================
 *  🎲 미니게임 화면 스킨 — 건물마다 색이 다른 깔끔한 게임 카드
 *   · 머리: 아이콘 배지 + 제목 + 부제 + 진행 점(1/5 같은 단계)
 *   · 점수 · 시간 칩 / 카드형 선택지(A·B·C·D) / 액자 캔버스 / 통일된 버튼 / 결과 카드
 *   · 게임 규칙 · 점수 계산은 그대로 (minigames.js · play.js 화면만 감쌈)
 * ========================================================= */
(() => {
  'use strict';
  const FM = window.FM;
  if (!FM || !FM.UI || !FM.UI.modal) return;
  const THEMES = [
    [/^(☕)/u, 'cafe'], [/^(📚|📖)/u, 'lib'], [/^(🕹️|🕹|🏆|🎮)/u, 'arc'], [/^(🔭|🌠|⭐|🌟)/u, 'sky'], [/^(⛪|💒|💍)/u, 'wed'],
    [/^(🛍️|🛍|👗|✨)/u, 'fash'], [/^(🎤|🎵|🎶)/u, 'kara'], [/^(🏥|🩺|💊)/u, 'med'], [/^(🔨|🪚|🪑)/u, 'work'], [/^(🏓|👘|🛁|♨️)/u, 'onsen'],
  ];
  const css = `
  .md.mgm{--a:#e0805a;--ad:#b85a3a;--a2:#fff0e4;--a3:#f6d2bc;max-width:560px}
  .md.mgm.t-cafe{--a:#b8743e;--ad:#8a5228;--a2:#fcefe0;--a3:#efd4b4}
  .md.mgm.t-lib{--a:#4f8a7a;--ad:#356a5c;--a2:#e6f3ee;--a3:#c4e2d8}
  .md.mgm.t-arc{--a:#9468cc;--ad:#7048a8;--a2:#f2eafc;--a3:#dccaf3}
  .md.mgm.t-sky{--a:#4a62a8;--ad:#33468a;--a2:#e6ecf9;--a3:#c6d2f0}
  .md.mgm.t-wed{--a:#d67896;--ad:#b05674;--a2:#fdeef3;--a3:#f3ccd9}
  .md.mgm.t-fash{--a:#dc6e58;--ad:#b44e3a;--a2:#feece6;--a3:#f6cbbf}
  .md.mgm.t-kara{--a:#be5a98;--ad:#963c74;--a2:#fbe9f4;--a3:#efc4e0}
  .md.mgm.t-med{--a:#3e9a92;--ad:#287a72;--a2:#e4f5f2;--a3:#bde6e1}
  .md.mgm.t-work{--a:#9a6a3e;--ad:#764c26;--a2:#f8eddf;--a3:#e6d0b4}
  .md.mgm.t-onsen{--a:#4a86b8;--ad:#326894;--a2:#e6f1fa;--a3:#c2dcf0}
  .md.mgm .md-head{display:flex;align-items:center;gap:12px;padding:12px 16px;background:radial-gradient(rgba(255,255,255,.55) 1.4px,transparent 1.6px) 0 0/14px 14px,linear-gradient(180deg,var(--a2),var(--a3)) !important;border-bottom:3px solid var(--a) !important}
  .md.mgm .mgh-badge{flex:none;width:46px;height:46px;border-radius:50%;background:#fff;display:grid;place-items:center;font-size:24px;
    box-shadow:0 0 0 3px var(--a),0 4px 0 var(--ad)}
  .md.mgm .mgh-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
  .md.mgm .mgh-t b{font-size:18px;color:#4a3428 !important;text-shadow:none !important;letter-spacing:-.2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .md.mgm .mgh-t small{align-self:flex-start;font-size:12px;font-weight:700;color:var(--ad);background:rgba(255,255,255,.8);border-radius:999px;padding:2px 10px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .md.mgm .mgh-steps{display:flex;gap:5px;flex:none}
  .md.mgm .mgh-steps i{width:10px;height:10px;border-radius:50%;background:#fff;box-shadow:inset 0 0 0 2px var(--a3)}
  .md.mgm .mgh-steps i.on{background:var(--a);box-shadow:none}
  .md.mgm .mgh-steps i.now{background:#fff;box-shadow:inset 0 0 0 3px var(--a)}
  .md.mgm .md-body{background:#fffcf6;padding:14px 18px 16px}
  .md.mgm .mg{font-size:14px;color:#4a3428}
  .md.mgm .mg .row{gap:8px;margin:10px 0}
  .md.mgm .mg .pill{background:#fff;border:2px solid var(--a3);border-radius:999px;padding:5px 12px;font-weight:700;color:#5a3a2a;box-shadow:0 2px 0 var(--a3)}
  .md.mgm .mg .big{font-size:20px;font-weight:800;color:#3e2a20;line-height:1.35}
  .md.mgm .mg .muted{color:#9a8274;font-size:12px}
  .md.mgm .mg canvas{border:6px solid #fff;border-radius:16px;box-shadow:0 0 0 3px var(--a3),0 10px 20px rgba(90,60,40,.18)}
  .md.mgm .mg .opt{position:relative;background:#fff;border:2px solid #efe2d2 !important;border-radius:14px !important;padding:10px 14px;font-size:15px;font-weight:700;color:#4a3428;
    box-shadow:0 3px 0 #efe2d2 !important;transition:transform .12s,border-color .12s,box-shadow .12s}
  .md.mgm .mg .opt:hover:not(:disabled){transform:translateY(-1px);border-color:var(--a) !important;box-shadow:0 4px 0 var(--a3) !important}
  .md.mgm .mg .opt:active:not(:disabled){transform:translateY(2px);box-shadow:0 1px 0 #efe2d2}
  .md.mgm .mg .opt.on{border-color:var(--a) !important;background:var(--a2) !important;box-shadow:0 3px 0 var(--a3) !important;color:var(--ad) !important}
  .md.mgm .mg .row[style*="column"]{counter-reset:o;gap:8px}
  .md.mgm .mg .row[style*="column"]>.opt{text-align:left;padding-left:52px;min-height:46px}
  .md.mgm .mg .row[style*="column"]>.opt::before{counter-increment:o;content:counter(o,upper-alpha);position:absolute;left:12px;top:50%;transform:translateY(-50%);
    width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:var(--a2);color:var(--ad);font-size:13px;font-weight:800;box-shadow:inset 0 0 0 2px var(--a3)}
  .md.mgm .mg .btn{border-radius:14px !important;padding:9px 18px;font-weight:800;background:#fff !important;color:var(--ad) !important;border:2px solid var(--a3) !important;box-shadow:0 3px 0 var(--a3) !important;text-shadow:none !important}
  .md.mgm .mg .btn.small{padding:5px 12px;font-size:13px}
  .md.mgm .mg .btn.main{background:var(--a) !important;color:#fff !important;border-color:var(--a) !important;box-shadow:0 3px 0 var(--ad) !important}
  .md.mgm .mg .btn:active{transform:translateY(2px);box-shadow:0 1px 0 var(--a3) !important}
  .md.mgm .mg table{border-collapse:separate;border-spacing:0 4px}
  .md.mgm .mg td{background:#fff;border:none;padding:8px 10px}
  .md.mgm .mg tr td:first-child{border-radius:10px 0 0 10px}.md.mgm .mg tr td:last-child{border-radius:0 10px 10px 0}
  .md.mgm.mg-res .mg tr:nth-child(1) td{background:#fff4cf}.md.mgm.mg-res .mg tr:nth-child(2) td{background:#f1f1f6}.md.mgm.mg-res .mg tr:nth-child(3) td{background:#fbe8da}
  .md.mgm .mg input[type=range]{accent-color:var(--a)}
  .md.mgm.mg-res .mg>.row.big:first-of-type,.md.mgm.mg-res .mg>.row:first-of-type .big{display:flex;justify-content:center;font-size:26px;color:var(--ad);background:var(--a2);
    border:2px dashed var(--a3);border-radius:18px;padding:14px 10px;margin:4px 0 12px}
  .md.mgm.mg-res .mg>.row:last-child{margin-top:14px}
  /* 타이밍 게임 (play.js) */
  .md.mgm .tg-tries{display:flex;gap:6px;justify-content:center;margin:2px 0 8px}
  .md.mgm .tg-tries i{width:14px;height:14px;border-radius:50%;background:var(--a);box-shadow:0 2px 0 var(--ad)}
  .md.mgm .tg-tries i.off{background:#eadfd6;box-shadow:none}
  .md.mgm .mg-bar{height:64px;margin:14px 4px;border-radius:32px;background:#fff;border:3px solid var(--a3);box-shadow:inset 0 3px 8px rgba(90,60,40,.12),0 4px 0 var(--a3);
    background-image:repeating-linear-gradient(90deg,transparent 0 calc(10% - 2px),rgba(150,120,100,.18) calc(10% - 2px) 10%)}
  .md.mgm .mg-zone{top:7px;bottom:7px;border-radius:22px;background:linear-gradient(180deg,#ffe48a,#ffc24a);box-shadow:0 0 0 2px #fff,0 0 0 4px #ffd66a}
  .md.mgm .mg-cur{font-size:30px}
  .md.mgm .tg-score{display:flex;justify-content:center;gap:10px;margin-top:6px}
  .md.mgm .tg-score span{background:#fff;border:2px solid var(--a3);border-radius:999px;padding:5px 14px;font-weight:800;color:#4a3428;box-shadow:0 2px 0 var(--a3)}
  .md.mgm .tg-pop{text-align:center;font-weight:800;font-size:18px;color:var(--ad);height:24px;transition:opacity .3s}
  `;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // 제목 → 아이콘 · 제목 · 부제 · 단계
  function parse(title) {
    const t = String(title || '').trim();
    const m = t.match(/^(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*)\s*/u);
    const icon = m ? m[1] : '🎲', rest = m ? t.slice(m[0].length) : t;
    let [main, sub] = rest.split(/\s+—\s+/);
    let step = null;
    const sm = (sub || main).match(/(\d+)\s*\/\s*(\d+)\)?\s*$/);
    if (sm && +sm[2] <= 10) step = [+sm[1], +sm[2]];
    let theme = 'base'; for (const [re, k] of THEMES) if (re.test(t)) { theme = k; break; }
    return { icon, main: main || rest, sub: sub || '', step, theme, result: /결과|끝!|완성|완치|시상|랭킹/.test(t) && !/주간 대회 도전/.test(t) };
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function dress(md, title) {
    if (!md) return;
    const p = parse(title);
    md.classList.add('mgm', 't-' + p.theme); md.classList.toggle('mg-res', p.result);
    const head = md.querySelector('.md-head'); if (!head) return;
    const x = head.querySelector('.md-x');
    head.innerHTML = `<div class="mgh-badge">${p.icon}</div><div class="mgh-t"><b>${esc(p.main)}</b>${p.sub ? `<small>${esc(p.sub)}</small>` : ''}</div>` +
      (p.step ? `<div class="mgh-steps">${Array.from({ length: p.step[1] }, (_, i) => `<i class="${i + 1 < p.step[0] ? 'on' : i + 1 === p.step[0] ? 'now' : ''}"></i>`).join('')}</div>` : '');
    if (x) head.appendChild(x);
  }
  FM.MGSkin = { dress, parse };

  // minigames.js 의 모달(.mg 내용)만 감쌈
  const oModal = FM.UI.modal;
  FM.UI.modal = function (title, html, onMount, wide) {
    const isMg = typeof html === 'string' && html.indexOf('<div class="mg">') >= 0;
    if (!isMg) return oModal.apply(this, arguments);
    const r = oModal.call(this, title, html, onMount, wide);
    try { dress(document.querySelector('#modal .md'), title); } catch (e) { console.warn('mgskin', e); }
    return r;
  };
})();
