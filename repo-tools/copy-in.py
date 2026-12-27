#!/usr/bin/env python3
"""Brings the newest live version of the game and the website into this repo.

usage: python3 repo-tools/copy-in.py [project folder]     (default /mnt/project-files/BASJ-Game-Claude)

This repo is public, so a game or website file only goes in if bigapplesportsjam.com already serves
the same file. If the project folder is ahead of the website, nothing is copied: put the new
version on the website first. The project folder is only read. Nothing is committed or pushed.
"""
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
SITE_TOOLS = ['build.sh', 'upload.py']
TESTS = '''back back2 crew ctx early fight fightt film full jam jump keys kicks notch odd person prog replay
           runin safari skip snd songs still talk taps thumb touch trip ttl twirl yell'''.split()
# nothing with one of these in it may go in
PRIVATE = re.compile(rb'''/Users/|cmsg_|chan_[0-9A-Za-z]{8}|claude\.ai/|[\w.+-]+@[\w-]+\.(com|net|org|me|io)\b
    |\bsk[_-][A-Za-z0-9_-]{20}|\bgh[pousr]_[A-Za-z0-9]{20}|github_pat_|\beyJ[\w-]{15,}\.|PRIVATE\ KEY''', re.X)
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
base = re.search(rb'<base href="/([^"]+)"><link rel="icon"[^>]*>', page)
if not base:
    sys.exit('The game page on the website looks different than expected, nothing was copied')
live = base[1].decode()
jam = os.path.join(SRC, 'jam-src/jam')
names = sorted(os.path.relpath(os.path.join(at, n), jam) for at, _, ns in os.walk(jam + '/') for n in ns)
names = [n for n in names if n not in SONGS and n != 'index.html']
with ThreadPoolExecutor(12) as pool:
    served = dict(zip(names, pool.map(lambda n: online(live + n), names)))
served['index.html'] = page.replace(base[0], b'')
for name, there in served.items():
    here = read('jam-src/jam', name)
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
for name in sorted({n.decode() for n in re.findall(rb'art/[\w.-]+', home)}):
    there = files['site/' + name] = online(name)
    if not same(name, there, read('site', name)):
        ahead.append('site/' + name)

if ahead:
    sys.exit('Not the same on the website, so nothing was copied:\n  ' + '\n  '.join(ahead))

for name in SITE_TOOLS:
    files['site-tools/' + name] = read('site-tools', name)
for name in TESTS:
    files[f'tests/{name}.mjs'] = read('jam-src/tools2', name + '.mjs')

bad = [f'{p}: {m[0].decode()}' for p, b in files.items()
       if os.path.splitext(p)[1] in TEXT and (m := PRIVATE.search(b))]
if bad:
    sys.exit('Private details found, so nothing was copied:\n  ' + '\n  '.join(bad))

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
            if path not in files and n != 'README.md':
                os.remove(os.path.join(REPO, path))
                gone += 1

print(f'{len(files)} files, {sum(map(len, files.values())) / 1e6:.0f} MB: {changed} new or changed, {gone} removed')
print('Not on the website, so left out:', ', '.join(not_online) or 'nothing')
