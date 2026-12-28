#!/bin/bash
# usage: build.sh <new output folder> [game.tar]   makes the folder to upload to Cloudflare Pages
set -e
B=/mnt/project-files/BASJ-Game-Claude; O=${1:?output folder}; GT=${2:-}  # GT= a finished game.tar, needed when there are voices: the shared folder adds bytes to mp3 files
[ -e "$O" ] && { echo "$O already exists"; exit 1; }
mkdir -p "$O"; cp -r $B/site/. "$O"/; mkdir "$O"/game
# the game, without the files that it never asks for
if [ -n "$GT" ]; then tar -C "$O"/game -xf "$GT"; else tar -C $B/jam-src/jam -c --exclude='./a3/rei*' --exclude=./a3/{clump.png,leaves.png,logo.svg,sky.jpg,treeline.png} --exclude=./p/brad_fm.json --exclude='./p/big_brad.*' --exclude='./p/big_b27.*' --exclude='./p/big_b28.*' --exclude='./p/big_vid.*' --exclude=./p/douB.webp --exclude='./p/ots*' --exclude=./s/{bgb,plate,trash}.webp . | tar -C "$O"/game -x; fi
# Cloudflare copies the modulepreload links into a Link header, where the base address doesn't count. So they get their full address here, or every visit asks for 28 files that don't exist
# browsers keep files for 4 hours, so each game version gets its own address (/g/<version>/); /game/ only holds the page, which points there
V=$(cd "$O"/game && find . -type f | LC_ALL=C sort | xargs sha256sum | sha256sum | cut -c1-10); mkdir "$O"/g; mv "$O"/game "$O"/g/$V; mkdir "$O"/game
grep -q '<head><meta charset="utf-8">' "$O"/g/$V/index.html || { echo "game page head changed, base not added"; exit 1; }
sed "s#<head><meta charset=\"utf-8\">#&<base href=\"/g/$V/\">#; s#<link rel=\"modulepreload\" href=\"\([^\"/:]*[^\":]*\)\">#<link rel=\"modulepreload\" href=\"/g/$V/\1\">#g" "$O"/g/$V/index.html > "$O"/game/index.html; rm "$O"/g/$V/index.html
python3 $B/site-tools/add-head.py "$O"/game/index.html $B/site-tools/game-head.html
# the same page twice: game.html answers /game, game/index.html answers /game/ and takes the slash off. Browsers that remember the old redirect from /game to /game/ would go in circles if /game/ sent them back
cp "$O"/game/index.html "$O"/game.html
echo "game version folder: g/$V"
echo "$(find "$O" -type f | wc -l) files, $(du -sh "$O" | cut -f1)"
