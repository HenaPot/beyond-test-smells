#!/bin/sh
# Builds /UT/dataset/<project> for the 6 pilot projects (image build only; needs network).
# Commits: data/SOURCE.md; node-geo-point (no matching tag) comes from data/run_env/.
set -e
mkdir -p /UT/dataset /UT/versions

fetch() { # project repository commit
  mkdir -p "/UT/dataset/$1"
  cd "/UT/dataset/$1"
  git init -q .
  git remote add origin "$2"
  git fetch -q --depth 1 origin "$3"
  git checkout -q FETCH_HEAD
  rm -rf .git
}

fetch crawler-url-parser https://gitlab.com/autokent/crawler-url-parser.git 202c5b25ad693d284804261e2b3815fe66e0723e
fetch image-downloader   https://gitlab.com/demsking/image-downloader.git   19a53f652824bd0c612cc5bcd3a2eb173a16f938
fetch node-dirty         https://github.com/felixge/node-dirty.git          d7fb4d4ecf0cce144efa21b674965631a7955e61
fetch node-jsonfile      https://github.com/jprichardson/node-jsonfile.git  9c6478a85899a9318547a6e9514b0403166d8c5c
fetch pull-stream        https://github.com/pull-stream/pull-stream.git     32972c0f5b486b4ca4242e354c39e1d71486fec7
mkdir -p /UT/dataset/node-geo-point

for p in crawler-url-parser image-downloader node-dirty node-geo-point node-jsonfile pull-stream; do
  cd "/UT/dataset/$p"
  cp -R "/env/$p/." .
  if [ -f package-lock.json ]; then
    npm ci --ignore-scripts --no-audit --no-fund || npm install --ignore-scripts --no-audit --no-fund
  else
    npm install --ignore-scripts --no-audit --no-fund
  fi
  npm ls --depth=0 --json > "/UT/versions/$p.json" || true
done

# geo-point's package.json points to its compiled build.
cd /UT/dataset/node-geo-point
npx tsc || true
test -f build/index.js

# Tests written against the package name, e.g. require('pull-stream'), find the project itself.
link() { ln -s .. "/UT/dataset/$1/node_modules/$2"; }
link crawler-url-parser crawler-url-parser
link image-downloader image-downloader
link node-dirty dirty
link node-geo-point geo-point
link node-jsonfile jsonfile
link pull-stream pull-stream
