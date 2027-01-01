#!/usr/bin/env python3
"""Brings the newest live version of the game and the website into this repo.

usage: python3 repo-tools/copy-in.py [--audio | --no-audio] [project folder]
       (default folder /mnt/project-files/BASJ-Game-Claude)

A game or website file only goes in if bigapplesportsjam.com already serves the same file. If the
project folder is ahead of the website, nothing is copied: put the new version on the website first.
The project folder is only read. Nothing is committed or pushed.

All sound goes into game/assets/, with plainer names than on the website, and the code is changed to
match. The comments at the top of game/sound.js and game/voice.js, which say what is what, come from here.

--audio     also takes song-1, song-2 and the voices. Refuses while anybody can see the repo.
--no-audio  leaves them out, and takes them away if they are there. They stay in the repo's history!
Without either, it goes on the way the repo is now.
"""
import http.client
import json
import os
import re
import struct
import subprocess
import sys
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor

FLAGS = [a for a in sys.argv[1:] if a.startswith('--')]
SRC = next((a for a in sys.argv[1:] if a not in FLAGS), '/mnt/project-files/BASJ-Game-Claude')
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ADDRESS = 'https://github.com/bradware/basj-game'
if set(FLAGS) - {'--audio', '--no-audio'}:
    sys.exit(__doc__)
SITE = 'https://bigapplesportsjam.com/'

SOUND_NOTE = '''\
// ---------------------------------------------------------------------------------------------
// SONGS AND SOUND EFFECTS. They all live in the folder assets/, next to this file.
//
// assets/songs/
//   song-1.mp3    plays first, from the start screen on
//   song-2.mp3    plays second, then song-1 again, until the last fight
//   fight.mp3     the last fight
//   win.mp3       when you win the fight, and again on the win screen
//   luxury.mp3    the jet
// assets/sounds/
//   the short ones: kicks, cheers, the banjo, the ferry and so on, see REC below
//
// song-1 and song-2 belong to other people, so they are only in this repo while it is private.
// The game also runs without them, there is just no music until the last fight. Two mp3s of your
// own under those names work too. Everything else was made for the game.
// ---------------------------------------------------------------------------------------------
'''
VOICE_NOTE = '''\
// ---------------------------------------------------------------------------------------------
// VOICES. They all live in the folder assets/voices/, next to this file, named after who talks.
//
//   index.json      the list: which file, and which part of it, belongs to which speech bubble
{files}
//
// {silent} no recordings. Ryan is the camera man, his voice is made up.
// Each file holds many lines in a row, the ones you hear first at the front.
//
// The others are the voices of real people, so all of them are only in this repo while it is private.
// The game also runs without them, with speech bubbles only.
// ---------------------------------------------------------------------------------------------
'''
# who is who in the game's code, and what their files are called here. First names only
WHO = {'ant': 'Anthony', 'lac': 'Lachie', 'rei': 'Rei', 'ban': 'Banjo Guy', 'dou': 'Doug', 'tre': 'Trevor',
       'vid': 'Ryan', 'tri': 'Tripp', 'bra': 'Brad'}
SITE_TOOLS = ['build.sh', 'add-head.py', 'game-head.html', 'upload.py']
TESTS = '''antpint back back2 camjump comeback crew ctx dougloud early fight fightt film fred full geese gplay huh huhflick jam jokes jump keys kicks kicksign
           mute mute-talk mutereal notch odd odd2 offline person person-mute prog replay runin safari skinfield skinscene skinshot skip snd songs soundfuzz still talk talkshot taps thumb title
           titlereal touch tour trip ttl twins twirl walkby yell'''.split()
# nothing with one of these in it may go in
PRIVATE = re.compile(rb'''/Users/|cmsg_|chan_[0-9A-Za-z]{8}|claude\.ai/|(?<=\w)@[\w-]+\.(com|net|org|me|io)\b
    |\bsk[_-][A-Za-z0-9_-]{20}|\bgh[pousr]_[A-Za-z0-9]{20}|github_pat_|\beyJ[\w-]{15,}\.|PRIVATE\ KEY''', re.X)
# working notes in the code that quote someone: taken out here. A new one stops the copy until it is added
NOTES = [(rb' Rule from the user: "[^"\n]*"\.', b''),
         (rb' The dollars are the user\'s call: "[^"\n]*"\.', b''),
         (rb"the user's own joke: ", b''),
         (rb"the jokes from the boys' chat", b'the jokes from Dec 31')]
QUOTE = re.compile(rb'\bthe user\b')
TEXT = ('.js', '.mjs', '.json', '.html', '.css', '.svg', '.py', '.sh', '.md', '')


def read(*path):
    with open(os.path.join(SRC, *path), 'rb') as f:
        return f.read()


def online(path):
    """the file as the website serves it, or None if it isn't there"""
    ask = urllib.request.Request(SITE + path, headers={'User-Agent': 'copy-in'})
    for wait in (1, 3, 9, None):
        try:
            return urllib.request.urlopen(ask, timeout=60).read()
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return None
            raise
        except (OSError, http.client.HTTPException):       # the connection dropped
            if not wait:
                raise
            time.sleep(wait)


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


# with or without the songs and voices
audio = '--audio' in FLAGS or '--no-audio' not in FLAGS and os.path.exists(os.path.join(REPO, 'game/assets/voices/index.json'))
if audio:
    try:
        urllib.request.urlopen(urllib.request.Request(ADDRESS, headers={'User-Agent': 'copy-in'}), timeout=60)
        sys.exit('Anybody can see the repo right now, so the songs and voices must not go in. Nothing was copied')
    except urllib.error.HTTPError as e:
        if e.code != 404:       # 404 is what a private repo says to a stranger
            raise

files, ahead, not_online = {}, [], []

# the game: the page points at the folder that holds the live version
page = online('game/')
base = re.search(rb'<base href="/([^"]+)">', page)
if not base:
    sys.exit('The game page on the website looks different than expected, nothing was copied')
live = base[1].decode()
# the two songs, in the order they play, and the tunes for the ending. The rest of au/ are effects
code = online(live + 'sound.js').decode()
songs = re.findall(r"au/[\w-]+\.mp3", re.search(r'\bLIST=\[(.*?)\]', code)[1])
tunes = re.findall(r"au/[\w-]+\.mp3", re.search(r'\bOWN=\{(.*?)\}', code)[1])
if len(songs) != 2 or len(tunes) != 3:
    sys.exit('sound.js lists other songs than expected: change SOUND_NOTE and this check. Nothing was copied')
jam = os.path.join(SRC, 'jam-src/jam')
names = sorted(os.path.relpath(os.path.join(at, n), jam) for at, _, ns in os.walk(jam + '/') for n in ns)
names = [n for n in names if (audio or n not in songs) and n != 'index.html']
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
    elif name not in songs and not same(name, there, here):       # those two carry other file info on the website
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

# the voices. They only exist on the website in the shape the game needs
voices = json.loads(online(live + 'vo/index.json') or b'{}')
recordings, lines = {}, []
for who, label in WHO.items():
    mine = []
    for i, part in enumerate(voices.get(who, {}).get('f', []), 1):
        mine.append(f'{label.lower().replace(" ", "-")}-{i}.mp3')
        recordings[mine[-1]], part[0] = part[0], mine[-1]
    if mine:
        lines.append(f'//   {label:<15} {mine[0]}' + (f' to {len(mine)}' if len(mine) > 1 else ''))
if set(voices) - set(WHO):
    sys.exit('Somebody new talks on the website: add them to WHO. Nothing was copied')
silent = [label for who, label in WHO.items() if who not in voices]
silent = ' and '.join(silent) + (' have' if len(silent) > 1 else ' has') if silent else 'Nobody has'
if audio and voices:
    files['game/assets/voices/index.json'] = json.dumps(voices, ensure_ascii=False, separators=(',', ':')).encode()
    with ThreadPoolExecutor(8) as pool:
        for name, there in zip(recordings, pool.map(lambda n: online(live + 'vo/' + n), recordings.values())):
            if there is None:
                sys.exit(f'{name} is missing on the website, nothing was copied')
            files['game/assets/voices/' + name] = there

# all sound moves to assets/, and the code has to look for it there
moved = {name: f'assets/songs/song-{i}.mp3' for i, name in enumerate(songs, 1)}
moved |= {name: name.replace('au/', 'assets/songs/') for name in tunes}
for path in [p for p in files if p.startswith('game/au/')]:
    name = path.removeprefix('game/')
    files['game/' + moved.get(name, name.replace('au/', 'assets/sounds/'))] = files.pop(path)


def change(path, pairs):
    text = files[path].decode()
    for old, new in pairs:
        text, times = re.subn(old, lambda _: new, text)
        if times != 1:
            sys.exit(f'{path} looks different than expected ({old} is there {times} times), nothing was copied')
    files[path] = text.encode()


change('game/sound.js', [(re.escape(f"'{old}'"), f"'{new}'") for old, new in moved.items()]
       + [(re.escape('`au/${n}.mp3`'), '`assets/sounds/${n}.mp3`'),
          (r'// [^\n.]* first, then [^\n.]*, then round again\.', '// The first song, then the second, then round again.')])
change('game/voice.js', [(r"\bDIR='vo/'", "DIR='assets/voices/'")])
change('game/level.js', [(r'recordings in vo/ \(made by voicepack\.py\)', 'recordings in assets/voices/')])
titles = '|'.join(re.escape(n[3:-4]) for n in songs)
for path in files:
    if path.endswith(('.js', '.html')) and not path.startswith('game/v/'):
        text = files[path].decode()
        left = re.search(r"['\"`/ ](au|vo)/", text) or path == 'game/sound.js' and re.search(rf'\b({titles})\b', text, re.I)
        if left:
            sys.exit(f'{path} still has an old sound name in it ({left[0]}), nothing was copied')
files['game/sound.js'] = SOUND_NOTE.encode() + files['game/sound.js']
files['game/voice.js'] = VOICE_NOTE.format(files='\n'.join(lines), silent=silent).encode() + files['game/voice.js']

for name in SITE_TOOLS:
    files['site-tools/' + name] = read('site-tools', name)
# the project's build.sh takes everything from the project's folder, the one here from this repo
change('site-tools/build.sh', [
    (r'\nB=/\S+; O=(\S+ \S+); GT=[^\n]*',
     '\n# everything comes from this repo: the home page from site/, the game from game/\n'
     'B=$(cd "$(dirname "$0")/.." && pwd); O=${1:?output folder}; SUM=$(command -v sha256sum || echo "shasum -a 256")'),
    (r' \[game\.tar\]   makes', '   makes'),
    (r'# the game, without the files that it never asks for\n', ''),
    (r'cp -r \$B/site/\.', 'cp -r "$B"/site/.'),
    (r'if \[ -n "\$GT" \]; then [^\n]*?; else tar -C \$B/jam-src/jam (.*?); fi(?=\n)', 'cp -r "$B"/game/. "$O"/game/'),
    (r"xargs sha256sum \| sha256sum", 'xargs $SUM | $SUM'),
    (r'add-head\.py "\$O"/game/index\.html \$B/site-tools', 'add-head.py "$O"/game/index.html "$B"/site-tools'),
    (r'python3 \$B/site-tools', 'python3 "$B"/site-tools')])
if re.search(rb'/mnt/|\$B/|\$GT|jam-src', files['site-tools/build.sh']):
    sys.exit('build.sh still points at the project folder, nothing was copied')
for name in TESTS:
    # a test that looks at sound files has to use the names they have here
    text = read('jam-src/tools2', name + '.mjs').decode()
    for old, new in moved.items():
        text = text.replace(old, new)
    text = re.sub(r'\bau/([\w-]+\.mp3)', r'assets/sounds/\1', text)
    text = re.sub(r'\bvo\\/', lambda _: r'assets\/voices\/', text)
    for i, old in enumerate(songs, 1):
        text = text.replace(f'=/{old[3:-4]}/', f'=/song-{i}/')
    if re.search(rf"\b({titles})\.mp3|\b{re.escape(songs[1][3:-4])}\b|['\"`/^(](au|vo)\\?/", text, re.I):
        sys.exit(f'tests/{name}.mjs still has an old sound name in it, nothing was copied')
    files[f'tests/{name}.mjs'] = text.encode()
files['tests/twins.py'] = read('jam-src/tools2/twins.py')             # twins.mjs needs it
files['tests/mixprobe.js'] = read('jam-src/tools2/mixprobe.js')       # dougloud.mjs needs it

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
tracked = set(subprocess.run(['git', '-C', REPO, 'ls-files'], capture_output=True, text=True, check=True).stdout.split('\n'))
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
    for at, _, ns in os.walk(os.path.join(REPO, top), topdown=False):
        for n in ns:
            path = os.path.relpath(os.path.join(at, n), REPO)
            if path not in tracked and re.match(r'game/assets/(voices/|songs/song-\d)', path):   # somebody's own, to play with
                continue
            if path not in files and n != 'README.md':
                os.remove(os.path.join(REPO, path))
                gone += 1
        if not os.listdir(at):
            os.rmdir(at)

print(f'{len(files)} files, {sum(map(len, files.values())) / 1e6:.0f} MB: {changed} new or changed, {gone} removed')
print('song-1, song-2 and the voices:', 'in' if audio else 'left out')
print('Not on the website, so left out:', ', '.join(not_online) or 'nothing')
