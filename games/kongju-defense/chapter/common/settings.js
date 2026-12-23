// 설정 — 홈화면과 모든 챕터가 같이 쓰는 파일
//   마우스 감도(화면 끌기) · 화면 이동 속도 · 음악 · 효과음 · 마우스 모양 · 전체 화면
//   값은 브라우저에 저장되어 홈화면과 모든 스테이지에 똑같이 적용됩니다.
(function () {
  'use strict';
  var S = window.KNU_SET = {};
  var KEY = { sfx: 'kongju_demo_sfx', music: 'kongju_demo_music', pan: 'kongju_demo_pan', mouse: 'kongju_demo_mouse', cursor: 'kongju_demo_cursor2', full: 'kongju_demo_full' };
  var DEF = { sfx: 1, music: 0.6, pan: 1, mouse: 1, cursor: 'paw', full: 0 };
  var RANGE = { sfx: [0, 1], music: [0, 1], pan: [0.4, 2.5], mouse: [0.4, 2.5], full: [0, 1] };
  var subs = [];
  S.v = {};
  function read(k) {
    var raw = null;
    try { raw = localStorage.getItem(KEY[k]); } catch (e) {}
    if (k === 'cursor') return raw && S.CURSORS[raw] ? raw : DEF.cursor;
    var v = parseFloat(raw);
    return isNaN(v) ? DEF[k] : Math.max(RANGE[k][0], Math.min(RANGE[k][1], v));
  }
  S.set = function (k, v) {
    S.v[k] = v;
    try { localStorage.setItem(KEY[k], String(v)); } catch (e) {}
    if (k === 'cursor') S.applyCursor();
    subs.forEach(function (f) { try { f(k, v); } catch (e) {} });
  };
  S.on = function (f) { subs.push(f); };

  // ------------------------------------------------------------ 조작 방식: 컴퓨터(마우스 · 키보드) / 휴대폰(조이스틱 · 터치)
  // 고른 적이 없으면 기기를 보고 정함 (손가락만 쓰는 기기 = 휴대폰). 휴대폰 조작은 ../common/touch.js
  var MODEKEY = 'kongju_demo_mode';
  function autoPhone() { try { return /iPhone|iPod|Android.*Mobile/i.test(navigator.userAgent) || window.matchMedia('(pointer: coarse)').matches && !window.matchMedia('(any-pointer: fine)').matches; } catch (e) { return false; } }
  S.mode = function () { var m = null; try { m = localStorage.getItem(MODEKEY); } catch (e) {} return m === 'phone' || m === 'pc' ? m : autoPhone() ? 'phone' : 'pc'; };
  S.touch = S.mode() === 'phone';
  document.documentElement.classList.toggle('knu-touch', S.touch);
  S.setMode = function (m) {
    try { localStorage.setItem(MODEKEY, m); } catch (e) {}
    S.touch = m === 'phone'; document.documentElement.classList.toggle('knu-touch', S.touch);
    try { if (window.parent !== window) window.parent.postMessage({ knu: 'mode', mode: m }, '*'); } catch (e) {}
    subs.forEach(function (f) { try { f('mode', m); } catch (e) {} });
  };

  // ------------------------------------------------------------ 마우스 모양
  function svg(body, w) { return "url(\"data:image/svg+xml," + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='" + (w || 32) + "' height='" + (w || 32) + "' viewBox='0 0 32 32'>" + body + "</svg>") + "\")"; }
  var ARROW = "M4 3 L4 25 L10 19.5 L14 29 L18 27.3 L14 18 L22 18 Z";
  // 모양 하나 = 평소 그림 + 누르고 있을 때 그림(클릭 지점을 중심으로 살짝 작아짐). hx, hy 는 클릭 지점
  function cur(name, body, hx, hy) {
    return { name: name, css: svg(body), down: svg("<g transform='translate(" + hx + " " + hy + ") scale(0.84) translate(" + (-hx) + " " + (-hy) + ")'>" + body + "</g>"), hot: hx + ' ' + hy };
  }
  var PAW_SHAPE = "<path d='M17 15.5 C22 15.5 26.5 19.5 26.5 24 C26.5 28 23 29.5 20.5 28.6 C18.5 27.9 15.5 27.9 13.5 28.6 C11 29.5 7.5 28 7.5 24 C7.5 19.5 12 15.5 17 15.5 Z'/>" +
    "<ellipse cx='8' cy='14.6' rx='2.9' ry='3.5' transform='rotate(-24 8 14.6)'/><ellipse cx='13.4' cy='9.8' rx='3' ry='3.8' transform='rotate(-8 13.4 9.8)'/>" +
    "<ellipse cx='20.8' cy='9.8' rx='3' ry='3.8' transform='rotate(8 20.8 9.8)'/><ellipse cx='26.4' cy='14.6' rx='2.9' ry='3.5' transform='rotate(24 26.4 14.6)'/>";
  var PAW = "<path d='M1.5 1.5 L11 4.2 L4.2 11 Z' fill='#ffd75a' stroke='#fff6e0' stroke-width='3.2' stroke-linejoin='round'/>" +
    "<path d='M1.5 1.5 L11 4.2 L4.2 11 Z' fill='#ffd75a' stroke='#2e1a06' stroke-width='1.6' stroke-linejoin='round'/>" +
    "<g transform='translate(2.6 3.2) scale(0.93)'>" +
    "<g fill='none' stroke='#fff6e0' stroke-width='4.4' stroke-linejoin='round'>" + PAW_SHAPE + "</g>" +      // 어두운 땅 위에서도 보이게 밝은 테두리
    "<g fill='#b97a45' stroke='#2e1a06' stroke-width='2' stroke-linejoin='round'>" + PAW_SHAPE + "</g>" +
    "<path d='M17 18.5 C20 18.5 23 21 23 23.6 C23 25.6 21.4 26.2 20 25.8 C18.4 25.3 15.6 25.3 14 25.8 C12.6 26.2 11 25.6 11 23.6 C11 21 14 18.5 17 18.5 Z' fill='#f3c9a0'/></g>";
  S.CURSORS = {
    paw: cur('곰 발바닥', PAW, 2, 2),
    gold: cur('금빛 화살', "<path d='" + ARROW + "' fill='#ffd75a' stroke='#3a2600' stroke-width='2' stroke-linejoin='round'/>", 4, 3),
    blue: cur('파란 화살', "<path d='" + ARROW + "' fill='#6fb8ff' stroke='#0b2450' stroke-width='2' stroke-linejoin='round'/>", 4, 3),
    chalk: cur('분필', "<g transform='rotate(-45 16 16)'><rect x='12.5' y='1' width='7' height='24' rx='2' fill='#ffffff' stroke='#3a3a3a' stroke-width='1.8'/><rect x='12.5' y='14' width='7' height='11' rx='2' fill='#ffb3c6' stroke='#3a3a3a' stroke-width='1.8'/></g>", 5, 5),
    system: { name: '컴퓨터 기본', css: '', hot: '' },
  };
  var ATTACK = svg("<circle cx='16' cy='16' r='10' fill='none' stroke='#3a0000' stroke-width='5'/><circle cx='16' cy='16' r='10' fill='none' stroke='#ff5a5a' stroke-width='2.6'/><path d='M16 2 V10 M16 22 V30 M2 16 H10 M22 16 H30' stroke='#3a0000' stroke-width='5' stroke-linecap='round'/><path d='M16 2 V10 M16 22 V30 M2 16 H10 M22 16 H30' stroke='#ff5a5a' stroke-width='2.6' stroke-linecap='round'/><circle cx='16' cy='16' r='2' fill='#fff'/>");
  var PLACE = svg("<path d='M16 4 V28 M4 16 H28' stroke='#0c3a12' stroke-width='6.4' stroke-linecap='round'/><path d='M16 4 V28 M4 16 H28' stroke='#8dff9a' stroke-width='3' stroke-linecap='round'/>");
  S.applyCursor = function () {
    var el = document.getElementById('knu-cursor'), c = S.CURSORS[S.v.cursor] || S.CURSORS.paw;
    if (!el) { el = document.createElement('style'); el.id = 'knu-cursor'; document.head.appendChild(el); }
    // 버튼 위 · 진지 자리 위 · 크눙이 선택 중 · 화면을 끄는 중에도 컴퓨터 기본 커서(흰 손 · 십자)로 돌아가지 않게, 모든 곳에 꾸민 커서를 씀.
    // 뜻이 다른 두 상태만 따로 그림: 적을 가리킬 때(빨간 조준) · 진지 지을 자리를 고를 때(초록 십자). '컴퓨터 기본'을 고르면 아무 규칙도 넣지 않음
    el.textContent = !c.css ? '' :
      'html, html body, html body * { cursor: ' + c.css + ' ' + c.hot + ', auto !important; }' +
      'html.knu-down, html.knu-down body, html.knu-down body * { cursor: ' + c.down + ' ' + c.hot + ', auto !important; }' +
      'html body.placing #game { cursor: ' + PLACE + ' 16 16, cell !important; }' +
      'html body.attack #game { cursor: ' + ATTACK + ' 16 16, crosshair !important; }';
  };
  // 누르고 있는 동안: 커서가 살짝 작아짐 (눌렀다는 느낌)
  (function () {
    var root = document.documentElement;
    function up() { root.classList.remove('knu-down'); }
    window.addEventListener('mousedown', function () { root.classList.add('knu-down'); }, true);
    window.addEventListener('mouseup', up, true);
    window.addEventListener('blur', up);
    window.addEventListener('mousemove', function (e) { if (!e.buttons) up(); }, true);
  })();

  // ------------------------------------------------------------ 전체 화면
  // 브라우저는 다른 페이지로 넘어가면 전체 화면을 풀어 버림. 그래서 게임은 '게임 틀'(홈화면/게임.html) 안에서 돌고,
  // 틀이 전체 화면을 맡음 → 홈 ↔ 챕터 ↔ 시네마로 넘어가도 전체 화면이 그대로임. 틀 없이 연 페이지는 예전처럼 제 화면을 전체 화면으로 함.
  var shell = null, inShell = false, shellFull = false;
  try { if (window.parent !== window && window.parent.KNU_SHELL) { shell = window.parent.KNU_SHELL; inShell = true; shellFull = !!shell.isFull(); } } catch (e) {}
  S.inShell = function () { return inShell; };
  S.isFull = function () { return inShell ? shellFull : !!(document.fullscreenElement || document.webkitFullscreenElement); };
  // 화면 아래에 잠깐 뜨는 안내 글
  var tipEl = null, tipT = 0;
  S.tip = function (text, ms) {
    if (!tipEl) { tipEl = document.createElement('div'); tipEl.id = 'ktip'; tipEl.style.cssText = 'position:fixed;left:50%;bottom:12%;transform:translateX(-50%);z-index:95;max-width:86vw;padding:10px 18px;border-radius:14px;text-align:center;white-space:pre-line;font-size:13.5px;font-weight:800;line-height:1.5;color:#fff;background:rgba(8,12,28,.93);border:1px solid rgba(255,215,90,.55);box-shadow:0 8px 30px rgba(0,0,0,.6);pointer-events:none;transition:opacity .3s'; document.body.appendChild(tipEl); }
    tipEl.textContent = text; tipEl.style.opacity = '1'; clearTimeout(tipT); tipT = setTimeout(function () { tipEl.style.opacity = '0'; }, ms || 6000);
  };
  S.fullscreen = function (on, quiet) {
    if (on && !S.canFull()) {                                  // 아이폰 사파리: 전체 화면 기능이 없음 → 설치(홈 화면에 추가)하면 전체 화면으로 열림
      var ap = S.app();
      if (!quiet && !(ap && ap.standalone)) S.tip('이 브라우저는 전체 화면을 할 수 없어요.\n공유 단추 → ‘홈 화면에 추가’로 설치하면 전체 화면으로 열려요.', 7000);
      return;
    }
    var d = document.documentElement, p = null;
    if (inShell) {
      try { if (shell) shell.full(on); else window.parent.postMessage({ knu: 'full', on: !!on }, '*'); } catch (e) {}
    } else {
      try {
        if (on && !S.isFull()) p = (d.requestFullscreen || d.webkitRequestFullscreen).call(d);
        else if (!on && S.isFull()) p = (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      } catch (e) {}
      if (p && p.catch) p.catch(function () {});
    }
    if (!quiet) S.set('full', on ? 1 : 0);                    // 다음에 게임을 열 때도 전체 화면으로
  };
  // 이 브라우저가 전체 화면을 할 수 있는지 (아이폰 사파리는 못 함 → 홈 화면에 설치하면 전체 화면으로 열림)
  S.canFull = function () { try { if (shell && shell.app) return !!shell.app().canFull; } catch (e) {} var d = document.documentElement; return !!(d.requestFullscreen || d.webkitRequestFullscreen); };
  // 휴대폰에 설치(홈 화면에 추가) — 게임 틀이 맡음. app(): { top, standalone, ios, prompt, canFull } 또는 null
  S.app = function () { try { return shell && shell.app ? shell.app() : null; } catch (e) { return null; } };
  S.install = function (fail) { try { return shell && shell.install ? shell.install(fail) : 'none'; } catch (e) { return 'none'; } };
  function onFull() {
    // 전체 화면에서는 Esc 가 게임(건설 취소 등)으로 가게 함 — 길게 누르면 전체 화면이 풀림 (지원하는 브라우저만. 틀 안에서는 틀이 함)
    if (!inShell) try { if (navigator.keyboard && navigator.keyboard.lock) { if (S.isFull()) navigator.keyboard.lock(['Escape']); else navigator.keyboard.unlock(); } } catch (e) {}
    subs.forEach(function (f) { try { f('fullnow', S.isFull()); } catch (e) {} });
  }
  document.addEventListener('fullscreenchange', onFull);
  document.addEventListener('webkitfullscreenchange', onFull);
  // 게임 틀이 보내는 소식: 틀 안에 있음 · 전체 화면이 켜짐/꺼짐 (파일을 바로 연 경우처럼 틀의 내용을 직접 볼 수 없을 때도 통함)
  window.addEventListener('message', function (ev) {
    var m = ev.data;
    if (!m || ev.source !== window.parent || (m.knu !== 'shell' && m.knu !== 'fullnow')) return;
    inShell = true; shellFull = !!m.on; onFull();
  });
  if (window.parent !== window) { try { window.parent.postMessage({ knu: 'hello', href: location.href }, '*'); } catch (e) {} }
  // 전에 전체 화면으로 했으면, 처음 누르는 순간 다시 전체 화면으로 (브라우저는 누르는 순간에만 허락함)
  window.addEventListener('pointerdown', function once(ev) {
    window.removeEventListener('pointerdown', once, true);
    if (ev.target.closest && ev.target.closest('#btn-full')) return;   // 전체화면 단추를 바로 누르면 그 단추에 맡김 (켜졌다가 도로 꺼지지 않게)
    if (inShell && S.v.full && !S.isFull()) S.fullscreen(true, true);
  }, true);

  // ------------------------------------------------------------ 물어보는 창 (브라우저의 confirm 창은 전체 화면을 풀어 버려서 직접 그림)
  //   S.ask('나갈까요?', 예를 눌렀을 때, { yes: '나가기', no: '계속 하기', onNo: 아니오를 눌렀을 때 })
  var askEl = null, askYes = null, askNo = null;
  function askClose(yes) {
    if (!askEl) return;
    askEl.style.display = 'none';
    var f = yes ? askYes : askNo; askYes = askNo = null;
    if (f) f();
  }
  S.asking = function () { return !!askEl && askEl.style.display === 'flex'; };
  S.ask = function (text, onYes, o) {
    o = o || {};
    if (!askEl) {
      askEl = document.createElement('div'); askEl.id = 'kask';
      askEl.style.cssText = 'position:fixed;inset:0;z-index:90;display:none;align-items:center;justify-content:center;background:rgba(4,8,20,.66)';
      askEl.innerHTML = '<div style="width:min(440px,90vw);padding:24px 26px 20px;border-radius:16px;text-align:center;color:#fff;background:linear-gradient(#1b2d5c,#0c1632);border:2px solid rgba(160,190,255,.55);box-shadow:0 12px 60px rgba(0,0,0,.7)">' +
        '<div class="q" style="font-size:16.5px;font-weight:800;line-height:1.6;white-space:pre-line"></div>' +
        '<div style="margin-top:18px;display:flex;gap:10px;justify-content:center">' +
        '<button class="y" style="padding:10px 26px;font-size:15px;font-weight:800;border-radius:10px;border:0;color:#2a1c00;background:linear-gradient(#ffe27a,#f5b921)"></button>' +
        '<button class="n" style="padding:10px 22px;font-size:15px;font-weight:800;border-radius:10px;border:1px solid rgba(255,255,255,.35);color:#fff;background:rgba(255,255,255,.08)"></button></div>' +
        '<div style="margin-top:10px;font-size:11.5px;opacity:.6">Enter: 예 · Esc: 아니오</div></div>';
      document.body.appendChild(askEl);
      askEl.querySelector('.y').addEventListener('click', function () { askClose(true); });
      askEl.querySelector('.n').addEventListener('click', function () { askClose(false); });
      askEl.addEventListener('mousedown', function (e) { e.stopPropagation(); });
    }
    askEl.querySelector('.q').textContent = text;
    askEl.querySelector('.y').textContent = o.yes || '예';
    askEl.querySelector('.n').textContent = o.no || '아니오';
    askYes = onYes || null; askNo = o.onNo || null;
    askEl.style.display = 'flex';
  };
  window.addEventListener('keydown', function (e) {           // 물어보는 동안에는 키가 게임으로 안 넘어감
    if (!S.asking()) return;
    e.stopImmediatePropagation(); e.preventDefault();
    if (e.repeat) return;
    if (e.code === 'Enter' || e.code === 'Space') askClose(true);
    else if (e.code === 'Escape') askClose(false);
  }, true);

  // ------------------------------------------------------------ 설정 줄 만들기 (홈화면의 설정 창과 게임 안 설정 창이 같이 씀)
  var ROWS = {
    mouse: ['🖱️ 마우스 감도', '땅을 끌어 화면을 옮길 때 움직이는 정도', 40, 250, 10],
    pan: ['🧭 화면 이동 속도', '화면 끝 · 방향키로 움직이는 빠르기', 40, 250, 10],
    music: ['🎵 음악', '', 0, 100, 5],
    sfx: ['🔊 효과음', '', 0, 100, 5],
  };
  // 마우스 감도 · 화면 이동 속도 · 마우스 모양은 휴대폰 조작에서는 쓸 일이 없어서 숨김
  (function () { var st = document.createElement('style'); st.textContent = 'html.knu-touch .set-pc { display: none !important; }'; (document.head || document.documentElement).appendChild(st); })();
  S.rows = function (host, list, before) {
    (list || ['mouse', 'pan', 'music', 'sfx', 'cursor']).forEach(function (k) {
      var row = document.createElement('div'); row.className = 'set-row' + (k === 'mouse' || k === 'pan' || k === 'cursor' ? ' set-pc' : '');   // set-pc: 마우스 · 키보드로 할 때만 쓰는 항목
      if (ROWS[k]) {
        var r = ROWS[k];
        row.innerHTML = '<label>' + r[0] + (r[1] ? '<br><small style="font-weight:600;opacity:.7">' + r[1] + '</small>' : '') + '</label><input type="range" min="' + r[2] + '" max="' + r[3] + '" step="' + r[4] + '"><span class="val"></span>';
        var inp = row.querySelector('input'), out = row.querySelector('.val');
        inp.value = Math.round(S.v[k] * 100); out.textContent = inp.value + '%';
        inp.addEventListener('input', function () { out.textContent = inp.value + '%'; S.set(k, inp.value / 100); });
      } else if (k === 'cursor') {
        row.style.flexWrap = 'wrap';
        row.innerHTML = '<label style="flex:1 0 100%">🖱️ 마우스 모양</label>';
        var box = document.createElement('div'); box.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;width:100%';
        Object.keys(S.CURSORS).forEach(function (id) {
          var c = S.CURSORS[id], b = document.createElement('button');
          b.type = 'button'; b.dataset.cur = id;
          b.style.cssText = 'display:flex;align-items:center;gap:6px;padding:6px 10px;font-size:12.5px';
          b.innerHTML = (c.css ? '<span style="display:inline-block;width:22px;height:22px;background:' + c.css.replace(/"/g, '&quot;') + ' center/contain no-repeat"></span>' : '') + c.name;
          b.addEventListener('click', function () { S.set('cursor', id); mark(); });
          box.appendChild(b);
        });
        function mark() { Array.prototype.forEach.call(box.children, function (b) { var on = b.dataset.cur === S.v.cursor; b.style.borderColor = on ? '#ffd75a' : ''; b.style.background = on ? 'rgba(255,215,90,.25)' : ''; }); }
        row.appendChild(box); mark();
      }
      if (before) host.insertBefore(row, before); else host.appendChild(row);
    });
  };

  Object.keys(KEY).forEach(function (k) { S.v[k] = read(k); });
  if (document.head) S.applyCursor();
})();
