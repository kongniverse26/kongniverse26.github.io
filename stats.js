/* 접속자 수 · 플레이시간 재기 — 사이트 첫 화면과 게임 틀(index.html)에 한 줄로 붙임:
     <script async src="/stats.js"></script>      (게임 틀은 src="stats.js")
   · 여기서 무슨 일이 나도 게임에는 영향이 없음 (전부 try 안, async, 게임 저장 칸은 건드리지 않음)
   · 보내는 것: 무작위 번호, 어느 링크로 왔는지, 휴대폰/컴퓨터, 화면을 보고 있던 시간. 이름·IP·위치는 저장하지 않음
   · 링크 뒤에 ?s=insta 처럼 붙이면 어느 링크인지 나눠서 셈. ?s=me 로 한 번 열면 그 기기는 예전 기록까지 통계에서 빠짐 (?s=notme 로 되돌림)
   · 사이트와 게임은 주소가 달라서, 사이트의 「게임하기」를 누르는 순간에만 번호를 주소 뒤에 붙여 넘김 → 한 사람 · 한 접속으로 이어 셈
   · 홈 화면에 설치한 앱으로 열면 들어온 곳을 app 으로 적음. 설치한 앱은 주소창이 없으니
     시작 화면 오른쪽 아래 버전 글자를 3초 안에 5번 누르면 그 기기를 세지 않음 (다시 5번 = 되돌림) */
(function () {
  'use strict';
  try {
    var API = 'https://goma-stats.kongniverse.workers.dev';   // 통계 서버 주소 — 비우면 아무것도 안 함
    var GAME = 'https://goma.kongniverse.workers.dev';        // 게임(정식판) 주소
    if (window.STATS_TEST_API) API = window.STATS_TEST_API;
    if (window.STATS_TEST_GAME) GAME = window.STATS_TEST_GAME;
    var UA = navigator.userAgent;
    if (!API || !/^https?:$/.test(location.protocol) || window.top !== window.self) return;
    if (navigator.webdriver || /bot|crawl|spider|preview|headless|lighthouse/i.test(UA)) return;   // 검색 로봇 · 자동 점검은 세지 않음

    var L = localStorage, S = sessionStorage, IDLE = 30 * 60000, BEAT = 60000, AFK = 5 * 60000;
    // 게임 틀이 주소 뒤의 값을 먼저 지우므로, 처음 열린 주소에서 읽음
    var search = location.search;
    try { var ne = performance.getEntriesByType('navigation')[0]; if (ne && ne.name) search = new URL(ne.name).search || search; } catch (e) {}
    var m = /[?&]s=([a-z0-9_-]{1,20})(&|$)/i.exec(search), tag = m ? m[1].toLowerCase() : '', first = tag;
    if (tag === 'me') L.setItem('stats_off', '1');
    if (tag === 'notme') L.removeItem('stats_off');
    if (tag === 'me' || tag === 'notme') tag = '';
    var off = !!L.getItem('stats_off');   // 이 기기는 세지 않음

    var fr = document.getElementById('frame'), game = !!fr, now = Date.now(), v = null;
    var dev = /iPhone|iPod|Android.*Mobile/i.test(UA) ? 'phone' : /iPad|Android/i.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? 'tablet' : 'pc';
    // 홈 화면에 설치한 앱으로 열렸는지 (게임 틀의 standalone() 과 같은 검사)
    var app = false;
    try { app = game && (matchMedia('(display-mode: standalone)').matches || navigator.standalone === true || (dev !== 'pc' && matchMedia('(display-mode: fullscreen)').matches && !document.fullscreenElement)); } catch (e) {}
    // 사이트에서 넘겨준 번호: k=사람번호.접속번호.들어온곳
    var k = game && !app ? /[?&]k=([0-9a-f]{24})\.([0-9a-f]{24})\.([a-z0-9._-]{1,40})(&|$)/.exec(search) : null;

    function rid() { var a = new Uint8Array(12), s = ''; crypto.getRandomValues(a); for (var i = 0; i < 12; i++) s += ('0' + a[i].toString(16)).slice(-2); return s; }
    function from() {
      if (tag) return tag;
      if (app) return 'app';
      var h = '';
      if (/Instagram/i.test(UA)) return 'insta';
      if (/KAKAOTALK/i.test(UA)) return 'kakao';
      try { h = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) {}
      if (!h || h === location.hostname) return 'direct';
      if (/instagram\./.test(h)) return 'insta';
      return h.replace(/^www\./, '').replace(/[^a-z0-9.-]/gi, '').slice(0, 40).toLowerCase() || 'direct';
    }
    var vid = L.getItem('stats_v');
    if (k && vid !== k[1]) { vid = k[1]; L.setItem('stats_v', vid); }
    if (!vid) { vid = rid(); L.setItem('stats_v', vid); }
    // 이 기기의 예전 기록도 통계에서 빼 달라고(또는 도로 넣어 달라고) 서버에 알림
    function mine() {
      try {
        var body = JSON.stringify({ vid: vid, off: off ? 1 : 0 });
        if (!(navigator.sendBeacon && navigator.sendBeacon(API + '/mine', body))) fetch(API + '/mine', { method: 'POST', body: body, keepalive: true, mode: 'no-cors' }).catch(function () {});
      } catch (e) {}
    }
    if (first === 'me' || first === 'notme') {
      mine();
      try {
        var box = document.createElement('div');
        box.textContent = off ? '이 기기는 통계에서 뺐어요' : '이 기기를 다시 통계에 넣어요';
        box.style.cssText = 'position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:99999;padding:9px 16px;border-radius:8px;background:#fff;color:#111;font:15px/1.4 sans-serif;white-space:nowrap;pointer-events:none';
        document.body.appendChild(box); setTimeout(function () { box.remove(); }, 4000);
      } catch (e) {}
    }
    function fresh(src) { return { id: rid(), src: src, sec: 0, fight: 0, game: 0, t: Date.now() }; }
    try { v = JSON.parse(S.getItem('stats_s')); } catch (e) {}
    if (k) { if (!v || v.id !== k[2]) { v = fresh(tag || k[3]); v.id = k[2]; } }   // 사이트에서 하던 접속을 이어 감
    else if (!v || !v.id || now - v.t > IDLE || (tag && tag !== v.src)) v = fresh(from());   // 30분 넘게 비우면 새 접속으로 셈
    if (game) v.game = 1;

    // 사이트의 「게임하기」: 누르는 순간에만 번호를 붙였다가 곧 뗌 (링크를 복사해 남에게 줘도 번호가 딸려 가지 않게)
    if (!game) document.addEventListener('click', function (e) {
      try {
        var a = e.target && e.target.closest && e.target.closest('a[href]');
        if (!a || (a.href !== GAME && a.href.indexOf(GAME + '/') !== 0)) return;
        var plain = a.href;
        a.href = GAME + '/?' + (off ? 's=me' : (first === 'notme' ? 's=notme&' : '') + 'k=' + vid + '.' + v.id + '.' + v.src);
        setTimeout(function () { a.href = plain; }, 800);
      } catch (e) {}
    }, true);

    function where() { try { return fr.contentWindow.location.pathname; } catch (e) { return ''; } }
    // 마지막으로 손을 댄 때 — 5분 넘게 아무것도 안 하면(켜 놓고 자리 비움) 시간을 세지 않음. 시네마를 보는 중은 예외
    var act = Date.now();
    function touch() { act = Date.now(); }
    // 시작 화면의 버전 글자를 3초 안에 5번 누르면 이 기기를 세지 않음 / 다시 셈
    var taps = [];
    function secret(e) {
      try {
        var el = fr.contentDocument.getElementById('ts-ver'); if (!el) return;
        var r = el.getBoundingClientRect(), n = Date.now();
        if (!r.width || e.clientX < r.left - 14 || e.clientX > r.right + 14 || e.clientY < r.top - 14 || e.clientY > r.bottom + 14) return;
        taps.push(n); while (taps[0] < n - 3000) taps.shift();
        if (taps.length < 5) return;
        taps = []; off = !off;
        if (off) L.setItem('stats_off', '1'); else L.removeItem('stats_off');
        mine(); if (!off) send();
        var old = el.getAttribute('data-ver') || el.textContent; el.setAttribute('data-ver', old); el.textContent = off ? '통계에서 뺌' : '통계에 넣음';
        setTimeout(function () { try { el.textContent = old; } catch (e) {} }, 1800);
      } catch (e) {}
    }
    function watch(w, inner) {
      try {
        ['pointerdown', 'pointermove', 'keydown', 'touchstart', 'wheel'].forEach(function (n) { w.addEventListener(n, touch, { capture: true, passive: true }); });
        if (inner) w.addEventListener('pointerdown', secret, { capture: true, passive: true });
      } catch (e) {}
    }
    watch(window);
    if (fr) { fr.addEventListener('load', function () { touch(); watch(fr.contentWindow, true); }); watch(fr.contentWindow, true); }
    function send() {
      try {
        S.setItem('stats_s', JSON.stringify(v));
        if (off) return;
        var body = JSON.stringify({ id: v.id, vid: vid, src: v.src, dev: dev, game: v.game, sec: Math.round(v.sec), fight: Math.round(v.fight) });
        if (!(navigator.sendBeacon && navigator.sendBeacon(API + '/hit', body))) fetch(API + '/hit', { method: 'POST', body: body, keepalive: true, mode: 'no-cors' }).catch(function () {});
      } catch (e) {}
    }
    // 화면을 보고 있을 때만 1초씩 더함. 컴퓨터가 잠들었다 깨면 그 사이는 빼려고 한 번에 5초까지만
    var last = Date.now(), sent = Date.now();
    function count() {
      var n = Date.now(), d = Math.min(5, Math.max(0, (n - last) / 1000)), p = game ? where() : ''; last = n;
      if (document.visibilityState !== 'visible') return false;
      if (/\/cinema\//.test(p)) act = n;
      if (n - act > AFK) return false;
      if (n - v.t > IDLE) { v = fresh(v.src); v.game = game ? 1 : 0; }
      v.t = n;
      if (game) { v.sec += d; if (/\/chapter\//.test(p)) v.fight += d; }
      return true;
    }
    setInterval(function () { try { if (count() && Date.now() - sent >= BEAT) { sent = Date.now(); send(); } } catch (e) {} }, 1000);
    document.addEventListener('visibilitychange', function () {
      try { if (document.visibilityState === 'hidden') send(); last = Date.now(); } catch (e) {}
    });
    window.addEventListener('pagehide', function () { try { count(); send(); } catch (e) {} });
    send();
  } catch (e) {}
})();
