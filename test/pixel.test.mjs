import assert from "node:assert/strict";
import { readdirSync, statSync } from "node:fs";
import { test } from "node:test";

import * as parts from "../dist/homedarts-pixel-parts.js";
import { STATES, state, ui } from "./states.mjs";

const { Leds, Show, draw } = parts.scenes.game().kit;
// The first three are the rooms beside the keypad, on an iPad and a tablet.
const SIZES = [[220, 170], [172, 192], [190, 176], [300, 160], [340, 190], [146, 215], [200, 112], [130, 120], [150, 66], [100, 40], [40, 24], [500, 60], [60, 300]];

function picture(game, { size = [300, 160], time = 100, ...more } = {}) {
  const leds = new Leds(...size);
  const [said, places, numbers] = [[], [], []];
  const [text, number] = [leds.text.bind(leds), leds.number.bind(leds)];
  leds.text = (words, x, ...rest) => {
    said.push(words);
    places.push([words, x]);
    text(words, x, ...rest);
  };
  leds.number = (value, at, ...rest) => {
    numbers.push([String(value), at.w * at.h]);
    number(value, at, ...rest);
  };
  const show = new Show(leds, game, ui(more));
  show.time = time;
  draw(show);
  return { leds, show, said, places, numbers };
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

// Counts as WCAG 2.3.1 does it: a flash is up and down again by a tenth of the light, and each field here is as large as a
// quarter of the 10 degrees that somebody looks at.
function flashesOf(draw, [width, height], long) {
  const [columns, rows, step] = [8, 5, 1000 / 60];
  const leds = new Leds(width, height);
  const lights = new Map();
  const lightOf = (pixel) => lights.get(pixel) ?? (lights.set(pixel, luminance(pixel)), lights.get(pixel));
  const fields = Array.from({ length: columns * rows }, () => ({ turns: [], low: Infinity, high: -Infinity, way: 0 }));
  for (let time = 0; time < long; time += step) {
    draw(leds, time);
    const [sum, count] = [new Float64Array(columns * rows), new Float64Array(columns * rows)];
    leds.pixels.forEach((pixel, place) => {
      const field = Math.floor((Math.floor(place / width) * rows) / height) * columns + Math.floor(((place % width) * columns) / width);
      sum[field] += lightOf(pixel);
      count[field] += 1;
    });
    fields.forEach((field, index) => {
      const light = sum[index] / count[index];
      field.high = field.way < 0 ? field.high : Math.max(field.high, light);
      field.low = field.way > 0 ? field.low : Math.min(field.low, light);
      if (field.way <= 0 && light - field.low >= 0.1) Object.assign(field, { way: 1, high: light, turns: [...field.turns, time] });
      else if (field.way >= 0 && field.high - light >= 0.1) Object.assign(field, { way: -1, low: light, turns: [...field.turns, time] });
    });
  }
  return Math.max(...fields.map(({ turns }) => Math.max(0, ...turns.map((from) => turns.filter((time) => time >= from && time < from + 1000).length / 2))));
}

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

test("in every size, an 8, a 0, a 6 and a 9 are told apart at a glance", () => {
  // The part of the lamps in which two numbers of two digits differ.
  const apart = (one, two, size) => {
    const [a, b] = [one, two].map((value) => {
      const leds = new Leds(...size);
      const dark = leds.pixels[0];
      leds.number(value, { x: 0, y: 0, w: size[0], h: size[1] }, "#5ac8fa");
      return [...leds.pixels].map((pixel) => pixel !== dark);
    });
    return a.filter((on, n) => on !== b[n]).length / Math.max(1, a.filter(Boolean).length);
  };
  for (const size of [[78, 90], [60, 60], [40, 44], [34, 40], [26, 24], [22, 24], [18, 14]])
    for (const [one, two] of [[88, 80], [80, 60], [98, 90], [88, 66], [88, 99]]) {
      const share = apart(one, two, size);
      assert.ok(share > 0.06, `${one} and ${two} at ${size}: ${share}`);
    }
});

test("the narrow letters are narrower, and each is still one of its own", () => {
  const draw = (words, size) => {
    const leds = new Leds(200, 20);
    leds.text(words, 2, 6, 0xffffffff, size);
    const lit = [...leds.pixels].map((pixel, place) => (pixel ? place % 200 : 0));
    return { wide: Math.max(...lit) - 1, shape: leds.pixels.join("") };
  };
  for (const letter of "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789ÄÉÑÇ") assert.ok(draw(letter, 0.5).wide < draw(letter, 1).wide, letter);
  assert.equal(new Set([..."ABCDEFGHIJKLMNPQRSTUVWXYZ0123456789"].map((letter) => draw(letter, 0.5).shape)).size, 35, "two letters look the same");
  assert.ok(draw("CHARLIE", 0.5).wide < draw("CHARLIE", 1).wide * 0.75);
});

// The games in which somebody has a long name, in the seat of who throws as well.
const LONG = ["Wolfeschlegelstein", "Alexandra-Marie", "Maximilian der II.", "Bartholomäus", "Christopher James", "Konstantinopel", "Mia & der Papagei", "Anna-Lena Müller"];
const longNames = (game) => {
  const made = structuredClone(game);
  for (const one of [...made.game.players, ...made.game.sides, ...made.game.sides.flatMap((side) => side.players), ...(made.game.throws ?? []).map((one) => one.player)]) one.name = LONG[one.seat - 1];
  if (made.game.up) made.game.up.name = LONG[made.game.up.seat - 1];
  return made;
};
test("a name shows from its beginning, stands still, and says with a dot that it goes on", () => {
  for (const [name, game] of Object.entries(STATES)) {
    if (name === "501, teams") continue;
    for (const size of SIZES.slice(0, 9)) {
      const named = [100, 4000, 9000].map((time) => {
        const { places } = picture(longNames(game), { size, time });
        return places.filter(([words]) => LONG.some((long) => long.startsWith(words.replace(/^★/, "").replace(/\.$/, "")) && words.length > 1));
      });
      assert.ok(named[0].length || game.game.mode === "training", `${name} at ${size} names nobody`);
      for (const [words, x] of named[0]) {
        assert.ok(x >= 0, `${name} at ${size}: the beginning of ${words} is off the wall`);
        assert.ok(LONG.includes(words.replace(/^★/, "")) || words.endsWith("."), `${name} at ${size}: ${words} looks like the whole name`);
      }
      assert.deepEqual(named[1], named[0], `${name} at ${size}: a name moves`);
      assert.deepEqual(named[2], named[0], `${name} at ${size}: a name moves`);
    }
  }
});

const killer = (more = {}) => state("killer", 8, { phase: "play", taken: null, aim: ["D9"], note: "Killer – hit the others' doubles", ...more }, (index) => ({ number: index + 7, lives: 1 + (index % 3), killer: index % 2 === 0 }));
test("in Killer, the lives are the large number, and the double is a tag", () => {
  for (const size of SIZES.slice(0, 5)) {
    const { numbers, said } = picture(killer(), { size });
    assert.deepEqual(numbers.map(([value]) => value), ["1", "2", "3", "1", "2", "3", "1", "2"], `at ${size}`);
    for (let number = 7; number < 15; number += 1) assert.ok(said.includes(`D${number}`), `D${number} at ${size}`);
  }
  // Where there is no height for a large number, the lives are a letter.
  const low = picture(killer(), { size: [150, 66] });
  assert.deepEqual(low.numbers, []);
  assert.equal(low.said.filter((one) => /^[123]$/.test(one)).length, 8);
  // Nobody has a number yet, and somebody has more lives than usual.
  const chooses = picture(state("killer", 3, { phase: "choose", taken: null, aim: [], note: "Throw for your number" }, () => ({ number: null, lives: 5, killer: false })));
  assert.ok(chooses.said.includes("D?") && chooses.said.includes("Throw for your number"));
});

test("in Killer, one line says what to do, and it stands still", () => {
  for (const time of [100, 5000]) {
    for (const size of SIZES.slice(0, 5)) {
      const { places } = picture(killer(), { size, time });
      const [[, x]] = places.filter(([words]) => words === "hit the others' doubles");
      assert.ok(x >= 0 && x < size[0] / 3, `at ${size} after ${time}: ${x}`);
    }
  }
  const own = (language) => picture(killer({ target: "D7", note: "D7" }), { language }).said;
  assert.ok(own("en").includes("Hit your D7"));
  assert.ok(own("de-AT").includes("Triff dein D7"));
  assert.ok(own("pt").includes("Hit your D7"), "everybody else gets English");
});

test("while the board counts no darts, nobody is told to throw", () => {
  const on = (status, more = {}) => ({ ...STATES["501"], board: { ...STATES["501"].board, status, ...more } });
  for (const status of ["stopped", "problem", "offline", "calibrating"]) {
    for (const time of [100, 4000, 80000]) {
      const { show, said } = picture(on(status), { time });
      assert.ok(said.includes("Board paused"), `${status} after ${time}: ${said}`);
      assert.ok(!said.some((words) => /score_turn|T20 T19 D12/.test(words)), `${status} after ${time}: ${said}`);
      assert.equal(show.tense(), null, "a board that is off holds nobody's breath");
      assert.equal(show.due, Infinity, "and nothing blinks");
    }
  }
  // Whoever enters the darts by hand goes on, and so does everybody with a status that is new.
  const keys = on("stopped");
  for (const game of [on("ready"), on("of_next_year"), on("stopped", { byHand: true }), { ...keys, room: { ...keys.room, keypad: "keys" } }]) assert.ok(picture(game).said.includes("T20 T19 D12"));
  // Who won has won.
  assert.ok(!picture({ ...STATES["501, won"], board: { status: "stopped" } }).said.includes("Board paused"));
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

test("the counter of the flashes counts", () => {
  const blinks = (times) => flashesOf((leds, time) => leds.fill(0, 0, 60, 40, Math.floor((time * times * 2) / 1000) % 2 ? 0xffffffff : 0xff000000), [60, 40], 2000);
  for (const times of [2, 3, 5]) assert.ok(Math.abs(blinks(times) - times) <= 0.5, `${times}: ${blinks(times)}`);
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

// Who throws: the seats have colors of different light, and a flash of the brightest is the hardest.
const seated = (seat) => {
  const game = structuredClone({ ...STATES["501"], match: { ...STATES["501"].match, stakes: null } });
  const [side] = game.game.sides;
  game.game.sides[0] = { ...side, seat, players: [{ ...side.players[0], seat }] };
  return game;
};
test("no moment flashes more than three times a second, in no color", () => {
  for (const event of EVENTS) {
    for (const [led, seat] of [["all", 1], ["all", 3], ["all", 4], ["all", 8], ["green", 1]]) {
      const answer = parts.moment({ id: 1, visit: 1, dart: 3, player: player(1), ...event }, seated(seat), ui({ settings: { led } }));
      const worst = flashesOf(answer.draw, [200, 100], Math.min(5000, answer.ms));
      assert.ok(worst <= 3, `${event.type} ${event.points ?? ""} of seat ${seat} with ${led}: ${worst} a second`);
    }
  }
});

test("no scene flashes more than three times a second, however tense it is", () => {
  const lost = { type: "life_lost", player: { key: "1.2" } };
  for (const [name, game, events] of [["a dart for the match", STATES["501"], {}], ["a bust", STATES["501, a bust"], {}], ["a life", killer(), { [`lost ${lost.player.key}`]: 0 }], ["a number", STATES.Cricket, { "closed 1.1 3": 0 }], ["nobody throws", STATES["501, alone"], {}]]) {
    const show = new Show(null, game, ui());
    for (const [event, time] of Object.entries(events)) show.events.set(event, time);
    for (const from of name === "nobody throws" ? [46000, 53000, 58000, 64000] : [0, 12000]) {
      const worst = flashesOf((leds, time) => (Object.assign(show, { leds, time: from + time, due: Infinity }), draw(show)), [160, 100], 3000);
      assert.ok(worst <= 3, `${name} from ${from} on: ${worst} a second`);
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

test("no small surprise flashes more than three times a second", () => {
  for (const name of TRICKS) {
    for (const golden of [false, true]) {
      const answer = parts.moment(trick(name, { golden, value: 100 }), STATES["501"], ui());
      const worst = flashesOf(answer.draw, [200, 100], answer.ms);
      assert.ok(worst <= 3, `${name}${golden ? " in gold" : ""}: ${worst} a second`);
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
