#!/bin/sh
# Builds /UT/dataset/<project> for the projects in $PROJECTS (image build only; needs network).
# Commits: data/SOURCE.md; node-geo-point (no matching tag) comes from data/run_env/.
set -e
mkdir -p /UT/dataset /UT/versions
test -n "$PROJECTS"

fetch() { # project repository commit
  mkdir -p "/UT/dataset/$1"
  cd "/UT/dataset/$1"
  git init -q .
  git remote add origin "$2"
  git fetch -q --depth 1 origin "$3"
  git checkout -q FETCH_HEAD
  rm -rf .git
}

repo() {
  case "$1" in
    bluebird)           fetch bluebird           https://github.com/petkaantonov/bluebird.git        c220cfe480868e2f5c5de4fe8bb3b04b97588d7f ;;
    commander.js)       fetch commander.js       https://github.com/tj/commander.js.git              395cf7145fe28122f5a69026b310e02df114f907 ;;
    crawler-url-parser) fetch crawler-url-parser https://gitlab.com/autokent/crawler-url-parser.git  202c5b25ad693d284804261e2b3815fe66e0723e ;;
    eslint)             fetch eslint             https://github.com/eslint/eslint.git                14053edc64bd378ab920575f2488fbfcbb5a4ea0 ;;
    express)            fetch express            https://github.com/expressjs/express.git            7a9311216adf81c49812eb8e645c4a3774424189 ;;
    image-downloader)   fetch image-downloader   https://gitlab.com/demsking/image-downloader.git    19a53f652824bd0c612cc5bcd3a2eb173a16f938 ;;
    jszip)              fetch jszip              https://github.com/Stuk/jszip.git                   643714aa770afd8fe1df6cfc7e2bde945bb0ef64 ;;
    node-dir)           fetch node-dir           https://github.com/fshost/node-dir.git              a57c3b1b571dd91f464ae398090ba40f64ba38a2 ;;
    node-dirty)         fetch node-dirty         https://github.com/felixge/node-dirty.git           d7fb4d4ecf0cce144efa21b674965631a7955e61 ;;
    node-fs-extra)      fetch node-fs-extra      https://github.com/jprichardson/node-fs-extra.git   176ad6a6dbdec503c2d79fa70d17df32dff49972 ;;
    node-geo-point)     mkdir -p /UT/dataset/node-geo-point ;;
    node-graceful-fs)   fetch node-graceful-fs   https://github.com/isaacs/node-graceful-fs.git      514861c372899df14beb7aaecca4cdbb498d7d11 ;;
    node-jsonfile)      fetch node-jsonfile      https://github.com/jprichardson/node-jsonfile.git   9c6478a85899a9318547a6e9514b0403166d8c5c ;;
    node-uneval)        fetch node-uneval        https://github.com/chakrit/node-uneval.git          7578dc67090f650a171610a08ea529eba9d27438 ;;
    plural)             fetch plural             https://github.com/swang/plural.git                 f0027d66ecb37ce0108c8bcb4a6a448d1bf64047 ;;
    pull-stream)        fetch pull-stream        https://github.com/pull-stream/pull-stream.git      32972c0f5b486b4ca4242e354c39e1d71486fec7 ;;
    q)                  fetch q                  https://github.com/kriskowal/q.git                  d180f4a0b22499607ac750b56766c8829d6bff43 ;;
    *) echo "no repository for $1"; exit 1 ;;
  esac
}

for p in $PROJECTS; do
  repo "$p"
done

for p in $PROJECTS; do
  cd "/UT/dataset/$p"
  cp -R "/env/$p/." .
  if [ -f package-lock.json ]; then
    npm ci --ignore-scripts --no-audit --no-fund || npm install --ignore-scripts --no-audit --no-fund || {
      node -e 'const fs=require("fs"),f="package-lock.json",d=JSON.parse(fs.readFileSync(f));const gone=Object.keys(d.packages||{}).filter(k=>k&&!d.packages[k].version&&!d.packages[k].link);for(const k of gone)delete d.packages[k];fs.writeFileSync(f,JSON.stringify(d,null,2)+"\n");console.log("lockfile entries without a version, dropped: "+gone.length)'
      echo "$p" >> /UT/versions/_lock_repaired.txt
      npm install --ignore-scripts --no-audit --no-fund
    }
  else
    npm install --ignore-scripts --no-audit --no-fund
  fi
  npm ls --depth=0 --json > "/UT/versions/$p.json" || true
done

mkdir -p /opt/run/fallback
cd /opt/run/fallback
npm init -y > /dev/null
npm install --no-audit --no-fund mocha@11.7.4 chai@6.2.0 sinon@21.0.0 ts-node@10.9.2 typescript@5.9.3 \
  @types/mocha@10.0.10 tsx@4.20.6 c8@10.1.3
npm ls --depth=0 --json > /UT/versions/_fallback.json || true

# geo-point's package.json points to its compiled build.
if [ -d /UT/dataset/node-geo-point ]; then
  cd /UT/dataset/node-geo-point
  npx tsc || true
  test -f build/index.js
fi

if [ -d /UT/dataset/bluebird ]; then
  cd /UT/dataset/bluebird
  node tools/build.js --release --debug
  test -f js/release/bluebird.js
  test -f js/debug/bluebird.js
fi

# Tests written against the package name, e.g. require('pull-stream'), find the project itself.
link() { rm -rf "/UT/dataset/$1/node_modules/$2"; ln -s .. "/UT/dataset/$1/node_modules/$2"; }
for p in $PROJECTS; do
  link "$p" "$(node -p "require('/UT/dataset/$p/package.json').name")"
done
