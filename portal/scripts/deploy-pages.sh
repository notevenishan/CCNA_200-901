#!/usr/bin/env bash
# Build the portal and publish dist/ to the gh-pages branch of the origin remote.
set -euo pipefail

cd "$(dirname "$0")/.."
REMOTE_URL="$(git remote get-url origin)"

npm run build

STAGE="$(mktemp -d)"
trap 'rm -rf "$STAGE"' EXIT
cp -R dist/. "$STAGE/"
touch "$STAGE/.nojekyll"

cd "$STAGE"
git init -q -b gh-pages
git add -A
git commit -q -m "Deploy study portal from $(git -C "$OLDPWD" rev-parse --short HEAD)"
git push -q --force "$REMOTE_URL" gh-pages
echo "Published to gh-pages."
