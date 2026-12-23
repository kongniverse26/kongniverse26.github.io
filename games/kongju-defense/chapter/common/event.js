// 공주대 디펜스 — 우리 팀 이벤트 (7개 챕터 공용)
//   1) 챕터 지원군: 챕터마다 지키는 건물에서 우리 편이 나와 도와줌 (정해진 웨이브에 저절로)
//   2) 학생회 지원 카드: 몇 웨이브마다 세 장 가운데 한 장을 고름 — 어느 진지를 키울지 정하게 됨
//   3) 개발자 모드(?dev=1): 웨이브 넘기기 · 코인 받기 (뒤쪽 웨이브를 빨리 시험하려고)
// 쓰는 법: 챕터 index.html 에서 stage.js 보다 먼저 읽음. stage.js 가 KNU_EVENT.init(G) · KNU_EVENT.onWave(n) 을 부름.
//          홈화면의 📖 도감도 이 파일의 E.CHAPTERS · E.CARDS 를 읽음 (그래서 맨 위 자료는 게임 없이도 읽힘).
// 수치를 바꾸려면: 아래 E.CHAPTERS(언제 · 얼마나) · E.CARD_WAVES(카드가 나오는 웨이브) · E.CARDS(카드 효과) 만 고치면 됨.
(function () {
  'use strict';
  var E = window.KNU_EVENT = {};

  // ============================================================ 챕터 지원군
  // waves: 나오는 웨이브 · at: 웨이브가 시작되고 몇 초 뒤 · kind: 아래 FIRE 의 종류 · 나머지는 종류마다의 수치
  E.CHAPTERS = {
    1: { icon: '📢', name: '총장님의 격려 방송', kind: 'cheer', waves: [4, 8], at: 6, time: 12, haste: 1.6,
         line: '공주대 학우 여러분, 조금만 더 힘냅시다!',
         brief: '12초 동안 모든 진지가 1.6배 빨리 공격하고 크눙이 체력이 찹니다.',
         desc: '대학본부 스피커에서 총장님의 방송이 울려 퍼져요. 12초 동안 모든 진지가 1.6배 빠르게 공격하고, 크눙이의 체력이 모두 찹니다.' },
    2: { icon: '🤫', name: '사서 선생님의 "쉿!"', kind: 'hush', waves: [5, 10, 14], at: 15, stun: 3.5, slow: 0.7, slowTime: 5,
         line: '도서관에서는… 쉿!!',
         brief: '모든 적이 3.5초 멈추고 5초 동안 느려져요.',
         desc: '중앙도서관 사서 선생님의 한마디에 지도 위의 모든 적이 3.5초 동안 얼어붙고(보스는 1.2초), 그 뒤 5초 동안 느려져요.' },
    3: { icon: '🏃', name: '운동부 돌격', kind: 'squad', waves: [6, 12, 17], at: 9, n: 5, time: 22,
         line: '체육관은 우리가 지킨다! 돌격—!',
         brief: '학우 5명이 22초 동안 앞선 적을 가로막아요.',
         desc: '문화체육관에서 운동부 학우 5명이 달려 나와, 가장 앞서 온 적 무리를 22초 동안 가로막고 싸워요.' },
    4: { icon: '👨‍🏫', name: '교수님 등장', kind: 'prof', waves: [5, 10, 15, 19], at: 5, time: 28,
         line: '자, 쪽지 시험 봅니다!',
         brief: '교수님이 28초 동안 과제 뭉치를 던지고 모든 적을 느리게 해요.',
         desc: '인문사회관에서 교수님이 걸어 나와 28초 동안 과제 뭉치를 던져요(둘레 피해 + 느려짐). 나오자마자 「쪽지 시험」으로 모든 적을 6초 동안 느리게 합니다.' },
    5: { icon: '🚑', name: '간호학과 응급 출동', kind: 'medic', waves: [6, 12, 18], at: 16, heal: 3,
         line: '다친 사람 어디 있어요? 금방 갑니다!',
         brief: '쓰러진 학우와 크눙이를 일으키고 묶인 진지를 풀고 건물 체력 +3.',
         desc: '간호학과 학우들이 뛰어나와 쓰러진 크눙이와 길막 학우를 모두 일으키고, 묶이거나 사라진 진지를 되돌리고, 건물 체력을 3 채워 줘요.' },
    6: { icon: '🌩️', name: '실험실 번개 폭주', kind: 'storm', waves: [5, 10, 15, 19], at: 14, n: 10, hit: 0.6, boss: 0.05,
         line: '실험 장치 출력 최대로—!',
         brief: '건물에 가까이 온 적 10마리에게 번개가 떨어져요.',
         desc: '자연과학관 옥상의 실험 장치가 폭주해, 건물에 가장 가까이 온 적 10마리에게 번개가 떨어져요 (보통 적은 체력의 60%, 보스는 5%).' },
    7: { icon: '🎓', name: '교수님과 학우 총출동', kind: 'prof', waves: [4, 9, 14], at: 5, time: 28, final: 0.6, n: 6, haste: 1.4,
         line: '제자들을 두고 볼 수는 없지요.',
         brief: '교수님이 과제 뭉치를 던지고, 엄마곰이 약해지면 학우 6명과 총출동해요.',
         desc: '사범대 교수님이 걸어 나와 과제 뭉치를 던져요. 마지막 웨이브에 엄마곰의 체력이 60% 아래로 내려가면 교수님과 학우 6명이 모두 나와 함께 싸우고, 모든 진지가 1.4배 빠르게 공격합니다.' },
  };

  // ============================================================ 학생회 지원 카드
  // 웨이브가 끝날 때(웨이브 수마다 아래 번호) 세 장을 보여 주고 한 장을 고름. 단과대 카드는 여러 번 나올 수 있고(겹쳐짐), 나머지는 한 번만.
  E.CARD_WAVES = { 10: [2, 5, 8], 15: [3, 6, 9, 12], 20: [3, 7, 11, 15, 18] };
  var COL = { edu: ['🖍️', '사범대 특강'], hum: ['📢', '인사대 토론 대회'], sci: ['⚡', '자과대 연구비'], art: ['🎨', '예대 전시회'], nurse: ['🩹', '간보대 실습'] };
  E.CARDS = [];
  Object.keys(COL).forEach(function (t) {
    var K = window.KNU_CAMPS, nm = K ? K.towers[t].short : t;
    E.CARDS.push({ id: t, icon: COL[t][0], name: COL[t][1], many: true,
      desc: t === 'nurse' ? '간보대 학우의 체력 · 공격력 · 치료 +25%' : nm + ' 진지의 공격력 +25% (지금 있는 진지와 앞으로 세울 진지 모두)',
      apply: function (G) { scale(G, [t], t === 'nurse' ? ['damage', 'hp', 'heal'] : ['damage', 'dot'], 1.25, 0, 4); } });
  });
  E.CARDS.push(
    { id: 'rookie', icon: '🌱', name: '새내기 응원단', desc: '레벨 1 · 2 진지의 공격력 +40% — 여러 곳에 넓게 세울 때 좋아요', minCap: 3, maxCap: 9,
      apply: function (G) { scale(G, null, ['damage', 'dot'], 1.4, 0, 1); } },
    { id: 'elite', icon: '🏆', name: '정예 학과', desc: '레벨 5 진지의 공격력 +22% — 몇 곳을 끝까지 키울 때 좋아요', minCap: 5,
      apply: function (G) { scale(G, null, ['damage', 'dot'], 1.22, 4, 4); } },
    { id: 'range', icon: '🔭', name: '망루 세우기', desc: '모든 진지의 사거리 +10%',
      apply: function (G) { scale(G, null, ['range', 'healRange'], 1.1, 0, 4, true); } },
    { id: 'sale', icon: '🧾', name: '학생회 공동구매', desc: '모든 진지의 강화 비용 −12% (건설 비용은 그대로)', minCap: 3,
      apply: function (G) { scale(G, null, ['cost'], 0.88, 1, 4, false, 5); } },
    { id: 'coin', icon: '💰', name: '동문회 후원금', desc: '코인을 바로 받아요',
      apply: function (G) { var n = E.gift(G); G.state.gold += n; return '코인 +' + n; } },
    { id: 'wall', icon: '🏛', name: '결계 보수', desc: '지키는 건물의 체력 +6 (최대 체력도 늘어남)',
      apply: function (G) { G.CFG.hqHp += 6; G.state.hqHp += 6; } },
    { id: 'hero', icon: '🐻', name: '크눙이 보약', desc: '크눙이의 공격력 +35% · 최대 체력 +35%',
      apply: function (G) { var p = G.player; G.CFG.player.damage = Math.round(G.CFG.player.damage * 1.35); p.maxHp = Math.round(p.maxHp * 1.35); p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.35); } },
    { id: 'cram', icon: '⏱', name: '벼락치기 특훈', desc: '크눙이 스킬 두 개의 다시 쓰는 시간 −30%',
      apply: function (G) { ['q', 'w'].forEach(function (k) { var s = G.CFG.skills[k]; if (s && s.cd) s.cd = Math.round(s.cd * 7) / 10; }); } },
    { id: 'charm', icon: '🧿', name: '방수 부적', desc: '보스에게 진지가 묶이거나 사라지는 시간이 절반으로',
      apply: function (G) { G.buff.resist = 0.5; } }
  );
  // 진지 수치 키우기: types(없으면 모두)의 keys 를 레벨 l0~l1(0부터)에서 f 배. frac 이면 소수 한 자리, step 이면 그 단위로 맞춤
  function scale(G, types, keys, f, l0, l1, frac, step) {
    var K = window.KNU_CAMPS;
    function fix(v) { v *= f; return step ? Math.max(step, Math.round(v / step) * step) : frac ? Math.round(v * 10) / 10 : Math.max(1, Math.round(v)); }
    (types || K.TYPES).forEach(function (t) {
      keys.forEach(function (k) {
        var a = K.towers[t][k], l;
        if (Array.isArray(a)) for (l = l0; l <= l1; l++) a[l] = fix(a[l]);
        ['A', 'B'].forEach(function (b) {
          var o = K.branches[t][b][k];
          if (Array.isArray(o)) for (l = Math.max(3, l0); l <= l1; l++) o[l - 3] = fix(o[l - 3]);
        });
      });
    });
    G.towers.forEach(function (t) {                           // 이미 서 있는 진지에도 바로
      t.cfg = t.branch ? K.config(t.type, t.branch) : K.towers[t.type];
      (t.units || []).forEach(function (u) { if (u.applyLevel) u.applyLevel(false); });
    });
  }
  // 후원금: 이 챕터에서 웨이브를 막을 때마다 받는 코인을 모두 더한 것의 1/5
  E.gift = function (G) {
    var s = 0, i;
    for (i = 1; i <= G.CFG.waves.length; i++) s += G.CFG.waveBonus(i);
    return Math.max(80, Math.round(s * 0.2 / 10) * 10);
  };
  // 게임 시작 창에 넣는 글 (stage.js)
  E.menuText = function () {
    var F = window.KNU_FOES, ev = E.CHAPTERS[(F && F.chapter) || 0];
    if (!ev) return '';
    return '<br><strong style="color:#8affb5">' + ev.icon + ' 이번 챕터의 지원군 — ' + ev.name + '</strong> (웨이브 ' + ev.waves.join(' · ') + '): ' + ev.desc +
      '<br><strong style="color:#8affb5">🎁 학생회 지원 카드</strong> — 몇 웨이브마다 세 장 가운데 한 장을 골라요. 어느 진지를 키울지 정해 보세요.';
  };

  // ============================================================ 여기부터 게임 안
  var G = null, CFG, W, FX, M, K, F, ev = null, ch = 0, dev = false, rnd = function (a, b) { return a + Math.random() * (b - a); };
  var pend = null, fired = {}, finalDone = false, hasteT = 0, cardWaves = [], offered = {}, cardPend = 0, taken = [], cardEl = null, cardOpen = null, pausedByCard = false;
  try { dev = false; } catch (e) {}
  function stage() { return window.KNU_STAGE || {}; }
  function show() { return window.KNU_SHOW || {}; }
  function say(who, text, kind) { try { if (window.KNU_TALK && who) window.KNU_TALK.say(who, text, kind || 'ally', { force: true, dur: 3.2 }); } catch (e) {} }
  function d2(a, b) { var x = a.x - b.x, z = a.z - b.z; return x * x + z * z; }
  function foes() { return G.enemies.filter(function (e) { return e.alive && e.state !== 'emerge'; }); }
  function front(n) { return foes().sort(function (a, b) { return a.remain() - b.remain(); }).slice(0, n || 1); }
  // 그 웨이브의 보통 적 한 마리의 체력 (지원군의 세기를 여기에 맞춤 → 어느 챕터 · 어느 웨이브에서도 비슷하게 쓸모 있음)
  function refHp(n) {
    var w = CFG.waves[Math.max(1, Math.min(CFG.waves.length, n)) - 1], s = 0, c = 0;
    w.groups.forEach(function (g) { var st = CFG.enemies[g[0]]; if (!st || st.boss) return; s += st.hp * (g[5] || w.mul || 1) * g[1]; c += g[1]; });
    return c ? s / c : 200;
  }
  function hqSpot(out, side) {                                 // 건물 현관 앞 (크눙이가 처음 서는 곳에서 바깥으로 out, 옆으로 side m)
    var s = (G.player && G.player.spawn) || W.goal0, o = out || 0, d = side || 0, dx = s.x - W.door.x, dz = s.z - W.door.z, l = Math.hypot(dx, dz) || 1;
    return W.nearestWalkable(s.x + dx / l * o - dz / l * d, s.z + dz / l * o + dx / l * d, 6) || { x: s.x, z: s.z };
  }
  function announce(o, extra) {
    G.banner(o.icon + ' ' + o.name + '!' + (extra ? ' ' + extra : ''), 'good', 4);
    if (show().cutin) show().cutin(o.icon, o.name, '#7dffb0');
    if (show().flash) show().flash('#bfffe0', 0.35, 0.7);
    G.Sfx.play('win');
    if (stage().dex) stage().dex('e', ch);
  }
  function hasteFor(mul, sec) { G.buff.haste = Math.max(G.buff.haste || 1, mul); hasteT = Math.max(hasteT, sec); }

  // ------------------------------------------------------------ 지원 나온 학우 (운동부 · 총출동) — 길막 학우와 같은 틀
  var Ally = null, allySeed = 500;
  function makeAlly() {
    var Blocker = G.Tower.Blocker;
    Ally = function (home, face, idx, o) {
      this.home = home; this.face = face; this.life = o.time; this.o = o;
      this.cfg = { engage: 11, period: 0.6, mag: 0.2, respawn: 99 };
      Blocker.call(this, { seed: allySeed++, pos: { x: home.x, y: W.heightAt(home.x, home.z), z: home.z }, level: 0, jacket: o.jacket || 0xd83a3a }, idx);
      this.rot = face;
      FX.ring(home.x, home.z, 2, 0x7dffb0, 0.5);
      FX.burst(home.x, this.pos.y + 0.4, home.z, 12, { sp0: 1, sp1: 5, up0: 1, up1: 6, s0: 0.5, color: [0x7dffb0, 0xffffff, 0xffd75a], a: 0.85, life0: 0.3, life1: 0.8 });
    };
    Ally.prototype = Object.create(Blocker.prototype);
    Ally.prototype.isHelper = true;
    Ally.prototype.applyLevel = function () { this.maxHp = this.hp = this.o.hp; this.dmg = this.o.damage; this.group.scale.setScalar(1.2); };
    Ally.prototype.setHome = function () {};
    Ally.prototype.update = function (dt, time) {
      this.life -= dt;
      if (this.life <= 0 || !this.alive) { if (this.alive) FX.pages(this.pos.x, this.pos.y + 1.5, this.pos.z, 10); this.destroy(); return; }
      Blocker.prototype.update.call(this, dt, time);
    };
  }
  function squad(n, time, at, jacket) {
    if (!Ally) makeAlly();
    var ref = refHp(Math.max(1, G.state.wave)), list = [];
    for (var i = 0; i < n; i++) {
      var a = i / n * Math.PI * 2, r = n > 1 ? 2.8 : 0, p = W.nearestWalkable(at.x + Math.cos(a) * r, at.z + Math.sin(a) * r, 5) || at;
      list.push(new Ally({ x: p.x, z: p.z }, a, i, { time: time, hp: Math.round(ref * 3.2 + 200), damage: Math.round(ref * 0.2 + 8), jacket: jacket }));
    }
    return list;
  }

  // ------------------------------------------------------------ 교수님: 현관에서 걸어 나와 과제 뭉치를 던짐 (적이 때릴 수 없음)
  function professor(time, line) {
    var rig = M.professor(77), g = rig.group, door = W.door, to = hqSpot(1, 5), y0 = W.heightAt(door.x, door.z);
    var me = { dead: false, pos: { x: door.x, y: y0, z: door.z }, hitY: 2, barY: 4.2, alive: true, t: 0, cd: 1.2, walk: 0, swing: 0, rot: Math.atan2(to.x - door.x, to.z - door.z), leaving: false };
    var ref = refHp(Math.max(1, G.state.wave)), dmg = Math.round(ref * 0.34 + 12), RANGE = 38;
    g.position.set(door.x, y0, door.z); G.scene.add(g);
    function gone() { me.dead = true; me.alive = false; me.removed = true; G.scene.remove(g); }
    me.update = function (dt) {
      var p = me.pos, goal = me.leaving ? door : to, dx = goal.x - p.x, dz = goal.z - p.z, dl = Math.hypot(dx, dz), moving = 0;
      me.t += dt;
      if (dl > 0.4) {                                           // 걸어감
        var st = Math.min(5.5 * dt, dl); p.x += dx / dl * st; p.z += dz / dl * st; p.y = W.heightAt(p.x, p.z);
        me.rot = G.util.turn(me.rot, Math.atan2(dx, dz), dt * 10); me.walk += dt * 11; moving = 1;
      } else if (me.leaving) { FX.pages(p.x, p.y + 1.5, p.z, 12); gone(); return; }
      else {
        if (!me.arrived) {                                      // 도착: 쪽지 시험
          me.arrived = true;
          say(me, line, 'ally');
          foes().forEach(function (e) { K.slow(e, 0.5, 6); FX.text(e.pos.x, e.pos.y + e.hitY + 1.5, e.pos.z, '쪽지 시험!', '#ffe27a', 13); });
          FX.ring(p.x, p.z, 26, 0xffe27a, 0.9); G.shake(0.4);
        }
        me.cd -= dt;
        var tg = null, best = 1e9;
        G.enemies.forEach(function (e) { if (!e.alive || e.state === 'emerge' || d2(e.pos, p) > RANGE * RANGE) return; var r = e.remain(); if (r < best) { best = r; tg = e; } });
        if (tg) {
          me.rot = G.util.turn(me.rot, Math.atan2(tg.pos.x - p.x, tg.pos.z - p.z), dt * 10);
          if (me.cd <= 0) {
            me.cd = 1.05; me.swing = 0.01;
            var pj = new G.Projectile({ kind: 'lob', x: p.x, y: p.y + 3.2, z: p.z, ex: tg.pos.x, ez: tg.pos.z, T: 0.75, arc: 5, dmg: dmg, radius: 4.6, mesh: M.homework() });
            pj.mag = 0.5;
            var boom = pj.explode;
            pj.explode = function () {
              boom.call(this);
              var q = { x: this.ex, z: this.ez };
              G.enemies.forEach(function (e) { if (e.alive && d2(e.pos, q) < 5.2 * 5.2) K.slow(e, 0.65, 2.5); });
            };
            G.projectiles.push(pj);
          }
        }
      }
      if (me.swing > 0) { me.swing += dt * 3; if (me.swing >= 1) me.swing = 0; }
      M.animBiped(rig, me.walk, moving, me.swing, me.t);
      g.position.set(p.x, p.y, p.z); g.rotation.y = me.rot;
      if (!me.leaving && me.t >= time) { me.leaving = true; say(me, '오늘 수업은 여기까지!', 'ally'); }
    };
    G.projectiles.push(me);
    return me;
  }

  // ------------------------------------------------------------ 종류마다 하는 일
  var FIRE = {
    cheer: function (o) {
      announce(o, '모든 진지가 ' + o.time + '초 동안 빠르게 공격해요');
      hasteFor(o.haste, o.time);
      var p = G.player; if (p.alive) { p.hp = p.maxHp; FX.ring(p.pos.x, p.pos.z, 4, 0x7dffb0, 0.6); }
      FX.ring(W.goal0.x, W.goal0.z, 40, 0xffe27a, 1.2);
      G.towers.forEach(function (t) { FX.ring(t.pos.x, t.pos.z, 5, 0xffe27a, 0.6); say(t, ['힘내자!', '할 수 있다!', '공주대 파이팅!'][Math.floor(Math.random() * 3)], 'camp'); });
      say(p, o.line, 'ally');
    },
    hush: function (o) {
      var list = foes();
      announce(o, '적 ' + list.length + '마리가 얼어붙었어요');
      list.forEach(function (e) {
        e.stun = Math.max(e.stun || 0, e.cfg.boss ? 1.2 : o.stun); K.slow(e, o.slow, o.stun + o.slowTime);
        FX.text(e.pos.x, e.pos.y + e.hitY + 1.5, e.pos.z, '쉿!', '#bfe4ff', 15);
        FX.ring(e.pos.x, e.pos.z, e.radius + 1.5, 0xbfe4ff, 0.5);
      });
      FX.ring(W.goal0.x, W.goal0.z, 60, 0xbfe4ff, 1.4); G.shake(0.5);
      say(G.player, o.line, 'ally');
    },
    squad: function (o) {
      var f = front(1)[0], at = f ? (W.nearestWalkable(f.pos.x, f.pos.z, 6) || hqSpot(4)) : hqSpot(4);
      announce(o, '학우 ' + o.n + '명이 ' + o.time + '초 동안 함께 싸워요');
      var list = squad(o.n, o.time, at, 0xd83a3a);
      say(list[0], o.line, 'ally');
    },
    prof: function (o) {
      announce(o, '쪽지 시험으로 모든 적이 느려져요');
      professor(o.time, o.line);
    },
    medic: function (o) {
      var p = G.player, n = 0;
      if (!p.alive) { p.respawnT = 0; n++; } else p.hp = p.maxHp;
      G.blockers.forEach(function (u) {
        if (u.isHelper) return;
        if (!u.alive) { u.respawnT = 0; n++; } else u.hp = u.maxHp;
        u.stunT = 0; FX.ring(u.pos.x, u.pos.z, 2, 0x7dffb0, 0.5);
      });
      G.towers.forEach(function (t) { if (t.offT > 0) { t.restore(); n++; } FX.text(t.pos.x, t.pos.y + 7, t.pos.z, '+', '#7dffb0', 20); });
      var hp = Math.min(CFG.hqHp, G.state.hqHp + o.heal), add = hp - G.state.hqHp; G.state.hqHp = hp;
      announce(o, '모두 치료했어요' + (add > 0 ? ' · 건물 체력 +' + add : ''));
      FX.ring(W.goal0.x, W.goal0.z, 45, 0x7dffb0, 1.2);
      FX.burst(W.goal0.x, W.heightAt(W.goal0.x, W.goal0.z) + 2, W.goal0.z, 40, { sp0: 2, sp1: 10, up0: 4, up1: 14, s0: 0.8, s1: 0, color: [0x7dffb0, 0xffffff], a: 0.85, grav: -6, life0: 0.5, life1: 1.3 });
      say(p, o.line, 'ally');
    },
    storm: function (o) {
      var list = front(o.n);
      announce(o, '번개 ' + list.length + '줄기가 떨어져요');
      say(G.player, o.line, 'ally');
      list.forEach(function (e, i) {
        after(0.15 + i * 0.22, function () {
          if (!e.alive) { e = front(1)[0]; if (!e) return; }
          if (show().bolt) show().bolt(e.pos.x, e.pos.z, { h: 46, r: 0.6 });
          FX.ring(e.pos.x, e.pos.z, e.radius + 3, 0xffe45a, 0.4);
          e.hurt(Math.max(30, e.maxHp * (e.cfg.boss ? o.boss : o.hit)), { mag: 1, pierce: 1 });
          if (e.alive) e.stun = Math.max(e.stun || 0, e.cfg.boss ? 0.4 : 1.2);
          G.Sfx.play('big'); G.shake(0.35);
        });
      });
      if (show().flash) show().flash('#fff7b0', 0.5, 0.6);
    },
  };
  function after(sec, fn) { G.projectiles.push({ dead: false, t: sec, update: function (dt) { this.t -= dt; if (this.t <= 0 && !this.dead) { this.dead = true; fn(); } } }); }
  function allOut() {                                          // 챕터 7 마지막: 엄마곰 앞에 모두 나옴
    var o = ev, boss = G.enemies.filter(function (e) { return e.alive && e.cfg.final; })[0];
    G.banner('🎓 교수님과 학우들이 모두 나왔어요! 끝까지 함께 지켜요', 'good', 5);
    if (show().cutin) show().cutin('🎓', '사범대 총출동', '#7dffb0');
    if (show().flash) show().flash('#bfffe0', 0.5, 0.9);
    G.Sfx.play('win');
    professor(40, '우리 학생들은 내가 지킵니다!');
    var at = boss ? (W.nearestWalkable(boss.pos.x, boss.pos.z, 8) || hqSpot(5)) : hqSpot(5);
    var list = squad(o.n, 30, at, 0x1d3f8f);
    say(list[0], '크눙아, 우리도 왔어!', 'ally');
    hasteFor(o.haste, 20);
    if (stage().dex) stage().dex('e', ch);
  }

  // ------------------------------------------------------------ 게임 시간에 맞춰 도는 것 (game.js 가 발사체와 함께 돌림)
  var ticker = { dead: false, update: function (dt) {
    var st = G.state;
    if (hasteT > 0) {
      hasteT -= dt;
      if (hasteT <= 0) { G.buff.haste = 1; G.banner('격려의 기운이 가라앉았어요', 'wave', 2); }
      else G.towers.forEach(function (t) { if (Math.random() < dt * 5 && !(t.offT > 0)) FX.emit({ x: t.pos.x + rnd(-2.5, 2.5), y: t.pos.y + rnd(1, 7), z: t.pos.z + rnd(-2.5, 2.5), vy: 4, life: 0.6, s0: 0.45, s1: 0, color: 0xffe27a, a: 0.9 }); });
    }
    if (pend && st.phase === 'wave') {
      pend.t -= dt;
      // 적이 아직 안 보이면 조금 기다림 (얼릴 적 · 번개 맞을 적이 있어야 하니까). 너무 오래는 안 기다림
      if (pend.t <= 0 && (foes().length >= pend.need || pend.t < -12 || !st.queue.length)) { var o = pend.o; pend = null; if (foes().length || o.kind === 'cheer' || o.kind === 'medic' || o.kind === 'prof') FIRE[o.kind](o); }
    }
    if (ev && ev.final && !finalDone && st.wave === CFG.waves.length) {
      for (var i = 0; i < G.enemies.length; i++) { var e = G.enemies[i]; if (e.alive && e.cfg.final && e.hp < e.maxHp * ev.final) { finalDone = true; allOut(); break; } }
    }
    // 지원 카드: 카드가 나오는 웨이브를 막아 냈으면 (준비 시간이 되었거나, 시간이 다 되어 다음 웨이브가 겹쳐 왔으면)
    for (var k = 0; k < cardWaves.length; k++) {
      var w = cardWaves[k];
      if (!offered[w] && (st.wave > w || (st.wave === w && st.phase === 'prep'))) { offered[w] = true; cardPend++; }
    }
    if (cardPend && stage().quiet) { cardPend--; take(draw()[0], true); }      // 자동 플레이 점검: 첫 장을 그냥 고름
  } };

  E.onWave = function (n) {
    if (!G || !ev) return;
    if (ev.waves.indexOf(n) >= 0 && !fired[n]) {
      fired[n] = true;
      pend = { o: ev, t: ev.at, need: ev.kind === 'hush' || ev.kind === 'storm' ? 4 : ev.kind === 'squad' ? 1 : 0 };
    }
  };

  // ------------------------------------------------------------ 지원 카드 고르기
  function draw() {
    var cap = F.CAP[ch] || 5, pool = E.CARDS.filter(function (c) {
      if (!c.many && taken.indexOf(c.id) >= 0) return false;
      if (c.minCap && cap < c.minCap) return false;
      if (c.maxCap && cap > c.maxCap) return false;
      return true;
    }), out = [], col = 0, many = pool.filter(function (c) { return c.many; });
    // 첫 장은 늘 단과대 카드 (어느 진지를 키울지 고민하게) · 단과대 카드는 한 번에 두 장까지
    if (many.length) { var first = many[Math.floor(Math.random() * many.length)]; pool.splice(pool.indexOf(first), 1); out.push(first); col = 1; }
    while (out.length < 3 && pool.length) {
      var c = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
      if (c.many) { if (col >= 2) continue; col++; }
      out.push(c);
    }
    return out;
  }
  function take(c, quiet) {
    if (!c) return;
    var msg = c.apply(G);
    taken.push(c.id);
    if (stage().dex) stage().dex('c');
    if (quiet) return;
    G.banner('🎁 ' + c.name + ' — ' + (msg || c.desc), 'good', 4);
    G.Sfx.play('coin');
    drawTaken();
  }
  function css() {
    var s = document.createElement('style');
    s.textContent =
      '#ecard{position:fixed;inset:0;z-index:40;display:none;flex-direction:column;align-items:center;justify-content:center;background:rgba(4,10,24,.72)}' +
      '#ecard h2{margin:0 0 4px;font-size:30px;color:#8affb5;text-shadow:0 2px 6px #000}#ecard p{margin:0 0 18px;font-size:14.5px;opacity:.9}' +
      '#ecard .row{display:flex;gap:16px;flex-wrap:wrap;justify-content:center}' +
      '#ecard button{position:relative;width:228px;min-height:228px;padding:22px 16px 16px;border-radius:16px;border:2px solid rgba(160,190,255,.5);background:linear-gradient(#24427f,#101f44);color:#fff;font-family:inherit;text-align:center;transition:transform .12s,border-color .12s}' +
      '#ecard button:hover{transform:translateY(-6px);border-color:#ffd75a;box-shadow:0 10px 30px rgba(255,215,90,.35)}' +
      '#ecard .ic{display:block;font-size:54px;line-height:1.1}#ecard .nm{display:block;margin:10px 0 8px;font-size:19px;font-weight:800;color:#ffd75a}' +
      '#ecard .ds{display:block;font-size:13.5px;line-height:1.55;opacity:.95}#ecard .ky{position:absolute;top:8px;left:10px;font-size:12px;font-weight:800;background:rgba(0,0,0,.5);border-radius:5px;padding:1px 7px}' +
      '#ecard .have{display:block;margin-top:8px;font-size:12px;color:#8affb5;font-weight:800}' +
      '#etaken{position:fixed;left:12px;top:100px;max-width:232px;display:flex;flex-wrap:wrap;gap:4px;z-index:5}' +
      '#etaken span{padding:3px 7px;border-radius:8px;font-size:13px;font-weight:800;background:rgba(9,20,44,.82);border:1px solid rgba(125,255,176,.45);cursor:default}' +
      '#edev{position:fixed;left:12px;top:190px;z-index:25;flex-wrap:wrap;max-width:300px;display:flex;align-items:center;gap:5px;padding:6px 8px;border-radius:10px;font-size:12.5px;font-weight:800;color:#fff;background:rgba(90,20,110,.88);border:1px solid #e59bff}' +
      '#edev select,#edev button{font:inherit;color:#fff;background:rgba(0,0,0,.45);border:1px solid rgba(255,255,255,.35);border-radius:7px;padding:4px 8px;cursor:pointer}' +
      '#edev button:hover{background:rgba(255,255,255,.2)}';
    document.head.appendChild(s);
  }
  function drawTaken() {
    var el = document.getElementById('etaken'), n = {}, order = [];
    if (!el) { el = document.createElement('div'); el.id = 'etaken'; document.body.appendChild(el); }
    taken.forEach(function (id) { if (!n[id]) order.push(id); n[id] = (n[id] || 0) + 1; });
    el.innerHTML = order.map(function (id) {
      var c = E.CARDS.filter(function (x) { return x.id === id; })[0];
      return '<span title="' + c.name + ' — ' + c.desc + '">' + c.icon + (n[id] > 1 ? ' ×' + n[id] : '') + '</span>';
    }).join('');
  }
  function openCards() {
    var list = draw(), st = G.state;
    if (!list.length) return;
    if (!cardEl) { cardEl = document.createElement('div'); cardEl.id = 'ecard'; document.body.appendChild(cardEl); }
    cardOpen = list;
    cardEl.innerHTML = '<h2>🎁 학생회 지원 카드</h2><p>한 장을 고르세요 — 고른 효과는 이 챕터가 끝날 때까지 이어집니다 (숫자 1 · 2 · 3)</p><div class="row">' + list.map(function (c, i) {
      var have = taken.filter(function (id) { return id === c.id; }).length;
      return '<button data-i="' + i + '"><span class="ky">' + (i + 1) + '</span><span class="ic">' + c.icon + '</span><span class="nm">' + c.name + '</span><span class="ds">' +
        (c.id === 'coin' ? '코인 +' + E.gift(G) + ' · 고르면 바로 받아요' : c.desc) + '</span>' + (have ? '<span class="have">이미 ' + have + '장 골랐어요 (더 세짐)</span>' : '') + '</button>';
    }).join('') + '</div>';
    cardEl.style.display = 'flex';
    if (!st.paused) { st.paused = true; pausedByCard = true; }
    G.Sfx.play('coin');
  }
  function pickCard(i) {
    var c = cardOpen && cardOpen[i];
    if (!c) return;
    cardOpen = null; cardEl.style.display = 'none';
    if (pausedByCard) { pausedByCard = false; if (!(stage().introOpen && stage().introOpen())) G.state.paused = false; }
    take(c);
  }
  E.cardOpen = function () { return !!cardOpen; };

  // ------------------------------------------------------------ 개발자 모드: 웨이브 넘기기 · 코인 받기
  // n 번 웨이브를 바로 앞둔 준비 시간으로 감. 건너뛴 웨이브에서 벌었을 코인(처치 + 막아 낸 보상)을 함께 줌 → 뒤쪽 웨이브를 그럴듯한 살림으로 시험
  E.jump = function (n) {
    var st = G.state, NW = CFG.waves.length, gain = 0, w, from = st.wave + (st.phase === 'wave' ? 0 : 1);
    n = Math.max(1, Math.min(NW, Math.round(n)));
    if (st.phase !== 'prep' && st.phase !== 'wave') return;
    for (w = Math.max(1, from); w < n; w++) {
      var wv = CFG.waves[w - 1];
      gain += CFG.waveBonus(w);
      wv.groups.forEach(function (g) { gain += Math.max(1, Math.round(CFG.enemies[g[0]].bounty * (wv.bmul || 1))) * g[1]; });
    }
    G.enemies.forEach(function (e) { e.destroy(); });
    G.enemies.length = 0; st.queue = []; st.warned = false; pend = null;
    st.wave = n - 1; st.gold += gain;
    cardWaves.forEach(function (c) { if (c < n) offered[c] = true; });
    cardPend = 0;
    G.debug.prep(CFG.prepTime);
    G.banner('🛠 웨이브 ' + n + ' 앞으로 넘어왔어요' + (gain ? ' · 코인 +' + gain : ''), 'wave', 3);
    return gain;
  };
  function devBar() {
    var el = document.createElement('div'), NW = CFG.waves.length, i, op = '';
    el.id = 'edev';
    for (i = 1; i <= NW; i++) op += '<option value="' + i + '">웨이브 ' + i + (i === NW ? ' (마지막)' : '') + '</option>';
    el.innerHTML = '🛠 <select title="이 웨이브 앞으로 넘어가기">' + op + '</select><button data-a="go">넘기기</button><button data-a="next" title="지금 웨이브를 끝낸 것으로 하고 다음 웨이브 앞으로 ( ] 키 )">다음 ⏭</button><button data-a="coin">💰 +1000</button><button data-a="card" title="지원 카드 고르기 창 띄우기">🎁</button><button data-a="ev" title="이 챕터의 지원군 바로 부르기">' + (ev ? ev.icon : '🎓') + '</button>';
    document.body.appendChild(el);
    var sel = el.querySelector('select');
    function next() { E.jump(Math.min(NW, G.state.wave + 1)); }
    el.addEventListener('click', function (e) {
      var a = e.target.dataset && e.target.dataset.a;
      if (a === 'go') E.jump(+sel.value);
      else if (a === 'next') next();
      else if (a === 'coin') { G.state.gold += 1000; G.Sfx.play('coin'); }
      else if (a === 'card') cardPend++;
      else if (a === 'ev' && ev) FIRE[ev.kind](ev);
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    });
    el.addEventListener('mousedown', function (e) { e.stopPropagation(); });
    window.addEventListener('keydown', function (e) { if (e.code === 'BracketRight' && !e.repeat && !cardOpen) next(); });
    (function sync() { requestAnimationFrame(sync); var v = String(Math.min(NW, G.state.wave + 1)); if (document.activeElement !== sel && sel.value !== v && sel.dataset.w !== v) { sel.value = v; sel.dataset.w = v; } })();
  }

  E.init = function (g) {
    G = g; CFG = G.CFG; W = G.World; FX = G.FX; M = G.Models; K = window.KNU_CAMPS; F = window.KNU_FOES;
    ch = F.chapter || 1; ev = E.CHAPTERS[ch] || null;
    G.buff = { haste: 1 };
    cardWaves = E.CARD_WAVES[CFG.waves.length] || [];
    css();
    G.projectiles.push(ticker);
    window.addEventListener('keydown', function (e) {           // 카드를 고르는 동안에는 키가 게임으로 안 넘어감
      if (!cardOpen) return;
      e.stopImmediatePropagation(); e.preventDefault();
      if (e.repeat) return;
      var i = ['Digit1', 'Digit2', 'Digit3', 'Numpad1', 'Numpad2', 'Numpad3'].indexOf(e.code);
      if (i >= 0) pickCard(i % 3);
    }, true);
    document.addEventListener('click', function (e) { var b = cardOpen && e.target.closest && e.target.closest('#ecard button'); if (b) pickCard(+b.dataset.i); });
    (function tick() {                                          // 화면 쪽 일: 카드 창 띄우기 (소개 컷 · 등장 컷이 끝난 뒤에)
      requestAnimationFrame(tick);
      var st = G.state;
      if (G.projectiles.indexOf(ticker) < 0 && (st.phase === 'prep' || st.phase === 'wave')) G.projectiles.push(ticker);
      if (!cardPend || cardOpen || stage().quiet) return;
      if ((st.phase !== 'prep' && st.phase !== 'wave') || st.paused || G.editing) return;
      if ((stage().introOpen && stage().introOpen()) || show().cine) return;
      cardPend--; openCards();
    })();
    if (dev) devBar();
  };
})();
