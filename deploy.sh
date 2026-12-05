#!/bin/sh
# Publish the site: stamp a new build number, commit everything, push.
#
#   ./deploy.sh "What changed"
#
# The build number goes into three places so no browser can mix old and new:
# the ?v= on every stylesheet and script, the BUILD constant in index.html, and
# version.json. A visitor holding a cached copy of the page sees that its BUILD
# differs from version.json and loads the current page once. The sitemap's
# <lastmod> is set to today so Google knows the page has changed.
set -e
cd "$(dirname "$0")"

BUILD=$(date +%Y%m%d%H%M%S)

python3 -I - "$BUILD" <<'PY'
import re, sys
build = sys.argv[1]
for page in ("index.html", "impressum.html"):
    s = open(page).read()
    s = re.sub(r'(assets/(?:css|js)/[a-z]+\.(?:css|js))\?v=\d+', rf'\1?v={build}', s)
    s = re.sub(r'var BUILD = "\d+";', f'var BUILD = "{build}";', s)
    open(page, "w").write(s)
open("version.json", "w").write('{ "build": "%s" }\n' % build)

# tell search engines the page changed today, so they come back sooner
import datetime
sm = open("sitemap.xml").read()
sm = re.sub(r"<lastmod>[^<]*</lastmod>", f"<lastmod>{datetime.date.today().isoformat()}</lastmod>", sm)
open("sitemap.xml", "w").write(sm)
PY

git add -A
git commit -q -m "${1:-Update site}"
git push -q origin main
echo "Pushed build $BUILD. Live at https://karinapikalyova.github.io in about a minute."
