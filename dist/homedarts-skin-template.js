/// <reference path="../homedarts-skin.d.ts" />
// Your skin. Change one thing, save, and look at it. Nothing here has to stay as it is.

// The color of each player, one after the other. Take your own!
const COLORS = ["#ffd23f", "#5cd6ff", "#ff8ac4", "#7ee787", "#ffa657", "#c9a7ff", "#ff9a8a", "#d4e157"];

// A surprise after the third dart. Add one: what should come for three darts in the 20?
const surprise = (darts, visit) => {
  const all = (letter) => darts.length === 3 && darts.every((dart) => dart.bed?.startsWith(letter));
  if (all("T")) return "🚀"; // three trebles
  if (all("D")) return "🎩"; // three doubles
  if (all("M")) return "🙈"; // three misses
  if (visit.done && visit.points === 26) return "🥱"; // 20, 5 and 1: everybody knows that one
  return "";
};

// The name, in Killer with the double that the others hunt, and behind it the sets and legs won.
const title = (side, match) => [
  side.number && `D${side.number}`,
  side.name,
  match?.setsToWin > 1 && "★".repeat(side.sets),
  match?.legsToWin > 1 && "●".repeat(side.legs),
];

// How it looks, in CSS. Each player has a room, and 1cqw and 1cqh are a hundredth of its width and
// height: so everything fits, with two players on a TV and with eight on a phone.
const styles = `
  .wall { height: 100%; display: grid; gap: 2cqmin; grid-template-columns: repeat(var(--columns), minmax(0, 1fr)); grid-auto-rows: minmax(0, 1fr); }
  .side {
    container-type: size; position: relative; overflow: hidden; border-radius: 3cqmin; background: #1d2230; transition: background .3s, color .3s;
    display: flex; flex-direction: column; align-items: center; justify-content: space-evenly; text-align: center; line-height: 1.1;
  }
  .side.up { background: var(--color); color: #10131c; }
  .side.out { opacity: .5; }
  .side.bust { animation: shake .4s; }
  .name { font-size: min(14cqh, 12cqw); max-width: 90%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .score { font-size: min(48cqh, 36cqw); line-height: 1; font-weight: 800; color: var(--color); animation: pop .3s; }
  .up .score { color: inherit; }
  .cricket .score, .killer .score { font-size: min(32cqh, 27cqw); }
  .marks { font-size: min(9cqh, 8cqw); max-width: 90%; display: flex; flex-wrap: wrap; justify-content: center; gap: .1em 1em; }
  .marks .dead { opacity: .4; }
  .note { font-size: min(13cqh, 12cqw); max-width: 94%; min-height: 1.1em; }
  .surprise { position: absolute; right: 3cqw; top: 4cqh; font-size: min(26cqh, 18cqw); animation: jump 1.2s; }
  @keyframes shake { 25%, 75% { transform: translateX(-3%); } 50% { transform: translateX(3%); } }
  @keyframes pop { from { transform: scale(1.4); } }
  @keyframes jump { from { transform: translateY(110cqh) rotate(-1turn); } 50%, 75% { transform: translate(-32cqw, 25cqh) scale(2.6); } }
`;

// What HomeDarts gets from this file. `colors` are those of everything around your picture.
(window.homedartsSkins ??= []).push({
  id: "skin-template",
  name: "Skin Template",
  version: "1.0.0",
  api: 1,
  issues: "https://github.com/Dennis-Otto/homedarts-skin-template/issues",
  colors: { background: "#10131c", text: "#ffffff", muted: "#aab2c5", line: "#3a4256", accent: "#ffd23f", tile: "#1d2230" },
  styles,
  scenes: {
    // The picture of the running game: HTML that is made again after each dart. An element that is
    // the same stays, so its colors can fade. One with another `data-key` is new, and moves again.
    game({ game, match, darts, visit, room }, ui) {
      const many = game.sides.length > 4;
      const columns = room.width < room.height ? (many ? 2 : 1) : many ? Math.ceil(game.sides.length / 2) : game.sides.length;
      // What to do now, such as T20 T19 D12 or Bust. HomeDarts 2.13 has only the target in training.
      const words = game.shortNote || (game.target ? ui.target(game.target) : "");
      const player = (side, index) => ui.html`
        <div class="side ${side.up && "up"} ${side.up && visit.bust && "bust"} ${side.out && "out"}" style="--color: ${COLORS[index]}" data-key=${side.key}>
          <div class="name">${title(side, match).filter(Boolean).join(" ")}</div>
          <div class="score" data-key="score ${side.score}">${game.kind === "killer" ? "♥".repeat(side.score) : (side.score ?? "–")}</div>
          ${game.mode === "cricket" && marks(game.rows, side)}
          <div class="note">${(side.up || game.over) && words}</div>
          <div class="surprise" data-key="surprise ${visit.id} ${darts.length}">${side.won ? "🏆" : side.up && surprise(darts, visit)}</div>
        </div>`;
      // Cricket has marks as well: three of them close a number.
      const mark = (row, count) => ui.html`<span class=${row.dead && "dead"}>${row.name} ${["·", "/", "X", "Ⓧ"][count]}</span>`;
      const marks = (rows, side) => ui.html`<div class="marks">${rows.map((row, index) => mark(row, side.marks[index]))}</div>`;
      return ui.html`<div class="wall ${game.mode} ${game.kind}" style="--columns: ${columns}">${game.sides.map(player)}</div>`;
    },
  },
});
