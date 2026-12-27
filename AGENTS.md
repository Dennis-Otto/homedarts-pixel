# For an AI that works on this skin

This repository is Pixel, a skin: the LED dart machine of the eighties as a look for the scoreboard of HomeDarts for Autodarts, a card in Home Assistant for playing darts. The person whom you help may know nothing about code. Talk about what one sees, make the change yourself, and say what they can try next.

## Read first

- **The rules, the types, an example and the state of every game, in one file:** <https://dennis-otto.github.io/homedarts-for-autodarts/skins/homedarts-skins.txt>. It is made for you. Read it before you write a line; what it doesn't name doesn't exist.
- **`homedarts-skin.d.ts`** has every field with a comment. It is that of the day on which this repository was made: the text above is newer.
- **The skin** has four files in `dist/`: `homedarts-pixel.js` says that there is a skin and what one can set, and `homedarts-pixel-parts.js` draws the games. Two more load after the first picture of a game: `homedarts-pixel-moments.js` has the big moments and the beeps, and `homedarts-pixel-tricks.js` a scene for each small surprise. The first lines of each say how it is made. `homedarts-pixel.webp` is the picture beside the name of the skin where people choose a look: a stage of 640 × 360 without words of one language, below 30 kB.

## The skin

- Only the files directly in `dist/` reach the people who install the skin. The main one has the name of the repository; `issues` and the readme name the address of the repository.
- `id` never changes once the skin is published: it is in the dashboards of its users. **Publish** changes `version`, so leave it alone.
- Plain JavaScript without a framework and without a build: what lies in `dist/` is the source. No static `import` between the files, as browsers would keep the old one after an update: `ui.file()` gives the address.
- Everything is one wall of LEDs: a list with a number for each of them (`Leds`). Every picture is a function of the state and the time, so the tests draw it without a browser. Fonts, pictures and sounds are made here: the font and the pictures are text that you can edit, with a sign for each LED.
- Colors come from `paletteOf()`, never from the drawing: the wall can have one color alone.
- A new kind of picture has to fit into 133 × 72 LEDs, a phone on its side with the keypad open, and into 127 × 104 and 127 × 220, a phone held upright with and without it. `ROOMS` in the tests has them all.
- Names in a table come from `show.called()`, which tells those apart that begin the same. A number is never cut.
- The machine looks like those of its time and like none in particular: no name, no logo, no sound and no figure of a real machine or game.
- Nothing from the internet, neither code nor fonts nor pictures, and nothing that the person may not pass on. A font, a sound or a library has a licence: put its text beside it.
- It has to be readable from three metres away, on a TV as on a phone: with one side and with eight, with long names, and with less motion. Never let anything large flash more than three times a second.
- Surprise people. Big moments such as a 180 deserve something big, and small ones too: three doubles, three misses, the famous 26.

## Check it, and look at it

You need Node.js 22 or newer and Chrome, Edge or Chromium. In the folder of this repository:

```sh
npm test
curl -fsSO https://dennis-otto.github.io/homedarts-for-autodarts/playground/check-skin.mjs
node check-skin.mjs . --pictures check-pictures
```

`npm test` draws every kind of game in every size and holds what the readme promises: the contrast, the flashes, the letters, the size of the files. The check draws every move of all recorded games on four screens, says in a sentence what is wrong, and ends with 1 when something has to be repaired. Repair what it calls *Repair*, look at every *Look at*, and run it again after every change.

**Then open the pictures in `check-pictures/` and look at them.** The check knows whether a text is cut off, not whether the skin is beautiful. Show them to the person before you call it done.

The person sees the skin in a running game at `https://dennis-otto.github.io/homedarts-for-autodarts/playground/index.html?repo=OWNER/REPOSITORY`, as it is on GitHub, or with *Follow a folder…* there, as it is on their computer.

## Leave alone

- `.github/workflows/`: the check and **Publish** come from the template. Never weaken them to get a green tick.
- A new version: the person publishes, with **Actions → Publish → Run workflow**. Never make a release or a tag yourself.
