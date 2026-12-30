#!/bin/sh
# src/sahne.js değişince çalıştır: sh src/build.sh
cd "$(dirname "$0")/.." && npm i --no-save three@0.170.0 esbuild && npx esbuild src/sahne.js --bundle --minify --format=iife --outfile=assets/sahne.js
