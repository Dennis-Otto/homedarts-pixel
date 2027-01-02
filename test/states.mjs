// Invented states of every kind of game, as homedarts-skin.d.ts of HomeDarts has them.
const NAMES = ["Alex", "Sam", "Kim", "Lea", "Robin", "Charlie", "Noah", "Mia"];

function table(count, values, teams = false) {
  const players = NAMES.slice(0, count).map((name, index) => ({
    key: `1.${index + 1}`,
    name,
    seat: index + 1,
    named: true,
    bot: null,
    avatar: null,
    team: teams ? ((index % 2) + 1) : null,
    up: index === 0,
    won: false,
    out: false,
    legs: 0,
    sets: 0,
    score: 100 + index * 37,
    ...values(index),
  }));
  const side = (members, name) => ({ ...members[0], name, up: members.some((one) => one.up), players: members });
  const sides = teams ? [0, 1].map((team) => side(players.filter((one) => one.team === team + 1), players.filter((one) => one.team === team + 1).map((one) => one.name).join(" & "))) : players.map((one) => side([one], one.name));
  return { players, sides, up: players[0] };
}

export function state(kind, count = 2, more = {}, values = () => ({}), teams = false) {
  const { mode = "party", darts = [], visit = {}, match = {}, note = "", ...game } = more;
  const noteKind = { "": null, Bust: "bust", "Killer": "aim" }[note.split(" ")[0]] ?? "aim";
  const about = { note, noteKind, shortNote: note.split(" – ")[0], maxPlayers: 8, next: null };
  return {
    scene: "game",
    game: { id: "1", name: kind, mode, kind, aim: ["T20"], over: false, ...about, ...table(count, values, teams), ...game },
    match: mode === "training" ? null : { legsToWin: 3, setsToWin: 2, leg: 1, starter: null, fresh: false, stakes: null, stakesBeds: [], result: null, lastLeg: null, tournament: null, ...match },
    darts,
    visit: { id: 1, points: 0, scored: null, marks: null, bust: false, done: false, events: [], ...visit },
    board: { name: "Board", status: "ready", byHand: false },
    room: { width: 800, height: 450, keypad: null, screen: "card", preview: false },
  };
}

const dart = (bed, x, y) => ({ bed, number: 20, multiplier: 3, points: 60, x, y, dead: false });
const rows = (names) => names.map((name) => ({ name, target: { Bull: "any_bull", Doubles: "any_double", Triples: "any_treble", "3 in a bed": "three_in_a_bed" }[name] ?? name, dead: name === "19" }));
const CRICKET = ["20", "19", "18", "17", "16", "15", "Bull"];
const TACTICS = ["20", "19", "18", "17", "16", "15", "14", "13", "12", "11", "10", "Bull"];
const cricket = (kind, count, names, teams) => state(kind, count, { mode: "cricket", rows: rows(names), aimRow: 0, lowestWins: false, darts: [dart("T20", 0.01, 0.6)] }, (index) => ({ marks: names.map((_, row) => (row + index) % 4), points: index * 20, mpr: 2.33 }), teams);
// The same for any number of sides, with scores and marks of all kinds, while nobody has thrown yet.
export const chalk = (kind, count, names) => state(kind, count, { mode: "cricket", rows: rows(names), aimRow: 4, note: "T16", lowestWins: false }, (index) => ({ marks: names.map((_, row) => (row * 2 + index) % 4), score: index * 48 + (index === 1 ? 72 : 0), mpr: 2.33 }));
// Every place where a dart can land.
export const BEDS = [...Array.from({ length: 20 }, (_, index) => ["S", "D", "T"].map((ring) => ring + (index + 1))).flat(), "25", "BULL", "MISS"];
const steps = { target: "D7", done: 6, steps: 21, thrown: 19, hits: 5, hitRate: 26.3, best: 1200, points: 54 };

export const STATES = {
  "501": state("x01", 2, { mode: "x01", start: 501, note: "T20 T19 D12", darts: [dart("T20", 0.01, 0.6), dart(null, null, null)], round: 3, rounds: 20, match: { stakes: "match", stakesBeds: ["D12", "BULL"] } }, (index) => ({ start: 501, average: index ? null : 57.3 })),
  "501, a bust": state("x01", 2, { mode: "x01", start: 501, note: "Bust – the score stays", visit: { bust: true, done: true } }, () => ({ start: 501, average: 60 })),
  "501, the visit is over": state("x01", 3, { mode: "x01", start: 501, next: { key: "1.2", name: "Sam", seat: 2 }, darts: [dart("T20", 0.01, 0.6), dart("S5", -0.2, 0.7), dart("S1", 0.2, 0.7)], visit: { done: true, points: 66, scored: 66 } }, () => ({ start: 501, average: 60 })),
  "501, teams": state("x01", 4, { mode: "x01", start: 501 }, () => ({ start: 501, average: 60 }), true),
  "501, four": state("x01", 4, { mode: "x01", start: 501 }, () => ({ start: 501, average: 60 })),
  "501, won": state("x01", 2, { mode: "x01", start: 501, over: true, up: null, aim: [], match: { result: { decides: "match", winners: [{ name: "Alex", key: "1.1" }], draw: false, final: true } } }, (index) => ({ start: 501, average: 60, up: false, won: index === 0 })),
  "501, alone": state("x01", 1, { mode: "x01", start: 501 }, () => ({ start: 501, average: 60 })),
  "bull-off": state("bull_off", 4, { mode: "bull_off", aim: ["25", "BULL"], throws: NAMES.slice(0, 4).map((name, index) => ({ player: { name, key: `1.${index + 1}`, seat: index + 1, up: index === 3 }, bed: index === 3 ? null : "25", distance: [11, null, 3, null][index], leads: index === 2 })) }, () => ({ score: null })),
  "Cricket": cricket("cricket", 2, CRICKET),
  "Cricket, teams": cricket("cricket", 4, CRICKET, true),
  "Tactics, four": cricket("tactics", 4, TACTICS),
  "Wild Mouse": cricket("wild_mouse", 3, [...CRICKET, "Doubles", "3 in a bed"]),
  "Hidden Cricket": cricket("hidden_cricket", 2, ["?", "?", "18", "?"]),
  "Killer": state("killer", 8, { phase: "play", taken: null, aim: ["D9"], note: "Killer – hit the others' doubles" }, (index) => ({ number: index + 7, lives: index % 4, score: index % 4, killer: index % 4 > 1, out: index % 4 === 0 })),
  "Killer, the numbers": state("killer", 3, { phase: "choose", taken: 7, aim: [] }, () => ({ number: null, lives: 3, score: 3, killer: false })),
  "Golf, 18 holes": state("golf", 8, { round: 11, rounds: 18, playoff: false, lowestWins: true, target: "11", darts: [dart("S11", -0.5, 0)], visit: { scored: 4 } }, (index) => ({ scorecard: Array(10).fill(1 + (index % 5)) })),
  "Baseball": state("baseball", 2, { round: 10, rounds: 9, playoff: true, lowestWins: false, target: "10" }, () => ({ scorecard: Array(9).fill(3) })),
  "Count-Up": state("count_up", 8, { round: 4, rounds: 8, playoff: false }),
  "Halve-It": state("halve_it", 5, { round: 2, rounds: 9, halves: true, target: "any_double" }),
  "Round the World": state("round_the_world", 3, { targets: 21, target: "5" }, (index) => ({ done: index * 9 })),
  "Gotcha": state("gotcha", 4, { goal: 301, out: "straight" }, (index) => ({ left: 100 - index })),
  "Gotcha, a joker": state("gotcha", 3, { goal: 301, out: "straight", note: "Joker 14", aim: [], darts: [dart("S20", 0.01, 0.75)], visit: { scored: 20 } }, (index) => ({ left: 255 - index * 90, score: 46 + index * 90, joker: index ? null : 14 })),
  "Count-Up, every dart wins": state("count_up", 2, { round: 8, rounds: 8, playoff: false, note: "Every dart wins", aim: [], darts: [dart("S20", 0.01, 0.75)], visit: { scored: 20 }, match: { stakes: "match", stakesBeds: BEDS } }, (index) => ({ score: 412 - index * 7 })),
  "Shanghai": state("shanghai", 2, { round: 4, rounds: 7, playoff: false, target: "4", note: "4", aim: ["S4", "D4", "T4"] }, (index) => ({ score: 26 + index * 7 })),
  "Around the Clock": state("around_the_clock", 1, { mode: "training", plan: { name: "Warm-up", step: 1, steps: 3 }, ...steps }),
  "Bob's 27": state("bobs_27", 1, { mode: "training", plan: null, ...steps, lost: false }, () => ({ score: -4 })),
  "121": state("checkout_121", 1, { mode: "training", plan: null, goal: 121, remaining: 41, attempt: { visit: 2, visits: 3 }, success: false, attempts: 3, successes: 1, rate: 33.3, best: 121, note: "S9 D16", route: ["S9", "D16"], leaves: 0 }),
  "nothing yet": state("treble_20", 1, { mode: "training", plan: null, target: "T20", done: 0, steps: 33, thrown: 0, hits: 0, hitRate: null, average: null, best: null, points: 0 }, () => ({ score: 0 })),
  "a game of next year": state("snakes_and_ladders", 6, { mode: "board_game", field: { any: "thing" } }),
  "a game of next year, without scores": state("tic_tac_toe", 2, { mode: "board_game", aim: [] }, () => ({ score: null })),
};

// Words of the card stand for themselves: a test sees a missing one by its name.
export const ui = (more = {}) => ({
  t: (key) => key,
  bed: (bed) => bed ?? "–",
  target: (target) => target ?? "–",
  number: (value, digits = 0) => (value === null ? "–" : value.toFixed(digits)),
  percent: (value) => (value === null ? "–" : `${Math.round(value)}%`),
  language: "en",
  scheme: "dark",
  motion: "full",
  effects: "full",
  alone: false,
  file: (name) => new URL(`../dist/${name}`, import.meta.url).href,
  ...more,
  settings: { led: "all", brightness: 100, scanlines: false, beeps: true, ...more.settings },
});
