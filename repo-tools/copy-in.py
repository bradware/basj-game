#!/usr/bin/env python3
"""Brings the newest live version of the game and the website into this repo.

usage: python3 repo-tools/copy-in.py [project folder]     (default /mnt/project-files/BASJ-Game-Claude)

This repo is public, so a game or website file only goes in if bigapplesportsjam.com already serves
the same file. If the project folder is ahead of the website, nothing is copied: put the new
version on the website first. The project folder is only read. Nothing is committed or pushed.

It also writes the comments at the top of game/sound.js and game/voice.js that say which songs and
voices are left out and what their files are called.
"""
import json
import os
import re
import struct
import sys
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor

SRC = sys.argv[1] if len(sys.argv) > 1 else '/mnt/project-files/BASJ-Game-Claude'
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://bigapplesportsjam.com/'

# commercial songs: they play on the website, but don't belong in a public repo
SONGS = {'au/jam.mp3', 'au/heroes.mp3'}
SONG_NOTE = '''\
// ---------------------------------------------------------------------------------------------
// SONGS AND SOUND EFFECTS. They all live in the folder au/, next to this file.
//
// Two songs are NOT in this repo, because they are commercial recordings:
//   au/jam.mp3      the Space Jam song. Plays first
//   au/heroes.mp3   "Heroes". Plays second, then the first one again
// The game runs fine without them, there is just no music until the last fight.
// To hear music while you walk, put two mp3s of your own there under exactly those names.
//
// These were made for the game and are in the repo:
//   au/fight.mp3    the last fight
//   au/win.mp3      when you win the fight, and again on the win screen
//   au/luxury.mp3   the jet
//   the short ones  kicks, cheers, the banjo, the ferry and so on, see REC below
// ---------------------------------------------------------------------------------------------
'''
VOICE_NOTE = '''\
// ---------------------------------------------------------------------------------------------
// VOICES. They all live in the folder vo/, next to this file.
//
// None of them are in this repo, because they are made from the voices of real people.
// Without them the game runs the same, with speech bubbles only. The website uses these files:
//   vo/index.json   the list: which file, and which part of it, belongs to which speech bubble
{files}
// {silent} no recordings.
//
// Each file holds many lines in a row, the ones you hear first at the front. The letters after
// the dash change whenever a recording does, so that browsers never play an old one.
// ---------------------------------------------------------------------------------------------
'''
WHO = {'ant': 'Anthony', 'lac': 'Lachie', 'rei': 'Rei', 'ban': 'Banjo Guy', 'dou': 'Doug', 'tre': 'Trevor',
       'tri': 'Tripp', 'vid': 'the camera man', 'bra': 'Brad'}
SITE_TOOLS = ['build.sh', 'add-head.py', 'game-head.html', 'upload.py']
TESTS = '''back back2 crew ctx early fight fightt film full jam jump keys kicks notch odd person prog replay
           runin safari skip snd songs still talk taps thumb touch trip ttl twirl yell'''.split()
# nothing with one of these in it may go in
PRIVATE = re.compile(rb'''/Users/|cmsg_|chan_[0-9A-Za-z]{8}|claude\.ai/|(?<=\w)@[\w-]+\.(com|net|org|me|io)\b
    |\bsk[_-][A-Za-z0-9_-]{20}|\bgh[pousr]_[A-Za-z0-9]{20}|github_pat_|\beyJ[\w-]{15,}\.|PRIVATE\ KEY''', re.X)
# working notes in the code that quote someone: taken out here. A new one stops the copy until it is added
NOTES = [(rb' Rule from the user: "[^"\n]*"\.', b''),
         (rb' The dollars are the user\'s call: "[^"\n]*"\.', b''),
         (rb"the user's own joke: ", b'')]
QUOTE = re.compile(rb'\bthe user\b')
TEXT = ('.js', '.mjs', '.json', '.html', '.css', '.svg', '.py', '.sh', '.md', '')


def read(*path):
    with open(os.path.join(SRC, *path), 'rb') as f:
        return f.read()


def online(path):
    """the file as the website serves it, or None if it isn't there"""
    ask = urllib.request.Request(SITE + path, headers={'User-Agent': 'copy-in'})
    try:
        return urllib.request.urlopen(ask, timeout=60).read()
    except urllib.error.HTTPError as e:
        if e.code == 404:
            return None
        raise


def bare(path, b):
    """the content without the file info that gets stamped into pictures when they are saved or sent"""
    if path.endswith('.html'):
        return re.sub(rb'<script[^>]*cloudflareinsights[^>]*></script>\n?', b'', b)
    if path.endswith('.svg'):
        return re.sub(rb'<metadata>.*?</metadata>| xmlns:c2pa="[^"]*"', b'', b, flags=re.S)
    kind, at, out = path.rsplit('.', 1)[-1], 0, []
    if kind == 'webp':
        at = 12
        while at < len(b):
            size = struct.unpack('<I', b[at + 4:at + 8])[0]
            end = at + 8 + size + size % 2
            if b[at:at + 4] != b'C2PA':
                out.append(b[at:end])
            at = end
    elif kind == 'png':
        at = 8
        while at < len(b):
            end = at + 12 + struct.unpack('>I', b[at:at + 4])[0]
            if b[at + 4:at + 8] != b'caBX':
                out.append(b[at:end])
            at = end
    elif kind == 'jpg':
        at = 2
        while b[at + 1] != 0xDA:
            end = at + 2 + struct.unpack('>H', b[at + 2:at + 4])[0]
            if b[at + 1] != 0xEB:
                out.append(b[at:end])
            at = end
        out.append(b[at:])
    else:
        return b
    return b''.join(out)


def same(path, a, b):
    return a == b or a is not None and b is not None and bare(path, a) == bare(path, b)


files, ahead, not_online = {}, [], []

# the game: the page points at the folder that holds the live version
page = online('game/')
base = re.search(rb'<base href="/([^"]+)">', page)
if not base:
    sys.exit('The game page on the website looks different than expected, nothing was copied')
live = base[1].decode()
jam = os.path.join(SRC, 'jam-src/jam')
names = sorted(os.path.relpath(os.path.join(at, n), jam) for at, _, ns in os.walk(jam + '/') for n in ns)
names = [n for n in names if n not in SONGS and n != 'index.html']
with ThreadPoolExecutor(12) as pool:
    served = dict(zip(names, pool.map(lambda n: online(live + n), names)))
    ours = dict(zip(names, pool.map(lambda n: read('jam-src/jam', n), names)))
# build.sh adds that line, the folder's full address and game-head.html, none of them are in the project's own page
head = read('site-tools/game-head.html').strip()
if head not in page:
    ahead.append('site-tools/game-head.html')
served['index.html'] = page.replace(base[0], b'').replace(head, b'').replace(b'href="/' + base[1], b'href="')
for name, there in served.items():
    here = ours.get(name) or read('jam-src/jam', name)
    if there is None:
        not_online.append(name)
    elif not same(name, there, here):
        ahead.append('game/' + name)
    else:
        files['game/' + name] = bare(name, there) if name == 'index.html' else there

# the home page and the pictures it uses
home = files['site/index.html'] = read('site/index.html')
if not same('index.html', online(''), home):
    ahead.append('site/index.html')
for name in ('404.html', '_redirects'):
    files['site/' + name] = read('site', name)
for name in sorted({n.decode() for n in re.findall(rb'art/[\w.-]+|favicon\.ico', home + head)}):
    there = files['site/' + name] = online(name)
    if not same(name, there, read('site', name)):
        ahead.append('site/' + name)

if ahead:
    sys.exit('Not the same on the website, so nothing was copied:\n  ' + '\n  '.join(ahead))

# say in the code which sound files are left out. The names of the voice files come from the live list
voices = json.loads(online(live + 'vo/index.json') or b'{}')
lines = []
for who, label in WHO.items():
    names = [name for name, _ in voices.get(who, {}).get('f', [])]
    for i in range(0, len(names), 3):
        lines.append(f'//   {label if not i else "":<15} ' + '  '.join(names[i:i + 3]))
silent = [label for who, label in WHO.items() if who not in voices]
silent = ' and '.join(silent) + (' have' if len(silent) > 1 else ' has') if silent else 'Nobody has'
files['game/sound.js'] = SONG_NOTE.encode() + files['game/sound.js']
files['game/voice.js'] = VOICE_NOTE.format(files='\n'.join(lines), silent=silent).encode() + files['game/voice.js']

for name in SITE_TOOLS:
    files['site-tools/' + name] = read('site-tools', name)
for name in TESTS:
    files[f'tests/{name}.mjs'] = read('jam-src/tools2', name + '.mjs')

bad = []
for path in files:
    if os.path.splitext(path)[1] not in TEXT:
        continue
    own = not path.startswith('game/v/')       # v/ is three.js
    if own:
        for old, new in NOTES:
            files[path] = re.sub(old, new, files[path])
    found = PRIVATE.search(files[path]) or own and QUOTE.search(files[path])
    if found:
        around = files[path][max(0, found.start() - 80):found.end() + 80]
        bad.append(f'{path}: {" ".join(around.decode(errors="replace").split())}')
if bad:
    sys.exit('Private details or quotes found, so nothing was copied:\n  ' + '\n  '.join(bad))

changed = gone = 0
for path, content in files.items():
    full = os.path.join(REPO, path)
    if os.path.exists(full):
        with open(full, 'rb') as f:
            if same(path, f.read(), content):
                continue
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, 'wb') as f:
        f.write(content)
    changed += 1
for top in ('game', 'site', 'site-tools', 'tests'):
    for at, _, ns in os.walk(os.path.join(REPO, top)):
        for n in ns:
            path = os.path.relpath(os.path.join(at, n), REPO)
            own_sound = path.startswith('game/vo/') or path.removeprefix('game/') in SONGS   # somebody's own, never in git
            if path not in files and n != 'README.md' and not own_sound:
                os.remove(os.path.join(REPO, path))
                gone += 1

print(f'{len(files)} files, {sum(map(len, files.values())) / 1e6:.0f} MB: {changed} new or changed, {gone} removed')
print('Not on the website, so left out:', ', '.join(not_online) or 'nothing')
