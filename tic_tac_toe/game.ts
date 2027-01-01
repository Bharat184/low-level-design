export class Player {
  readonly name: string;
  readonly symbol: string;

  constructor(name: string, symbol: string) {
    this.name = name.trim();
    this.symbol = symbol.trim();
    if (!this.name) throw new Error("Enter a non-empty name.");
    if ([...this.symbol].length !== 1 || this.symbol === "-") {
      throw new Error("Choose one character other than '-'.");
    }
    Object.freeze(this);
  }
}

// Rules and renderers can inspect cells, but only the game should place marks.
export interface BoardView {
  readonly size: number;
  getCell(row: number, column: number): Player | null;
}

class Board implements BoardView {
  readonly size: number;
  private readonly cells: (Player | null)[][];
  private moves = 0;

  constructor(size: number) {
    if (!Number.isInteger(size) || size < 1) {
      throw new Error("Board size must be a positive integer.");
    }
    this.size = size;
    this.cells = Array.from({ length: size }, () => Array(size).fill(null));
  }

  getCell(row: number, column: number): Player | null {
    if (!Number.isInteger(row) || !Number.isInteger(column) ||
        row < 0 || row >= this.size || column < 0 || column >= this.size) {
      throw new Error(`Enter a row and column from 0 to ${this.size - 1}.`);
    }
    return this.cells[row][column];
  }

  place(row: number, column: number, player: Player): void {
    if (this.getCell(row, column) !== null) {
      throw new Error("Cell already occupied.");
    }
    this.cells[row][column] = player;
    this.moves++;
  }

  get full(): boolean {
    return this.moves === this.size * this.size;
  }
}

export type WinRule = (board: BoardView, row: number, column: number) => boolean;

// Only lines passing through the last move can have become complete.
export const completeLine: WinRule = (board, row, column) => {
  const player = board.getCell(row, column);
  if (player === null) return false;

  const matches = (cellAt: (i: number) => Player | null): boolean => {
    for (let i = 0; i < board.size; i++) {
      if (cellAt(i) !== player) return false;
    }
    return true;
  };

  return matches(i => board.getCell(row, i)) ||
    matches(i => board.getCell(i, column)) ||
    (row === column && matches(i => board.getCell(i, i))) ||
    (row + column === board.size - 1 && matches(i => board.getCell(i, board.size - 1 - i)));
};

export type GameState =
  | { readonly status: "playing"; readonly currentPlayer: Player }
  | { readonly status: "won"; readonly winner: Player }
  | { readonly status: "draw" };

export class Game {
  private readonly grid: Board;
  private readonly first: Player;
  private readonly second: Player;
  private readonly hasWon: WinRule;
  private current: GameState;

  constructor(first: Player, second: Player, size = 3, hasWon: WinRule = completeLine) {
    if (first.symbol === second.symbol) {
      throw new Error("Players must choose different symbols.");
    }
    this.first = first;
    this.second = second;
    this.grid = new Board(size);
    this.hasWon = hasWon;
    this.current = { status: "playing", currentPlayer: first };
  }

  get board(): BoardView {
    return this.grid;
  }

  get state(): GameState {
    return this.current;
  }

  move(row: number, column: number): GameState {
    if (this.current.status !== "playing") throw new Error("Game is over.");

    const player = this.current.currentPlayer;
    this.grid.place(row, column, player);

    // A winning move can also fill the last empty cell.
    if (this.hasWon(this.board, row, column)) {
      this.current = { status: "won", winner: player };
    } else if (this.grid.full) {
      this.current = { status: "draw" };
    } else {
      const next = player === this.first ? this.second : this.first;
      this.current = { status: "playing", currentPlayer: next };
    }
    return this.current;
  }
}
