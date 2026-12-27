#!/bin/bash
# usage: build.sh <new output folder>   makes the folder to upload to Cloudflare Pages
set -e
B=/mnt/project-files/BASJ-Game-Claude; O=${1:?output folder}
[ -e "$O" ] && { echo "$O already exists"; exit 1; }
mkdir -p "$O"; cp -r $B/site/. "$O"/; mkdir "$O"/game
# the game, without the files that it never asks for
tar -C $B/jam-src/jam -c --exclude='./a3/rei*' --exclude=./a3/{clump.png,leaves.png,logo.svg,sky.jpg,treeline.png} --exclude=./p/brad_fm.json --exclude='./p/big_brad.*' --exclude='./p/big_b27.*' --exclude='./p/big_b28.*' --exclude='./p/big_vid.*' --exclude=./p/douB.webp --exclude='./p/ots*' --exclude=./s/{bgb,plate,trash}.webp . | tar -C "$O"/game -x
# browsers keep files for 4 hours, so each game version gets its own address (/g/<version>/); /game/ only holds the page, which points there
V=$(cd "$O"/game && find . -type f | LC_ALL=C sort | xargs sha256sum | sha256sum | cut -c1-10); mkdir "$O"/g; mv "$O"/game "$O"/g/$V; mkdir "$O"/game
grep -q '<head><meta charset="utf-8">' "$O"/g/$V/index.html || { echo "game page head changed, base not added"; exit 1; }
sed "s#<head><meta charset=\"utf-8\">#&<base href=\"/g/$V/\"><link rel=\"icon\" href=\"/art/basj-icon.png\">#" "$O"/g/$V/index.html > "$O"/game/index.html; rm "$O"/g/$V/index.html
echo "game version folder: g/$V"
echo "$(find "$O" -type f | wc -l) files, $(du -sh "$O" | cut -f1)"
