/* 공니버스 소개 페이지 */
(async function () {
  'use strict';
  const list = document.getElementById('about-games');
  try {
    const { site, games } = await GV.load();
    GV.applySite(site);
    list.innerHTML = games.filter((g) => !g.hidden).map((g) => `<li><a href="${GV.gameLink(g)}">
      <span>${GV.esc(g.title)}</span>${GV.badge(g)}</a></li>`).join('');
  } catch (err) {
    GV.fail(list, err);
  }
})();
