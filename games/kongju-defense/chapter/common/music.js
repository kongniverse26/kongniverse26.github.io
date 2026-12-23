// 배경 음악 — 홈화면과 모든 챕터가 같이 쓰는 파일. 음원 파일 없이 브라우저가 그 자리에서 연주합니다 (Web Audio).
//   KNU_MUSIC.mode('home' | 'prep' | 'battle' | 'boss' | 'off')  — 분위기 바꾸기 (다음 박자에 자연스럽게 넘어감)
//   크기는 설정의 '음악' (../common/settings.js). 곡을 고치려면 아래 SONGS 의 화음(ch)과 가락(lead)을 바꾸면 됩니다.
(function () {
  'use strict';
  var M = window.KNU_MUSIC = {};
  var ctx = null, master = null, wet = null, noiseBuf = null, timer = null;
  var want = 'home', cur = null, song = null, step = 0, nextT = 0, muted = false, vol = 0.6;

  // 가락: [칸(16분음표), 음(미디 번호), 길이(칸)] — 한 마디 16칸
  var SONGS = {
    // 캠퍼스의 낮: 다장조, 느긋한 오르골
    home: {
      bpm: 84, lead: 'bell', pad: 0.05, arp: 0, drums: 0, bass: 'long',
      ch: [[48, 55, 64], [47, 55, 62], [45, 52, 60], [41, 53, 60], [48, 55, 64], [43, 55, 62], [41, 53, 60], [43, 55, 59]],
      lead_: [
        [[0, 76, 4], [4, 79, 4], [8, 76, 2], [10, 74, 2], [12, 72, 4]],
        [[0, 74, 6], [6, 71, 2], [8, 74, 4], [12, 67, 4]],
        [[0, 72, 4], [4, 76, 4], [8, 69, 8]],
        [[0, 69, 2], [2, 72, 2], [4, 77, 4], [8, 76, 4], [12, 72, 4]],
        [[0, 76, 4], [4, 79, 4], [8, 84, 4], [12, 83, 2], [14, 79, 2]],
        [[0, 81, 6], [6, 79, 2], [8, 74, 8]],
        [[0, 77, 2], [2, 76, 2], [4, 77, 2], [6, 81, 2], [8, 79, 4], [12, 76, 4]],
        [[0, 74, 8], [8, 67, 4], [12, 71, 4]],
      ],
    },
    // 싸움: 가단조, 달리는 베이스와 북
    battle: {
      bpm: 124, lead: 'brass', pad: 0.035, arp: 0.05, drums: 1, bass: 'drive',
      ch: [[45, 57, 60, 64], [41, 53, 57, 60], [48, 55, 60, 64], [43, 55, 59, 62], [45, 57, 60, 64], [41, 53, 57, 60], [48, 55, 60, 64], [43, 55, 59, 62]],
      lead_: [
        [[0, 69, 2], [2, 72, 2], [4, 76, 4], [8, 74, 2], [10, 72, 2], [12, 76, 4]],
        [[0, 77, 6], [6, 76, 2], [8, 72, 4], [12, 69, 4]],
        [[0, 67, 2], [2, 72, 2], [4, 76, 4], [8, 79, 4], [12, 76, 4]],
        [[0, 74, 6], [6, 71, 2], [8, 74, 4], [12, 79, 4]],
        [[0, 81, 4], [4, 79, 2], [6, 76, 2], [8, 81, 4], [12, 84, 4]],
        [[0, 81, 6], [6, 77, 2], [8, 72, 8]],
        [[0, 76, 2], [2, 79, 2], [4, 84, 4], [8, 83, 2], [10, 79, 2], [12, 76, 4]],
        [[0, 74, 4], [4, 79, 4], [8, 83, 4], [12, 86, 4]],
      ],
    },
    // 보스: 화성단음계, 더 빠르고 무겁게
    boss: {
      bpm: 138, lead: 'dark', pad: 0.04, arp: 0.045, drums: 2, bass: 'drive',
      ch: [[45, 57, 60, 64], [45, 57, 60, 64], [41, 53, 57, 60], [40, 52, 56, 59], [38, 50, 53, 57], [45, 57, 60, 64], [40, 52, 56, 59], [40, 52, 56, 59]],
      lead_: [
        [[0, 69, 2], [2, 69, 2], [4, 72, 2], [6, 69, 2], [8, 76, 4], [12, 72, 4]],
        [[0, 71, 2], [2, 72, 2], [4, 71, 2], [6, 69, 2], [8, 68, 8]],
        [[0, 69, 2], [2, 69, 2], [4, 72, 2], [6, 69, 2], [8, 77, 4], [12, 76, 4]],
        [[0, 76, 2], [2, 74, 2], [4, 72, 2], [6, 71, 2], [8, 68, 8]],
        [[0, 74, 4], [4, 77, 4], [8, 81, 4], [12, 77, 4]],
        [[0, 76, 6], [6, 72, 2], [8, 69, 8]],
        [[0, 71, 2], [2, 76, 2], [4, 80, 4], [8, 83, 4], [12, 80, 4]],
        [[0, 76, 8], [8, 64, 2], [10, 68, 2], [12, 71, 2], [14, 76, 2]],
      ],
    },
  };
  // 준비 시간: 홈과 같은 곡을 조금 빠르게, 가벼운 박자를 얹어서
  SONGS.prep = { bpm: 96, lead: 'bell', pad: 0.045, arp: 0.03, drums: 0.5, bass: 'long', ch: SONGS.home.ch, lead_: SONGS.home.lead_ };

  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function ensure() {
    if (ctx) return true;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
      // 은은한 울림 (되먹임 지연)
      var dl = ctx.createDelay(1); dl.delayTime.value = 0.29;
      var fb = ctx.createGain(); fb.gain.value = 0.32;
      var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400;
      wet = ctx.createGain(); wet.gain.value = 0.35;
      wet.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(master);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { ctx = null; }
    return !!ctx;
  }
  function setVol() { if (master) master.gain.setTargetAtTime(muted || want === 'off' ? 0 : vol * 0.55, ctx.currentTime, 0.25); }

  // 한 음: type 파형 · a 올라오는 시간 · echo 울림에 보낼지
  function note(type, f, t, dur, g, o) {
    o = o || {};
    var os = ctx.createOscillator(), gn = ctx.createGain(), a = o.a || 0.01, out = gn;
    os.type = type; os.frequency.setValueAtTime(f, t);
    if (o.vib) { var lf = ctx.createOscillator(), lg = ctx.createGain(); lf.frequency.value = 5.2; lg.gain.value = f * 0.006; lf.connect(lg); lg.connect(os.frequency); lf.start(t); lf.stop(t + dur + 0.3); }
    gn.gain.setValueAtTime(0.0001, t);
    gn.gain.linearRampToValueAtTime(g, t + a);
    if (o.pluck) gn.gain.exponentialRampToValueAtTime(Math.max(0.0002, g * 0.12), t + dur);
    else gn.gain.setValueAtTime(g, t + Math.max(a, dur - 0.04));
    gn.gain.linearRampToValueAtTime(0.0001, t + dur + (o.rel || 0.08));
    os.connect(gn);
    if (o.lp) { var fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(o.lp, t); if (o.sweep) fl.frequency.exponentialRampToValueAtTime(o.sweep, t + dur); gn.connect(fl); out = fl; }
    out.connect(master); if (o.echo) out.connect(wet);
    os.start(t); os.stop(t + dur + (o.rel || 0.08) + 0.05);
  }
  function hit(kind, t, g) {
    if (kind === 'kick') {
      var o = ctx.createOscillator(), gn = ctx.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.16);
      gn.gain.setValueAtTime(g, t); gn.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      o.connect(gn); gn.connect(master); o.start(t); o.stop(t + 0.25);
      return;
    }
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), gg = ctx.createGain(), dur = kind === 'snare' ? 0.14 : 0.045;
    s.buffer = noiseBuf; f.type = kind === 'snare' ? 'bandpass' : 'highpass'; f.frequency.value = kind === 'snare' ? 1900 : 7000;
    gg.gain.setValueAtTime(g, t); gg.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(gg); gg.connect(master); s.start(t); s.stop(t + dur + 0.02);
  }
  function leadNote(kind, m, t, dur) {
    if (kind === 'bell') { note('triangle', hz(m), t, dur, 0.16, { pluck: true, echo: true, rel: 0.25 }); note('sine', hz(m + 12), t, Math.min(dur, 0.3), 0.05, { pluck: true, echo: true }); }
    else if (kind === 'brass') { note('sawtooth', hz(m), t, dur * 0.95, 0.075, { a: 0.02, lp: 2200, echo: true, vib: dur > 0.5 }); note('square', hz(m - 12), t, dur * 0.95, 0.03, { a: 0.02, lp: 1200 }); }
    else { note('sawtooth', hz(m - 12), t, dur * 0.95, 0.1, { a: 0.015, lp: 1500, echo: true }); note('sawtooth', hz(m - 12) * 1.006, t, dur * 0.95, 0.06, { a: 0.015, lp: 1500 }); note('square', hz(m), t, dur * 0.9, 0.022, { lp: 2600, echo: true }); }
  }
  function playStep(s, t) {
    var bar = Math.floor(s / 16) % 8, i = s % 16, ch = song.ch[bar], sp = 60 / song.bpm / 4, k;
    if (i === 0) {                                             // 화음을 길게 깔아 줌
      for (k = 1; k < ch.length; k++) note('triangle', hz(ch[k]), t, sp * 16, song.pad, { a: 0.35, rel: 0.5, lp: 1400 });
      if (song.bass === 'long') note('sine', hz(ch[0]), t, sp * 15, 0.16, { a: 0.03, rel: 0.3 });
    }
    if (song.bass === 'long' && i === 8) note('sine', hz(ch[0] + 7), t, sp * 6, 0.09, { a: 0.03, rel: 0.3 });
    if (song.bass === 'drive' && i % 2 === 0) note('triangle', hz(ch[0] + (i % 4 === 2 ? 12 : 0) - (song.drums > 1 ? 0 : 0)), t, sp * 1.7, 0.2, { pluck: true, lp: 700 });
    if (song.arp && i % 2 === 0) { var ar = ch[1 + ((i / 2) % (ch.length - 1))] + 12; note('square', hz(ar), t, sp * 1.6, song.arp, { pluck: true, lp: 2600, echo: true }); }
    if (song.drums >= 1) {
      if (i === 0 || i === 8 || (song.drums > 1 && (i === 4 || i === 12 || i === 14)) || (i === 10 && bar % 2)) hit('kick', t, 0.5);
      if (i === 4 || i === 12) hit('snare', t, 0.16);
      if (i % 2 === 0) hit('hat', t, i % 4 === 2 ? 0.07 : 0.04);
      if (song.drums > 1 && i % 2) hit('hat', t, 0.03);
    } else if (song.drums > 0 && (i === 4 || i === 12 || i === 10)) hit('hat', t, 0.05);
    var ln = song.lead_[bar];
    for (k = 0; k < ln.length; k++) if (ln[k][0] === i) leadNote(song.lead, ln[k][1], t, ln[k][2] * sp);
  }
  function tick() {
    if (!ctx || ctx.state !== 'running') return;
    if (want !== cur && (cur === null || step % 4 === 0)) {   // 박자에 맞춰 넘어감
      cur = want; song = SONGS[cur] || null; step = 0; nextT = Math.max(nextT, ctx.currentTime + 0.06); setVol();
    }
    if (!song) return;
    if (nextT < ctx.currentTime - 0.3) nextT = ctx.currentTime + 0.05;       // 탭이 쉬다 돌아왔을 때 밀린 음을 한꺼번에 내지 않게
    while (nextT < ctx.currentTime + 0.25) { playStep(step, nextT); step++; nextT += 60 / song.bpm / 4; }
  }
  function unlock() {
    if (!ensure()) return;
    if (ctx.state === 'suspended') ctx.resume();
    if (!timer) { timer = setInterval(tick, 60); setVol(); }
  }
  M.mode = function (m) { if (m !== want) { want = m; if (ctx) setVol(); } };
  M.volume = function (v) { vol = Math.max(0, Math.min(1, v)); if (ctx) setVol(); };
  M.mute = function (b) { muted = !!b; if (ctx) setVol(); };
  M.unlock = unlock;

  var SET = window.KNU_SET;
  if (SET) { vol = SET.v.music; SET.on(function (k, v) { if (k === 'music') M.volume(v); }); }
  else { try { var sv = parseFloat(localStorage.getItem('kongju_demo_music')); if (!isNaN(sv)) vol = sv; } catch (e) {} }
  // 브라우저는 사용자가 한 번 누르기 전에는 소리를 못 냄 → 처음 누를 때 시작
  ['pointerdown', 'keydown'].forEach(function (ev) { window.addEventListener(ev, unlock, { capture: true, passive: true }); });
  document.addEventListener('visibilitychange', function () { if (ctx) { if (document.hidden) ctx.suspend(); else ctx.resume(); } });
  // 영상(시네마)이 재생되는 동안은 음악을 멈춤
  document.addEventListener('play', function (e) { if (e.target && e.target.tagName === 'VIDEO' && !e.target.muted) M.mute(true); }, true);
  ['pause', 'ended'].forEach(function (ev) { document.addEventListener(ev, function (e) { if (e.target && e.target.tagName === 'VIDEO') M.mute(false); }, true); });
})();
