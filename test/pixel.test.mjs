import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { test } from "node:test";

import * as parts from "../dist/homedarts-pixel-parts.js";
import { chalk, STATES, state, ui } from "./states.mjs";

const { Leds, Show, draw } = parts.scenes.game().kit;
// The big moments, the beeps and the small surprises have files of their own.
await parts.prepare(ui());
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

// Brian's names and others that begin the same, for eight players; a table has to tell them apart in every room.
const CALLED = {
  "TEST 1": Array.from({ length: 8 }, (_, index) => `Test ${index + 1}`),
  "TEST 8 to 15": Array.from({ length: 8 }, (_, index) => `Test ${index + 8}`),
  "one word": ["Alexandra", "Alexander", "Alexa", "Alex", "Alexandrine", "Alexis", "Alexej", "Alexia"],
  "two words": ["Christopher James", "Christopher Jones", "Christoph", "Christa", "Christian", "Christiane", "Christina", "Christel"],
  long: LONG,
  "the bot": ["Charlie (Bot)", "Charlotte", "Charlene", "Charly", "Nora", "Norbert", "Kim", "Sam"],
};
// The wall on the screens that people have, with and without the keypad and the side menu: phones, tablets and a TV.
const ROOMS = [[127, 220], [127, 208], [127, 116], [127, 110], [127, 104], [133, 79], [135, 112], [135, 98], [133, 86], [133, 72], [268, 99], [268, 94], [373, 171], [373, 161], [219, 180], [219, 170], [155, 192], [259, 243], [370, 145], [274, 185], [292, 192], [172, 199], [133, 253], [133, 198]];
const WILD = ["20", "19", "18", "17", "16", "15", "Bull", "Doubles", "Triples", "3 in a bed"];
const card = (kind, count, round, rounds) => state(kind, count, { round, rounds, playoff: false, lowestWins: true, note: String(round), darts: [{ ...STATES["501"].darts[0], bed: `S${round}` }], visit: { scored: 5 } }, (index) => ({ score: 20 + index * 11, scorecard: Array.from({ length: round - 1 }, (_, hole) => 1 + ((hole * 3 + index) % 4)) }));
const TABLES = {
  Cricket: (count) => chalk("cricket", count, ["20", "19", "18", "17", "16", "15", "Bull"]),
  Tactics: (count) => chalk("tactics", count, ["20", "19", "18", "17", "16", "15", "14", "13", "12", "11", "10", "Bull"]),
  "Wild Mouse": (count) => chalk("wild_mouse", count, WILD),
  Golf: (count) => card("golf", count, 4, 9),
  "Golf, 18 holes": (count) => card("golf", count, 14, 18),
  Baseball: (count) => card("baseball", count, 1, 9),
  "Count-Up": (count) => state("count_up", count, { round: 4, rounds: 8, playoff: false }, (index) => ({ score: 180 + index * 77 })),
  "501": (count) => state("x01", count, { mode: "x01", start: 501 }, (index) => ({ start: 501, score: 501 - index * 61, average: 60 })),
  // One of these has to hit the target, and the other one has a joker.
  Shanghai: (count) => state("shanghai", count, { round: 4, rounds: 7, playoff: false, target: "any_double", note: "Any double", aim: ["D1"] }, (index) => ({ score: 180 + index * 77 })),
  Gotcha: (count) => state("gotcha", count, { goal: 301, out: "straight", note: "Joker 14", aim: [] }, (index) => ({ score: 101 + index * 25, left: 200 - index * 25, joker: index ? null : 14 })),
  Killer: (count) => state("killer", count, { phase: "play", taken: null, aim: ["D9"], note: "Killer – hit the others' doubles" }, (index) => ({ number: index + 7, lives: 1 + (index % 3), killer: index % 2 === 0 })),
};
const inPlay = (count) => [2, 3, 4, 6, 8].filter((one) => one <= count);
const calledAs = (game, names) => {
  const made = structuredClone(game);
  for (const one of [...made.game.players, ...made.game.sides, ...made.game.sides.flatMap((side) => side.players)]) one.name = names[one.seat - 1];
  made.game.up.name = names[made.game.up.seat - 1];
  return made;
};

// Where everything stands that one reads: the texts, the numerals, the small numbers and the pictures, each with the LEDs
// around it.
function readings(game, size, time = 100) {
  const leds = new Leds(...size);
  const show = new Show(leds, game, ui());
  const [found, labels, lamps] = [[], [], []];
  const [stamp, lamp] = [leds.stamp.bind(leds), leds.lamp.bind(leds)];
  let now = null;
  leds.stamp = (art, x, y, tone) => {
    for (let run = 0; now && run < art.runs.length; run += 3) {
      const [left, top, long] = [x + art.runs[run], y + art.runs[run + 1], art.runs[run + 2]];
      Object.assign(now, { left: Math.min(now.left, left), top: Math.min(now.top, top), right: Math.max(now.right, left + long), bottom: Math.max(now.bottom, top + 1) });
    }
    stamp(art, x, y, tone);
  };
  leds.lamp = (x, y, wide, tone) => (lamps.push([x, y, wide]), lamp(x, y, wide, tone));
  for (const kind of ["text", "number", "tiny", "art"]) {
    const own = leds[kind].bind(leds);
    leds[kind] = (words, ...rest) => {
      now = { kind, words: String(words), left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity };
      own(words, ...rest);
      if (now.left < Infinity) found.push(now);
      now = null;
    };
  }
  show.called = (name, width) => {
    const label = Show.prototype.called.call(show, name, width);
    labels.push([name, label]);
    return label;
  };
  show.time = time;
  draw(show);
  return { found, labels, lamps, show };
}

// Whether somebody who reads the label can mean this name: it is the name, or its parts between the dots stand in it in this order.
const means = (label, name) => {
  if (label === name) return true;
  // Nobody takes the bot for a person: the head of a robot stands where "(Bot)" has no room.
  if (label.endsWith("🤖") !== name.endsWith(" (Bot)")) return false;
  if (label.endsWith("🤖")) return means(label.slice(0, -2), name.slice(0, -6));
  if (!label.includes(".")) return false;
  const parts = label.split(".").map((part) => part.trim().toLowerCase());
  const whole = name.toLowerCase();
  if (!whole.startsWith(parts[0])) return false;
  const last = parts[parts.length - 1];
  if (last) return whole.endsWith(last) && whole.length >= parts[0].length + last.length;
  return parts.length < 3 || whole.indexOf(parts[1], parts[0].length) >= 0;
};
test("the bot has as much of its name as the others have", () => {
  const { labels } = readings(calledAs(TABLES.Cricket(4), ["Alexander", "Sam", "Kim", "Charlie (Bot)"]), [259, 162]);
  assert.match(labels.find(([name]) => name === "Charlie (Bot)")[1], /^Char?l?\.🤖$/);
});
test("in every table and every room, a name is told from all others", () => {
  for (const [kind, names] of Object.entries(CALLED)) {
    for (const [game, make] of Object.entries(TABLES)) {
      for (const count of inPlay(8)) {
        const list = names.slice(0, count);
        for (const size of ROOMS) {
          const where = `${game} for ${count}, ${kind}, at ${size}`;
          const { found, labels } = readings(calledAs(make(count), list), size);
          const said = found.map(({ words }) => words);
          for (const name of list) assert.ok(labels.some(([one, label]) => one === name && said.includes(label)), `${where}: ${name} is missing`);
          for (const [name, label] of labels.filter(([, label]) => said.includes(label))) {
            assert.deepEqual(list.filter((one) => means(label, one)), [name], `${where}: "${label}"`);
            // A number is whole: TEST 1. could be TEST 12.
            assert.doesNotMatch(label, /\d\.$/, where);
          }
          // Nobody else cuts a name.
          const own = new Set(labels.map(([, label]) => label));
          for (const words of said) if (/^\p{L}+\.$/u.test(words)) assert.ok(own.has(words), `${where}: "${words}"`);
        }
      }
    }
  }
});

test("in a pair, only the bot has the head of a robot, and nobody is taken for it", () => {
  const [one] = STATES["501, teams"].game.sides[0].players;
  const robots = new Set();
  for (const pair of [["Sam", "Nora (Bot)"], ["Christopher", "Nora (Bot)"], ["Nora (Bot)", "Alex"], ["Kim", "Nora (Bot)"]]) {
    for (const base of [STATES["501, teams"], TABLES.Cricket(2)]) {
      for (const throwing of [0, 1]) {
        const made = structuredClone(base);
        const { game } = made;
        const players = (two, team) => two.map((name, place) => ({ ...one, key: `${team}.${place}`, seat: team + 1 + 2 * place, name, up: team === 1 && place === throwing }));
        game.sides = [["Kim", "Lea"], pair].map((two, team) => ({ ...game.sides[team], name: two.join(" & "), up: team === 1, players: players(two, team) }));
        game.players = game.sides.flatMap((side) => side.players);
        game.up = game.players.find(({ up }) => up);
        for (const size of [...ROOMS, ...SIZES.filter(([wide]) => wide > 40)]) {
          const { found, labels } = readings(made, size);
          for (const words of [...found.map((text) => text.words), ...labels.map(([, label]) => label)]) {
            // The head stands behind the name of the bot, also where the partner throws before or after it.
            for (const name of words.replace("▸", "").split(" & ")) if (name.includes("🤖")) assert.match(name, /^N(or?a?)?\.?🤖$/, `${pair} at ${size}: "${words}"`);
            if (words.includes("🤖")) robots.add(words);
          }
        }
      }
    }
  }
  const said = [...robots].join(" | ");
  assert.match(said, /(^| )Sa?m?\.? & N/, said);
  assert.match(said, /(^| )N(or?a?)?\.?🤖 & A/, said);
  // Another pair that begins the same: more letters, or no head.
  assert.match(said, /(^| )K(im)?\.? & N/, said);
});
test("a name stands above its row where there is room, and else its first letters and what is its own", () => {
  const golf = (size, count = 2) => readings(calledAs(TABLES.Golf(count), CALLED["TEST 1"]), size).found.filter(({ kind }) => kind === "text");
  for (const size of [[127, 208], [127, 104]]) {
    const texts = golf(size);
    const [name] = texts.filter(({ words }) => words === "Test 2").slice(-1);
    const sum = texts.find(({ words, top }) => words === "31" && top > name.top);
    assert.ok(name && sum.top >= name.bottom, `at ${size}`);
  }
  const low = golf([127, 104], 4).map(({ words }) => words);
  for (let seat = 1; seat < 5; seat += 1) assert.ok(low.some((words) => words.replace(" ", "") === `T.${seat}`), `${seat}: ${low}`);
});

test("nothing that one reads is cut, or lies on something else, in every game and every room", () => {
  for (const [game, make] of Object.entries(TABLES)) {
    for (const count of inPlay(8)) {
      for (const size of ROOMS) {
        const where = `${game} for ${count} at ${size}`;
        const { found } = readings(calledAs(make(count), CALLED["TEST 1"]), size);
        for (const [index, one] of found.entries()) {
          assert.ok(one.left >= 0 && one.top >= 0 && one.right <= size[0] && one.bottom <= size[1], `${where}: "${one.words}" leaves the wall`);
          for (const two of found.slice(index + 1)) {
            const over = [Math.min(one.right, two.right) - Math.max(one.left, two.left), Math.min(one.bottom, two.bottom) - Math.max(one.top, two.top)];
            // Side by side, two numbers need a gap, or they are one. Two hearts may touch each other.
            const least = one.kind === "art" ? (two.kind === "art" ? 2 : 1) : one.top === two.top ? 0 : 1;
            assert.ok(over[0] < least || over[1] < 1, `${where}: "${one.words}" lies on "${two.words}"`);
          }
        }
      }
    }
  }
});

test("in Cricket, Tactics and Wild Mouse, all rows of lamps have the same height", () => {
  const steps = (places) => {
    const sorted = [...new Set(places)].sort((one, two) => one - two);
    return new Set(sorted.slice(1).map((one, index) => one - sorted[index]));
  };
  for (const game of ["Cricket", "Tactics", "Wild Mouse"]) {
    for (const count of inPlay(8)) {
      for (const size of ROOMS) {
        const where = `${game} for ${count} at ${size}`;
        const { found, lamps } = readings(calledAs(TABLES[game](count), CALLED["TEST 1"]), size);
        const largest = Math.max(...lamps.map(([, , wide]) => wide));
        const round = lamps.filter(([, , wide]) => wide === largest);
        assert.ok(steps(round.map(([, y]) => y)).size <= 1, `${where}: ${[...steps(round.map(([, y]) => y))]}`);
        // Where a side has a lane for itself, its name stands above it.
        const names = found.filter(({ words }) => /^Test \d$/.test(words));
        assert.ok(steps(names.map(({ top }) => top)).size <= 1, where);
      }
    }
  }
});

test("on an upright phone beside the keypad, Tactics and Wild Mouse have their numbers in the middle, in two blocks", () => {
  for (const [game, rows] of [["Tactics", 6], ["Wild Mouse", 5]]) {
    for (const size of [[127, 116], [135, 98]]) {
      const { found } = readings(calledAs(TABLES[game](2), CALLED["TEST 1"]), size);
      const numbers = found.filter(({ words }) => /^(\d\d|B|D|T|3×)$/.test(words) && words !== "T16");
      const columns = [...new Set(numbers.map(({ left, right }) => Math.round((left + right) / 2 / 8)))];
      assert.equal(columns.length, 2, `${game} at ${size}: ${columns}`);
      assert.ok(new Set(numbers.map(({ top }) => top)).size === rows, `${game} at ${size}`);
      assert.ok(numbers.every(({ top, bottom }) => bottom - top === 7), "large enough to be read");
    }
  }
});

test("the hole or the inning that is played fills in with the first dart, and doesn't go dark", () => {
  for (const [game, round, rounds] of [["golf", 1, 9], ["golf", 14, 18], ["baseball", 4, 9]]) {
    for (const count of [2, 4]) {
      for (const size of ROOMS) {
        const made = card(game, count, round, rounds);
        const values = (scored, time) => readings({ ...made, visit: { ...made.visit, scored } }, size, time).found.filter(({ kind, words }) => kind !== "number" && words === "5").length;
        // Where there is no height for a card, the scores stand alone: then the only small numbers are the twenty of the board.
        const small = readings(made, size).found.filter(({ kind }) => kind === "tiny").length;
        if (small === 0 || small === 20) {
          assert.ok(size[1] < 100, `${game} for ${count} has no card at ${size}`);
          continue;
        }
        for (const time of [0, 300, 500, 700, 900, 1500, 2100]) assert.equal(values(5, time) - values(null, time), 1, `${game}, ${round} for ${count} at ${size} after ${time}`);
      }
    }
  }
});

const killer = (more = {}) => state("killer", 8, { phase: "play", taken: null, aim: ["D9"], note: "Killer – hit the others' doubles", ...more }, (index) => ({ number: index + 7, lives: 1 + (index % 3), killer: index % 2 === 0 }));
test("in Killer, the double is as large as it gets, and the lives are hearts, or a number where these have no room", () => {
  const drawnBy = (game, { size, time = 100, ...more }) => {
    const leds = new Leds(...size);
    const [letters, hearts] = [new Map(), []];
    const [text, art] = [leds.text.bind(leds), leds.art.bind(leds)];
    leds.text = (words, x, y, tone, large = 1, ...rest) => (letters.set(words, { large, tone }), text(words, x, y, tone, large, ...rest));
    leds.art = (name, x, y, tone, large) => (name === "heart" && hearts.push(tone), art(name, x, y, tone, large));
    const show = new Show(leds, game, ui(more));
    show.time = time;
    draw(show);
    return { letters, hearts, pal: show.pal };
  };
  for (const size of [[220, 170], [172, 192], [300, 160], [340, 190]]) {
    const { letters, hearts } = drawnBy(killer(), { size });
    for (let number = 7; number < 15; number += 1) assert.ok(letters.get(`D${number}`).large >= 1, `D${number} at ${size}`);
    assert.ok(hearts.length === 24 || ["1♥", "2♥", "3♥"].every((lives) => letters.has(lives)), `the lives at ${size}`);
  }
  const three = drawnBy(state("killer", 3, { phase: "play", taken: null, aim: [], note: "" }, (index) => ({ number: index + 9, lives: 3 - index, killer: index === 1 })), { size: [300, 160] });
  assert.deepEqual([9, 10, 11].map((number) => three.letters.get(`D${number}`).large > 1), [true, true, true], "larger than every other letter of the module");
  assert.equal(new Set([9, 11].map((number) => three.letters.get(`D${number}`).large)).size, 1, "and all of one size");
  assert.equal(three.hearts.filter((tone) => tone === three.pal.bad).length, 6, "three lives, two and one");
  // Where there is no height for hearts, the lives are a number.
  const low = drawnBy(killer(), { size: [150, 66] });
  assert.equal(low.hearts.length, 0);
  assert.ok(["1", "2", "3"].every((lives) => low.letters.has(lives)) && low.letters.has("D14"));
  // A double to hit is as bright as its lamps on the board, and darker in turn with them; the others stand still.
  const [bright, dark] = [100, 500].map((time) => drawnBy(killer(), { size: [300, 160], time }).letters);
  assert.ok(bright.get("D9").tone !== dark.get("D9").tone && bright.get("D8").tone === dark.get("D8").tone);
  assert.equal(drawnBy(killer(), { size: [300, 160], time: 500, motion: "reduced" }).letters.get("D9").tone, bright.get("D9").tone);
  // Nobody has a number yet, and somebody has more lives than usual.
  const chooses = drawnBy(state("killer", 3, { phase: "choose", taken: null, aim: [], note: "Throw for your number" }, () => ({ number: null, lives: 5, killer: false })), { size: [300, 160] });
  assert.ok(chooses.letters.has("D?") && chooses.letters.has("Throw for your number") && chooses.hearts.length === 15);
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

// The colors of the lamps of a bed on the board, at the places of their middles.
const lampsAt = (made, bed) => {
  const { board: at, leds } = made.show;
  const radius = ((Math.min(at.w, at.h) - 16) >> 1) - 1;
  const turn = ([20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5].indexOf(Number(bed.slice(1))) * Math.PI) / 10;
  return { D: [0.92], S: [0.75, 0.36], T: [0.575] }[bed[0]].map((far) => leds.pixels[(at.y + (at.h >> 1) - Math.round(Math.cos(turn) * far * radius)) * leds.width + at.x + (at.w >> 1) + Math.round(Math.sin(turn) * far * radius)]);
};
const wedge = (made, number) => ["S", "D", "T"].flatMap((ring) => lampsAt(made, ring + number));

test("the joker of Gotcha lights its whole number in gold, breathes, and stands large on the own module", () => {
  const game = STATES["Gotcha, a joker"];
  const at = (time, more = {}) => picture(game, { time, ...more });
  const { gold } = at(0).show.pal;
  assert.deepEqual(wedge(at(0), 14), [gold, gold, gold, gold]);
  assert.notDeepEqual(wedge(at(900), 14), [gold, gold, gold, gold], "it breathes");
  assert.equal(new Set(wedge(at(900), 14)).size, 1, "as one");
  assert.ok(!wedge(at(0), 11).includes(gold) && !wedge(at(0), 9).includes(gold), "its neighbors don't");
  for (const more of [{ motion: "reduced" }, { effects: "light" }]) for (const time of [0, 900]) assert.deepEqual(wedge(at(time, more), 14), [gold, gold, gold, gold], "it stands still");
  // On the own module, in numerals, and in the line of words in gold.
  const areas = (made, value) => made.numbers.filter(([one]) => one === value).map(([, area]) => area);
  for (const size of [[300, 160], [146, 215], [133, 79], [268, 99]]) assert.equal(areas(picture(game, { size }), "14").length, 1, `${size}`);
  assert.ok(at(100).said.includes("Joker 14"));
  // Hit, or the visit over: HomeDarts has no joker any more. One from before 2.37 never has.
  const without = structuredClone(game);
  for (const side of without.game.sides) delete side.joker;
  const plain = picture(without);
  assert.ok(!wedge(plain, 14).includes(gold) && !areas(plain, "14").length);
  // While the board counts no darts, nothing calls.
  const off = picture({ ...game, board: { ...game.board, status: "stopped" } });
  assert.ok(!wedge(off, 14).includes(gold) && !areas(off, "14").length);
});

test("a joker that is hit flashes three times, and is over", () => {
  const after = (time, motion = "full") => {
    const show = Object.assign(new Show(new Leds(300, 160), STATES.Gotcha, ui({ motion })), { time, hit: 14 });
    show.events.set("joker", 0);
    draw(show);
    return wedge({ show, leds: show.leds }, 14);
  };
  const { hot, gold } = picture(STATES.Gotcha).show.pal;
  const shown = Array.from({ length: 60 }, (_, index) => after(index * 20)[0]);
  assert.equal(shown.filter((tone, index) => tone === hot && shown[index - 1] !== hot).length, 3);
  assert.ok(shown.includes(gold) && !shown.slice(54).some((tone) => [hot, gold].includes(tone)));
  assert.ok(!after(100, "reduced").some((tone) => [hot, gold].includes(tone)), "whoever wants less motion sees the scores change");
});

test("where every dart wins, the board calls no bed, and the line says so, lit", () => {
  const game = STATES["Count-Up, every dart wins"];
  const made = picture(game);
  const beds = (one) => [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3].flatMap((number) => wedge(one, number));
  assert.ok(!beds(made).includes(made.show.pal.hot));
  assert.equal(made.show.tense(), null, "nobody has to hold the breath");
  assert.ok(made.said.includes("Every dart wins"));
  const lights = ({ leds, show }) => leds.pixels.filter((pixel) => pixel === show.pal.hot).length;
  assert.ok(lights(made) > 2000, "dark letters on light");
  assert.ok(["412", "405"].every((points) => made.numbers.some(([value]) => value === points)), "the other one's score stands there as well");
  // A HomeDarts that has no words for it gets no light: what the darts were is nothing to shout about.
  assert.ok(lights(picture({ ...game, game: { ...game.game, note: "", noteKind: null } })) < 2000);
  // One bed that wins is another matter: it calls.
  const one = picture({ ...game, match: { ...game.match, stakesBeds: ["T20"] } });
  assert.ok(wedge(one, 20).includes(one.show.pal.hot));
  assert.notEqual(one.show.tense(), null);
});

// How high the letters of a target and the numerals of the scores are.
test("in every game with a target, the next one is larger than every score", () => {
  const TARGETS = { Shanghai: "4", "Round the World": "5", "Halve-It": "any_double", "Golf, 18 holes": "11", Baseball: "10", "Around the Clock": "D7", "Bob's 27": "D7", "nothing yet": "T20", "121": "S9" };
  for (const [name, target] of Object.entries(TARGETS)) {
    for (const size of [[300, 160], [340, 190], [146, 215], [127, 220], [259, 243]]) {
      const { found } = readings(STATES[name], size);
      const high = ({ top, bottom }) => bottom - top;
      const aims = found.filter(({ kind, words }) => kind === "text" && words.includes("\u200b"));
      assert.equal(aims.length, 1, `${name} at ${size}`);
      assert.ok(aims[0].words.endsWith(target), aims[0].words);
      for (const score of found.filter(({ kind }) => kind === "number")) assert.ok(high(aims[0]) > high(score), `${name} at ${size}: ${high(aims[0])} and ${high(score)} for ${score.words}`);
    }
  }
  const game = STATES.Shanghai;
  // The line tells a beginner what to do.
  assert.ok(picture(game).said.includes("Hit 4"));
  assert.ok(picture(game, { language: "fr" }).said.includes("Visez\u00a0: 4"));
  assert.ok(picture(STATES["Around the Clock"]).said.includes("around_the_clock"), "a training has its name there");
  // Where there is no room for it in large, the line says it alone.
  assert.ok(picture({ ...game, darts: STATES["501"].darts.slice(0, 1) }, { size: [100, 40] }).said.includes("Hit 4"));
  // The visit is over: the score it has come to, in the same place.
  const over = picture({ ...game, visit: { ...game.visit, done: true } });
  assert.ok(!over.said.some((words) => words.includes("\u200b")) && over.numbers.filter(([value]) => value === "26").length === 2);
});

test("in Cricket, the marks per round stand beside the score, where that has the room", () => {
  const game = chalk("cricket", 2, ["20", "19", "18", "17", "16", "15", "Bull"]);
  for (const side of game.game.sides) side.players[0].mpr = null;
  assert.ok(!picture(game).said.includes("MPR"), "nobody has thrown");
  for (const side of game.game.sides) side.players[0].mpr = 2.4;
  for (const [size, all] of [[[300, 160], 2], [[127, 220], 2], [[133, 79], 0]]) {
    const { said } = picture(game, { size });
    assert.deepEqual(["MPR", "2.40"].map((words) => said.filter((one) => one === words).length), [all, all], `${size}`);
  }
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
  { type: "visit", beds: ["T20", "T20", "T20"], points: 180, scored: 180, marks: null, bust: false },
  { type: "visit", beds: ["T20", "T20", "S20"], points: 140, scored: 140, marks: null, bust: false },
  { type: "leg_won", winners: [player(1)], decides: "leg", how: "darts", checkout: 121, darts: 12 },
  { type: "leg_won", winners: [player(1)], decides: "leg", how: "rounds", checkout: null, darts: 12 },
  { type: "match_won", winners: [player(1)] },
  { type: "match_won", winners: [player(1, "Maximiliane-Charlotte"), player(2, "Bartholomäus")] },
  { type: "match_drawn" },
  { type: "leg_tied" },
  { type: "player_out", by: player(2, "Sam") },
  { type: "player_out", by: player(1) },
  { type: "bull_off_won", bed: "25", distance: null },
  { type: "visit", beds: ["T20", "T20", "T20"], points: 180, scored: null, marks: 9, bust: false },
  { type: "visit", beds: ["T18", "S18", "BULL"], points: 122, scored: null, marks: 6, bust: false },
  { type: "drill_finished", completed: true, score: null, darts: 44 },
];
// A best of the board comes with the dart that sets it, beside the visit or the leg.
const best = (record, value, visit = 1) => ({ id: 2, visit, dart: 3, type: "personal_best", player: player(1), record, value, previous: 100, previousName: "Sam" });
const withBest = (game, ...bests) => ({ ...game, visit: { ...game.visit, events: bests } });
const RECORD = best("fewest_darts_501", 12);
test("every moment has a picture at any time, in full and light, and an end", () => {
  for (const [event, game] of EVENTS.flatMap((one) => [[one, STATES["501"]], [one, withBest(STATES["501"], RECORD)]])) {
    for (const effects of ["full", "light"]) {
      const answer = parts.moment({ id: 1, visit: 1, dart: 3, player: player(1), ...event }, game, ui({ effects }));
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
  for (const [event, ...bests] of EVENTS.flatMap((one) => (/^(visit|leg_won|match_won|drill)/.test(one.type) ? [[one], [one, RECORD]] : [[one]]))) {
    for (const [led, seat] of [["all", 1], ["all", 3], ["all", 4], ["all", 8], ["green", 1]]) {
      const answer = parts.moment({ id: 1, visit: 1, dart: 3, player: player(1), ...event }, withBest(seated(seat), ...bests), ui({ settings: { led } }));
      const worst = flashesOf(answer.draw, [200, 100], Math.min(5000, answer.ms));
      assert.ok(worst <= 3, `${event.type} ${event.points ?? ""}${bests.length ? " with a best" : ""}, ${event.marks ?? "no"} marks, of seat ${seat} with ${led}: ${worst} a second`);
    }
  }
});

test("no scene flashes more than three times a second, however tense it is", () => {
  const lost = { type: "life_lost", player: { key: "1.2" } };
  for (const [name, game, events] of [["a dart for the match", STATES["501"], {}], ["a bust", STATES["501, a bust"], {}], ["a life", killer(), { [`lost ${lost.player.key}`]: 0 }], ["a number", STATES.Cricket, { "closed 1.1 3": 0 }], ["nobody throws", STATES["501, alone"], {}], ["a joker", STATES["Gotcha, a joker"], {}], ["a joker that is hit", STATES.Gotcha, { joker: 0 }]]) {
    const show = Object.assign(new Show(null, game, ui()), { hit: 14 });
    for (const [event, time] of Object.entries(events)) show.events.set(event, time);
    for (const from of name === "nobody throws" ? [46000, 53000, 58000, 64000] : [0, 12000]) {
      const worst = flashesOf((leds, time) => (Object.assign(show, { leds, time: from + time, due: Infinity }), draw(show)), [160, 100], 3000);
      assert.ok(worst <= 3, `${name} from ${from} on: ${worst} a second`);
    }
  }
});

// What a moment writes, over its whole time.
const saidBy = (answer, size = [300, 160]) => {
  const said = new Set();
  for (let time = 0; time < answer.ms; time += 200) {
    const leds = new Leds(...size);
    const text = leds.text.bind(leds);
    leds.text = (words, ...rest) => (said.add(words), text(words, ...rest));
    answer.draw(leds, time);
  }
  return [...said];
};
test("a best of the board is said with the visit or the leg that sets it, and has no moment of its own", () => {
  const asked = (event, game, more) => parts.moment({ id: 1, visit: 1, dart: 3, player: player(1), ...event }, game, ui(more));
  const [max, ton, , , leg] = EVENTS.filter(({ type }) => type !== "bust");
  const cases = [
    [max, [best("highest_visit", 180)], "★ New record ★"],
    [ton, [best("highest_visit", 140)], "★ New record ★"],
    [EVENTS.find(({ checkout }) => checkout), [best("highest_visit", 121), best("fewest_darts_501", 12), best("highest_checkout", 121)], "★ New record ★"],
    [leg, [best("fewest_darts_501", 12)], "★ 12 leg_darts: New record ★"],
    [EVENTS.find(({ type }) => type === "match_won"), [best("best_cricket_mpr", 3.21)], "★ Ø 3.21: New record ★"],
    [EVENTS.find(({ type }) => type === "drill_finished"), [best("around_the_clock", 44)], "★ New record ★"],
  ];
  for (const [event, bests, words] of cases) {
    const answer = asked(event, withBest(STATES["501"], ...bests));
    assert.equal(answer.best, true, `${event.type}: the card says it once more`);
    assert.ok(saidBy(answer, [400, 220]).includes(words), `${event.type}: ${saidBy(answer, [400, 220])}`);
    assert.ok(asked(event, withBest(STATES["501"], ...bests), { language: "de" }).best);
    // Without one, and for one of another visit, nobody says so.
    for (const game of [STATES["501"], withBest(STATES["501"], best("highest_visit", 180, 7))]) {
      assert.ok(!asked(event, game).best);
      assert.ok(!saidBy(asked(event, game)).some((one) => /record/i.test(one)), event.type);
    }
  }
  for (const alone of [false, true]) assert.equal(asked(RECORD, STATES["501"], { alone }), undefined, "it would cover the next player");
});

test("in Cricket the marks are said and celebrated, never the sum of the beds", () => {
  const game = STATES.Cricket;
  const asked = (marks, points, where = game) => parts.moment({ id: 1, visit: 1, dart: null, type: "visit", beds: [], points, scored: null, marks, bust: false, player: player(1) }, where, ui());
  assert.ok(saidBy(asked(6, 122)).includes("marks"));
  assert.equal(asked(6, 122).over, "scene");
  assert.equal(asked(9, 180).over, "card", "nine marks are the most there is");
  // T12 T14 T13: 117 points that count nothing.
  for (const marks of [0, 3, 4]) assert.equal(asked(marks, 117), null, "the card would celebrate the points");
  assert.equal(asked(3, 60), undefined);
  assert.equal(asked(null, 180, STATES.Killer), null, "and so are three T20 in Killer");
  // The line below the scores.
  const done = (marks) => ({ ...game, game: { ...game.game, next: { key: "1.2", name: "Sam", seat: 2 } }, darts: ["T18", "S18", "BULL"].map((bed) => ({ ...game.darts[0], bed })), visit: { ...game.visit, done: true, points: 122, marks } });
  for (const [marks, words] of [[6, "6 marks ▸ Sam"], [1, "1 mark ▸ Sam"], [0, "0 marks ▸ Sam"]]) {
    const { said } = picture(done(marks), { size: [370, 171] });
    assert.ok(said.includes(words), `${said}`);
    assert.ok(!said.some((one) => one.includes("122")));
  }
});

test("a HomeDarts that says what a visit is worth is taken at its word", () => {
  const game = STATES["Golf, 18 holes"];
  const next = { key: "1.2", name: "Sam", seat: 2 };
  const worth = { value: 1, unit: "strokes", words: "1 stroke" };
  const { said } = picture({ ...game, game: { ...game.game, next }, visit: { ...game.visit, done: true, worth } }, { size: [373, 161] });
  assert.ok(said.some((words) => words.includes("1 stroke ▸ Sam")), `${said}`);
  const asked = (event) => parts.moment({ id: 1, visit: 1, dart: null, type: "visit", beds: [], points: 180, bust: false, player: player(1), scored: null, marks: null, ...event }, STATES["nothing yet"], ui());
  assert.ok(saidBy(asked({ great: 3, worth: { value: 180, unit: "points", words: "180" } })).includes("Alex"));
  assert.equal(asked({ great: 0, scored: 180, worth: { value: 0, unit: "points", words: "0" } }), undefined, "it knows better than the sum");
});

test("what isn't a moment is left to the card", () => {
  const asked = (event, game = STATES["501"]) => parts.moment({ id: 1, visit: 1, dart: 1, player: player(1), ...event }, game, ui());
  const training = STATES["nothing yet"];
  for (const event of [{ type: "dart", bed: "T20", points: 60 }, { type: "visit", points: 60, scored: 60, marks: null, bust: false }, { type: "of_next_year" }]) assert.equal(asked(event), undefined);
  assert.equal(asked({ type: "visit", points: 120, scored: null, marks: null, bust: false }, training), undefined, "a training may count it");
});

// The names of the small surprises that have a picture here.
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

test("a surprise with a scene of HomeDarts is left to the card, and without one the picture comes as before", () => {
  for (const name of TRICKS) {
    assert.equal(parts.moment(trick(name, { scene: true }), STATES["501"], ui()), undefined, name);
    // A HomeDarts without scenes doesn't know the field.
    for (const more of [{}, { scene: false }]) assert.ok(parts.moment(trick(name, more), STATES["501"], ui()).draw, name);
  }
});

test("the sticker of a surprise without a picture lies on the board, never on a score or on the words", () => {
  for (const [name, game] of Object.entries(STATES))
    for (const [width, height] of [[1036, 1712], [1880, 900], [1200, 760], [900, 900], [390, 700], [620, 230], [300, 180]]) {
      const where = `${name} in ${width} × ${height}`;
      const place = parts.rest({ ...game, room: { ...game.room, width, height } }, ui());
      // As many LEDs as the wall of this room has.
      const leds = Math.max(3, Math.round(Math.max(2.5, width > height ? Math.min(width / 300, height / 150) : Math.min(width / 138, height / 200))));
      const size = [Math.floor(width / leds), Math.floor(height / leds)];
      const { board } = picture(game, { size }).show;
      if (!board) {
        assert.equal(place, null, where);
        continue;
      }
      const [x, y, w, h] = [place.x * size[0], place.y * size[1], place.width * size[0], place.height * size[1]];
      const at = board;
      assert.ok(x >= at.x && y >= at.y - 0.01 && x + w <= at.x + at.w + 0.01 && y + h <= at.y + at.h + 0.01, where);
      assert.ok(h > Math.min(...size) * 0.2, `${where}: too small to see from the line`);
    }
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

test("the beeps are WAV files of a few seconds", async () => {
  for (const [name, make] of Object.entries(parts.sounds)) {
    const file = await make();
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

test("whoever chooses a look reads in five languages what it is, and sees a small picture of it", () => {
  const { about, author, picture } = globalThis.window.homedartsSkins[0];
  assert.deepEqual(Object.keys(about), ["en", "de", "es", "fr", "nl"]);
  for (const [language, words] of Object.entries(about)) assert.ok(words.length > 20 && words.length < 80, language);
  assert.equal(author, "Dennis Otto");
  const file = readFileSync(new URL(`../dist/${picture}`, import.meta.url));
  assert.equal(file.toString("latin1", 8, 16), "WEBPVP8 ");
  assert.deepEqual([file.readUInt16LE(26), file.readUInt16LE(28)], [640, 360]);
  assert.ok(file.length < 30_000, `${file.length} bytes`);
});

test("the skin stays small", () => {
  const folder = new URL("../dist/", import.meta.url);
  const sizes = Object.fromEntries(readdirSync(folder).map((name) => [name, statSync(new URL(name, folder)).size]));
  const { "homedarts-pixel-tricks.js": tricks, "homedarts-pixel-moments.js": moments, "homedarts-pixel.webp": picture, ...first } = sizes;
  // Only whoever chooses a look loads the picture.
  assert.ok(picture, "the picture for the page of looks");
  const now = Object.values(first).reduce((sum, size) => sum + size, 0);
  assert.ok(now < 100_000, `${now} bytes before the first game shows`);
  assert.ok(tricks < 30_000 && moments < 17_000, `${tricks} and ${moments} bytes after it`);
});
