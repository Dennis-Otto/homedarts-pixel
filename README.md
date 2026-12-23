# Make a skin for HomeDarts

[Deutsch](README.de.md)

Give the scoreboard of [HomeDarts for Autodarts](https://github.com/Dennis-Otto/homedarts-for-autodarts) your own look. A small skin runs here already, in every game and on every screen. You change it until it is yours.

<img src=".github/setup/starter.webp" alt="The skin of this template on a TV: Alex throws three trebles in a 501, the score jumps with each dart, and after the third one a rocket flies in. Then Killer with eight and hearts for the lives: after three doubles, a top hat appears" width="100%">

**Everything works in your browser.** There is nothing to install, and you don't have to know Git.

## 1. Make it yours

You need an account on [GitHub](https://github.com/signup), which costs nothing.

1. Open **[a new repository from this template](https://github.com/new?template_owner=Dennis-Otto&template_name=homedarts-skin-template&name=homedarts-my-skin&visibility=public)**.
2. As its name, write `homedarts-` and what your skin is called, such as `homedarts-neon-night`. Leave it *Public*: Home Assistant can't see a private one.
3. Select **Create repository**, wait a minute and load the page again.

Your skin now has its name everywhere, *Neon Night* in the example, and this guide has made way for the readme of your skin. A box in it leads you through the next steps.

## 2. Change it, and see it

**Open the playground** with the first link in that box. It can't know that the skin is yours, so it asks first: select **Show this skin**. Then it plays a recorded game, beside its code. Change something, and you see it at once.

<img src=".github/setup/playground.webp" alt="The playground: on the left the scoreboard with the skin, below it buttons that lead to a 180, a bust or a won leg, and on the right its code with a field for each color" width="100%">

Try one of these first:

| Change | In the code |
| --- | --- |
| The color of each player | `COLORS`, at the top |
| What flies in after three darts | `surprise`: write a line for three darts in the 20, or for 100 points |
| Everything around the picture | `colors`, near the end |
| Bigger, rounder, wilder | `styles`, in CSS |

Or begin anew and draw something quite different: all that your picture can know, such as the darts in the board, the marks in Cricket or who throws next, is in [homedarts-skin.d.ts](homedarts-skin.d.ts), with a comment for each.

**Keep it before you close the page,** as the playground forgets a skin from GitHub: select all of the code and copy it. Open the second link in the box, *your file on GitHub*, put the code in place of the old one there, and select **Commit changes**. GitHub calls every saved change a *commit*, and you can go back to each of them.

**You would rather say what you want?** Select *Copy for an AI* in the playground, paste it into a chat and describe your skin. An AI that works in your repository, such as Claude Code or Copilot, finds all it needs in [AGENTS.md](AGENTS.md): *Make me a skin that looks like an old pinball machine.*

**You have an editor of your own?** Clone the repository, and let the playground follow its folder: it shows what you save. In Visual Studio Code, the fields complete themselves.

## 3. Put it on your scoreboard

1. In Home Assistant, open **Settings → Marketplace**, and there **Add from link**. In Home Assistant 2026.10 and older, open [HACS](https://hacs.xyz) and, in its menu (⋮), **Custom repositories**.
2. Enter the address of your repository, and choose *Dashboard* as its type.
3. Open your skin in the list, select **Install**, and reload the page when Home Assistant asks for it.
4. Open the editor of the scoreboard card, and choose your skin under **Look**.

**After every change:** open your skin in the Marketplace, and in its menu (⋮) select **Refresh information**. Then **Update**.

## 4. Is it all right?

A minute after every change, your repository has a green tick or a red cross behind the change. The check has drawn every move of all recorded games, on a TV, a tablet and a phone, with long names and in every language. Select the tick or the cross, then **Details** and **Summary**: there it says in plain words what to repair, and below it are pictures of your skin.

You can do the same check in the playground, with *Check my skin*.

## 5. Publish it

Before the first time:

- **The readme:** say in a sentence what your skin looks like. The pictures come by themselves.
- **The licence:** everybody may use your skin as they like, without naming you. That is the licence MIT-0, in the file `LICENSE`. You want another one? Delete the file, select **Add file → Create new file**, name it `LICENSE`, and GitHub lets you choose.
- **Only what you may pass on:** no pictures, fonts, sounds or logos of somebody else.

Then open **Actions → Publish → Run workflow**, say what is new, and select **Run workflow**. It checks the skin, gives it the next version, takes new pictures for the readme and makes a *release*. From now on, people get exactly this version, and your next changes only when you publish again.

**Let others find it:** on the page of your repository, select the wheel beside *About*, write a description, and add the topic `homedarts-skin`. Then your skin is in [the list of all skins](https://github.com/topics/homedarts-skin). Whoever has its address installs it as in step 3.

## What is in here

| File | |
| --- | --- |
| `dist/` | Your skin: everything in this folder, and nothing else, reaches the people who install it |
| `README.md` | What people read about your skin |
| `pictures/` | Pictures for the readme. *Publish* takes those anew that the check knows, such as `501-tv.png`, and leaves your own alone. All of its names are in the pictures of a check |
| `homedarts-skin.d.ts` | Every field that a skin can use, with a comment for each |
| `hacs.json` | The name of your skin in the Marketplace |
| `AGENTS.md`, `CLAUDE.md` | For an AI that works on your skin |
| `.github/` | The check, *Publish*, and once a month a pull request that keeps their tools current |

## A big skin

A skin can have more: settings, fonts, sounds, a canvas, 3D. [How skins work](https://dennis-otto.github.io/homedarts-for-autodarts/skins.html) explains all of it.

- **More files** go into `dist/` as well, side by side without folders: open it on GitHub, and select **Add file → Upload files**. In the code, `ui.file("board.svg")` is the address of one.
- **A build**, for a skin in many modules or with a library: add a `package.json` with its lock file. The check then runs `npm run build` and `npm test`, and tells you when `dist/` isn't what the build makes. *Publish* writes the version into `package.json` too, so let your build take it from there.

## Something is wrong?

- **The readme is still this guide.** Open **Actions → Set up my skin → Run workflow**. It leaves alone what you have changed.
- **The Marketplace finds no skin in the repository.** The file in `dist/` has to have the name of the repository. Whoever renames the repository renames the file too.
- **You want another name.** It is in three places: `name` in your code, `hacs.json` and the readme. The `id` stays once you have published: it is in the dashboards of the people who use your skin.
- **The scoreboard shows the standard look.** Under *Look*, the list says why, behind the name of your skin.
- **Something else?** [Ask here](https://github.com/Dennis-Otto/homedarts-skin-template/issues).

## Licence

This template is [MIT-0](LICENSE): take what you like, without a word about it.
