// 챕터 1 — 게임 수치. 밸런스를 바꾸려면 이 파일만 고치면 됩니다.
window.CH1 = window.CH1 || {};
(function (G) {
  G.CFG = {
    hqHp: 20,            // 대학본부 체력 (적이 들어올 때마다 깎임)
    startGold: 350,
    prepTime: 20,        // 웨이브 사이 준비 시간 (초)

    player: {
      name: '크눙이', hp: 620, regen: 9, speed: 12.5, radius: 1.0,
      range: 21, damage: 36, period: 0.62, windup: 0.14, bookSpeed: 48,
      respawn: 6, blockMax: 3,
    },
    skills: {
      // Q: 크눙이 곁에 학우 count 명이 나타나 time 초 동안 싸움 (engage = 적을 붙잡으러 가는 거리, period = 때리는 간격)
      q: { name: '학우들아, 도와줘!', key: 'Q', cd: 24, count: 3, time: 20, hp: 260, damage: 22, period: 0.8, engage: 9 },
      // W: 크눙이 둘레 radius 안의 모든 적에게 피해 + 잠깐 기절
      w: { name: '벼락치기', key: 'W', cd: 12, radius: 14, damage: 200, stun: 0.8 },
    },

    // 금강에서 올라온 물속성 적
    // 적 23종: 수치·능력은 ../common/foes.js 에서 (모든 챕터 공통)
    enemies: window.KNU_FOES.stats,
    hpGrowth: 0.15,      // 웨이브마다 적 체력이 이만큼씩 늘어남

    // 타워: 단과대 임시 진지 5종 × 레벨 1~5 — 수치는 ../common/camps.js 에서 (모든 챕터 공통)
    towers: window.KNU_CAMPS.towers,
    sellRate: 0.6,

    // 타워 건설 자리 [x, z] (m, 게임 좌표). 타워는 이 자리에만 세울 수 있음.
    // 비워 두면([]) 적의 길을 보고 자동으로 18곳을 고름.
    pads: [
      [-5.5, -6.5], [17.5, -4.0], [-5.5, -19.5], [47.5, -16.5], [-20.0, -28.0], [32.5, -20.0],
      [63.0, 17.5], [-34.0, 13.0], [-35.0, 1.5], [45.0, 18.5], [5.0, 7.5], [-8.5, 29.5],
      [35.5, 1.5], [-24.0, -12.0],
    ],

    // 적의 동선: 길마다 거쳐 가는 곳 [x, z] (m, 게임 좌표). 차례로 들른 뒤 본부 현관으로 감.
    // 적지 않은 길은 현관까지 가장 빠른 길로 옴. (진지 자리 편집 모드의 [적 동선] 에서 고칠 수 있음)
    routes: {
      '서쪽길':  [[-51.0, -32.0], [-41.5, -29.5], [-26.0, -23.0], [-8.5, -18.5]],
      '북쪽길':  [[-9.0, 45.5], [-6.5, 33.5], [-5.0, 22.0], [-1.5, 10.5], [0.5, -3.0]],
      '남서쪽길': [[-54.5, 39.0], [-50.5, 29.5], [-44.0, 9.0], [-38.5, -11.5], [-30.5, -24.0], [-15.5, -20.5], [-5.5, -19.5]],
      '남동쪽길': [[46.5, 58.5], [49.5, 47.5], [50.5, 33.0], [53.5, 21.0], [55.5, 8.0], [58.0, -3.0], [30.5, -7.5]],
      '동쪽길':  [[67.5, 0.0], [55.5, -1.0], [47.0, -5.0], [34.5, -6.0], [22.5, -8.0]],
    },

    // 적이 나오는 곳 [x, z] (m, 게임 좌표). 적은 길만 지도 자료의 기본 자리 대신 여기서 나옴.
    spawns: {
      '서쪽길':  [-65.5, -35.5],
      '북쪽길':  [-11.0, 58.5],
      '남서쪽길': [-58.0, 52.0],
      '남동쪽길': [45.5, 64.0],
      '남쪽길':  [18.0, 78.0],
      '동쪽길':  [81.5, 3.5],
    },

    // 없앤 길: 이 길로는 적이 안 나옴. 웨이브에서 이 길로 오던 적은 남은 길로 골고루 나눠서 옴.
    closed: ['남쪽길'],

    // 웨이브: [적, 수, 간격(초), 나오는 길, 시작 지연(초)]
    waves: [
      { groups: [['drop', 10, 1.5, '남쪽길', 0]] },
      { groups: [['drop', 10, 1.2, '남쪽길', 0], ['drop', 8, 1.4, '서쪽길', 4]] },
      { groups: [['drop', 10, 1.1, '남서쪽길', 0], ['fish', 8, 0.9, '남동쪽길', 6], ['drop', 6, 1.2, '동쪽길', 12]] },
      { groups: [['blob', 5, 3.2, '남쪽길', 0], ['drop', 14, 0.9, '서쪽길', 3], ['fish', 10, 0.8, '동쪽길', 10]] },
      { groups: [['drop', 12, 0.8, '남쪽길', 0], ['spitter', 5, 2.2, '남서쪽길', 4], ['boss1', 1, 1, '남쪽길', 12], ['fish', 10, 0.7, '남동쪽길', 16]] },
      { groups: [['spitter', 8, 1.8, '서쪽길', 0], ['blob', 7, 2.6, '남동쪽길', 2], ['fish', 16, 0.6, '북쪽길', 8], ['drop', 16, 0.7, '남쪽길', 12]] },
      { groups: [['drop', 18, 0.6, '남서쪽길', 0], ['drop', 18, 0.6, '남동쪽길', 1], ['blob', 9, 2.2, '남쪽길', 5], ['fish', 14, 0.6, '동쪽길', 10], ['spitter', 8, 1.6, '북쪽길', 12]] },
      { groups: [['spitter', 12, 1.3, '남쪽길', 0], ['blob', 10, 2.2, '서쪽길', 2], ['fish', 22, 0.5, '남동쪽길', 6], ['blob', 6, 2.4, '동쪽길', 14], ['drop', 24, 0.5, '북쪽길', 14]] },
      { groups: [['blob', 10, 1.8, '남쪽길', 0], ['blob', 8, 2.0, '남서쪽길', 2], ['spitter', 14, 1.1, '동쪽길', 4], ['drop', 40, 0.4, '서쪽길', 8], ['fish', 26, 0.45, '남동쪽길', 12], ['boss1', 1, 1, '북쪽길', 16]] },
      { groups: [['drop', 30, 0.45, '남쪽길', 0], ['fish', 24, 0.45, '서쪽길', 2], ['blob', 12, 1.7, '남동쪽길', 4], ['spitter', 14, 1.1, '남서쪽길', 6], ['boss2', 1, 1, '남쪽길', 14],
                  ['boss1', 1, 1, '동쪽길', 20], ['blob', 10, 1.6, '북쪽길', 22], ['drop', 30, 0.4, '동쪽길', 26], ['fish', 20, 0.4, '남쪽길', 32]] },
    ],
    waveBonus: function (n) { return 50 + n * 12; },
  };
  // 챕터 1 웨이브: 챕터가 높을수록 몹 종류·수가 늘어남 (../common/foes.js 의 F.waves). 위 waves 는 나오는 길 이름만 씀
  G.CFG.waves = window.KNU_FOES.waves(1, G.CFG.waves);

  // ------------------------------------------------------------ 효과음 (파일 없이 소리를 직접 만들어 냄)
  var ctx = null, last = {}, muted = false, master = null;
  var noiseBuf = null;
  function ensure() {
    if (ctx) return true;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = 0.35 * (function () { try { var v = parseFloat(localStorage.getItem("kongju_demo_sfx")); return isNaN(v) ? 1 : Math.max(0, Math.min(1, v)); } catch (e) { return 1; } })();   /* 홈 설정의 효과음 크기 */ master.connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.6, ctx.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { ctx = null; }
    return !!ctx;
  }
  function tone(type, f0, f1, dur, vol, delay) {
    var t = ctx.currentTime + (delay || 0), o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(ftype, f0, f1, dur, vol, delay) {
    var t = ctx.currentTime + (delay || 0), s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; f.type = ftype; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur + 0.02);
  }
  var SOUNDS = {
    throw: function () { noise('bandpass', 1800, 700, 0.09, 0.25); },
    hit: function () { tone('sine', 220, 90, 0.08, 0.35); },
    splash: function () { noise('lowpass', 2400, 300, 0.22, 0.4); tone('sine', 520, 180, 0.15, 0.12); },
    big: function () { noise('lowpass', 1600, 120, 0.45, 0.8); tone('sine', 120, 40, 0.45, 0.7); },
    dash: function () { noise('highpass', 600, 3000, 0.18, 0.35); },
    build: function () { tone('triangle', 440, 440, 0.09, 0.3); tone('triangle', 660, 660, 0.12, 0.3, 0.09); },
    coin: function () { tone('square', 1200, 1600, 0.06, 0.08); },
    horn: function () { tone('sawtooth', 196, 196, 0.35, 0.22); tone('sawtooth', 294, 294, 0.5, 0.22, 0.3); },
    hurt: function () { tone('square', 150, 70, 0.35, 0.3); noise('lowpass', 500, 100, 0.3, 0.4); },
    deny: function () { tone('square', 160, 120, 0.12, 0.15); },
    win: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone('triangle', f, f, 0.3, 0.3, i * 0.16); }); },
    lose: function () { [392, 330, 262, 196].forEach(function (f, i) { tone('sawtooth', f, f, 0.4, 0.2, i * 0.25); }); },
    spit: function () { tone('sine', 700, 300, 0.1, 0.12); },
  };
  G.Sfx = {
    unlock: function () { if (ensure() && ctx.state === 'suspended') ctx.resume(); },
    play: function (name) {
      if (muted || !ctx || !SOUNDS[name]) return;
      var now = performance.now();
      if (last[name] && now - last[name] < 45) return;
      last[name] = now;
      try { SOUNDS[name](); } catch (e) { /* 소리는 없어도 게임은 계속 */ }
    },
    toggle: function () { muted = !muted; return muted; },
    volume: function (v) { if (master) master.gain.value = 0.35 * v; },   // 설정 창에서 바꾸면 바로 반영 (../common/settings.js)
  };
})(window.CH1);
