#!/bin/sh
# GitHub Pages 배포 스크립트 (런타임 실행용)
#   사용: sh deploy.sh
# 저장소: https://github.com/kjs508077-commits/neuldam-guide
#  - main        : 소스 그대로
#  - gh-pages    : dist/ 내용을 루트로 (Pages 소스 = gh-pages / (root))
set -e
cd "$(dirname "$0")"

export HTTPS_PROXY="$PICKLE_FORWARD_PROXY"
export HTTP_PROXY="$PICKLE_FORWARD_PROXY"
export SSL_CERT_FILE="$PICKLE_FORWARD_CA_FILE"
export NO_PROXY=127.0.0.1,localhost

REMOTE="https://github.com/kjs508077-commits/neuldam-guide.git"

python3 build.py
touch dist/.nojekyll

# 소스 커밋
git add -A
git commit -m "sync source" >/dev/null 2>&1 || true
git remote remove origin >/dev/null 2>&1 || true
git remote add origin "$REMOTE"
git push -u origin main

# dist -> gh-pages (별도 브랜치, 작업 트리는 건드리지 않음)
rm -rf .deploy-gh-pages
git worktree add --detach .deploy-gh-pages >/dev/null 2>&1 || true
rm -rf .deploy-gh-pages/* .deploy-gh-pages/.[!.]* 2>/dev/null || true
cp -r dist/. .deploy-gh-pages/
cd .deploy-gh-pages
git checkout --orphan gh-pages >/dev/null 2>&1 || git checkout gh-pages
git add -A
git -c user.name="kjs508077-commits" -c user.email="kjs508077-commits@users.noreply.github.com" \
    commit -m "deploy: neuldam-guide" >/dev/null
git push -f origin HEAD:gh-pages
cd ..
git worktree remove --force .deploy-gh-pages
echo "pushed main + gh-pages"
