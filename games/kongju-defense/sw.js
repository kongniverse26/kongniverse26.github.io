// 설치한 게임(홈 화면에 추가)이 쓰는 서비스 워커 — 게임 틀(게임.html)이 https 주소에서만 등록함.
// 늘 인터넷에서 새 파일을 먼저 받고, 인터넷이 끊겼을 때만 저장해 둔 것을 씀 (고친 내용이 바로 반영되게). 영상은 저장하지 않음.
var CACHE = 'kongju-demo-v1';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request, u;
  try { u = new URL(r.url); } catch (err) { return; }
  if (r.method !== 'GET' || r.headers.has('range') || /\.(mp4|webm)$/i.test(u.pathname)) return;
  if (u.origin !== self.location.origin && u.hostname !== 'cdn.jsdelivr.net') return;
  var key = u.origin + u.pathname;                              // ?v=... 처럼 뒤에 붙는 값은 빼고 저장
  e.respondWith(fetch(r).then(function (res) {
    if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { return c.put(key, copy); }).catch(function () {}); }
    return res;
  }).catch(function () { return caches.match(key).then(function (m) { return m || Response.error(); }); }));
});
