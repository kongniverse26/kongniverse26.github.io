/**
 * 공니버스 배포용 빌드 스크립트 (설치할 것 없음, Node만 있으면 됨)
 * GitHub Actions / Netlify가 배포할 때 자동으로 실행합니다. 직접 실행할 필요는 없어요.
 *
 * 하는 일
 *  1) games.json 검사 (쉼표 빠짐, id 중복, 상태 값 오타 등) → 문제가 있으면 배포를 멈추고 알려줌
 *  2) 사이트 파일을 _site 폴더로 복사하고 __SITE_URL__ 을 실제 주소로 바꿈
 *  3) 게임마다 g/게임id/index.html 생성
 *     → 카카오톡 · 인스타 DM 미리보기는 자바스크립트를 실행하지 않기 때문에,
 *       게임별 제목/썸네일이 박힌 작은 HTML을 만들어 두고 접속하면 game.html로 넘겨준다.
 */
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, '_site');
const EXCLUDE = new Set(['_site', 'tools', '.github', '.git', 'node_modules', 'netlify.toml', 'README.md', '.gitignore', '.DS_Store']);
const STATUSES = ['출시', '베타', '개발 중'];

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function die(msg) {
  console.error(`\n❌ ${msg}\n`);
  process.exit(1);
}

async function readJSON(file) {
  const text = await fs.readFile(path.join(root, file), 'utf8');
  try {
    return JSON.parse(text);
  } catch (e) {
    die(`${file} 형식이 잘못됐어요: ${e.message}\n   (마지막 항목 뒤 쉼표, 빠진 따옴표/쉼표를 확인해 보세요)`);
  }
}

const site = await readJSON('site.json');
const games = await readJSON('games.json');

// ---- 1) 검사 ----
if (!Array.isArray(games)) die('games.json은 [ ... ] 대괄호로 감싼 목록이어야 해요.');
const seen = new Set();
games.forEach((g, i) => {
  const where = `games.json ${i + 1}번째 게임`;
  for (const key of ['id', 'title', 'description', 'status']) {
    if (!g[key]) die(`${where}에 "${key}" 값이 없어요.`);
  }
  if (!/^[a-z0-9-]+$/.test(g.id)) die(`${where}의 id "${g.id}"는 영어 소문자, 숫자, - 만 쓸 수 있어요.`);
  if (seen.has(g.id)) die(`id "${g.id}"가 두 번 나와요. id는 게임마다 달라야 해요.`);
  seen.add(g.id);
  if (!STATUSES.includes(g.status)) die(`${where}의 status "${g.status}"는 "출시", "베타", "개발 중" 중 하나여야 해요.`);
  if (g.status !== '개발 중' && !g.playUrl) console.warn(`⚠️  "${g.title}"은(는) ${g.status} 상태인데 playUrl이 비어 있어요.`);
  if (g.thumbnail && !/^https?:/.test(g.thumbnail) && !existsSync(path.join(root, g.thumbnail))) {
    console.warn(`⚠️  "${g.title}" 썸네일 파일(${g.thumbnail})이 없어요 → 임시 카드 이미지로 표시됩니다.`);
  }
});
if (site.featuredId && !seen.has(site.featuredId)) console.warn(`⚠️  site.json의 featuredId "${site.featuredId}"인 게임이 없어요.`);

// ---- 2) 복사 + 주소 치환 ----
const siteUrl = (process.env.SITE_URL || process.env.URL || site.siteUrl || '').replace(/\/+$/, '');
if (!siteUrl) console.warn('⚠️  사이트 주소를 몰라서 미리보기 이미지 주소가 비어요. site.json의 siteUrl을 채워 주세요.');

await fs.rm(out, { recursive: true, force: true });
await fs.mkdir(out);
for (const name of await fs.readdir(root)) {
  if (!EXCLUDE.has(name)) await fs.cp(path.join(root, name), path.join(out, name), { recursive: true });
}
for (const name of await fs.readdir(out)) {
  if (!name.endsWith('.html')) continue;
  const file = path.join(out, name);
  await fs.writeFile(file, (await fs.readFile(file, 'utf8')).replaceAll('__SITE_URL__', siteUrl));
}

// ---- 3) 게임별 공유 페이지 ----
const abs = (p) => (/^https?:/.test(p) ? p : `${siteUrl}/${p.replace(/^\.?\//, '')}`);

for (const g of games) {
  const hasThumb = g.thumbnail && (/^https?:/.test(g.thumbnail) || existsSync(path.join(root, g.thumbnail)));
  const image = abs(hasThumb ? g.thumbnail : 'images/og-default.png');
  const target = g.hidden ? `../../game.html?id=${encodeURIComponent(g.id)}` : `../../#${g.id}`;   // 첫 화면(index.html) 안의 자세한 화면
  const title = `${g.title} | 공니버스`;
  const desc = g.status === '개발 중' ? `[출시 예정] ${g.description}` : g.description;
  const html = `<!doctype html>
<html lang="ko"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="공니버스">
<meta property="og:locale" content="ko_KR">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${esc(image)}">
<meta property="og:url" content="${esc(`${siteUrl}/g/${g.id}/`)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="${esc(g.hidden ? `${siteUrl}/game.html?id=${encodeURIComponent(g.id)}` : `${siteUrl}/`)}">
<meta http-equiv="refresh" content="0; url=${esc(target)}">
<script>location.replace(${JSON.stringify(target)});</script>
</head>
<body style="background:#070616;color:#f3f0ff;font-family:sans-serif;text-align:center;padding:40px">
<p><a style="color:#5cf2c0" href="${esc(target)}">공니버스 · ${esc(g.title)} 으로 이동하기</a></p>
</body></html>
`;
  const dir = path.join(out, 'g', g.id);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, 'index.html'), html);
}

console.log(`✅ 공니버스 빌드 완료: 게임 ${games.length}개, 사이트 주소 ${siteUrl || '(없음)'}`);
