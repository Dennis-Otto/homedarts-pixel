# For an AI that works on this skin

This repository is a skin: another look for the scoreboard of HomeDarts for Autodarts, a card in Home Assistant for playing darts. The person whom you help may know nothing about code. Talk about what one sees, make the change yourself, and say what they can try next.

## Read first

- **The rules, the types, an example and the state of every game, in one file:** <https://dennis-otto.github.io/homedarts-for-autodarts/skins/homedarts-skins.txt>. It is made for you. Read it before you write a line; what it doesn't name doesn't exist.
- **`homedarts-skin.d.ts`** has every field with a comment. It is that of the day on which this repository was made: the text above is newer.
- **The skin** is the file in `dist/` that pushes into `window.homedartsSkins`.

## The skin

- Only the files directly in `dist/` reach the people who install the skin. The main one has the name of the repository; `issues` and the readme name the address of the repository.
- `id` never changes once the skin is published: it is in the dashboards of its users. **Publish** changes `version`, so leave it alone.
- Plain JavaScript without a framework, and without a build while one file is enough. Where a skin needs a library or many modules, write them in `src/`, build one file into `dist/`, commit it, and add `package.json` and `package-lock.json`: the check runs `npm run build` and `npm test`. The version comes from `package.json` then.
- Nothing from the internet, neither code nor fonts nor pictures, and nothing that the person may not pass on. A font, a sound or a library has a licence: put its text beside it.
- Every value goes into the HTML through `ui.html`. The name of a player can be `<b>`.
- It has to be readable from three metres away, on a TV as on a phone: with one side and with eight, with long names, and with less motion. Never let anything large flash more than three times a second.
- Surprise people. Big moments such as a 180 deserve something big, and small ones too: three doubles, three misses, the famous 26.

## Check it, and look at it

You need Node.js 22 and Chrome, Edge or Chromium. In the folder of this repository:

```sh
curl -fsSO https://dennis-otto.github.io/homedarts-for-autodarts/playground/check-skin.mjs
node check-skin.mjs . --pictures check-pictures
```

It draws every move of all recorded games on four screens, says in a sentence what is wrong, and ends with 1 when something has to be repaired. Repair what it calls *Repair*, look at every *Look at*, and run it again after every change.

**Then open the pictures in `check-pictures/` and look at them.** The check knows whether a text is cut off, not whether the skin is beautiful. Show them to the person before you call it done.

The person sees the skin in a running game at `https://dennis-otto.github.io/homedarts-for-autodarts/playground/index.html?repo=OWNER/REPOSITORY`, as it is on GitHub, or with *Follow a folder…* there, as it is on their computer.

## Leave alone

- `.github/workflows/`: the check and **Publish** come from the template. Never weaken them to get a green tick.
- A new version: the person publishes, with **Actions → Publish → Run workflow**. Never make a release or a tag yourself.
