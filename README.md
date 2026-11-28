# 늘담스테이 · Nldam Stay — 게스트 가이드

서울역 숙소 **늘담스테이**(용산구 만리재로24가길 7, 2층 101호)의 모바일 게스트 가이드 웹 앱입니다.
설치나 로그인 없이 링크만 열면 되고, **한국어 / English / 中文 / 日本語** 4개 국어를 지원합니다.

- 오시는 길 — 네이버 지도 · 카카오맵 · 구글 지도, 걷는 길 지도 사진, 걷는 길 영상, 택시용 한글 주소 복사
- 사용법 — 현관 비밀번호, 와이파이(원클릭 복사), 가전제품 매뉴얼(도어락·보일러·에어컨·세탁기/건조기, 펼침 카드), 주방·TV, 이용 규칙
- 쓰레기 — 테라스 분리수거 안내
- 퇴실 — 11:00 체크리스트(진행 표시)
- 그 밖에 공간 소개(사진으로 보는 다이닝·침실·주방·욕실·세탁실), 주변 편의(편의점·마트·식당·약국·서울로7017), 문의·긴급 연락

## 실행 / 빌드

```bash
npm run build            # 4개 국어 검증 + dist/ 생성
npm run build:preview    # 위 + .preview/neuldam-guide-preview.html (이미지·언어 데이터 인라인, 파일 하나로 열림)
npm run preview          # dist/ 를 http://localhost:4173 에서 서빙
```

Node가 없는 환경에서는 같은 일을 하는 `python3 build.py [--preview]` 도 있습니다.
빌드는 다음을 확인하고 하나라도 어긋나면 실패합니다.

- `i18n/*.json` 4개 파일의 키 구조와 배열 길이가 완전히 같은지
- 현관 비밀번호(`0055*`), 와이파이, 네이버 지도 링크, 영상 ID가 앱에 들어 있는지
- 하단 내비게이션이 5개인지, "호스트에게 전화" 안내가 들어가지 않았는지

빌드는 `dist/index.html`에 캐시 버스팅 값을 박아 넣습니다 — CSS·JS는 `?v=<해시>`, 이미지는
`window.__IMGVER__` 맵(이미지별 해시)으로 `asset()`이 붙입니다. 사진을 바꾸면 이름을 그대로 둬도
게스트 화면에 새 사진이 뜹니다.

## 구조

```
index.html            앱 셸 (헤더 · 본문 · 하단 내비게이션)
assets/style.css      디자인 (베이지/그린, 모바일 우선 480px 칼럼)
assets/app.js         라우팅 · 4개 국어 전환 · 복사 · 라이트박스 · 영상 재생
i18n/{ko,en,zh,ja}.json  모든 문구 (구조가 같아야 함)
img/                  hero · room · map-route(노션 지도 사진) · video-frame(영상 첫 장면)
                      + 가전 매뉴얼 사진(doorlock-out-closed · doorlock-out-open · doorlock-in · boiler-panel · washer-panel · dryer-panel · detergent-pod · laundry-basket)
                      + 공간 사진(space-dining · space-bed1 · space-bed2 · space-kitchen · space-bath · space-laundry)
scripts/build.mjs     빌드·검증
scripts/serve.mjs     로컬 서빙
build.py              같은 빌드의 파이썬 버전
dist/                 배포 산출물 (빌드 결과, 그대로 올리면 됨)
deploy.sh             GitHub Pages 재배포 (main + gh-pages)
make_qr.py            배포 URL QR 코드 생성
```

## 문구 수정

모든 문구는 `i18n/*.json`에 있습니다. 한 언어의 키를 추가·삭제하면 나머지 세 파일에도 같은 키를 넣어야
빌드가 통과합니다. 주소·비밀번호·와이파이처럼 자주 바뀌지 않는 값은 `assets/app.js` 상단 상수에 있습니다.

```js
var LAT = 37.5515548, LNG = 126.9646659;   // 숙소 좌표 (지도 링크용)
var WIFI = { id: 'U+Net65A4', pw: 'JAEA5#87B0' };
var DOOR = '0055*';
```

## 배포 (현재 라이브)

- **라이브 주소**: https://kjs508077-commits.github.io/nldam-guide/
- **저장소**: https://github.com/kjs508077-commits/nldam-guide (public)
  - `main` = 소스, `gh-pages` = `dist/` 내용만 루트에 (Pages 소스: `gh-pages` / `(root)`, legacy build)
- **재배포**: `sh deploy.sh` — 빌드 → `main` 푸시 → `gh-pages` 강제 푸시. 1~2분 뒤 반영.
  (이 작업 환경의 git은 GitHub 연결로 이미 로그인돼 있어 별도 토큰·프록시 설정이 필요 없습니다. 프록시를 강제로 걸면 403이 납니다.)
- **QR**: `python3 make_qr.py "https://kjs508077-commits.github.io/nldam-guide/" downloads/neuldam-guide-qr.png`
- `robots.txt`가 `Disallow: /`로 검색 색인을 막습니다. 링크는 게스트에게만 전달하세요.
- 다른 호스팅(Vercel 등)으로도 그대로 가능: Output Directory `dist`

## 참고

- 걷는 길 영상은 유튜브 Shorts(`DlPpnHAGJdY`, @hoyajjuns)를 임베드합니다. 재생 버튼을 누르면 로드됩니다.
  중국 본토 등 유튜브가 막힌 지역을 위해 같은 구간의 지도 사진을 영상 위에 함께 두었습니다.
- 지도 사진과 방 사진은 노션 안내문(`숙소 위치`, `숙소설명서`)에 올려둔 이미지를 내려받아 웹용 webp로 변환한 것입니다.
- 구글 지도는 한국에서 도보·운전 길찾기를 지원하지 않아, 안내문에 경고와 함께 네이버·카카오를 우선 배치했습니다.
