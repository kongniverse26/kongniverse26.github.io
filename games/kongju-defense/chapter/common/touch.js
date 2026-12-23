// 휴대폰(터치) 조작 — 모든 챕터가 같이 쓰는 파일.
//   왼쪽 아래 조이스틱 = 크눙이 이동 · 적 터치 = 공격 · 빈 자리/진지 터치 = 고르기
//   한 손가락으로 땅을 끌면 화면 이동 · 두 손가락으로 벌리면 확대/축소
//   조작 방식이 '휴대폰'일 때만 켜짐 (../common/settings.js 의 KNU_SET.touch). 컴퓨터 조작은 건드리지 않음.
//   게임 쪽 통로는 각 챕터 js/game.js 의 G.touch (tap · pan · zoom · drive · look)
(function () {
  'use strict';
  var T = window.KNU_TOUCH = {};
  var SET = window.KNU_SET;
  T.on = !!(SET && SET.touch);

  function css() {
    var s = document.createElement('style');
    s.textContent =
      'html.knu-touch, html.knu-touch body { touch-action: none; overscroll-behavior: none; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; -webkit-tap-highlight-color: transparent; }' +
      'html.knu-touch #tip { display: none !important; }' +
      // 위 왼쪽: 본부 · 코인
      'html.knu-touch #left { top: 6px; left: 6px; width: 164px; padding: 6px 9px; }' +
      'html.knu-touch #left .row { font-size: 12px; gap: 6px; } html.knu-touch #left .row + .row { margin-top: 4px; } html.knu-touch #gold { font-size: 15px; }' +
      // 위 가운데: 웨이브
      'html.knu-touch #top { top: 6px; min-width: 0; padding: 5px 12px 6px; max-width: 36vw; }' +
      'html.knu-touch #wave-label { font-size: 14px; } html.knu-touch #wave-sub { font-size: 10.5px; min-height: 0; margin-top: 1px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }' +
      'html.knu-touch #btn-next { margin-top: 4px; padding: 7px 14px; font-size: 12.5px; white-space: nowrap; }' +
      // 위 오른쪽: 단추 줄
      'html.knu-touch #right { top: 6px; right: 6px; gap: 4px; }' +
      'html.knu-touch #right button { width: 36px; height: 34px; font-size: 14px; padding: 0; } html.knu-touch #right #btn-speed { width: 46px; font-size: 11.5px; } html.knu-touch #btn-mute { display: none; }' +
      // 작은 지도: 단추 줄 아래에 작게
      'html.knu-touch #mini-wrap { top: 46px; right: 6px; bottom: auto; padding: 4px; transform: scale(0.52); transform-origin: top right; }' +
      // 아래 오른쪽: 크눙이 체력 + 스킬 단추
      'html.knu-touch #bottom { left: auto; right: 12px; bottom: 12px; transform: none; flex-direction: column; align-items: flex-end; gap: 7px; padding: 0; background: none; border: 0; box-shadow: none; backdrop-filter: none; }' +
      'html.knu-touch #hero { width: 152px; cursor: default; padding: 4px 6px; border-radius: 9px; background: var(--panel); border: 1px solid var(--line); box-shadow: none; }' +
      'html.knu-touch #hero > :not(.meter) { display: none; }' +
      'html.knu-touch #bottom .sep, html.knu-touch #towers { display: none; }' +
      'html.knu-touch #skills { gap: 10px; }' +
      'html.knu-touch .sk { width: 72px; height: 72px; border-radius: 50%; } html.knu-touch .sk .ico { margin-top: 11px; font-size: 26px; } html.knu-touch .sk .nm { font-size: 9.5px; margin-top: 3px; } html.knu-touch .sk .key { display: none; }' +
      // 진지 창: 오른쪽 위에서 아래로, 길면 스크롤
      'html.knu-touch #tower-panel { top: 46px; right: 6px; bottom: auto; width: 244px; max-height: calc(100vh - 56px); overflow-y: auto; padding: 9px 10px; z-index: 12; touch-action: pan-y; }' +
      'html.knu-touch #tp-name { font-size: 14px; } html.knu-touch #tp-level { font-size: 13px; margin: 1px 0 4px; } html.knu-touch #tp-stats { font-size: 11.5px; line-height: 1.4; }' +
      'html.knu-touch #tower-panel .btns { margin-top: 7px; } html.knu-touch #tower-panel button { padding: 9px 4px; }' +
      'html.knu-touch #tp-build { gap: 5px; margin-top: 7px; } html.knu-touch #tp-build button { padding: 8px 9px; font-size: 12px; }' +
      // 안내 줄
      'html.knu-touch #banner { top: 92px; font-size: 13px; padding: 6px 14px; white-space: normal; text-align: center; width: auto; max-width: 52vw; }' +
      'html.knu-touch #banner.boss { font-size: 15px; }' +
      // 보스 체력: 가운데에 크게 뜨면 화면을 가려서, 오른쪽 위(단추 줄 아래 · 작은 지도 왼쪽)에 작게
      'html.knu-touch #boss-bars { left: auto; right: 106px; top: 46px; transform: none; width: 148px; gap: 4px; }' +
      'html.knu-touch #boss-bars .bb { gap: 5px; padding: 3px 7px 4px 4px; border-width: 1px; border-radius: 9px; box-shadow: 0 2px 8px rgba(0,0,0,.45); }' +
      'html.knu-touch #boss-bars img { width: 22px; height: 22px; }' +
      'html.knu-touch #boss-bars .nm { display: block; font-size: 10.5px; line-height: 1.15; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } html.knu-touch #boss-bars .nm > small { display: none; }' +
      'html.knu-touch #boss-bars .meter { height: 11px; margin-top: 2px; border-radius: 6px; } html.knu-touch #boss-bars .meter span { font-size: 9px; line-height: 10px; }' +
      'html.knu-touch body.bossbar #banner, html.knu-touch body.bossbar2 #banner { top: 92px; }' +
      '@media (max-width: 720px) { html.knu-touch #boss-bars { width: 118px; } }' +
      'html.knu-touch #paused { font-size: 26px; }' +
      // 조이스틱
      '#joy { position: fixed; left: 16px; bottom: 16px; width: 136px; height: 136px; border-radius: 50%; z-index: 11; display: none; touch-action: none;' +
      ' background: radial-gradient(circle, rgba(255,255,255,.13), rgba(255,255,255,.05) 70%); border: 2px solid rgba(255,255,255,.3); box-shadow: 0 4px 16px rgba(0,0,0,.35); }' +
      '#joy i { position: absolute; left: 50%; top: 50%; width: 60px; height: 60px; margin: -30px 0 0 -30px; border-radius: 50%; pointer-events: none;' +
      ' background: radial-gradient(circle at 40% 35%, rgba(255,255,255,.75), rgba(190,210,255,.42)); border: 2px solid rgba(255,255,255,.7); box-shadow: 0 3px 8px rgba(0,0,0,.4); }' +
      '#joy.on { border-color: rgba(125,255,176,.8); } #joy.on i { background: radial-gradient(circle at 40% 35%, #fff, rgba(125,255,176,.7)); }' +
      'html.knu-touch.knu-play #joy { display: block; }' +
      // 낮은 화면(휴대폰 가로)에서 큰 창들을 줄임
      '@media (max-height: 560px) {' +
      ' html.knu-touch #foe-intro > *, html.knu-touch #ecard > *, html.knu-touch #end > .card, html.knu-touch #kset > *, html.knu-touch #kask > * { zoom: 0.66; } html.knu-touch #kset .card { max-height: 142vh; }' +
      ' html.knu-touch #menu .card { padding: 10px 18px 10px; max-height: 96vh; } html.knu-touch #menu .card h1 { font-size: 21px; } html.knu-touch #menu .card h1 small { font-size: 11px; margin-bottom: 0; }' +
      ' html.knu-touch #menu .card p { display: none; } html.knu-touch #menu .chips { margin: 6px 0 0; } html.knu-touch #menu .keys { margin: 7px 0 2px; }' +
      ' html.knu-touch #menu .go { margin-top: 6px; } html.knu-touch #menu .keys { touch-action: pan-y; }' +
      '}' +
      '@media (max-height: 430px) { html.knu-touch #foe-intro > *, html.knu-touch #ecard > *, html.knu-touch #end > .card, html.knu-touch #kset > *, html.knu-touch #kask > * { zoom: 0.54; } html.knu-touch #kset .card { max-height: 174vh; } }' +
      '@media (max-width: 720px) { html.knu-touch #left { width: 138px; } html.knu-touch #top { max-width: 32vw; padding: 4px 8px 5px; } html.knu-touch #right button { width: 32px; } html.knu-touch #right #btn-speed { width: 42px; } }';
    document.head.appendChild(s);
  }

  // ------------------------------------------------------------ 조이스틱
  function joystick(G) {
    var joy = document.createElement('div'), knob = document.createElement('i');
    joy.id = 'joy'; joy.appendChild(knob); document.body.appendChild(joy);
    var id = null, cx = 0, cy = 0, R = 50, vx = 0, vy = 0;
    function set(x, y) {
      var dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy), k = d > R ? R / d : 1;
      dx *= k; dy *= k;
      knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
      var m = Math.hypot(dx, dy) / R;
      if (m < 0.2) { vx = vy = 0; } else { vx = dx / R; vy = dy / R; }
    }
    function find(list) { for (var i = 0; i < list.length; i++) if (list[i].identifier === id) return list[i]; return null; }
    function end() { id = null; vx = vy = 0; knob.style.transform = ''; joy.classList.remove('on'); G.touch.drive(0, 0); }
    joy.addEventListener('touchstart', function (e) {
      if (e.cancelable) e.preventDefault();
      if (id !== null) return;
      var t = e.changedTouches[0], r = joy.getBoundingClientRect();
      id = t.identifier; cx = r.left + r.width / 2; cy = r.top + r.height / 2; R = r.width * 0.37;
      joy.classList.add('on'); if (G.Sfx) G.Sfx.unlock();
      set(t.clientX, t.clientY);
    }, { passive: false });
    joy.addEventListener('touchmove', function (e) { if (e.cancelable) e.preventDefault(); var t = find(e.touches); if (t) set(t.clientX, t.clientY); }, { passive: false });
    ['touchend', 'touchcancel'].forEach(function (n) { joy.addEventListener(n, function (e) { if (e.cancelable) e.preventDefault(); if (id !== null && !find(e.touches)) end(); }, { passive: false }); });
    window.addEventListener('blur', function () { if (id !== null) end(); });
    // 마우스로도 끌 수 있게 (컴퓨터에서 휴대폰 조작을 시험해 볼 때)
    joy.addEventListener('mousedown', function (e) {
      if (e.cancelable) e.preventDefault(); var r = joy.getBoundingClientRect();
      id = 'mouse'; cx = r.left + r.width / 2; cy = r.top + r.height / 2; R = r.width * 0.37; joy.classList.add('on'); set(e.clientX, e.clientY);
    });
    window.addEventListener('mousemove', function (e) { if (id === 'mouse') set(e.clientX, e.clientY); });
    window.addEventListener('mouseup', function () { if (id === 'mouse') end(); });
    // 매 프레임: 미는 방향을 게임에 알리고, 싸우는 중에만 조이스틱을 보여 줌
    var root = document.documentElement, shown = null;
    (function tick() {
      requestAnimationFrame(tick);
      var ph = G.state && G.state.phase, play = ph === 'prep' || ph === 'wave';
      if (play !== shown) { shown = play; root.classList.toggle('knu-play', play); if (!play && id !== null) end(); }
      if (id !== null) G.touch.drive(vx, vy);
    })();
    T.stick = function () { return { x: vx, y: vy, on: id !== null }; };
  }

  // ------------------------------------------------------------ 땅(게임 화면) 터치
  function canvas(G) {
    var cv = document.getElementById('game'), one = null, two = 0;
    function find(list, id) { for (var i = 0; i < list.length; i++) if (list[i].identifier === id) return list[i]; return null; }
    function gap(a, b) { return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); }
    cv.addEventListener('touchstart', function (e) {
      if (e.cancelable) e.preventDefault();
      var ts = e.targetTouches;                                // 이 화면 위의 손가락만 (조이스틱을 누른 손가락은 빼고)
      if (ts.length === 1) { var t = ts[0]; one = { id: t.identifier, sx: t.clientX, sy: t.clientY, x: t.clientX, y: t.clientY, t: performance.now(), moved: false }; two = 0; }
      else if (ts.length >= 2) { one = null; two = gap(ts[0], ts[1]); }
    }, { passive: false });
    cv.addEventListener('touchmove', function (e) {
      if (e.cancelable) e.preventDefault();
      var ts = e.targetTouches;
      if (two && ts.length >= 2) { var d = gap(ts[0], ts[1]); if (d > 1) { G.touch.zoom(two / d); two = d; } return; }
      if (!one) return;
      var t = find(ts, one.id); if (!t) return;
      if (!one.moved && Math.hypot(t.clientX - one.sx, t.clientY - one.sy) > 9) { one.moved = true; one.x = t.clientX; one.y = t.clientY; }
      if (one.moved) { G.touch.pan(t.clientX - one.x, t.clientY - one.y); one.x = t.clientX; one.y = t.clientY; }
    }, { passive: false });
    function up(e) {
      if (e.cancelable) e.preventDefault();
      var ts = e.targetTouches;
      if (one && !find(ts, one.id)) { if (!one.moved && e.type === 'touchend' && performance.now() - one.t < 650) G.touch.tap(one.sx, one.sy); one = null; }
      if (ts.length < 2) two = 0;
    }
    cv.addEventListener('touchend', up, { passive: false });
    cv.addEventListener('touchcancel', up, { passive: false });
    // 작은 지도를 누르면 그곳을 봄 (크눙이 따라가기는 풀림)
    var mini = document.getElementById('minimap');
    if (mini) mini.addEventListener('touchstart', function () { G.camLock = false; }, { passive: true });
  }

  // ------------------------------------------------------------ 단추 · 글
  function extras(G) {
    var right = document.getElementById('right');
    if (right) {
      var b = document.createElement('button');
      b.id = 'btn-look'; b.textContent = '🎯'; b.title = '크눙이 보기';
      b.addEventListener('click', function () { G.touch.look(); });
      right.insertBefore(b, right.firstChild);
    }
    // 키보드 이름이 붙은 글을 지움: "다음 웨이브 시작 (Space)" → "다음 웨이브 시작"
    var KEYS = /\s*\((Space|Enter|Esc|P|R|U|F|M|오른쪽 클릭|숫자 1 · 2 · 3)\)/g;
    function clean() {
      var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), n, list = [];
      while ((n = w.nextNode())) if (n.nodeValue.indexOf('(') >= 0 && n.nodeValue.search(KEYS) >= 0) list.push(n);
      list.forEach(function (x) { x.nodeValue = x.nodeValue.replace(KEYS, ''); });
    }
    clean(); setInterval(clean, 700);
  }

  // ------------------------------------------------------------ 다른 손가락이 닿아 있을 때의 단추 누름
  // 브라우저는 손가락 하나가 화면에 닿아 있는 동안(조이스틱을 미는 중)에는 다른 손가락으로 단추를 눌러도 click 을 보내지 않음
  // → 그럴 때만 여기서 대신 눌러 줌 (걸어가면서 스킬 쓰기). 한 손가락으로 누를 때는 브라우저가 하던 대로 둠
  function multiTap() {
    var taps = {};
    function btn(n) { return n && n.closest ? n.closest('button') : null; }
    document.addEventListener('touchstart', function (e) {
      var multi = e.touches.length > 1, k, i, t, b;
      if (multi) for (k in taps) taps[k].multi = true;
      for (i = 0; i < e.changedTouches.length; i++) { t = e.changedTouches[i]; b = btn(t.target); if (b) taps[t.identifier] = { el: b, x: t.clientX, y: t.clientY, t: performance.now(), multi: multi }; }
    }, { passive: true, capture: true });
    function end(e) {
      for (var i = 0; i < e.changedTouches.length; i++) {
        var t = e.changedTouches[i], p = taps[t.identifier];
        if (!p) continue;
        delete taps[t.identifier];
        if (e.type !== 'touchend' || !p.multi || p.el.disabled) continue;
        if (Math.hypot(t.clientX - p.x, t.clientY - p.y) > 26 || performance.now() - p.t > 900) continue;
        if (e.cancelable) e.preventDefault();                  // 브라우저가 click 을 한 번 더 보내지 않게
        p.el.click();
      }
    }
    document.addEventListener('touchend', end, { passive: false, capture: true });
    document.addEventListener('touchcancel', end, { passive: false, capture: true });
  }

  T.init = function (G) {
    if (!T.on || !G || !G.touch) return;
    css(); joystick(G); canvas(G); extras(G); multiTap();
  };
})();
