# Big Apple Sports Jam: THE GAME

A side-scrolling comedy game based on the *Big Apple Sports Jam* mockumentary. You are Brad, the guy who organizes softball in Prospect Park. Say hey to the boys, grab oranges and watch your step, while a camera man follows you around. **Watch it** plays the whole thing by itself, like a movie.

**Play it at [bigapplesportsjam.com](https://bigapplesportsjam.com)**

## Run it on your own computer

You need Python 3, nothing else. In a terminal, inside this folder:

```
python3 repo-tools/play.py
```

Open the address it prints. Opening `game/index.html` by double-clicking doesn't work, because browsers block games that load their files that way.

## What is where

| Folder | What it is |
| --- | --- |
| `game/` | The game, as it is on the website. What everyone says is in `level.js`. |
| `game/assets/` | All sound: `songs/`, `sounds/` (kicks, cheers and so on) and `voices/`, named after who talks. The top of [`sound.js`](game/sound.js) and [`voice.js`](game/voice.js) says what each file is. |
| `site/` | The home page with the Game and Movie buttons |
| `site-tools/` | Puts the home page and the game together and sends them to the website |
| `tests/` | Robots that play the game to find bugs, see [`tests/README.md`](tests/README.md) |
| `repo-tools/` | `play.py` runs the game, `copy-in.py` brings a new version into this repo |

The game is plain JavaScript with [three.js](https://threejs.org). `host.js` runs the title screen, the buttons and the speech bubbles, `game.js` everything that moves, `stage.js` the close-up talks, `final.js` and `trip.js` the ending, and `sound.js` the music and effects.

## Only while this repo is private

`song-1.mp3` and `song-2.mp3` in `game/assets/songs/` belong to other people, and `game/assets/voices/` holds the voices of real people. Without them the game runs the same, with no music until the last fight and speech bubbles only. Deleting them isn't enough before showing this repo to everybody, because its history keeps every file. Start a fresh repo without them instead.

The movie and the trailer are on YouTube, linked from the website. The original art, photos and recordings that the game was made from are not in here.

## Build the website

```
bash site-tools/build.sh ../basj-site
```

This makes a new folder with the whole website in it: the home page and the game with all its sound. To put it online, make a new deployment in the site's Cloudflare Pages project and drop that folder in. Nothing happens to the website by itself when this repo changes.

## Rights

This is a personal project, shared so you can look at it. The characters are based on real people, so please don't reuse their likeness, the art or the music.

## Bringing in a new version

1. Put the new version on the website first.
2. On a computer that can see the project's storage, run `python3 repo-tools/copy-in.py` in a clone of this repo. It copies a file only if the website already serves the same one, moves the sound to `game/assets/`, leaves out a few working notes in the code, and stops if it finds an email address, a key, a private link or a new note that quotes someone. It takes the songs and voices along only while the repo is private.
3. Read through `git diff`, commit with a line on what changed for the player, push a branch and open a pull request.

Don't edit the game here directly. The next copy would overwrite it.
