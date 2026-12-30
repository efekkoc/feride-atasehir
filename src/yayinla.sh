#!/bin/sh
# Siteyi Cloudflare'e yükler. Dosya adlarına içerik özeti ekler ki tarayıcılar eski sürümü göstermesin.
set -e; K="$(cd "$(dirname "$0")/.." && pwd)"; T="$(mktemp -d)"; mkdir "$T/public"
cp -R "$K/index.html" "$K/stil.css" "$K/site.js" "$K/_headers" "$K/assets" "$T/public/"
for f in stil.css site.js assets/sahne.js assets/emre-manzel.webp assets/zinnur-bargoz.webp; do v=$(shasum "$K/$f" | cut -c1-8); sed -i '' "s#\"$f\"#\"$f?v=$v\"#" "$T/public/index.html"; done
echo '{"name":"feride-atasehir","compatibility_date":"2026-12-01","assets":{"directory":"./public"},"workers_dev":true,"preview_urls":false}' > "$T/wrangler.jsonc"
cd "$T" && WRANGLER_HIDE_BANNER=true npx --yes wrangler@latest deploy
