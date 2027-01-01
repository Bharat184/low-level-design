import assert from "node:assert/strict";
import { test } from "node:test";
import { Game, Player } from "./game.ts";

const x = new Player("Ana", "X");
const o = new Player("Ben", "O");

// Number the cells 0..8 in reading order to make move sequences easy to scan.
function play(...cells: number[]): Game {
  const game = new Game(x, o);
  for (const cell of cells) game.move(Math.floor(cell / 3), cell % 3);
  return game;
}

for (const [a, b, c] of [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
]) {
  test(`recognizes a win through ${a}, ${b}, ${c}`, () => {
    const [d, e] = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(i => ![a, b, c].includes(i));
    const game = play(a, d, b, e, c);
    assert.deepEqual(game.state, { status: "won", winner: x });
  });
}

test("second player can win and a finished game rejects moves", () => {
  const game = play(0, 2, 1, 5, 3, 8);
  assert.deepEqual(game.state, { status: "won", winner: o });
  assert.throws(() => game.move(2, 1), /over/);
  assert.equal(game.board.getCell(2, 1), null);
});

test("a win on the ninth move takes precedence over a draw", () => {
  const game = play(0, 2, 1, 3, 4, 5, 6, 7, 8);
  assert.deepEqual(game.state, { status: "won", winner: x });
});

test("a full board without a line is a draw", () => {
  const game = play(0, 1, 2, 4, 3, 5, 7, 6, 8);
  assert.deepEqual(game.state, { status: "draw" });
  assert.throws(() => game.move(0, 0), /over/);
});

test("invalid moves preserve the board and the current turn", () => {
  const game = new Game(x, o);
  assert.deepEqual(game.state, { status: "playing", currentPlayer: x });
  game.move(0, 0);
  assert.throws(() => game.move(0, 0), /occupied/);
  for (const n of [-1, 3, 0.5, NaN, Infinity]) {
    assert.throws(() => game.move(n, 1), /row and column/);
    assert.throws(() => game.move(1, n), /row and column/);
  }
  assert.deepEqual(game.state, { status: "playing", currentPlayer: o });
  assert.equal(game.board.getCell(0, 0), x);
  game.move(1, 1);
  assert.equal(game.board.getCell(1, 1), o);
});

test("rejects invalid players, duplicate symbols and invalid sizes", () => {
  assert.throws(() => new Player(" ", "X"), /name/);
  for (const symbol of ["", " ", "-", "XX"]) {
    assert.throws(() => new Player("Ana", symbol), /character/);
  }
  assert.throws(() => new Game(x, new Player("Ben", "X")), /different/);
  for (const size of [0, -1, 2.5]) assert.throws(() => new Game(x, o, size), /size/);
});

test("a larger board requires the entire line", () => {
  const game = new Game(x, o, 4);
  for (let column = 0; column < 3; column++) {
    game.move(3, column);
    game.move(0, column);
  }
  assert.equal(game.state.status, "playing");
  assert.deepEqual(game.move(3, 3), { status: "won", winner: x });
});

test("can supply a different winning rule", () => {
  const game = new Game(x, o, 3, (_, row, column) => row === 1 && column === 1);
  game.move(0, 0);
  assert.deepEqual(game.move(1, 1), { status: "won", winner: o });
});
