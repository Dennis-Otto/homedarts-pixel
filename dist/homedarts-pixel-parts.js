/*
 * Pixel: what the skin draws. https://github.com/Dennis-Otto/homedarts-pixel · MIT License
 *
 * The whole scene is one wall of LEDs, a few hundred wide. Everything here writes numbers into
 * the list of these LEDs, and the graphics card makes light of them: the small picture, scaled
 * up without smoothing, behind a dark glass with a hole for each LED, and once more with
 * smoothing as the glow. So a picture costs a millisecond, on every device.
 *
 *  1. The font and the small pictures      5. The parts of a picture
 *  2. The wall of LEDs                     6. The picture of each game
 *  3. The dartboard of lamps               7. The scene: when it draws
 *  4. The colors                           8. The big moments, and the beeps
 */

/* 1. The font and the small pictures ---------------------------------------------------------- */

// Drawn by hand: a line with the characters, and below it one row for each row of LEDs.
const FONT = `
A B C D E F G H I J K
.####. #####. .####. #####. ###### ###### .####. ##..## #### ..#### ##..##
##..## ##..## ##..## ##..## ##.... ##.... ##..## ##..## .##. ....## ##.##.
##..## ##..## ##.... ##..## ##.... ##.... ##.... ##..## .##. ....## ####..
###### #####. ##.... ##..## #####. #####. ##.### ###### .##. ....## ###...
##..## ##..## ##.... ##..## ##.... ##.... ##..## ##..## .##. ##..## ####..
##..## ##..## ##..## ##..## ##.... ##.... ##..## ##..## .##. ##..## ##.##.
##..## #####. .####. #####. ###### ##.... .##### ##..## #### .####. ##..##

L M N O P Q R S T U V
##.... ##...## ##..## .####. #####. .####. #####. .##### ###### ##..## ##..##
##.... ###.### ###.## ##..## ##..## ##..## ##..## ##.... ..##.. ##..## ##..##
##.... ####### ###### ##..## ##..## ##..## ##..## ##.... ..##.. ##..## ##..##
##.... ##.#.## ##.### ##..## #####. ##..## #####. .####. ..##.. ##..## ##..##
##.... ##...## ##..## ##..## ##.... ##.### ##.##. ....## ..##.. ##..## ##..##
##.... ##...## ##..## ##..## ##.... ##..## ##..## ....## ..##.. ##..## .####.
###### ##...## ##..## .####. ##.... .###.# ##..## #####. ..##.. .####. ..##..

W X Y Z Ø - – — . , : ;
##...## ##..## ##..## ###### .#####. ..... ...... ........ .. ... .. ...
##...## ##..## ##..## ....## ##..### ..... ...... ........ .. ... ## .##
##...## .####. ##..## ...##. ##.#### ..... ...... ........ .. ... ## .##
##.#.## ..##.. .####. ..##.. ##.#.## ##### ###### ######## .. ... .. ...
####### .####. ..##.. .##... ####.## ..... ...... ........ .. .## ## .##
###.### ##..## ..##.. ##.... ###..## ..... ...... ........ ## .## ## .##
##...## ##..## ..##.. ###### .#####. ..... ...... ........ ## ##. .. ##.

0 1 2 3 4 5 6 7 8 9
.####. ..##.. .####. .####. ...##. ###### .####. ###### .####. .####.
##..## .###.. ##..## ##..## ..###. ##.... ##..## ....## ##..## ##..##
##..## ..##.. ....## ....## .####. #####. ##.... ...##. ##..## ##..##
##..## ..##.. ...##. ..###. ##.##. ....## #####. ..##.. .####. .#####
##..## ..##.. ..##.. ....## ###### ....## ##..## ..##.. ##..## ....##
##..## ..##.. .##... ##..## ...##. ##..## ##..## ..##.. ##..## ##..##
.####. .####. ###### .####. ...##. .####. .####. ..##.. .####. .####.

! ? & ( ) ' ’ " / + % # * · • = < > ▸ ★ _ ¡ ¿ ×
## .####. .###.. ..## ##.. ## .## ##.## ....## ...... ##...# .#.#. ..... .. .... ..... ...## ##... #... ...#... ...... ## ..##.. .....
## ##..## ##.... .##. .##. ## .## ##.## ....## ..##.. ##..## ##### #.#.# .. .... ..... ..##. .##.. ##.. ...#... ...... ## ..##.. .....
## ....## ##.... ##.. ..## .# ##. ..... ...##. ..##.. ...##. .#.#. .###. .. .##. ##### .##.. ..##. ###. ####### ...... .. ...... #...#
## ...##. .###.# ##.. ..## .. ... ..... ..##.. ###### ..##.. .#.#. ##### ## #### ..... ##... ...## #### .#####. ...... ## ..##.. .#.#.
## ..##.. ##.##. ##.. ..## .. ... ..... .##... ..##.. .##... .#.#. .###. ## #### ##### .##.. ..##. ###. ..###.. ...... ## .##... ..#..
.. ...... ##..#. .##. .##. .. ... ..... ##.... ..##.. ##..## ##### #.#.# .. .##. ..... ..##. .##.. ##.. .##.##. ...... ## ##..## .#.#.
## ..##.. .###.# ..## ##.. .. ... ..... ##.... ...... #...## .#.#. ..... .. .... ..... ...## ##... #... ##...## ###### ## .####. #...#
`;

// What stands above or below a letter, by its name in Unicode: É is E and an accent.
const MARKS = `
̀ ́ ̂ ̃ ̈ ̊ ̌ ̇ ̧ ̨
.##... ...##. ..##.. .##.## ##..## ..##.. ##..## ..##.. ...##. ...##.
..##.. ..##.. ##..## ##.##. ##..## ..##.. ..##.. ..##.. .###.. ...###
`;

const TINY = `
0 1 2 3 4 5 6 7 8 9 -
### .#. ### ### #.# ### ### ### ### ### ...
#.# ##. ..# ..# #.# #.. #.. ..# #.# #.# ...
#.# .#. ### .## ### ### ### .#. ### ### ###
#.# .#. #.. ..# ..# ..# #.# .#. #.# ..# ...
### ### ### ### ..# ### ### .#. ### ### ...
`;

const PICTURES = `
heart skull bull
.##...##. ..#####.. ..#####..
####.#### .#######. .#######.
######### ######### ##.....##
######### ##..#..## ##..#..##
.#######. ##..#..## ##.###.##
..#####.. ####.#### ##..#..##
...###... .#######. ##.....##
....#.... ..#.#.#.. .#######.
......... ..#.#.#.. ..#####..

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

// The blocks of such a text as pictures: { width, height, bits }.
function readArt(art) {
  const found = {};
  for (const block of art.trim().split("\n\n")) {
    const [names, ...rows] = block.split("\n").map((row) => row.split(" "));
    names.forEach((name, place) => {
      const lines = rows.map((row) => row[place]);
      found[name] = { width: lines[0].length, height: lines.length, bits: Uint8Array.from(lines.join(""), (dot) => dot === "#") };
    });
  }
  return found;
}
const LETTERS = readArt(FONT);
const ACCENTS = readArt(MARKS);
const DIGITS = readArt(TINY);
const ART = readArt(PICTURES);
LETTERS["♥"] = { ...ART.heart, above: 1 };
LETTERS[" "] = { width: 3, height: 7, bits: new Uint8Array(21) };

// A letter with an accent has three rows above the others, and two below.
const ABOVE = 3;
const BELOW = 2;
function accented(letter, marks) {
  const width = Math.max(letter.width, 6);
  const height = ABOVE + 7 + BELOW;
  const bits = new Uint8Array(width * height);
  const put = (art, top) => {
    const left = (width - art.width) >> 1;
    art.bits.forEach((bit, place) => {
      if (bit) bits[(top + Math.floor(place / art.width)) * width + left + (place % art.width)] = 1;
    });
  };
  put(letter, ABOVE);
  for (const mark of marks) put(ACCENTS[mark], mark > "̠" ? ABOVE + 7 : 0);
  return { width, height, bits, above: ABOVE };
}

// The same picture `size` times as large, with its stairs smoothed, so that large letters are no
// heaps of squares. Where a letter has a real corner, it keeps it: it tells a D from a 0.
function enlarge({ width, height, bits, above = 0 }, size) {
  const at = (x, y) => (x < 0 || y < 0 || x >= width || y >= height ? 0 : bits[y * width + x]);
  const large = new Uint8Array(width * size * height * size);
  for (let y = 0; y < height * size; y += 1) {
    for (let x = 0; x < width * size; x += 1) {
      const [column, row] = [Math.floor(x / size), Math.floor(y / size)];
      const [right, down] = [x % size >= size / 2 ? 1 : -1, y % size >= size / 2 ? 1 : -1];
      const lit = at(column, row);
      const near = (right > 0 ? size - 1 - (x % size) : x % size) + (down > 0 ? size - 1 - (y % size) : y % size) < size / 2;
      const [beside, over, across] = [at(column + right, row), at(column, row + down), at(column + right, row + down)];
      const corner = near && beside !== lit && over !== lit && at(column - right, row) === lit && at(column, row - down) === lit;
      const stairs = lit ? at(column + right, row - down) || at(column - right, row + down) : !across;
      large[y * width * size + x] = corner && stairs ? 1 - lit : lit;
    }
  }
  return { width: width * size, height: height * size, bits: large, above: above * size };
}

// The narrow letters, with lines of one LED in place of two. They are a half below the size of the others: 1.5 is a
// narrow 2, and 0.5 a narrow 1.
function narrowed({ width, height, bits, above }) {
  const edges = bits.some((bit, place) => bit && (place % width) % (width - 1) === 0);
  const out = width > 5 ? (edges ? [1, width - 2] : [0, 3, 5]) /* a 1 */ : width === 4 || !edges ? [2] : [];
  return { width: width - out.length, height, above, bits: bits.filter((_, place) => !out.includes(place % width)) };
}

// What is drawn of a picture: the runs of lit LEDs, as x, y and length.
function runsOf({ width, height, bits, above = 0, colors }) {
  const runs = [];
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (!bits[y * width + x]) continue;
      const from = x;
      while (x < width && bits[y * width + x] && !(colors && x > from)) x += 1;
      runs.push(from, y - above, x - from);
      if (colors) x -= 1;
    }
  }
  return { width, height: height - above, runs, colors: colors?.filter((_, place) => bits[place]) };
}

const kept = new Map();
function keep(key, make) {
  if (!kept.has(key)) {
    if (kept.size > 900) kept.clear();
    kept.set(key, make());
  }
  return kept.get(key);
}

// Any other writing, such as a name in Japanese or a smiley, comes from the fonts of the device,
// as LEDs too.
function foreign(words, size) {
  const canvas = globalThis.document?.createElement("canvas");
  const pen = canvas?.getContext("2d", { willReadFrequently: true });
  if (!pen) return { width: 6 * size * words.length, height: 7 * size, bits: new Uint8Array(42 * size * size * words.length).fill(1) };
  const font = `${size > 1 ? 700 : 400} ${size * 8}px system-ui, sans-serif`;
  pen.font = font;
  const [width, height, above] = [Math.max(1, Math.ceil(pen.measureText(words).width)), size * 11, size * 2];
  Object.assign(canvas, { width, height });
  pen.font = font;
  // Letters are written in a color that no smiley has: these LEDs get that of the text.
  pen.fillStyle = "#ff00ff";
  pen.fillText(words, 0, size * 9 - 1);
  const { data } = pen.getImageData(0, 0, width, height);
  const bits = new Uint8Array(width * height).map((_, place) => data[place * 4 + 3] > (size > 1 ? 110 : 64));
  const own = [...new Uint32Array(data.buffer)].map((dot, place) => (data[place * 4] > 235 && data[place * 4 + 1] < 20 && data[place * 4 + 2] > 235 ? 0 : (dot | 0xff000000) >>> 0));
  return { width, height, above, bits, colors: own.some((dot, place) => dot && bits[place]) ? own : undefined };
}

// A text as pictures side by side.
const spelled = (words, size) =>
  keep(`${size} ${words}`, () => {
    const large = Math.ceil(size);
    const parts = [];
    let unknown = "";
    const flush = () => {
      const run = unknown;
      unknown = "";
      if (run) parts.push(keep(`foreign ${large} ${run}`, () => runsOf(foreign(run, large))));
    };
    for (const sign of words.toUpperCase().normalize("NFC").replace(/Œ/g, "OE").replace(/Æ/g, "AE").replace(/…/g, "...").replace(/\s/g, " ")) {
      const [letter, ...marks] = sign.normalize("NFD");
      const known = LETTERS[sign] ?? (LETTERS[letter] && marks.every((mark) => ACCENTS[mark]) ? accented(LETTERS[letter], marks) : null);
      if (!known || (unknown && sign === " ")) unknown += sign;
      else {
        flush();
        parts.push(keep(`sign ${size} ${sign}`, () => runsOf(enlarge(size % 1 ? narrowed(known) : known, large))));
      }
    }
    flush();
    return { parts, width: parts.reduce((sum, part) => sum + part.width + large, -large) };
  });
const widthOf = (words, size) => Math.max(0, spelled(words, size).width);

// The large numerals: seven segments with cut corners, in any size.
const SEGMENTS = { 0: "abcdef", 2: "abged", 3: "abgcd", 4: "fgbc", 5: "afgcd", 6: "afgcde", 7: "abc", 8: "abcdefg", 9: "abcdfg", "-": "g" };
const numeral = (sign, width, height, bold) =>
  keep(`numeral ${sign} ${width} ${height} ${bold}`, () => {
    const bits = new Uint8Array(width * height);
    const box = (x, y, w, h) => {
      for (let row = y; row < y + h; row += 1) for (let place = x; place < x + w; place += 1) if (place >= 0 && place < width) bits[row * width + place] = 1;
    };
    const corner = (x, y, right, down, size, lit) => {
      for (let one = 0; one < size; one += 1) for (let two = 0; one + two < size; two += 1) bits[(y + down * two) * width + x + right * one] = lit;
    };
    const middle = (height - bold) >> 1;
    const cut = Math.max(1, Math.round(bold * 0.6));
    const inner = Math.round(bold * 0.4);
    const end = width - bold;
    if (sign === "1") {
      const stem = Math.round((width - bold) / 2);
      box(stem, 0, bold, height);
      box(stem - bold, Math.round(bold * 0.8), bold, bold);
      corner(stem - bold, Math.round(bold * 0.8), 1, 1, bold - 1, 0);
      box(stem - bold, height - bold, bold * 3, bold);
      return runsOf({ width, height, bits });
    }
    const on = new Set(SEGMENTS[sign] ?? "");
    const has = (...names) => names.every((name) => on.has(name));
    if (has("a")) box(0, 0, width, bold);
    if (has("g")) box(0, middle, width, bold);
    if (has("d")) box(0, height - bold, width, bold);
    if (has("f")) box(0, 0, bold, middle + bold);
    if (has("b")) box(end, 0, bold, middle + bold);
    if (has("e")) box(0, middle, bold, height - middle);
    if (has("c")) box(end, middle, bold, height - middle);
    // Where two segments meet, the outer corner is cut and the inner one filled.
    const joint = (level, upright, other, x, right, y, down) => {
      if (!has(level, upright) || on.has(other)) return;
      corner(x, y, right, down, cut, 0);
      corner(x + right * bold, y + down * bold, right, down, inner, 1);
    };
    for (const [[up, low], x, right] of [["fe", 0, 1], ["bc", width - 1, -1]]) {
      joint("a", up, "", x, right, 0, 1);
      joint("d", low, "", x, right, height - 1, -1);
      joint("g", up, low, x, right, middle + bold - 1, -1);
      joint("g", low, up, x, right, middle, 1);
      // Its waist tells an 8 from a 0.
      if (sign === "8") for (const down of [1, -1]) corner(x, height >> 1, right, down, inner * 2, 0);
    }
    return runsOf({ width, height, bits });
  });

// The largest numerals for a place, for `count` digits.
const numeralsFor = (count, width, height) => {
  for (let tall = height; tall > 7; tall -= 1) {
    const gap = Math.max(1, Math.round(tall * 0.095));
    const wide = Math.min(Math.round(tall * 0.66), Math.floor((width + gap) / count) - gap);
    const bold = Math.max(2, Math.round(Math.min(tall * 0.17, wide * 0.27)));
    if (wide >= tall * 0.46) return { wide, tall, bold, gap };
  }
  return { wide: 5, tall: 7, bold: 1, gap: 1 };
};

/* 2. The wall of LEDs ------------------------------------------------------------------------- */

// A color is one number, as the picture of a canvas wants it: alpha, blue, green, red.
const color = (hex) => {
  const [red, green, blue] = hex.match(/[0-9a-f]{2}/gi).map((part) => parseInt(part, 16));
  return ((255 << 24) | (blue << 16) | (green << 8) | red) >>> 0;
};
const mix = (from, to, share) => {
  let mixed = 255;
  for (const shift of [16, 8, 0]) mixed = (mixed << 8) | Math.round(((from >> shift) & 255) * (1 - share) + ((to >> shift) & 255) * share);
  return mixed >>> 0;
};
const GLASS = color("#000000");
const WHITE = color("#ffffff");

class Leds {
  constructor(width, height) {
    Object.assign(this, { width, height, pixels: new Uint32Array(width * height) });
    this.open();
  }

  // From here on, only what is inside of this window shows.
  window({ x, y, w, h }) {
    Object.assign(this, { left: Math.max(0, x), top: Math.max(0, y), right: Math.min(this.width, x + w), bottom: Math.min(this.height, y + h) });
  }

  open() {
    this.window({ x: 0, y: 0, w: this.width, h: this.height });
  }

  fill(x, y, w, h, tone) {
    const [from, to] = [Math.max(this.left, x), Math.min(this.right, x + w)];
    if (from >= to) return;
    for (let row = Math.max(this.top, y); row < Math.min(this.bottom, y + h); row += 1) this.pixels.fill(tone, row * this.width + from, row * this.width + to);
  }

  dot(x, y, tone) {
    if (x >= this.left && x < this.right && y >= this.top && y < this.bottom) this.pixels[y * this.width + x] = tone;
  }

  // Light on top of what is there: the brighter one wins.
  glow(x, y, tone) {
    if (x < this.left || x >= this.right || y < this.top || y >= this.bottom) return;
    const under = this.pixels[y * this.width + x];
    let sum = 255;
    for (const shift of [16, 8, 0]) sum = (sum << 8) | Math.max((under >> shift) & 255, (tone >> shift) & 255);
    this.pixels[y * this.width + x] = sum >>> 0;
  }

  // `tone` is a color, or a function that gives one for each row.
  stamp({ runs, colors }, x, y, tone) {
    for (let place = 0; place < runs.length; place += 3) {
      const row = runs[place + 1];
      this.fill(x + runs[place], y + row, runs[place + 2], 1, colors?.[place / 3] || (typeof tone === "function" ? tone(row) : tone));
    }
  }

  // `dance` moves each letter up or down, by its number.
  text(words, x, y, tone, size = 1, dance = () => 0) {
    let at = x;
    spelled(words, size).parts.forEach((part, index) => {
      if (at < this.right && at + part.width > this.left) this.stamp(part, at, y + dance(index), tone);
      at += part.width + Math.ceil(size);
    });
  }

  tiny(number, x, y, tone) {
    const signs = String(number);
    let at = x - ((signs.length * 4 - 1) >> 1);
    for (const sign of signs) {
      this.stamp(keep(`tiny ${sign}`, () => runsOf(DIGITS[sign] ?? DIGITS["-"])), at, y - 2, tone);
      at += 4;
    }
  }

  art(name, x, y, tone, size = 1) {
    this.stamp(keep(`art ${size} ${name}`, () => runsOf(enlarge(ART[name], size))), x, y, tone);
  }

  // A number in the large numerals, in the middle of a place. `shine` is how much its top shines.
  number(value, { x, y, w, h }, tone, least = 1, shine = 0) {
    const signs = String(value).replace("−", "-");
    const { wide, tall, bold, gap } = numeralsFor(Math.max(least, signs.length), w, h);
    let at = x + ((w - signs.length * (wide + gap) + gap) >> 1);
    const top = y + ((h - tall) >> 1);
    const shade = (row) => mix(tone, WHITE, shine * Math.max(0, 1 - (row * 2) / tall));
    for (const sign of signs) {
      this.stamp(numeral(sign, wide, tall, bold), at, top, shade);
      at += wide + gap;
    }
  }

  // A round lamp of `size` LEDs.
  lamp(x, y, size, tone) {
    const middle = (size - 1) / 2;
    const reach = (size / 2) ** 2 + 0.3;
    for (let row = 0; row < size; row += 1) for (let place = 0; place < size; place += 1) if ((row - middle) ** 2 + (place - middle) ** 2 <= reach) this.dot(x + place, y + row, tone);
  }

  // A module of the machine: its LEDs are off, and its corners are cut.
  panel({ x, y, w, h }, off, frame) {
    this.fill(x + 1, y, w - 2, h, off);
    this.fill(x, y + 1, w, h - 2, off);
    if (frame) this.around({ x, y, w, h }, () => frame);
  }

  // The LEDs around a place, one after the other: `tone` gives the color of each by its number.
  around({ x, y, w, h }, tone) {
    let place = 0;
    const next = (column, row) => {
      const lit = tone(place);
      place += 1;
      if (lit) this.dot(column, row, lit);
    };
    for (let at = 1; at < w - 1; at += 1) next(x + at, y);
    for (let at = 1; at < h - 1; at += 1) next(x + w - 1, y + at);
    for (let at = w - 2; at > 0; at -= 1) next(x + at, y + h - 1);
    for (let at = h - 2; at > 0; at -= 1) next(x, y + at);
  }
}

export const styles = `
  .wall { position: absolute; inset: 0; overflow: hidden; background: #000; }
  .wall canvas { position: absolute; }
  .leds { image-rendering: -moz-crisp-edges; image-rendering: pixelated; }
  .glow { mix-blend-mode: screen; opacity: .55; }
`;

// How large an LED is, in pixels of the screen: a wall has some 300 of them side by side, on a
// phone held upright some 140, and none is too small to be seen as one.
function ledSize(width, height, ratio) {
  const share = width > height ? Math.min(width / 300, height / 150) : Math.min(width / 138, height / 200);
  return Math.max(3, Math.round(Math.max(2.5, share) * ratio));
}

// The wall on the page: three canvases that lie on each other.
class Wall {
  constructor(root) {
    const wall = document.createElement("div");
    wall.className = "wall";
    [this.leds, this.glass, this.glow] = ["leds", "glass", "glow"].map((name) => {
      const canvas = document.createElement("canvas");
      canvas.className = name;
      return wall.appendChild(canvas);
    });
    root.append(wall);
  }

  fit({ width, height }, lines) {
    const ratio = window.devicePixelRatio || 1;
    const size = ledSize(width, height, ratio);
    const [across, down] = [Math.max(40, Math.floor((width * ratio) / size)), Math.max(24, Math.floor((height * ratio) / size))];
    this.picture = new Leds(across, down);
    this.pitch = size / ratio;
    this.image = new ImageData(new Uint8ClampedArray(this.picture.pixels.buffer), across, down);
    Object.assign(this.leds, { width: across, height: down });
    Object.assign(this.glow, { width: Math.ceil(across / 2), height: Math.ceil(down / 2) });
    Object.assign(this.glass, { width: across * size, height: down * size });
    for (const canvas of [this.leds, this.glass, this.glow]) {
      canvas.style.cssText = `width:${(across * size) / ratio}px;height:${(down * size) / ratio}px;left:${(width - (across * size) / ratio) / 2}px;top:${(height - (down * size) / ratio) / 2}px`;
    }
    this.pen = this.leds.getContext("2d");
    this.light = this.glow.getContext("2d");
    // The glass: dark, with a hole for each LED.
    const hole = Object.assign(document.createElement("canvas"), { width: size, height: size });
    const cut = hole.getContext("2d");
    cut.fillStyle = "#050507";
    cut.fillRect(0, 0, size, size);
    cut.globalCompositeOperation = "destination-out";
    cut.beginPath();
    if (lines) cut.rect(0, 0, size, Math.max(1, Math.round(size * 0.6)));
    else cut.arc(size / 2, size / 2, size * (size < 5 ? 0.52 : 0.46), 0, 7);
    cut.fill();
    const glass = this.glass.getContext("2d");
    glass.fillStyle = glass.createPattern(hole, "repeat");
    glass.fillRect(0, 0, across * size, down * size);
    return this.picture;
  }

  // Only a part of the wall shows, in LEDs: whatever lies below it is free around it.
  cut({ x, y, w, h }) {
    const inset = [y, this.picture.width - x - w, this.picture.height - y - h, x].map((leds) => `${leds * this.pitch}px`);
    this.leds.parentNode.style.clipPath = `inset(${inset.map((one, side) => `calc(${one} + ${side % 2 ? this.leds.style.left : this.leds.style.top})`).join(" ")})`;
  }

  shine() {
    this.pen.putImageData(this.image, 0, 0);
    this.light.drawImage(this.leds, 0, 0, this.glow.width, this.glow.height);
  }
}

/* 3. The dartboard of lamps ------------------------------------------------------------------- */

const ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
// Where the rings of a real board end, and where they end here: the double and the treble ring
// are wider than on a real one, so that they can be seen from afar.
const REAL = [0, 0.037, 0.0935, 0.582, 0.629, 0.953, 1, 1.35];
const SHOWN = [0, 0.1, 0.22, 0.5, 0.65, 0.84, 1, 1.12];
// For the bull-off, from close by.
const CLOSE = [0, 0.16, 0.38, 1.6, 1.7, 1.8, 1.9, 2.5];
const BULL = 81;

// The lamps of a bed. The two singles of a number are one bed.
const lampsOf = (bed) => {
  if (bed === "BULL") return [BULL];
  if (bed === "25") return [BULL - 1];
  const [, ring, number] = /^([SDT])(\d+)$/.exec(bed ?? "") ?? [];
  const sector = ORDER.indexOf(Number(number)) * 4;
  return sector < 0 ? [] : { D: [sector], S: [sector + 1, sector + 3], T: [sector + 2] }[ring];
};

class Dartboard {
  static of = (radius, close) => keep(`board ${radius} ${close}`, () => new Dartboard(radius, close));

  constructor(radius, close) {
    this.radius = radius;
    this.shown = close ? CLOSE : SHOWN;
    const wide = radius * 2 + 1;
    // Which lamp each LED belongs to; 255 is the wire between them.
    this.lamps = new Uint8Array(wide * wide).fill(255);
    const thick = radius > 26 ? 0.5 : 0;
    for (let y = -radius; y <= radius; y += 1) {
      for (let x = -radius; x <= radius; x += 1) {
        const far = Math.hypot(x, y);
        const share = far / (radius + 0.4);
        if (share > 1) continue;
        const turn = ((Math.atan2(x, -y) / Math.PI) * 10 + 20.5) % 20;
        const wire = (Math.min(turn % 1, 1 - (turn % 1)) * Math.PI * far) / 10 < thick;
        const ring = [6, 5, 4, 3, 2, 1].find((one) => share > this.shown[one - 1] && share <= this.shown[one]) ?? 1;
        const edge = thick && ring > (close ? 1 : 2) && ring < 7 && (share - this.shown[ring - 1]) * radius < 0.7;
        const lamp = ring === 1 ? BULL : ring === 2 ? BULL - 1 : Math.floor(turn) * 4 + { 6: 0, 5: 1, 4: 2, 3: 3 }[ring];
        this.lamps[(y + radius) * wide + x + radius] = (wire && ring > 2) || edge ? 255 : lamp;
      }
    }
  }

  // `tones` has the color of each lamp.
  draw(leds, x, y, tones) {
    const wide = this.radius * 2 + 1;
    this.lamps.forEach((lamp, place) => {
      if (lamp < 82) leds.dot(x - this.radius + (place % wide), y - this.radius + Math.floor(place / wide), tones[lamp]);
    });
  }

  // Where a dart stands that landed at x, y of a real board.
  place(x, y) {
    const far = Math.hypot(x, y);
    const ring = Math.max(1, REAL.findIndex((end) => far <= end));
    const share = this.shown[ring - 1] + ((far - REAL[ring - 1]) / (REAL[ring] - REAL[ring - 1])) * (this.shown[ring] - this.shown[ring - 1]);
    const scale = far ? (Math.min(share, 1.1) * this.radius) / far : 0;
    return [Math.round(x * scale), Math.round(-y * scale)];
  }
}

/* 4. The colors ------------------------------------------------------------------------------- */

const PLAYERS = ["#ff3822", "#2fc6ff", "#ffbf1f", "#46f07c", "#ff66df", "#a393ff", "#ff9440", "#e6efff"].map(color);
// The setting "all" has amber for everything that belongs to no player.
const ONE = { all: ["#ffb52e", "#fff2cf"], red: ["#ff4b38", "#ffd9d0"], amber: ["#ffa41c", "#fff0cf"], green: ["#36f06c", "#e4ffe9"], blue: ["#4db2ff", "#e6f4ff"] };

// The card around the scene: a black case, with keys and tiles in the color of the LEDs.
export const colors = (_, { settings }) => {
  const [main, hot] = ONE[settings.led].map(color);
  const css = (tone) => `#${[0, 8, 16].map((shift) => ((tone >> shift) & 255).toString(16).padStart(2, "0")).join("")}`;
  const ground = color("#0b0b0d");
  return {
    background: css(ground),
    text: css(mix(hot, WHITE, 0.4)),
    muted: css(mix(hot, ground, 0.3)),
    line: css(mix(ground, main, 0.25)),
    accent: css(main),
    tile: css(mix(ground, main, 0.08)),
    tileText: css(mix(main, hot, 0.45)),
  };
};

function paletteOf({ led = "all", brightness = 100 } = {}) {
  const dark = 1 - brightness / 100;
  const lit = (tone) => mix(tone, GLASS, dark);
  const one = led !== "all";
  const [main, hot] = ONE[led].map(color);
  const off = one ? mix(GLASS, main, 0.09) : color("#100f13");
  const less = (tone, share) => mix(tone, off, share);
  return {
    off,
    lit,
    // Whether the wall has one color alone.
    one,
    // The color of a side, by its place.
    side: (place) => lit(one ? main : PLAYERS[place % PLAYERS.length]),
    // The same for who waits: darker, but still to be read.
    calm: (place) => lit(less(one ? main : PLAYERS[place % PLAYERS.length], 0.22)),
    // The LEDs of a module that are off, with a little of its color.
    ground: (place, up) => mix(off, one ? main : PLAYERS[place % PLAYERS.length], up ? 0.09 : 0.02),
    hot: lit(hot),
    main: lit(main),
    label: lit(one ? less(main, 0.15) : color("#c9c1b0")),
    faint: lit(less(main, 0.72)),
    bad: lit(one ? hot : color("#ff3d2e")),
    good: lit(one ? hot : color("#4bff84")),
    // The lamps of the board that are off: red and green in turn, as on every board.
    beds: [["#0d4a22", "#0e0d10"], ["#5a1410", "#231d17"]].map(([ring, bed], odd) => (one ? [0.34, 0.1, 0.34, 0.1].map((share) => less(main, 1 - share * (odd ? 1 : 0.6))) : [ring, bed, ring, bed].map(color))),
    bulls: one ? [less(main, 0.7), less(main, 0.6)] : [color("#0d4a22"), color("#6b1712")],
  };
}

/* 5. The parts of a picture ------------------------------------------------------------------- */

// A place on the wall. The glass between two modules is two LEDs wide.
const SEAM = 2;
const place = (x, y, w, h) => ({ x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) });
const inside = ({ x, y, w, h }, by, high = by) => ({ x: x + by, y: y + high, w: w - 2 * by, h: h - 2 * high });
// Cuts a place in two; `cut` is what the second one gets.
const below = ({ x, y, w, h }, cut) => [place(x, y, w, h - cut - SEAM), place(x, y + h - cut, w, cut)];
const beside = ({ x, y, w, h }, cut) => [place(x, y, w - cut - SEAM, h), place(x + w - cut, y, cut, h)];
const grid = ({ x, y, w, h }, columns, rows) =>
  Array.from({ length: columns * rows }, (_, at) => {
    const [column, row] = [at % columns, Math.floor(at / columns)];
    const edge = (number, size, count) => Math.round((number * (size + SEAM)) / count);
    return place(x + edge(column, w, columns), y + edge(row, h, rows), edge(column + 1, w, columns) - edge(column, w, columns) - SEAM, edge(row + 1, h, rows) - edge(row, h, rows) - SEAM);
  });
// The largest letters in which a text has room, `most` at most: 3, 2, 1.5, 1 and at last 0.5.
const smaller = (size) => size - (size > 2 ? 1 : 0.5);
const fitting = (words, width, most) => {
  let size = most;
  while (size > 0.5 && widthOf(words, size) > width) size = smaller(size);
  return size;
};
const alike = (sides, width, most) => Math.min(...sides.map((side) => fitting(side.name, width, most)));
const middle = (words, { x, w }, size) => x + ((w - widthOf(words, size)) >> 1);

// As much of a text as there is room for, with a dot at its end.
const shortened = (words, width) => {
  if (widthOf(words, 0.5) <= width) return words;
  const signs = [...words];
  const short = () => `${signs.join("").trim()}.`;
  while (signs.length > 1 && widthOf(short(), 0.5) > width) signs.pop();
  return short();
};

// A line of text in letters of `size`, or in smaller ones that fit. What is still too long runs like the news on a
// tower, or loses its end. A name never runs: nobody would know it by its middle.
function line(show, words, at, y, tone, size, { runs = false, center = false } = {}) {
  const { leds } = show;
  const fits = fitting(words, at.w, size);
  const wide = widthOf(words, size);
  if (runs && show.moves && widthOf(words, fits) > at.w) {
    leds.window(at);
    const [round, wait] = [wide + 14 * size, 1200];
    const speed = 26 * size;
    const time = show.lap(wait + (round / speed) * 1000);
    const far = Math.max(0, Math.round(((time - wait) / 1000) * speed));
    leds.text(words, at.x - far, y, tone, size);
    leds.text(words, at.x - far + round, y, tone, size);
    show.again(far ? 1000 / speed : wait - time);
    leds.open();
    return;
  }
  const short = fits > 0.5 ? words : shortened(words, at.w);
  leds.text(short, center ? middle(short, at, fits) : at.x, y + ((7 * (Math.ceil(size) - Math.ceil(fits))) >> 1), tone, fits);
}

// Lamps in a row: how many are done, of how many.
function chain(leds, at, done, all, tone, off, now) {
  const pitch = Math.min(at.h + 2, Math.floor((at.w + 1) / all));
  if (pitch < 2) {
    leds.fill(at.x, at.y, at.w, at.h, off);
    leds.fill(at.x, at.y, Math.round((at.w * done) / all), at.h, tone);
    return;
  }
  const wide = Math.max(1, pitch - (pitch > 3 ? 2 : 1));
  const left = at.x + ((at.w - all * pitch + (pitch - wide)) >> 1);
  for (let one = 0; one < all; one += 1) {
    const lit = one < done ? tone : one === done && now ? now : off;
    if (wide > 3 && at.h >= wide) leds.lamp(left + one * pitch, at.y, wide, lit);
    else leds.fill(left + one * pitch, at.y, wide, at.h, lit);
  }
}

// How far a side is, where a game has an end that all go for.
function wayOf(side, game) {
  if (side.score === null) return null;
  if (game.kind === "x01") return side.start ? 1 - side.score / side.start : null;
  if (game.kind === "gotcha") return side.score / game.goal;
  if (game.kind === "round_the_world") return side.done / game.targets;
  return null;
}

// Small numbers of a side that some games have, such as its average.
function factsOf(side, { game }, ui) {
  const player = side.players.find((one) => one.up) ?? side.players[0];
  if (Number.isFinite(player.average)) return `Ø ${ui.number(player.average, 1)}`;
  if (Number.isFinite(player.mpr)) return `Ø ${ui.number(player.mpr, 2)}`;
  return "";
}

// The plate with the name. Who throws has it lit, with the darts that are left behind it.
function plate(show, side, at, size, { darts = true } = {}) {
  const { leds, state, pal } = show;
  const seat = show.seat(side);
  const lit = side.up || side.won;
  if (lit) leds.panel(at, side.won && !show.blink(260) ? pal.faint : pal.side(seat));
  const inner = inside(at, darts ? 3 : 2, 0);
  const team = side.players.length > 1 ? side.players.find((player) => player.up) : null;
  const left = state.game.over || !side.up ? 0 : 3 - state.darts.length;
  // Who waits leaves room for the darts as well, or the name would jump with each turn.
  const large = Math.ceil(size);
  const room = darts && at.w > 60 ? 4 * large + 6 : 0;
  const words = team ? `▸${team.name}` : side.name;
  const tone = lit ? GLASS : side.out ? pal.faint : pal.calm(seat);
  line(show, words, { ...inner, w: inner.w - room }, at.y + ((at.h - 7 * large + (large > 1 ? 1 : 2)) >> 1), tone, size);
  for (let dart = 0; dart < 3 && room && side.up && !state.game.over; dart += 1) {
    const x = at.x + at.w - 3 - (3 - dart) * (large + 2);
    leds.fill(x, at.y + ((at.h - 7 * large + 1) >> 1), large, 7 * large, dart < left && !state.visit.done ? GLASS : mix(pal.side(seat), GLASS, 0.35));
  }
}

// The lamps for legs and sets, and what else is worth a glance.
function pips(show, side, at) {
  const { leds, state, ui, pal } = show;
  const { match } = state;
  const tone = side.up ? pal.side(show.seat(side)) : pal.calm(show.seat(side));
  let { x } = at;
  if (match) {
    for (const [won, all, square] of [[side.sets, match.setsToWin, true], [side.legs, match.legsToWin, false]]) {
      if (all < 2) continue;
      for (let one = 0; one < Math.min(all, 9); one += 1) {
        if (square) leds.fill(x, at.y + 1, 5, 5, one < won ? pal.hot : pal.faint);
        else leds.lamp(x, at.y + 1, 5, one < won ? tone : pal.faint);
        x += 7;
      }
      x += 4;
    }
  }
  const facts = factsOf(side, state, ui);
  if (facts && widthOf(facts, 1) <= at.x + at.w - x) leds.text(facts, at.x + at.w - widthOf(facts, 1), at.y, pal.label);
}

// A side: its name, its number, and below it what else there is.
function panel(show, side, at, { size = 2 } = {}) {
  const { leds, state, pal } = show;
  const seat = show.seat(side);
  const lit = side.up || side.won;
  leds.panel(at, pal.ground(seat, lit), lit ? mix(pal.side(seat), pal.off, 0.35) : null);
  show.chase(side, at, pal.side(seat));
  const tall = 7 * Math.ceil(size);
  const high = Math.min(tall + 6, Math.floor(at.h * 0.3));
  plate(show, side, place(at.x + 2, at.y + 2, at.w - 4, high), high < tall + 4 ? 1 : size);
  const way = wayOf(side, state.game);
  const foot = at.h > 60 ? 9 : 0;
  const bar = way === null || at.h < 44 ? 0 : 5;
  if (foot) pips(show, side, place(at.x + 4, at.y + at.h - 10, at.w - 8, 7));
  if (bar) {
    const lamps = Math.floor((at.w - 7) / 4);
    chain(leds, place(at.x + 4, at.y + at.h - foot - 6, at.w - 8, 3), Math.round(lamps * Math.max(0, Math.min(1, way))), lamps, lit ? pal.side(seat) : pal.calm(seat), pal.faint);
  }
  const top = high + 5;
  const shake = side.up && state.visit.bust ? show.shake() : 0;
  score(show, side, place(at.x + 4 + shake, at.y + top, at.w - 8, at.h - top - foot - bar - 4));
}

function score(show, side, at) {
  const { leds, pal, state } = show;
  const seat = show.seat(side);
  const value = show.rolled(side.key, side.score);
  const tone = side.out ? pal.faint : side.up || side.won ? pal.side(seat) : pal.calm(seat);
  if (side.up && state.visit.bust && !show.blink(250, 3)) return;
  const least = Math.max(2, ...state.game.sides.map((one) => String(one.score ?? "").length));
  leds.number(value ?? "--", at, tone, least, side.up || side.won ? 0.35 : 0);
}

// A small module for each of many sides.
function cell(show, side, at, letters) {
  const { leds, pal, state } = show;
  const seat = show.seat(side);
  const lit = side.up || side.won;
  leds.panel(at, pal.ground(seat, lit), lit ? pal.side(seat) : null);
  if (at.h < 24) {
    const number = String(show.rolled(side.key, side.score) ?? "-");
    const [room, y] = [widthOf(number, 1) + 3, at.y + ((at.h - 7) >> 1)];
    line(show, side.name, { x: at.x + 3, w: at.w - room - 5 }, y, side.out ? pal.faint : lit ? pal.side(seat) : pal.label, letters);
    leds.text(number, at.x + at.w - room, y, pal.side(seat));
    return;
  }
  line(show, side.name, inside(at, 2), at.y + 4, side.out ? pal.faint : lit ? pal.side(seat) : pal.label, letters, { center: true });
  const way = wayOf(side, state.game);
  const { match } = state;
  const legs = match && match.legsToWin > 1 && at.h > 32 ? 4 : 0;
  score(show, side, place(at.x + 3, at.y + 13, at.w - 6, at.h - 16 - (way === null ? 0 : 3) - legs));
  if (legs) chain(leds, place(at.x + 3, at.y + at.h - 6, at.w - 6, 3), side.legs, match.legsToWin, pal.side(seat), pal.faint);
  if (way !== null) {
    leds.fill(at.x + 3, at.y + at.h - 4 - legs, at.w - 6, 2, pal.faint);
    leds.fill(at.x + 3, at.y + at.h - 4 - legs, Math.round((at.w - 6) * Math.max(0, Math.min(1, way))), 2, lit ? pal.side(seat) : pal.calm(seat));
  }
}

// Its own words: before a double in Killer, and while the board counts no darts.
const OWN = {
  en: ["Hit your", "Board paused"],
  de: ["Triff dein", "Board pausiert"],
  es: ["Da a tu", "Diana en pausa"],
  fr: ["Touchez votre", "Cible en pause"],
  nl: ["Raak je", "Bord pauzeert"],
};

// What the machine has to say, the best first: the line below the sides takes the first text that
// has room in large letters, or else in small ones, and lets the last one run where none has.
function sayings({ state, ui, waits }) {
  const { game, match, visit, darts } = state;
  const [hit, paused] = OWN[ui.language.slice(0, 2)] ?? OWN.en;
  const won = (match?.result?.winners ?? []).map((player) => player.name).join(" & ");
  if (won && match.result.decides !== "match" && game.note) return [`★ ${game.note} ★`, game.note];
  if (won) return [`★ ${ui.t("winner")}: ${won} ★`, `★ ${won} ★`, won];
  if (!game.up) return [game.note, game.name].filter(Boolean).slice(0, 1);
  if (waits) return [paused];
  // The visit is over: what it was, and who comes to the board now.
  const next = visit.done && game.next ? ` ▸ ${game.next.name}` : "";
  if (game.noteKind === "bust") return [game.note + next, game.shortNote + next, game.shortNote];
  // Of a visit that was entered as its score, nobody knows the beds.
  const beds = darts.length && darts.every((dart) => dart.bed) ? darts.map((dart) => ui.bed(dart.bed)).join(" ") : "";
  const sum = visit.scored === null ? "" : ` = ${ui.number(visit.scored)}`;
  if (next && game.mode !== "bull_off") return [beds + sum + next, sum.slice(3) + next, next].map((one) => one.trim()).filter(Boolean);
  // A target stands above in letters as large as they get, so the line has the name of the training.
  if (game.mode === "training" && !darts.length && (!game.note || game.target)) return [game.name];
  if (game.note) {
    // On a card, a number alone says too little: it is the hole, or the inning.
    const round = { golf: "golf_hole", baseball: "baseball_inning" }[game.kind];
    if (round && game.noteKind === "aim") return [`${ui.t(round)} ${game.note}`, game.note];
    // "Killer – hit the others' doubles": the skull says the first word already.
    if (game.kind === "killer" && game.phase !== "choose") return [game.target ? `${hit} ${game.note}` : game.note.split(" – ").pop()];
    return [game.note, game.shortNote];
  }
  if (!darts.length || game.mode === "bull_off") return [`${game.up.name} ${ui.t("score_turn")}`, `▸ ${game.up.name}`];
  return [beds + sum, sum.slice(3) || beds].map((one) => one.trim());
}

// The line below the sides, in letters as large as they fit.
function strip(show, at) {
  const { leds, state, pal } = show;
  const { game, match, visit } = state;
  const inner = inside(at, 2, 0);
  const most = Math.max(1, Math.floor((at.h - 5) / 7));
  const said = sayings(show);
  const words = [1.5, 1, 0.5].map((size) => said.find((one) => widthOf(one, Math.min(most, size)) <= inner.w)).find(Boolean) ?? said[said.length - 1];
  const up = game.sides.find((side) => side.up);
  const own = up && !visit.done && (!game.note || game.noteKind === "info");
  const tone = visit.bust || show.waits ? pal.bad : own && !match?.result ? pal.side(show.seat(up)) : pal.hot;
  const tense = show.tense();
  leds.panel(at, tense ? tone : pal.off, tense === null ? null : tone);
  const size = Math.min(most, Math.max(2, Math.ceil(fitting(words, inner.w, most))));
  line(show, words, inner, at.y + ((at.h - 7 * size + 1) >> 1), tense ? GLASS : tone, size, { runs: true, center: true });
}

// The lamps of the board: what to aim at, what was hit, and where the darts are.
function board(show, at, { close = false, marked = new Map() } = {}) {
  const { leds, state, pal } = show;
  leds.panel(at, pal.off);
  const size = Math.min(at.w, at.h);
  const numbers = size > 58 && !close;
  const dartboard = Dartboard.of(((size - (numbers ? 16 : 4)) >> 1) - 1, close);
  const [x, y] = [at.x + (at.w >> 1), at.y + (at.h >> 1)];
  const tones = new Uint32Array(82);
  for (let lamp = 0; lamp < 80; lamp += 1) tones[lamp] = pal.beds[(lamp >> 2) % 2][lamp % 4];
  [tones[BULL - 1], tones[BULL]] = pal.bulls;
  const plays = show.idle(tones);
  for (const [bed, tone] of marked) for (const lamp of lampsOf(bed)) tones[lamp] = tone;
  const up = state.game.sides.find((side) => side.up);
  const seat = up ? show.seat(up) : 0;
  const aims = new Set();
  if (!plays) {
    for (const { bed } of state.darts) for (const lamp of lampsOf(bed)) tones[lamp] = mix(pal.side(seat), pal.off, 0.3);
    if (!state.visit.done && !state.game.over && !show.waits) {
      const on = show.tense() ?? show.blink(420);
      // Before a dart that can win, every bed that wins calls, but where nearly all of them do.
      const wins = state.match?.stakesBeds ?? [];
      for (const bed of new Set([...state.game.aim, ...(wins.length < 20 ? wins : [])])) {
        for (const lamp of lampsOf(bed)) {
          const tone = marked.get(bed) ?? pal.hot;
          tones[lamp] = on ? tone : mix(tone, pal.off, 0.6);
          if (lamp < 80) aims.add(lamp >> 2);
          else if (state.game.aim.includes("25") && state.game.aim.includes("BULL")) aims.add("bull");
        }
      }
    }
  }
  // Both beds of the bull at once: the inner one is red, as ever.
  if (aims.has("bull")) tones[BULL] = pal.bad;
  dartboard.draw(leds, x, y, tones);
  if (numbers) {
    ORDER.forEach((number, sector) => {
      const turn = (sector * Math.PI) / 10;
      const far = dartboard.radius + 5;
      leds.tiny(number, x + Math.round(Math.sin(turn) * (far + 0.5)), y - Math.round(Math.cos(turn) * far), aims.has(sector) ? pal.hot : mix(pal.label, pal.off, 0.45));
    });
  }
  state.darts.forEach((dart, index) => {
    if (dart.x === null) return;
    const [right, down] = dartboard.place(dart.x, dart.y);
    const last = index === state.darts.length - 1;
    const since = last ? show.since("dart") : Infinity;
    if (since < 450) {
      const ring = Math.round((since / 450) * 9) + 2;
      for (let turn = 0; turn < 40; turn += 1) leds.dot(x + right + Math.round(Math.cos(turn / 6.366) * ring), y + down + Math.round(Math.sin(turn / 6.366) * ring), mix(pal.hot, pal.off, since / 450));
      show.again(30);
    }
    for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, -1], [1, 1], [-1, 1], [1, -1]]) leds.dot(x + right + dx, y + down + dy, GLASS);
    for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]]) leds.dot(x + right + dx, y + down + dy, WHITE);
  });
}

/* 6. The picture of each game ----------------------------------------------------------------- */

// Every picture begins with a place for the board, where there is one for it, and with the words
// of the moment below the sides.
function split(show, at, least = 0) {
  const wide = at.w > at.h * 1.15;
  const words = at.h > 96 ? 21 : 13;
  const side = wide ? Math.min(at.h, Math.round(at.w * 0.4)) : Math.min(at.w, at.h - words - SEAM - least);
  if (side < 40 || (wide && at.w - side < 100)) {
    const [main, foot] = below(at, words);
    return { wide, main, foot, board: null };
  }
  if (wide) {
    const [left, right] = beside(at, side);
    const [main, foot] = below(left, words);
    return { wide, main, foot, board: right };
  }
  const [top, bottom] = below(at, side);
  const [main, foot] = below(top, words);
  return { wide, main, foot, board: bottom };
}

// The rounds of a game that has a fixed number of them, as lamps above its words.
function rounds(show, at) {
  const { leds, state, pal } = show;
  const { round, rounds: all } = state.game;
  if (!all || at.h < 40) return at;
  const [main, foot] = below(at, 5);
  leds.panel(foot, pal.off);
  chain(leds, inside(foot, 2, 1), Math.min(round, all) - 1, all, pal.main, pal.faint, pal.hot);
  return main;
}

// Two sides face each other, with the board between them. Their names have the same letters.
function duel(show, at) {
  const { sides } = show.state.game;
  const both = (places) => {
    const size = Math.max(1.5, alike(sides, places[0].w - 24, 2));
    sides.forEach((side, index) => panel(show, side, places[index], { size }));
  };
  const wide = at.w > at.h * 1.15;
  if (!wide) {
    const parts = split(show, at, 66);
    if (parts.board) board(show, parts.board);
    strip(show, parts.foot);
    both(grid(rounds(show, parts.main), 2, 1));
    return;
  }
  const [top, foot] = below(at, at.h > 96 ? 21 : 13);
  strip(show, foot);
  const main = rounds(show, top);
  const size = Math.min(main.h, Math.round(main.w * 0.36));
  if (size < 44) {
    both(grid(main, 2, 1));
    return;
  }
  const [left, rest] = beside(main, main.w - ((main.w - size) >> 1));
  const [centre, right] = beside(rest, left.w);
  board(show, centre);
  both([left, right]);
}

// Many sides: the one that throws in large, and all of them below.
function crowd(show, at) {
  const { sides } = show.state.game;
  const { wide, main, foot, board: right } = split(show, at, sides.length > 4 ? 118 : 84);
  if (right) board(show, right);
  strip(show, foot);
  const place = rounds(show, main);
  const rows = sides.length > 4 && place.w / sides.length < 34 ? 2 : 1;
  const columns = Math.ceil(sides.length / rows);
  // Where there is little height, everybody is in the small modules alone.
  const low = place.h < 62;
  const [large, cells] = low ? [null, place] : below(place, Math.min(rows * (wide ? 30 : 28), Math.round(place.h * 0.6)));
  const boxes = grid(cells, columns, rows);
  const letters = alike(sides, boxes[0].w - 4, 1);
  boxes.forEach((one, index) => (sides[index] ? cell(show, sides[index], one, letters) : show.leds.panel(one, show.pal.off)));
  const first = sides.find((side) => side.up) ?? sides.find((side) => side.won) ?? sides[0];
  if (large) panel(show, first, large);
}

// One player, alone or training: what to hit, how far it is, and what it was worth.
function solo(show, at) {
  const { leds, state, ui, pal } = show;
  const { game } = state;
  const [side] = game.sides;
  const { main, foot, board: right } = split(show, at, 84);
  if (right) board(show, right, { close: game.kind === "bull_off" });
  strip(show, foot);
  if (game.mode !== "training") {
    panel(show, side, rounds(show, main));
    return;
  }
  leds.panel(main, pal.ground(0, true));
  const high = main.h > 70 ? 20 : 13;
  plate(show, side, place(main.x + 2, main.y + 2, main.w - 4, high), high > 13 ? 2 : 1);
  // What there is of the steps, the attempts and the numbers of the training.
  const facts = [
    game.goal && ["▸", ui.number(game.goal)],
    Number.isFinite(game.points) && game.points !== side.score && [ui.t("drill_points"), ui.number(game.points)],
    Number.isFinite(game.hits) && [ui.t("drill_hits"), ui.number(game.hits)],
    Number.isFinite(game.successes) && [ui.t("drill_checked"), `${game.successes}/${game.attempts}`],
    Number.isFinite(game.checkouts) && [ui.t("drill_checked"), ui.number(game.checkouts)],
    Number.isFinite(game.average) && ["Ø", ui.number(game.average, 1)],
    Number.isFinite(game.hitRate) && ["", ui.percent(game.hitRate)],
    Number.isFinite(game.best) && [ui.t("drill_best"), ui.number(game.best)],
    Number.isFinite(game.thrown) && [ui.t("leg_darts"), ui.number(game.thrown)],
  ]
    .filter((fact) => fact && fact[1])
    .map((fact) => fact.filter(Boolean).join(" "));
  let bottom = main.y + main.h - 3;
  const room = place(main.x + 5, 0, main.w - 10, 0);
  if (main.h > 60) {
    line(show, facts.join(" · "), { ...room, y: bottom - 10, h: 12 }, bottom - 8, pal.label, 1, { runs: true, center: true });
    bottom -= 13;
  }
  if (game.steps) {
    const lamps = Math.floor((room.w + 1) / game.steps) >= 6 ? 5 : 3;
    chain(leds, place(room.x, bottom - lamps, room.w, lamps), game.done, game.steps, pal.good, pal.faint, show.blink(420) ? pal.hot : pal.faint);
    bottom -= lamps + 4;
  } else if (game.attempt) {
    chain(leds, place(room.x, bottom - 5, room.w, 5), game.attempt.visit - 1, game.attempt.visits, pal.main, pal.faint, show.blink(420) ? pal.hot : pal.main);
    bottom -= 9;
  }
  const top = main.y + high + 5;
  const middleOf = place(main.x + 4, top, main.w - 8, bottom - top);
  const target = game.target ? ui.target(game.target).replace(/\s*\(.*\)/, "") : "";
  if (!target) {
    score(show, side, middleOf);
    return;
  }
  // The target in letters, and the number beside or below it.
  const upright = middleOf.w < middleOf.h * 1.4;
  const [first, second] = upright ? below(middleOf, middleOf.h >> 1) : beside(middleOf, Math.round(middleOf.w * 0.48));
  leds.panel(first, pal.off);
  const box = inside(first, 4, 2);
  const size = Math.ceil(fitting(target, box.w, Math.max(1, Math.floor(box.h / 8))));
  line(show, target, box, box.y + ((box.h - 7 * size) >> 1), show.tense() === false ? pal.faint : pal.hot, size, { runs: true, center: true });
  score(show, side, inside(second, 4, 2));
}

// The chalkboard of Cricket, with three lamps for each number and side.
const SHORT = { any_bull: "B", any_double: "D", any_treble: "T", three_in_a_bed: "3×" };
function cricket(show, at) {
  const { leds, state, pal } = show;
  const { game } = state;
  const { sides, rows } = game;
  const { main, foot, board: right } = split(show, at, 38 + rows.length * 9);
  strip(show, foot);
  if (right) board(show, right);
  const two = sides.length === 2;
  const head = main.h > 90 && main.h - 36 > rows.length * 7 ? (sides.length > 4 ? 26 : 34) : 22;
  const [top, table] = [place(main.x, main.y, main.w, head), place(main.x, main.y + head + SEAM, main.w, main.h - head - SEAM)];
  const label = 19;
  // Two sides stand on both sides of the numbers, more of them to the right.
  if (table.h / rows.length < 5) {
    lowCricket(show, main);
    return;
  }
  const wide = Math.floor((main.w - label - SEAM * sides.length) / sides.length);
  const columns = sides.map((_, index) => (two ? main.x + index * (wide + label + SEAM * 2) : main.x + label + SEAM + index * (wide + SEAM)));
  const numbers = two ? main.x + wide + SEAM : main.x;
  const high = table.h / rows.length;
  sides.forEach((side, index) => {
    const seat = show.seat(side);
    const lit = side.up || side.won;
    const box = place(columns[index], top.y, wide, top.h);
    leds.panel(box, pal.ground(seat, lit), lit ? pal.side(seat) : null);
    show.chase(side, box, pal.side(seat));
    const plateAt = place(box.x + 1, box.y + 1, box.w - 2, 11);
    if (wide > 40) plate(show, side, plateAt, 1);
    else {
      if (lit) leds.panel(plateAt, pal.side(seat));
      line(show, side.name, inside(plateAt, 1), plateAt.y + 2, lit ? GLASS : pal.calm(seat), 1, { center: true });
    }
    score(show, side, place(box.x + 2, box.y + 14, box.w - 4, box.h - 16));
    leds.panel(place(box.x, table.y, wide, table.h), pal.ground(seat, lit));
  });
  leds.panel(place(numbers, table.y, label, table.h), pal.off);
  leds.panel(place(numbers, top.y, label, top.h), pal.off);
  leds.art("bull", numbers + ((label - 9) >> 1), top.y + ((top.h - 9) >> 1), pal.label);
  rows.forEach((row, slot) => {
    const y = table.y + Math.round(slot * high);
    const tall = Math.round((slot + 1) * high) - Math.round(slot * high);
    const aim = slot === game.aimRow && !state.visit.done && !game.over;
    const name = SHORT[row.target] ?? row.name.slice(0, 2);
    const on = aim && (show.tense() ?? show.blink(420));
    if (on) leds.fill(numbers + 1, y, label - 2, tall, pal.hot);
    const tone = on ? GLASS : aim ? pal.hot : row.dead ? pal.faint : pal.label;
    if (tall < 8 && Number(name)) leds.tiny(name, numbers + (label >> 1), y + (tall >> 1), tone);
    else leds.text(name, numbers + ((label - widthOf(name, 1)) >> 1), y + ((tall - 7) >> 1), tone);
    const lamp = Math.max(2, Math.min(tall - 2, Math.floor((wide - 4) / 3) - 1, 13));
    sides.forEach((side, index) => {
      const seat = show.seat(side);
      const marks = side.marks[slot];
      const flash = show.since(`closed ${side.key} ${slot}`) < 900 && !show.blink(180, 5);
      const pitch = lamp + Math.max(1, Math.min(4, Math.floor((wide - 4 - lamp * 3) / 3)));
      const x = columns[index] + ((wide - 2 * pitch - lamp) >> 1);
      for (let mark = 0; mark < 3; mark += 1) {
        const lit = marks > mark;
        // Three marks close a number: then all of them are bright.
        const tone = !lit || flash ? pal.faint : row.dead ? mix(pal.side(seat), pal.off, 0.55) : marks === 3 ? pal.side(seat) : mix(pal.side(seat), pal.off, 0.15);
        leds.lamp(x + mark * pitch, y + ((tall - lamp) >> 1), lamp, tone);
        if (lit && !flash && !row.dead && lamp > 6) leds.lamp(x + mark * pitch + (lamp >> 2), y + ((tall - lamp) >> 1) + (lamp >> 2), lamp >> 1, mix(tone, WHITE, 0.45));
      }
    });
  });
}

// The same where there is no height, such as on a phone on its side: a line for each side.
function lowCricket(show, at) {
  const { leds, state, pal } = show;
  const { game } = state;
  const [names, points] = [24, Math.max(14, ...game.sides.map((side) => widthOf(String(side.score), 1) + 3))];
  const pitch = Math.min(18, Math.floor((at.w - names - points - 4) / game.rows.length));
  const left = at.x + names + points + 2;
  leds.panel(at, pal.off);
  game.rows.forEach((row, slot) => {
    const aim = slot === game.aimRow && !state.visit.done && !game.over;
    const tone = aim ? pal.hot : row.dead ? pal.faint : pal.label;
    const [name, x] = [SHORT[row.target] ?? row.name.slice(0, 2), left + slot * pitch];
    if (aim) leds.fill(x, at.y + 1, pitch - 1, at.h - 2, mix(pal.off, pal.main, 0.25));
    if (Number(name)) leds.tiny(name, x + (pitch >> 1) - 1, at.y + 5, tone);
    else leds.text(name[0], x + ((pitch - 7) >> 1), at.y + 2, tone);
  });
  const high = Math.min(16, Math.floor((at.h - 11) / game.sides.length));
  game.sides.forEach((side, index) => {
    const [seat, y] = [show.seat(side), at.y + 11 + index * high];
    const lit = side.up || side.won;
    const tone = lit ? pal.side(seat) : pal.calm(seat);
    if (lit) leds.fill(at.x + 1, y, names, high - 1, tone);
    line(show, side.name, { x: at.x + 3, w: names - 3 }, y + ((high - 8) >> 1), lit ? GLASS : tone, 1);
    leds.text(String(side.score), at.x + names + 3, y + ((high - 8) >> 1), tone);
    side.marks.forEach((marks, slot) => {
      const lamp = Math.max(1, Math.floor((pitch - 4) / 3));
      for (let mark = 0; mark < 3; mark += 1) leds.fill(left + slot * pitch + 1 + mark * (lamp + 1), y + 1, lamp, high - 3, mark < marks ? (game.rows[slot].dead ? mix(tone, pal.off, 0.55) : tone) : pal.faint);
    });
  });
}

// Killer: the doubles of all are on the board in their colors.
function killer(show, at) {
  const { leds, state, pal } = show;
  const { sides } = state.game;
  const { wide, main, foot, board: right } = split(show, at, sides.length > 4 ? 104 : 74);
  strip(show, foot);
  const marked = new Map(sides.filter((side) => side.number && !side.out).map((side) => [`D${side.number}`, pal.side(show.seat(side))]));
  if (right) board(show, right, { marked });
  const count = sides.length;
  const columns = count < 4 ? count : count === 4 ? 2 : wide ? Math.ceil(count / 2) : 2;
  const boxes = grid(main, columns, Math.ceil(count / columns));
  const [w, h] = [Math.min(...boxes.map((box) => box.w)), boxes[0].h];
  const flat = h < 40 && w > 50;
  const size = h > 78 ? 2 : 1;
  const name = { all: w, w: flat ? w - 24 : w, h: 7 * size + 5 };
  name.letters = alike(sides, name.w - 6, size);
  boxes.forEach((box, index) => (sides[index] ? life(show, sides[index], box, flat, name) : leds.panel(box, pal.off)));
}

// A player: the lives as the large number and as hearts, the double that the others aim at as a tag, and the skull of
// who may take lives.
function life(show, side, box, flat, name) {
  const { leds, pal, ui } = show;
  const seat = show.seat(side);
  const lit = side.up || side.won;
  const tone = side.out ? pal.faint : lit ? pal.side(seat) : pal.calm(seat);
  leds.panel(box, pal.ground(seat, lit), lit ? tone : null);
  show.chase(side, box, pal.side(seat));
  plate(show, side, place(box.x + 1, box.y + 1, name.w - 2, name.h), name.letters, { darts: false });
  const back = show.since(`lost ${side.key}`) < 1500 && show.blink(250, 3) ? 1 : 0;
  const heart = (x, y, one = 0, size = 1) => leds.art("heart", x, y, one < side.lives + back ? (lit ? pal.bad : mix(pal.bad, pal.off, 0.15)) : pal.faint, size);
  const number = (x, y, w, h) => {
    const out = ui.t("out");
    if (side.out) line(show, widthOf(out, 0.5) > w ? "×" : out, { x, w }, y + ((h - 14) >> 1), pal.label, 2, { center: true });
    else leds.number(show.rolled(side.key, side.lives), { x, y, w, h }, tone, 1, lit ? 0.35 : 0);
  };
  const words = `D${side.number ?? "?"}`;
  const skull = (x, y, size) => side.killer && !side.out && leds.art("skull", x, y, show.blink(700) ? pal.hot : pal.label, size);
  const [top, foot, right] = [box.y + name.h + 3, box.y + box.h, box.x + box.w];
  // On a phone, the number stands beside the name, or where there is no room, as a letter below it.
  if (flat || box.h < 40) {
    const size = flat && name.w > 38 ? 1 : 0.5;
    leds.text(words, flat ? box.x + 4 : right - widthOf(words, size) - 2, foot - 9, tone, size);
    if (!flat) leds.text(String(side.lives), box.x + 2, foot - 9, tone);
    else {
      skull(box.x + 7 + widthOf(words, size), foot - 10);
      number(right - 23, box.y + 3, 11, box.h - 6);
    }
    heart(flat ? right - 11 : box.x + 9, flat ? box.y + ((box.h - 9) >> 1) : foot - 10);
    return;
  }
  const size = box.h > 74 && box.w > 64 ? 2 : 1;
  const mark = 9 * size;
  const count = Math.max(3, side.lives);
  const pitch = Math.min(10 * size + 1, Math.floor((box.w - 4) / count));
  const row = foot - mark - 2;
  for (let one = 0; one < count; one += 1) heart(box.x + ((box.w - pitch * count + pitch - mark) >> 1) + one * pitch, row, one, size);
  // The tag and the skull stand below the number, or beside it.
  const below = row - top > 56;
  const room = below ? name.all - mark - 9 : (name.all >> 1) - 1;
  const letters = fitting("D20", room, row - top > 34 ? 2 : 1);
  const framed = widthOf("D20", letters) + 5 > room ? 0 : 2;
  const [across, tall] = [widthOf(words, letters) + 2 * framed, 7 * Math.ceil(letters) + 2 * framed];
  const tag = (x, y) => {
    if (framed) leds.panel(place(x, y, across, tall), pal.off, tone);
    leds.text(words, x + framed, y + framed, tone, letters);
  };
  if (below) {
    const left = box.x + ((box.w - across - (side.killer ? mark + 3 : 0)) >> 1);
    const y = row - 4 - ((Math.max(tall, mark) + tall) >> 1);
    tag(left, y);
    skull(left + across + 3, y + ((tall - mark) >> 1), size);
    number(box.x + 3, top, box.w - 6, y - top - 4);
    return;
  }
  const y = top + ((row - 2 - top - tall - (side.killer ? 11 : 0)) >> 1);
  tag(right - across - 2, y);
  skull(right - 2 - ((across + 9) >> 1), y + tall + 2);
  number(box.x + 2, top, box.w - across - 6, row - top - 2);
}

// Golf and Baseball: a card with every hole or inning.
function scorecard(show, at) {
  const { leds, state, pal } = show;
  const { game } = state;
  const { sides } = game;
  const high = sides.length > 4 ? 9 : sides.length > 2 || at.h < 110 ? 11 : 17;
  const card = sides.length * high + 11;
  const table = place(at.x, at.y + at.h - card, at.w, card);
  const rest = place(at.x, at.y, at.w, at.h - card - SEAM);
  if (rest.h < 40) (sides.length === 1 ? solo : crowd)(show, at);
  else {
    const { main, foot, board: right } = split(show, rest, 44);
    if (right) board(show, right);
    strip(show, foot);
    if (sides.length === 2 && main.w > 130) grid(main, 2, 1).forEach((half, index) => panel(show, sides[index], half, { size: 1 }));
    else panel(show, sides.find((side) => side.up) ?? sides.find((side) => side.won) ?? sides[0], main);
    leds.panel(table, pal.off);
    // As many holes as there is room for, up to the one that is played.
    const all = Math.max(game.rounds, game.round);
    const total = 21;
    const least = 7;
    const names = Math.max(16, Math.min(70, table.w - total - 8 - all * 9));
    const pitch = Math.max(least, Math.min(22, Math.floor((table.w - names - total - 6) / all)));
    const fit = Math.min(all, Math.floor((table.w - names - total - 6) / pitch));
    const from = Math.max(0, Math.min(all - fit, game.round - Math.ceil(fit / 2)));
    const large = pitch >= 8;
    const left = table.x + names + 4;
    for (let hole = from; hole < from + fit; hole += 1) {
      const now = hole + 1 === game.round && !game.over;
      const x = left + (hole - from) * pitch;
      if (now) leds.fill(x, table.y + 2, pitch - 1, table.h - 4, mix(pal.off, pal.main, 0.22));
      if (pitch >= 8 || now || ((hole + 1) % 3 === 0 && Math.abs(hole + 1 - game.round) > 1)) leds.tiny(hole + 1, x + (pitch >> 1) - 1, table.y + 5, now ? pal.hot : pal.label);
    }
    sides.forEach((side, index) => {
      const seat = show.seat(side);
      const y = table.y + 10 + index * high;
      const tone = side.up || side.won ? pal.side(seat) : pal.calm(seat);
      if (side.up) leds.fill(table.x + 1, y, names, high - 1, pal.side(seat));
      line(show, side.name, place(table.x + 3, y, names - 3, high), y + ((high - 8) >> 1), side.up ? GLASS : tone, 1);
      side.scorecard.slice(from, from + fit).forEach((points, at) => {
        const [x, best] = [left + at * pitch, sides.every((other) => !(at + from in other.scorecard) || (game.lowestWins ? points <= other.scorecard[at + from] : points >= other.scorecard[at + from]))];
        const shade = best && sides.length > 1 ? pal.hot : tone;
        if (large && points < 10) leds.text(String(points), x + ((pitch - 7) >> 1), y + ((high - 8) >> 1), shade);
        else leds.tiny(points, x + (pitch >> 1) - 1, y + (high >> 1), shade);
      });
      const live = side.scorecard.length;
      if (side.up && state.visit.scored !== null && state.darts.length && live >= from && live < from + fit) {
        const x = left + (live - from) * pitch;
        if (show.blink(420)) leds.tiny(state.visit.scored, x + (pitch >> 1) - 1, y + (high >> 1), pal.hot);
      }
      const sum = String(side.score ?? "");
      leds.text(sum, table.x + table.w - 3 - widthOf(sum, 1), y + ((high - 8) >> 1), tone);
    });
  }
}

// The bull-off, from close by: how far each dart is from the middle.
function bullOff(show, at) {
  const { leds, state, pal, ui } = show;
  const { game } = state;
  const { main, foot, board: right } = split(show, at, 24 * Math.min(4, game.throws.length));
  if (right) board(show, right, { close: true });
  strip(show, foot);
  const many = game.throws.length > 4;
  const columns = many && main.w > 110 ? 2 : 1;
  const cells = grid(main, columns, Math.ceil(game.throws.length / columns));
  const farthest = Math.max(40, ...game.throws.map((one) => one.distance ?? 0));
  game.throws.forEach(({ player, bed, distance, leads }, index) => {
    const box = cells[index];
    const seat = show.seatOf(player);
    leds.panel(box, pal.ground(seat, player.up), player.up ? pal.side(seat) : null);
    const size = box.h > 30 && widthOf(player.name, 2) < box.w * 0.6 ? 2 : 1;
    const words = bed === null ? "" : distance === null ? ui.bed(bed) : `${ui.number(distance)} mm`;
    const room = widthOf(words, size) + 4;
    const y = box.y + Math.max(3, (box.h - 7 * size - 6) >> 1);
    line(show, `${leads ? "★" : ""}${player.name}`, place(box.x + 4, box.y, box.w - 8 - (words ? room : 0), box.h), y, player.up || leads ? pal.side(seat) : pal.calm(seat), size);
    leds.text(words, box.x + box.w - room, y, leads ? pal.hot : pal.label, size);
    if (distance !== null && box.h > 16) {
      const long = box.w - 8;
      leds.fill(box.x + 4, y + 7 * size + 2, long, 2, pal.faint);
      leds.fill(box.x + 4, y + 7 * size + 2, Math.max(2, Math.round(long * (1 - distance / farthest / 1.15))), 2, leads ? pal.hot : pal.calm(seat));
    }
  });
}

const GAMES = { killer, golf: scorecard, baseball: scorecard, bull_off: bullOff };

// Every game, also one that HomeDarts gets next year: its mode or its number of sides decides.
function draw(show) {
  const { leds, state, ui, pal } = show;
  const { game } = state;
  leds.open();
  leds.pixels.fill(GLASS);
  const alone = show.attracts();
  if (alone !== null) {
    sign(leds, alone, { pal, tone: pal.side(show.seatOf(game.up)), title: game.name, name: game.up.name, small: ui.t("score_turn") });
    return;
  }
  const all = place(0, 0, leds.width, leds.height);
  const count = game.sides.length;
  const own = GAMES[game.kind] ?? (game.mode === "cricket" && game.rows?.length ? cricket : null);
  (own ?? (count === 1 ? solo : count === 2 ? duel : crowd))(show, all);
}

/* 7. The scene: when it draws ----------------------------------------------------------------- */

const ROLL = 250;
// So long nobody throws until the machine begins to play by itself.
const LONELY = 45000;
// Then the scores show with the board that plays, and for a while the sign, in turn.
const SCORES = 24000;
const SIGN = 6000;

// What the pictures ask while they draw: the colors, the time, and what moves.
class Show {
  constructor(leds, state, ui) {
    Object.assign(this, { leds, state, ui, time: 0, due: Infinity, events: new Map(), numbers: new Map(), began: 0, turned: 0, changed: 0 });
    this.pal = paletteOf(ui.settings);
  }

  get moves() {
    return this.ui.motion !== "reduced";
  }

  seatOf = (player) => player.seat - 1;

  // The board counts no darts now, and nobody enters them by hand: then nothing here may say "throw".
  get waits() {
    const { board, room } = this.state;
    return ["stopped", "problem", "offline", "calibrating"].includes(board?.status) && !board.byHand && !room?.keypad;
  }

  // A team has the color of its place, a player that of the seat.
  seat(side) {
    return side.players.length > 1 ? this.state.game.sides.indexOf(side) : side.players[0].seat - 1;
  }

  // The picture has to be drawn again after so many milliseconds.
  again(after) {
    this.due = Math.min(this.due, this.time + Math.max(8, after));
  }

  // On and off in turn; always on for who wants less motion.
  blink(period, times = Infinity) {
    if (!this.moves) return true;
    const turn = Math.floor((this.time - this.changed) / period);
    if (turn >= times * 2) return true;
    this.again(period - ((this.time - this.changed) % period));
    return turn % 2 === 0;
  }

  // The time since the last change, again from 0 after each round.
  lap(round) {
    return Math.max(0, this.time - this.changed) % round;
  }

  since(event) {
    return this.moves && this.events.has(event) ? this.time - this.events.get(event) : Infinity;
  }

  shake() {
    const since = this.time - this.changed;
    if (!this.moves || since > 420) return 0;
    this.again(35);
    return [2, -2, 1, -1][Math.floor(since / 35) % 4];
  }

  // A number on its way from what it was to what it is.
  rolled(key, value) {
    const known = this.numbers.get(key);
    if (value === null || !known || known.to !== value) {
      const from = this.rolls && known && value !== null && known.to !== null ? known.to : value;
      this.numbers.set(key, { from, to: value, at: this.time });
      if (from !== value) this.again(30);
      return from;
    }
    const share = Math.min(1, (this.time - known.at) / ROLL);
    if (known.from === known.to || share === 1) return value;
    this.again(30);
    return Math.round(known.from + (known.to - known.from) * share);
  }

  // Before a dart that can win: on and off, faster and faster, but never more than two and a half
  // times a second. `null` where there is nothing to win.
  tense() {
    const { match, game, visit } = this.state;
    if (!match?.stakes || game.over || visit.done || this.waits) return null;
    if (!this.moves) return true;
    const seconds = (this.time - this.changed) / 1000;
    const turns = seconds < 9.6 ? 0.9 * seconds + (seconds * seconds) / 12 : 16.32 + 2.5 * (seconds - 9.6);
    this.again(50);
    return turns % 1 < 0.5;
  }

  // Lights that run around the module of who throws: once at the start of a visit, and all the
  // time when there is something to win.
  chase(side, at, tone) {
    if (!side.up || !this.moves) return;
    const tense = this.tense() !== null;
    const since = this.since("turn");
    if (!tense && since > 700) return;
    const step = Math.floor(this.time / (tense ? Math.max(25, 90 - (this.time - this.changed) / 180) : 25));
    this.leds.around(at, (place) => ((((place - step) % 6) + 6) % 6 < 3 ? tone : this.pal.faint));
    this.again(25);
  }

  // Nobody has thrown for so long that the machine calls: a sign for the whole wall comes and
  // goes, and the scores are back after it. Returns how long it shows, or null.
  attracts() {
    const { game, darts } = this.state;
    const alone = this.time - this.changed - LONELY;
    if (!this.moves || !game.up || darts.length || alone < 0 || this.waits) return null;
    const turn = alone % (SCORES + SIGN) - SCORES;
    this.again(turn < 0 ? -turn : 40);
    return turn < 0 ? null : turn;
  }

  // Nobody throws: the lamps of the board play. Returns whether they do.
  idle(tones) {
    const alone = this.time - this.changed - LONELY;
    if (!this.moves || this.state.game.over || this.state.darts.length || this.waits) return false;
    if (alone < 0) {
      this.again(-alone);
      return false;
    }
    const step = Math.floor(alone / 90);
    const act = Math.floor(alone / 6000) % 4;
    for (let lamp = 0; lamp < 82; lamp += 1) {
      const [sector, ring] = [lamp >> 2, [3, 2, 1, 0][lamp % 4]];
      const lit = [
        (sector + step) % 5 === 0,
        lamp > 79 ? step % 6 === 0 : ring === (step - 1) % 6,
        (sector * 4 + ring + step) % 9 < 2,
        (sector + (ring % 2 ? step : -step) + 40) % 4 === 0,
      ][act];
      if (lit && (lamp < 80 || act === 1)) tones[lamp] = this.pal.side(act === 1 ? step : sector + act);
    }
    this.again(90 - (alone % 90));
    return true;
  }
}

// What a dart, a visit and a loss sound like.
function beepFor(events, state) {
  const last = (type) => events.filter((event) => event.type === type).pop();
  if (last("player_out") || last("match_won") || last("leg_won")) return null; // their moment has a sound of its own
  if (last("bust")) return "bust";
  if (last("life_lost") || last("score_halved") || last("sent_back")) return "lost";
  if (last("number_closed") || last("killer_made") || last("target_done")?.hits || last("checkout_attempt")?.success) return "good";
  const dart = last("dart");
  if (!dart) return last("visit") ? "turn" : null;
  return dart.points === 0 ? "miss" : ["single", "single", "double", "treble"][/^T/.test(dart.bed) ? 3 : /^(D|BULL)/.test(dart.bed) ? 2 : 1];
}

const machine = {
  // For the tests, which have no page.
  kit: { Leds, Show, draw },
  mount(root, first, ui) {
    const wall = new Wall(root);
    let show = null;
    let alarm = null;
    let ticked = null;
    const paint = (time) => {
      if (time < show.due) return true;
      show.due = Infinity;
      show.time = time;
      draw(show);
      wall.shine();
      const tense = show.tense();
      if (tense && !ticked && ui.settings.beeps && show.moves) ui.play("tick", { volume: 0.25 });
      ticked = tense;
      if (show.due - time < 120) return true;
      // Nothing moves for a while: no frames until then.
      alarm?.stop();
      if (show.due < Infinity) alarm = ui.after(show.due - time, () => ui.frame(paint));
      return false;
    };
    return {
      update(state, change, now) {
        const time = performance.now();
        if (!show || change.cause === "size") {
          const leds = wall.fit(state.room, now.settings.scanlines);
          if (show) show.leds = leds;
          else show = new Show(leds, state, now);
        }
        const turn = change.before?.game.up?.key !== state.game.up?.key;
        Object.assign(show, { state, ui: now, due: 0, rolls: change.animate });
        if (!["size", "settings"].includes(change.cause)) show.changed = time;
        if (change.cause === "first") show.numbers.clear();
        if (change.animate) {
          if (turn) show.events.set("turn", time);
          for (const event of change.events) {
            if (event.type === "dart") show.events.set("dart", time);
            if (event.type === "life_lost") show.events.set(`lost ${event.player.key}`, time);
            if (event.type === "number_closed") {
              const side = state.game.sides.find((one) => one.players.some((player) => player.key === event.player.key));
              show.events.set(`closed ${side?.key} ${event.row}`, time);
            }
          }
        }
        const beep = change.events.length && now.settings.beeps ? beepFor(change.events, state) : null;
        if (beep) now.play(beep, { volume: 0.5 });
        if (paint(time)) now.frame(paint);
      },
    };
  },
};

export const scenes = { game: () => machine };

// Where the card gives no height, many sides get a little more of it.
export const shape = ({ game }) => (game.sides.length > 4 ? { wide: 1.6, narrow: 0.62 } : { wide: 1.78, narrow: 0.68 });

/* 8. The big moments, and the beeps ----------------------------------------------------------- */

// Every moment is a function of the time: it draws the wall as it is so many milliseconds after
// the event. So nothing has to be remembered, and a slow device leaves out pictures and is still
// done in time.

// Numbers by chance, but the same ones in each picture.
const chance = (seed) => {
  const wild = Math.sin(seed * 127.1 + 11.7) * 43758.5453;
  return wild - Math.floor(wild);
};
const ease = (share) => 1 - (1 - Math.min(1, Math.max(0, share))) ** 3;

// A text in as many lines as it needs, in the largest letters that fit.
function wrapped(words, { w, h }, most) {
  for (let size = most; size > 0; size = smaller(size)) {
    const large = Math.ceil(size);
    const rows = [];
    for (const word of words.split(" ")) {
      const longer = rows.length ? `${rows[rows.length - 1]} ${word}` : word;
      if (rows.length && widthOf(longer, size) <= w) rows[rows.length - 1] = longer;
      else rows.push(word);
    }
    if (rows.length * 10 * large - large * 3 <= h && rows.every((row) => widthOf(row, size) <= w)) return { size, large, rows };
  }
  return { size: 0.5, large: 1, rows: [shortened(words, w)] };
}

// Large words in the middle of a place, `most` times the letters at most. Returns their height.
function shout(leds, words, at, tone, most = 8, dance = undefined) {
  const { size, large, rows } = wrapped(words, at, most);
  const tall = rows.length * 10 * large - large * 3;
  rows.forEach((row, index) => leds.text(row, middle(row, at, size), at.y + ((at.h - tall) >> 1) + index * 10 * large, tone, size, dance));
  return tall;
}

// The letters bob like the ones on an old home computer.
const wave = (time, high) => (letter) => Math.round(Math.sin(time / 170 - letter * 0.7) * high);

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

// Lamps that run around the whole wall.
function marquee(leds, time, one, two) {
  for (const edge of [0, 1]) leds.around(inside({ x: 0, y: 0, w: leds.width, h: leds.height }, edge), (at) => (Math.floor((at + time / 40) / 4) % 2 ? one : two));
}

const ground = (leds, pal) => leds.fill(0, 0, leds.width, leds.height, pal.off);

// The score rolls in like a jackpot: one wheel after the other stops.
const FIRST_STOP = 650;
const NEXT_STOP = 330;
function jackpot(leds, time, { pal, name, value, tone }) {
  const { width, height } = leds;
  const signs = [...String(value)];
  const stopped = FIRST_STOP + NEXT_STOP * (signs.length - 1);
  const won = time > stopped;
  // Three times, and slowly: this is nearly the whole wall.
  const flash = won && time < stopped + 1500 && Math.floor((time - stopped) / 250) % 2 === 0;
  ground(leds, pal);
  marquee(leds, time, pal.main, pal.faint);
  const foot = Math.max(16, Math.round(height * 0.2));
  const at = inside({ x: 0, y: 0, w: width, h: height - foot }, 8, 6);
  const { wide, tall, bold } = numeralsFor(3, at.w - 24, at.h - 12);
  const [wheel, gap] = [wide + 8, 4];
  let x = (width - signs.length * (wheel + gap) + gap) >> 1;
  signs.forEach((sign, index) => {
    const box = place(x, at.y + ((at.h - tall - 12) >> 1), wheel, tall + 12);
    const stop = FIRST_STOP + NEXT_STOP * index;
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
  // Upright there is room for the stars above the wheels.
  const above = at.y + ((at.h - tall - 12) >> 1) - 6;
  if (won && above > 24) shout(leds, "★ ★ ★", place(6, 6, width - 12, above - 6), pal.hot, 4, wave(time, 3));
  if (won) for (let coin = 0; coin < signs.length * 4; coin += 1) burst(leds, coin * 60, width * (0.12 + 0.76 * chance(coin + 40)), height * (0.2 + 0.6 * chance(coin + 60)), (time - stopped - coin * 150) / 1000, pal.side(coin), 60, width * 0.3);
  shout(leds, name, place(6, height - foot - 1, width - 12, foot - 5), won ? pal.hot : pal.label, 3);
}

// The match is won: the cup, the name, and a firework behind them.
function champion(leds, time, { pal, name, small, title, tone }) {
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
  const box = place(8, 9 + cup + words + 2, width - 16, height - cup - words * 2 - 24);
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
  if (time > 1500 && small) shout(leds, small, place(8, height - words - 8, width - 16, words), pal.hot, 2);
}

// The leg is won: the dart flies in, and the words burst out of where it lands.
function gameShot(leds, time, { pal, name, small, title, tone }) {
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
  const box = place(8, 8, width - 16, Math.round(height * 0.5) - 8);
  shout(leds, title, box, since < 1250 && Math.floor(since / 250) % 2 ? pal.hot : tone, grow, wave(since, height / 70));
  if (since > 350) shout(leds, name, place(8, height * 0.5 + 4, width - 16, height * 0.26), WHITE, 4);
  if (since > 700 && small) shout(leds, small, place(8, height * 0.78, width - 16, height * 0.16), pal.hot, 3);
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

// Anything else that is worth a sign of its own.
function sign(leds, time, { pal, name, small, title, tone }) {
  const { width, height } = leds;
  ground(leds, pal);
  for (let star = 0; star < 26; star += 1) {
    const shine = Math.sin(time / 260 + star * 2.4);
    if (shine > 0) leds.dot(Math.round(chance(star) * width), Math.round(chance(star + 50) * height), mix(pal.off, pal.side(star), shine));
  }
  marquee(leds, time, tone, pal.faint);
  const open = ease(time / 350);
  leds.window({ x: 0, y: Math.round((height * (1 - open)) / 2), w: width, h: Math.round(height * open) });
  shout(leds, title, place(8, 6, width - 16, height * 0.24), pal.hot, 3);
  shout(leds, name, place(8, height * 0.3, width - 16, height * 0.4), tone, 6);
  if (small) shout(leds, small, place(8, height * 0.74, width - 16, height * 0.2), pal.hot, 3);
  leds.open();
}

// A moment as the card wants it: it lives on a wall of its own, over the scoreboard.
const live = (picture, said, { ms, still, over = "card", sound, calm, part }) => ({
  over,
  ms: ms + 400,
  // For the tests, which have no page.
  draw: (leds, time) => picture(leds, time, said),
  part,
  mount(root, _, ui) {
    const wall = new Wall(root);
    let leds = null;
    // Who wants less motion gets the finished picture.
    const quiet = ui.motion === "reduced";
    let began = null;
    let gone = quiet ? still : 0;
    const paint = () => {
      leds.open();
      picture(leds, gone, said);
      if (part) wall.cut(part(leds, gone));
      wall.shine();
    };
    const update = () => {
      leds = Object.assign(wall.fit(ui.room, ui.settings.scanlines), { calm });
      paint();
    };
    update();
    if (sound && ui.settings.beeps) ui.play(sound, { volume: 0.6 });
    const done = new Promise((over) => {
      if (quiet) ui.after(2500, over);
      else {
        ui.frame((time) => {
          began ??= time;
          gone = time - began;
          paint();
          if (gone < ms) return true;
          over();
          return false;
        });
      }
    });
    return { done, update: (_, change) => change.cause === "size" && update() };
  },
});

// The small surprises, such as three doubles, have a file of their own, which comes once the first
// game shows. Until then, and where somebody wants it calm, the card shows its own.
let tricks = null;
export const prepare = async (ui) => {
  const file = await import(ui.file("homedarts-pixel-tricks.js"));
  tricks = file.tricksWith({ color, mix, WHITE, GLASS, inside, shout, burst, ease, chance, widthOf });
};

function surprise(event, pal, ui) {
  const { trick, golden, timesAll } = event;
  if (!tricks?.has(trick) || ui.effects === "light") return undefined;
  // Some of them have another title when they come again on the same evening.
  const title = ui.t(`trick_${trick}${timesAll > 1 ? `_${Math.min(3, timesAll)}` : ""}`);
  const ms = golden ? 4000 : 2500;
  const picture = (leds, time) => tricks.draw(leds, time, { event, title, pal });
  const part = (leds, time) => tricks.part(leds, time, ms, golden);
  return live(picture, null, { ms, still: 1800, over: ui.alone ? "card" : "scene", sound: golden ? "gold" : trick, part });
}

// On a second screen for the big moments alone, what the scene shows by itself needs a sign. No
// scene lies there, so every moment goes over the card.
const ALONE = {
  bust: (_, ui) => [ui.t("bust_short"), "bust"],
  number_closed: ({ target }, ui) => [ui.target(target), "good"],
  life_lost: ({ lives }) => [`${lives} ♥`, "lost"],
  score_halved: ({ from, to }, ui) => [`${ui.number(from)} ▸ ${ui.number(to)}`, "lost"],
  sent_back: ({ from }, ui) => [`${ui.number(from)} ▸ 0`, "lost"],
};

export function moment(event, state, ui) {
  const { game, match } = state;
  const { player } = event;
  const pal = paletteOf(ui.settings);
  // A light show leaves the card around the scene alone, has no sparks, and is as long as the
  // picture needs to be read.
  const light = ui.effects === "light";
  const long = (ms) => (light ? Math.min(ms, 2800) : ms);
  const names = (players) => players.map((one) => one.name).join(" & ");
  const side = game.sides.find((one) => one.players.some((other) => other.key === (event.winners?.[0] ?? player).key)) ?? game.sides[0];
  const seat = side.players.length > 1 ? game.sides.indexOf(side) : side.players[0].seat - 1;
  const said = { pal, tone: pal.side(seat), name: player.name, small: "", title: "" };
  if (event.type === "trick") return surprise(event, pal, ui);
  const show = (picture, more, ms, still, sound, over) => live(picture, { ...said, ...more }, { ms: long(ms), still, sound, calm: light, over: light && !ui.alone ? "scene" : over });

  if (event.type === "match_won") {
    const legs = game.sides.map((one) => (match.setsToWin > 1 ? one.sets : one.legs) + (one === side && !match.result?.final ? 1 : 0));
    const score = game.sides.length === 2 && Math.max(match.legsToWin, match.setsToWin) > 1 ? `${legs[game.sides.indexOf(side)]} : ${legs[1 - game.sides.indexOf(side)]}` : "";
    return show(champion, { name: names(event.winners), title: ui.t("winner"), small: [score, factsOf(side, state, ui)].filter(Boolean).map((one) => one.replaceAll(" ", "\u00a0")).join(" ") }, 7600, 4200, "win");
  }
  if (event.type === "leg_won") return show(gameShot, { name: names(event.winners) || player.name, title: ui.t("game_shot"), small: event.checkout ? String(event.checkout) : "" }, 3600, 2600, "leg");
  if (event.type === "match_drawn" || event.type === "leg_tied") return show(sign, { name: "=", title: game.name }, 2600, 2000, "turn");
  if (event.type === "player_out") return show(knockedOut, { title: ui.t("out"), small: event.by.key === player.key ? "" : `${event.by.name} ▸ ${player.name}` }, 3800, 3600, "out");
  if (event.type === "bull_off_won") return show(sign, { title: "★", small: event.distance === null ? "" : `${ui.number(event.distance)} mm` }, 2400, 2000, "good");
  // The best of the board, whoever had it before.
  if (event.type === "personal_best") return show(sign, { title: `★ ${ui.t("drill_best")} ★`, name: ui.number(event.value, Number.isInteger(event.value) ? 0 : 1), small: player.name }, 3200, 2400, "leg");
  if (event.type === "drill_finished") return show(sign, { title: game.name, name: event.score === null ? `${event.darts} ${ui.t("leg_darts")}` : ui.number(event.score), small: player.name }, 3000, 2400, event.completed ? "leg" : "bust");
  if (event.type === "visit" && !event.bust && (event.scored ?? 0) >= 100) {
    const most = event.scored === 180;
    return show(jackpot, { value: event.scored }, most ? 4200 : 2400, 2400, most ? "jackpot" : "wheels", most || ui.alone ? "card" : "scene");
  }
  if (ui.alone && ALONE[event.type]) {
    const [name, sound] = ALONE[event.type](event, ui);
    return show(sign, { title: player.name, name }, 2200, 1800, sound);
  }
  return undefined;
}

// The beeps are made here as well: a list of tones, each from one height to another in Hertz,
// and its length in seconds. "~" is noise.
const TUNES = {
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
function wav(tones) {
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

// Each one is made when it sounds: there are no files. The tunes of the small surprises come with their pictures.
const LATER = "gold three_doubles three_triples three_twenties three_of_a_kind shanghai_hand tight_group both_bulls all_red all_green sandwich upstairs slide rescue repdigit ton echo copycat landing best_so_far phoenix overtake long_night cheer_up three_misses breakfast crash on_one hole_in_one diet nine_lives".split(" ");
export const sounds = Object.fromEntries([...Object.keys(TUNES), ...LATER].map((name) => [name, () => wav(TUNES[name] ?? tricks.tunes[name])]));
