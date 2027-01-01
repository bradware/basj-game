# Tests

Each file is a small robot that opens the game in a browser with [Playwright](https://playwright.dev) and plays, taps or takes pictures. They were written for one particular computer: they expect the game in `/home/user/build/jam` and Playwright in `/opt/node22/lib/node_modules`. Change those two paths at the top of a file to run it somewhere else. Pictures land in `/tmp/s`.

Most take a folder name inside `/home/user/build`, a width, a height, and `26`, `27` or `28` for which Brad. The first line of most files says exactly what they want.

**Plays the whole game**
- `person.mjs dir who w h seed plain|monkey`: a clumsy person, or random button mashing, from the title to the win screen, with checks on every step
- `person-mute.mjs`: the clumsy person again, with the sound off
- `thumb.mjs`: the same with real touches on a phone
- `full.mjs`: a whole Watch it run
- `safari.mjs`: in WebKit, the engine Safari uses

**One part at a time**
- `keys.mjs`, `taps.mjs`, `touch.mjs`: real keyboard, real taps, every finger gesture
- `jump.mjs`: every obstacle, from a walk and from a run
- `fight.mjs`, `fightt.mjs`, `yell.mjs`: the last fight, with keys, with touches, and whether every bubble fits
- `fred.mjs`: Tripp's dog jumps on Brad and runs off, and the tip in the last fight
- `trip.mjs`, `skip.mjs`: the trip after the fight, and skipping it
- `kicks.mjs`: kicking everybody
- `kicksign.mjs`: the "Press K" sign fits the window
- `talk.mjs`, `twirl.mjs`, `early.mjs`, `back.mjs`, `back2.mjs`: the close-up talks and changing outfits
- `still.mjs`, `runin.mjs`: the hints when nobody moves, and running through the opening joke
- `geese.mjs`: the geese's match on the start screen, and pressing Play in the middle of it
- `antpint.mjs`: Anthony's pint and sandwich in the middle of his talk
- `huh.mjs`, `huhflick.mjs`: his face when the score doesn't add up
- `mute.mjs`, `mute-talk.mjs`, `mutereal.mjs`: Ryan and his sign when the sound is switched off
- `camjump.mjs`: the camera goes straight to a guy when his talk starts
- `dougloud.mjs`: how loud a guy's voice is next to the music (uses `mixprobe.js`)

**Things that go wrong**
- `odd.mjs`, `replay.mjs`: quitting, rotating, double clicks and restarts at bad moments
- `odd2.mjs dir w h`: the same for the jokes from Dec 31: going Home, turning the phone, kicking or running off in the middle of each
- `comeback.mjs`: leaving the page on a phone and coming back, with every way the sound can break
- `soundfuzz.mjs`: the sound against a pretend phone that does everything wrong at random
- `offline.mjs`: the connection is gone in the middle of the game
- `ctx.mjs`, `snd.mjs`, `songs.mjs`: lost graphics, sound after leaving the page, which song plays when
- `ttl.mjs`, `notch.mjs`: small phones, and nothing hidden under a notch
- `prog.mjs`: the loading bar
- `titlereal.mjs`: the start screen on a slow connection

**Pictures**
- `jam.mjs`, `film.mjs`, `crew.mjs`: any moment, film strips of Brad, everybody in the line
- `talkshot.mjs`, `skinshot.mjs`, `skinfield.mjs`: any moment of a talk, the same in the other outfit, and that outfit out in the park
- `skinscene.mjs`: an outfit put on early in a talk, in real time with the recordings
- `tour.mjs`: the whole game as pictures, a few seconds apart
- `walkby.mjs`: a walk through the park with nobody to talk to
- `jokes.mjs`: the posture, the button on the pole, Doug's gag and the super move in the last fight
- `twins.mjs`, `twins.py`: the same film from two versions of the game with the same random numbers, and how much the pictures differ. For changes that nobody should see
- `title.mjs`, `gplay.mjs`: the start screen over time, and right after Play
