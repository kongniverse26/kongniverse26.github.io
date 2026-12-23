// 챕터 1 — 메인: 화면, 입력, 웨이브, UI
(function (G) {
  var THREE = window.THREE, W = G.World, FX = G.FX, CFG = G.CFG, M = G.Models;
  var $ = function (id) { return document.getElementById(id); };
  G.enemies = []; G.towers = []; G.blockers = []; G.projectiles = [];
  var renderer, scene, camera, overlay, octx, mini, mctx, miniBg, miniS = 1, dpr = 1;
  var state = G.state = { phase: 'loading', gold: CFG.startGold, hqHp: CFG.hqHp, wave: 0, time: 0, speed: 1, paused: false, prepT: 0, queue: [], waveT: 0, kills: 0, nextLanes: [] };
  window.KNU_STAGE.init(G);                                  // 스킬 · 보스 피통 · 새 몬스터 소개 컷 (../common/stage.js)
  var mouse = { x: 0, y: 0, nx: 0, ny: 0, over: false, inside: false };
  var press = null, miniDrag = false, panKeys = {};          // 누르고 있는 버튼(끌면 화면 이동) · 작은 지도 끌기 · 방향키
  var goal = { x: 0, z: 0 };                                 // 화면이 보고 있는 곳 (크눙이와 따로 움직임)
  var cam = { dist: 68, pitch: 55 * Math.PI / 180, target: new THREE.Vector3(), shake: 0, fov: 32 };
  G.cam = cam;   // 진지 자리 편집 모드(../common/자리편집.js)가 카메라를 씀
  var placing = null, selected = null, selPad = null, heroSel = false, heroHover = false, showW = false, hoverEnemy = null;
  var selRing, heroRing, aimRange, ghostMat;
  var v3 = new THREE.Vector3();
  var bannerT = 0, hqFlash = 0, last = 0, pxm = 10;

  G.shake = function (a) { cam.shake = Math.max(cam.shake, a); };
  G.banner = function (text, kind, dur) {
    var b = $('banner');
    b.textContent = text; b.className = 'show ' + (kind || '');
    bannerT = dur || 3.2;
  };

  // ------------------------------------------------------------ 시작
  G.start = function () {
    var canvas = $('game');
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: 'high-performance' });
    dpr = Math.min(window.devicePixelRatio || 1, window.KNU_SET && window.KNU_SET.touch ? 1.5 : 2);   // 휴대폰은 조금 낮게 (가볍게)
    renderer.setPixelRatio(dpr);
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    G.renderer = renderer;
    scene = G.scene = new THREE.Scene();
    camera = G.camera = new THREE.PerspectiveCamera(cam.fov, 1, 1, 1500);
    overlay = $('overlay'); octx = overlay.getContext('2d');
    mini = $('minimap'); mctx = mini.getContext('2d');
    W.setupGrid();
    return W.init(scene, renderer).then(function () {
      FX.init(scene);
      G.player = new G.Player();
      cam.target.set(G.player.pos.x, G.player.pos.y, G.player.pos.z);
      goal.x = G.player.pos.x; goal.z = G.player.pos.z;
      selRing = W.makeRing(10, 0xffe9a0); selRing.visible = false; scene.add(selRing);
      heroRing = W.makeRing(2.2, 0x7dffb0, 48); heroRing.visible = false; scene.add(heroRing);
      aimRange = W.makeRing(20, 0xffe45a, 96); aimRange.visible = false; aimRange.material.opacity = 0.7; scene.add(aimRange);
      ghostMat = new THREE.MeshBasicMaterial({ color: 0x66ff99, transparent: true, opacity: 0.55, depthWrite: false });
      buildMiniBg();
      bindInput();
      if (window.KNU_TOUCH) window.KNU_TOUCH.init(G);            // 휴대폰 조작: 조이스틱 · 터치 (../common/touch.js)
      resize();
      window.addEventListener('resize', resize);
      buildHud();
      state.phase = 'menu';
      $('loading').style.display = 'none';
      $('menu').style.display = 'flex';
      requestAnimationFrame(loop);
    });
  };

  function resize() {
    var w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    overlay.width = w * dpr; overlay.height = h * dpr;
    FX.setScale(h * dpr, cam.fov);
  }

  // ------------------------------------------------------------ 웨이브
  function lanesOf(n) {
    var seen = [];
    CFG.waves[n - 1].groups.forEach(function (g) { if (seen.indexOf(g[3]) < 0) seen.push(g[3]); });
    return seen;
  }
  // 다음 웨이브에 길마다 어떤 적이 몇 마리 오는지
  function laneInfo(n) {
    var out = {};
    if (!CFG.waves[n - 1]) return out;
    CFG.waves[n - 1].groups.forEach(function (g) {
      var l = out[g[3]] = out[g[3]] || {};
      l[g[0]] = (l[g[0]] || 0) + g[1];
    });
    for (var k in out) {
      var parts = [];
      for (var t in out[k]) parts.push(CFG.enemies[t].name + ' ×' + out[k][t]);
      out[k] = parts.join(' · ');
    }
    return out;
  }
  function beginPrep(sec) {
    state.phase = 'prep'; state.prepT = sec;
    state.nextLanes = lanesOf(state.wave + 1);
    state.nextInfo = laneInfo(state.wave + 1);
    for (var k in W.portals) W.portals[k].active = state.nextLanes.indexOf(k) >= 0 ? 0.35 : 0;
    W.showRoutes(state.nextLanes, 1);
  }
  function startWave() {
    if (state.phase !== 'prep') return;
    state.wave++; state.phase = 'wave'; state.waveT = 0;
    var q = [], wv = CFG.waves[state.wave - 1], mul = wv.mul || 1 + CFG.hpGrowth * (state.wave - 1);   // 체력 배율은 ../common/foes.js 가 정함
    wv.groups.forEach(function (g) {
      for (var i = 0; i < g[1]; i++) q.push({ t: g[4] + i * g[2], type: g[0], lane: g[3], mul: g[5] || mul, wave: state.wave });
    });
    q.sort(function (a, b) { return a.t - b.t; });
    state.queue = q;
    var lanes = lanesOf(state.wave);
    G.banner('웨이브 ' + state.wave + ' — ' + (lanes.length > 1 ? lanes.length + '곳에서 ' : '') + '적이 몰려옵니다!', wv.groups.some(function (g) { return CFG.enemies[g[0]].boss; }) ? 'boss' : 'wave', 4);
    G.Sfx.play('horn');
    window.KNU_STAGE.onWave(state.wave);                       // 처음 보는 몬스터면 소개 컷
  }
  function updateWave(dt) {
    if (state.phase === 'prep') {
      state.prepT -= dt;
      if (state.prepT <= 0) startWave();
      return;
    }
    if (state.phase !== 'wave') return;
    state.waveT += dt;
    var q = state.queue;
    while (q.length && q[0].t <= state.waveT) {
      var s = q.shift();
      var e = new G.Enemy(s.type, s.lane, s.mul);
      e.wave = s.wave || state.wave;
      G.enemies.push(e);
      if (e.cfg.boss) { G.banner('⚠ ' + e.cfg.name + ' 등장!', 'boss', 4); G.shake(0.6); }
    }
    var left = {};
    q.forEach(function (s) { left[s.lane] = 1; });
    // 웨이브 제한 시간 (../common/foes.js 의 cap): 다 못 막아도 시간이 되면 다음 웨이브가 겹쳐서 옴 → 스테이지 플레이 시간이 일정함
    var cap = state.wave < CFG.waves.length ? (CFG.waves[state.wave - 1].cap || 0) : 0, soon = cap && state.waveT >= cap - 10;
    if (soon && !state.warned) { state.warned = true; state.nextLanes = lanesOf(state.wave + 1); G.banner('10초 뒤 다음 웨이브가 겹쳐서 옵니다', 'warn', 3.5); }
    for (var k in W.portals) W.portals[k].active = left[k] ? 1 : (soon && state.nextLanes.indexOf(k) >= 0 ? 0.35 : 0);
    W.showRoutes(Object.keys(left), 0.3);
    var clear = !q.length && !G.enemies.length;
    if (clear || (cap && state.waveT >= cap)) {
      var bonus = CFG.waveBonus(state.wave);
      state.gold += bonus; state.warned = false;
      if (clear && state.wave >= CFG.waves.length) { finish(true); return; }
      G.Sfx.play('coin');
      if (clear) { G.banner('웨이브 ' + state.wave + ' 막아냈어요! 코인 +' + bonus, 'good'); beginPrep(CFG.prepTime); }
      else {                                                  // 남은 적은 그대로 두고 다음 웨이브 시작
        var rest = state.queue, was = state.waveT;
        state.phase = 'prep'; startWave();
        rest.forEach(function (s) { s.t = Math.max(0, s.t - was); state.queue.push(s); });
        state.queue.sort(function (a, b) { return a.t - b.t; });
      }
    }
  }
  function finish(win) {
    state.phase = win ? 'won' : 'lost';
    W.showRoutes([], 0);
    $('end').style.display = 'flex';
    $('end-title').textContent = win ? '대학본부를 지켜냈어요!' : '대학본부가 물에 잠겼어요…';
    $('end-title').className = win ? 'win' : 'lose';
    $('end-text').textContent = win
      ? '금강에서 올라온 물의 무리를 모두 막아냈습니다. 남은 본부 체력 ' + state.hqHp + ' · 물리친 적 ' + state.kills + '마리'
      : '웨이브 ' + state.wave + ' 에서 본부가 뚫렸습니다. 물리친 적 ' + state.kills + '마리. 진지 자리를 바꿔 다시 도전해 보세요.';
    G.Sfx.play(win ? 'win' : 'lose');
    if (G.onFinish) G.onFinish(win);   // 홈화면 연결 (js/link.js)
  }
  G.onEnemyKilled = function (e) {
    var bty = CFG.bountyOf ? CFG.bountyOf(e, state.wave) : e.cfg.bounty;
    state.gold += bty; state.kills++;
    FX.text(e.pos.x, e.pos.y + e.barY + 1, e.pos.z, '+' + bty, '#ffd75a', 14);
    if (e.cfg.boss) {                                          // 보스를 쓰러뜨리면 남은 잡몹이 흩어져 사라짐 (../common/foes.js 의 F.sweep)
      var sw = window.KNU_FOES.sweep(e);
      G.shake(1); G.banner(e.cfg.name + ' 격파! ' + (sw ? '남은 적이 흩어집니다 · ' : '') + '코인 +' + (bty + sw), 'good');
    }
  };
  G.onEnemyLeak = function (e) {
    if (state.phase === 'won' || state.phase === 'lost') return;
    state.hqHp = Math.max(0, state.hqHp - e.cfg.leak);
    hqFlash = 1; G.shake(0.5); G.Sfx.play('hurt');
    G.banner(window.KNU_FOES.josa(e.cfg.name, '이', '가') + ' 본부에 들어갔어요! 본부 체력 -' + e.cfg.leak, 'warn', 2.2);
    if (state.hqHp <= 0) finish(false);
  };

  // ------------------------------------------------------------ 타워 짓기 (정해진 건설 자리에만)
  function beginPlace(type, pad) {
    cancelPlace(); selectHero(false);
    if (state.phase === 'menu' || state.phase === 'won' || state.phase === 'lost') return;
    var cfg = CFG.towers[type];
    if (state.gold < cfg.cost[0]) { G.banner('코인이 모자라요 (' + cfg.cost[0] + ' 필요)', 'warn', 1.6); G.Sfx.play('deny'); return; }
    if (pad && !pad.tower) { select(null); build(type, pad); return; }      // 자리를 먼저 고른 경우 바로 지음
    select(null);
    var m = M.tower(type, 0);
    m.group.traverse(function (o) { if (o.isMesh) { o.material = ghostMat; o.castShadow = false; } });
    var ring = W.makeRing(cfg.kind === 'block' ? cfg.engage : cfg.range[0], 0xffffff, 96);
    scene.add(m.group); scene.add(ring);
    placing = { type: type, ghost: m.group, ring: ring, ok: false, pad: null };
    W.padMode = true;
    document.body.classList.add('placing');
    refreshButtons();
  }
  function cancelPlace() {
    if (!placing) return;
    scene.remove(placing.ghost); scene.remove(placing.ring);
    placing = null; W.padMode = false; W.hoverPad = null;
    document.body.classList.remove('placing');
    refreshButtons();
  }
  function updatePlace() {
    if (!placing) return;
    var g = mouse.over ? W.pickGround(camera, mouse.nx, mouse.ny) : null;
    placing.ghost.visible = placing.ring.visible = !!g;
    if (!g) { placing.pad = W.hoverPad = null; return; }
    var pad = W.padAt(g.x, g.z, 5, true);
    placing.pad = W.hoverPad = pad; placing.ok = !!pad;
    var x = pad ? pad.x : g.x, z = pad ? pad.z : g.z;
    placing.ghost.position.set(x, W.heightAt(x, z), z);
    ghostMat.color.set(placing.ok ? 0x66ff99 : 0xff5566);
    ghostMat.opacity = placing.ok ? 0.6 : 0.3;
    placing.ring.visible = placing.ok;
    placing.ring.material.color.set(0xffffff);
    if (pad && CFG.towers[placing.type].kind === 'block' && pad.rally) W.placeRing(placing.ring, pad.rally.x, pad.rally.z, CFG.towers[placing.type].engage);
    else if (pad) W.placeRing(placing.ring, x, z, CFG.towers[placing.type].range ? CFG.towers[placing.type].range[0] : undefined);
  }
  function build(type, pad) {
    var cfg = CFG.towers[type];
    if (state.gold < cfg.cost[0] || pad.tower) { G.Sfx.play('deny'); return null; }
    state.gold -= cfg.cost[0];
    var t = new G.Tower(type, pad.x, pad.z, pad);
    pad.tower = t;
    G.towers.push(t);
    G.Sfx.play('build');
    return t;
  }
  function confirmPlace(keep) {
    if (!placing) return;
    var cfg = CFG.towers[placing.type];
    if (!placing.ok || !placing.pad) { G.Sfx.play('deny'); G.banner('동그란 건설 자리에만 세울 수 있어요', 'warn', 1.4); return; }
    if (state.gold < cfg.cost[0]) { G.Sfx.play('deny'); cancelPlace(); return; }
    build(placing.type, placing.pad);
    var type = placing.type;
    cancelPlace();
    if (keep && state.gold >= cfg.cost[0]) beginPlace(type);
  }
  function select(t) {
    if (rallying && rallying !== t) endRally();
    selected = t; selPad = null;
    selRing.visible = !!t;
    $('tower-panel').style.display = t ? 'block' : 'none';
    $('tower-panel').classList.remove('pad');
    if (t) {
      if (t.cfg.kind === 'block' && t.rally) W.placeRing(selRing, t.rally.x, t.rally.z, t.range());
      else W.placeRing(selRing, t.pos.x, t.pos.z, t.range());
      fillTowerPanel();
    }
  }
  // 빈 건설 자리를 누르면 지을 타워를 고르는 창
  function selectPad(p) {
    select(null);
    if (!p) return;
    selPad = p; W.hoverPad = p;
    selRing.visible = true; W.placeRing(selRing, p.x, p.z, 2.9);
    var pn = $('tower-panel');
    pn.style.display = 'block'; pn.classList.add('pad');
    $('tp-name').textContent = '🏗 빈 건설 자리';
    $('tp-level').textContent = '';
    $('tp-stats').textContent = '여기에 세울 단과대 진지를 고르세요.';
    refreshPadButtons();
  }
  function refreshPadButtons() {
    if (!selPad) return;
    padBtns.forEach(function (b) { b.disabled = state.gold < CFG.towers[b.dataset.type].cost[0]; });
  }
  function upgradeSel(branch) {
    var t = selected; if (!t || (t.needBranch() && !branch)) return;
    var up = t.upgradeCost();
    if (up === null || state.gold < up) { G.Sfx.play('deny'); return; }
    state.gold -= up; t.upgrade(branch); G.Sfx.play('build');
    select(t);
  }
  function fillTowerPanel() {
    var t = selected; if (!t) return;
    var c = t.cfg, l = t.level, s;
    s = window.KNU_CAMPS.statText(c, l);
    $('tp-name').textContent = c.icon + ' ' + c.name;
    $('tp-level').textContent = 'Lv.' + (l + 1) + '  ' + '★'.repeat(l + 1) + '☆'.repeat(t.maxLevel() - l);
    $('tp-stats').textContent = s;
    var up = t.upgradeCost();
    $('tp-up').textContent = up === null ? (t.capped() ? '이 스테이지는 Lv.' + (t.maxLevel() + 1) + ' 까지' : '최고 단계') : '강화 (' + up + ')';
    $('tp-up').disabled = up === null || state.gold < up;
    $('tp-sell').textContent = '철거 (+' + t.sellValue() + ')';
    window.KNU_CAMPS.branchPanel(t, state.gold, upgradeSel);      // 4레벨로 올릴 때는 A·B 갈래를 고름
    rallyBtn(t);
  }
  // ---------------- 간보대: 학우들이 서 있을 자리 옮기기 (진지 창의 버튼 · R)
  var rallying = null, rallyRing = null;
  function rallyBtn(t) {
    var b = $('tp-rally');
    if (!b) {
      b = document.createElement('button'); b.id = 'tp-rally';
      b.style.cssText = 'display:none;width:100%;margin-top:8px;padding:8px 10px;font-weight:800;font-size:13px;border-radius:9px;border:1px solid rgba(125,255,176,.6);background:rgba(40,120,90,.6);color:#fff';
      $('tp-build').parentNode.insertBefore(b, $('tp-build'));
      b.addEventListener('click', function () { G.Sfx.unlock(); if (rallying) endRally(); else beginRally(selected); });
    }
    b.style.display = t && t.cfg.kind === 'block' ? 'block' : 'none';
    b.textContent = rallying ? '취소 (오른쪽 클릭)' : '🚩 학우 자리 옮기기 (R)';
  }
  function beginRally(t) {
    if (!t || t.cfg.kind !== 'block' || !playable()) return;
    cancelPlace(); selectHero(false);
    rallying = t;
    if (!rallyRing) { rallyRing = W.makeRing(10, 0x7dffb0, 96); scene.add(rallyRing); }
    rallyRing.visible = true; W.placeRing(rallyRing, t.pos.x, t.pos.z, window.KNU_CAMPS.RALLY);
    document.body.classList.add('placing');
    G.banner('학우들이 설 곳을 클릭하세요 (초록 원 안 · 오른쪽 클릭: 취소)', 'good', 2.6);
    rallyBtn(t);
  }
  function endRally() {
    if (!rallying) return;
    rallying = null; if (rallyRing) rallyRing.visible = false;
    document.body.classList.remove('placing');
    rallyBtn(selected);
  }
  function rallyClick() {
    var t = rallying, g = W.pickGround(camera, mouse.nx, mouse.ny);
    if (!g || !t.setRally(g.x, g.z)) { G.Sfx.play('deny'); G.banner('거기는 너무 멀거나 설 수 없는 곳이에요 (초록 원 안의 길)', 'warn', 1.6); return; }
    FX.ring(t.rally.x, t.rally.z, 2.4, 0x7dffb0, 0.5); G.Sfx.play('build');
    endRally(); select(t);
  }

  // ------------------------------------------------------------ 입력
  function pickEnemy(pad) {                                   // pad: 손가락으로 누를 때는 조금 넉넉하게 (px)
    var best = null, bd = 1e9, w = window.innerWidth, h = window.innerHeight;
    for (var i = 0; i < G.enemies.length; i++) {
      var e = G.enemies[i];
      if (!e.alive) continue;
      v3.set(e.pos.x, e.pos.y + e.hitY, e.pos.z).project(camera);
      if (v3.z > 1) continue;
      var sx = (v3.x * 0.5 + 0.5) * w, sy = (-v3.y * 0.5 + 0.5) * h;
      var d = Math.hypot(sx - mouse.x, sy - mouse.y), r = e.radius * pxm * 1.25 + 10 + (pad || 0);
      if (d < r && d < bd) { bd = d; best = e; }
    }
    return best;
  }
  // 마우스가 크눙이 위에 있는지
  function overHero() {
    var p = G.player;
    if (!p.alive) return false;
    v3.set(p.pos.x, p.pos.y + p.hitY, p.pos.z).project(camera);
    if (v3.z > 1) return false;
    return Math.hypot((v3.x * 0.5 + 0.5) * window.innerWidth - mouse.x, (-v3.y * 0.5 + 0.5) * window.innerHeight - mouse.y) < 2.1 * pxm + 6;
  }
  function selectHero(on) {
    on = !!on && G.player.alive;
    if (on) { cancelPlace(); select(null); W.hoverPad = null; }
    heroSel = on;
    document.body.classList.toggle('herosel', on);
    $('hero').classList.toggle('on', on);
  }
  function playable() { return (state.phase === 'prep' || state.phase === 'wave') && !state.paused && !G.editing; }
  // 고른 크눙이에게 명령: 땅 → 이동, 적 → 공격
  function command() {
    var e = pickEnemy();
    if (e) {
      G.player.attack(e);
      FX.ring(e.pos.x, e.pos.z, e.radius + 1.2, 0xff5a5a, 0.35);
      return true;
    }
    return sendHero(W.pickGround(camera, mouse.nx, mouse.ny));
  }
  function sendHero(g) {
    var t = g && W.nearestWalkable(g.x, g.z, 14);
    if (!t) { G.Sfx.play('deny'); return false; }
    G.player.moveTo(t.x, t.z);
    FX.ring(t.x, t.z, 1.7, 0x7dffb0, 0.35);
    return true;
  }
  function cast(key, aim) {
    if (!playable()) return;
    G.player.aim = aim && mouse.over ? W.pickGround(camera, mouse.nx, mouse.ny) : null;   // 키로 쓰면 마우스가 가리키는 곳에 (../common/stage.js)
    var ok = key === 'q' ? G.player.castQ() : G.player.castW();
    G.player.aim = null;
    if (!ok) G.Sfx.play('deny');
  }
  function setv(k) { var s = window.KNU_SET; return s ? s.v[k] : 1; }    // 설정 값 (../common/settings.js)
  // ---------------- 화면 이동 (크눙이와 상관없음)
  // 화면 오른쪽으로 r, 아래쪽으로 d (m) 만큼 — 챕터마다 카메라 방향(camYaw)이 달라서 돌려 줌
  function panBy(r, d) {
    var yaw = (CFG.camYaw || 0) * Math.PI / 180, c = Math.cos(yaw), s = Math.sin(yaw);
    goal.x += r * c + d * s; goal.z += -r * s + d * c;
    clampGoal();
  }
  function clampGoal() {                                      // 싸움터 밖으로 너무 나가지 않게
    var ps = W.barrierPoly && W.barrierPoly.length ? W.barrierPoly : W.mapPoly, x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    ps.forEach(function (p) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); });
    goal.x = Math.max(x0, Math.min(x1, goal.x)); goal.z = Math.max(z0, Math.min(z1, goal.z));
  }
  function lookAt(x, z) { goal.x = x; goal.z = z; clampGoal(); }
  G.lookAt = lookAt;
  function lookHero() { lookAt(G.player.pos.x, G.player.pos.z); }
  function updatePan(dt) {
    if (!playable() || miniDrag || (press && press.drag)) return;
    if (G.camLock && G.player.alive) { lookHero(); return; }  // Y: 화면이 크눙이를 따라감
    var r = (panKeys.ArrowRight ? 1 : 0) - (panKeys.ArrowLeft ? 1 : 0), d = (panKeys.ArrowDown ? 1 : 0) - (panKeys.ArrowUp ? 1 : 0), E = 22;
    if (!r && !d && mouse.inside && !press && !(window.KNU_SET && window.KNU_SET.touch)) {                 // 마우스를 화면 가장자리에 대면
      r = mouse.x >= window.innerWidth - E ? 1 : mouse.x <= E ? -1 : 0;
      d = mouse.y >= window.innerHeight - E ? 1 : mouse.y <= E ? -1 : 0;
    }
    if (!r && !d) return;
    var sp = cam.dist * 0.75 * setv('pan') * dt / Math.hypot(r, d);
    panBy(r * sp, d * sp);
  }
  function setMouse(ev) {
    mouse.x = ev.clientX; mouse.y = ev.clientY;
    mouse.nx = ev.clientX / window.innerWidth * 2 - 1; mouse.ny = -(ev.clientY / window.innerHeight * 2 - 1);
  }
  function bindInput() {
    var cv = $('game');
    cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    cv.addEventListener('mouseenter', function () { mouse.over = true; });
    cv.addEventListener('mouseleave', function () { mouse.over = false; });
    window.addEventListener('mousemove', function (e) {
      var ox = mouse.x, oy = mouse.y;
      setMouse(e); mouse.inside = true; mouse.over = e.target === cv;
      if (mouse.over) { $('tip').style.display = 'none'; showW = false; }
      if (G.editing) { press = null; miniDrag = false; return; }
      if (!e.buttons) { endPress(); miniDrag = false; }         // 창 밖에서 버튼을 뗀 경우
      if (miniDrag) { var q = G.miniToWorld(e.clientX, e.clientY); lookAt(q.x, q.z); return; }
      if (!press) return;
      if (press.cmd) {                                        // 오른쪽 버튼을 누른 채 끌면 크눙이가 계속 따라옴
        if (playable() && !placing && !rallying && performance.now() - press.t > 130 && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 10) {
          press.t = performance.now(); press.x = e.clientX; press.y = e.clientY;
          var hg = W.pickGround(camera, mouse.nx, mouse.ny), ht = hg && W.nearestWalkable(hg.x, hg.z, 14);
          if (ht) G.player.moveTo(ht.x, ht.z);
        }
        return;
      }
      if (!press.drag && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 6) { press.drag = true; ox = press.x; oy = press.y; document.body.classList.add('panning'); }
      if (press.drag && playable()) {                         // 땅을 잡고 끌기
        panBy(-(mouse.x - ox) / pxm * setv('mouse'), -(mouse.y - oy) / pxm / Math.sin(cam.pitch) * setv('mouse'));
        cam.target.x = goal.x; cam.target.z = goal.z;
      }
    });
    document.documentElement.addEventListener('mouseleave', function () { mouse.inside = false; });
    window.addEventListener('blur', function () { mouse.inside = false; panKeys = {}; endPress(); miniDrag = false; });
    function endPress() { press = null; document.body.classList.remove('panning'); }
    cv.addEventListener('mousedown', function (e) {
      setMouse(e); G.Sfx.unlock();
      press = { x: e.clientX, y: e.clientY, button: e.button, drag: false };
      if (e.button === 2 && !G.editing) { press.cmd = true; press.t = performance.now(); rightClick(); }   // 롤처럼: 누르는 순간 바로 명령
    });
    // 끌지 않고 뗐을 때만 '클릭'
    window.addEventListener('mouseup', function (e) {
      miniDrag = false;
      var p = press;
      if (!p || p.button !== e.button) return;
      endPress();
      if (p.drag || p.cmd || G.editing) return;
      setMouse(e);
      if (e.button === 0) leftClick(e.shiftKey);
    });
    function rightClick() {
      if (rallying) { endRally(); return; }
      if (placing) { cancelPlace(); return; }
      if (playable()) command();                              // 크눙이를 고르지 않아도 오른쪽 클릭으로 이동 · 공격
    }
    function leftClick(shift) {
      if (rallying) { rallyClick(); return; }
      if (placing) { mouse.over = true; updatePlace(); confirmPlace(shift); return; }
      if (playable()) {
        if (overHero()) { selectHero(!heroSel); return; }
        if (heroSel) { if (command()) selectHero(false); return; }
      }
      var g = W.pickGround(camera, mouse.nx, mouse.ny), best = null, bd = 6.2 * 6.2;
      if (g) G.towers.forEach(function (t) { var d = G.util.d2(t.pos, g); if (d < bd) { bd = d; best = t; } });
      if (best) { select(best); return; }
      var pad = g ? W.padAt(g.x, g.z, 3.2, true) : null;
      if (pad && state.phase !== 'menu') selectPad(pad); else select(null);
    }
    cv.addEventListener('wheel', function (e) { e.preventDefault(); cam.dist = Math.max(48, Math.min(120, cam.dist + (e.deltaY > 0 ? 6 : -6))); }, { passive: false });
    // ---------------- 휴대폰(터치) 조작이 쓰는 통로 — ../common/touch.js
    G.touch = {
      tap: function (x, y) {                                    // 화면을 톡: 적 → 공격, 그 밖에는 마우스 왼쪽 클릭과 같음 (자리 · 진지 고르기)
        setMouse({ clientX: x, clientY: y }); mouse.over = true; G.Sfx.unlock();
        if (G.editing) return;
        if (playable() && !placing && !rallying && !heroSel) {
          var e = pickEnemy(18);
          if (e) { G.player.drv = null; G.player.attack(e); FX.ring(e.pos.x, e.pos.z, e.radius + 1.2, 0xff5a5a, 0.35); return; }
        }
        leftClick(false);
      },
      pan: function (dx, dy) {                                  // 땅을 끌기 (화면 픽셀) — 크눙이 따라가기는 풀림
        if (!playable()) return;
        G.camLock = false;
        panBy(-dx / pxm * setv('mouse'), -dy / pxm / Math.sin(cam.pitch) * setv('mouse'));
        cam.target.x = goal.x; cam.target.z = goal.z;
      },
      zoom: function (k) { cam.dist = Math.max(34, Math.min(120, cam.dist * k)); },
      drive: function (r, d) {                                  // 조이스틱: 화면 오른쪽 r · 아래쪽 d (-1 ~ 1) 로 걸어감. 화면이 크눙이를 따라옴
        var p = G.player;
        if ((!r && !d) || !playable() || !p.alive) { p.drv = null; return; }
        var yaw = (CFG.camYaw || 0) * Math.PI / 180, c = Math.cos(yaw), s = Math.sin(yaw);
        p.drv = { x: r * c + d * s, z: -r * s + d * c };
        G.camLock = true; if (heroSel) selectHero(false);
      },
      look: function () { G.camLock = true; lookHero(); }
    };
    if (window.KNU_SET && window.KNU_SET.touch) cam.dist = 56;   // 휴대폰은 화면이 작아서 조금 가까이
    window.addEventListener('keyup', function (e) { panKeys[e.code] = false; });
    window.addEventListener('keydown', function (e) {
      if (e.code.indexOf('Arrow') === 0) { e.preventDefault(); panKeys[e.code] = true; return; }
      if (e.repeat || e.metaKey || e.ctrlKey) return;
      G.Sfx.unlock();
      switch (e.code) {
        case 'KeyQ': cast('q', true); break;
        case 'KeyW': cast('w', true); break;
        case 'KeyY': G.camLock = !G.camLock; G.banner(G.camLock ? '화면이 크눙이를 따라갑니다 (Y 로 풀기)' : '화면 따라가기를 풀었어요', 'good', 1.6); break;
        case 'KeyR': if (rallying) endRally(); else if (selected && selected.cfg.kind === 'block') beginRally(selected); break;
        case 'KeyC': lookHero(); break;
        case 'KeyS': G.player.stop(); break;
        case 'Digit1': case 'Digit2': case 'Digit3': case 'Digit4': case 'Digit5': beginPlace(window.KNU_CAMPS.TYPES[+e.code.slice(5) - 1], selPad); break;
        case 'Escape': endRally(); cancelPlace(); selectHero(false); select(null); W.hoverPad = null; break;
        case 'Space': e.preventDefault(); if (state.phase === 'prep') startWave(); break;
        case 'KeyP': togglePause(); break;
        case 'KeyF': toggleSpeed(); break;
        case 'KeyM': $('btn-mute').textContent = G.Sfx.toggle() ? '🔇' : '🔊'; break;
        case 'KeyU': if (selected) $('tp-up').click(); break;
      }
    });
    mini.addEventListener('mousedown', function (e) {
      e.preventDefault(); e.stopPropagation();
      var q = G.miniToWorld(e.clientX, e.clientY);
      if ((heroSel || e.button === 2) && playable()) { if (sendHero(q)) selectHero(false); }   // 오른쪽 클릭(또는 크눙이를 고른 채 클릭)하면 크눙이가 감
      else { miniDrag = true; lookAt(q.x, q.z); }
    });
  }
  function togglePause() {
    if (state.phase !== 'prep' && state.phase !== 'wave') return;
    state.paused = !state.paused;
    $('paused').style.display = state.paused ? 'flex' : 'none';
    $('btn-pause').textContent = state.paused ? '▶' : '⏸';
  }
  function toggleSpeed() { state.speed = state.speed === 1 ? 2 : 1; $('btn-speed').textContent = state.speed + '배속'; $('btn-speed').classList.toggle('on', state.speed === 2); }

  // ------------------------------------------------------------ UI
  var towerBtns = {}, padBtns = [];
  function buildHud() {
    window.KNU_CAMPS.TYPES.forEach(function (type, i) {
      var c = CFG.towers[type], b = document.createElement('button');
      b.className = 'tw';
      b.innerHTML = '<span class="key">' + (i + 1) + '</span><span class="ico">' + c.icon + '</span><span class="nm">' + c.short + '</span><span class="cost">💰 ' + c.cost[0] + '</span>';
      b.addEventListener('click', function () { G.Sfx.unlock(); if (placing && placing.type === type) cancelPlace(); else beginPlace(type, selPad); });
      b.addEventListener('mouseenter', function () { tip(b, '<b>' + c.icon + ' ' + c.name + '</b><br>' + c.desc + '<br><i>레벨 1~5 · 강화 비용 ' + c.cost.slice(1).join(' → ') + '<br>단축키 ' + (i + 1) + ' · 고른 뒤 동그란 건설 자리를 왼쪽 클릭 · 건설 후 클릭하면 강화</i>'); });
      b.addEventListener('mouseleave', function () { $('tip').style.display = 'none'; });
      $('towers').appendChild(b);
      towerBtns[type] = b;
      var pb = document.createElement('button');
      pb.dataset.type = type;
      pb.innerHTML = '<span class="ico">' + c.icon + '</span>' + c.name + '<span class="cost">💰 ' + c.cost[0] + '</span>';
      pb.addEventListener('click', function () { G.Sfx.unlock(); var p = selPad; if (!p) return; var t = build(type, p); if (t) select(t); });
      $('tp-build').appendChild(pb);
      padBtns.push(pb);
    });
    [['q', $('sk-q')], ['w', $('sk-w')]].forEach(function (p, si) {          // 홈화면에서 고른 스킬 2개 (../common/stage.js)
      p[1].addEventListener('click', function () { G.Sfx.unlock(); cast(p[0]); });
      p[1].addEventListener('mouseenter', function () {
        showW = window.KNU_STAGE.radius(si);
        tip(p[1], window.KNU_STAGE.tip(si));
      });
      p[1].addEventListener('mouseleave', function () { showW = false; $('tip').style.display = 'none'; });
    });
    $('hero').addEventListener('click', function () { G.Sfx.unlock(); if (!playable()) return; lookHero(); selectHero(true); });
    $('btn-next').addEventListener('click', function () { G.Sfx.unlock(); startWave(); });
    $('btn-start').addEventListener('click', function () {
      G.Sfx.unlock();
      $('menu').style.display = 'none';
      beginPrep(30);
      G.banner('준비 시간! 단과대 진지를 세우고 [다음 웨이브] 를 누르세요', 'wave', 5);
    });
    $('btn-again').addEventListener('click', function () { location.reload(); });
    $('btn-pause').addEventListener('click', togglePause);
    $('btn-speed').addEventListener('click', toggleSpeed);
    $('btn-mute').addEventListener('click', function () { $('btn-mute').textContent = G.Sfx.toggle() ? '🔇' : '🔊'; });
    $('tp-up').addEventListener('click', function () { upgradeSel(); });
    $('tp-sell').addEventListener('click', function () {
      var t = selected; if (!t) return;
      state.gold += t.sellValue(); t.destroy();
      if (t.pad) t.pad.tower = null;
      G.towers.splice(G.towers.indexOf(t), 1);
      select(null); G.Sfx.play('coin');
    });
    refreshButtons();
  }
  function tip(el, html) {
    var t = $('tip'), r = el.getBoundingClientRect();
    t.innerHTML = html; t.style.display = 'block';
    t.style.left = Math.max(8, Math.min(window.innerWidth - 300, r.left + r.width / 2 - 145)) + 'px';
    t.style.bottom = (window.innerHeight - r.top + 10) + 'px';
  }
  function refreshButtons() {
    for (var k in towerBtns) {
      towerBtns[k].classList.toggle('poor', state.gold < CFG.towers[k].cost[0]);
      towerBtns[k].classList.toggle('active', !!placing && placing.type === k);
    }
  }
  var hudCache = {};
  function setText(id, v) { if (hudCache[id] !== v) { hudCache[id] = v; $(id).textContent = v; } }
  function updateHud() {
    var p = G.player;
    setText('gold', String(state.gold));
    setText('hq-text', state.hqHp + ' / ' + CFG.hqHp);
    $('hq-fill').style.width = (state.hqHp / CFG.hqHp * 100) + '%';
    $('hq').classList.toggle('flash', hqFlash > 0.05);
    setText('wave-label', '웨이브 ' + Math.max(1, state.wave + (state.phase === 'prep' ? 1 : 0)) + ' / ' + CFG.waves.length);
    if (state.phase === 'prep') {
      setText('wave-sub', '준비 시간 ' + Math.ceil(state.prepT) + '초 · 다음 웨이브는 ' + state.nextLanes.length + '곳에서 옵니다');
      $('btn-next').style.display = 'inline-block';
    } else if (state.phase === 'wave') {
      var wcap = state.wave < CFG.waves.length ? CFG.waves[state.wave - 1].cap : 0;
      setText('wave-sub', '남은 적 ' + (G.enemies.length + state.queue.length) + '마리' + (wcap ? ' · 다음 웨이브까지 ' + Math.max(0, Math.ceil(wcap - state.waveT)) + '초' : ''));
      $('btn-next').style.display = 'none';
    } else { setText('wave-sub', ''); $('btn-next').style.display = 'none'; }
    $('p-hp-fill').style.width = (p.hp / p.maxHp * 100) + '%';
    setText('p-hp-text', p.alive ? Math.ceil(p.hp) + ' / ' + p.maxHp : '쓰러짐 — ' + Math.ceil(p.respawnT) + '초');
    skill('sk-q', p.cdQ, window.KNU_STAGE.cd(0), false); skill('sk-w', p.cdW, window.KNU_STAGE.cd(1), false);
    refreshButtons();
    if (selected) { var up = selected.upgradeCost(); $('tp-up').disabled = up === null || state.gold < up; window.KNU_CAMPS.branchPanel(selected, state.gold, upgradeSel); }
    refreshPadButtons();
  }
  function skill(id, cd, max, on) {
    var el = $(id);
    el.querySelector('.cd').style.height = (cd / max * 100) + '%';
    var t = cd > 0 ? cd.toFixed(cd < 1 ? 1 : 0) : '';
    if (hudCache[id] !== t) { hudCache[id] = t; el.querySelector('.cdt').textContent = t; }
    el.classList.toggle('ready', cd <= 0); el.classList.toggle('active', on);
  }

  // ------------------------------------------------------------ 작은 지도
  // 작은 지도는 큰 화면과 같은 방향으로 돌려서 그림 (config.js 의 camYaw 만큼): 큰 화면의 오른쪽 = 작은 지도의 오른쪽
  var MR = null;
  function miniFrame() {
    var yaw = (G.CFG.camYaw || 0) * Math.PI / 180, cell = W.cell;
    var rx = Math.cos(yaw), rz = -Math.sin(yaw), dx = Math.sin(yaw), dz = Math.cos(yaw);   // 화면 오른쪽 · 화면 아래 방향 (게임 좌표)
    var X0 = W.x0, X1 = W.x0 + W.nx * cell, Z0 = -(W.y0 + W.ny * cell), Z1 = -W.y0;
    var pts = yaw && W.mapPoly ? W.mapPoly.map(function (p) { return [p.x, p.z]; }) : [[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]];
    var pad = yaw ? 6 : 0, u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    pts.forEach(function (p) { var u = p[0] * rx + p[1] * rz, v = p[0] * dx + p[1] * dz; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); });
    u0 -= pad; v0 -= pad; u1 += pad; v1 += pad;
    var span = Math.max(u1 - u0, v1 - v0) / cell;
    miniS = yaw ? 190 / span : (Math.floor(190 / span * 2) / 2 || 1);   // 돌린 지도는 크기를 꽉 채움
    mini.width = Math.ceil((u1 - u0) / cell * miniS); mini.height = Math.ceil((v1 - v0) / cell * miniS);
    MR = { rx: rx, rz: rz, dx: dx, dz: dz, u0: u0, v0: v0, k: miniS / cell, rot: !!yaw };
    // 격자 그림(한 칸 = 1 px, 위쪽 = 북쪽)을 작은 지도에 놓는 변환
    MR.img = [rx * miniS, dx * miniS, rz * miniS, dz * miniS, (X0 * rx + Z0 * rz - u0) * MR.k, (X0 * dx + Z0 * dz - v0) * MR.k];
  }
  // 작은 지도 위 화면 좌표 → 게임 좌표 (편집기도 씀)
  G.miniToWorld = function (clientX, clientY) {
    var r = mini.getBoundingClientRect();
    var u = (clientX - r.left) / r.width * mini.width / MR.k + MR.u0, v = (clientY - r.top) / r.height * mini.height / MR.k + MR.v0;
    return { x: u * MR.rx + v * MR.dx, z: u * MR.rz + v * MR.dz };
  };
  G.buildMiniBg = function () { buildMiniBg(); };
  function buildMiniBg() {
    miniFrame();
    miniBg = document.createElement('canvas'); miniBg.width = W.nx; miniBg.height = W.ny;
    var c = miniBg.getContext('2d'), img = c.createImageData(W.nx, W.ny), F = W.F;
    for (var y = 0; y < W.ny; y++) for (var x = 0; x < W.nx; x++) {
      var f = W.flags[y * W.nx + x], o = ((W.ny - 1 - y) * W.nx + x) * 4, r, g, b, a = 235;
      if (f & F.OUT) { r = 20; g = 60; b = 90; a = 150; }
      else if (f & F.HQ) { r = 70; g = 140; b = 255; }
      else if (f & F.BLDG) { r = 86; g = 82; b = 88; }
      else if (f & F.ROAD) { r = 176; g = 178; b = 182; }
      else if (f & F.SIDE) { r = 200; g = 186; b = 170; }
      else if (f & F.BLOCK) { r = 70; g = 100; b = 62; }
      else { r = 108; g = 150; b = 86; }
      img.data[o] = r; img.data[o + 1] = g; img.data[o + 2] = b; img.data[o + 3] = a;
    }
    c.putImageData(img, 0, 0);
  }
  function mx(x, z) { return (x * MR.rx + z * MR.rz - MR.u0) * MR.k; }
  function my(x, z) { return (x * MR.dx + z * MR.dz - MR.v0) * MR.k; }
  function drawMini() {
    var c = mctx;
    c.clearRect(0, 0, mini.width, mini.height);
    c.imageSmoothingEnabled = MR.rot;                      // 돌린 지도는 매끄럽게
    c.setTransform.apply(c, MR.img); c.drawImage(miniBg, 0, 0); c.setTransform(1, 0, 0, 1, 0, 0);
    var blink = Math.sin(state.time * 6) > 0;
    for (var rk in W.routes) {
      var ro = W.routes[rk]; if (ro.want <= 0) continue;
      c.strokeStyle = 'rgba(255,110,70,' + (0.35 + 0.55 * ro.want) + ')'; c.lineWidth = 2; c.setLineDash([4, 3]);
      c.beginPath(); W.lanes[rk].pts.forEach(function (p, i) { if (i % 3 && i !== W.lanes[rk].pts.length - 1) return; if (i) c.lineTo(mx(p.x, p.z), my(p.x, p.z)); else c.moveTo(mx(p.x, p.z), my(p.x, p.z)); }); c.stroke();
      c.setLineDash([]);
    }
    c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 1;
    W.pads.forEach(function (p) { if (p.tower) return; c.beginPath(); c.arc(mx(p.x, p.z), my(p.x, p.z), 2.6, 0, 6.3); c.stroke(); });
    for (var k in W.portals) {
      var p = W.portals[k];
      if (!p.active) continue;
      c.fillStyle = p.active >= 1 ? (blink ? '#ff4040' : '#ffb0b0') : '#7fd4ff';
      c.beginPath(); c.arc(mx(p.pos.x, p.pos.z), my(p.pos.x, p.pos.z), p.active >= 1 ? 5 : 4, 0, 6.3); c.fill();
    }
    c.fillStyle = '#ffe14a'; W.goals.forEach(function (q) { c.fillRect(mx(q.x, q.z) - 3, my(q.x, q.z) - 3, 6, 6); });
    G.towers.forEach(function (t) { c.fillStyle = window.KNU_CAMPS.COLORS[t.type] || '#ffffff'; c.fillRect(mx(t.pos.x, t.pos.z) - 2.5, my(t.pos.x, t.pos.z) - 2.5, 5, 5); });
    G.enemies.forEach(function (e) { if (!e.alive) return; c.fillStyle = e.cfg.boss ? '#ff2a2a' : '#ff6060'; var s = e.cfg.boss ? 4 : 1.8; c.beginPath(); c.arc(mx(e.pos.x, e.pos.z), my(e.pos.x, e.pos.z), s, 0, 6.3); c.fill(); });
    var pl = G.player;
    if (pl.alive) { c.fillStyle = '#ffb340'; c.strokeStyle = '#000'; c.lineWidth = 1; c.beginPath(); c.arc(mx(pl.pos.x, pl.pos.z), my(pl.pos.x, pl.pos.z), 3.6, 0, 6.3); c.fill(); c.stroke(); }
    c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 1;
    var corners = [[-1, 1], [1, 1], [1, -1], [-1, -1]], pts = [];
    corners.forEach(function (q) { var g = W.pickGround(camera, q[0], q[1]); if (g) pts.push(g); });
    if (pts.length === 4) { c.beginPath(); pts.forEach(function (g, i) { if (i) c.lineTo(mx(g.x, g.z), my(g.x, g.z)); else c.moveTo(mx(g.x, g.z), my(g.x, g.z)); }); c.closePath(); c.stroke(); }
  }

  // ------------------------------------------------------------ 체력 막대·숫자
  function proj(x, y, z) {
    v3.set(x, y, z).project(camera);
    if (v3.z > 1 || v3.x < -1.15 || v3.x > 1.15 || v3.y < -1.15 || v3.y > 1.15) return null;
    return [(v3.x * 0.5 + 0.5) * window.innerWidth, (-v3.y * 0.5 + 0.5) * window.innerHeight];
  }
  function bar(s, w, h, ratio, color, back) {
    octx.fillStyle = back || 'rgba(0,0,0,0.65)'; octx.fillRect(s[0] - w / 2 - 1, s[1] - 1, w + 2, h + 2);
    octx.fillStyle = color; octx.fillRect(s[0] - w / 2, s[1], w * Math.max(0, ratio), h);
  }
  function drawOverlay() {
    var c = octx, s;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, window.innerWidth, window.innerHeight);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '700 12px "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
    for (var k in W.portals) {
      var po = W.portals[k];
      if (!po.active) continue;
      s = proj(po.pos.x, W.heightAt(po.pos.x, po.pos.z) + 8, po.pos.z);
      if (!s) continue;
      var info = state.phase === 'prep' && state.nextInfo ? state.nextInfo[k] : '';
      c.font = '800 13px "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
      var title = state.phase === 'prep' ? '다음 웨이브' : '적이 나오는 곳', tw = c.measureText(title).width;
      if (info) { c.font = '700 11.5px "Apple SD Gothic Neo", "Malgun Gothic", sans-serif'; tw = Math.max(tw, c.measureText(info).width); }
      tw += 20;
      var hh = info ? 38 : 22;
      c.fillStyle = 'rgba(8,24,48,0.8)'; c.fillRect(s[0] - tw / 2, s[1] - hh / 2, tw, hh);
      c.fillStyle = po.active >= 1 ? '#ff4a4a' : '#ff8a5a'; c.fillRect(s[0] - tw / 2, s[1] - hh / 2, 3, hh);
      c.font = '800 13px "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
      c.fillStyle = po.active >= 1 ? '#ff8f8f' : '#ffd0a8'; c.fillText(title, s[0], s[1] + (info ? -7 : 1));
      if (info) { c.font = '700 11.5px "Apple SD Gothic Neo", "Malgun Gothic", sans-serif'; c.fillStyle = '#e8f4ff'; c.fillText(info, s[0], s[1] + 9); }
    }
    s = proj(W.door.x, 15.5, W.door.z + 8);
    if (s) {
      c.font = '800 14px "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
      c.fillStyle = hqFlash > 0.05 ? 'rgba(160,20,20,0.85)' : 'rgba(10,30,70,0.8)'; c.fillRect(s[0] - 62, s[1] - 13, 124, 26);
      c.fillStyle = '#fff'; c.fillText('🏛 대학본부 ♥ ' + state.hqHp, s[0], s[1] + 1);
    }
    G.towers.forEach(function (t) {
      if (!t.level) return;
      var q = proj(t.pos.x, t.pos.y + t.model.top * t.group.scale.y + 1.6, t.pos.z);
      if (!q) return;
      c.font = '700 13px sans-serif'; c.fillStyle = '#ffd75a'; c.strokeStyle = 'rgba(0,0,0,0.7)'; c.lineWidth = 3;
      var st = '★'.repeat(t.level + 1); c.strokeText(st, q[0], q[1]); c.fillText(st, q[0], q[1]);
    });
    G.blockers.forEach(function (u) {
      if (!u.alive || (u.hp >= u.maxHp && !u.isHelper)) return;
      var q = proj(u.pos.x, u.pos.y + u.barY, u.pos.z); if (!q) return;
      bar(q, 30, 4, u.hp / u.maxHp, '#6dff9a');
      if (u.isHelper) bar([q[0], q[1] + 6], 30, 2, u.life / u.cfg.time, '#8fc7ff');   // 돌아갈 때까지 남은 시간
    });
    G.enemies.forEach(function (e) {
      if (!e.alive || e.state === 'emerge') return;
      var q = proj(e.pos.x, e.pos.y + e.barY, e.pos.z); if (!q) return;
      if (e.cfg.boss) {
        bar(q, 130, 9, e.hp / e.maxHp, '#ff4a4a');
        c.font = '800 13px "Apple SD Gothic Neo", "Malgun Gothic", sans-serif'; c.fillStyle = '#fff'; c.strokeStyle = 'rgba(0,0,0,0.8)'; c.lineWidth = 3;
        c.strokeText(e.cfg.name, q[0], q[1] - 11); c.fillText(e.cfg.name, q[0], q[1] - 11);
      } else if (e.hp < e.maxHp || e === hoverEnemy) bar(q, e.type === 'blob' ? 44 : 30, 4, e.hp / e.maxHp, e === hoverEnemy ? '#ffb340' : '#ff5a5a');
      if (e === hoverEnemy && !e.cfg.boss) { c.font = '700 11px "Apple SD Gothic Neo", sans-serif'; c.fillStyle = '#fff'; c.strokeStyle = 'rgba(0,0,0,0.8)'; c.lineWidth = 3; var hn = e.cfg.name + '  🛡' + (e.cfg.def || 0) + ' ✨' + (e.cfg.res || 0); c.strokeText(hn, q[0], q[1] - 9); c.fillText(hn, q[0], q[1] - 9); }
    });
    var p = G.player;
    if (p.alive) {
      s = proj(p.pos.x, p.pos.y + p.barY, p.pos.z);
      if (s) {
        bar(s, 64, 7, p.hp / p.maxHp, p.hurtFlash > 0.3 ? '#ffffff' : '#52e07a');
        c.font = '800 12px "Apple SD Gothic Neo", "Malgun Gothic", sans-serif'; c.fillStyle = '#fff'; c.strokeStyle = 'rgba(0,0,0,0.8)'; c.lineWidth = 3;
        c.strokeText(p.cfg.name, s[0], s[1] - 10); c.fillText(p.cfg.name, s[0], s[1] - 10);
      }
    }
    FX.floaters.forEach(function (f) {
      var q = proj(f.x, f.y, f.z); if (!q) return;
      c.globalAlpha = Math.min(1, (f.dur - f.t) / 0.35);
      c.font = '800 ' + f.size + 'px "Apple SD Gothic Neo", Arial, sans-serif'; c.strokeStyle = 'rgba(0,0,0,0.75)'; c.lineWidth = 3; c.fillStyle = f.color;
      c.strokeText(f.text, q[0], q[1]); c.fillText(f.text, q[0], q[1]);
    });
    c.globalAlpha = 1;
  }

  // ------------------------------------------------------------ 매 프레임
  function step(dt) {
    state.time += dt;
    var i, pl = G.player;
    updateWave(dt);
    pl.update(dt, state.time);
    // 크눙이 바로 옆을 지나는 적은 멈춰서 크눙이와 싸움
    if (pl.alive) {
      for (i = 0; i < G.enemies.length && pl.blockCount < pl.cfg.blockMax; i++) {
        var e = G.enemies[i];
        if (e.alive && e.state === 'walk' && !e.blocker && !e.cfg.range) {
          var r = e.radius + pl.radius + 1.3;
          if (G.util.d2(e.pos, pl.pos) < r * r) { e.blocker = pl; pl.blockCount++; }
        }
      }
    }
    for (i = 0; i < G.towers.length; i++) G.towers[i].update(dt, state.time);
    for (i = 0; i < G.blockers.length; i++) G.blockers[i].update(dt, state.time);
    for (i = 0; i < G.enemies.length; i++) G.enemies[i].update(dt, state.time);
    for (i = G.enemies.length - 1; i >= 0; i--) if (G.enemies[i].removed) G.enemies.splice(i, 1);
    for (i = G.projectiles.length - 1; i >= 0; i--) { G.projectiles[i].update(dt); if (G.projectiles[i].dead) G.projectiles.splice(i, 1); }
    // 무너진 건물에서 피어오르는 연기
    var bs = W.meta.buildings;
    for (i = 0; i < bs.length; i++) {
      var sm = bs[i].smoke;
      if (sm && Math.random() < dt * 5) FX.emit({ x: sm[0] + FX.rnd(-1.5, 1.5), y: sm[2] + 1, z: -sm[1] + FX.rnd(-1.5, 1.5), vx: FX.rnd(0.5, 1.6), vy: FX.rnd(2.5, 4.5), vz: FX.rnd(-0.4, 0.4), life: FX.rnd(3, 5), s0: 2.2, s1: 9, color: 0x3a3d44, a: 0.32 });
    }
  }
  G.debug = { step: function (dt, n) { for (var i = 0; i < (n || 1); i++) step(dt); }, startWave: function () { startWave(); }, prep: function (sec) { beginPrep(sec); }, place: function (type, x, z) { var p = W.padAt(x, z, 60, true); if (p) { state.gold += CFG.towers[type].cost[0]; return build(type, p); } } };
  function loop(now) {
    requestAnimationFrame(loop);
    var raw = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    var playing = (state.phase === 'prep' || state.phase === 'wave') && !state.paused && !G.editing;
    if (playing) {
      for (var n = 0; n < state.speed; n++) step(raw);
      if (heroSel && !G.player.alive) selectHero(false);
      hoverEnemy = (mouse.over && !placing) ? pickEnemy() : null;
      heroHover = mouse.over && !placing && overHero();
      document.body.classList.toggle('herohover', heroHover);
      if (!placing && !selPad) {
        var hg = mouse.over && !hoverEnemy && !heroSel && !heroHover ? W.pickGround(camera, mouse.nx, mouse.ny) : null;
        W.hoverPad = hg ? W.padAt(hg.x, hg.z, 3.2, true) : null;
        document.body.classList.toggle('padhover', !!W.hoverPad);
      }
      document.body.classList.toggle('attack', !!hoverEnemy && !rallying);
    } else if (state.phase === 'won' || state.phase === 'lost' || state.phase === 'menu') {
      state.time += raw;
    }
    FX.update(raw * (playing ? state.speed : 1));
    bannerT -= raw; if (bannerT <= 0) $('banner').className = '';
    hqFlash = Math.max(0, hqFlash - raw * 1.5);
    // 카메라: 돌지 않고, 크눙이와 상관없이 goal 을 봄 (끌기·방향키·화면 가장자리·작은 지도)
    updatePan(raw);
    var p = G.player.pos, f = G.camFree || { x: goal.x, y: W.heightAt(goal.x, goal.z), z: goal.z };   // 편집 모드에선 편집기가 카메라를 움직임
    var k = G.camFree ? 1 : 1 - Math.exp(-raw * 12), ky = G.camFree ? 1 : 1 - Math.exp(-raw * 5);
    cam.target.x += (f.x - cam.target.x) * k; cam.target.y += (f.y - cam.target.y) * ky; cam.target.z += (f.z - cam.target.z) * k;
    cam.shake = Math.max(0, cam.shake - raw * 2.5);
    var sh = cam.shake * cam.shake * 1.6;
    camera.position.set(cam.target.x + (Math.random() - 0.5) * sh, cam.target.y + Math.sin(cam.pitch) * cam.dist + (Math.random() - 0.5) * sh, cam.target.z + Math.cos(cam.pitch) * cam.dist);
    camera.lookAt(cam.target.x, cam.target.y + 1.5, cam.target.z);
    camera.updateMatrixWorld();
    pxm = window.innerHeight / (2 * Math.tan(cam.fov * Math.PI / 360) * cam.dist);
    W.update(raw, state.time, camera, cam.target);
    updatePlace();
    if (selected || selPad) selRing.visible = true;
    if (selPad && selPad.tower) select(null);
    heroRing.visible = !G.editing && G.player.alive && (heroSel || heroHover);
    if (heroRing.visible) { heroRing.material.opacity = heroSel ? 0.95 : 0.5; W.placeRing(heroRing, p.x, p.z, heroSel ? 2.2 + Math.sin(now / 160) * 0.15 : 2.2); }
    aimRange.visible = showW && G.player.alive;               // W 버튼 위에 마우스를 올리면 범위 표시
    if (aimRange.visible) W.placeRing(aimRange, p.x, p.z, showW);
    renderer.render(scene, camera);
    drawOverlay();
    drawMini();
    updateHud();
  }
})(window.CH1);
