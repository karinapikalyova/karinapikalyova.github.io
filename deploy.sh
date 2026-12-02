#!/bin/sh
# Publish the site: stamp a new build number, commit everything, push.
#
#   ./deploy.sh "What changed"
#
# The build number goes into three places so no browser can mix old and new:
# the ?v= on every stylesheet and script, the BUILD constant in index.html, and
# version.json. A visitor holding a cached copy of the page sees that its BUILD
# differs from version.json and loads the current page once.
set -e
cd "$(dirname "$0")"

BUILD=$(date +%Y%m%d%H%M%S)

python3 -I - "$BUILD" <<'PY'
import re, sys
build = sys.argv[1]
s = open("index.html").read()
s = re.sub(r'(assets/(?:css|js)/[a-z]+\.(?:css|js))\?v=\d+', rf'\1?v={build}', s)
s = re.sub(r'var BUILD = "\d+";', f'var BUILD = "{build}";', s)
open("index.html", "w").write(s)
open("version.json", "w").write('{ "build": "%s" }\n' % build)
PY

git add -A
git commit -q -m "${1:-Update site}"
git push -q origin main
echo "Pushed build $BUILD. Live at https://karinapikalyova.github.io in about a minute."
