#!/bin/sh
# 늘담스테이 게스트 가이드 — GitHub Pages 배포
#   사용: sh deploy.sh
#
# 저장소: https://github.com/kjs508077-commits/nldam-guide
#   main      : 소스 그대로
#   gh-pages  : dist/ 내용만 루트에 (Pages 소스 = gh-pages / (root), legacy build)
# 사이트: https://kjs508077-commits.github.io/nldam-guide/
#
# 인증: 이 작업 환경의 git은 GitHub 연결로 이미 로그인돼 있다.
# (포워드 프록시를 강제로 걸면 403이 나므로 환경변수는 건드리지 않는다.)
set -e
cd "$(dirname "$0")"
ROOT=$(pwd)

REMOTE="https://github.com/kjs508077-commits/nldam-guide.git"
NAME="kjs508077-commits"
MAIL="kjs508077-commits@users.noreply.github.com"

python3 build.py

# 1) 소스 -> main
if [ ! -d .git ]; then
  git init -q -b main
  git config user.name "$NAME"
  git config user.email "$MAIL"
fi
git add -A
git commit -m "${COMMIT_MSG:-sync source}" >/dev/null 2>&1 || true
git remote remove origin >/dev/null 2>&1 || true
git remote add origin "$REMOTE"
git push -u origin main

# 2) dist -> gh-pages (임시 저장소에서 만들어 강제 푸시: 작업 트리는 그대로)
TMP=$(mktemp -d)
cp -r dist/. "$TMP"/
cd "$TMP"
git init -q -b gh-pages
git config user.name "$NAME"
git config user.email "$MAIL"
git add -A
git commit -q -m "deploy: neuldam-guide ($(date '+%Y-%m-%d %H:%M'))"
git push -f "$REMOTE" gh-pages
cd "$ROOT"
rm -rf "$TMP"

echo "done — Pages 반영 1~2분 뒤 https://kjs508077-commits.github.io/nldam-guide/ 확인"
