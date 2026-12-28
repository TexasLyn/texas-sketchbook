#!/bin/zsh
# Keep the origin stable so the browser can find its existing IndexedDB drafts.
set -eu
cd "${0:A:h}"
if ! command -v npm >/dev/null || [[ ! -x node_modules/.bin/astro ]]; then
  print '没有找到本项目的 Node.js 或 Astro 依赖，请查看 README.md。'
  exit 1
fi
url='http://127.0.0.1:4322/studio/'
if [[ ! -f dist/studio/index.html ]]; then
  npm run build
fi
studio_ready() {
  curl --noproxy '*' -fs --max-time 3 "$url" | cmp -s - dist/studio/index.html
}
if ! studio_ready; then
  npm run preview -- --host 127.0.0.1 --port 4322
fi
if ! studio_ready; then
  print '无法在 4322 端口确认本项目的预览，请检查端口是否被占用。'
  exit 1
fi
print "Sketchbook Studio   $url"
if [[ "${1:-}" != '--check' ]]; then
  open "$url"
fi
