// 게임 화면의 은은한 붉은 빛 (모든 챕터 공통) — 엄마 곰의 저주. 홈화면보다 연하게
//  세기를 바꾸려면 POWER 만 고치면 됨: 0 = 원래 낮 색, 1 = 홈화면만큼 진하게
(function () {
  var POWER = 0.45;
  // 화면 가장자리의 붉은 기운 (지도 바로 위, 글자·버튼 아래. 클릭은 그대로 통과)
  var d = document.createElement('div');
  d.id = 'red-glow';
  d.style.cssText = 'position:fixed;inset:0;pointer-events:none;background:' +
    'radial-gradient(ellipse at 50% 45%, rgba(150,20,10,' + (0.22 * POWER) + ') 30%, rgba(95,8,5,' + (0.85 * POWER) + ') 100%)';
  var game = document.getElementById('game');
  if (game) game.insertAdjacentElement('afterend', d);
  // world.js 가 조명을 만든 뒤 부름
  window.KNU_RED = function (scene, sun, hemi) {
    function mix(c, hex) { c.lerp(c.clone().set(hex), POWER); }
    mix(sun.color, 0xff6a48);
    mix(hemi.color, 0xff7a66); mix(hemi.groundColor, 0x6a2a20);
    mix(scene.fog.color, 0x7a2a22); mix(scene.background, 0x4a1a14);
    scene.environmentIntensity *= 1 - 0.35 * POWER;
  };
})();
