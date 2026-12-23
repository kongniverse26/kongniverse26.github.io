/* 접속자 수 · 플레이시간 재기 — 사이트 첫 화면과 게임 틀(index.html)에 한 줄로 붙임:
     <script async src="/stats.js"></script>
   · 여기서 무슨 일이 나도 게임에는 영향이 없음 (전부 try 안, async, 게임 저장 칸은 건드리지 않음)
   · 보내는 것: 무작위 번호, 어느 링크로 왔는지, 휴대폰/컴퓨터, 화면을 보고 있던 시간. 이름·IP·위치는 저장하지 않음
   · 링크 뒤에 ?s=insta 처럼 붙이면 어느 링크인지 나눠서 셈. ?s=me 로 한 번 열면 그 기기는 세지 않음 (?s=notme 로 되돌림) */
(function () {
  'use strict';
  try {
    var API = 'https://goma-stats.kongniverse.workers.dev';   // 통계 서버 주소 — 비우면 아무것도 안 함
    if (window.STATS_TEST_API) API = window.STATS_TEST_API;
    var UA = navigator.userAgent;
    if (!API || !/^https?:$/.test(location.protocol) || window.top !== window.self) return;
    if (navigator.webdriver || /bot|crawl|spider|preview|headless|lighthouse/i.test(UA)) return;   // 검색 로봇 · 자동 점검은 세지 않음

    var L = localStorage, S = sessionStorage, IDLE = 30 * 60000, BEAT = 60000, AFK = 5 * 60000;
    // 게임 틀이 주소 뒤의 ?s=… 를 먼저 지우므로, 처음 열린 주소에서 읽음
    var search = location.search;
    try { var ne = performance.getEntriesByType('navigation')[0]; if (ne && ne.name) search = new URL(ne.name).search || search; } catch (e) {}
    var m = /[?&]s=([a-z0-9_-]{1,20})(&|$)/i.exec(search), tag = m ? m[1].toLowerCase() : '';
    if (tag === 'me') L.setItem('stats_off', '1');
    if (tag === 'notme') L.removeItem('stats_off');
    if (tag === 'me' || tag === 'notme') tag = '';
    if (L.getItem('stats_off')) return;

    function rid() { var a = new Uint8Array(12), s = ''; crypto.getRandomValues(a); for (var i = 0; i < 12; i++) s += ('0' + a[i].toString(16)).slice(-2); return s; }
    function from() {
      if (tag) return tag;
      var h = '';
      if (/Instagram/i.test(UA)) return 'insta';
      if (/KAKAOTALK/i.test(UA)) return 'kakao';
      try { h = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) {}
      if (!h || h === location.hostname) return 'direct';
      if (/instagram\./.test(h)) return 'insta';
      return h.replace(/^www\./, '').replace(/[^a-z0-9.-]/gi, '').slice(0, 40).toLowerCase() || 'direct';
    }
    var vid = L.getItem('stats_v'); if (!vid) { vid = rid(); L.setItem('stats_v', vid); }
    var fr = document.getElementById('frame'), game = !!fr, now = Date.now(), v = null;
    function fresh(src) { return { id: rid(), src: src, sec: 0, fight: 0, game: 0, t: Date.now() }; }
    try { v = JSON.parse(S.getItem('stats_s')); } catch (e) {}
    if (!v || !v.id || now - v.t > IDLE || (tag && tag !== v.src)) v = fresh(from());   // 30분 넘게 비우면 새 접속으로 셈
    if (game) v.game = 1;

    var dev = /iPhone|iPod|Android.*Mobile/i.test(UA) ? 'phone' : /iPad|Android/i.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? 'tablet' : 'pc';
    function where() { try { return fr.contentWindow.location.pathname; } catch (e) { return ''; } }
    // 마지막으로 손을 댄 때 — 5분 넘게 아무것도 안 하면(켜 놓고 자리 비움) 시간을 세지 않음. 시네마를 보는 중은 예외
    var act = Date.now();
    function touch() { act = Date.now(); }
    function watch(w) { try { ['pointerdown', 'pointermove', 'keydown', 'touchstart', 'wheel'].forEach(function (k) { w.addEventListener(k, touch, { capture: true, passive: true }); }); } catch (e) {} }
    watch(window);
    if (fr) { fr.addEventListener('load', function () { touch(); watch(fr.contentWindow); }); watch(fr.contentWindow); }
    function send() {
      try {
        S.setItem('stats_s', JSON.stringify(v));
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
