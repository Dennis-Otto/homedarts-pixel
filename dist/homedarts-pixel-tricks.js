/*
 * Pixel: the small surprises, such as three doubles or 26 once more.
 * https://github.com/Dennis-Otto/homedarts-pixel · MIT License
 *
 * The skin loads this file once the first game shows, and takes its picture for each trick that it
 * knows from SCENES. A scene is a function of the time that draws on a small stage of 56 × 34 large
 * pixels, each of them two or three LEDs wide. A trick without a scene has the sticker of the card.
 */

// Each letter in the pictures below is a color, and a dot is nothing.
const PAINT = { r: "#ff3b2b", o: "#ff8a1f", y: "#ffd23a", g: "#3fd663", b: "#2f9dff", p: "#ff86cc", v: "#a37bff", w: "#fff4dc", s: "#aebccd", d: "#59636f", n: "#a5622f", k: "#16161c" };

const PICTURES = `
dart
rr..............
rrrr............
.rrryyywwwsssss-
rrrr............
rr..............

plane
......yyyyyyyyyyy.....
........s.....s.......
r.......s.www.s.......
rr......s.wwks......s.
rrrrrrrrrrrrrrrrrrrrs.
rwwrrrrrrrrrrrrrrrrrs.
.rrrrrrrrrrrrrrrrrr.s.
....yyyyyyyyyyyyy.....
........s...s.........
.......dsd.dsd........
........d...d.........

siren
.....rrrrrr.....
...rrrrrrrrrr...
..rrpprrrrrrrr..
..rpprrrrrrrrr..
..rprrrrrrrrrr..
..rrrrrrrrrrrr..
..rrrrrrrrrrrr..
.ssssssssssssss.
dddddddddddddddd

hat
..vvvvv..
..vvvvv..
..yyyyy..
vvvvvvvvv

duck
....yyyy....
...yywkyy...
...yyyyyooo.
...yyyyyoo..
....yyyy....
y..yyyyyyy..
yyyyoooyyyy.
.yyyyooyyyy.
..yyyyyyyy..

dragon
y...y.........
yy..yy........
.yggggggg.....
.gggwwgggg....
.gggwkggggggg.
gggggggggggkgg
ggggggggggggg.
.gggrrrrrrrr..
..ggwgwgwgwg..
...ggggggggg..

heart
.pp.pp.
ppppppp
ppppppp
.ppppp.
..ppp..
...p...

bull
ww..................ww
www................www
.www..nnnnnnnnnn..www.
..wwwnnnnnnnnnnnnwww..
...nnnnnnnnnnnnnnnn...
nnnnnwwknnnnnnkwwnnnnn
.nnn.nwknnnnnnkwn.nnn.
.....nnnnnnnnnnnn.....
......nnnnnnnnnn......
.....pppppppppppp.....
.....ppkkppppkkpp.....
.....pppppppppppp.....
......ppp.yy.ppp......
.........yyyy.........

chili
...gg...
..g.....
..ggg...
.rrrrr..
.rwrrr..
.rwrrr..
.rrrrr..
.rrrrr..
..rrrr..
..rrrr..
...rrr..
....rr..
.....rr.

bun
....oooooooooo....
..oowoooooowoooo..
.oooooowooooooooo.
.oowoooooooowoooo.
oooooooooooooooooo

glass
s.........s
s.wwwwwww.s
swwwwwwwwws
.syyyyyyys.
.syywyyyys.
.syyyyywys.
..syywyys..
...sssss...
.....s.....
.....s.....
...sssss...

cat
o........o....
oo......oo....
oooooooooo....
owkoooowko....
owkoooowko..o.
ooooppoooo..oo
.oooooooo....o
..oooooooo..oo
..owwoooooooo.
..owwooooooo..
..oooooooooo..
..oo.oo.oo.o..

chute
......rrryyyrrr......
...rrrryyyyyyyrrrr...
.rrrrryyyyyyyyyrrrrr.
rrrrrryyyyyyyyyrrrrrr
rrrrrryyyyyyyyyrrrrrr
s....s....s....s....s
.s...s....s....s...s.
..s...s...s...s...s..
...s..s...s...s..s...
....s..s..s..s..s....
.....s.s..s..s.s.....
......sss.s.sss......

rocket
....r....
...rrr...
...www...
..wwwww..
..wbbbw..
..wbsbw..
..wbbbw..
..wwwww..
..wwwww..
.rwwwwwr.
rrwwwwwrr
rr.ddd.rr
r.......r

bird
o....................o
oo..................oo
ooy................yoo
.ooy......yy......yoo.
.oooy....ywky....yooo.
..oooy...yyyoo..yooo..
...oooyyyyyyyyyyooo...
....ooooyyyyyyoooo....
......oooyyyyooo......
........oyyyo.........
.......r.r.r.r........
......r..r..r.r.......

car
......bbbbbbb.......
.....bwwbwwwwb......
....bwwwbwwwwwb.....
.bbbbbbbbbbbbbbbbb..
bbbbbbbbbbbbbbbbbbby
rbbbbbbbbbbbbbbbbbbb
.bbddbbbbbbbbbddbbb.
..dssd.......dssd...
...dd.........dd....

snail
....nnnn.......
...nyyyyn...g.g
..nynnnnyn..g.g
..nynyynyn..ggg
..nynnyyyn.gwkg
...nyyyyn.ggggg
.ggggggggggggg.
gggggggggggg...

egg
...wwwwww....
.wwwwwwwwww..
wwwwyyyywwww.
wwwyywyyywwww
wwwyyyyyywww.
.wwwyyyywwww.
..wwwwwwww...

cup
bbbbbbbbb...
bwbbbbbbbbb.
bwbbbbbbb.bb
bwbbbbbbb.bb
bbbbbbbbbbb.
.bbbbbbb....
..bbbbb.....

train
.gggggggg.........dd....
..gwwgwwg........ddd....
..gwwgwwg...yy...dd.....
..gwwgwwgggggggggggggg..
..gggggggggggggggggggggy
..ggggggggggggggggggggg.
..rrrrrrrrrrrrrrrrrrrrr.
...dssd..dssd..dssd.rrr.
....dd....dd....dd...rrr

flame
...r...
..rr...
..roo..
.rooor.
.royor.
.oyyyo.
.oywyo.
..yyy..
`;

const SPRITES = Object.fromEntries(
  PICTURES.trim()
    .split("\n\n")
    .map((block) => {
      const [name, ...rows] = block.split("\n");
      return [name, rows];
    })
);

const WIDE = 56;
const HIGH = 34;

// What a scene draws with. All places are large pixels from the upper left corner of the stage, and
// may have fractions: things move by single LEDs. `mirror` turns the whole scene around.
class Stage {
  constructor(tools, leds, { x, y, scale, shade, event, mirror }) {
    Object.assign(this, { ...tools, leds, x, y, scale, shade, event, mirror });
    this.count = Math.min(3, event.timesAll);
  }

  box(x, y, w, h, paint) {
    const { scale } = this;
    const left = Math.round((this.mirror ? WIDE - x - w : x) * scale);
    this.leds.fill(this.x + left, this.y + Math.round(y * scale), Math.max(1, Math.round(w * scale)), Math.max(1, Math.round(h * scale)), this.shade(paint));
  }

  // A picture; `flip` looks the other way, `turn` stands on its point, `swap` has other colors.
  put(name, x, y, { flip = false, turn = false, swap = {}, size = 1 } = {}) {
    const rows = SPRITES[name];
    rows.forEach((row, down) => {
      for (let from = 0; from < row.length; from += 1) {
        const paint = row[from];
        if (!PAINT[paint]) continue;
        let to = from + 1;
        while (row[to] === paint) to += 1;
        const right = flip ? row.length - to : from;
        const tone = swap[paint] ?? paint;
        if (turn) this.box(x + down * size, y + right * size, size, (to - from) * size, tone);
        else this.box(x + right * size, y + down * size, (to - from) * size, size, tone);
        from = to - 1;
      }
    });
  }

  disc(x, y, radius, paint, squeeze = 1) {
    for (let row = -Math.ceil(radius); row <= radius; row += 1) {
      const half = Math.sqrt(Math.max(0, radius ** 2 - row ** 2)) * squeeze;
      if (half > 0.3) this.box(x - half, y + row - 0.5, half * 2, 1, paint);
    }
  }

  // Words around a middle; `size` 1 is seven large pixels high.
  say(words, x, y, paint, size = 1) {
    const large = Math.max(1, Math.round(this.scale * size));
    const middle = this.x + Math.round((this.mirror ? WIDE - x : x) * this.scale);
    this.leds.text(words, middle - (this.widthOf(words, large) >> 1), this.y + Math.round(y * this.scale), this.shade(paint), large);
  }

  sparks(time, x, y, paint, seed = 1) {
    this.burst(this.leds, seed, this.x + (this.mirror ? WIDE - x : x) * this.scale, this.y + y * this.scale, time / 1000, this.shade(paint), 40, 26 * this.scale);
  }

  // Flames along the ground, `high` large pixels at most.
  fire(time, from, wide, high) {
    for (let column = 0; column < wide; column += 1) {
      const step = Math.floor(time / 90);
      const tall = high * (0.45 + 0.55 * this.chance(column * 3.1 + step * 7.7)) * (0.6 + 0.4 * Math.sin(column * 0.9 + time / 200));
      for (const [share, paint] of [[1, "r"], [0.68, "o"], [0.36, "y"]]) this.box(from + column, HIGH - tall * share, 1, tall * share, paint);
    }
  }

  stars(time, speed = 0, down = 0) {
    for (let star = 0; star < 14; star += 1) {
      const x = (((this.chance(star) * WIDE - (time / 1000) * speed * (1 + (star % 3))) % WIDE) + WIDE) % WIDE;
      const y = (this.chance(star + 40) * HIGH + (time / 1000) * down * (1 + (star % 3))) % HIGH;
      this.box(x, y, 0.4, 0.4, star % 3 ? "s" : "w");
    }
  }
}

// From 0 to 1 while the time goes from one moment to another.
const between = (time, from, to) => Math.min(1, Math.max(0, (time - from) / (to - from)));
// The height of a thing that hops, `high` at the most, once in `period`.
const hop = (time, period, high) => Math.abs(Math.sin((time / period) * Math.PI)) * high;
// How far a thing has fallen that comes from above and bounces once.
const drop = (time, from) => {
  const part = between(time, from, from + 380);
  return part < 0.6 ? (part / 0.6) ** 2 : 1 - Math.sin(((part - 0.6) / 0.4) * Math.PI) * 0.12;
};

// The scenes by the names of the tricks: `s` is the stage, `t` the time in milliseconds.
const SCENES = {
  three_doubles(s, t) {
    s.stars(t, 26);
    const x = 17 - (1 - s.ease(t / 600)) * 45 + between(t, 1900, 2400) ** 2 * 60;
    for (let puff = 0; puff < 9; puff += 1) s.disc(x - 3 - puff * 4, 17 + Math.sin(t / 260 - puff * 0.5) * 3, 1.6 - puff * 0.14, "s");
    s.put("plane", x, 11 + Math.sin(t / 260) * 3);
    if (Math.floor(t / 60) % 2) s.box(x + 21, 13 + Math.sin(t / 260) * 3, 1, 6, "w");
  },
  three_triples(s, t) {
    // The two beams of the light, as far as the stage goes.
    const turn = t / 420;
    for (let y = 0; y < HIGH; y += 1) {
      for (let x = 0; x < WIDE; x += 1) {
        const away = Math.abs(Math.sin(Math.atan2(y - 21, x - 28) - turn));
        if (away < 0.24 && Math.hypot(x - 28, y - 21) > 9) s.box(x, y, 1, 1, away < 0.12 ? "o" : "r");
      }
    }
    s.put("siren", 20, 16 - hop(t, 420, 1));
    for (const place of [0, 1, 2]) if (t > 350 + place * 350) s.say("T", 14 + place * 14, 3, "y");
  },
  three_twenties(s, t) {
    s.disc(28, 5, 4, "s");
    for (let glint = 0; glint < 10; glint += 1) if (s.chance(glint + Math.floor(t / 160)) > 0.5) s.box(24.5 + (glint % 5) * 1.6, 2 + Math.floor(glint / 5) * 3, 1, 1, "w");
    for (let ray = 0; ray < 8; ray += 1) for (let far = 7; far < 40; far += 3) s.box(28 + Math.cos(ray * 0.785 + t / 700) * far, 5 + Math.sin(ray * 0.785 + t / 700) * far, 1, 1, "rygbpvoy"[ray]);
    [9, 28, 47].forEach((x, place) => {
      const y = 21 - hop(t + place * 170, 340, 4);
      s.say("20", x, y, "opy"[place]);
      s.put("hat", x - 4.5, y - 5);
    });
  },
  three_of_a_kind(s, t) {
    s.box(0, 30, WIDE, 4, "b");
    for (let ripple = 0; ripple < 7; ripple += 1) s.box((((ripple * 9 - t / 60) % 63) + 63) % 63 - 4, 31 + (ripple % 2), 4, 0.5, "w");
    for (const place of [0, 1, 2]) s.put("duck", 40 - place * 16 - (1 - s.ease((t - place * 200) / 900)) * 70 + between(t, 2000, 2400) * 6, 21 + Math.sin(t / 150 + place) * 0.8);
  },
  shanghai_hand(s, t) {
    const x = (part) => 40 - (1 - s.ease(t / 900)) * 60 - part * 4.4;
    const y = (part) => 17 + Math.sin(t / 230 - part * 0.7) * 6;
    for (let part = 10; part > 0; part -= 1) {
      s.disc(x(part) + 4, y(part), 3.6 - part * 0.2, part % 2 ? "g" : "y");
      s.box(x(part) + 3.5, y(part) - 5 + part * 0.2, 1, 1.4, "r");
    }
    s.put("dragon", x(0) - 3, y(0) - 6);
    if (t > 1300) for (let puff = 0; puff < 6; puff += 1) s.disc(x(0) + 13 + puff * 1.3, y(0) + 1 + Math.sin(t / 60 + puff), Math.min(2.6, puff * 0.5 + 0.5), "yoorrr"[puff]);
  },
  tight_group(s, t) {
    const near = s.ease(t / 700);
    s.disc(28, 19, 10, "d");
    s.disc(28, 19, 7, "k");
    s.put("dart", -8 + near * 20, 16.5, { swap: { r: "b" } });
    s.put("dart", 48 - near * 20, 16.5, { flip: true, swap: { r: "g" } });
    s.put("dart", 25.5, -18 + near * 20, { turn: true });
    for (let heart = 0; heart < 6; heart += 1) {
      const up = (t - 800 - heart * 200) / 1000;
      if (up > 0) s.put("heart", 10 + heart * 6 + Math.sin(t / 200 + heart) * 2, 20 - up * 18, { swap: heart % 2 ? { p: "r" } : {} });
    }
  },
  both_bulls(s, t) {
    const rush = between(t, 1500, 1900);
    const size = 1.35 + rush * 0.4;
    const scrape = t < 1500 ? Math.round(Math.sin(t / 45)) * 0.4 : 0;
    s.put("bull", 28 - 11 * size + scrape, 17 - 8 * size + rush * 2, { size, swap: Math.floor(t / 400) % 2 ? { k: "r" } : {} });
    for (const side of [-1, 1]) for (let puff = 0; puff < 4; puff += 1) {
      const gone = ((t / 700 + puff / 4) % 1);
      s.disc(28 + side * (8 + gone * 18), 25 - gone * 3, 1 + gone * 2, gone > 0.6 ? "d" : "s");
    }
  },
  all_red(s, t) {
    s.fire(t, 0, WIDE, 19);
    [8, 24, 40].forEach((x, place) => s.put("chili", x, 11 - hop(t + place * 140, 420, 5) - (1 - drop(t, place * 160)) * 28, { flip: place === 1 }));
  },
  all_green(s, t) {
    s.box(19, 0, 18, 34, "d");
    s.box(20, 1, 16, 32, "k");
    [6.5, 17, 27.5].forEach((y, lamp) => {
      const lit = t > 350 + lamp * 420;
      s.disc(28, y, 4.4, lit ? "g" : "d");
      if (lit) s.disc(26.6, y - 1.4, 1.2, "w");
      const wave = (t - 350 - lamp * 420) / 500;
      if (wave > 0 && wave < 1.6) for (const side of [-1, 1]) for (const high of [-3, 0, 3]) s.box(28 + side * (12 + wave * 10), y + high, 1.5, 1.5, "g");
    });
  },
  sandwich(s, t) {
    // The second one of an evening has two layers, the third one is a tower.
    const layers = ["bottom", ...Array.from({ length: s.count }, () => ["meat", "cheese", "salad", "tomato"]).flat(), "bun"];
    const tall = { bottom: 3, meat: 3, cheese: 1, salad: 2, tomato: 1.5, bun: 5 };
    const scale = s.count === 1 ? 1.6 : s.count === 2 ? 1.15 : 0.86;
    let floor = 33;
    layers.forEach((layer, place) => {
      const high = tall[layer] * scale;
      floor -= high;
      const y = floor - (1 - drop(t, place * (1100 / layers.length))) * 40;
      const box = (from, wide, down, deep, paint) => s.box(28 + from * scale, y + down * scale, wide * scale, deep * scale, paint);
      if (layer === "bun") s.put("bun", 28 - 9 * scale, y, { size: scale });
      if (layer === "bottom") box(-9, 18, 0, 3, "o");
      if (layer === "meat") box(-9, 18, 0, 3, "n");
      if (layer === "tomato") box(-8, 16, 0, 1.5, "r");
      if (layer === "cheese") for (const [from, wide, deep] of [[-9.5, 19, 1], [-6, 3, 2.2], [3, 4, 2.6]]) box(from, wide, 0, deep, "y");
      if (layer === "salad") for (let leaf = 0; leaf < 7; leaf += 1) box(-10 + leaf * 2.9, 2.6, leaf % 2 ? 0.5 : 0, 1.6, "g");
    });
  },
  upstairs(s, t) {
    const step = Math.min(3, Math.floor(t / 480));
    for (let stair = 0; stair < 4; stair += 1) s.box(6 + stair * 12, 28 - stair * 6, 12, 34, stair <= step && t > 200 ? "yogb"[stair] : "d");
    const part = step < 3 ? (t % 480) / 480 : 0;
    s.put("dart", 9.5 + (step + part) * 12, 12 - (step + part) * 6 - Math.sin(part * Math.PI) * 5, { turn: true });
    if (t > 1500) s.sparks(t - 1500, 48, 6, "y");
  },
  slide(s, t) {
    const gone = between(t, 300, 1500) ** 1.6;
    for (let x = 0; x < 44; x += 1) s.box(6 + x, 9 + x * 0.5, 1, 2, x % 8 < 4 ? "y" : "r");
    for (const x of [7, 13]) s.box(x, 9, 1, 25, "b");
    for (let rung = 0; rung < 6; rung += 1) s.box(7, 13 + rung * 4, 7, 1, "b");
    s.put("dart", 4 + gone * 34, 2 + gone * 17);
    if (t > 1500) for (let drop = 0; drop < 3; drop += 1) s.sparks(t - 1500, 48, 31, "b", drop + 3);
  },
  rescue(s, t) {
    s.stars(t, 40);
    const [x, y] = [14 - (1 - s.ease(t / 500)) * 60 + between(t, 1900, 2400) ** 2 * 60, 12 + Math.sin(t / 200) * 1.5];
    for (let fold = 0; fold < 13; fold += 1) s.box(x + 9 - fold, y + 1 + Math.sin(t / 70 - fold * 0.6) * fold * 0.22, 1, 7 + fold * 0.2, "r");
    s.put("dart", x, y, { size: 1.8, swap: { r: "b" } });
    for (let line = 0; line < 5; line += 1) s.box((s.chance(line) * 80 - t / 7) % 80 + 20 * (line % 2), 4 + line * 6, 9, 0.6, "s");
  },
  repdigit(s, t) {
    const near = s.ease(between(t, 100, 650)) - Math.sin(between(t, 650, 1000) * Math.PI) * 0.12;
    const lift = Math.sin(near * 1.5) * 2;
    s.put("glass", -2 + near * 14, 17 - lift, { size: 1.4 });
    s.put("glass", 42 - near * 13.5, 17 - lift, { size: 1.4, flip: true, swap: { y: "p" } });
    if (t > 620) {
      s.sparks(t - 620, 28, 18, "y");
      s.say(String(s.event.value ?? ""), 28, 1 + (1 - s.ease((t - 620) / 300)) * 8, "w", 1.5);
    }
  },
  ton(s, t) {
    const turn = t < 1500 ? Math.cos((1 - s.ease(t / 1500)) * 10) : 1;
    const y = 17 - (1 - drop(t, 0)) * 30;
    s.disc(28, y, 15.5, "o", Math.abs(turn));
    s.disc(28, y, 13.5, "y", Math.abs(turn));
    if (Math.abs(turn) > 0.72) s.say("100", 28, y - 4.5, "n", 1.25);
    if (t > 1450) s.sparks(t - 1450, 28, y, "w");
  },
  echo(s, t) {
    [[0, 34, 2], [16, 24, 1.4], [35, 18, 1]].forEach(([x, wide, paint]) => {
      for (let row = 0; row < wide * 0.6; row += 1) s.box(x + wide / 2 - row * 0.83, HIGH - wide * 0.6 + row, row * 1.66 + 1, 1, row < 3 ? "w" : paint === 2 ? "b" : paint === 1 ? "d" : "v");
    });
    const value = String(s.event.value ?? "ECHO");
    [[10, 16, 1.7, "y"], [31, 8, 1.1, "o"], [48, 2, 0.6, "s"]].forEach(([x, y, size, paint], place) => {
      if (t > 150 + place * 450) s.say(value, x, y - s.ease((t - 150 - place * 450) / 500) * 3, paint, size);
    });
  },
  copycat(s, t) {
    // The second cat does what the first one did, a moment later.
    const jump = (time) => (time > 300 ? hop(time - 300, 700, 6) : 0);
    s.put("cat", 5, 9 - jump(t), { size: 1.8 });
    s.put("cat", 28, 9 - jump(t - 350), { size: 1.8, flip: true, swap: { o: "s", p: "r" } });
    s.box(0, 31, WIDE, 0.6, "d");
  },
  landing(s, t) {
    for (const [size, paint] of [[4, "r"], [2.8, "w"], [1.5, "r"]]) s.disc(28, 30, size, paint, 5);
    const down = s.ease(between(t, 0, 1600));
    const sway = Math.sin(t / 300) * 4 * (1 - down);
    s.put("chute", 17.5 + sway, -26 + down * 28);
    s.put("dart", 25.5 + sway, -14 + down * 28, { turn: true });
    if (t > 1300) s.say(String(s.event.value ?? ""), 8, 13, "y", 1.2);
  },
  best_so_far(s, t) {
    const up = between(t, 500, 2300) ** 2;
    s.stars(t, 0, 6 + up * 60);
    const y = 8 + (t < 500 ? Math.sin(t / 30) * 0.4 : 0) - up * 10;
    for (let puff = 0; puff < 9; puff += 1) s.disc(28 + (s.chance(puff + Math.floor(t / 80)) - 0.5) * (4 + puff * 2.4), y + 24 + puff * 1.4, 1.2 + puff * 0.35, puff < 3 ? "y" : puff < 5 ? "o" : "d");
    s.put("rocket", 21.3, y - 1, { size: 1.5 });
  },
  phoenix(s, t) {
    s.fire(t, 6, 44, 15 - between(t, 1200, 2200) * 6);
    const up = s.ease(between(t, 300, 1500));
    const beat = Math.sin(t / 120);
    s.put("bird", 28 - 14, 26 - up * 24 + beat * 1.4, { size: 1.27 });
  },
  overtake(s, t) {
    s.box(0, 24, WIDE, 10, "d");
    for (let mark = 0; mark < 5; mark += 1) s.box((((mark * 14 - t / 14) % 70) + 70) % 70 - 9, 28.5, 8, 1, "w");
    s.put("snail", 26 - t / 260, 17);
    s.put("car", -34 + s.ease(between(t, 200, 2300)) * 72, 21 + Math.sin(t / 60) * 0.3, { size: 1.25 });
  },
  long_night(s, t) {
    s.stars(t);
    s.disc(47, 7, 5, "y");
    s.disc(45, 6, 4.6, "k");
    s.box(22, 17, 12, 17, "w");
    s.box(22, 17, 2.4, 9 + Math.sin(t / 900), "s");
    s.box(31, 17, 3, 5, "s");
    s.box(27.6, 14.5, 0.9, 3, "d");
    s.put("flame", 28 - 5 + Math.sin(t / 130) * 0.8, 3 + Math.sin(t / 90) * 0.5, { size: 1.5 });
  },
  cheer_up(s, t) {
    const up = s.ease(between(t, 100, 1300));
    const y = 38 - up * 21;
    for (let ray = 0; ray < 12; ray += 1) for (let far = 12; far < 16 + (ray % 2) * 2; far += 1) s.box(28 + Math.cos(ray * 0.5236 + t / 1500) * far - 0.5, y + Math.sin(ray * 0.5236 + t / 1500) * far - 0.5, 1.4, 1.4, "o");
    s.disc(28, y, 10, "y");
    const wink = t > 1600 && t < 1850;
    s.box(24, y - 3, 1.6, 2.6, "k");
    s.box(30.6, y - (wink ? 1.6 : 3), 1.6, wink ? 0.8 : 2.6, "k");
    for (let place = 0; place < 9; place += 1) s.box(24 + place * 0.9, y + 2 + Math.sin((place / 8) * Math.PI) * 2.4, 1, 1, "r");
    for (const [x, wide] of [[4, -1], [36, 1]]) for (const [dx, dy, r] of [[4, 0, 3], [8, -1.6, 4], [12, 0, 3]]) s.disc(x + dx + wide * up * 12, 26 + dy, r, "s");
    s.box(0, 32, WIDE, 2, "g");
  },
  three_misses(s, t) {
    s.disc(38, 17, 9, "r");
    s.disc(38, 17, 6.4, "w");
    s.disc(38, 17, 3.6, "r");
    s.box(36, 26, 1, 8, "d");
    s.box(40, 26, 1, 8, "d");
    // Each time that it comes, the wind is stronger.
    for (let gust = 0; gust < 4 * s.count; gust += 1) s.box((((s.chance(gust) * 90 + (t / 1000) * (30 + 20 * s.count)) % 80) + 80) % 80 - 12, 2 + ((gust * 7.3) % 31), 6 + s.chance(gust + 9) * 8, 0.6, "s");
    [[1, 200], [28.5, 600], [4.5, 1000]].forEach(([y, from], place) => s.put("dart", -20 + between(t, from, from + 900) * 90, y + Math.sin(t / 90) * 0.6, { swap: { r: "gbv"[place] } }));
  },
  breakfast(s, t) {
    s.disc(22, 25, 8, "s", 2.7);
    s.disc(22, 24, 7, "w", 2.7);
    // The second one of an evening has two eggs, the third one a whole buffet.
    const eggs = [[[17, 17]], [[10, 17], [25, 19]], [[6, 16], [17, 21], [28, 16]]][s.count - 1];
    eggs.forEach(([x, y], place) => s.put("egg", x, y - (1 - drop(t, place * 220)) * 34, { swap: { w: "y", y: "o" } }));
    s.put("cup", 44, 14);
    for (let steam = 0; steam < 8; steam += 1) s.box(47 + Math.sin(t / 220 + steam * 0.8) * 1.6, 12 - steam * 1.4, 1, 1, "s");
  },
  crash(s, t) {
    const [gone, swing] = [between(t, 500, 2200), t < 500 ? 0 : 1];
    const [x, y] = [28 + Math.sin(t / 170) * 19 * swing * (1 - gone * 0.4), 13 + Math.cos(t / 110) * 8 * swing + gone * 17];
    const size = 9.5 * (1 - gone) ** 0.7 + 1.2;
    for (let puff = 1; puff < 6; puff += 1) if (swing && gone < 1) s.disc(28 + Math.sin((t - puff * 55) / 170) * 19 * (1 - gone * 0.4), 13 + Math.cos((t - puff * 55) / 110) * 8 + gone * 17, 1.6 - puff * 0.2, "d");
    s.disc(x, y, size, "r");
    if (size > 4) s.disc(x - size * 0.35, y - size * 0.35, size * 0.22, "w");
    s.box(x - 1, y + size - 0.4, 2, 1.6, "o");
  },
  on_one(s, t) {
    s.box(0, 31, WIDE, 1, "s");
    for (let sleeper = 0; sleeper < 10; sleeper += 1) s.box(sleeper * 6 + 1, 32, 3, 1.4, "n");
    s.box(51, 23, 3, 8, "r");
    s.box(49, 24, 2, 3, "y");
    s.box(43, 4, 12, 11, "b");
    s.box(48.4, 15, 1.4, 9, "s");
    s.say("1", 49, 6, "w");
    const x = -26 + s.ease(between(t, 0, 1500)) * 43;
    s.put("train", x, 17.6 + (t < 1400 ? Math.sin(t / 50) * 0.3 : 0), { size: 1.36 });
    for (let puff = 0; puff < 6; puff += 1) {
      const old = ((t / 900 + puff / 6) % 1);
      s.disc(x + 25 - old * 16, 15 - old * 13, 1 + old * 2.4, old > 0.6 ? "d" : "s");
    }
  },
  hole_in_one(s, t) {
    s.box(0, 25, WIDE, 9, "g");
    s.disc(40, 28, 4.4, "k", 1.2);
    s.box(0, 25, WIDE, 1.4, "g");
    s.box(0, 31, WIDE, 3, "g");
    s.box(40, 4, 1, 25, "w");
    for (let place = 0; place < 11; place += 1) s.box(29 + place, 5 + Math.sin(t / 130 + place * 0.6) * 0.9, 1, 7, "r");
    const roll = s.ease(between(t, 100, 1200));
    if (t < 1200) s.disc(2 + roll * 38, 27 + Math.sin(roll * Math.PI * 3) * -3 * (1 - roll), 2, "w");
    else s.sparks(t - 1200, 40, 26, "y");
  },
  diet(s, t) {
    s.disc(28, 17, 16, "o");
    s.disc(28, 17, 14, "y");
    for (const [x, y] of [[21, 9], [19, 19], [24, 26], [33, 8], [38, 16], [33, 24]]) s.disc(x, y, 2.4, "r");
    for (const [x, y] of [[25, 14], [22, 24], [36, 11], [35, 20]]) s.box(x, y, 2, 1, "g");
    // One bite after the other takes the right half.
    const bites = Math.floor(between(t, 500, 1700) * 6);
    for (let bite = 0; bite < bites; bite += 1) s.disc(37 + (bite % 2) * 5, 1 + Math.floor(bite) * 6.4, 8, "k");
    if (bites === 6) s.box(29, 0, 27, HIGH, "k");
  },
  nine_lives(s, t) {
    const down = drop(t, 100);
    s.put("cat", 28 - 12, 14 - (1 - down) * 40, { size: 1.6 });
    s.box(0, 33, WIDE, 0.6, "d");
    for (let life = 0; life < 9; life += 1) s.put("heart", 3 + life * 5.7, 2 + Math.sin(t / 200 + life) * 0.7, { size: 0.7, swap: { p: life === 0 ? (t > 900 ? "r" : "p") : "d" } });
    if (t > 900) s.sparks(t - 900, 5, 4, "r");
  },
};

// What each of them sounds like, by its name, as TUNES in homedarts-pixel-parts.js. "gold" is for every one that comes in gold.
const run = (tones, long) => tones.map((tone) => [tone, tone, long]);
const again = (times, ...tones) => Array.from({ length: times }, () => tones).flat();
const TUNES = {
  gold: [...run([659, 0, 784, 659, 0, 988], 0.09), [1175, 1175, 0.3], ...run([1175, 1480, 1760, 2349], 0.08), [2349, 2349, 0.5]],
  three_doubles: again(3, [84, 120, 0.4], [120, 84, 0.4]),
  three_triples: again(3, [587, 880, 0.24], [880, 587, 0.24]),
  three_twenties: run([523, 0, 622, 659, 0, 523, 880, 0, 784, 0, 1047, 1047], 0.11),
  three_of_a_kind: again(3, [430, 290, 0.08], [0, 0, 0.05], [430, 290, 0.08], [0, 0, 0.2]),
  shanghai_hand: [...run([587, 659, 784, 880, 1175, 880, 784], 0.1), [0, 0, 0.3], ["~", 700, 0.6]],
  tight_group: [...run([392, 494, 587], 0.12), [784, 988, 0.4]],
  both_bulls: [...again(3, ["~", 260, 0.12], [0, 0, 0.18]), [130, 60, 0.5]],
  all_red: [["~", 2600, 0.7], [280, 980, 0.3], [0, 0, 0.04], [980, 980, 0.12]],
  all_green: [[0, 0, 0.35], [494, 494, 0.1], [0, 0, 0.32], [622, 622, 0.1], [0, 0, 0.32], [740, 740, 0.35]],
  sandwich: [...again(6, [250, 170, 0.06], [0, 0, 0.12]), [740, 740, 0.08], [988, 988, 0.2]],
  upstairs: [392, 494, 587, 784].flatMap((tone) => [[tone, tone * 1.06, 0.1], [0, 0, 0.38]]),
  slide: [[0, 0, 0.3], [1500, 280, 1.1], ["~", 1600, 0.35]],
  rescue: [[260, 1100, 0.35], ...run([740, 0, 740, 988, 1245], 0.09), [1480, 1480, 0.3]],
  repdigit: [[0, 0, 0.62], [2217, 2217, 0.04], [2794, 2794, 0.3], [2217, 2217, 0.2]],
  ton: [...again(5, [1175, 1100, 0.04], [0, 0, 0.18]), [1175, 1175, 0.06], [1568, 1568, 0.06], [2349, 2349, 0.35]],
  echo: [[784, 784, 0.16], [0, 0, 0.3], [698, 698, 0.12], [0, 0, 0.34], [622, 622, 0.08]],
  copycat: again(2, [680, 1080, 0.14], [1080, 620, 0.2], [0, 0, 0.12]),
  landing: [[1500, 420, 1.45], [196, 196, 0.12], [0, 0, 0.05], [784, 784, 0.2]],
  best_so_far: [["~", 380, 0.5], [140, 1700, 1.3]],
  phoenix: [["~", 900, 0.4], [220, 880, 0.6], ...run([880, 1109, 1319, 1760], 0.09)],
  overtake: [[415, 415, 0.14], [0, 0, 0.07], [415, 415, 0.24], [150, 430, 0.6], [430, 210, 0.5]],
  long_night: run([1047, 784, 880, 659, 698, 523], 0.2),
  cheer_up: [...run([392, 440, 523, 587], 0.13), [784, 784, 0.4]],
  three_misses: again(3, ["~", 3200, 0.28], [0, 0, 0.12]),
  breakfast: [[250, 170, 0.06], ["~", 3600, 0.7], [1661, 1661, 0.05], [2093, 2093, 0.25]],
  crash: [[0, 0, 0.45], [620, 130, 1.4], [90, 60, 0.25]],
  on_one: [...again(5, ["~", 800, 0.12], [0, 0, 0.12]), [831, 831, 0.12], [0, 0, 0.05], [831, 831, 0.35]],
  hole_in_one: [...again(4, [700, 640, 0.04], [0, 0, 0.24]), [520, 180, 0.14], ...run([587, 740, 880, 1175], 0.09)],
  diet: [[0, 0, 0.45], ...again(6, ["~", 620, 0.09], [0, 0, 0.11]), [330, 180, 0.3]],
  nine_lives: [[1300, 260, 0.35], [0, 0, 0.1], [680, 1080, 0.14], [1080, 700, 0.25]],
};

// `tools` is what the skin draws with: the glyphs, the sparks, and the colors.
export function tricksWith(tools) {
  const { color, mix, WHITE, GLASS, inside, shout, burst, ease } = tools;
  const paints = Object.fromEntries(Object.entries(PAINT).map(([letter, hex]) => [letter, color(hex)]));
  const bright = (tone) => (0.3 * (tone & 255) + 0.59 * ((tone >> 8) & 255) + 0.11 * ((tone >> 16) & 255)) / 255;

  // A wall of one color, and a trick in gold, have only lighter and darker for a picture.
  const shadeOf = (pal, main) => (paint) => {
    const tone = paints[paint];
    if (paint === "k") return pal.off;
    if (!main) return pal.lit(tone);
    const light = bright(tone);
    return light < 0.62 ? mix(pal.off, main, 0.25 + light) : mix(main, WHITE, (light - 0.62) * 1.5);
  };

  // How large the sign for a trick is: both ends of the scoreboard stay free, or on a phone held
  // upright what is above and below it, but not in gold.
  function signOf({ width, height }, golden) {
    const [w, h] = golden ? [width, height] : [Math.min(width, Math.max(124, Math.round(width * 0.84))), Math.min(height, Math.round(width * 0.86))];
    return { x: (width - w) >> 1, y: (height - h) >> 1, w, h };
  }

  return {
    names: Object.keys(SCENES),
    tunes: TUNES,
    signOf,
    has: (name) => Object.hasOwn(SCENES, name),
    // Draws a trick as it is after `time` milliseconds, with its title below the stage.
    draw(leds, time, { event, title, pal }) {
      const { golden } = event;
      const gold = color("#ffb52e");
      const at = signOf(leds, golden);
      const main = golden ? pal.lit(gold) : pal.one ? pal.main : null;
      const frame = main ?? pal.lit(color({ cheer: "#ffd23a", funny: "#2fc6ff", fail: "#ff86cc" }[event.mood] ?? "#ffd23a"));
      leds.fill(at.x, at.y, at.w, at.h, pal.off);
      const words = Math.max(9, Math.round(at.h * 0.28));
      const scale = Math.max(1, Math.floor(Math.min((at.w - 8) / WIDE, (at.h - words - 10) / HIGH)));
      const stage = { x: at.x + ((at.w - WIDE * scale) >> 1), y: at.y + 4 + ((at.h - words - 10 - HIGH * scale) >> 1), w: WIDE * scale, h: HIGH * scale };
      leds.window(stage);
      SCENES[event.trick](new Stage(tools, leds, { ...stage, scale, event, shade: shadeOf(pal, main), mirror: event.dice >= 0.5 }), time);
      leds.window(at);
      if (golden) for (let bang = 0; bang < 9; bang += 1) burst(leds, bang * 31, at.x + at.w * tools.chance(bang), at.y + at.h * tools.chance(bang + 20) * 0.7, (time - 300 - bang * 330) / 1000, bang % 2 ? WHITE : frame, 60, at.w * 0.3);
      shout(leds, title, { x: at.x + 4, y: at.y + at.h - words - 4, w: at.w - 8, h: words }, time < 200 ? mix(frame, GLASS, 0.5) : frame, 3);
      leds.open();
      for (const edge of golden ? [0, 1] : [0]) leds.around(inside(at, edge), (place) => (Math.floor((place + time / 45) / 4) % 2 ? frame : pal.faint));
    },
    // The part of the wall that shows, in LEDs: the sign opens from its middle, and closes again.
    part(leds, time, ms, golden) {
      const { x, y, w, h } = signOf(leds, golden);
      const open = Math.min(ease(time / 220), ease((ms - time) / 160));
      const shut = Math.floor((h * (1 - open)) / 2);
      return { x, y: y + shut, w, h: h - 2 * shut };
    },
  };
}
