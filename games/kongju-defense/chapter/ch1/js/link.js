// 챕터 ↔ 홈화면 연결: 지켜 낸 챕터 저장, 끝 화면 버튼(홈으로 / 다음 챕터), 홈 버튼.
// 홈화면 = 공주대 디팬스/home/index.html, 챕터 = 공주대 디팬스/챕터/<폴더>/index.html, 시네마 = 공주대 디팬스/cinema/play.html
(function () {
  var N = 1;
  var FOLDERS = ['ch1', '', '', '', '', '', ''];   // 데모: 챕터 1까지만
  var KEY = 'kongju_demo_cleared';
  var G = window['CH' + N] = window['CH' + N] || {};
  function load() { try { return parseInt(localStorage.getItem(KEY), 10) || 0; } catch (e) { return 0; } }
  var q = parseInt(new URLSearchParams(location.search).get('cleared'), 10) || 0;   // 홈에서 넘겨준 진행 상황
  var cleared = Math.max(load(), q);
  var dev = false;              // 홈의 개발자 모드로 들어온 판: 진행도 저장 안 함
  function save(n) { if (dev) return; cleared = Math.max(cleared, n); try { localStorage.setItem(KEY, String(cleared)); } catch (e) {} }
  if (q) save(q);
  function home(just) { location.href = encodeURI('../../home/index.html') + '?cleared=' + cleared + (just && !dev ? '&just=' + just : ''); }

  // 시네마 (~/cinema/play.html): 챕터를 처음 지켜 내면 그 챕터 시네마(챕터 7은 엔딩), 챕터 7에 처음 갈 땐 '7시작' 시네마
  // 아래 주소들은 시네마 페이지(cinema/play.html) 기준 상대 경로
  function seen(k) { try { return !!JSON.parse(localStorage.getItem('kongju_demo_seen') || '{}')[k]; } catch (e) { return false; } }
  function cine(k, after) { return 'play.html?v=' + encodeURIComponent(k) + '&next=' + encodeURIComponent(after); }
  function goCine(k, after) { location.href = encodeURI('../../cinema/') + cine(k, after); }
  function homeFromCine(just) { return '../home/index.html?cleared=' + cleared + (just && !dev ? '&just=' + just : ''); }

  var st = document.createElement('style');
  st.textContent = '.ghost{margin:10px 0 0 8px;padding:12px 22px;font-size:15px;font-weight:700;border-radius:12px;border:1px solid var(--line);background:rgba(255,255,255,.06)}' +
    '.ghost:hover{background:rgba(60,100,190,.6)}#btn-home-hud{font-size:16px}';
  document.head.appendChild(st);
  if (dev) {
    var badge = document.createElement('div');
    badge.textContent = '🛠 개발자 모드 · 진행도 저장 안 됨';
    badge.style.cssText = 'position:fixed;left:50%;top:6px;transform:translateX(-50%);z-index:50;padding:3px 12px;border-radius:8px;font:800 12px sans-serif;color:#fff;background:rgba(118,70,224,.85);pointer-events:none';
    document.body.appendChild(badge);
  }
  function btn(cls, text, fn) { var b = document.createElement('button'); b.className = cls; b.textContent = text; b.addEventListener('click', fn); return b; }

  // 시작 화면: 홈으로
  var start = document.getElementById('btn-start');
  if (start) start.parentNode.insertBefore(btn('ghost', '🏠 홈 화면', function () { home(0); }), start.nextSibling);
  // 게임 중: 오른쪽 위 버튼 줄에 홈
  var right = document.getElementById('right');
  if (right) {
    var h = btn('', '🏠', function () {                         // 브라우저의 confirm 창은 전체 화면을 풀어 버려서 게임 안 창으로 물어봄 (../common/settings.js)
      var st = G.state, hold = st && !st.paused && (st.phase === 'prep' || st.phase === 'wave');
      if (hold) st.paused = true;
      window.KNU_SET.ask('홈 화면으로 나갈까요?\n지금 판의 진행은 사라집니다.', function () { home(0); }, { yes: '나가기', no: '계속 하기', onNo: function () { if (hold) st.paused = false; } });
    });
    h.id = 'btn-home-hud'; h.title = '홈 화면'; right.appendChild(h);
  }
  // 끝 화면
  G.onFinish = function (win) {
    var again = document.getElementById('btn-again'), box = again.parentNode;
    Array.prototype.slice.call(box.querySelectorAll('.link-btn')).forEach(function (b) { b.remove(); });
    if (win) {
      save(N);
      var ck = N < FOLDERS.length ? String(N) : '엔딩', film = !seen(ck);   // 아직 안 본 시네마면 버튼을 누를 때 먼저 보여 줌
      var go = btn('big link-btn', (function (t) { return film ? t.replace(/^\S+ /, '🎬 ') : t; })(dev ? '🏠 홈으로 (개발자 모드 · 진행도 그대로)' : N < FOLDERS.length ? '🏛 홈으로 — 건물 복구 보기' : '🏛 홈으로 — 공주대 복구 보기'),
        function () { if (seen(ck)) home(N); else goCine(ck, homeFromCine(N)); });
      box.insertBefore(go, again);
      again.className = 'ghost'; again.textContent = '다시 하기';
    } else {
      box.appendChild(btn('ghost link-btn', '🏠 홈으로', function () { home(0); }));
    }
  };
})();
