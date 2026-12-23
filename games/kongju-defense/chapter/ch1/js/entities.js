// 챕터 1 — 크눙이, 적, 타워, 학우, 날아가는 책
(function (G) {
  var THREE = window.THREE, W = G.World, M = G.Models, FX = G.FX, CFG = G.CFG;
  var tmp = { x: 0, z: 0 };
  function d2(a, b) { var dx = a.x - b.x, dz = a.z - b.z; return dx * dx + dz * dz; }
  function dist(a, b) { return Math.sqrt(d2(a, b)); }
  function turn(cur, want, k) {
    var d = want - cur;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return cur + d * Math.min(1, k);
  }
  function dispose(obj) {
    obj.traverse(function (o) { if (o.isMesh && o.material && o.material.userData && o.material.userData.own) o.material.dispose(); });
  }
  G.util = { d2: d2, dist: dist, turn: turn };
  var FOES = window.KNU_FOES; FOES.bind(G);    // 적 모델·능력 (../common/foes.js)

  // ============================================================ 날아가는 것
  function Projectile(o) {
    this.kind = o.kind;                // 'book' 적을 쫓아감 / 'lob' 땅으로 포물선 / 'water' 우리 편을 쫓아감
    this.x = o.x; this.y = o.y; this.z = o.z;
    this.target = o.target || null; this.speed = o.speed || 40; this.dmg = o.dmg || 0;
    this.radius = o.radius || 0; this.stun = o.stun || 0; this.big = !!o.big;
    this.mesh = o.mesh; this.onHit = o.onHit || null; this.dead = false; this.spin = o.spin === undefined ? 14 : o.spin;
    if (this.kind === 'lob') {
      this.sx = o.x; this.sy = o.y; this.sz = o.z; this.ex = o.ex; this.ez = o.ez; this.ey = W.heightAt(o.ex, o.ez);
      this.T = o.T || 0.6; this.t = 0; this.arc = o.arc || 6;
    } else if (this.target) {
      this.tx = this.target.pos.x; this.ty = this.target.pos.y + (this.target.hitY || 1.2); this.tz = this.target.pos.z;
    }
    this.mesh.position.set(this.x, this.y, this.z);
    G.scene.add(this.mesh);
    this.trailT = 0;
  }
  Projectile.prototype.update = function (dt) {
    var m = this.mesh;
    if (this.kind === 'lob') {
      this.t += dt / this.T;
      var t = Math.min(1, this.t);
      this.x = this.sx + (this.ex - this.sx) * t; this.z = this.sz + (this.ez - this.sz) * t;
      this.y = this.sy + (this.ey - this.sy) * t + this.arc * 4 * t * (1 - t);
      m.position.set(this.x, this.y, this.z);
      m.rotation.x += dt * this.spin; m.rotation.z += dt * this.spin * 0.6;
      this.trailT -= dt;
      if (this.trailT <= 0) {
        this.trailT = 0.03;
        FX.emit({ x: this.x, y: this.y, z: this.z, life: 0.35, s0: this.big ? 0.9 : 0.45, s1: 0, color: this.big ? 0xffd75a : 0xffe9e0, a: 0.7 });
      }
      if (this.t >= 1) { this.explode(); this.kill(); }
      return;
    }
    var tg = this.target;
    if (tg && tg.alive) { this.tx = tg.pos.x; this.ty = tg.pos.y + (tg.hitY || 1.2); this.tz = tg.pos.z; }
    var dx = this.tx - this.x, dy = this.ty - this.y, dz = this.tz - this.z, d = Math.sqrt(dx * dx + dy * dy + dz * dz);
    var step = this.speed * dt;
    if (d <= step + 0.6) {
      if (tg && tg.alive) { tg.hurt(this.dmg, this); if (this.onHit) this.onHit(tg); }
      if (this.kind === 'water') FX.splash(this.tx, this.ty, this.tz, false);
      else { FX.pages(this.tx, this.ty, this.tz, 5); G.Sfx.play('hit'); }
      this.kill();
      return;
    }
    this.x += dx / d * step; this.y += dy / d * step; this.z += dz / d * step;
    m.position.set(this.x, this.y, this.z);
    if (this.kind === 'book') { m.rotation.y += dt * this.spin; m.rotation.x += dt * this.spin * 0.7; }
    else if (Math.random() < 0.5) FX.emit({ x: this.x, y: this.y, z: this.z, life: 0.25, s0: 0.3, s1: 0, color: 0x9fdcff, a: 0.7 });
  };
  Projectile.prototype.explode = function () {
    var r = this.radius, list = G.enemies, n = 0;
    for (var i = 0; i < list.length; i++) {
      var e = list[i];
      if (!e.alive) continue;
      var rr = r + e.radius * 0.6;
      if (d2(e.pos, { x: this.ex, z: this.ez }) <= rr * rr) {
        e.hurt(this.dmg, this);
        if (this.stun && e.alive) e.stun = Math.max(e.stun, e.cfg.boss ? this.stun * 0.4 : this.stun);
        n++;
      }
    }
    FX.ring(this.ex, this.ez, r, this.big ? 0xffd75a : 0xff8a7a, this.big ? 0.5 : 0.4);
    FX.pages(this.ex, this.ey + 0.5, this.ez, this.big ? 40 : 16);
    FX.burst(this.ex, this.ey + 0.3, this.ez, this.big ? 26 : 10, { sp0: 2, sp1: this.big ? 12 : 7, up0: 1, up1: 5, s0: 0.7, s1: 1.6, color: [0xd8cdb8, 0xb9ad9a], a: 0.5, grav: -1, drag: 3, life0: 0.4, life1: 0.9 });
    G.Sfx.play(this.big ? 'big' : 'hit');
    if (this.big) G.shake(0.7);
  };
  Projectile.prototype.kill = function () { this.dead = true; G.scene.remove(this.mesh); dispose(this.mesh); };
  G.Projectile = Projectile;

  // ============================================================ 크눙이
  function Player() {
    var c = CFG.player;
    this.cfg = c; this.rig = M.knung(); this.group = this.rig.group;
    this.group.scale.setScalar(1.12);
    this.pos = { x: W.goal0.x, y: 0, z: W.goal0.z + 7 };
    this.spawn = { x: this.pos.x, z: this.pos.z };
    this.pos.y = W.heightAt(this.pos.x, this.pos.z);
    this.radius = c.radius; this.hitY = 1.8; this.barY = 4.6;
    this.maxHp = this.hp = c.hp; this.alive = true; this.respawnT = 0;
    this.rot = Math.PI; this.path = null; this.target = null; this.autoTarget = null;
    this.atkCd = 0; this.windT = 0; this.windTarget = null; this.swing = 0; this.walk = 0; this.moving = 0;
    this.cdQ = 0; this.cdW = 0; this.repath = 0;
    this.blockCount = 0; this.isPlayer = true;
    this.hurtFlash = 0;
    G.scene.add(this.group);
    this.sync();
  }
  Player.prototype.holdDist = function (e) { return e.radius + this.radius + 3.2; };
  Player.prototype.sync = function () { this.group.position.set(this.pos.x, this.pos.y, this.pos.z); this.group.rotation.y = this.rot; };
  Player.prototype.moveTo = function (x, z) {
    if (!this.alive) return;
    this.target = null; this.autoTarget = null; this.windT = 0; this.swing = 0; this.holdGround = false;
    this.path = W.findPath(this.pos.x, this.pos.z, x, z);
  };
  Player.prototype.attack = function (e) {
    if (!this.alive) return;
    this.target = e; this.path = null; this.repath = 0;
  };
  Player.prototype.stop = function () { this.path = null; this.target = null; this.holdGround = true; };
  Player.prototype.hurt = function (dmg) {
    if (!this.alive) return;
    this.hp -= dmg; this.hurtFlash = 1;
    FX.text(this.pos.x, this.pos.y + 4.5, this.pos.z, '-' + Math.round(dmg), '#ff6b6b', 15);
    if (this.hp <= 0) {
      this.hp = 0; this.alive = false; this.respawnT = this.cfg.respawn; this.path = null; this.target = null;
      FX.burst(this.pos.x, this.pos.y + 1.5, this.pos.z, 30, { sp0: 2, sp1: 7, up0: 3, up1: 9, s0: 0.5, color: [0xa9713f, 0xf3e2c4, 0xffffff], life0: 0.5, life1: 1.1 });
      G.banner('크눙이가 쓰러졌어요! ' + this.cfg.respawn + '초 뒤 본부 앞에서 다시 일어납니다', 'warn');
      G.Sfx.play('hurt');
    }
  };
  Player.prototype.faceTo = function (x, z, k) { this.rot = turn(this.rot, Math.atan2(x - this.pos.x, z - this.pos.z), k === undefined ? 1 : k); };
  // Q: 도움 요청 — 크눙이 앞쪽에 학우들이 달려와 잠깐 함께 싸움
  Player.prototype.castQ = function () {
    var s = CFG.skills.q;
    if (!this.alive || this.cdQ > 0) return false;
    this.cdQ = s.cd;
    for (var i = 0; i < s.count; i++) {
      var a = this.rot + (i - (s.count - 1) / 2) * 0.95;
      var h = W.nearestWalkable(this.pos.x + Math.sin(a) * 3.2, this.pos.z + Math.cos(a) * 3.2, 5) || { x: this.pos.x, z: this.pos.z };
      new Helper(h, a, i);
    }
    FX.ring(this.pos.x, this.pos.z, 5, 0x7dffb0, 0.6);
    FX.text(this.pos.x, this.pos.y + 6, this.pos.z, s.name, '#7dffb0', 18);
    G.Sfx.play('horn');
    return true;
  };
  // W: 벼락치기 — 크눙이 둘레의 모든 적에게 번개
  Player.prototype.castW = function () {
    var s = CFG.skills.w, p = this.pos, hits = [], i, e;
    if (!this.alive || this.cdW > 0) return false;
    this.cdW = s.cd;
    for (i = 0; i < G.enemies.length; i++) {
      e = G.enemies[i];
      var rr = s.radius + e.radius * 0.6;
      if (e.alive && d2(e.pos, p) <= rr * rr) hits.push(e);
    }
    hits.slice(0, 14).forEach(function (h) { lightning(h.pos.x, h.pos.z); });
    for (i = 0; i < 7; i++) {                                // 빈 땅에도 몇 줄기 (범위가 보이게)
      var a = (i + Math.random() * 0.6) / 7 * 6.283, r = s.radius * FX.rnd(0.35, 0.95);
      lightning(p.x + Math.cos(a) * r, p.z + Math.sin(a) * r);
    }
    hits.forEach(function (h) {
      h.hurt(s.damage, G.player);
      if (h.alive) h.stun = Math.max(h.stun, h.cfg.boss ? s.stun * 0.4 : s.stun);
    });
    FX.ring(p.x, p.z, s.radius, 0xffe45a, 0.6);
    FX.ring(p.x, p.z, s.radius * 0.6, 0xffffff, 0.4);
    FX.pages(p.x, p.y + 3, p.z, 40);
    FX.text(p.x, p.y + 6, p.z, s.name + '!', '#ffe45a', 20);
    G.Sfx.play('big'); G.shake(0.8);
    return true;
  };
  // 하늘에서 땅으로 떨어지는 번개 한 줄기
  function lightning(x, z) {
    var y = W.heightAt(x, z), pts = [], n = 7, H = 22;
    for (var i = 0; i <= n; i++) {
      var j = i === n ? 0 : 1.3;
      pts.push(new THREE.Vector3(x + FX.rnd(-j, j), y + H * (1 - i / n), z + FX.rnd(-j, j)));
    }
    var geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.05), 28, 0.32, 5, false);
    var mat = new THREE.MeshBasicMaterial({ color: 0xfff07a, transparent: true, depthWrite: false, toneMapped: false });
    var mesh = new THREE.Mesh(geo, mat);
    mesh.renderOrder = 7;
    G.scene.add(mesh);
    FX.burst(x, y + 0.4, z, 9, { sp0: 2, sp1: 8, up0: 2, up1: 7, s0: 0.45, color: [0xffe45a, 0xffffff, 0x9fdcff], a: 0.9, life0: 0.25, life1: 0.6 });
    G.projectiles.push({
      dead: false, t: 0, T: FX.rnd(0.25, 0.42),
      update: function (dt) { this.t += dt; mat.opacity = Math.max(0, 1 - this.t / this.T) * (Math.random() < 0.25 ? 0.4 : 1); if (this.t >= this.T) this.kill(); },
      kill: function () { if (this.dead) return; this.dead = true; G.scene.remove(mesh); geo.dispose(); mat.dispose(); },
    });
  }
  Player.prototype.fire = function (e) {
    var fx = Math.sin(this.rot), fz = Math.cos(this.rot);
    var book = M.book(M.BOOK_COLORS[(Math.random() * 6) | 0], 0.62);
    G.projectiles.push(new Projectile({ kind: 'book', x: this.pos.x + fx * 1.1, y: this.pos.y + 2.6, z: this.pos.z + fz * 1.1, target: e, speed: this.cfg.bookSpeed, dmg: this.cfg.damage, mesh: book }));
    G.Sfx.play('throw');
  };
  Player.prototype.update = function (dt, time) {
    var c = this.cfg, p = this.pos;
    if (this.alive && this.stunT > 0) { this.stunT -= dt; if (Math.random() < 0.3) FX.emit({ x: p.x + FX.rnd(-0.6, 0.6), y: p.y + 4.6, z: p.z + FX.rnd(-0.6, 0.6), vy: 1, life: 0.4, s0: 0.35, s1: 0, color: 0xfff27a }); this.cdQ = Math.max(0, this.cdQ - dt); this.cdW = Math.max(0, this.cdW - dt); return; }   // 기절
    this.cdQ = Math.max(0, this.cdQ - dt); this.cdW = Math.max(0, this.cdW - dt);
    this.hurtFlash = Math.max(0, this.hurtFlash - dt * 3);
    if (!this.alive) {
      this.respawnT -= dt;
      this.group.visible = false;
      if (this.respawnT <= 0) {
        this.alive = true; this.hp = this.maxHp; p.x = this.spawn.x; p.z = this.spawn.z; p.y = W.heightAt(p.x, p.z); this.group.visible = true;
        FX.ring(p.x, p.z, 4, 0x7dffb0, 0.6);
      }
      return;
    }
    this.hp = Math.min(this.maxHp, this.hp + c.regen * dt);
    this.atkCd -= dt;
    var moved = false;
    var tg = this.target;
    if (tg && !tg.alive) { this.target = tg = null; }
    var aim = tg;
    if (tg) {
      var dd = dist(p, tg.pos);
      if (dd > c.range + tg.radius * 0.5) {               // 사거리 밖이면 따라감
        this.repath -= dt;
        if (this.repath <= 0 || !this.path) { this.path = W.findPath(p.x, p.z, tg.pos.x, tg.pos.z); this.repath = 0.35; }
        aim = null;
      } else this.path = null;
    }
    if (this.drv) {                                           // 조이스틱(휴대폰): 미는 방향으로 걸어감 — ../common/touch.js
      var dv = this.drv, dm = Math.hypot(dv.x, dv.z) || 1, ds = c.speed * dt * Math.max(0.5, Math.min(1, dm));
      this.target = tg = null; aim = null; this.autoTarget = null; this.path = null; this.holdGround = true;
      W.tryMove(p, dv.x / dm * ds, dv.z / dm * ds); this.rot = turn(this.rot, Math.atan2(dv.x, dv.z), dt * 16);
      p.y = W.heightAt(p.x, p.z);
      moved = true; this.windT = 0; if (this.swing > 0.45) this.swing = 0;
    } else if (this.path && this.path.length) {
      var wp = this.path[0], dx = wp.x - p.x, dz = wp.z - p.z, dl = Math.hypot(dx, dz), step = c.speed * dt;
      if (dl <= step) { p.x = wp.x; p.z = wp.z; this.path.shift(); if (!this.path.length) this.path = null; }
      else { W.tryMove(p, dx / dl * step, dz / dl * step); this.rot = turn(this.rot, Math.atan2(dx, dz), dt * 16); }
      p.y = W.heightAt(p.x, p.z);
      moved = true; this.windT = 0; if (this.swing > 0.45) this.swing = 0;
    } else if (!aim && !this.holdGround || (!aim && this.holdGround)) {
      // 가만히 있을 때는 사거리 안의 가까운 적을 알아서 공격
      if (!tg) {
        var a = this.autoTarget;
        if (!a || !a.alive || dist(p, a.pos) > c.range + a.radius * 0.5) {
          a = null; var bd = 1e9, list = G.enemies;
          for (var j = 0; j < list.length; j++) {
            var en = list[j];
            if (!en.alive || en.state === 'emerge') continue;
            var dj = dist(p, en.pos);
            if (dj < c.range && dj < bd) { bd = dj; a = en; }
          }
          this.autoTarget = a;
        }
        aim = a;
      }
    }
    if (aim && !moved) {
      this.faceTo(aim.pos.x, aim.pos.z, dt * 18);
      if (this.windT > 0) {
        this.windT -= dt;
        if (this.windT <= 0) { if (this.windTarget && this.windTarget.alive) this.fire(this.windTarget); this.atkCd = c.period - c.windup; }
      } else if (this.atkCd <= 0) { this.windT = c.windup; this.windTarget = aim; this.swing = 0.01; }
    }
    if (this.swing > 0) { this.swing += dt / (c.windup / 0.45); if (this.swing >= 1) this.swing = 0; }
    this.moving += ((moved ? 1 : 0) - this.moving) * Math.min(1, dt * 12);
    if (moved) this.walk += dt * 13;
    M.animBiped(this.rig, this.walk, this.moving, this.swing, time);
    this.sync();
  };
  G.Player = Player;

  // ============================================================ 적
  var ENEMY_VIS = { drop: [1.0, 3.2], fish: [1.0, 2.6], blob: [1.3, 3.6], spitter: [1.4, 3.9], boss1: [3.0, 9.6], boss2: [2.6, 6.4] };
  function Enemy(type, lane, mul) {
    var c = CFG.enemies[type], sp = W.spawns[lane];
    this.type = type; this.cfg = c; this.lane = lane;
    this.maxHp = this.hp = Math.round(c.hp * mul);
    this.radius = c.radius; this.hitY = c.vis[0]; this.barY = c.vis[1];
    var a = Math.random() * 6.283, r = Math.random() * 2.8;
    var st = W.nearestWalkable(sp.x + Math.cos(a) * r, sp.z + Math.sin(a) * r, 5) || sp;
    var fl0 = W.plans[lane][0].field, v0 = fl0[W.cellIndex(st.x, st.z)];
    if (!(v0 >= 0 && v0 < 1e8)) st = sp;                      // 길이 이어지지 않은 칸에 나오면 영영 못 움직이므로 (웨이브가 안 끝남) 입구 한가운데로
    this.pos = { x: st.x, y: W.heightAt(st.x, st.z), z: st.z };
    this.plan = W.plans[lane]; this.leg = 0;                 // 거쳐 가는 곳 목록 (마지막 = 현관)
    var lg0 = this.plan[0];
    this.h = W.flowDir(this.pos.x, this.pos.z, { x: 0, z: 0 }, lg0.field, lg0.x, lg0.z);
    this.rot = Math.atan2(this.h.x, this.h.z);
    this.state = 'emerge'; this.t = 0; this.alive = true; this.removed = false;
    this.blocker = null; this.atk = 0.4; this.stun = 0; this.flash = 0; this.phase = Math.random() * 6; this.scan = Math.random() * 0.3; this.shootAt = null;
    this.lunge = 0; this.speedMul = 0.92 + Math.random() * 0.16;
    var m = FOES.model(type);
    this.model = m; this.group = m.group; this.baseEm = m.mat.emissive.clone();
    G.scene.add(this.group);
    if (m.extra.segs) { this.trail = []; for (var i = 0; i < m.extra.segs.length; i++) { G.scene.add(m.extra.segs[i]); m.extra.segs[i].visible = false; } }
    this.group.scale.setScalar(0.01);
    this.group.position.set(this.pos.x, this.pos.y, this.pos.z);
  }
  Enemy.prototype.hurt = function (dmg, src) {
    if (!this.alive) return;
    dmg = FOES.hurt(this, dmg, src); if (!(dmg > 0)) return;
    this.hp -= dmg; this.flash = 1;
    FX.text(this.pos.x + FX.rnd(-0.6, 0.6), this.pos.y + this.barY, this.pos.z, String(Math.round(dmg)), dmg >= 100 ? '#ffd75a' : '#ffffff', dmg >= 100 ? 20 : 14);
    if (this.hp <= 0) {
      if (FOES.onDeath(this)) return;
      this.hp = 0; this.alive = false; this.state = this.cfg.final ? 'down' : 'dying'; this.t = 0;   // 최종 보스는 사라지지 않고 쓰러짐
      if (this.blocker) { this.blocker.blockCount--; this.blocker = null; }
      FX.splash(this.pos.x, this.pos.y + this.hitY, this.pos.z, this.cfg.boss || this.type === 'blob');
      G.Sfx.play('splash');
      G.onEnemyKilled(this);
    }
  };
  // 현관까지 남은 길 (경유지를 거쳐서)
  Enemy.prototype.remain = function () {
    var lg = this.plan[this.leg], i = W.cellIndex(this.pos.x, this.pos.z);
    return (i < 0 ? Infinity : lg.field[i]) + lg.rest;
  };
  Enemy.prototype.release = function () { if (this.blocker) { this.blocker.blockCount--; this.blocker = null; } };
  Enemy.prototype.strike = function (b) {
    var c = this.cfg;
    this.lunge = 1;
    if (c.splash) {
      var r2 = (c.splash + this.radius) * (c.splash + this.radius);
      if (G.player.alive && d2(G.player.pos, this.pos) < r2) G.player.hurt(FOES.dmgTo(this, G.player));
      for (var i = 0; i < G.blockers.length; i++) { var u = G.blockers[i]; if (u.alive && d2(u.pos, this.pos) < r2) u.hurt(FOES.dmgTo(this, u)); }
      FX.ring(this.pos.x, this.pos.z, c.splash + this.radius, 0x6fc8ff, 0.4);
      FX.splash(this.pos.x, this.pos.y + 0.5, this.pos.z, true);
      G.Sfx.play('splash');
    } else { b.hurt(FOES.dmgTo(this, b)); FOES.onStrike(this, b); }
  };
  Enemy.prototype.update = function (dt, time) {
    var c = this.cfg, p = this.pos, g = this.group, m = this.model;
    if (this.flash > 0) { this.flash = Math.max(0, this.flash - dt * 6); m.mat.emissive.copy(this.baseEm).lerp(WHITE, this.flash * 0.8); }
    if (this.state === 'down') { if (FOES.down(this, dt)) { this.removed = true; this.release(); } return; }
    if (this.state === 'dying') {
      this.t += dt;
      var k = Math.min(1, this.t / 0.3);
      g.scale.set(1 + k * 0.6, Math.max(0.01, 1 - k), 1 + k * 0.6);
      if (m.extra.segs) m.extra.segs.forEach(function (s) { s.scale.setScalar(Math.max(0.01, 1 - k)); });
      if (k >= 1) this.destroy();
      return;
    }
    if (this.state === 'emerge') {
      this.t += dt;
      var e = Math.min(1, this.t / 0.7);
      g.scale.setScalar(Math.max(0.01, e));
      if (Math.random() < 0.5) FX.emit({ x: p.x + FX.rnd(-1, 1) * c.radius, y: p.y + 0.3, z: p.z + FX.rnd(-1, 1) * c.radius, vy: FX.rnd(3, 7), life: 0.5, s0: 0.35, s1: 0, color: 0x9fdcff, grav: -12, a: 0.8 });
      if (e >= 1) this.state = 'walk';
      g.position.set(p.x, p.y, p.z); g.rotation.y = this.rot;
      return;
    }
    if (this.state === 'enter') {
      this.t += dt;
      var dr = this.enterTo || W.door, dx0 = dr.x - p.x, dz0 = dr.z - p.z, dl0 = Math.hypot(dx0, dz0) || 1, sp0 = Math.max(4, c.speed) * dt;
      p.x += dx0 / dl0 * Math.min(sp0, dl0); p.z += dz0 / dl0 * Math.min(sp0, dl0);
      this.rot = turn(this.rot, Math.atan2(dx0, dz0), dt * 8);
      var s0 = Math.max(0.05, 1 - this.t / 1.6);
      g.scale.setScalar(s0); g.position.set(p.x, p.y + 0.4, p.z); g.rotation.y = this.rot;
      if (dl0 < 0.6 || this.t > 1.6) { this.alive = false; G.onEnemyLeak(this); this.destroy(); }
      return;
    }
    FOES.tick(this, dt, time);
    var moving = false;
    if (this.stun > 0) {
      this.stun -= dt;
      if (Math.random() < 0.3) FX.emit({ x: p.x + FX.rnd(-0.6, 0.6), y: p.y + this.barY - 0.6, z: p.z + FX.rnd(-0.6, 0.6), vy: 1, life: 0.4, s0: 0.3, s1: 0, color: 0xfff27a });
    } else {
      if (c.boss) FOES.shove(this, dt);                     // 보스는 오래 붙잡히지 않음 (../common/foes.js)
      var b = this.blocker, hold = false;
      if (b) {
        if (!b.alive || dist(p, b.pos) > b.holdDist(this)) { this.release(); b = null; }
        else {
          hold = true;
          this.rot = turn(this.rot, Math.atan2(b.pos.x - p.x, b.pos.z - p.z), dt * 10);
          this.atk -= dt;
          var reach = c.range ? c.range : this.radius + b.radius + 1.5;
          if (this.atk <= 0 && dist(p, b.pos) <= reach) {
            this.atk = c.period;
            if (c.range) this.shoot(b); else this.strike(b);
          }
        }
      }
      if (!hold && c.range) {                              // 원거리 적: 사거리 안의 우리 편을 쏨
        this.scan -= dt;
        if (this.scan <= 0) {
          this.scan = 0.3;
          var best = null, bd = c.range * c.range, pl = G.player;
          if (pl.alive && d2(pl.pos, p) < bd) { best = pl; bd = d2(pl.pos, p); }
          for (var i = 0; i < G.blockers.length; i++) { var u = G.blockers[i]; if (u.alive && d2(u.pos, p) < bd) { best = u; bd = d2(u.pos, p); } }
          this.shootAt = best;
        }
        var sa = this.shootAt;
        if (this.ignoreT > 0) { this.ignoreT -= dt; sa = null; }
        if (sa && sa.alive && d2(sa.pos, p) < (c.range + 2) * (c.range + 2)) {
          hold = true;
          this.holdT = (this.holdT || 0) + dt;
          if (this.holdT > 7) { this.holdT = 0; this.ignoreT = 4; this.shootAt = null; }   // 너무 오래 서 있으면 다시 걸어감
          this.rot = turn(this.rot, Math.atan2(sa.pos.x - p.x, sa.pos.z - p.z), dt * 10);
          this.atk -= dt;
          if (this.atk <= 0) { this.atk = c.period; this.shoot(sa); }
        } else { this.shootAt = null; this.holdT = 0; }
      }
      if (!hold) {
        var lg = this.plan[this.leg];
        while (!lg.last && (lg.field[W.cellIndex(p.x, p.z)] <= W.VIA_R || d2(p, lg) < W.VIA_R * W.VIA_R)) lg = this.plan[++this.leg];
        W.flowDir(p.x, p.z, tmp, lg.field, lg.x, lg.z);
        var hh = this.h;
        hh.x += (tmp.x - hh.x) * Math.min(1, dt * 7); hh.z += (tmp.z - hh.z) * Math.min(1, dt * 7);
        var hl = Math.hypot(hh.x, hh.z) || 1; hh.x /= hl; hh.z /= hl;
        var px = 0, pz = 0, es = G.enemies;
        for (var j = 0; j < es.length; j++) {
          var o = es[j];
          if (o === this || !o.alive) continue;
          var ox = p.x - o.pos.x, oz = p.z - o.pos.z, min = this.radius + o.radius;
          if (ox > min || ox < -min || oz > min || oz < -min) continue;
          var od = ox * ox + oz * oz;
          if (od < min * min && od > 1e-4) { od = Math.sqrt(od); var f = (min - od) / od * (o.radius >= this.radius ? 1 : 0.35); px += ox * f; pz += oz * f; }
        }
        var ts = G.towers;
        for (j = 0; j < ts.length; j++) {
          var tw = ts[j];
          if (tw.cfg.kind === 'block') continue;
          var tx = p.x - tw.pos.x, tz = p.z - tw.pos.z, tm = this.radius + tw.avoidR(), td = tx * tx + tz * tz;
          if (td < tm * tm && td > 1e-4) { td = Math.sqrt(td); px += tx / td * (tm - td) * 2; pz += tz / td * (tm - td) * 2; }
        }
        if (this.slowT > 0) this.slowT -= dt;
        var sp = c.speed * this.speedMul * (this.slowT > 0 ? this.slowMul : 1);
        if (FOES.stuck(this, dt)) { px = 0; pz = 0; }          // 진지·다른 적에 끼어 못 나아가면 잠깐 밀림을 무시 (../common/foes.js)
        W.tryMove(p, (hh.x * sp + px * 4) * dt, (hh.z * sp + pz * 4) * dt);
        p.y = W.heightAt(p.x, p.z);
        this.rot = turn(this.rot, Math.atan2(hh.x, hh.z), dt * 8);
        moving = true;
        var gt = W.gateAt(p.x, p.z, 6.5, this.plan[this.plan.length - 1].gate);
        if (gt) { this.state = 'enter'; this.t = 0; this.enterTo = Math.hypot(gt.x - W.goal0.x, gt.z - W.goal0.z) < 3 ? W.door : gt; this.release(); }
      }
    }
    // 몸짓
    this.phase += dt * (moving ? 5 + c.speed * 0.8 : 3);
    this.lunge = Math.max(0, this.lunge - dt * 5);
    var ph = this.phase, body = m.body, lz = Math.sin(this.lunge * Math.PI) * 0.8;
    body.position.z = lz;
    FOES.anim(this, dt, time, moving);
    g.position.set(p.x, p.y, p.z); g.rotation.y = this.rot;
  };
  var WHITE = new THREE.Color(1, 1, 1);
  Enemy.prototype.shoot = function (target) {
    var fx = Math.sin(this.rot), fz = Math.cos(this.rot);
    G.projectiles.push(new Projectile({ kind: 'water', x: this.pos.x + fx * 1.2, y: this.pos.y + 1.5, z: this.pos.z + fz * 1.2, target: target, speed: 26, dmg: this.cfg.dmg, mesh: M.waterBall() }));
    this.lunge = 1;
    G.Sfx.play('spit');
  };
  Enemy.prototype.destroy = function () {
    this.removed = true; this.alive = false;
    this.release();
    G.scene.remove(this.group); dispose(this.group);
    if (this.model.extra.segs) this.model.extra.segs.forEach(function (s) { G.scene.remove(s); });
  };
  G.Enemy = Enemy;

  // ============================================================ 길목을 막는 학우
  function Blocker(tower, idx) {
    this.tower = tower; this.idx = idx;
    this.rig = M.student(tower.seed * 31 + idx * 17 + 3, { jacket: tower.jacket || 0xf4f4f4 });
    this.group = this.rig.group;
    this.radius = 0.7; this.hitY = 1.4; this.barY = 3.3;
    this.pos = { x: tower.pos.x, y: tower.pos.y, z: tower.pos.z };
    this.alive = true; this.respawnT = 0; this.target = null; this.atk = 0; this.swing = 0; this.walk = 0; this.moving = 0; this.rot = 0; this.blockCount = 0;
    this.applyLevel(true);
    this.setHome();
    this.pos.x = this.home.x; this.pos.z = this.home.z; this.pos.y = W.heightAt(this.pos.x, this.pos.z);
    G.scene.add(this.group);
    G.blockers.push(this);
  }
  Blocker.prototype.applyLevel = function (full) {
    var c = CFG.towers.nurse, l = this.tower.level, ratio = full ? 1 : this.hp / this.maxHp;
    this.maxHp = c.hp[l]; this.hp = this.maxHp * ratio; this.dmg = c.damage[l];
    this.group.scale.setScalar(1 + l * 0.08);
  };
  Blocker.prototype.setHome = function () {
    // 적이 오는 쪽(현관 반대 방향)을 보고 옆으로 줄지어 섬
    // 건설 자리에 딸린 길목(적의 길 위)에 나가서 줄지어 섬
    var t = this.tower, b = t.rally || { x: t.pos.x, z: t.pos.z }, f = W.flowDir(b.x, b.z, { x: 0, z: 0 }), n = CFG.towers.nurse.count[t.level];
    var ux = -f.x, uz = -f.z, sx = -uz, sz = ux, off = (this.idx - (n - 1) / 2) * 2.0, fwd = t.rally ? 0.8 : 2.2;
    var h = W.nearestWalkable(b.x + ux * fwd + sx * off, b.z + uz * fwd + sz * off, 4) || { x: b.x, z: b.z };
    this.home = h; this.face = Math.atan2(ux, uz);
  };
  Blocker.prototype.holdDist = function () { return 13; };
  Blocker.prototype.hurt = function (dmg) {
    if (!this.alive) return;
    this.hp -= dmg;
    FX.text(this.pos.x, this.pos.y + 3.2, this.pos.z, '-' + Math.round(dmg), '#ff9f9f', 12);
    if (this.hp <= 0) {
      this.alive = false; this.respawnT = CFG.towers.nurse.respawn; this.target = null; this.group.visible = false;
      FX.pages(this.pos.x, this.pos.y + 1.5, this.pos.z, 12);
    }
  };
  Blocker.prototype.update = function (dt, time) {
    var p = this.pos, c = this.cfg || CFG.towers.nurse;
    if (this.alive && this.stunT > 0) { this.stunT -= dt; if (Math.random() < 0.25) FX.emit({ x: p.x + FX.rnd(-0.5, 0.5), y: p.y + 3, z: p.z + FX.rnd(-0.5, 0.5), vy: 1, life: 0.4, s0: 0.3, s1: 0, color: 0xfff27a }); return; }   // 가재 집게·용오름에 기절
    if (!this.alive) {
      this.respawnT -= dt;
      if (this.respawnT <= 0) { this.alive = true; this.hp = this.maxHp; p.x = this.home.x; p.z = this.home.z; p.y = W.heightAt(p.x, p.z); this.group.visible = true; FX.ring(p.x, p.z, 1.6, 0x7dffb0, 0.4); }
      return;
    }
    var tg = this.target;
    if (tg && (!tg.alive || tg.blocker !== this)) this.target = tg = null;
    if (!tg) {
      var best = null, bd = c.engage * c.engage, es = G.enemies;
      for (var i = 0; i < es.length; i++) {
        var e = es[i];
        if (!e.alive || e.blocker || e.state !== 'walk') continue;
        var dd = d2(e.pos, this.home);
        if (dd < bd) { bd = dd; best = e; }
      }
      // 멀리서 나를 쏘는 물총이에게는 달려가서 붙잡음
      if (!best) for (i = 0; i < es.length; i++) {
        e = es[i];
        if (e.alive && !e.blocker && e.state === 'walk' && e.shootAt === this && d2(e.pos, this.home) < 19 * 19) { best = e; break; }
      }
      if (best) { best.blocker = this; this.blockCount++; this.target = tg = best; }
    }
    var moved = false, gx, gz, stopAt;
    if (tg) { gx = tg.pos.x; gz = tg.pos.z; stopAt = tg.radius + this.radius + 0.6; }
    else { gx = this.home.x; gz = this.home.z; stopAt = 0.25; this.hp = Math.min(this.maxHp, this.hp + this.maxHp * 0.06 * dt); }
    var dx = gx - p.x, dz = gz - p.z, dl = Math.hypot(dx, dz);
    if (dl > stopAt) {
      var st = Math.min(9 * dt, dl - stopAt + 0.01);
      W.tryMove(p, dx / dl * st, dz / dl * st); p.y = W.heightAt(p.x, p.z);
      this.rot = turn(this.rot, Math.atan2(dx, dz), dt * 14); moved = true;
    } else if (tg) {
      this.rot = turn(this.rot, Math.atan2(dx, dz), dt * 14);
      this.atk -= dt;
      if (this.atk <= 0) { this.atk = c.period; this.swing = 0.01; tg.hurt(this.dmg, this); FX.pages(tg.pos.x, tg.pos.y + tg.hitY, tg.pos.z, 3); G.Sfx.play('hit'); }
    } else this.rot = turn(this.rot, this.face, dt * 6);
    if (this.swing > 0) { this.swing += dt * 3.2; if (this.swing >= 1) this.swing = 0; }
    this.moving += ((moved ? 1 : 0) - this.moving) * Math.min(1, dt * 12);
    if (moved) this.walk += dt * 14;
    M.animBiped(this.rig, this.walk, this.moving, this.swing, time + this.idx);
    this.rig.book.visible = true;
    this.group.position.set(p.x, p.y, p.z); this.group.rotation.y = this.rot;
  };
  Blocker.prototype.destroy = function () {
    if (this.target && this.target.blocker === this) { this.target.blocker = null; }
    this.alive = false;
    G.scene.remove(this.group);
    var i = G.blockers.indexOf(this); if (i >= 0) G.blockers.splice(i, 1);
  };

  // ============================================================ Q 로 불러온 학우 (시간이 지나거나 쓰러지면 돌아감)
  var helperSeed = 1;
  function Helper(home, face, idx) {
    this.home = home; this.face = face; this.life = CFG.skills.q.time;
    Blocker.call(this, { seed: 100 + helperSeed++, pos: { x: home.x, y: W.heightAt(home.x, home.z), z: home.z }, level: 0, jacket: 0x1d3f8f }, idx);
    this.rot = face;
    FX.ring(home.x, home.z, 1.8, 0x7dffb0, 0.5);
    FX.burst(home.x, this.pos.y + 0.4, home.z, 10, { sp0: 1, sp1: 4, up0: 1, up1: 5, s0: 0.5, color: [0x7dffb0, 0xffffff], a: 0.8, life0: 0.3, life1: 0.7 });
  }
  Helper.prototype = Object.create(Blocker.prototype);
  Helper.prototype.cfg = CFG.skills.q;
  Helper.prototype.isHelper = true;
  Helper.prototype.applyLevel = function () { this.maxHp = this.hp = this.cfg.hp; this.dmg = this.cfg.damage; this.group.scale.setScalar(1.08); };
  Helper.prototype.setHome = function () {};                  // 불러온 자리를 지킴
  Helper.prototype.update = function (dt, time) {
    this.life -= dt;
    if (this.life <= 0 || !this.alive) {
      if (this.alive) FX.pages(this.pos.x, this.pos.y + 1.5, this.pos.z, 10);
      this.destroy();
      return;
    }
    Blocker.prototype.update.call(this, dt, time);
  };

  // ============================================================ 타워 = 단과대 임시 진지 (../common/camps.js)
  G.Tower = window.KNU_CAMPS.makeTower(G, Blocker);
})(window.CH1);
