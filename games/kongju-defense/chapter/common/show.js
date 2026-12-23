// 연출 — 모든 챕터가 같이 쓰는 파일 (stage.js 가 KNU_SHOW.init(G) 로 부름)
//   1) 크눙이 스킬 연출: 화면 번쩍임 · 스킬 이름 띠 · 크눙이 몸짓 · 스킬마다 큰 효과
//   2) 엄마곰 등장 컷: 마지막 보스가 나오는 순간 게임을 멈추고, 물에서 솟아올라 대사를 하고 울부짖음 (Space · 클릭으로 넘김)
//   3) 웨이브 미리 부르기: 싸우는 중에도 EARLY 초가 지나면 다음 웨이브를 시작할 수 있음 (단추 · Space)
//   4) 아래 막대의 진지 종류 단추를 뺌 (진지는 빈 건설 자리를 눌러서 고름)
(function () {
  'use strict';
  var S = window.KNU_SHOW = {};
  S.EARLY = 20;                        // 웨이브가 시작되고 이만큼(초) 지나면 다음 웨이브를 미리 부를 수 있음
  S.cine = null;                       // 등장 컷이 돌고 있으면 그 상태

  var G = null, FX, THREE, CFG, flashEl, cutEl, earlyBtn;
  function $(id) { return document.getElementById(id); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function ease(k) { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }
  function talk() { return window.KNU_TALK; }

  // ============================================================ 공통 도구
  // 게임 시간으로 sec 초 뒤에 (일시정지 · 2배속을 따름)
  function after(sec, fn) {
    G.projectiles.push({ dead: false, t: sec, update: function (dt) { this.t -= dt; if (this.t <= 0 && !this.dead) { this.dead = true; fn(); } } });
  }
  // 게임 시간으로 dur 초 동안 매 프레임 fn(k: 0~1, dt)
  function during(dur, fn, done) {
    G.projectiles.push({ dead: false, t: 0, update: function (dt) { this.t += dt; var k = Math.min(1, this.t / dur); fn(k, dt); if (k >= 1) { this.dead = true; if (done) done(); } } });
  }
  // 화면 전체가 번쩍 (색, 세기 0~1, 사라지는 시간 초)
  S.flash = function (color, peak, dur) {
    if (!flashEl) return;
    flashEl.style.transition = 'none'; flashEl.style.background = color; flashEl.style.opacity = String(peak);
    void flashEl.offsetWidth;
    flashEl.style.transition = 'opacity ' + (dur || 0.5) + 's ease-out'; flashEl.style.opacity = '0';
  };
  // 스킬 이름 띠가 화면을 가로질러 지나감
  S.cutin = function (icon, name, color) {
    if (!cutEl) return;
    cutEl.style.setProperty('--c', color);
    cutEl.querySelector('.tx').innerHTML = '<span class="ic">' + icon + '</span>' + name;
    cutEl.classList.remove('on'); void cutEl.offsetWidth; cutEl.classList.add('on');
  };
  // 하늘에서 땅으로 떨어지는 굵은 번개 (보기용)
  function bolt(x, z, o) {
    o = o || {};
    var W = G.World, y = W.heightAt(x, z), pts = [], n = 9, H = o.h || 30, j = o.jit === undefined ? 1.8 : o.jit;
    for (var i = 0; i <= n; i++) pts.push(new THREE.Vector3(x + (i === n ? 0 : rnd(-j, j)), y + H * (1 - i / n), z + (i === n ? 0 : rnd(-j, j))));
    var geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.05), 32, o.r || 0.5, 6, false);
    var mat = new THREE.MeshBasicMaterial({ color: o.color || 0xfff7b0, transparent: true, depthWrite: false, toneMapped: false });
    var mesh = new THREE.Mesh(geo, mat), T = o.life || 0.4;
    mesh.renderOrder = 8; G.scene.add(mesh);
    FX.burst(x, y + 0.4, z, o.sparks || 14, { sp0: 3, sp1: 12, up0: 2, up1: 10, s0: 0.5, s1: 0, color: [0xffe45a, 0xffffff, 0x9fdcff], a: 0.95, life0: 0.25, life1: 0.7 });
    G.projectiles.push({ dead: false, t: 0, update: function (dt) {
      this.t += dt; mat.opacity = Math.max(0, 1 - this.t / T) * (Math.random() < 0.3 ? 0.35 : 1);
      if (this.t >= T) { this.dead = true; G.scene.remove(mesh); geo.dispose(); mat.dispose(); }
    } });
  }
  S.bolt = bolt;                         // 이벤트(../common/event.js)의 번개도 같은 것을 씀
  // 땅에서 하늘로 솟는 빛기둥
  function pillar(x, y, z, col, h, n) {
    n = n || 14;
    for (var i = 0; i < n; i++) FX.emit({ x: x + rnd(-0.5, 0.5), y: y + i / n * h, z: z + rnd(-0.5, 0.5), vy: 6, life: 0.55 + i * 0.02, s0: 1.9 - i / n * 1.1, s1: 0, color: i % 3 ? col : 0xffffff, a: 0.85 });
  }
  // 둘레로 퍼지는 고리 여러 겹 (차례로)
  function waves(x, z, radii, col, gap) {
    radii.forEach(function (r, i) { after(i * (gap || 0.1), function () { FX.ring(x, z, r, i % 2 ? 0xffffff : col, 0.55 + i * 0.1); }); });
  }

  // ============================================================ 크눙이 스킬 연출
  // stage.js 의 castSlot 이 스킬이 나간 바로 뒤에 부름. at: 스킬이 떨어진 곳 (없으면 크눙이 자리)
  var HEX = { help: '#7dffb0', cram: '#ffe45a', snack: '#ffb0d0', books: '#ffd75a', notice: '#9fd8ff' };
  S.skill = function (id, p, s, at) {
    var pos = p.pos, x = pos.x, y = pos.y, z = pos.z, tk = talk();
    S.cutin(s.icon, s.name, HEX[id] || '#fff');
    if (tk) tk.hero(id, { force: true, dur: 2 });
    p.castT = p.castD = id === 'cram' ? 0.7 : 0.5; p.castJ = id === 'cram' ? 2.6 : 1.5; p.castSpin = id === 'cram' || id === 'notice';
    switch (id) {
      case 'help': skHelp(p, s, at || pos); break;
      case 'cram': skCram(p, s); break;
      case 'snack': skSnack(p, s); break;
      case 'books': skBooks(p, s); break;
      case 'notice': skNotice(p, s); break;
    }
  };
  // 도와줘: 학우들이 하늘에서 빛기둥과 함께 내려옴
  function skHelp(p, s, at) {
    var born = G.blockers.filter(function (u) { return u.isHelper && u.life > s.time - 0.2; });
    S.flash('#7dffb0', 0.22, 0.5);
    waves(at.x, at.z, [4, 8, 13], 0x7dffb0, 0.09);
    born.forEach(function (u, i) {
      u.group.visible = false;
      after(i * 0.12, function () {
        u.group.visible = u.alive;
        pillar(u.pos.x, u.pos.y, u.pos.z, 0x7dffb0, 16, 18);
        during(0.42, function (k) {                              // 하늘에서 떨어져 쿵 내려섬
          var f = 1 - k; u.group.position.y = u.pos.y + f * f * 20;
          var sq = k > 0.85 ? 1 - Math.sin((k - 0.85) / 0.15 * Math.PI) * 0.22 : 1;
          u.group.scale.set(1.08 * (2 - sq), 1.08 * sq, 1.08 * (2 - sq));
        }, function () {
          u.group.scale.setScalar(1.08);
          FX.ring(u.pos.x, u.pos.z, 3.4, 0xffffff, 0.35);
          FX.burst(u.pos.x, u.pos.y + 0.3, u.pos.z, 16, { sp0: 2, sp1: 8, up0: 1, up1: 5, s0: 0.7, s1: 1.5, color: [0xd8cdb8, 0xb9ad9a, 0x7dffb0], a: 0.6, grav: -2, drag: 3, life0: 0.4, life1: 0.9 });
          G.shake(0.3); G.Sfx.play('hit');
        });
      });
    });
    FX.burst(at.x, G.World.heightAt(at.x, at.z) + 1, at.z, 30, { sp0: 2, sp1: 9, up0: 4, up1: 12, s0: 0.4, s1: 0, color: [0x7dffb0, 0xffffff, 0xfff2b0], a: 0.9, grav: -9, life0: 0.5, life1: 1.2 });
  }
  // 벼락치기: 하늘이 어두워졌다가 번쩍 — 크눙이 위로 큰 벼락, 둘레로 벼락이 쏟아짐
  function skCram(p, s) {
    var x = p.pos.x, y = p.pos.y, z = p.pos.z, R = s.radius;
    S.flash('#081030', 0.55, 0.35);
    after(0.07, function () { S.flash('#fffbe0', 0.8, 0.6); });
    bolt(x, z, { r: 1.5, h: 46, jit: 1.0, life: 0.6, sparks: 40 });
    bolt(x, z, { r: 0.6, h: 46, jit: 3.2, life: 0.5, color: 0xffffff });
    for (var i = 0; i < 18; i++) (function (i) {
      after(0.03 + i * 0.022, function () {
        var a = (i + Math.random()) / 18 * 6.283, r = R * rnd(0.3, 1.02);
        bolt(x + Math.cos(a) * r, z + Math.sin(a) * r, { r: rnd(0.3, 0.6), h: rnd(24, 36), life: rnd(0.3, 0.5), sparks: 8 });
      });
    })(i);
    waves(x, z, [R * 0.35, R * 0.7, R, R * 1.25], 0xffe45a, 0.07);
    pillar(x, y, z, 0xffe45a, 20, 22);
    for (var k = 0; k < 44; k++) { var b = k / 44 * 6.283; FX.emit({ x: x + Math.cos(b) * 1.5, y: y + 0.8, z: z + Math.sin(b) * 1.5, vx: Math.cos(b) * R * 2.2, vz: Math.sin(b) * R * 2.2, vy: 1, life: 0.5, s0: 1.2, s1: 0, color: k % 2 ? 0xffe45a : 0xffffff, a: 0.9, drag: 1.5 }); }
    during(1.1, function (k2) {                                   // 땅에 남아 튀는 불꽃
      if (Math.random() < 0.6 * (1 - k2)) { var a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * R; FX.emit({ x: x + Math.cos(a) * r, y: y + 0.4, z: z + Math.sin(a) * r, vy: rnd(5, 11), life: 0.4, s0: 0.45, s1: 0, color: Math.random() < 0.5 ? 0xffe45a : 0x9fdcff, a: 0.95, grav: -18 }); }
    });
    G.shake(1.3);
    after(0.12, function () { G.Sfx.play('big'); });
  }
  // 간식 타임: 따뜻한 빛이 퍼지고, 간식이 둥실 떠오르며, 힘이 나는 동안 발밑에 빛이 돎
  function skSnack(p, s) {
    var x = p.pos.x, y = p.pos.y, z = p.pos.z, food = ['🍙', '🍡', '🧃', '🍪', '🍞', '🥤'];
    S.flash('#ffd0e0', 0.28, 0.7);
    waves(x, z, [s.radius * 0.4, s.radius * 0.75, s.radius], 0xffb0d0, 0.1);
    pillar(x, y, z, 0xffe9a0, 12, 16);
    for (var i = 0; i < 10; i++) (function (i) {
      after(i * 0.07, function () { var a = i / 10 * 6.283; FX.text(p.pos.x + Math.cos(a) * 3.2, p.pos.y + 2.5 + (i % 3), p.pos.z + Math.sin(a) * 3.2, food[i % food.length], '#fff', 22); });
    })(i);
    for (var k = 0; k < 36; k++) { var b = k / 36 * 6.283; FX.emit({ x: x + Math.cos(b) * 2, y: y + 1, z: z + Math.sin(b) * 2, vx: Math.cos(b) * 5, vz: Math.sin(b) * 5, vy: rnd(5, 10), life: rnd(0.7, 1.2), s0: 0.5, s1: 0, color: [0xffb0d0, 0xfff2b0, 0x8dffb0][k % 3], a: 0.9, grav: -5 }); }
    G.blockers.forEach(function (u) { if (u.alive && Math.hypot(u.pos.x - x, u.pos.z - z) <= s.radius) pillar(u.pos.x, u.pos.y, u.pos.z, 0x8dffb0, 7, 8); });
    during(s.time, function (k2, dt) {                             // 힘이 나는 동안: 발밑을 도는 빛 두 줄기
      if (!p.alive) return;
      var a = k2 * s.time * 5;
      for (var q = 0; q < 2; q++) FX.emit({ x: p.pos.x + Math.cos(a + q * 3.1416) * 1.9, y: p.pos.y + 0.5 + (k2 * s.time * 2 % 3.5), z: p.pos.z + Math.sin(a + q * 3.1416) * 1.9, life: 0.35, s0: 0.42, s1: 0, color: q ? 0xffb0d0 : 0xfff2b0, a: 0.9 });
    });
    G.shake(0.25);
  }
  // 전공책 폭탄: 날아가는 책 무더기를 키우고, 떨어지는 순간 크게 터지게
  function skBooks(p, s) {
    var pj = G.projectiles[G.projectiles.length - 1];
    S.flash('#ffe9a0', 0.16, 0.3);
    if (!pj || pj.kind !== 'lob' || !pj.big) return;
    pj.mesh.scale.setScalar(1.6);
    FX.ring(pj.ex, pj.ez, s.radius, 0xffd75a, pj.T);         // 떨어질 자리
    var up = pj.update, ex = pj.explode;
    pj.update = function (dt) {
      up.call(this, dt);
      if (this.dead) return;
      for (var i = 0; i < 2; i++) FX.emit({ x: this.x + rnd(-0.8, 0.8), y: this.y + rnd(-0.8, 0.8), z: this.z + rnd(-0.8, 0.8), life: 0.5, s0: 0.7, s1: 0, color: Math.random() < 0.5 ? 0xffd75a : 0xffffff, a: 0.9 });
    };
    pj.explode = function () {
      ex.call(this);
      var x = this.ex, z = this.ez, y = this.ey, R = this.radius;
      S.flash('#fff4c8', 0.6, 0.55);
      waves(x, z, [R * 0.5, R, R * 1.5, R * 2.1], 0xffd75a, 0.06);
      pillar(x, y, z, 0xffd75a, 18, 20);
      FX.pages(x, y + 1.5, z, 90);
      FX.burst(x, y + 0.5, z, 60, { sp0: 4, sp1: 20, up0: 3, up1: 16, s0: 0.9, s1: 0.1, color: [0xffd75a, 0xff8a5a, 0xffffff, 0x8a6a4a], a: 0.9, grav: -16, life0: 0.4, life1: 1.1 });
      FX.burst(x, y + 0.3, z, 30, { sp0: 2, sp1: 9, up0: 1, up1: 4, s0: 1.6, s1: 3.6, color: [0x6a625c, 0x8a8078], a: 0.45, grav: -1, drag: 2.5, life0: 0.8, life1: 1.6 });
      for (var i = 0; i < 6; i++) (function (i) { after(0.05 + i * 0.05, function () { var a = i / 6 * 6.283; FX.pages(x + Math.cos(a) * R * 0.7, y + 1, z + Math.sin(a) * R * 0.7, 14); }); })(i);
      FX.text(x, y + 7, z, '💥 쾅!', '#ffd75a', 26);
      G.shake(1.3);
    };
  }
  // 휴강 공지: 파란 물결이 캠퍼스 끝까지 퍼지고, 적들 머리 위에 졸음이 내려앉음
  function skNotice(p, s) {
    var x = p.pos.x, y = p.pos.y, z = p.pos.z;
    S.flash('#9fd8ff', 0.4, 0.8);
    waves(x, z, [10, 24, 42, 64], 0x9fd8ff, 0.12);
    pillar(x, y, z, 0x9fd8ff, 20, 20);
    for (var k = 0; k < 40; k++) { var b = k / 40 * 6.283; FX.emit({ x: x + Math.cos(b) * 2, y: y + 5, z: z + Math.sin(b) * 2, vx: Math.cos(b) * 40, vz: Math.sin(b) * 40, life: 0.9, s0: 1.3, s1: 0, color: k % 2 ? 0x9fd8ff : 0xffffff, a: 0.85, drag: 1 }); }
    G.enemies.forEach(function (e) { if (e.alive) { pillar(e.pos.x, e.pos.y, e.pos.z, 0x9fd8ff, (e.barY || 3) + 1, 6); } });
    during(s.time, function (k2) {                                 // 느려진 동안: 머리 위로 졸음(💤)과 파란 빛
      if (Math.random() > 0.2) return;
      var es = G.enemies; if (!es.length) return;
      var e = es[(Math.random() * es.length) | 0];
      if (!e.alive || e.cfg.slowImmune) return;
      if (Math.random() < 0.22) FX.text(e.pos.x, e.pos.y + (e.barY || 3) + 0.4, e.pos.z, '💤', '#cfeaff', 15);
      else FX.emit({ x: e.pos.x + rnd(-0.8, 0.8), y: e.pos.y + (e.hitY || 1.2), z: e.pos.z + rnd(-0.8, 0.8), vy: 1.6, life: 0.7, s0: 0.5, s1: 0, color: 0x9fd8ff, a: 0.8 });
    });
    G.shake(0.5);
  }
  // 크눙이 몸짓: 스킬을 쓰는 순간 뛰어오르며 두 팔을 번쩍 (벼락치기 · 휴강 공지는 한 바퀴 돎)
  function wrapHero() {
    var P = G.Player.prototype, up = P.update;
    P.update = function (dt, time) {
      up.call(this, dt, time);
      if (!(this.castT > 0) || !this.alive) return;
      this.castT -= dt;
      var k = 1 - Math.max(0, this.castT) / this.castD, j = Math.sin(k * Math.PI), r = this.rig;
      this.group.position.y += j * this.castJ;
      if (r && r.armL && r.armR) { r.armL.rotation.x = -2.9 * j; r.armR.rotation.x = -2.9 * j; }
      if (this.castSpin) this.group.rotation.y = this.rot + ease(k) * 6.2832;
    };
  }

  // ============================================================ 웨이브 미리 부르기
  function canEarly() {
    var st = G.state;
    return st.phase === 'wave' && !st.paused && !G.editing && st.wave < CFG.waves.length && st.waveT >= S.EARLY;
  }
  S.early = function () {
    var st = G.state;
    if (!canEarly()) return false;
    var bonus = CFG.waveBonus(st.wave), rest = st.queue, was = st.waveT;
    st.gold += bonus; st.warned = false;
    st.phase = 'prep'; G.debug.startWave();                       // 남은 적은 그대로 두고 다음 웨이브를 겹쳐서 시작 (game.js 의 제한 시간 처리와 같음)
    rest.forEach(function (q) { q.t = Math.max(0, q.t - was); st.queue.push(q); });
    st.queue.sort(function (a, b) { return a.t - b.t; });
    G.Sfx.play('coin');
    FX.text(G.player.pos.x, G.player.pos.y + 7, G.player.pos.z, '코인 +' + bonus, '#ffd75a', 16);
    return true;
  };
  function setupEarly() {
    var next = $('btn-next'); if (!next) return;
    earlyBtn = document.createElement('button'); earlyBtn.id = 'btn-early';
    next.parentNode.insertBefore(earlyBtn, next.nextSibling);
    earlyBtn.addEventListener('click', function () { G.Sfx.unlock(); if (!S.early()) G.Sfx.play('deny'); });
    window.addEventListener('keydown', function (e) { if (e.code === 'Space' && !e.repeat && canEarly()) { e.preventDefault(); S.early(); } });
  }
  function updateEarly() {
    if (!earlyBtn) return;
    var st = G.state, show = st.phase === 'wave' && st.wave < CFG.waves.length, left = Math.ceil(S.EARLY - st.waveT), txt;
    if (show !== earlyBtn._show) { earlyBtn._show = show; earlyBtn.style.display = show ? 'inline-block' : 'none'; }
    if (!show) return;
    txt = left > 0 ? '다음 웨이브 미리 부르기 · ' + left + '초 뒤' : '다음 웨이브 미리 부르기 (Space)';
    if (txt !== earlyBtn._txt) { earlyBtn._txt = txt; earlyBtn.textContent = txt; earlyBtn.disabled = left > 0; }
  }

  // ============================================================ 엄마곰 등장 컷
  var LINES = [
    [2.1, '……내 새끼야.'],
    [4.5, '끝내… 그 인간들 곁에 서겠다는 거구나.'],
    [6.9, '그렇다면… 엄마가 데리러 가마!!'],
  ];
  var T_RISE = 1.3, T_UP = 4.3, T_ROAR = 6.9, T_OUT = 9.3, T_END = 10.1, DEPTH = 13.5, PITCH = 40 * Math.PI / 180;
  var cineEl = null;
  function setupCine() {
    cineEl = document.createElement('div'); cineEl.id = 'kcine';
    cineEl.innerHTML = '<div class="bar top"></div><div class="bar bot"></div><div class="red"></div>' +
      '<div class="title"><small>최종 보스</small><b>엄마곰</b><i>천 년의 슬픔이 금강에서 깨어났다</i><em></em></div>' +
      '<div class="sub"><span class="who">엄마곰</span><span class="line"></span></div><div class="skip">Space · 클릭: 넘기기</div>';
    document.body.appendChild(cineEl);
    cineEl.addEventListener('mousedown', function (e) { e.preventDefault(); e.stopPropagation(); skipCine(); });
    cineEl.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    window.addEventListener('keydown', function (e) {             // 컷이 도는 동안에는 키가 게임으로 안 넘어감
      if (!S.cine) return;
      e.stopImmediatePropagation(); e.preventDefault();
      if (!e.repeat && (e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape')) skipCine();
    }, true);
  }
  function startCine(e) {
    var st = G.state, cam = G.cam, p = e.pos, W = G.World;
    e._cine = 1;
    // 화면이 볼 곳: 엄마곰이 걸어 나올 쪽으로 조금 앞
    var fx = p.x, fz = p.z;
    S.cine = { e: e, t: 0, line: -1, roared: false, cam0: { x: cam.target.x, y: cam.target.y, z: cam.target.z, dist: cam.dist, pitch: cam.pitch }, to: { x: fx, y: W.heightAt(fx, fz), z: fz },
      yaw: (CFG.camYaw || 0) * Math.PI / 180,                   // 컷 동안에는 화면(카메라) 쪽을 바라봄
      paused: !st.paused, time: 0, splash: 0, done: false };
    if (!st.paused) st.paused = true;
    G.camFree = { x: cam.target.x, y: cam.target.y, z: cam.target.z };
    e.group.visible = false;
    document.body.classList.add('cine');
    cineEl.classList.add('on'); cineEl.classList.remove('roar', 'out');
    cineEl.querySelector('.sub').classList.remove('on');
    cineEl.querySelector('.title em').textContent = e.cfg.info || '';
    G.Sfx.play('big');
  }
  function skipCine() { var c = S.cine; if (c && c.t < T_OUT) { c.t = T_OUT; if (!c.roared) { c.roared = true; } } }
  function endCine() {
    var c = S.cine, e = c.e;
    e.group.visible = true; e.group.scale.setScalar(1); e.group.rotation.x = 0;
    e.group.position.set(e.pos.x, e.pos.y, e.pos.z);
    e.t = 0.7; e.roarT = undefined;                              // 다 올라왔으니 바로 걷기 시작
    G.camFree = null; G.cam.dist = c.cam0.dist; G.cam.pitch = c.cam0.pitch;
    if (c.paused && !(window.KNU_STAGE && window.KNU_STAGE.introOpen())) G.state.paused = false;
    document.body.classList.remove('cine');
    cineEl.classList.remove('on', 'roar', 'out');
    S.cine = null;
    var tk = talk(); if (tk) setTimeout(function () { tk.hero('mom', { force: true, dur: 2.6 }); }, 500);
  }
  function updateCine(dt) {
    var c = S.cine, e = c.e, p = e.pos, cam = G.cam, t = (c.t += dt), W = G.World, F = window.KNU_FOES, i;
    c.time += dt;
    // 카메라: 엄마곰 쪽으로 가서 다가갔다가, 울부짖을 때 물러남
    var kc = ease(t / 1.2), back = t >= T_OUT ? ease((t - T_OUT) / (T_END - T_OUT)) : 0;
    var tx = c.cam0.x + (c.to.x - c.cam0.x) * kc, tz = c.cam0.z + (c.to.z - c.cam0.z) * kc, ty = c.cam0.y + (c.to.y - c.cam0.y) * kc;
    G.camFree.x = tx + (c.cam0.x - tx) * back; G.camFree.y = ty + (c.cam0.y - ty) * back + 4.5 * (1 - back) * kc; G.camFree.z = tz + (c.cam0.z - tz) * back;
    var d = c.cam0.dist + (46 - c.cam0.dist) * kc;
    if (t > T_UP) d += (38 - 46) * ease((t - T_UP) / (T_ROAR - T_UP));
    if (t > T_ROAR) d += (60 - 38) * ease((t - T_ROAR) / 0.5);
    cam.dist = d + (c.cam0.dist - d) * back;
    var pt = c.cam0.pitch + (PITCH - c.cam0.pitch) * kc;          // 눈높이를 낮춰 올려다보는 느낌
    cam.pitch = pt + (c.cam0.pitch - pt) * back;
    var dy = e.rot - c.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    var face = c.yaw + dy * back;                                // 끝날 때 걸어갈 쪽으로 돌아섬
    // 물이 끓어오름 → 솟아오름
    var rise = ease((t - T_RISE) / (T_UP - T_RISE)), sx = p.x, sz = p.z, gy = p.y;
    c.splash -= dt;
    if (t < T_UP && c.splash <= 0) {
      c.splash = 0.05;
      for (i = 0; i < 5; i++) { var a = Math.random() * 6.283, r = rnd(0.5, 5.5); FX.emit({ x: sx + Math.cos(a) * r, y: gy + 0.3, z: sz + Math.sin(a) * r, vx: Math.cos(a) * rnd(0, 4), vz: Math.sin(a) * rnd(0, 4), vy: rnd(6, 17 + rise * 8), life: rnd(0.5, 1.0), s0: rnd(0.5, 1.1), s1: 0, color: [0x1a0a12, 0x6fc8ff, 0x2f8fe0, 0x4a0c14][i % 4], a: 0.9, grav: -22 }); }
      if (Math.random() < 0.3) FX.ring(sx, sz, rnd(5, 9), Math.random() < 0.5 ? 0x6fc8ff : 0xff5a4a, 0.5);
      G.shake(0.22 + rise * 0.25);
      if (Math.random() < 0.12) G.Sfx.play('splash');
    }
    if (t >= T_RISE) {
      e.group.visible = true; e.group.scale.setScalar(1);
      e.group.position.set(p.x, p.y - DEPTH * (1 - rise) * (1 - rise), p.z);
      e.group.rotation.y = face; e.group.rotation.x = 0.28 * (1 - rise);                       // 고개를 숙인 채 올라와 몸을 세움
      if (t < T_UP + 0.2 && Math.random() < 0.5) FX.emit({ x: p.x + rnd(-3.5, 3.5), y: e.group.position.y + rnd(3, 11), z: p.z + rnd(-3, 3), vy: -7, life: 0.7, s0: 0.45, s1: 0.1, color: 0x08080c, a: 0.9, grav: -12 });   // 몸에서 떨어지는 검은 물
    }
    // 울부짖음
    var roar = t < T_ROAR ? 0 : t < T_ROAR + 0.35 ? ease((t - T_ROAR) / 0.35) : t < T_OUT - 0.5 ? 1 : 1 - ease((t - (T_OUT - 0.5)) / 0.6);
    if (t >= T_ROAR && !c.roared) {
      c.roared = true;
      cineEl.classList.add('roar');
      S.flash('#ff2a1a', 0.5, 0.9);
      [14, 26, 40, 58].forEach(function (r, k) { setTimeout(function () { if (S.cine === c) { FX.ring(p.x, p.z, r, k % 2 ? 0xffffff : 0xff4a3a, 0.9); G.shake(1.3 - k * 0.2); } }, k * 130); });
      for (i = 0; i < 70; i++) { var b = i / 70 * 6.283; FX.emit({ x: p.x + Math.cos(b) * 3, y: p.y + rnd(1, 8), z: p.z + Math.sin(b) * 3, vx: Math.cos(b) * rnd(20, 44), vz: Math.sin(b) * rnd(20, 44), vy: rnd(0, 5), life: rnd(0.6, 1.1), s0: rnd(0.7, 1.4), s1: 0, color: [0xff4a3a, 0x1a0a12, 0xffb0a0][i % 3], a: 0.85, drag: 1.2 }); }
      G.Sfx.play('big'); G.Sfx.play('horn'); G.Sfx.play('hurt');
    }
    if (roar > 0.5 && Math.random() < 0.4) G.shake(0.5);
    if (F && F.bear) F.bear(e, dt, c.time, 0, { walk: 0, step: 0, roar: roar });
    // 대사
    var li = -1;
    for (i = 0; i < LINES.length; i++) if (t >= LINES[i][0]) li = i;
    if (li !== c.line && t < T_OUT) {
      c.line = li;
      var sub = cineEl.querySelector('.sub');
      sub.classList.remove('on'); void sub.offsetWidth;
      sub.querySelector('.line').textContent = LINES[li][1]; sub.classList.add('on');
      sub.classList.toggle('shout', li === LINES.length - 1);
    }
    if (t >= T_OUT) cineEl.classList.add('out');
    if (t >= T_END) endCine();
  }
  function scanFinal() {
    if (S.cine || (window.KNU_STAGE && window.KNU_STAGE.quiet) || !G.scene) return;
    var st = G.state;
    if (st.phase !== 'wave' || st.paused) return;
    for (var i = 0; i < G.enemies.length; i++) {
      var e = G.enemies[i];
      if (e.cfg.final && !e._cine && e.alive && e.state === 'emerge') { startCine(e); return; }
    }
  }

  // ============================================================ 화면 글 · 모양
  function setupDom() {
    var css = document.createElement('style');
    css.textContent =
      // 아래 막대: 진지 종류 단추를 뺌
      '#bottom #towers, #bottom #skills + .sep { display: none !important; }' +
      '#tp-stats { white-space: pre-line; }' +
      '#btn-early { display: none; margin-top: 6px; padding: 6px 14px; font-size: 13px; font-weight: 800; border-radius: 8px; border: 0; background: linear-gradient(#ffb56b, #f2702a); color: #3a1200; }' +
      '#btn-early:disabled { background: rgba(255,255,255,.14); color: rgba(255,255,255,.65); cursor: default; }' +
      '#btn-early:not(:disabled):hover { filter: brightness(1.12); }' +
      '#kflash { position: fixed; inset: 0; pointer-events: none; opacity: 0; z-index: 5; }' +
      '#kcut { position: fixed; left: 0; right: 0; top: 27%; height: 78px; pointer-events: none; z-index: 7; overflow: hidden; opacity: 0; --c: #fff; }' +
      '#kcut.on { animation: kc-band .95s ease-out; }' +
      '#kcut .bg { position: absolute; inset: 6px 0; background: linear-gradient(90deg, transparent, rgba(8,16,44,.88) 16%, rgba(8,16,44,.88) 84%, transparent); border-top: 2px solid var(--c); border-bottom: 2px solid var(--c); transform: skewY(-1.5deg); box-shadow: 0 0 30px var(--c); }' +
      '#kcut .tx { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; gap: 14px; font-size: 34px; font-weight: 900; letter-spacing: 3px; color: #fff; text-shadow: 0 0 16px var(--c), 0 0 4px var(--c), 0 2px 4px #000; font-style: italic; }' +
      '#kcut.on .tx { animation: kc-text .95s cubic-bezier(.1,.85,.2,1); }' +
      '#kcut .ic { font-size: 42px; font-style: normal; }' +
      '@keyframes kc-band { 0% { opacity: 0; transform: scaleY(.15); } 12% { opacity: 1; transform: scaleY(1); } 76% { opacity: 1; } 100% { opacity: 0; } }' +
      '@keyframes kc-text { 0% { transform: translateX(-70vw); } 20% { transform: translateX(-1.5vw); } 76% { transform: translateX(1.5vw); } 100% { transform: translateX(70vw); } }' +
      // 엄마곰 등장 컷
      '#kcine { position: fixed; inset: 0; z-index: 40; display: none; cursor: pointer; }' +
      '#kcine.on { display: block; }' +
      '#kcine .bar { position: absolute; left: 0; right: 0; height: 12vh; background: #000; animation: kn-bar .7s ease-out both; }' +
      '#kcine .bar.top { top: 0; transform-origin: top; } #kcine .bar.bot { bottom: 0; transform-origin: bottom; }' +
      '#kcine.out .bar { animation: kn-bar-out .7s ease-in both; }' +
      '@keyframes kn-bar { from { transform: scaleY(0); } to { transform: scaleY(1); } } @keyframes kn-bar-out { from { transform: scaleY(1); } to { transform: scaleY(0); } }' +
      '#kcine .red { position: absolute; inset: 0; background: radial-gradient(ellipse at center, transparent 38%, rgba(90,0,8,.6) 100%); opacity: 0; animation: kn-red 1.6s ease-out .3s both; }' +
      '#kcine.out .red { animation: kn-fade .7s both; }' +
      '@keyframes kn-red { to { opacity: 1; } } @keyframes kn-fade { from { opacity: 1; } to { opacity: 0; } }' +
      '#kcine .sub { position: absolute; left: 50%; bottom: 14.5vh; transform: translateX(-50%); min-width: 300px; max-width: 86vw; padding: 12px 30px 14px; text-align: center; border-radius: 12px; background: rgba(8,2,6,.78); border: 1px solid rgba(255,90,70,.45); opacity: 0; }' +
      '#kcine .sub.on { animation: kn-sub .45s ease-out both; } #kcine.out .sub { animation: kn-fade .4s both; }' +
      '@keyframes kn-sub { from { opacity: 0; transform: translate(-50%, 10px); } to { opacity: 1; transform: translate(-50%, 0); } }' +
      '#kcine .who { display: block; font-size: 13px; font-weight: 800; letter-spacing: 3px; color: #ff8a7a; margin-bottom: 4px; }' +
      '#kcine .line { font-size: 24px; font-weight: 800; color: #ffe9e4; text-shadow: 0 2px 6px #000; }' +
      '#kcine .sub.shout .line { font-size: 30px; color: #fff; text-shadow: 0 0 18px #ff3a2a, 0 2px 6px #000; }' +
      '#kcine .title { position: absolute; left: 0; right: 0; top: 17vh; text-align: center; opacity: 0; pointer-events: none; }' +
      '#kcine.roar .title { animation: kn-title .5s cubic-bezier(.2,1.4,.4,1) .15s both; } #kcine.out .title { animation: kn-fade .5s both; }' +
      '@keyframes kn-title { from { opacity: 0; transform: scale(1.7); } to { opacity: 1; transform: scale(1); } }' +
      '#kcine .title small { display: block; font-size: 17px; font-weight: 800; letter-spacing: 10px; color: #ff9a8a; }' +
      '#kcine .title b { display: block; font-size: 88px; line-height: 1.1; font-weight: 900; letter-spacing: 6px; color: #fff; text-shadow: 0 0 30px #ff2a1a, 0 0 8px #ff2a1a, 0 4px 10px #000; }' +
      '#kcine .title i { display: block; font-style: normal; font-size: 18px; font-weight: 700; color: #ffd0c8; text-shadow: 0 2px 6px #000; }' +
      '#kcine .title em { display: block; margin-top: 8px; font-style: normal; font-size: 14px; font-weight: 700; color: #ffe9a8; text-shadow: 0 2px 6px #000; }' +
      '#kcine .skip { position: absolute; right: 18px; bottom: 3.6vh; font-size: 12.5px; font-weight: 700; color: rgba(255,255,255,.55); }' +
      'body.cine #top, body.cine #left, body.cine #right, body.cine #bottom, body.cine #mini-wrap, body.cine #tower-panel, body.cine #banner, body.cine #boss-bars, body.cine #overlay, body.cine #tip { opacity: 0 !important; pointer-events: none; }' +
      '#top, #left, #right, #bottom, #mini-wrap, #overlay { transition: opacity .4s; }' +
      '@media (max-width: 860px) { #kcine .title b { font-size: 56px; } #kcine .line { font-size: 18px; } #kcut .tx { font-size: 24px; } }';
    document.head.appendChild(css);
    flashEl = document.createElement('div'); flashEl.id = 'kflash';
    cutEl = document.createElement('div'); cutEl.id = 'kcut'; cutEl.innerHTML = '<div class="bg"></div><div class="tx"></div>';
    var ov = $('overlay');
    ov.parentNode.insertBefore(flashEl, ov.nextSibling);
    document.body.appendChild(cutEl);
  }

  // ============================================================
  var last = 0;
  function tick(now) {
    requestAnimationFrame(tick);
    var dt = Math.min(0.12, (now - last) / 1000 || 0.016); last = now;
    if (!G.scene || G.state.phase === 'loading') return;
    THREE = window.THREE;
    if (S.cine) updateCine(dt); else scanFinal();
    updateEarly();
  }
  S.init = function (g) {
    G = g; FX = G.FX; CFG = G.CFG; THREE = window.THREE;
    setupDom(); setupEarly(); setupCine(); wrapHero();
    requestAnimationFrame(tick);
  };
})();
