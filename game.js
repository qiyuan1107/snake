import { SnakeGame } from "./logic.js";

const canvas = document.querySelector("#game");
const scoreEl = document.querySelector("#score");
const statusEl = document.querySelector("#status");
const restartBtn = document.querySelector("#restart");
const pauseBtn = document.querySelector("#pause");
const controlButtons = document.querySelectorAll("[data-dir]");

const game = new SnakeGame({ cols: 20, rows: 20, initialLength: 3 });

const cellSize = 18;
const gap = 2;
canvas.width = game.config.cols * (cellSize + gap) + gap;
canvas.height = game.config.rows * (cellSize + gap) + gap;
const ctx = canvas.getContext("2d");

let running = true;
let lastTick = 0;
const tickRate = 110; // ms

function drawGrid() {
  ctx.fillStyle = "#0b0b0b";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#1b1b1b";
  for (let y = 0; y < game.config.rows; y += 1) {
    for (let x = 0; x < game.config.cols; x += 1) {
      const px = gap + x * (cellSize + gap);
      const py = gap + y * (cellSize + gap);
      ctx.fillRect(px, py, cellSize, cellSize);
    }
  }
}

function drawSnake() {
  ctx.fillStyle = "#62d26f";
  for (const segment of game.snake) {
    const px = gap + segment.x * (cellSize + gap);
    const py = gap + segment.y * (cellSize + gap);
    ctx.fillRect(px, py, cellSize, cellSize);
  }
}

function drawFood() {
  if (!game.food) return;
  ctx.fillStyle = "#ff6b6b";
  const px = gap + game.food.x * (cellSize + gap);
  const py = gap + game.food.y * (cellSize + gap);
  ctx.fillRect(px, py, cellSize, cellSize);
}

function updateUI() {
  scoreEl.textContent = String(game.score);
  statusEl.textContent = game.gameOver
    ? "Game over. Press Restart."
    : running
      ? "Playing"
      : "Paused";
}

function render() {
  drawGrid();
  drawFood();
  drawSnake();
  updateUI();
}

function tick(timestamp) {
  if (running && timestamp - lastTick >= tickRate) {
    game.tick();
    lastTick = timestamp;
  }
  render();
  requestAnimationFrame(tick);
}

function handleKey(event) {
  const key = event.key.toLowerCase();
  if (key === "arrowup" || key === "w") game.setDirection({ x: 0, y: -1 });
  if (key === "arrowdown" || key === "s") game.setDirection({ x: 0, y: 1 });
  if (key === "arrowleft" || key === "a") game.setDirection({ x: -1, y: 0 });
  if (key === "arrowright" || key === "d") game.setDirection({ x: 1, y: 0 });
  if (key === " ") {
    running = !running;
  }
}

function restart() {
  game.reset();
  running = true;
  lastTick = 0;
  render();
}

function togglePause() {
  running = !running;
  updateUI();
}

document.addEventListener("keydown", handleKey);
restartBtn.addEventListener("click", restart);
pauseBtn.addEventListener("click", togglePause);
controlButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const dir = button.dataset.dir;
    if (dir === "up") game.setDirection({ x: 0, y: -1 });
    if (dir === "down") game.setDirection({ x: 0, y: 1 });
    if (dir === "left") game.setDirection({ x: -1, y: 0 });
    if (dir === "right") game.setDirection({ x: 1, y: 0 });
  });
});

render();
requestAnimationFrame(tick);
