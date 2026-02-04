// Core snake game logic, deterministic and testable.
export const DEFAULT_CONFIG = {
  cols: 20,
  rows: 20,
  initialLength: 3,
};

export function makeRng(seed = Math.random) {
  if (typeof seed === "function") return seed;
  let state = seed >>> 0;
  return function rng() {
    // Simple LCG for deterministic tests.
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

export class SnakeGame {
  constructor(config = {}, rng = Math.random) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.rng = makeRng(rng);
    this.reset();
  }

  reset() {
    const { cols, rows, initialLength } = this.config;
    const startX = Math.floor(cols / 2);
    const startY = Math.floor(rows / 2);
    this.direction = { x: 1, y: 0 };
    this.pendingDirection = { x: 1, y: 0 };
    this.score = 0;
    this.gameOver = false;

    this.snake = [];
    for (let i = initialLength - 1; i >= 0; i -= 1) {
      this.snake.push({ x: startX - i, y: startY });
    }

    this.food = this.placeFood();
  }

  setDirection(dir) {
    if (this.gameOver) return;
    const next = { x: dir.x, y: dir.y };
    const current = this.direction;

    // Prevent reversing directly into itself.
    if (next.x === -current.x && next.y === -current.y) return;

    this.pendingDirection = next;
  }

  tick() {
    if (this.gameOver) return;

    this.direction = { ...this.pendingDirection };
    const head = this.snake[this.snake.length - 1];
    const next = { x: head.x + this.direction.x, y: head.y + this.direction.y };

    if (this.isOutOfBounds(next) || this.isSelfCollision(next)) {
      this.gameOver = true;
      return;
    }

    this.snake.push(next);

    if (next.x === this.food.x && next.y === this.food.y) {
      this.score += 1;
      this.food = this.placeFood();
      return;
    }

    this.snake.shift();
  }

  isOutOfBounds(pos) {
    const { cols, rows } = this.config;
    return pos.x < 0 || pos.y < 0 || pos.x >= cols || pos.y >= rows;
  }

  isSelfCollision(pos) {
    return this.snake.some((segment) => segment.x === pos.x && segment.y === pos.y);
  }

  placeFood() {
    const { cols, rows } = this.config;
    const total = cols * rows;
    if (this.snake.length >= total) {
      return null;
    }

    let attempts = 0;
    while (attempts < total * 2) {
      const x = Math.floor(this.rng() * cols);
      const y = Math.floor(this.rng() * rows);
      if (!this.snake.some((segment) => segment.x === x && segment.y === y)) {
        return { x, y };
      }
      attempts += 1;
    }

    // Fallback: deterministic scan for empty slot.
    for (let y = 0; y < rows; y += 1) {
      for (let x = 0; x < cols; x += 1) {
        if (!this.snake.some((segment) => segment.x === x && segment.y === y)) {
          return { x, y };
        }
      }
    }

    return null;
  }
}
