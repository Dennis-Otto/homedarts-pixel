import assert from "node:assert/strict";
import { readdirSync, statSync } from "node:fs";
import { test } from "node:test";

import * as parts from "../dist/homedarts-pixel-parts.js";
import { STATES, state, ui } from "./states.mjs";

const { Leds, Show, draw } = parts.scenes.game().kit;
const SIZES = [[300, 160], [340, 190], [146, 215], [200, 112], [130, 120], [150, 66], [100, 40], [40, 24], [500, 60], [60, 300]];

function picture(game, { size = [300, 160], time = 100, ...more } = {}) {
  const leds = new Leds(...size);
  const said = [];
  const text = leds.text.bind(leds);
  leds.text = (words, ...rest) => {
    said.push(words);
    text(words, ...rest);
  };
  const show = new Show(leds, game, ui(more));
  show.time = time;
  draw(show);
  return { leds, show, said };
}
const lit = ({ leds }) => leds.pixels.filter((pixel) => ((pixel & 255) + ((pixel >> 8) & 255) + ((pixel >> 16) & 255)) > 330).length;

test("draws every game in every size, at any time, and says nothing that isn't there", () => {
  for (const [name, game] of Object.entries(STATES)) {
    for (const size of SIZES) {
      for (const time of [0, 90, 1300, 5000, 50000, 71000]) {
        const made = picture(game, { size, time });
        assert.ok(lit(made) > 20, `${name} at ${size}: dark`);
        assert.doesNotMatch(made.said.join("|"), /undefined|NaN|null|\[object/, `${name} at ${size}`);
      }
    }
  }
});

test("a state is only read: a frozen one draws the same", () => {
  const freeze = (value) => {
    if (value && typeof value === "object" && !Object.isFrozen(value)) Object.values(Object.freeze(value)).forEach(freeze);
    return value;
  };
  for (const game of Object.values(STATES)) assert.deepEqual(picture(freeze(structuredClone(game))).leds.pixels, picture(game).leds.pixels);
});

test("who wants less motion gets pictures that stand still", () => {
  for (const [name, game] of Object.entries(STATES)) {
    const { show, leds } = picture(game, { motion: "reduced" });
    const later = picture(game, { motion: "reduced", time: 60000 });
    assert.equal(show.due, Infinity, `${name} asks for another picture`);
    assert.deepEqual(leds.pixels, later.leds.pixels, name);
  }
});

test("nothing flashes more than three times a second", () => {
  const { show } = picture(STATES["501"]);
  let [flashes, before] = [[], null];
  for (let time = 0; time < 40000; time += 10) {
    show.time = time;
    const now = show.tense();
    if (now && !before) flashes.push(time);
    before = now;
  }
  for (const [index, time] of flashes.entries()) assert.ok((flashes[index + 3] ?? Infinity) - time >= 1000, `three flashes from ${time} on`);
  assert.ok(flashes.length > 60);
});

test("the font has the letters of the five languages, and the accents of more", () => {
  const shape = (letter) => {
    const leds = new Leds(16, 20);
    leds.text(letter, 2, 6, 0xffffffff);
    return leds.pixels.join("");
  };
  const block = shape("\u4e00"); // without a page, any other sign is a block
  for (const letter of "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789ÄÖÜÉÈÊËÀÂÁÍÎÏÓÔÚÛÙÑÇČŠŽÅŻĘ!?¿¡&()'’\"/+%#*·•=<>▸★.,:;-–—") {
    assert.notEqual(shape(letter), block, letter);
    assert.equal(shape(letter), shape(letter.toLowerCase()), letter);
  }
  // An O and a zero are one, as on the machines of that time.
  const all = [..."ABCDEFGHIJKLMNPQRSTUVWXYZ0123456789"].map(shape);
  assert.equal(new Set(all).size, 35, "two letters look the same");
});

const luminance = (pixel) => {
  const [red, green, blue] = [0, 8, 16].map((shift) => ((pixel >> shift) & 255) / 255).map((part) => (part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4));
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};
test("text can be read on the glass, in every color", () => {
  for (const led of ["all", "red", "amber", "green", "blue"]) {
    const { pal } = picture(STATES["501"], { settings: { led } }).show;
    const against = (tone, ground) => (luminance(tone) + 0.05) / (luminance(ground) + 0.05);
    for (const tone of [pal.hot, pal.label, pal.main]) assert.ok(against(tone, pal.off) >= 4.5, `${led}: ${against(tone, pal.off).toFixed(1)}`);
    for (let seat = 0; seat < 8; seat += 1) {
      assert.ok(against(pal.side(seat), pal.ground(seat, true)) >= 4.5, `${led}, seat ${seat}: ${against(pal.side(seat), pal.ground(seat, true)).toFixed(1)}`);
      assert.ok(against(pal.calm(seat), pal.ground(seat, false)) >= 3, `${led}, seat ${seat}, waiting: ${against(pal.calm(seat), pal.ground(seat, false)).toFixed(1)}`);
    }
  }
});

const player = (seat, name = "Alex") => ({ ...STATES["501"].game.players[seat - 1], name });
const EVENTS = [
  { type: "visit", beds: ["T20", "T20", "T20"], points: 180, scored: 180, bust: false },
  { type: "visit", beds: ["T20", "T20", "S20"], points: 140, scored: 140, bust: false },
  { type: "leg_won", winners: [player(1)], decides: "leg", how: "darts", checkout: 121, darts: 12 },
  { type: "leg_won", winners: [player(1)], decides: "leg", how: "rounds", checkout: null, darts: 12 },
  { type: "match_won", winners: [player(1)] },
  { type: "match_won", winners: [player(1, "Maximiliane-Charlotte"), player(2, "Bartholomäus")] },
  { type: "match_drawn" },
  { type: "leg_tied" },
  { type: "player_out", by: player(2, "Sam") },
  { type: "player_out", by: player(1) },
  { type: "bull_off_won", bed: "25", distance: null },
  { type: "personal_best", record: "highest_checkout", value: 121, previous: 100, previousName: "Sam" },
  { type: "drill_finished", completed: true, score: null, darts: 44 },
];
test("every moment has a picture at any time, in full and light, and an end", () => {
  for (const event of EVENTS) {
    for (const effects of ["full", "light"]) {
      const answer = parts.moment({ id: 1, visit: 1, dart: 3, player: player(1), ...event }, STATES["501"], ui({ effects }));
      assert.ok(answer.ms <= (effects === "light" ? 3200 : 8000), event.type);
      assert.equal(typeof answer.mount, "function");
      for (const size of SIZES) {
        for (const time of [0, 300, 900, 1500, 2600, answer.ms]) {
          const leds = new Leds(...size);
          answer.draw(leds, time);
          if (time > 1000) assert.ok(lit({ leds }) > 10, `${event.type} at ${size} after ${time}`);
        }
      }
    }
  }
});

test("what isn't a moment is left to the card", () => {
  for (const event of [{ type: "dart", bed: "T20", points: 60 }, { type: "visit", points: 60, scored: 60, bust: false }, { type: "visit", points: 120, scored: null, bust: false }, { type: "of_next_year" }]) {
    assert.equal(parts.moment({ id: 1, visit: 1, dart: 1, player: player(1), ...event }, STATES["501"], ui()), undefined);
  }
});

// The names of the small surprises that have a picture here.
await parts.prepare(ui());
const TRICKS = (await import("../dist/homedarts-pixel-tricks.js")).tricksWith({ color: () => 0 }).names;
const trick = (name, more = {}) => ({ id: 1, visit: 1, dart: null, type: "trick", trick: name, mood: "cheer", timesAll: 1, golden: false, dice: 0.2, value: null, player: player(1), ...more });

test("every small surprise has a picture at any time, a title and a beep", () => {
  assert.ok(TRICKS.length >= 25);
  for (const name of TRICKS) {
    assert.ok(name in parts.sounds, `${name} makes no sound`);
    for (const more of [{}, { timesAll: 2, mood: "funny", dice: 0.7 }, { timesAll: 9, value: 66, mood: "fail" }, { golden: true }, { mood: "of_next_year" }]) {
      for (const led of ["all", "blue"]) {
        const answer = parts.moment(trick(name, more), STATES["501"], ui({ settings: { led } }));
        assert.ok(answer.ms < 4500);
        for (const size of SIZES) {
          for (const time of [0, 400, 1400, 2400]) {
            const leds = new Leds(...size);
            answer.draw(leds, time);
            const { x, y, w, h } = answer.part(leds, time);
            assert.ok(x >= 0 && y >= 0 && h >= 0 && x + w <= size[0] && y + h <= size[1], `${name} leaves the wall at ${size}`);
            if (time === 1400) assert.ok(lit({ leds }) > 20, `${name} at ${size}: dark`);
          }
        }
      }
    }
  }
});

test("a surprise without a picture, or where somebody wants it calm, is left to the card", () => {
  assert.equal(parts.moment(trick("of_next_year"), STATES["501"], ui()), undefined);
  assert.equal(parts.moment(trick("toString"), STATES["501"], ui()), undefined);
  assert.equal(parts.moment(trick(TRICKS[0]), STATES["501"], ui({ effects: "light" })), undefined);
});

test("a second screen gets a sign for what only the scene shows", () => {
  const events = [{ type: "bust" }, { type: "number_closed", target: "20" }, { type: "life_lost", lives: 2 }, { type: "score_halved", from: 80, to: 40 }, { type: "sent_back", from: 120 }];
  for (const event of events) {
    const asked = (alone) => parts.moment({ id: 1, visit: 1, dart: 1, player: player(1), ...event }, STATES["501"], ui({ alone }));
    assert.equal(asked(false), undefined);
    const leds = new Leds(300, 160);
    asked(true).draw(leds, 1500);
    assert.equal(asked(true).over, "card", "no scene lies there");
    assert.ok(lit({ leds }) > 100, event.type);
  }
  for (const event of [...EVENTS.map((one) => ({ player: player(1), ...one })), trick(TRICKS[0])]) {
    for (const effects of ["full", "light"]) assert.notEqual(parts.moment(event, STATES["501"], ui({ alone: true, effects }))?.over, "scene");
  }
});

test("the beeps are WAV files of a few seconds", () => {
  for (const [name, make] of Object.entries(parts.sounds)) {
    const file = make();
    const bytes = new DataView(file.buffer);
    assert.equal(bytes.getUint32(0), 0x52494646, name);
    assert.equal(bytes.getUint32(4, true) + 8, file.length, name);
    assert.ok(file.length / 16000 < 7.6, `${name}: ${(file.length / 16000).toFixed(1)} s`);
    assert.ok(name in parts.sounds && (TRICKS.includes(name) === false || file.length / 16000 < 2.5), `${name} is longer than its picture`);
  }
});

test("the case has the color of the LEDs, also where no game shows", () => {
  const accents = ["all", "red", "amber", "green", "blue"].map((led) => {
    const card = parts.colors(null, ui({ settings: { led } }));
    for (const value of Object.values(card)) assert.match(value, /^#[0-9a-f]{6}$/);
    return card.accent;
  });
  assert.equal(new Set(accents).size, 5);
});

test("the skin says what it is", async () => {
  globalThis.window = { homedartsSkins: [] };
  await import("../dist/homedarts-pixel.js");
  const [skin] = globalThis.window.homedartsSkins;
  assert.equal(skin.id, "pixel");
  assert.ok(readdirSync(new URL("../dist/", import.meta.url)).includes(skin.file));
  for (const setting of skin.settings) {
    assert.deepEqual(Object.keys(setting.label), ["en", "de", "es", "fr", "nl"]);
    for (const { label } of setting.values ?? []) assert.deepEqual(Object.keys(label), ["en", "de", "es", "fr", "nl"]);
  }
  assert.equal(typeof parts.shape(state("x01", 2)).wide, "number");
});

test("the skin stays small", () => {
  const folder = new URL("../dist/", import.meta.url);
  const sizes = Object.fromEntries(readdirSync(folder).map((name) => [name, statSync(new URL(name, folder)).size]));
  const { "homedarts-pixel-tricks.js": later, ...first } = sizes;
  const now = Object.values(first).reduce((sum, size) => sum + size, 0);
  assert.ok(now < 100_000, `${now} bytes before the first game shows`);
  assert.ok(later < 30_000, `${later} bytes after it`);
});
