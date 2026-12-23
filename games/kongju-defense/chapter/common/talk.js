// 말풍선 — 싸우는 동안 크눙이 · 학우 · 진지 · 적이 한마디씩 함. 모든 챕터가 같이 쓰는 파일 (stage.js 가 KNU_TALK.init(G) 로 부름)
// 대사를 바꾸려면 아래 LINES 만 고치면 됩니다. 얼마나 자주 말하는지는 T.GAP (초).
(function () {
  'use strict';
  var T = window.KNU_TALK = {};
  T.on = true;                         // false 면 말풍선을 띄우지 않음
  T.GAP = [7, 12];                     // 아무나 한마디 하는 간격 (초, 이 사이에서 무작위) — 휴대폰은 아래 init 에서 더 드물게
  T.MAX = 3;                           // 한 번에 떠 있는 말풍선 수
  T.EVERY = 2.5;                       // 학우 · 진지 · 적의 말풍선은 적어도 이만큼(초) 띄워서 나옴 (크눙이 · 보스 · 이벤트 대사는 그대로)

  var LINES = {
    // ---------------- 크눙이
    hero: {
      prep: ['다들 준비됐지?', '진지를 더 세워 두자!', '금강 쪽이 심상치 않아…', '이번에도 꼭 지켜 낼 거야!', '어디로 올지 잘 봐 둬!'],
      fight: ['받아라, 전공책!', '한 발짝도 못 들어와!', '얘들아, 조금만 더 버텨!', '이 정도쯤이야!', '여기는 내가 맡을게!', '우리 학교는 내가 지켜!'],
      low: ['으… 아직 안 쓰러져!', '누가 좀 도와줘…!', '아야야… 조금만 더…'],
      down: ['미, 미안… 잠깐만 쉴게…'],
      up: ['다시 간다!', '이제 괜찮아, 가자!'],
      boss: ['크, 크다…! 그래도 물러서지 않아!', '저 녀석만 막으면 돼!', '다들 정신 바짝 차려!'],
      clear: ['휴, 막아냈다!', '다들 잘했어!', '좋아, 이 기세로 가자!'],
      mom: ['왜 자꾸 나를 그렇게 불러…!', '너는 대체 누구야!', '나는… 물러서지 않을 거야!'],
      help: ['얘들아, 이쪽이야!'], cram: ['벼락치기의 힘이다!'], snack: ['간식 먹고 힘내자!'], books: ['전공책 맛 좀 봐라!'], notice: ['오늘 휴강이래~!'],
    },
    // ---------------- 학우 (간보대 학우 · 불러온 학우)
    ally: {
      idle: ['크눙이 화이팅!', '시험 기간보다 무섭다…', '끝나면 학식 먹자!', '오늘 수업은 없겠지…?', '우리 과가 최고야!', '다친 사람 없어?'],
      fight: ['여긴 못 지나가!', '어딜 감히!', '밀리지 마!', '과제보다 쉽네!', '한 놈도 안 보내!'],
      low: ['아얏!', '버, 버텨야 해…', '교수님 살려 주세요~'],
      down: ['으악, 잠깐 쉬고 올게…', '보건실 좀 다녀올게…'],
      come: ['불렀어, 크눙아?', '우리가 왔다!', '같이 싸우자!'],
      shield: ['이제 끄떡없어!'], rage: ['돌격이다—!'],
    },
    // ---------------- 진지 안의 학우들
    camp: {
      edu: ['자, 수업 시작한다!', '분필은 넉넉해!', '떠들면 분필 날아간다!'],
      hum: ['말에는 힘이 있다고!', '토론으로 이겨 주지!', '이의 있습니다!'],
      sci: ['실험은 계획대로!', '찌릿찌릿~', '전압 올려!'],
      art: ['이것도 작품이야!', '색칠해 주마!', '물감 아끼지 마!'],
      nurse: ['다친 사람은 이쪽으로!', '구급상자 준비 완료!', '금방 치료해 줄게!'],
      built: ['진지 완성!', '여기는 우리한테 맡겨!', '자리 잡았어!'],
      // 4레벨 스킬
      pencilRain: ['연필 준비— 쏟아부어!'], bellStorm: ['수업 끝—!!'], verdict: ['판결하겠습니다!'], roar: ['진묘수여, 깨어나라!'], overload: ['전압 최대로!'],
      bigBang: ['이건 좀 위험한 실험인데…!'], action: ['레디— 액션!'], mudWave: ['가마 뚜껑 열어!'], firstAid: ['응급 환자다! 다들 일어나!'], charge: ['돌격 앞으로—!'],
    },
    // ---------------- 적
    foe: {
      walk: ['뽀글뽀글…', '철썩! 철썩!', '길을 비켜라!', '다 잠기게 해 주마!', '금강의 뜻이다!', '축축하게 만들어 주지!', '저 건물로 가자~'],
      hit: ['아야!', '물 샌다~!', '앗 따가!', '그만 던져!'],
      die: ['꼬르륵…', '증발한다~', '다음엔 장마 때 온다…', '으아아 말라 간다…'],
      held: ['비켜, 비키라고!', '어푸어푸!', '왜 막는 거야!'],
      slow: ['어질어질…', '왜 이렇게 느려…', '졸려…'],
      revive: ['한 번 더 일어난다…'],
      drop: ['퐁당퐁당~', '나는야 물방울!'], fish: ['파닥파닥!', '빨리빨리!'], blob: ['출~렁~', '무겁다…'], spitter: ['퉤! 받아라!', '멀리서 쏴 주마!'],
      bubble: ['터지면 셋이 된다~', '둥실둥실~'], bubblet: ['나도 간다!'], mist: ['나 안 보이지~?', '스르르…'], icicle: ['차갑게 식혀 주마!', '꽁꽁!'],
      whirl: ['빙글빙글~', '어지럽지?'], snail: ['느려도 간다…', '쏙!'], frog: ['개굴! 폴짝!', '뛰어넘어 주지!'], weed: ['다 낫게 해 줄게~', '흐느적~'],
      snake: ['스스슥…', '느려지는 건 안 통해!'], crayfish: ['싹둑싹둑!', '집게 맛 볼래?'], jelly: ['흐물흐물~', '찌르면 따갑다~'], ghost: ['으스스…', '한 번으론 안 끝나…'],
    },
    // ---------------- 보스
    boss: {
      boss1: ['쿠르릉… 다 삼켜 주마!', '비켜라, 큰물 나가신다!'],
      catfish: ['피라미들아, 따라와라!', '이 수염이 안 보이느냐!'],
      mandarin: ['장군 나가신다! 길을 열어라!', '물창을 받아라!'],
      turtle: ['이 등껍질은 못 뚫을걸?', '천천히, 하지만 반드시 간다…'],
      jqueen: ['여왕의 품으로 오너라~', '다들 낫거라~'],
      spout: ['모조리 날려 주마!', '휘이이잉—!'],
      boss2: ['용이 되지 못한 한을 풀리라…', '금강은 내 것이다!'],
      dash: ['돌격이다—!'], knock: ['전부 날아가라!'], summon: ['나와라, 내 부하들!'], enrage: ['이제 봐주지 않는다!'],
      // 보스 스킬 (foes.js 의 bskill)
      bind: ['꼼짝 마라!', '그 진지, 묶어 주마!'], toss: ['날아가 버려라!'], swallow: ['통째로 삼켜 주마!'], blink: ['여기다!', '따라와 보시지!'], call: ['얘들아, 나와라!'],
    },
    // ---------------- 엄마곰 (스토리의 '엄마 곰의 말')
    mom: {
      walk: ['내 새끼야…', '엄마한테 오너라.', '왜 그 인간들 곁에 서 있니…', '넌 아직도 그대로구나…', '엄마 얼굴, 정말 기억 안 나니?', '이번엔 엄마랑… 같이 가자.'],
      summon: ['금강아, 일어나라!'], bind: ['가만히 있거라…', '움직이지 말거라.'], toss: ['비켜라!!'],
      enrage: ['너도 그 사람처럼… 날 두고 가는구나!!'],
      low: ['아직… 끝나지 않았다…!'],
    },
  };
  T.LINES = LINES;

  var G = null, host = null, list = [], v3 = null, nextT = 5, lastPhase = '', seen = [], lastMinor = 0;
  function pick(a) { return a[(Math.random() * a.length) | 0]; }
  function chance(p) { return Math.random() < p; }

  T.init = function (g) {
    G = g;
    if (window.KNU_SET && window.KNU_SET.touch) { T.GAP = [10, 16]; T.MAX = 2; T.EVERY = 4; }   // 휴대폰: 화면이 작아 시야를 가리므로 더 드물게 · 더 작게
    var css = document.createElement('style');
    css.textContent =
      '#ktalk { position: fixed; inset: 0; pointer-events: none; overflow: hidden; }' +
      '#ktalk .kb { position: absolute; left: 0; top: 0; max-width: 200px; padding: 5px 10px 6px; border-radius: 12px; font-size: 12.5px; font-weight: 800; line-height: 1.3; white-space: nowrap;' +
      '  color: #17233f; background: rgba(255,255,255,.95); border: 1.5px solid rgba(20,40,90,.55); box-shadow: 0 3px 10px rgba(0,0,0,.35); opacity: 0; transition: opacity .18s; will-change: transform; }' +
      '#ktalk .kb::after { content: ""; position: absolute; left: 50%; bottom: -6px; width: 9px; height: 9px; margin-left: -5px; background: inherit; border-right: inherit; border-bottom: inherit; transform: rotate(45deg); }' +
      '#ktalk .kb.on { opacity: 1; }' +
      '#ktalk .kb.hero { background: rgba(255,248,214,.97); border-color: #c98f12; font-size: 13.5px; }' +
      '#ktalk .kb.ally { background: rgba(232,246,255,.96); border-color: #3b78c4; }' +
      '#ktalk .kb.camp { background: rgba(240,255,238,.96); border-color: #3f9a5a; }' +
      '#ktalk .kb.foe { color: #e9f6ff; background: rgba(18,52,92,.93); border-color: #6fc8ff; }' +
      '#ktalk .kb.boss { color: #ffe2dc; background: rgba(54,10,18,.94); border-color: #ff6a5a; font-size: 14.5px; padding: 6px 12px 7px; }' +
      'html.knu-touch #ktalk .kb { max-width: 160px; padding: 3px 8px 4px; font-size: 11px; } html.knu-touch #ktalk .kb.hero { font-size: 11.5px; } html.knu-touch #ktalk .kb.boss { font-size: 12px; padding: 4px 9px 5px; }' +
      'body.cine #ktalk { display: none; }';
    document.head.appendChild(css);
    host = document.createElement('div'); host.id = 'ktalk';
    var ov = document.getElementById('overlay');
    ov.parentNode.insertBefore(host, ov.nextSibling);          // 체력 막대 위, 단추 · 창 아래
    requestAnimationFrame(tick);
  };

  // who: 말하는 것 (pos 가 있어야 함) · kind: hero / ally / camp / foe / boss · o: { dur, h(머리 위 높이), stay(쓰러져도 남음) }
  T.say = function (who, text, kind, o) {
    if (!T.on || !host || !who || !text) return null;
    o = o || {};
    var i, b, minor = kind !== 'boss' && kind !== 'hero' && !o.force, now = performance.now();
    if (minor && now - lastMinor < T.EVERY * 1000) return null;   // 자잘한 대사가 한꺼번에 몰리지 않게
    for (i = list.length - 1; i >= 0; i--) if (list[i].who === who) drop(i);
    if (list.length >= T.MAX) { if (kind !== 'boss' && kind !== 'hero' && !o.force) return null; drop(0); }
    b = { who: who, t: 0, dur: o.dur || Math.max(1.7, 1.0 + text.length * 0.11), h: o.h, stay: !!o.stay, el: document.createElement('div') };
    b.el.className = 'kb ' + (kind || 'ally'); b.el.textContent = text;
    host.appendChild(b.el); list.push(b); if (minor) lastMinor = now;
    who._said = performance.now();
    return b;
  };
  function drop(i) { var b = list[i]; if (b.el.parentNode) b.el.parentNode.removeChild(b.el); list.splice(i, 1); }
  function quiet(who, sec) { return who._said && performance.now() - who._said < (sec || 6) * 1000; }

  // ---------------- 다른 파일이 부르는 것
  T.hero = function (key, o) { var p = G && G.player; if (p && (p.alive || key === 'down') && LINES.hero[key]) return T.say(p, pick(LINES.hero[key]), 'hero', o); };
  T.ally = function (u, key, o) { if (u && LINES.ally[key]) return T.say(u, pick(LINES.ally[key]), 'ally', o); };
  // 진지: 스킬을 쓸 때(k = 스킬) · 평소 한마디(k 없음)
  T.camp = function (tw, k) {
    var key = k ? k.id : tw.type, a = LINES.camp[key];
    if (a && !(k && quiet(tw, 20))) return T.say(tw, pick(a), 'camp', { h: tw.model.top * tw.group.scale.x + 2.6, force: !!k });   // 스킬 외침은 진지마다 20초에 한 번만
  };
  // 적: foes.js 가 능력을 쓸 때 부름 (dash · summon · enrage · knock · revive) + 여기서 고르는 walk · hit · die · held · slow
  T.foe = function (e, key, o) {
    if (!e || !e.cfg) return;
    var c = e.cfg, id = (c.model || e.type).replace('_mini', ''), a;
    if (c.final) a = LINES.mom[key] || (key === 'hit' ? null : LINES.mom.walk);
    else if (c.boss) a = key === 'walk' ? LINES.boss[id] : LINES.boss[key] || LINES.boss[id];
    else if (key === 'walk') a = LINES.foe[id] && chance(0.6) ? LINES.foe[id] : LINES.foe.walk;
    else a = LINES.foe[key];
    if (a) return T.say(e, pick(a), c.boss ? 'boss' : 'foe', o);
  };

  // ---------------- 화면에 보이는 것만
  function onScreen(pos, h) {
    var c = G.camera; if (!c) return null;
    v3 = v3 || new window.THREE.Vector3();
    v3.set(pos.x, (pos.y || 0) + (h || 3), pos.z).project(c);
    if (v3.z > 1 || v3.x < -0.9 || v3.x > 0.9 || v3.y < -0.72 || v3.y > 0.82) return null;
    return [(v3.x * 0.5 + 0.5) * window.innerWidth, (-v3.y * 0.5 + 0.5) * window.innerHeight];
  }
  function heightOf(b) {
    var w = b.who;
    if (b.h) return b.h;
    return (w.barY || 4) + (w.isPlayer ? 1.9 : w.cfg && w.cfg.boss ? 2.2 : 1.3);
  }

  // ---------------- 아무나 한마디
  function chatter() {
    var st = G.state, p = G.player, bossOn = null, cands = [], i, e, u;
    for (i = 0; i < G.enemies.length; i++) { e = G.enemies[i]; if (e.alive && e.cfg.boss && e.state !== 'emerge') { bossOn = e; break; } }
    if (p.alive && !quiet(p, 9) && onScreen(p.pos)) cands.push(['hero', p], ['hero', p]);
    for (i = 0; i < G.blockers.length; i++) { u = G.blockers[i]; if (u.alive && !quiet(u, 12) && onScreen(u.pos)) cands.push(['ally', u]); }
    for (i = 0; i < G.towers.length; i++) { u = G.towers[i]; if (!quiet(u, 16) && onScreen(u.pos)) cands.push(['camp', u]); }
    var foes = [];
    for (i = 0; i < G.enemies.length; i++) { e = G.enemies[i]; if (e.alive && e.state !== 'emerge' && e.state !== 'enter' && !quiet(e, 10) && onScreen(e.pos)) foes.push(e); }
    for (i = 0; i < Math.min(4, foes.length); i++) cands.push(['foe', pick(foes)]);
    if (bossOn && !quiet(bossOn, 7) && onScreen(bossOn.pos)) cands.push(['foe', bossOn], ['foe', bossOn], ['foe', bossOn]);
    if (!cands.length) return;
    var c = pick(cands), who = c[1];
    if (c[0] === 'hero') {
      var key = st.phase === 'prep' ? 'prep' : p.hp < p.maxHp * 0.35 ? 'low' : bossOn ? (bossOn.cfg.final ? 'mom' : 'boss') : 'fight';
      if (key === 'fight' && !G.enemies.length) key = 'prep';
      T.hero(key);
    } else if (c[0] === 'ally') T.ally(who, who.hp < who.maxHp * 0.35 ? 'low' : who.target ? 'fight' : 'idle');
    else if (c[0] === 'camp') T.camp(who);
    else {
      var fk = who.blocker && chance(0.5) ? 'held' : (who.slowT > 0 || who.stun > 0) && chance(0.5) ? 'slow' : who.hp < who.maxHp * 0.4 && chance(0.5) ? 'hit' : 'walk';
      if (who.cfg.final && who.hp < who.maxHp * 0.25 && chance(0.5)) fk = 'low';
      T.foe(who, fk);
    }
  }
  // ---------------- 일이 생겼을 때 (새로 나옴 · 쓰러짐 · 웨이브가 바뀜)
  function events() {
    var st = G.state, p = G.player, i, e, u;
    if (st.phase !== lastPhase) {
      if (lastPhase === 'wave' && st.phase === 'prep' && chance(0.6)) T.hero('clear');
      lastPhase = st.phase;
    }
    if (p._tkAlive === undefined) p._tkAlive = p.alive;
    if (p._tkAlive !== p.alive) { p._tkAlive = p.alive; T.hero(p.alive ? 'up' : 'down', { stay: !p.alive, dur: 2.2 }); }
    for (i = 0; i < G.enemies.length; i++) {
      e = G.enemies[i];
      if (!e._tk) { e._tk = 1; seen.push(e); }
      if (e._tk === 1 && e.state !== 'emerge') {                // 막 걸어 나오기 시작
        e._tk = 2;
        if (e.cfg.boss && !e.cfg.final) { T.foe(e, 'walk', { dur: 3 }); if (chance(0.4)) setTimeout(function () { T.hero('boss'); }, 900); }
      }
    }
    for (i = seen.length - 1; i >= 0; i--) {                     // 쓰러진 적
      e = seen[i];
      if (e.alive) continue;
      seen.splice(i, 1);
      if (!e.cfg.boss && e.state === 'dying' && chance(0.04) && onScreen(e.pos)) T.foe(e, 'die', { stay: true, dur: 1.5 });
    }
    for (i = 0; i < G.blockers.length; i++) {
      u = G.blockers[i];
      if (!u._tk) { u._tk = 1; u._tkAlive = true; u._tkT = null; if (u.isHelper && chance(0.3)) T.ally(u, 'come'); }
      if (u._tkAlive !== u.alive) { u._tkAlive = u.alive; if (!u.alive && chance(0.2) && onScreen(u.pos)) T.ally(u, 'down', { stay: true, dur: 1.8 }); }
      if (u.target !== u._tkT) { u._tkT = u.target; if (u.target && chance(0.07) && !quiet(u, 5)) T.ally(u, 'fight'); }
      if (u.rageT > 0 && !u._tkR) { u._tkR = 1; if (chance(0.25)) T.ally(u, 'rage'); } else if (!(u.rageT > 0)) u._tkR = 0;
    }
    for (i = 0; i < G.towers.length; i++) { u = G.towers[i]; if (!u._tk) { u._tk = 1; if (chance(0.35)) T.say(u, pick(LINES.camp.built), 'camp', { h: u.model.top + 2.6 }); } }
  }

  var last = 0;
  function tick(now) {
    requestAnimationFrame(tick);
    var dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    if (!G || !G.player || !G.camera) return;
    var st = G.state, playing = (st.phase === 'prep' || st.phase === 'wave') && !st.paused && !G.editing, i, b, s;
    host.style.display = (st.phase === 'prep' || st.phase === 'wave') && !G.editing ? '' : 'none';
    if (playing) {
      events();
      nextT -= dt * (st.speed || 1);
      if (nextT <= 0) { nextT = T.GAP[0] + Math.random() * (T.GAP[1] - T.GAP[0]); if (T.on) chatter(); }
    }
    for (i = list.length - 1; i >= 0; i--) {
      b = list[i];
      if (playing) b.t += dt;
      var gone = b.who.removed || (!b.stay && b.who.alive === false);
      if (b.t >= b.dur || gone) { drop(i); continue; }
      s = onScreen(b.who.pos, heightOf(b));
      if (!s) { b.el.classList.remove('on'); continue; }
      b.el.classList.toggle('on', b.t < b.dur - 0.2);
      b.el.style.transform = 'translate(' + Math.round(s[0]) + 'px,' + Math.round(s[1] - 12) + 'px) translate(-50%,-100%)';
    }
  }
})();
