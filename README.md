# ♥ 공니버스 KONIVERSE

공주대에서 시작된 인디 게임 유니버스. 순수 HTML/CSS/JS 정적 사이트입니다. 빌드 도구는 필요 없습니다.

## 처음 한 번만 고칠 것
| 파일 | 고칠 내용 |
|---|---|
| `site.json` | `instagram`(@ 없이 아이디만), `email`, `featuredId`(메인에 크게 보일 게임 id) |
| `games.json` | 공포게임 제목 `신관의 밤 (가제)`, 공주대숲 `playUrl`(실제 배포 주소), 플레이 시간 |
| `about.html` | `[이름]`, `[예: Unity, Godot, JavaScript]`, 소개 문장 |

## 새 게임 추가하기
1. `games.json` 맨 마지막 항목의 `}` 뒤에 쉼표 `,`를 붙입니다.
2. 아래 블록을 붙여넣고 내용을 바꿉니다.
```json
  {
    "id": "my-new-game",
    "title": "새 게임 이름",
    "description": "짧은 소개 1~2문장",
    "thumbnail": "images/my-new-game.png",
    "playUrl": "https://게임주소 또는 games/my-new-game/index.html",
    "tags": ["퍼즐"],
    "playTime": "약 10분",
    "status": "출시",
    "releasedAt": "2027-01-15",
    "controls": ["이동 : 방향키", "점프 : Space"]
  }
```
3. 썸네일 이미지를 `images/` 폴더에 넣습니다 (16:10 비율 권장, 예: 1280×800). 없으면 제목으로 된 임시 카드가 자동으로 나옵니다.
4. 저장하고 GitHub에 올리면(아래 참고) 1~2분 뒤 사이트에 뜹니다.

규칙
- `id`: 영어 소문자·숫자·`-`만, 게임마다 다르게. 주소에 쓰입니다 (`game.html?id=my-new-game`).
- `status`: `"출시"`, `"베타"`, `"개발 중"` 중 하나. `개발 중`이면 플레이 버튼 대신 인스타 안내가 나옵니다.
- 선택 항목: `controls`(조작법, `"이름 : 키"` 형식), `screenshots`(이미지 경로 목록), `aspect`(세로 게임이면 `"9 / 16"`).
- games.json 순서 = 메인 화면에 보이는 순서와 WORLD 번호.
- 게임 파일을 사이트에 같이 올리려면 `games/폴더이름/`에 넣고 `playUrl`을 `games/폴더이름/index.html`로.

실수로 쉼표 등을 빼먹으면 배포가 멈추고 GitHub의 **Actions** 탭에 한국어로 이유가 표시됩니다. 사이트는 이전 버전 그대로 유지됩니다.

## 내 컴퓨터에서 미리 보기
`index.html`을 더블클릭하면 브라우저 보안 때문에 `games.json`을 읽지 못합니다. 아래 중 하나로 여세요.
- VS Code → 확장 **Live Server** 설치 → `index.html` 우클릭 → *Open with Live Server*
- 터미널에서 폴더로 이동 후 `python -m http.server` → 브라우저에서 `http://localhost:8000`

## GitHub Pages 배포
1. GitHub 가입 → 오른쪽 위 **+** → **New repository**.
2. 저장소 이름을 **`내아이디.github.io`** 로 만듭니다 (Public). → 사이트 주소가 `https://내아이디.github.io` 로 깔끔해져 인스타 프로필 링크로 쓰기 좋습니다.
3. 저장소 화면에서 **uploading an existing file** 클릭 → 이 폴더 안의 모든 파일·폴더를 끌어다 놓기 → **Commit changes**.
   - ⚠️ `.github` 폴더는 숨김 폴더라 끌어다 놓기에서 빠질 수 있습니다. 빠졌다면 **Add file → Create new file**, 이름 칸에 `.github/workflows/deploy.yml` 입력, 내용 붙여넣기 → Commit. (GitHub Desktop 앱을 쓰면 이 문제가 없습니다.)
4. 저장소 **Settings → Pages → Build and deployment → Source** 를 **GitHub Actions** 로 바꿉니다.
5. **Actions** 탭에서 "공니버스 배포"가 초록 체크가 되면 완료. `https://내아이디.github.io` 접속!
6. 이후에는 파일을 수정해서 올릴 때마다 자동으로 다시 배포됩니다.

## 인스타 / 카톡 공유
- 게임 페이지의 **링크 복사 / 공유하기**는 `https://사이트/g/게임id/` 주소를 줍니다. 이 주소는 배포 때 자동으로 만들어지는 페이지로, 카톡·인스타 DM에서 **게임 제목 + 썸네일** 미리보기가 뜨고, 누르면 게임 페이지로 이동합니다.
- 썸네일이 없는 게임은 `images/og-default.png`(공니버스 로고 이미지)가 미리보기로 쓰입니다. 원본은 `tools/og-image.html`.
- 카카오톡은 미리보기를 오래 저장해 둡니다. 썸네일을 바꿨는데 예전 것이 나오면 [카카오 공유 디버거](https://developers.kakao.com/tool/debugger/sharing)에서 주소를 넣고 캐시 초기화.

## Netlify로 올린다면
Netlify에서 이 저장소를 연결하면 `netlify.toml` 설정대로 자동 배포됩니다(추가 설정 없음).
