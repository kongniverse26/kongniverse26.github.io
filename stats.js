/* 접속자 수 · 플레이시간 재기 — 사이트 첫 화면과 게임 틀(index.html)에 한 줄로 붙임:
     <script async src="/stats.js"></script>      (게임 틀은 src="stats.js")
   · 여기서 무슨 일이 나도 게임에는 영향이 없음 (전부 try 안, async, 게임 저장 칸은 건드리지 않음)
   · 보내는 것: 무작위 번호, 어느 링크로 왔는지, 휴대폰/컴퓨터, 화면을 보고 있던 시간. 이름·IP·위치는 저장하지 않음
   · 링크 뒤에 ?s=insta 처럼 붙이면 어느 링크인지 나눠서 셈. ?s=me 로 한 번 열면 그 기기는 예전 기록까지 통계에서 빠짐 (?s=notme 로 되돌림)
   · 사이트와 게임은 주소가 달라서, 사이트의 「게임하기」를 누르는 순간에만 번호를 주소 뒤에 붙여 넘김 → 한 사람 · 한 접속으로 이어 셈
   · 챕터를 하는 동안은 게임의 값을 '읽기만' 해서 몇 챕터 · 몇 웨이브 · 이겼는지 졌는지 · 진지 수 · 화면 빠르기(fps)를 같이 보냄. 게임의 값은 하나도 바꾸지 않음
   · 홈 화면에 설치한 앱으로 열면 들어온 곳을 app 으로 적음. 설치한 앱은 주소창이 없으니
     시작 화면 오른쪽 아래 버전 글자를 3초 안에 5번 누르면 그 기기를 세지 않음 (다시 5번 = 되돌림) */
/* · 다른 게임(식기 전에 · 공주대 쌓기 · 공주 알밤 지키기 · 공주대 합치기 · 사이렌 · 다 와 가요)은 <script async src="stats.js" data-g="sikgi"></script> 처럼 이름을 붙여 넣고,
     게임이 window.STATS = { play: 시작했나, at: 'home'·'story'·'free'·'play'·'solo'·'duo', n: 어디까지 갔나, m: 한 횟수, w: 랭킹에서 고른 소속(1 공주대생 · 2 공주 사람 · 3 다른 지역 · 0 안 고름) } 를 채워 두면 읽어 감 */
(function () {
  'use strict';
  try {
    var API = 'https://goma-stats.kongniverse.workers.dev';   // 통계 서버 주소 — 비우면 아무것도 안 함
    var GAME = 'https://goma.kongniverse.workers.dev';        // 게임(정식판) 주소
    var ALSO = ['https://sikgi.kongniverse.workers.dev', 'https://stack.kongniverse.workers.dev', 'https://bamsaem.kongniverse.workers.dev', 'https://warr.kongniverse.workers.dev', 'https://siren.kongniverse.workers.dev', 'https://gongju-up.kongniverse.workers.dev'];   // 고마 말고 다른 게임들
    if (window.STATS_TEST_ALSO) ALSO = window.STATS_TEST_ALSO;
    var me = document.currentScript, G2 = me && me.getAttribute('data-g') || '';   // 다른 게임이면 그 이름, 사이트와 고마는 빈칸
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

    var fr = document.getElementById('frame'), game = !!fr || !!G2, now = Date.now(), v = null;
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
        var box = document.createElement('div'); box.id = 'stats-note';
        box.textContent = off ? '이 기기는 통계에서 뺐어요' : '이 기기를 다시 통계에 넣어요';
        box.style.cssText = 'position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:99999;padding:9px 16px;border-radius:8px;background:#fff;color:#111;font:15px/1.4 sans-serif;white-space:nowrap;pointer-events:none';
        document.body.appendChild(box); setTimeout(function () { box.remove(); }, 4000);
      } catch (e) {}
    }
    function fresh(src) { return { id: rid(), src: src, sec: 0, fight: 0, game: 0, t: Date.now() }; }
    try { v = JSON.parse(S.getItem('stats_s')); } catch (e) {}
    if (G2) { if (!v || !v.id || now - v.t > IDLE) v = fresh(tag || (k ? k[3] : from())); }   // 다른 게임은 접속을 따로 셈 (사람 번호는 그대로)
    else if (k) { if (!v || v.id !== k[2]) { v = fresh(tag || k[3]); v.id = k[2]; } }   // 사이트에서 하던 접속을 이어 감
    else if (!v || !v.id || now - v.t > IDLE || (tag && tag !== v.src)) v = fresh(from());   // 30분 넘게 비우면 새 접속으로 셈
    if (game && !G2) v.game = 1;
    if (G2 && (k || tag || first)) try { history.replaceState(history.state, '', location.pathname + location.search.replace(/([?&])(k|s)=[^&]*/g, '$1').replace(/[?&]+$/, '').replace(/([?&])&+/g, '$1') + location.hash); } catch (e) {}   // 주소를 복사해 남에게 줘도 번호가 딸려 가지 않게

    // 사이트의 「게임하기」: 누르는 순간에만 번호를 붙였다가 곧 뗌 (링크를 복사해 남에게 줘도 번호가 딸려 가지 않게)
    if (!game) document.addEventListener('click', function (e) {
      try {
        var a = e.target && e.target.closest && e.target.closest('a[href]');
        var to = a && [GAME].concat(ALSO).filter(function (g) { return a.href === g || a.href.indexOf(g + '/') === 0; })[0];
        if (!to) return;
        var plain = a.href;
        a.href = to + '/?' + (off ? 's=me' : (first === 'notme' ? 's=notme&' : '') + 'k=' + vid + '.' + v.id + '.' + v.src);
        setTimeout(function () { a.href = plain; }, 800);
      } catch (e) {}
    }, true);

    // 어떤 기기 · 브라우저인지 (큰 갈래만)
    var ua = (/iPhone|iPad|iPod/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? 'ios' : /Android/.test(UA) ? 'android' : /Windows/.test(UA) ? 'win' : /Mac OS X/.test(UA) ? 'mac' : /Linux|CrOS/.test(UA) ? 'linux' : 'etc') + '.' +
      (/Instagram/i.test(UA) ? 'insta' : /KAKAOTALK/i.test(UA) ? 'kakao' : /NAVER\(/i.test(UA) ? 'naver' : /everytime/i.test(UA) ? 'everytime' : /SamsungBrowser/.test(UA) ? 'samsung' : /Whale/.test(UA) ? 'whale' : /Edg\//.test(UA) ? 'edge' : /Firefox|FxiOS/.test(UA) ? 'firefox' : /CriOS|Chrome/.test(UA) ? 'chrome' : /Safari/.test(UA) ? 'safari' : 'etc');
    function num(k) { try { return Math.max(0, Math.min(7, parseInt(L.getItem(k), 10) || 0)); } catch (e) { return 0; } }
    function hardN() { try { var a = JSON.parse(L.getItem('kongju_defense_hard') || '[]'); return Array.isArray(a) ? Math.min(7, a.length) : 0; } catch (e) { return 0; } }

    // ---------------- 챕터 한 판 지켜보기 — 게임의 값을 읽기만 함 (쓰지 않음). 못 읽으면 그냥 넘어감
    //   res: 0 하는 중(또는 그대로 게임을 끔) · 1 이김 · 2 짐 · 3 하다가 홈 등으로 나감
    var run = null, pos = '', sig = '', frames = 0, ticking = false;
    function tick() { frames++; if (run && !run.res) requestAnimationFrame(tick); else ticking = false; }   // 화면이 1초에 몇 번 그려지나 (챕터 안에서만 셈)
    function look(d, live) {
      try {
        var p = where(), m = /\/chapter\/ch([1-7])\//.exec(p), w = m ? fr.contentWindow : null, doc = w ? w.document : null;
        pos = m ? 'ch' : /\/cinema\//.test(p) ? 'cine' : /\/home\//.test(p) ? 'home' : '';
        if (run && run.doc !== doc) { if (!run.res) run.res = 3; send(); run = null; }   // 그 판을 떠남 (홈 · 다음 챕터 · 다시 하기)
        if (!m) return;
        if (!run) run = { id: rid(), doc: doc, ch: +m[1], mode: '', st: 0, wave: 0, waves: 0, res: 0, sec: 0, hp: 0, kills: 0, gold: 0, tw: 0, tws: '', sk: '', fn: 0, ft: 0, load: 0 };
        var G = w['CH' + run.ch], st = G && G.state, F = w.KNU_FOES, f = frames; frames = 0;
        if (!st) return;
        var ph = st.phase, on = ph === 'prep' || ph === 'wave';
        if (F) run.mode = F.mode === 'hard' ? 'hard' : 'normal';
        if (ph !== 'loading' && !run.load) run.load = Math.max(1, Math.min(3600, Math.round(w.performance.now() / 1000)));   // 챕터를 불러오는 데 걸린 시간
        if (on) run.st = 1;
        if (ph === 'won') run.res = 1; else if (ph === 'lost') run.res = 2;
        run.wave = Math.max(run.wave, st.wave | 0); run.hp = st.hqHp | 0; run.kills = st.kills | 0; run.gold = st.gold | 0;
        try { run.waves = G.CFG.waves.length | 0; } catch (e) {}
        try {
          var c = {}, t = G.towers || [], ks, i;
          for (i = 0; i < t.length; i++) c[t[i].type] = (c[t[i].type] || 0) + 1;
          ks = Object.keys(c).sort(); run.tw = t.length;
          run.tws = ks.map(function (k) { return k + c[k]; }).join('.'); if (!/^[a-z0-9.]{0,80}$/.test(run.tws)) run.tws = '';
        } catch (e) {}
        if (!run.sk) try { run.sk = w.KNU_SKILLS.load().join('.'); if (!/^[a-z0-9_.]{0,40}$/i.test(run.sk)) run.sk = ''; } catch (e) {}
        if (live && on) { run.sec += d; if (d > 0.5 && d < 2 && !st.paused) { run.fn += f; run.ft += d; } }
        if (!run.res && !ticking) { ticking = true; frames = 0; requestAnimationFrame(tick); }
      } catch (e) {}
    }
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
        var o = { id: v.id, vid: vid, src: v.src, dev: dev, game: v.game, sec: Math.round(v.sec), fight: Math.round(v.fight), ua: ua };
        if (G2) { var X = window.STATS || {}; o.g = G2; o.at = pos; o.cl = X.n | 0; o.hd = X.m | 0; o.w = X.w | 0; }
        else if (game) { o.at = pos; o.cl = num('kongju_defense_cleared'); o.hd = hardN(); }
        if (run) o.run = { id: run.id, ch: run.ch, mode: run.mode, st: run.st, wave: run.wave, waves: run.waves, res: run.res, sec: Math.round(run.sec), hp: run.hp, kills: run.kills, gold: run.gold, tw: run.tw, tws: run.tws, sk: run.sk, fps: run.ft > 5 ? Math.round(run.fn / run.ft) : 0, load: run.load };
        var body = JSON.stringify(o);
        if (!(navigator.sendBeacon && navigator.sendBeacon(API + '/hit', body))) fetch(API + '/hit', { method: 'POST', body: body, keepalive: true, mode: 'no-cors' }).catch(function () {});
      } catch (e) {}
    }
    // 화면을 보고 있을 때만 1초씩 더함. 컴퓨터가 잠들었다 깨면 그 사이는 빼려고 한 번에 5초까지만
    var last = Date.now(), sent = Date.now(), step = 0;
    function count() {
      var n = Date.now(), d = Math.min(5, Math.max(0, (n - last) / 1000)), p = game ? where() : ''; last = n; step = d;
      if (document.visibilityState !== 'visible') return false;
      if (/\/cinema\//.test(p)) act = n;
      if (n - act > AFK) return false;
      if (n - v.t > IDLE) { v = fresh(v.src); v.game = game && !G2 ? 1 : 0; }
      v.t = n;
      if (G2) { var X = window.STATS; if (X && X.play) { v.game = 1; v.sec += d; if (X.at === 'story' || X.at === 'duo') v.fight += d; } }
      else if (game) { v.sec += d; if (/\/chapter\//.test(p)) v.fight += d; }
      return true;
    }
    // 챕터에 들어감 · 시작함 · 웨이브가 바뀜 · 끝남 → 그때 바로 한 번 보냄 (그 밖에는 1분마다)
    function watchRun(live) {
      if (!game) return false;
      if (G2) { var X = window.STATS || {}; pos = X.at || ''; var s2 = pos + '|' + X.n + '|' + X.m + '|' + X.w; if (sig === s2) return false; sig = s2; return true; }
      look(step, live);
      var s = pos + (run ? '|' + run.id + '|' + run.st + '|' + run.wave + '|' + run.res + '|' + (run.load ? 1 : 0) : '');
      if (s === sig) return false;
      sig = s; return true;
    }
    setInterval(function () { try { var live = count(); if (watchRun(live) || (live && Date.now() - sent >= BEAT)) { sent = Date.now(); send(); } } catch (e) {} }, 1000);
    document.addEventListener('visibilitychange', function () {
      try { if (document.visibilityState === 'hidden') send(); last = Date.now(); } catch (e) {}
    });
    window.addEventListener('pagehide', function () { try { watchRun(count()); send(); } catch (e) {} });
    send();
  } catch (e) {}
})();
