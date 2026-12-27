/*
 * Pixel: the big moments, such as a 180, and the beeps.
 * https://github.com/Dennis-Otto/homedarts-pixel · MIT License
 *
 * The skin asks for this file once its first picture shows. Every moment is a function of the time: it draws the wall as it
 * is so many milliseconds after the event. A beep is a list of tones, and `wav` makes a file of it when it sounds.
 */

export const art = `
cup
...#########...
.#############.
.#.#########.#.
.#.#########.#.
.#.#########.#.
..#.#######.#..
...#########...
.....#####.....
......###......
.......#.......
......###......
....#######....
....#######....

dart
...........##.##.
............##.##
............####.
...........#####.
..........###....
.........###.....
........###......
.......###.......
......##.........
.....#...........
....#............
...#.............
..#..............
`;

// The letters bob like the ones on an old home computer.
const wave = (time, high) => (letter) => Math.round(Math.sin(time / 170 - letter * 0.7) * high);

// `kit` is what homedarts-pixel-parts.js draws with.
export function momentsWith({ mix, WHITE, GLASS, inside, place, below, beside, middle, wrapped, spelled, shout, numeral, numeralsFor, ease, chance, marquee, ground }) {
  // Sparks that fly apart and fall: `time` in seconds since the bang.
  function burst(leds, seed, x, y, time, tone, count = 60, speed = 60) {
    if (time < 0 || time > 1.6 || leds.calm) return;
    for (let spark = 0; spark < count; spark += 1) {
      const [turn, fast] = [chance(seed + spark) * 6.2832, (0.35 + 0.65 * chance(seed + spark * 3.3)) * speed];
      for (const tail of [0.16, 0.08, 0]) {
        const at = Math.max(0, time - tail);
        const far = (fast * (1 - Math.exp(-2.4 * at))) / 2.4;
        const fade = time / 1.6 + tail * 3;
        if (fade >= 1) continue;
        const lit = time < 0.12 ? WHITE : mix(tone, GLASS, fade * fade);
        const [column, row] = [Math.round(x + Math.cos(turn) * far), Math.round(y + Math.sin(turn) * far + 16 * at * at)];
        leds.glow(column, row, lit);
        if (tail || fade > 0.7 || speed < 40) continue;
        leds.glow(column + 1, row, lit);
        leds.glow(column, row + 1, lit);
      }
    }
  }

  function firework(leds, time, pal, busy = 260) {
    if (leds.calm) return;
    const { width, height } = leds;
    for (let rocket = 0; rocket * busy < time; rocket += 1) {
      const since = (time - rocket * busy) / 1000;
      if (since > 2.2) continue;
      const [x, top] = [Math.round(width * (0.08 + 0.84 * chance(rocket * 7 + 1))), Math.round(height * (0.12 + 0.4 * chance(rocket * 5 + 2)))];
      const rise = since / 0.55;
      if (rise < 1) for (let tail = 0; tail < 5; tail += 1) leds.glow(x, Math.round(height - (height - top) * ease(rise)) + tail, mix(pal.hot, GLASS, tail / 5));
      else burst(leds, rocket * 100, x, top, since - 0.55, rocket % 3 === 2 ? pal.hot : pal.side(rocket), 90, Math.min(width, height) * (0.55 + 0.5 * chance(rocket)));
    }
  }

  // The score rolls in like a jackpot: one wheel after the other stops.
  function jackpot(leds, time, { pal, name, value, tone, unit, record }) {
    const { width, height } = leds;
    const signs = [...String(value)];
    // The one wheel of the marks turns as long as three.
    const stopAt = (index) => FIRST_STOP + NEXT_STOP * (unit ? 2 : index);
    const stopped = stopAt(signs.length - 1);
    const won = time > stopped;
    // Three times, and slowly: this is nearly the whole wall. With a best, more is going on around it.
    const beat = record ? 340 : 250;
    const flash = won && time < stopped + beat * 6 && Math.floor((time - stopped) / beat) % 2 === 0;
    ground(leds, pal);
    if (record && won) firework(leds, time - stopped - 1300, pal, 420);
    marquee(leds, time, pal.main, pal.faint);
    const foot = Math.max(record ? 27 : 16, Math.round(height * (record ? 0.3 : 0.2)));
    let at = inside({ x: 0, y: 0, w: width, h: height - foot }, 8, 6);
    // Marks have their word beside the wheel, or below it on a wall that stands upright.
    let word = null;
    if (unit && width > height * 1.1) [at, word] = beside(at, Math.round(at.w * 0.6));
    else if (unit) [at, word] = below(at, Math.round(at.h * 0.34));
    const { wide, tall, bold } = numeralsFor(unit ? 1 : 3, at.w - (unit ? 8 : 24), at.h - 12);
    const [wheel, gap] = [wide + 8, 4];
    let x = at.x + ((at.w - signs.length * (wheel + gap) + gap) >> 1);
    signs.forEach((sign, index) => {
      const box = place(x, at.y + ((at.h - tall - 12) >> 1), wheel, tall + 12);
      const stop = stopAt(index);
      leds.panel(box, flash ? tone : GLASS, won ? pal.hot : pal.label);
      leds.window(inside(box, 1));
      const shade = (row) => (flash ? GLASS : mix(tone, WHITE, 0.45 * Math.max(0, 1 - (row * 2) / tall)));
      if (time < stop) {
        // The digits pass as streaks, and the brighter the color, the darker: or they would flicker.
        const dark = 0.32 + ((tone >> 8) & 255) / 850;
        const turn = (time / 1000) * 13 + index * 3.7;
        for (const next of [0, 1]) {
          const digit = String((Math.floor(turn) + next) % 10);
          leds.stamp(numeral(digit, wide, tall, bold), box.x + 4, box.y + 6 + Math.round((turn % 1) * (tall + 8)) - next * (tall + 8), mix(tone, GLASS, dark));
        }
      } else {
        const since = (time - stop) / 1000;
        leds.stamp(numeral(sign, wide, tall, bold), box.x + 4, box.y + 6 + Math.round(Math.cos(since * 28) * 7 * Math.exp(-since * 9)), shade);
      }
      leds.open();
      x += wheel + gap;
    });
    if (word && won) shout(leds, unit, word, pal.hot, 8, wave(time, 2));
    // Upright there is room for the stars above the wheels.
    const above = at.y + ((at.h - tall - 12) >> 1) - 6;
    if (won && above > 24) shout(leds, "★ ★ ★", place(6, 6, width - 12, above - 6), pal.hot, 4, wave(time, 3));
    if (won) for (let coin = 0; coin < signs.length * 4; coin += 1) burst(leds, coin * 60, width * (0.12 + 0.76 * chance(coin + 40)), height * (0.2 + 0.6 * chance(coin + 60)), (time - stopped - coin * 150) / 1000, pal.side(coin), 60, width * 0.3);
    const line = record ? (foot - 6) >> 1 : foot - 5;
    shout(leds, name, place(6, height - foot - 1, width - 12, line), won ? pal.hot : pal.label, 3);
    if (record && won) news(leds, time - stopped, record, place(6, height - foot + line + 1, width - 12, line), pal, tone);
  }

  // A best of the board, beside what has set it. Its light changes once all else has stopped flashing.
  function news(leds, time, record, at, pal, tone) {
    // The stars give way to the words.
    const starred = `★ ${record} ★`;
    shout(leds, wrapped(starred, at, 3).rows.join(" ") === starred ? starred : record, at, time > 1500 && Math.floor(time / 500) % 2 ? tone : pal.hot, 3);
  }

  // The match is won: the cup, the name, and a firework behind them.
  function champion(leds, time, { pal, name, small, title, tone, record }) {
    const { width, height } = leds;
    ground(leds, pal);
    firework(leds, time - 500, pal);
    const iris = ease(time / 500);
    if (iris < 1) leds.fill(0, Math.round((height * iris) / 2), width, Math.round(height * (1 - iris)), tone);
    marquee(leds, time, tone, pal.faint);
    const size = Math.max(1, Math.floor(Math.min(height / 46, width / 60)));
    const cup = 13 * size;
    const drop = Math.round((1 - ease((time - 350) / 500)) * -(cup + 12));
    const wobble = time > 850 && time < 1300 ? Math.round(Math.sin((time - 850) / 50) * 2 * Math.exp((850 - time) / 180)) : 0;
    leds.art("cup", (width - 15 * size) >> 1, 7 + drop + wobble, pal.hot, size);
    const words = Math.max(9, Math.round(height * (width > height ? 0.1 : 0.15)));
    const low = record && height > 109 ? words + 2 : 0; // where there is no room for both, the record is the line
    const box = place(8, 9 + cup + words + 2, width - 16, height - cup - words * 2 - low - 24);
    if (time > 700) shout(leds, title, place(8, 9 + cup, width - 16, words), pal.label, 2);
    if (time > 900) {
      // The name comes on from the left to the right, like the lamps of a sign.
      leds.window({ ...box, y: box.y - 4, h: box.h + 8, w: Math.round(box.w * Math.min(1, (time - 900) / 500)) });
      const glint = Math.floor(time / 12) % (width * 2);
      const dance = wave(time, height / 80);
      shout(leds, name, box, tone, 8, dance);
      leds.window({ x: glint, y: box.y - 4, w: 7, h: box.h + 8 });
      shout(leds, name, box, WHITE, 8, dance);
      leds.open();
    }
    if (time > 1500 && small && (low || !record)) shout(leds, small, place(8, height - words - low - 8, width - 16, words), pal.hot, 2);
    if (time > 1900 && record) news(leds, time, record, place(8, height - words - 7, width - 16, words), pal, tone);
  }

  // The leg is won: the dart flies in, and the words burst out of where it lands.
  function gameShot(leds, time, { pal, name, small, title, tone, record }) {
    const { width, height } = leds;
    ground(leds, pal);
    const hit = 420;
    const size = Math.max(1, Math.floor(height / 60));
    const x = Math.round(width / 2 - (1 - Math.min(1, time / hit)) * -width * 0.6);
    if (time < hit) {
      leds.art("dart", x, Math.round(height / 2 - 13 * size - (1 - time / hit) * height * 0.3), pal.hot, size);
      return;
    }
    const since = time - hit;
    // Rays from the middle, turning.
    for (let ray = 0; ray < 12; ray += 1) {
      const turn = (ray * Math.PI) / 6 + since / 1600;
      for (let far = Math.round(since / 9) - 40; far < Math.min(width, since / 3); far += 1) if (far > 6) leds.dot(Math.round(width / 2 + Math.cos(turn) * far), Math.round(height / 2 + Math.sin(turn) * far), mix(tone, pal.off, 0.55 + 0.3 * chance(ray)));
    }
    for (const seed of [1, 2, 3]) burst(leds, seed * 77, width / 2, height / 2, since / 1000 - seed * 0.05, seed % 2 ? pal.hot : tone, 50, width * 0.45);
    firework(leds, since - 500, pal, 420);
    marquee(leds, time, tone, pal.faint);
    const grow = Math.max(1, Math.round(ease(since / 260) * 8));
    // With a best of the board, the words stand closer together, and it is the last line.
    const [half, high, low] = record ? [0.42, 0.22, 0.14] : [0.5, 0.26, 0.16];
    const box = place(8, 8, width - 16, Math.round(height * half) - 8);
    shout(leds, title, box, since < 1250 && Math.floor(since / 250) % 2 ? pal.hot : tone, grow, wave(since, height / 70));
    if (since > 350) shout(leds, name, place(8, height * half + 3, width - 16, height * high), WHITE, 4);
    if (since > 700 && small && (height > 79 || !record)) shout(leds, small, place(8, height * (half + high + 0.02), width - 16, height * low), pal.hot, 3);
    if (since > 1000 && record) news(leds, since, record, place(8, height * 0.82, width - 16, height * 0.15), pal, tone);
  }

  // Knocked out: a dart hits the name, and its LEDs fall down.
  function knockedOut(leds, time, { pal, name, small, title, tone }) {
    const { width, height } = leds;
    ground(leds, pal);
    const hit = 750;
    const box = place(8, height * 0.12, width - 16, height * 0.5);
    const { size, large, rows } = wrapped(name, box, 6);
    const top = box.y + ((box.h - rows.length * 10 * large + 3 * large) >> 1);
    const since = Math.max(0, time - hit) / 1000;
    const shake = since > 0 && since < 0.3 ? Math.round(Math.sin(since * 32) * 3) : 0;
    rows.forEach((row, index) => {
      let x = middle(row, box, size) + shake;
      for (const part of spelled(row, size).parts) {
        for (let run = 0; run < part.runs.length; run += 3) {
          const [left, low, long] = [part.runs[run], part.runs[run + 1], part.runs[run + 2]];
          for (let dot = 0; dot < long; dot += 1) {
            const seed = (x + left + dot) * 13 + low * 7 + index;
            const falls = since - 0.15 - 0.7 * chance(seed);
            const y = top + index * 10 * large + low;
            const deep = falls > 0 ? 260 * falls * falls : 0;
            leds.dot(x + left + dot + (falls > 0 ? Math.round((chance(seed + 5) - 0.5) * 30 * falls) : 0), Math.min(height - 2 - Math.floor(chance(seed + 9) * 3), Math.round(y + deep)), falls > 0 ? mix(tone, pal.bad, 0.5) : tone);
          }
        }
        x += part.width + large;
      }
    });
    const dart = Math.max(1, Math.floor(height / 70));
    if (time < hit + 250) leds.art("dart", Math.round(width / 2 + (1 - Math.min(1, time / hit)) * width * 0.6), Math.round(box.y + box.h / 2 - 13 * dart - (1 - Math.min(1, time / hit)) * height * 0.35), pal.hot, dart);
    burst(leds, 5, width / 2, box.y + box.h / 2, since - 0.01, pal.bad, 60, width * 0.4);
    if (since > 1.1) {
      const stamp = place(8, height * 0.14, width - 16, height * 0.52);
      shout(leds, title, stamp, since < 1.25 ? WHITE : pal.bad, since < 1.2 ? 9 : 8);
    }
    if (since > 1.5 && small) shout(leds, small, place(8, height * 0.7, width - 16, height * 0.16), pal.label, 2);
  }

  return { jackpot, champion, gameShot, knockedOut, burst };
}

/* The beeps ----------------------------------------------------------------------------------- */

const FIRST_STOP = 650;
const NEXT_STOP = 330;
// A beep is a list of tones, each from one height to another in Hertz, and its length in seconds. "~" is noise.
export const TUNES = {
  single: [[880, 880, 0.05]],
  double: [[880, 880, 0.05], [0, 0, 0.03], [1320, 1320, 0.08]],
  treble: [[880, 880, 0.045], [0, 0, 0.025], [1175, 1175, 0.045], [0, 0, 0.025], [1760, 1760, 0.1]],
  miss: [[220, 130, 0.16]],
  turn: [[523, 523, 0.05], [0, 0, 0.02], [392, 392, 0.07]],
  tick: [[1500, 1500, 0.02]],
  good: [[659, 659, 0.06], [880, 880, 0.06], [1319, 1319, 0.14]],
  lost: [[620, 300, 0.14], [0, 0, 0.03], [420, 160, 0.22]],
  bust: [[330, 330, 0.09], [0, 0, 0.03], [262, 262, 0.09], [0, 0, 0.03], [196, 70, 0.42]],
  leg: [["~", 900, 0.05], [0, 0, 0.36], ...[523, 659, 784, 1047, 784, 1047, 1319].map((tone) => [tone, tone, 0.075]), [1568, 1568, 0.32], [1568, 1600, 0.2]],
  out: [[1200, 300, 0.7], ["~", 900, 0.2], [500, 440, 0.12], [440, 370, 0.12], [370, 300, 0.12], [300, 60, 0.6], ["~", 260, 0.24]],
};
const wheels = (stops) => {
  const tones = [];
  let time = 0;
  for (let stop = 0; stop < stops; stop += 1) {
    const end = (FIRST_STOP + NEXT_STOP * stop) / 1000;
    for (; time < end - 0.05; time += 0.055) tones.push([1000 + stop * 160, 900, 0.014], [0, 0, 0.041]);
    tones.push([523 * 1.335 ** stop, 523 * 1.335 ** stop, 0.09]);
    time += 0.09;
  }
  return tones;
};
TUNES.wheels = [...wheels(3), [1865, 1865, 0.2]];
TUNES.jackpot = [...wheels(3), ...Array.from({ length: 22 }, (_, coin) => [[1319, 1319, 0.03], [1760 + (coin % 4) * 110, 1760 + (coin % 4) * 110, 0.055]]).flat(), [2093, 2093, 0.3]];
TUNES.win = [
  [80, 700, 0.45],
  ...[392, 523, 659, 0, 659, 784, 0, 784, 1047].map((tone) => [tone, tone, tone ? 0.1 : 0.04]),
  [988, 988, 0.14], [880, 880, 0.14], [1047, 1047, 0.5], [0, 0, 0.06],
  ...[523, 659, 784, 1047, 1319, 1047, 1319, 1568].flatMap((tone) => [[tone, tone, 0.07], [tone * 0.75, tone * 0.75, 0.05]]),
  [2093, 2093, 0.6],
  ...["~", "~", "~", "~", "~"].map((noise, bang) => [noise, 1400 - bang * 200, 0.42]),
];

// A tune as the bytes of a WAV file: a square wave of eight bits, as a machine of that time had it.
const RATE = 16000;
export function wav(tones, chance) {
  const lengths = tones.map(([, , long]) => Math.round(long * RATE));
  const total = lengths.reduce((sum, count) => sum + count, 0);
  const bytes = new Uint8Array(44 + total).fill(128, 44);
  const head = new DataView(bytes.buffer);
  const word = (at, letters) => [...letters].forEach((letter, index) => head.setUint8(at + index, letter.charCodeAt(0)));
  word(0, "RIFF");
  word(8, "WAVEfmt ");
  word(36, "data");
  for (const [at, value] of [[4, 36 + total], [16, 16], [24, RATE], [28, RATE], [40, total]]) head.setUint32(at, value, true);
  for (const [at, value] of [[20, 1], [22, 1], [32, 1], [34, 8]]) head.setUint16(at, value, true);
  let place = 44;
  let turn = 0;
  let wild = 0;
  tones.forEach(([from, to], index) => {
    const count = lengths[index];
    const every = from === "~" ? Math.max(1, Math.round(RATE / to / 4)) : 0;
    for (let at = 0; at < count; at += 1, place += 1) {
      if (!from) continue;
      // Each tone begins and ends softly, or it would click.
      const soft = Math.min(1, at / 30, (count - at) / 70);
      if (every) {
        if (at % every === 0) wild = chance(place) * 2 - 1;
        bytes[place] = 128 + 64 * wild * soft * (1 - at / count) ** 2;
      } else {
        turn = (turn + (from + ((to - from) * at) / count) / RATE) % 1;
        bytes[place] = 128 + (turn < 0.5 ? 41 : -41) * soft;
      }
    }
  });
  return bytes;
}
