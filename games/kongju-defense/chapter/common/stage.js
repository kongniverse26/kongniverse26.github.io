// 스테이지 공통 화면 — 모든 챕터가 같이 쓰는 파일 (game.js 가 KNU_STAGE.init(G) 로 부름)
//   1) 크눙이 스킬: 홈화면에서 고른 2개를 Q · W 에 연결 (skills.js)
//   2) 보스 피통: 보스가 나오면 화면 위에 큰 체력 막대
//   3) 새 몬스터 소개 컷: 처음 보는 몬스터가 나오는 웨이브가 시작되면 게임을 멈추고 사진과 함께 소개
//   4) 시작 화면 글(웨이브 수 · 스킬 · 레벨 상한), 크눙이 공격 수치
//   5) 건물 · 시설물이 크눙이를 가릴 때만 투명하게 (적 · 진지를 가려도 그대로 둠) · 진지 자리의 나무와 잔해 치우기 (world.js 가 S.faders · S.fade 를 부름)
//   7) 도감에 적기: 이번 판에 나온 몬스터 (홈화면의 📖 도감이 읽음)
//   6) 설정 창(⚙️) · 전체 화면(🖥️ / Enter) · 배경 음악 분위기 (settings.js · music.js)
(function () {
  'use strict';
  var S = window.KNU_STAGE = {}, SK = window.KNU_SKILLS, F = window.KNU_FOES, K = window.KNU_CAMPS;
  var G = null, CFG, FX, sel, slots;
  function $(id) { return document.getElementById(id); }
  function d2(a, b) { var x = a.x - b.x, z = a.z - b.z; return x * x + z * z; }
  S.quiet = false;                       // true 면 소개 컷을 띄우지 않음 (자동 플레이 점검용)

  // ============================================================ 스킬
  var IMPL = {
    // 간식 타임: 회복 + 잠깐 공격 속도 증가
    snack: function (p, s) {
      var pos = p.pos, add = Math.round(p.maxHp * s.heal);
      p.hp = Math.min(p.maxHp, p.hp + add);
      FX.text(pos.x, pos.y + 5, pos.z, '+' + add, '#8dffb0', 17);
      G.blockers.forEach(function (u) {
        if (!u.alive || d2(u.pos, pos) > s.radius * s.radius) return;
        u.hp = Math.min(u.maxHp, u.hp + u.maxHp * s.ally);
        FX.text(u.pos.x, u.pos.y + 4, u.pos.z, '+', '#8dffb0', 15);
      });
      FX.ring(pos.x, pos.z, s.radius, 0xffb0d0, 0.6);
      FX.burst(pos.x, pos.y + 2.5, pos.z, 26, { sp0: 1, sp1: 5, up0: 2, up1: 7, s0: 0.45, s1: 0.05, color: [0xffb0d0, 0xfff2b0, 0x8dffb0], a: 0.9, grav: -4, life0: 0.5, life1: 1.1 });
      FX.text(pos.x, pos.y + 6.5, pos.z, s.name + '!', '#ffb0d0', 19);
      G.projectiles.push({
        dead: false, t: 0,
        update: function (dt) {
          this.t += dt;
          if (p.alive) {
            p.atkCd -= dt * (s.haste - 1);
            if (Math.random() < 0.35) FX.emit({ x: p.pos.x + FX.rnd(-1, 1), y: p.pos.y + FX.rnd(1, 4), z: p.pos.z + FX.rnd(-1, 1), vy: 2.5, life: 0.5, s0: 0.3, s1: 0, color: 0xfff2b0, a: 0.9 });
          }
          if (this.t >= s.time) this.dead = true;
        },
        kill: function () { this.dead = true; },
      });
      G.Sfx.play('coin');
      return true;
    },
    // 전공책 폭탄: 사거리 안에서 체력이 가장 많은 적에게 책 무더기
    books: function (p, s) {
      var pos = p.pos, best = null, bh = -1, THREE = window.THREE, M = G.Models;
      G.enemies.forEach(function (e) {
        if (!e.alive || e.state === 'emerge') return;
        var r = s.range + e.radius;
        if (d2(e.pos, pos) <= r * r && e.hp > bh) { bh = e.hp; best = e; }
      });
      var aim = p.aim ? clampAim(p, p.aim, s.range) : null;     // 키로 쓰면 마우스가 가리키는 곳으로 (사거리 밖이면 사거리 끝)
      if (aim) best = { pos: aim, state: 'aim' };
      if (!best) { FX.text(pos.x, pos.y + 6, pos.z, '사거리 안에 적이 없어요', '#ffb0b0', 14); return false; }
      p.faceTo(best.pos.x, best.pos.z);
      var d = Math.sqrt(d2(best.pos, pos)), T = 0.5 + d / 50, mesh = new THREE.Group();
      for (var i = 0; i < 6; i++) {
        var b = M.book(M.BOOK_COLORS[i % M.BOOK_COLORS.length], 1.15);
        b.position.set(FX.rnd(-0.8, 0.8), FX.rnd(-0.6, 0.6), FX.rnd(-0.8, 0.8)); b.rotation.set(FX.rnd(0, 3), FX.rnd(0, 3), FX.rnd(0, 3));
        mesh.add(b);
      }
      var lead = (best.state === 'walk' && !best.blocker && !(best.stun > 0) && best.h) ? best.cfg.speed * T * 0.8 : 0;
      var pj = new G.Projectile({ kind: 'lob', x: pos.x, y: pos.y + 3.2, z: pos.z, ex: best.pos.x + (lead ? best.h.x * lead : 0), ez: best.pos.z + (lead ? best.h.z * lead : 0),
        T: T, arc: 8 + d * 0.15, dmg: s.damage, radius: s.radius, stun: s.stun, mesh: mesh, spin: 5, big: true });
      pj.mag = s.mag || 0;
      G.projectiles.push(pj);
      FX.text(pos.x, pos.y + 6.5, pos.z, s.name + '!', '#ffd75a', 19);
      G.Sfx.play('throw');
      return true;
    },
    // 휴강 공지: 모든 적이 한동안 느려짐
    notice: function (p, s) {
      var pos = p.pos, n = 0;
      G.enemies.forEach(function (e) {
        if (!e.alive) return;
        K.slow(e, s.slow, s.time); n++;
        FX.text(e.pos.x, e.pos.y + e.barY + 0.6, e.pos.z, e.cfg.slowImmune ? '안 통함' : '휴강…', '#9fd8ff', 13);
      });
      [10, 22, 36].forEach(function (r, i) { FX.ring(pos.x, pos.z, r, 0x9fd8ff, 0.5 + i * 0.2); });
      FX.text(pos.x, pos.y + 6.5, pos.z, '📢 ' + s.name + '!', '#9fd8ff', 20);
      G.banner('📢 오늘 휴강! 모든 적이 ' + s.time + '초 동안 느려집니다', 'good', 2.6);
      G.Sfx.play('horn');
      return true;
    },
  };
  // 마우스가 가리킨 곳을 크눙이에게서 r 안으로 당김
  function clampAim(p, a, r) {
    var dx = a.x - p.pos.x, dz = a.z - p.pos.z, d = Math.hypot(dx, dz), k = d > r ? r / d : 1;
    return { x: p.pos.x + dx * k, y: 0, z: p.pos.z + dz * k };
  }
  function castSlot(p, i, origQ, origW) {
    var id = sel[i], s = slots[i], key = i ? 'cdW' : 'cdQ', ok, keep;
    if (!p.alive || p[key] > 0) return false;
    if (id === 'help') {
      keep = p.cdQ; p.cdQ = 0;
      var at = p.aim ? clampAim(p, p.aim, s.reach || 28) : null, w = at && G.World.nearestWalkable(at.x, at.z, 6), real = p.pos;
      if (w) { p.faceTo(w.x, w.z); p.pos = { x: w.x, y: G.World.heightAt(w.x, w.z), z: w.z }; }   // 마우스가 가리킨 곳에 학우를 부름
      try { ok = origQ.call(p); } finally { p.pos = real; }
      p.cdQ = keep;
    }
    else if (id === 'cram') { keep = p.cdW; p.cdW = 0; p.mag = 1; ok = origW.call(p); delete p.mag; p.cdW = keep; }
    else ok = IMPL[id](p, s);
    if (ok) p[key] = s.cd;
    if (ok && window.KNU_SHOW) window.KNU_SHOW.skill(id, p, s, w ? { x: w.x, z: w.z } : null);   // 화면 번쩍임 · 스킬 이름 띠 · 큰 효과 (../common/show.js)
    return ok;
  }
  S.cd = function (i) { return slots[i].cd; };
  S.radius = function (i) { return slots[i].radius && sel[i] !== 'books' ? slots[i].radius : slots[i].range || 0; };   // 버튼에 마우스를 올리면 보여 줄 범위
  S.tip = function (i) {
    var t = SK.text(sel[i]), s = slots[i];
    return '<b>' + s.icon + ' ' + s.name + ' (' + (i ? 'W' : 'Q') + ')</b> <small style="opacity:.75">' + s.kind + '</small><br>' + t[0] + '<br><i>' + t[1] + '</i>' +
      '<br><small style="opacity:.7">스킬은 홈 화면의 🎒 스킬 에서 바꿀 수 있어요</small>';
  };
  function setupSkills() {
    sel = S.sel = SK.load();
    // 도와줘 · 벼락치기는 entities.js 가 CFG.skills.q / .w 를 그대로 읽으므로 그 자리에 수치를 넣어 둠
    var D = {}, k;
    for (k in SK.defs) D[k] = SK.defs[k];
    for (k in D.help) CFG.skills.q[k] = D.help[k];
    for (k in D.cram) CFG.skills.w[k] = D.cram[k];
    D.help = CFG.skills.q; D.cram = CFG.skills.w;
    slots = S.slots = [D[sel[0]], D[sel[1]]];
    var P = G.Player.prototype, origQ = P.castQ, origW = P.castW;
    P.castQ = function () { return castSlot(this, 0, origQ, origW); };
    P.castW = function () { return castSlot(this, 1, origQ, origW); };
    [['sk-q', 0], ['sk-w', 1]].forEach(function (a) {
      var el = $(a[0]); if (!el) return;
      el.querySelector('.ico').textContent = slots[a[1]].icon;
      el.querySelector('.nm').textContent = slots[a[1]].short;
    });
  }

  // ============================================================ 시작 화면 글 · 크눙이 수치
  function setupText() {
    var nw = CFG.waves.length, cap = K.cap(), menu = $('menu');
    if (menu) {
      var p = menu.querySelector('p');
      if (p) p.innerHTML = p.innerHTML.replace(/\d+번의 웨이브/, nw + '번의 웨이브');
      var keys = menu.querySelector('.keys');
      if (keys) {
        // 조작(왼쪽)과 이번 판에서 알아 둘 것(오른쪽)을 두 칸으로 나눠 짧게 적음. 긴 설명은 마우스를 올리면 나옴(title).
        var css = document.createElement('style');
        css.textContent =
          '#menu .card { width: min(920px, 95vw); max-height: 95vh; overflow: hidden; display: flex; flex-direction: column; padding: 24px 30px 22px; }' +
          '#menu .card > * { flex: none; }' +
          '#menu .card p { max-width: 700px; margin: 8px auto 0; font-size: 13.5px; line-height: 1.6; opacity: .82; }' +
          '#menu .chips { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin: 14px 0 4px; }' +
          '#menu .chips span { padding: 4px 13px; border-radius: 999px; font-size: 13px; font-weight: 700; background: rgba(255,215,90,.13); border: 1px solid rgba(255,215,90,.4); color: #ffe9a8; }' +
          '#menu .chips span.ev { background: rgba(138,255,181,.12); border-color: rgba(138,255,181,.4); color: #b9ffd3; }' +
          '#menu .keys { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; width: auto; margin: 12px 0 6px; text-align: left; font-size: 13px; }' +
          '#menu .card > .keys { flex: 0 1 auto; min-height: 0; overflow-y: auto; align-content: start; scrollbar-width: thin; scrollbar-color: rgba(160,190,255,.45) transparent; }' +
          '#menu .keys::-webkit-scrollbar { width: 8px; } #menu .keys::-webkit-scrollbar-thumb { background: rgba(160,190,255,.4); border-radius: 4px; } #menu .keys::-webkit-scrollbar-track { background: transparent; }' +
          '#menu .box { background: rgba(255,255,255,.05); border: 1px solid rgba(140,180,255,.2); border-radius: 12px; padding: 12px 16px 13px; }' +
          '#menu .box h3 { margin: 0 0 9px; font-size: 13px; font-weight: 800; letter-spacing: 1px; color: #9fc4ff; }' +
          '#menu .grp { font-size: 11.5px; font-weight: 700; opacity: .55; margin: 10px 0 5px; }' +
          '#menu .grp:first-of-type { margin-top: 0; }' +
          '#menu .row { display: grid; grid-template-columns: 96px 1fr; gap: 10px; align-items: baseline; margin: 5px 0; line-height: 1.45; }' +
          '#menu .row .k { text-align: right; white-space: nowrap; }' +
          '#menu .row div + div b { margin: 0 2px 0 10px; }' +
          '#menu .keys b { display: inline-block; min-width: 22px; padding: 1px 7px; margin-left: 3px; border-radius: 6px; background: rgba(255,255,255,.15); border-bottom: 2px solid rgba(0,0,0,.35); font-size: 12px; text-align: center; white-space: nowrap; }' +
          '#menu .row i { font-style: normal; opacity: .6; }' +
          '#menu .tip { display: grid; grid-template-columns: 26px 1fr; gap: 8px; margin: 0 0 10px; line-height: 1.45; }' +
          '#menu .tip:last-child { margin-bottom: 0; }' +
          '#menu .tip .ic { font-size: 18px; line-height: 1.2; text-align: center; }' +
          '#menu .tip strong { display: block; color: var(--gold); font-size: 13.5px; }' +
          '#menu .tip.ev strong { color: #8affb5; }' +
          '#menu .tip span { opacity: .85; }' +
          '#menu .go { display: flex; justify-content: center; align-items: center; gap: 10px; margin-top: 12px; }' +
          '#menu .go .big, #menu .go .ghost { margin: 0; }' +
          // 노트북처럼 창이 낮으면 글과 여백을 조금 줄임
          '@media (max-height: 760px) { #menu .card { padding: 14px 26px 14px; } #menu .card h1 { font-size: 27px; } #menu .card h1 small { font-size: 13px; margin-bottom: 2px; } #menu .card p { font-size: 12.5px; line-height: 1.5; margin-top: 5px; } #menu .chips { margin: 9px 0 2px; } #menu .chips span { font-size: 12px; padding: 3px 11px; }' +
          ' #menu .keys { font-size: 12.5px; margin: 9px 0 4px; gap: 10px; } #menu .box { padding: 9px 13px 10px; } #menu .box h3 { margin-bottom: 6px; } #menu .grp { margin: 6px 0 3px; } #menu .row { margin: 3px 0; line-height: 1.35; } #menu .tip { margin-bottom: 6px; line-height: 1.35; } #menu .go { margin-top: 8px; } #menu .go .big { padding: 9px 40px; font-size: 17px; } #menu .go .ghost { padding: 9px 18px; font-size: 14px; } }' +
          '@media (max-width: 800px) { #menu .keys { grid-template-columns: 1fr; } }';
        document.head.appendChild(css);
        // [게임 시작] 과 그 옆 단추(홈 화면)를 한 줄로 묶음 — 설명이 길어도 이 줄은 늘 보임
        var sb = document.getElementById('btn-start');
        if (sb && !sb.parentNode.classList.contains('go')) { var go = document.createElement('div'); go.className = 'go'; sb.parentNode.insertBefore(go, sb); while (go.nextSibling) go.appendChild(go.nextSibling); }
        var BRIEF = { help: '학우 ' + SK.defs.help.count + '명을 불러 함께 싸움', cram: '둘레의 적에게 벼락 · 기절', snack: '체력 회복 · 책을 빨리 던짐', books: '가리킨 곳에 전공책 폭탄', notice: '모든 적이 느려짐' };
        var row = function (k, t, title) { return '<div class="row"' + (title ? ' title="' + title.replace(/"/g, '&quot;') + '"' : '') + '><div class="k">' + k + '</div><div>' + t + '</div></div>'; };
        var tip = function (ic, name, t, cls, title) { return '<div class="tip' + (cls ? ' ' + cls : '') + '"' + (title ? ' title="' + title.replace(/"/g, '&quot;') + '"' : '') + '><div class="ic">' + ic + '</div><div><strong>' + name + '</strong><span>' + t + '</span></div></div>'; };
        var skill = function (i) { return row('<b>' + 'QW'[i] + '</b>', slots[i].icon + ' ' + slots[i].name + ' <i>— ' + (BRIEF[sel[i]] || slots[i].kind) + '</i>', SK.text(sel[i]).join(' / ')); };
        var early = (window.KNU_SHOW && window.KNU_SHOW.EARLY) || 20, EV = window.KNU_EVENT, ev = EV && EV.CHAPTERS[(F && F.chapter) || 0], cw = EV && EV.CARD_WAVES[nw];
        var TOUCH = !!(window.KNU_SET && window.KNU_SET.touch);    // 휴대폰 조작 (../common/touch.js)
        var skillT = function (i) { return row('<b>' + slots[i].icon + ' 단추</b>', slots[i].name + ' <i>— ' + (BRIEF[sel[i]] || slots[i].kind) + '</i>', SK.text(sel[i]).join(' / ')); };
        var leftT = '<div class="box"><h3>조작 (휴대폰)</h3>' +
          '<div class="grp">크눙이</div>' +
          row('<b>조이스틱</b>', '이동 <i>(왼쪽 아래 · 가만히 있으면 가까운 적을 자동 공격)</i>') +
          row('<b>적 터치</b>', '그 적을 공격') +
          skillT(0) + skillT(1) +
          '<div class="grp">진지</div>' +
          row('<b>빈 자리 터치</b>', '세울 진지 고르기') +
          row('<b>진지 터치</b>', (cap >= 4 ? '강화 <i>(4레벨에서 두 갈래)</i>' : '강화') + ' · 철거 · 간보대 학우 자리 옮기기') +
          '<div class="grp">화면</div>' +
          row('<b>땅 끌기</b>', '화면 이동 <b>두 손가락</b> 확대 · 축소') +
          row('<b>🎯</b>', '크눙이 보기 <i>(조이스틱을 밀면 화면이 따라와요)</i>') +
          '</div>';
        var left = TOUCH ? leftT : '<div class="box"><h3>조작</h3>' +
          '<div class="grp">크눙이</div>' +
          row('<b>오른쪽 클릭</b>', '이동 · 적을 누르면 공격') +
          row('<b>S</b>', '멈춤 <i>(가만히 있으면 가까운 적을 자동 공격)</i>') +
          skill(0) + skill(1) +
          '<div class="grp">진지</div>' +
          row('<b>빈 자리 클릭</b>', '세울 진지 고르기') +
          row('<b>진지 클릭</b>', (cap >= 4 ? '강화 <i>(4레벨에서 두 갈래)</i>' : '강화') + ' · 철거') +
          row('<b>R</b>', '간보대 학우 자리 옮기기') +
          '<div class="grp">진행 · 화면</div>' +
          row('<b>Space</b>', '다음 웨이브 시작 <i>(싸우는 중에도 ' + early + '초 뒤부터)</i>') +
          row('<b>F</b>', '2배속 <b>P</b> 일시정지 <b>Enter</b> 전체 화면') +
          row('<b>C</b>', '크눙이 보기 <b>Y</b> 크눙이 따라가기') +
          row('화면 이동', '마우스를 화면 끝으로 · 방향키 · 땅 끌기 · 휠') +
          '</div>';
        var right = '<div class="box"><h3>이번 판에서 알아 둘 것</h3>' +
          (ev ? tip(ev.icon, '지원군 · ' + ev.name, '웨이브 ' + ev.waves.join(' · ') + '에 저절로 — ' + (ev.brief || ev.desc), 'ev', ev.desc) : '') +
          (EV ? tip('🎁', '학생회 지원 카드', (cw ? '웨이브 ' + cw.join(' · ') + ' 뒤에' : '몇 웨이브마다') + ' 세 장 가운데 한 장을 골라요.', 'ev') : '') +
          tip('💰', '코인은 빠듯해요', '모든 진지를 끝까지 올릴 수는 없어요. 적이 오는 길을 보고 올릴 진지를 고르세요.') +
          tip('⚔️', '물리와 ✨ 마법', '사범대·예대·간보대는 물리, 인사대·자과대는 마법 위주. 적의 🛡 방어력·마법저항을 보고 섞으세요.') +
          tip('👹', '보스는 진지를 노려요', '레벨이 높은 진지부터 묶거나 없애요. 크눙이가 곁에 가면 빨리 풀려요.') +
          '</div>';
        keys.innerHTML = left + right;
        var chips = document.createElement('div');
        chips.className = 'chips';
        chips.innerHTML = '<span>🌊&nbsp; 웨이브 ' + nw + '번</span><span>🏕&nbsp; 진지 최대 ' + cap + '레벨</span>' + (ev ? '<span class="ev">' + ev.icon + '&nbsp; 지원군 · ' + ev.name + '</span>' : '');
        keys.parentNode.insertBefore(chips, keys);
      }
    }
    var hero = $('hero');
    if (hero) {
      var st = document.createElement('div');
      st.className = 'hint'; st.style.opacity = '0.95'; st.style.color = '#ffe9a8';
      st.textContent = K.atkText(CFG.player.damage, CFG.player.mag);
      hero.insertBefore(st, hero.querySelector('.hint'));
      var hs = hero.querySelectorAll('.hint'); hs[hs.length - 1].textContent = '오른쪽 클릭: 이동 · 공격 / C 보기 / Y 따라가기';
    }
  }

  // ============================================================ 보스 피통 (화면 위)
  var bars = [], barHost = null;
  function setupBars() {
    var css = document.createElement('style');
    css.textContent =
      '#boss-bars { position: fixed; left: 50%; top: 86px; transform: translateX(-50%); width: min(660px, 62vw); display: flex; flex-direction: column; gap: 8px; z-index: 6; pointer-events: none; }' +
      '#boss-bars .bb { display: flex; align-items: center; gap: 10px; padding: 7px 14px 9px 8px; border-radius: 12px; background: linear-gradient(rgba(60,8,20,.92), rgba(24,6,16,.92)); border: 2px solid #ff6a6a; box-shadow: 0 4px 22px rgba(255,40,40,.35); transition: opacity .6s; }' +
      '#boss-bars .bb.dead { opacity: 0; }' +
      '#boss-bars img { width: 54px; height: 54px; object-fit: contain; flex: none; filter: drop-shadow(0 2px 4px #000); }' +
      '#boss-bars .col { flex: 1; min-width: 0; }' +
      '#boss-bars .nm { display: flex; justify-content: space-between; align-items: baseline; font-weight: 800; font-size: 17px; color: #fff; text-shadow: 0 1px 3px #000; }' +
      '#boss-bars .nm small { font-size: 12px; font-weight: 700; color: #ffd9a8; white-space: nowrap; }' +
      '#boss-bars .meter { position: relative; height: 22px; margin-top: 4px; border-radius: 11px; background: rgba(0,0,0,.6); overflow: hidden; border: 1px solid rgba(255,255,255,.25); }' +
      '#boss-bars .meter i { position: absolute; left: 0; top: 0; bottom: 0; width: 100%; background: linear-gradient(#ff7b6b, #d81e2c); transition: width .15s; }' +
      '#boss-bars .meter i.lag { background: #ffe9a8; transition: width .7s .15s; }' +
      '#boss-bars .meter span { position: absolute; inset: 0; text-align: center; line-height: 21px; font-size: 13px; font-weight: 800; color: #fff; text-shadow: 0 1px 2px #000; }' +
      'body.bossbar #banner { top: 176px; } body.bossbar2 #banner { top: 256px; }' +
      '@media (max-width: 760px) { #boss-bars { top: 132px; width: 92vw; } #boss-bars img { width: 40px; height: 40px; } body.bossbar #banner { top: 216px; } }';
    document.head.appendChild(css);
    barHost = document.createElement('div'); barHost.id = 'boss-bars';
    document.body.appendChild(barHost);
  }
  function imgOf(c, type) { return '../common/foes_img/' + (c.model || type.replace('_mini', '')) + '.png'; }
  function updateBars() {
    var i, e, b;
    for (i = 0; i < G.enemies.length; i++) {
      e = G.enemies[i];
      if (!e.cfg.boss || e._bar || e.state === 'emerge' && e.t < 0.05) continue;
      b = { e: e, el: document.createElement('div'), gone: 0 };
      b.el.className = 'bb';
      b.el.innerHTML = '<img alt="" src="' + imgOf(e.cfg, e.type) + '"><div class="col"><div class="nm"><span>⚠ ' + e.cfg.name + (e.cfg.mini ? ' <small>(약한 모습)</small>' : '') + '</span><small>' + F.drText(e.cfg) + (e.cfg.bskill ? ' · 💢 ' + e.cfg.bskill.map(function (k) { return k.name; }).join(' · ') : '') + '</small></div>' +
        '<div class="meter"><i class="lag"></i><i class="hp"></i><span></span></div></div>';
      b.hp = b.el.querySelector('.hp'); b.lag = b.el.querySelector('.lag'); b.txt = b.el.querySelector('span:last-child');
      b.txt = b.el.querySelector('.meter span');
      barHost.appendChild(b.el); e._bar = b; bars.push(b);
    }
    for (i = bars.length - 1; i >= 0; i--) {
      b = bars[i]; e = b.e;
      var hp = Math.max(0, e.alive ? e.hp : 0), r = hp / e.maxHp * 100, t = Math.ceil(hp) + ' / ' + e.maxHp;
      if (b.last !== t) { b.last = t; b.hp.style.width = r + '%'; b.lag.style.width = r + '%'; b.txt.textContent = t; }
      if (!e.alive || e.removed) {
        if (!b.gone) { b.gone = performance.now(); b.el.classList.add('dead'); }
        else if (performance.now() - b.gone > 900) { b.el.remove(); bars.splice(i, 1); }
      }
    }
    document.body.classList.toggle('bossbar', bars.length > 0);
    document.body.classList.toggle('bossbar2', bars.length > 1);
  }

  // ============================================================ 새 몬스터 소개 컷
  var known = {}, queue = [], introEl = null, pausedByIntro = false;
  function base(t) { return t.replace('_mini', ''); }
  function setupIntro() {
    for (var c = 1; c < F.chapter; c++) {                       // 앞 스테이지에서 이미 만난 몬스터
      F.CHAPTERS[c].pool.forEach(function (t) { known[t] = 1; });
      known[F.CHAPTERS[c].boss] = 1; known[F.CHAPTERS[c].mid] = 1;
    }
    var css = document.createElement('style');
    css.textContent =
      '#foe-intro { position: fixed; inset: 0; display: none; align-items: center; justify-content: center; background: radial-gradient(ellipse at center, rgba(10,16,40,.55), rgba(2,4,12,.86)); z-index: 28; }' +
      '#foe-intro .card { width: min(560px, 92vw); padding: 0 0 18px; border-radius: 16px; overflow: hidden; background: linear-gradient(#152a5c, #0a1530); border: 2px solid rgba(140,180,255,.5); box-shadow: 0 12px 60px rgba(0,0,0,.7); text-align: center; animation: fi-pop .28s ease-out; }' +
      '#foe-intro .card.boss { background: linear-gradient(#4a1030, #16081c); border-color: #ff7a7a; box-shadow: 0 12px 70px rgba(255,40,60,.45); }' +
      '@keyframes fi-pop { from { transform: scale(.82); opacity: 0; } to { transform: scale(1); opacity: 1; } }' +
      '#foe-intro .tag { display: inline-block; margin-top: 16px; padding: 3px 14px; border-radius: 20px; font-size: 12.5px; font-weight: 800; letter-spacing: 1px; background: var(--gold); color: #1a1200; }' +
      '#foe-intro .boss .tag { background: #ff5a5a; color: #fff; }' +
      '#foe-intro .pic { height: 210px; margin: 6px 0 0; background: radial-gradient(ellipse at 50% 70%, rgba(150,200,255,.28), transparent 68%); }' +
      '#foe-intro .boss .pic { background: radial-gradient(ellipse at 50% 70%, rgba(255,90,90,.3), transparent 68%); }' +
      '#foe-intro .pic img { height: 100%; max-width: 90%; object-fit: contain; filter: drop-shadow(0 8px 12px rgba(0,0,0,.6)); animation: fi-bob 2.4s ease-in-out infinite; }' +
      '@keyframes fi-bob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-7px); } }' +
      '#foe-intro h2 { margin: 4px 0 2px; font-size: 28px; color: #fff; text-shadow: 0 2px 6px #000; }' +
      '#foe-intro .info { margin: 0 28px 12px; font-size: 14.5px; line-height: 1.5; color: #dfe9ff; min-height: 22px; }' +
      '#foe-intro .rows { margin: 0 34px; display: grid; grid-template-columns: 92px 1fr 74px; gap: 7px 10px; align-items: center; font-size: 13.5px; font-weight: 700; color: #fff; text-align: left; }' +
      '#foe-intro .rows .m { height: 13px; border-radius: 7px; background: rgba(0,0,0,.5); overflow: hidden; }' +
      '#foe-intro .rows .m i { display: block; height: 100%; border-radius: 7px; }' +
      '#foe-intro .rows .v { text-align: right; white-space: nowrap; }' +
      '#foe-intro .hintline { margin: 12px 28px 0; padding: 8px 12px; border-radius: 9px; background: rgba(255,215,90,.13); border: 1px solid rgba(255,215,90,.4); color: #ffe9a8; font-size: 13.5px; font-weight: 700; line-height: 1.45; }' +
      '#foe-intro button { margin-top: 14px; padding: 9px 34px; font-size: 16px; font-weight: 800; border-radius: 10px; border: 0; cursor: pointer; color: #1a1200; background: linear-gradient(#ffe27a, #f5b921); }' +
      '#foe-intro .cnt { margin-top: 6px; font-size: 11.5px; opacity: .6; color: #fff; }';
    document.head.appendChild(css);
    introEl = document.createElement('div'); introEl.id = 'foe-intro';
    document.body.appendChild(introEl);
    introEl.addEventListener('click', function (ev) { if (ev.target.tagName === 'BUTTON' || ev.target === introEl) nextIntro(); });
    window.addEventListener('keydown', function (ev) {         // 소개 컷이 떠 있을 때는 Space · Enter 로 넘기고, 다른 키는 게임에 안 넘김
      if (!queue.length) return;
      ev.stopImmediatePropagation(); ev.preventDefault();
      if (ev.code === 'Space' || ev.code === 'Enter' || ev.code === 'Escape') nextIntro();
    }, true);
  }
  function grade(v) { return v >= 45 ? '높음' : v >= 20 ? '보통' : v >= 0 ? '낮음' : '약점!'; }
  function meter(v, col) { return '<div class="m"><i style="width:' + Math.max(4, Math.min(100, (v + 20) / 90 * 100)) + '%;background:' + (v < 0 ? '#6fd3ff' : col) + '"></i></div>'; }
  function showIntro() {
    var q = queue[0], c = q.cfg, d = c.def || 0, r = c.res || 0, tip;
    if (d >= r + 15) tip = '방어력이 높아요 → <b>마법 몫이 큰 진지</b>(인사대 · 자과대)가 잘 통합니다';
    else if (r >= d + 15) tip = '마법저항이 높아요 → <b>물리 몫이 큰 진지</b>(사범대 · 예대 · 간보대)와 크눙이가 잘 통합니다';
    else tip = d + r >= 60 ? '방어력과 마법저항이 모두 높아요 → 물리와 마법을 골고루 퍼부으세요' : '방어력과 마법저항이 모두 낮아요 → 어떤 공격이든 잘 통합니다';
    var hp = Math.round(c.hp * q.mul);
    introEl.innerHTML = '<div class="card' + (c.boss ? ' boss' : '') + '"><span class="tag">' + (c.final ? '⚠ 마지막 보스' : c.boss ? '⚠ 보스 등장' : 'NEW · 새로운 적') + '</span>' +
      '<div class="pic"><img alt="" src="' + imgOf(c, q.type) + '"></div><h2>' + c.name + (c.mini ? ' <small style="font-size:15px;opacity:.8">(약한 모습)</small>' : '') + '</h2>' +
      '<div class="info">' + (c.info || (c.boss ? '아주 튼튼하고, 둘레의 학우를 한꺼번에 때려요' : '금강에서 올라온 물의 무리예요')) + '</div>' +
      '<div class="rows"><span>🛡 방어력</span>' + meter(d, '#ffb84a') + '<span class="v">' + d + ' · ' + grade(d) + '</span>' +
      '<span>✨ 마법저항</span>' + meter(r, '#c08bff') + '<span class="v">' + r + ' · ' + grade(r) + '</span>' +
      '<span>❤ 체력</span><div style="grid-column:2/4">' + hp + ' &nbsp;·&nbsp; 빠르기 ' + (c.speed >= 5 ? '빠름' : c.speed >= 3.4 ? '보통' : '느림') + ' &nbsp;·&nbsp; 공격력 ' + c.dmg + (c.range ? ' (멀리서 쏨)' : '') + '</div></div>' +
      (c.bskill ? '<div class="hintline" style="background:rgba(255,90,90,.14);border-color:rgba(255,120,120,.5);color:#ffd0c8;text-align:left">' + c.bskill.map(function (k) { return '💢 <b>' + k.name + '</b> — ' + F.skillDesc(k); }).join('<br>') + '</div>' : '') +
      '<div class="hintline">' + tip + (c.boss ? '<br>보스는 길을 막는 학우를 금방 쓰러뜨려요 — 오래 붙잡아 둘 수 없습니다' : '') + '</div><button>확인 (Space)</button>' + (q.total > 1 ? '<div class="cnt">' + q.idx + ' / ' + q.total + '</div>' : '') + '</div>';
    introEl.style.display = 'flex';
  }
  function nextIntro() {
    queue.shift();
    if (queue.length) { showIntro(); return; }
    introEl.style.display = 'none';
    if (pausedByIntro) { pausedByIntro = false; G.state.paused = false; }
  }
  // game.js 가 웨이브를 시작한 바로 뒤에 부름
  S.onWave = function (n) {
    var w = CFG.waves[n - 1], fresh = [];
    if (!w) return;
    if (window.KNU_EVENT) window.KNU_EVENT.onWave(n);           // 챕터 지원군 · 학생회 지원 카드 (../common/event.js)
    w.groups.forEach(function (g) {
      var b = base(g[0]);
      if (known[b]) return;
      known[b] = 1;
      if (CFG.enemies[g[0]].final && window.KNU_SHOW) return;      // 마지막 보스는 소개 카드 대신 등장 컷으로 (../common/show.js)
      fresh.push({ type: g[0], cfg: CFG.enemies[g[0]], mul: g[5] || w.mul || 1 });
    });
    if (S.quiet || !fresh.length) return;
    fresh.sort(function (a, b) { return (a.cfg.boss ? 1 : 0) - (b.cfg.boss ? 1 : 0); });
    fresh.forEach(function (f, i) { f.idx = i + 1; f.total = fresh.length; queue.push(f); });
    if (!G.state.paused) { G.state.paused = true; pausedByIntro = true; }
    showIntro();
  };
  S.introOpen = function () { return queue.length > 0; };

  // ============================================================ 건물 · 시설물이 크눙이 · 적 · 진지를 가리면 투명하게
  // world.js 는 건물 목록(meta.buildings)과 지키는 건물만 알고 있음 → 그 밖의 것(자세히 만든 건물의 벽 · 지붕 · 창틀 · 현수막, 다른 스테이지의 주인공 건물 등)도
  // 겹치는 조각끼리 한 덩어리로 묶어 같은 방식으로 투명해지게 함. world.js 의 setupMap 이 한 번 부름.
  S.faders = function (W, root) {
    var THREE = window.THREE, used = [], items = [];
    W.faders.forEach(function (f) { f.mats.forEach(function (m) { used.push(m); }); });
    W.faders.forEach(function (f) { if (!f.min && !f.boxes) items.push({ box: f.box, f: f }); });   // 건물 목록에 있는 건물: 조각이 그 위에 겹치면 같이 묶임
    root.children.forEach(function (c) {
      if (/^(Terrain|Road|Sidewalk|Markings|Tree)_/.test(c.name)) return;
      var meshes = [], mine = false;
      c.traverse(function (o) { if (o.isMesh) { meshes.push(o); if (used.indexOf(Array.isArray(o.material) ? o.material[0] : o.material) >= 0) mine = true; } });
      if (!meshes.length || mine) return;                      // 이미 투명 처리되는 것(건물 목록 · 지키는 건물)
      var box = new THREE.Box3().setFromObject(c), sx = box.max.x - box.min.x, sz = box.max.z - box.min.z;
      if (!isFinite(sx) || sx > 110 || sz > 110) return;       // 캠퍼스 전체에 걸친 담장 · 옹벽 · 잔해는 상자로 가릴 수 없어서 뺌
      items.push({ box: box, meshes: meshes });
    });
    // 평면에서 많이 겹치는 것끼리 묶기 (작은 쪽 넓이의 30% 이상)
    var par = items.map(function (_, i) { return i; });
    function find(i) { while (par[i] !== i) i = par[i] = par[par[i]]; return i; }
    function area(b) { return Math.max(0.01, (b.max.x - b.min.x) * (b.max.z - b.min.z)); }
    for (var i = 0; i < items.length; i++) for (var j = i + 1; j < items.length; j++) {
      var a = items[i].box, b = items[j].box;
      var ox = Math.min(a.max.x, b.max.x) - Math.max(a.min.x, b.min.x), oz = Math.min(a.max.z, b.max.z) - Math.max(a.min.z, b.min.z);
      if (ox > 0 && oz > 0 && ox * oz >= 0.3 * Math.min(area(a), area(b)) && !(items[i].f && items[j].f)) par[find(i)] = find(j);
    }
    var groups = {};
    items.forEach(function (it, i) { var r = find(i); (groups[r] = groups[r] || []).push(it); });
    var added = 0;
    Object.keys(groups).forEach(function (k) {
      var g = groups[k], f = null, mats = [], box = new THREE.Box3();
      g.forEach(function (it) { if (it.f) f = it.f; box.union(it.box); });
      g.forEach(function (it) {
        if (!it.meshes) return;
        it.meshes.forEach(function (o) {                       // 재질을 따로 둠 (같은 재질을 쓰는 다른 건물까지 투명해지지 않게)
          if (Array.isArray(o.material)) o.material = o.material.map(function (m) { m = m.clone(); mats.push(m); return m; });
          else { o.material = o.material.clone(); mats.push(o.material); }
        });
      });
      if (!mats.length) return;
      if (f) { f.mats = f.mats.concat(mats); f.box = f.box.clone().union(box); added++; return; }
      if (box.max.y - box.min.y < 3.2) return;                 // 사람 키보다 낮은 것(바위 · 볼라드 · 표지)은 가리지 않음
      W.faders.push({ box: box, mats: mats, cur: 1 }); added++;
    });
    return added;
  };
  // 매 프레임: 크눙이를 가리는 건물만 반투명하게 (적 · 진지가 건물 뒤에 있어도 건물은 그대로 — 2026-12-23).
  // 나무는 예전처럼 크눙이 · 적 · 진지 · 길막 학우를 가리면 반투명하게 (tg: 나무가 볼 것 · tgB: 건물이 볼 것)
  var _ray = null, _hit = null, _pv = null, fadeT = 0, tg = [], tgB = [];
  S.fade = function (W, dt, camera, focus) {
    var THREE = window.THREE, i, k, f;
    if (!_ray) { _ray = new THREE.Ray(); _hit = new THREE.Vector3(); _pv = new THREE.Vector3(); }
    fadeT -= dt;
    if (fadeT <= 0) {
      fadeT = 0.07; tg.length = 0; tgB.length = 0;
      if (G.editing || !G.player) { tg.push(focus.x, focus.y + 1.6, focus.z); tgB.push(focus.x, focus.y + 1.6, focus.z); }
      else {
        var p = G.player; if (p.alive) { tg.push(p.pos.x, p.pos.y + 1.6, p.pos.z); tgB.push(p.pos.x, p.pos.y + 1.6, p.pos.z); }
        for (i = 0; i < G.enemies.length; i++) { var e = G.enemies[i]; if (e.alive) tg.push(e.pos.x, e.pos.y + (e.hitY || 1.2), e.pos.z); }
        for (i = 0; i < G.towers.length; i++) { var t = G.towers[i]; tg.push(t.pos.x, t.pos.y + 2.4, t.pos.z); }
        for (i = 0; i < G.blockers.length; i++) { var u = G.blockers[i]; if (u.alive) tg.push(u.pos.x, u.pos.y + 1.4, u.pos.z); }
      }
      for (i = 0; i < W.faders.length; i++) W.faders[i].want = 1;
      var cp = camera.position;
      for (k = 0; k < tgB.length; k += 3) {
        _pv.set(tgB[k], tgB[k + 1], tgB[k + 2]).project(camera);
        if (_pv.z > 1 || Math.abs(_pv.x) > 1.02 || Math.abs(_pv.y) > 1.02) continue;      // 화면 밖의 것은 따지지 않음
        _pv.set(tgB[k] - cp.x, tgB[k + 1] - cp.y, tgB[k + 2] - cp.z);
        var len = _pv.length();
        _ray.origin.copy(cp); _ray.direction.copy(_pv).divideScalar(len);
        for (i = 0; i < W.faders.length; i++) {
          f = W.faders[i];
          if (f.want < 1) continue;
          var bs = f.boxes || [f.box];
          for (var bi = 0; bi < bs.length; bi++) {
            if (_ray.intersectBox(bs[bi], _hit) && _hit.distanceTo(cp) < len - 0.5) { f.want = f.min || 0.22; break; }
          }
        }
      }
    }
    if (fadeT === 0.07) { clearPads(W); fadeTrees(W, camera); }
    for (i = 0; i < W.faders.length; i++) {
      f = W.faders[i];
      var want = f.want === undefined ? 1 : f.want;
      if (Math.abs(f.cur - want) < 0.005) continue;
      f.cur += (want - f.cur) * Math.min(1, dt * 7);
      if (Math.abs(f.cur - want) < 0.01) f.cur = want;
      for (k = 0; k < f.mats.length; k++) {
        var m = f.mats[k];
        if (m.userData.baseOpacity === undefined) { m.userData.baseOpacity = m.opacity; m.userData.baseTransparent = m.transparent; }
        var tr = f.cur < 0.995;
        if (m.transparent !== (tr || m.userData.baseTransparent)) { m.transparent = tr || m.userData.baseTransparent; m.needsUpdate = true; }
        m.opacity = m.userData.baseOpacity * f.cur;
      }
    }
  };

  // 나무: 한 그루씩 따로 투명하게 할 수 없는 묶음(InstancedMesh)이라, 가리는 나무만 반투명한 쌍둥이 묶음으로 옮겨 그림
  var trees = null, treeTan = 0.7;
  function setupTrees(W) {
    var THREE = window.THREE, m4 = new THREE.Matrix4(), pos = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
    trees = [];
    (W.treeMeshes || []).forEach(function (im) {
      var mat = im.material.clone(); mat.transparent = true; mat.opacity = 0.2; mat.depthWrite = false;
      var ghost = new THREE.InstancedMesh(im.geometry, mat, im.count), zero = new THREE.Matrix4().makeScale(0, 0, 0);
      ghost.castShadow = false; ghost.receiveShadow = false; ghost.renderOrder = 3;
      if (!im.geometry.boundingBox) im.geometry.computeBoundingBox();
      var bb = im.geometry.boundingBox, gr = Math.max(bb.max.x, -bb.min.x, bb.max.z, -bb.min.z), gh = bb.max.y;
      for (var i = 0; i < im.count; i++) {
        ghost.setMatrixAt(i, zero);
        im.getMatrixAt(i, m4); m4.decompose(pos, q, sc);
        trees.push({ im: im, ghost: ghost, i: i, m: m4.clone(), zero: zero, x: pos.x, z: pos.z, r: gr * sc.x, h: gh * sc.y, hid: false });
      }
      ghost.instanceMatrix.needsUpdate = true; im.frustumCulled = false; ghost.frustumCulled = false;
      G.scene.add(ghost);
    });
  }
  function fadeTrees(W, camera) {
    if (!trees) setupTrees(W);
    if (!trees.length) return;
    var n = tg.length, i, k, t, hide, dx, dz, r, touched = [];
    for (i = 0; i < trees.length; i++) {
      t = trees[i]; hide = false; r = t.r * 0.85 + 0.9;
      if (t.gone) continue;                                    // 진지 자리라서 치운 나무
      for (k = 0; k < n; k += 3) {
        dx = tg[k] - t.x; if (dx > r || dx < -r) continue;
        dz = t.z - tg[k + 2];                                  // 카메라는 +z 쪽 위에서 내려다봄 → 나무 뒤(−z)에 있는 것이 가려짐
        if (dz > -t.r * 0.4 && dz < t.h * treeTan + t.r * 0.4) { hide = true; break; }
      }
      if (hide === t.hid) continue;
      t.hid = hide;
      t.im.setMatrixAt(t.i, hide ? t.zero : t.m); t.ghost.setMatrixAt(t.i, hide ? t.m : t.zero);
      if (touched.indexOf(t.im) < 0) touched.push(t.im);
    }
    touched.forEach(function (im) { im.instanceMatrix.needsUpdate = true; });
    if (touched.length) trees.forEach(function (tr) { if (touched.indexOf(tr.im) >= 0) tr.ghost.instanceMatrix.needsUpdate = true; });
  }

  // ============================================================ 진지 자리 치우기
  // 진지 자리(건설 자리)에 걸친 나무와 부서진 건물 조각(지도의 Rubble)을 없앰. 땅은 그대로. 자리를 편집기에서 옮기면 다시 계산함
  var padSig = null, rubble = null;
  S.PAD_CLEAR = 5.2;                     // 자리 한가운데에서 이만큼(m) 안의 잔해를 치움 (나무는 여기에 나무 폭의 절반을 더함)
  function clearPads(W) {
    var pads = W.pads || [], sig = pads.map(function (p) { return p.x + ',' + p.z; }).join(';'), THREE = window.THREE, i, k;
    if (sig === padSig) return;
    padSig = sig;
    if (!trees) setupTrees(W);
    var touched = [], nT = 0, nR = 0;
    trees.forEach(function (t) {
      var gone = false, r = S.PAD_CLEAR + t.r * 0.5;
      for (k = 0; k < pads.length && !gone; k++) gone = (pads[k].x - t.x) * (pads[k].x - t.x) + (pads[k].z - t.z) * (pads[k].z - t.z) < r * r;
      if (gone) nT++;
      if (gone === !!t.gone) return;
      t.gone = gone; t.hid = false;
      t.im.setMatrixAt(t.i, gone ? t.zero : t.m); t.ghost.setMatrixAt(t.i, t.zero);
      if (touched.indexOf(t.im) < 0) touched.push(t.im, t.ghost);
    });
    touched.forEach(function (im) { im.instanceMatrix.needsUpdate = true; });
    if (!rubble) {                                             // 잔해 덩어리: 처음 한 번 세모 목록을 적어 둠
      rubble = [];
      var root = W.mapRoot && W.mapRoot.getObjectByName('Rubble');
      if (root) {
        root.updateMatrixWorld(true);
        root.traverse(function (o) {
          if (!o.isMesh) return;
          var g = o.geometry, pos = g.attributes.position, idx = g.index ? Array.prototype.slice.call(g.index.array) : null, n = idx ? idx.length : pos.count, v = new THREE.Vector3(), cx = new Float32Array(n / 3), cz = new Float32Array(n / 3);
          if (!idx) { idx = []; for (var q = 0; q < n; q++) idx.push(q); }
          for (var f = 0; f < n; f += 3) {
            var sx = 0, sz = 0;
            for (var c = 0; c < 3; c++) { v.fromBufferAttribute(pos, idx[f + c]).applyMatrix4(o.matrixWorld); sx += v.x; sz += v.z; }
            cx[f / 3] = sx / 3; cz[f / 3] = sz / 3;
          }
          rubble.push({ mesh: o, idx: idx, cx: cx, cz: cz, big: pos.count > 65535 });
        });
      }
    }
    var R2 = S.PAD_CLEAR * S.PAD_CLEAR;
    rubble.forEach(function (rb) {
      var keep = [];
      for (var f = 0; f < rb.cx.length; f++) {
        var near = false;
        for (k = 0; k < pads.length && !near; k++) near = (pads[k].x - rb.cx[f]) * (pads[k].x - rb.cx[f]) + (pads[k].z - rb.cz[f]) * (pads[k].z - rb.cz[f]) < R2;
        if (!near) keep.push(rb.idx[f * 3], rb.idx[f * 3 + 1], rb.idx[f * 3 + 2]); else nR++;
      }
      rb.mesh.geometry.setIndex(new THREE.BufferAttribute(rb.big ? new Uint32Array(keep) : new Uint16Array(keep), 1));
    });
    S.cleared = { trees: nT, rubble: nR };                     // 점검용: 치운 나무 수 · 잔해 세모 수
  }

  // ============================================================ 도감에 적기
  // 이번 판에 나온 몬스터(불려 나온 것 · 갈라져 나온 것 포함)를 이 브라우저에 적어 둠 → 홈화면의 📖 도감. 개발자 모드 판은 적지 않음
  var DEXKEY = 'kongju_demo_dex', dexSeen = {}, dexT = 0, devRun = false;
  try { devRun = false; } catch (e) {}
  S.dex = function (kind, key) {                               // kind: 'f' 몬스터 · 'e' 지원군(챕터 번호) · 'c' 지원 카드
    if (devRun || S.quiet) return;
    try {
      var d = JSON.parse(localStorage.getItem(DEXKEY) || '{}') || {};
      if (kind === 'c') { if (d.c) return; d.c = 1; }
      else { d[kind] = d[kind] || {}; if (d[kind][key]) return; d[kind][key] = 1; }
      localStorage.setItem(DEXKEY, JSON.stringify(d));
    } catch (e) {}
  };
  function updateDex() {
    if (--dexT > 0) return;
    dexT = 20;
    for (var i = 0; i < G.enemies.length; i++) {
      var t = base(G.enemies[i].type);
      if (!dexSeen[t]) { dexSeen[t] = 1; S.dex('f', t); }
    }
  }

  // ============================================================ 설정 창 · 전체 화면 · 음악
  var SET = window.KNU_SET, MU = window.KNU_MUSIC, setEl = null, pausedBySet = false;
  function setupSettings() {
    if (!SET) return;
    var css = document.createElement('style');
    css.textContent =
      '#kset { position: fixed; inset: 0; display: none; align-items: center; justify-content: center; background: rgba(2,6,16,.72); z-index: 30; }' +
      '#kset .card { width: min(470px, 92vw); max-height: 92vh; overflow: auto; padding: 18px 22px 20px; border-radius: 16px; background: linear-gradient(#152a5c, #0a1530); border: 2px solid rgba(140,180,255,.5); box-shadow: 0 12px 60px rgba(0,0,0,.7); color: #fff; }' +
      '#kset h2 { margin: 0 0 6px; text-align: center; font-size: 22px; } #kset h2 small { display: block; font-size: 11px; letter-spacing: 3px; opacity: .6; }' +
      '#kset .set-row { display: flex; align-items: center; gap: 12px; padding: 11px 4px; border-bottom: 1px solid rgba(255,255,255,.08); font-weight: 700; font-size: 14.5px; }' +
      '#kset .set-row label { flex: 1; text-align: left; } #kset .set-row input[type=range] { width: 170px; accent-color: #f2b62a; } #kset .set-row .val { width: 44px; text-align: right; font-size: 13px; opacity: .8; }' +
      '#kset .set-row button { padding: 8px 14px; font-size: 13.5px; font-weight: 800; border-radius: 9px; border: 1px solid rgba(255,255,255,.3); background: rgba(255,255,255,.08); color: #fff; cursor: pointer; }' +
      '#kset .set-row button:hover { filter: brightness(1.3); }' +
      '#kset .close { display: block; margin: 16px auto 0; padding: 9px 34px; font-size: 15px; font-weight: 800; border-radius: 10px; border: 0; cursor: pointer; color: #1a1200; background: linear-gradient(#ffe27a, #f5b921); }' +
      '#right #btn-set, #right #btn-full { font-size: 15px; }';
    document.head.appendChild(css);
    setEl = document.createElement('div'); setEl.id = 'kset';
    setEl.innerHTML = '<div class="card"><h2><small>SETTINGS</small>설정</h2><div class="rows"></div><button class="close">닫기 (Esc)</button></div>';
    document.body.appendChild(setEl);
    SET.rows(setEl.querySelector('.rows'));
    function open(on) {
      if (on === (setEl.style.display === 'flex')) return;
      setEl.style.display = on ? 'flex' : 'none';
      var st = G.state, playing = st.phase === 'prep' || st.phase === 'wave';
      if (on && playing && !st.paused) { st.paused = true; pausedBySet = true; }          // 설정을 보는 동안은 게임을 멈춤
      else if (!on && pausedBySet) { pausedBySet = false; if (!S.introOpen()) st.paused = false; }
    }
    setEl.addEventListener('click', function (ev) { if (ev.target === setEl || ev.target.className === 'close') open(false); });
    var host = $('right');
    if (host) {
      var bs = document.createElement('button'); bs.id = 'btn-set'; bs.title = '설정 (마우스 · 화면 이동 · 음악 · 효과음)'; bs.textContent = '⚙️';
      var bf = document.createElement('button'); bf.id = 'btn-full'; bf.title = '전체 화면 (Enter)'; bf.textContent = '🖥️';
      host.appendChild(bf); host.appendChild(bs);
      bs.addEventListener('click', function () { open(true); });
      bf.addEventListener('click', function () { SET.fullscreen(!SET.isFull()); });
      SET.on(function (k, v) { if (k === 'fullnow') bf.classList.toggle('on', !!v); });
    }
    window.addEventListener('keydown', function (ev) {
      if (setEl.style.display === 'flex') {                    // 설정 창이 떠 있을 때는 키가 게임으로 안 넘어감
        ev.stopImmediatePropagation();
        if (ev.code === 'Escape' || ev.code === 'Enter') { ev.preventDefault(); open(false); }
        return;
      }
      if (ev.code === 'Enter' && !ev.repeat && !S.introOpen()) { ev.preventDefault(); SET.fullscreen(!SET.isFull()); }
    }, true);
    // 전에 전체 화면으로 했으면, 게임 시작 버튼을 누를 때 다시 전체 화면으로 (브라우저는 누르는 순간에만 허락함)
    var start = $('btn-start');
    if (start) start.addEventListener('click', function () { if (SET.v.full && !SET.isFull()) SET.fullscreen(true, true); }, true);
    // 효과음 크기 · 음소거를 음악에도
    if (G.Sfx) {
      SET.on(function (k, v) { if (k === 'sfx' && G.Sfx.volume) G.Sfx.volume(v); });
      var tog = G.Sfx.toggle;
      G.Sfx.toggle = function () { var m = tog.call(G.Sfx); if (MU) MU.mute(m); return m; };
    }
  }
  function updateMusic() {
    if (!MU) return;
    var ph = G.state.phase, m = 'home', i;
    if (ph === 'prep') m = 'prep';
    else if (ph === 'wave') { m = 'battle'; for (i = 0; i < G.enemies.length; i++) if (G.enemies[i].alive && G.enemies[i].cfg.boss) { m = 'boss'; break; } }
    else if (ph === 'lost') m = 'off';
    MU.mode(m);
  }

  // ============================================================
  S.init = function (g) {
    G = g; CFG = G.CFG; FX = G.FX;
    setupSkills(); setupText(); setupBars(); setupIntro(); setupSettings();
    if (window.KNU_TALK) window.KNU_TALK.init(G);              // 말풍선 (../common/talk.js)
    if (window.KNU_SHOW) window.KNU_SHOW.init(G);              // 스킬 연출 · 엄마곰 등장 컷 · 웨이브 미리 부르기 (../common/show.js)
    if (window.KNU_EVENT) window.KNU_EVENT.init(G);            // 챕터 지원군 · 학생회 지원 카드 · 웨이브 넘기기 (../common/event.js)
    (function tick() { requestAnimationFrame(tick); if (G.state.phase !== 'loading') { updateBars(); updateDex(); } updateMusic(); })();
  };
})();
