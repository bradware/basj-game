# Big Apple Sports Jam: The Game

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
| `game/` | The game, as it is on the website, plus the lists of sound files at the top of `sound.js` and `voice.js`. What everyone says is in `level.js`. |
| `site/` | The home page with the Game and Movie buttons |
| `site-tools/` | Puts the home page and the game together and sends them to the website |
| `tests/` | Robots that play the game to find bugs, see [`tests/README.md`](tests/README.md) |
| `repo-tools/` | `play.py` runs the game, `copy-in.py` brings a new version into this repo |

The game is plain JavaScript with [three.js](https://threejs.org), with no build step. `host.js` runs the title screen, the buttons and the speech bubbles, `game.js` everything that moves, `stage.js` the close-up talks, `final.js` and `trip.js` the ending, and `sound.js` the music and effects.

## What is not in here

- **Two songs from the movie:** `game/au/jam.mp3` (the Space Jam song) and `game/au/heroes.mp3` ("Heroes"). They are commercial recordings. Without them the game runs the same, but there is no music until the last fight. The top of [`game/sound.js`](game/sound.js) lists every song and where it plays.
- **The voices,** in `game/vo/`. On the website almost everyone talks out loud. Those recordings are made from real people's voices, so this copy has speech bubbles only. The top of [`game/voice.js`](game/voice.js) lists the files by name and who is in them.
- **The movie and the trailer.** They are on YouTube, linked from the website.
- **The original art, photos and recordings** that the game was made from, and anything that isn't on the website yet.

The full copy of everything is in the project's own storage. The website is built from there, not from this repo, so changing something here does not change the site. Don't run `site-tools/build.sh` on this copy: the site would lose its two songs and the voices.

## Rights

This is a personal project, shared so you can look at it. The characters are based on real people, so please don't reuse their likeness, the art or the music.

## Bringing in a new version

1. Put the new version on the website first.
2. On a computer that can see the project's storage, run `python3 repo-tools/copy-in.py` in a clone of this repo. It copies a file only if the website already serves the same one, leaves out the two songs and a few working notes in the code, and stops if it finds an email address, a key, a private link or a new note that quotes someone.
3. Read through `git diff`, commit with a line on what changed for the player, push a branch and open a pull request.

Don't edit the game here directly. The next copy would overwrite it.
