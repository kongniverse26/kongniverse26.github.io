/* =========================================================
   공니버스 공통 스크립트
   - games.json / site.json 불러오기
   - 로고 · 헤더 · 푸터, 임시 썸네일, 상태 배지, 링크 복사 / 공유
   ========================================================= */
(function () {
  'use strict';

  // 상태별 표시 정보 (games.json의 status 값과 정확히 같아야 함)
  const STATUS = {
    '출시':   { key: 'live', sticker: 'PLAY!', order: 0 },
    '베타':   { key: 'beta', sticker: 'BETA!', order: 1 },
    '개발 중': { key: 'dev',  sticker: 'SOON',  order: 2 },
  };

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));

  function hash(str) {
    let h = 7;
    for (const ch of String(str)) h = (h * 31 + ch.codePointAt(0)) >>> 0;
    return h;
  }

  // ---------- 데이터 불러오기 ----------
  async function fetchJSON(url) {
    const res = await fetch(url, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`${url} 을(를) 불러오지 못했어요 (${res.status})`);
    return res.json();
  }

  let cache;
  function load() {
    if (!cache) {
      cache = Promise.all([fetchJSON('site.json'), fetchJSON('games.json')]).then(([site, games]) => ({
        site,
        games: games.map((g) => ({
          ...g,
          tags: Array.isArray(g.tags) ? g.tags : [],
          status: STATUS[g.status] ? g.status : '개발 중',
        })),
      }));
    }
    return cache;
  }

  function fail(container, err) {
    console.error(err);
    const isFile = location.protocol === 'file:';
    container.innerHTML = `<div class="wrap"><div class="box error-box">
      <strong>게임 목록을 불러오지 못했어요.</strong>
      <p>${isFile
        ? '파일을 더블클릭해서 열면 브라우저 보안 때문에 <code>games.json</code>을 읽을 수 없어요. VS Code의 <b>Live Server</b>나 <code>python -m http.server</code>로 열어 주세요.'
        : '<code>games.json</code>의 쉼표·따옴표가 빠지지 않았는지 확인해 주세요.'}</p>
      <p class="muted">${esc(err.message)}</p></div></div>`;
  }

  // ---------- 정렬 / 판별 ----------
  const sortGames = (list) => [...list].sort((a, b) =>
    STATUS[a.status].order - STATUS[b.status].order ||
    String(b.releasedAt || '').localeCompare(String(a.releasedAt || '')));

  const isPlayable = (g) => g.status !== '개발 중' && !!g.playUrl;
  const gameLink = (g, extra = '') => `game.html?id=${encodeURIComponent(g.id)}${extra}`;
  const pad = (i) => String(i + 1).padStart(2, '0');
  const worldNo = (i) => `WORLD ${pad(i)}`;

  function formatDate(s) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || '');
    return m ? `${m[1]}.${m[2]}.${m[3]}` : '';
  }

  // ---------- 조각 HTML ----------
  const badge = (g) => `<span class="badge badge--${STATUS[g.status].key}">${esc(g.status)}</span>`;

  // 손그림 두들 (썸네일 장식용)
  const DOODLES = [
    '<svg viewBox="0 0 100 100"><g fill="none" stroke="#111" stroke-width="3" stroke-linecap="round"><circle cx="50" cy="50" r="9"/><path d="M50 41c-6-14 6-24 9-12 2 7-4 10-9 12zM59 50c14-6 24 6 12 9-7 2-10-4-12-9zM50 59c6 14-6 24-9 12-2-7 4-10 9-12zM41 50c-14 6-24-6-12-9 7-2 10 4 12 9z"/><circle cx="78" cy="80" r="4"/></g></svg>',
    '<svg viewBox="0 0 100 100"><path d="M50 82C22 62 14 46 22 34c7-10 21-9 28 3 7-12 21-13 28-3 8 12 0 28-28 48z" fill="#d33a3a" stroke="#111" stroke-width="3" stroke-linejoin="round"/><path d="M30 40c2-5 6-7 10-7" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>',
    '<svg viewBox="0 0 100 100"><path d="M50 14l9 24 26 2-20 16 7 26-22-15-22 15 7-26-20-16 26-2z" fill="none" stroke="#111" stroke-width="3" stroke-linejoin="round"/><path d="M84 18l3 7M90 30l6 1" stroke="#111" stroke-width="3" stroke-linecap="round"/></svg>',
    '<svg viewBox="0 0 100 100"><path d="M52 50c0-4-7-4-7 1 0 8 13 8 14-1 1-12-17-15-21-3-5 15 13 25 26 17 14-9 11-33-6-38C40 21 22 33 24 52c2 20 25 30 44 22" fill="none" stroke="#111" stroke-width="3" stroke-linecap="round"/></svg>',
  ];

  // 썸네일: 손그림 두들 + 제목으로 된 임시 카드를 항상 깔고, 이미지가 있으면 위에 덮는다.
  // 이미지 파일이 없거나 깨지면 자동으로 임시 카드가 보인다.
  function thumb(g, index) {
    const h = hash(g.id);
    const img = g.thumbnail
      ? `<img src="${esc(g.thumbnail)}" alt="${esc(g.title)} 썸네일" loading="lazy" onerror="this.remove()">`
      : '';
    return `<div class="thumb">
      <div class="ph" aria-hidden="true">
        <span class="ph-no">${index != null ? worldNo(index) : 'KONIVERSE'}</span>
        <span class="ph-doodle" style="rotate:${-14 + (h % 28)}deg">${DOODLES[h % DOODLES.length]}</span>
        <span class="ph-title">${esc(g.title)}</span>
        <span class="ph-script">${g.status === '개발 중' ? 'coming soon~' : 'play now!'}</span>
      </div>${img}</div>`;
  }

  const tagList = (g) => g.tags.length
    ? `<ul class="tags">${g.tags.map((t) => `<li>#${esc(t)}</li>`).join('')}</ul>` : '';

  // CSS로 만든 텍스트 로고: 굵은 '공니버스' + 빨간 하트 + 필기체 영문
  const logoHTML = () => '<span class="logo-text">공니버스<i class="logo-heart" aria-hidden="true">♥</i></span><span class="logo-en">koniverse</span>';

  const ICON = {
    insta: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z"/></svg>',
    search: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  };

  // ---------- 헤더 / 푸터 ----------
  function renderChrome() {
    const page = document.body.dataset.page;
    const header = document.getElementById('site-header');
    if (header) {
      header.innerHTML = `<div class="header-inner">
        <a class="logo" href="./" aria-label="공니버스 홈">${logoHTML()}</a>
        <a class="pill-btn" data-insta-link href="#" target="_blank" rel="noopener" aria-label="공니버스 인스타그램">
          <span class="hide-sm">Follow</span><span class="pill-ico">${ICON.insta}</span></a>
      </div>`;
    }
    const footer = document.getElementById('site-footer');
    if (footer) {
      footer.innerHTML = `<div class="footer-inner">
        <a class="logo" href="./" aria-label="공니버스 홈">${logoHTML()}</a>
        <p class="footer-links">
          <a href="about.html">만든 사람</a>
          <a data-insta-link href="#" target="_blank" rel="noopener" data-insta-handle>인스타그램</a>
          <a data-email-link href="#" data-email>이메일</a>
        </p>
        <p class="muted">© ${new Date().getFullYear()} 공니버스 · made with ♥ in Kongju</p></div>`;
    }
  }

  const instaUrl = (site) => `https://www.instagram.com/${encodeURIComponent(site.instagram || '')}/`;

  // site.json 값을 페이지의 data-* 자리에 채워 넣는다
  function applySite(site) {
    document.querySelectorAll('[data-insta-link]').forEach((a) => { a.href = instaUrl(site); });
    document.querySelectorAll('[data-insta-handle]').forEach((el) => { el.textContent = '@' + site.instagram; });
    document.querySelectorAll('[data-email-link]').forEach((a) => { a.href = 'mailto:' + site.email; });
    document.querySelectorAll('[data-email]').forEach((el) => { el.textContent = site.email; });
  }

  // ---------- 토스트 / 복사 / 공유 ----------
  let toastEl, toastTimer;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2000);
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch { /* 무시 */ }
      ta.remove();
      return ok;
    }
  }

  // 공유용 주소: 배포된 사이트에서는 미리보기(썸네일)가 뜨는 /g/게임id/ 주소를 쓴다.
  // (내 컴퓨터에서 테스트할 때는 /g/ 페이지가 없으므로 game.html 주소를 쓴다)
  function shareUrl(g) {
    const local = ['localhost', '127.0.0.1', ''].includes(location.hostname);
    const path = local ? gameLink(g) : `g/${encodeURIComponent(g.id)}/`;
    return new URL(path, location.href).href;
  }

  renderChrome();

  window.GV = {
    STATUS, ICON, esc, load, fail, sortGames, isPlayable, gameLink, pad, worldNo, formatDate,
    badge, thumb, tagList, logoHTML, applySite, instaUrl, toast, copyText, shareUrl,
  };
})();
