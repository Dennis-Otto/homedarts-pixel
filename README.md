# Pixel

[Deutsch](README.de.md)

The LED dart machine of the eighties, as a look for the scoreboard of [HomeDarts for Autodarts](https://github.com/Dennis-Otto/homedarts-for-autodarts) in Home Assistant.

**The film, 40 seconds with sound:**

<a href="https://github.com/user-attachments/assets/d9af5944-a280-4c71-8e0d-be495440e593"><img src="pictures/film.webp" alt="The film of Pixel: a 180 rolls in like a jackpot, eight players at Killer, a dart breaks a name to pieces, and the cup for the winner with a firework. Tap to play it with sound" width="100%"></a>

**[Try it in your browser](https://dennis-otto.github.io/homedarts-for-autodarts/playground/index.html?repo=Dennis-Otto/homedarts-pixel)**, before you install anything.

It draws **every game** of HomeDarts, for one to eight players and for teams, on a phone, a tablet and a TV.

<img src="pictures/games.jpg" alt="Four games on the wall of LEDs: Cricket with three lamps for each number and the marks per round, Killer for eight with the double of each player in large and the lives as hearts, Gotcha with the joker 14 in gold on the board and beside the score, and Bob's 27 with the target D2 larger than the score" width="100%">

## What it shows

- **A dartboard of lamps** lights the bed to aim at and the beds that were hit, and shows where your darts are.
- **Cricket** has three lamps for each number, all six kinds of it. Where twelve numbers would get too low, as on a phone, two players have them in two blocks, and more of them have a lane each. The marks per round (MPR) stand beside the score, where a column has the room. **Killer** shows the double of each player in large, in the color that it has on the board, and those that you have to hit blink as their lamps do. The lives are hearts, and a skull is for everybody who may take some. **Golf** and **Baseball** have a card with every hole and inning.
- **What to hit next** is the largest of all, in every game with a target and in the training games: behind an arrow, larger than every score.
- **The joker of Gotcha** lights its whole number on the board in gold, and stands in large beside your score. Once it is hit, it flashes, and the one ahead of you is back at 0. That needs a HomeDarts newer than 2.36.
- **The last dart of a last round** calls no bed where nearly every one wins. A lit line says *Every dart wins* then, or from how many points on, with a HomeDarts newer than 2.36.
- **The line below** says what to do now: the way to finish, the target, or who comes to the board next. While the detection of the board is stopped, it says so and calls nobody.
- **Long names** get narrow letters, stand still, and show from their beginning. Where two begin the same, each keeps what is its own: *Test 1* and *Test 2* are *T. 1* and *T. 2*.
- **When nobody throws,** the lamps of the board begin to play, as on every machine that waits for a coin.

## Big moments

<img src="pictures/jackpot.webp" alt="A 180 rolls in like a jackpot: three wheels with digits turn, stop one after the other and flash, and sparks fly" width="100%">

A 180 rolls in like a jackpot, and in Cricket the marks do, from five in one visit on. A new record of your board gets a line and a firework of its own, in the same picture. Before a dart that can win, everything blinks faster and faster, and every bed that wins calls, unless nearly all of them do. A won leg, a player who is knocked out and a won match have pictures of their own, all made of LEDs.

<img src="pictures/moments.jpg" alt="Four big moments: 180 in flashing wheels, Game shot with the checkout of 121, the name of Alex falling to pieces, and the cup for the winner with a firework" width="100%">

## Small surprises

<img src="pictures/surprises.webp" alt="Twelve small scenes of large pixels, four at a time: a biplane for three doubles, a bull, chillies in the fire, a fried egg for 26, a dragon, two glasses that clink at 66, a sandwich, a steam engine that ends at the 1, three ducks, a dart at a parachute, two cats and a sun that winks" width="100%">

Three doubles, 26 once more, 66 points: a visit that is something special gets a scene of two seconds, thirty of them, each with a beep of its own. Some grow when they come again on the same evening. They need HomeDarts 2.15, and *Party fun* in the settings of the scoreboard says how many of them you want. In a light show, the stickers of HomeDarts take their place. They rest in the corner of the board and cover no score, with HomeDarts 2.30 or newer. With *Party fun* on *Party*, a HomeDarts newer than 2.33 has a scene over the whole screen for some surprises, which comes instead of the picture on the wall.

## Settings

<img src="pictures/colors.jpg" alt="The same Count-Up game in red, amber, green and blue: the buttons and tiles around it have the color of the LEDs" width="100%">

| Setting | |
| --- | --- |
| **Color of the LEDs** | All colors, red, amber, green or blue. The keys and tiles around the wall go with it |
| **Brightness** | 40 to 100 percent, for a dark room |
| **Scan lines** | Lines in place of round LEDs, as on an old monitor |
| **Beeps** | For every dart and every moment. You hear them once you have tapped *Sound* at the top of the scoreboard |

## On every screen

<img src="pictures/501-tv.png" alt="A 501 on a TV: Sam throws and has 78 left, Alex waits with 240, and the dartboard of lamps between them shows where the two darts are" width="100%">

<img src="pictures/phones.jpg" alt="Four games on a phone held upright: Gotcha for four with the joker, Cricket, Killer for three and Shanghai with its target" width="100%">

## Install it

You need [HomeDarts for Autodarts](https://github.com/Dennis-Otto/homedarts-for-autodarts) 2.14 or newer.

[![Open your Home Assistant instance and show this skin in the Marketplace.](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=Dennis-Otto&repository=homedarts-pixel&category=plugin)

1. Select the button above. Or open **Settings → Marketplace → Add from link** in Home Assistant, enter `https://github.com/Dennis-Otto/homedarts-pixel`, and choose *Dashboard* as its type. Home Assistant 2026.10 and older have no Marketplace yet: take the same steps in [HACS](https://hacs.xyz), under **⋮ → Custom repositories**.
2. Select **Install**, and reload the page when Home Assistant asks for it.
3. Open the editor of the scoreboard card, and choose **Look → Pixel**.

In YAML:

```yaml
type: custom:homedarts-scoreboard-card
full_height: true
skin: pixel
skin_pixel:
  led: amber
  brightness: 80
```

Something is wrong? [Tell me about it](https://github.com/Dennis-Otto/homedarts-pixel/issues). With *Look: Standard*, the scoreboard is as before.

## Good to know

- **Small and quick:** 145 KB in four files, no library, nothing from the internet. The big moments and the surprises come after the first picture of a game. A picture takes a few milliseconds even with a slow processor, and while nothing moves, it draws nothing.
- **Less motion:** if your device asks for it, everything stands still, also the big moments. Nothing flashes more than three times a second, in no color: `npm test` measures it in every big moment and every small surprise.
- **Any name:** the letters are drawn by hand, with the accents of many languages. Other writing, also a smiley, comes from the fonts of your device, as LEDs.
- **Screen readers** get the game from HomeDarts in words, as with every look.

## Make your own

A skin is a small program, and this one is meant to be read: [`dist/homedarts-pixel-parts.js`](dist/homedarts-pixel-parts.js) begins with the font, which you can change with any text editor, and [`dist/homedarts-pixel-tricks.js`](dist/homedarts-pixel-tricks.js) with the small pictures, such as that of the cat. To begin a skin of your own, take the [template for skins](https://github.com/Dennis-Otto/homedarts-skin-template): it needs nothing but a browser.

`npm test` draws every kind of game in every size. It needs Node.js 22 and nothing else.

## Licence

[MIT](LICENSE). Font, pictures and sounds are made for this skin, by code or by hand. It looks like the machines of its time and like none of them in particular.
