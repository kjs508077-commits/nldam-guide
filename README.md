# 늘담스테이 · Neuldam Stay — 게스트 가이드

서울역 숙소 **늘담스테이**(용산구 만리재로24가길 7, 2층 101호)의 모바일 게스트 가이드 웹 앱입니다.
설치나 로그인 없이 링크만 열면 되고, **한국어 / English / 中文 / 日本語** 4개 국어를 지원합니다.

- 오시는 길 — 네이버 지도 · 카카오맵 · 구글 지도, 걷는 길 지도 사진, 걷는 길 영상, 택시용 한글 주소 복사
- 사용법 — 현관 비밀번호, 와이파이(원클릭 복사), 에어컨·난방·세탁기·주방·TV, 이용 규칙
- 쓰레기 — 테라스 분리수거 안내
- 퇴실 — 11:00 체크리스트(진행 표시)
- 그 밖에 공간 소개, 주변 편의(편의점·마트·식당·약국·서울로7017), 문의·긴급 연락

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

## 구조

```
index.html            앱 셸 (헤더 · 본문 · 하단 내비게이션)
assets/style.css      디자인 (베이지/그린, 모바일 우선 480px 칼럼)
assets/app.js         라우팅 · 4개 국어 전환 · 복사 · 라이트박스 · 영상 재생
i18n/{ko,en,zh,ja}.json  모든 문구 (구조가 같아야 함)
img/                  hero · room · map-route(노션 지도 사진) · video-frame(영상 첫 장면)
scripts/build.mjs     빌드·검증
scripts/serve.mjs     로컬 서빙
build.py              같은 빌드의 파이썬 버전
dist/                 배포 산출물 (빌드 결과, 그대로 올리면 됨)
```

## 문구 수정

모든 문구는 `i18n/*.json`에 있습니다. 한 언어의 키를 추가·삭제하면 나머지 세 파일에도 같은 키를 넣어야
빌드가 통과합니다. 주소·비밀번호·와이파이처럼 자주 바뀌지 않는 값은 `assets/app.js` 상단 상수에 있습니다.

```js
var LAT = 37.5515548, LNG = 126.9646659;   // 숙소 좌표 (지도 링크용)
var WIFI = { id: 'U+Net65A4', pw: 'JAEA5#87B0' };
var DOOR = '0055*';
```

## 배포

- **Vercel**: New Project → Framework Preset `Other` → Build Command `npm run build` (또는 비우기) → Output Directory `dist`
- **GitHub Pages**: `npm run build` 후 `dist/` 내용을 `gh-pages` 브랜치(또는 `/docs`)에 올리기
- **그 밖의 정적 호스팅**: `dist/` 폴더를 그대로 업로드

## 참고

- 걷는 길 영상은 유튜브 Shorts(`DlPpnHAGJdY`, @hoyajjuns)를 임베드합니다. 재생 버튼을 누르면 로드됩니다.
  중국 본토 등 유튜브가 막힌 지역을 위해 같은 구간의 지도 사진을 영상 위에 함께 두었습니다.
- 지도 사진과 방 사진은 노션 안내문(`숙소 위치`, `숙소설명서`)에 올려둔 이미지를 내려받아 웹용 webp로 변환한 것입니다.
- 구글 지도는 한국에서 도보·운전 길찾기를 지원하지 않아, 안내문에 경고와 함께 네이버·카카오를 우선 배치했습니다.
