const COLS = 10;
const ROWS = 20;
const BLOCK_SIZE = 30;

const COLORS = {
  I: '#22d3ee',
  J: '#6366f1',
  L: '#f97316',
  O: '#eab308',
  S: '#22c55e',
  T: '#a855f7',
  Z: '#ef4444',
};

const SHAPES = {
  I: [
    [0, 0, 0, 0],
    [1, 1, 1, 1],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],
  J: [
    [1, 0, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  L: [
    [0, 0, 1],
    [1, 1, 1],
    [0, 0, 0],
  ],
  O: [
    [1, 1],
    [1, 1],
  ],
  S: [
    [0, 1, 1],
    [1, 1, 0],
    [0, 0, 0],
  ],
  T: [
    [0, 1, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  Z: [
    [1, 1, 0],
    [0, 1, 1],
    [0, 0, 0],
  ],
};

class Piece {
  constructor(type) {
    this.type = type;
    this.shape = SHAPES[type];
    this.color = COLORS[type];
    this.x = Math.floor(COLS / 2) - Math.ceil(this.shape[0].length / 2);
    this.y = -1;
  }

  rotate() {
    this.shape = this.shape[0].map((_, i) => this.shape.map(row => row[i]).reverse());
  }
}

class Tetris {
  constructor(canvas, nextCanvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.nextCanvas = nextCanvas;
    this.nextCtx = nextCanvas.getContext('2d');
    this.board = this.createBoard();
    this.score = 0;
    this.lines = 0;
    this.level = 1;
    this.dropInterval = 900;
    this.lastDropTime = 0;
    this.current = null;
    this.next = this.randomPiece();
    this.gameOver = false;
    this.paused = false;
    this.started = false;

    this.bestScore = Number(localStorage.getItem('tetris_best') || 0);
    this.updateStats();

    this.drawBoard();
    this.displayOverlay('Tetris', 'Press New Game to play');
    this.attachControls();
    requestAnimationFrame(this.loop.bind(this));
  }

  createBoard() {
    return Array.from({ length: ROWS }, () => Array(COLS).fill(null));
  }

  randomPiece() {
    const keys = Object.keys(SHAPES);
    const type = keys[Math.floor(Math.random() * keys.length)];
    return new Piece(type);
  }

  spawnPiece() {
    this.current = this.next;
    this.next = this.randomPiece();
    this.current.x = Math.floor(COLS / 2) - Math.ceil(this.current.shape[0].length / 2);
    this.current.y = -1;

    if (!this.isValidPosition(this.current, this.current.x, this.current.y)) {
      this.triggerGameOver();
    }

    this.drawNext();
  }

  triggerGameOver() {
    this.gameOver = true;
    this.paused = false;
    this.displayOverlay('Game Over', 'Press New Game to play again');
  }

  reset() {
    this.board = this.createBoard();
    this.score = 0;
    this.lines = 0;
    this.level = 1;
    this.dropInterval = 900;
    this.lastDropTime = 0;
    this.gameOver = false;
    this.paused = false;
    this.started = true;
    this.current = null;
    this.next = this.randomPiece();
    this.clearOverlay();
    this.updateStats();
    this.drawBoard();
    this.spawnPiece();
  }

  levelUp() {
    this.level += 1;
    this.dropInterval = Math.max(120, this.dropInterval - 80);
  }

  attachControls() {
    document.addEventListener('keydown', e => {
      if (!this.started || this.gameOver) return;

      if (e.code === 'ArrowLeft') {
        e.preventDefault();
        this.move(-1);
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        this.move(1);
      } else if (e.code === 'ArrowDown') {
        e.preventDefault();
        this.softDrop();
      } else if (e.code === 'ArrowUp') {
        e.preventDefault();
        this.rotate();
      } else if (e.code === 'Space') {
        e.preventDefault();
        this.hardDrop();
      } else if (e.code === 'KeyP') {
        e.preventDefault();
        this.togglePause();
      }
    });

    document.getElementById('startBtn')?.addEventListener('click', () => {
      this.reset();
    });

    document.getElementById('pauseBtn')?.addEventListener('click', () => {
      this.togglePause();
    });

    document.getElementById('instantDropBtn')?.addEventListener('click', () => {
      this.hardDrop();
    });

    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
      themeToggle.addEventListener('click', () => {
        const current = document.body.getAttribute('data-theme') || 'dark';
        const next = current === 'dark' ? 'light' : 'dark';
        document.body.setAttribute('data-theme', next);
        localStorage.setItem('tetris_theme', next);
      });
    }
  }

  togglePause() {
    if (this.gameOver) return;
    this.paused = !this.paused;
    const pauseBtn = document.getElementById('pauseBtn');
    if (pauseBtn) {
      pauseBtn.textContent = this.paused ? 'Resume' : 'Pause';
    }
    if (this.paused) {
      this.displayOverlay('Paused', 'Press Resume or P to continue');
    } else {
      this.clearOverlay();
    }
  }

  isValidPosition(piece, x, y) {
    for (let row = 0; row < piece.shape.length; row++) {
      for (let col = 0; col < piece.shape[row].length; col++) {
        if (!piece.shape[row][col]) continue;

        const boardX = x + col;
        const boardY = y + row;

        if (boardX < 0 || boardX >= COLS || boardY >= ROWS) {
          return false;
        }

        if (boardY >= 0 && this.board[boardY][boardX]) {
          return false;
        }
      }
    }
    return true;
  }

  move(dir) {
    const newX = this.current.x + dir;
    if (this.isValidPosition(this.current, newX, this.current.y)) {
      this.current.x = newX;
      this.drawBoard();
    }
  }

  softDrop() {
    const newY = this.current.y + 1;
    if (this.isValidPosition(this.current, this.current.x, newY)) {
      this.current.y = newY;
      this.score += 1;
      this.updateStats();
      this.drawBoard();
    } else {
      this.lockPiece();
    }
  }

  hardDrop() {
    let dropDistance = 0;
    while (this.isValidPosition(this.current, this.current.x, this.current.y + 1)) {
      this.current.y += 1;
      dropDistance++;
    }
    if (dropDistance > 0) {
      this.score += dropDistance * 2;
    }
    this.lockPiece();
  }

  rotate() {
    const originalShape = this.current.shape.map(row => [...row]);
    this.current.rotate();

    if (!this.isValidPosition(this.current, this.current.x, this.current.y)) {
      if (this.isValidPosition(this.current, this.current.x - 1, this.current.y)) {
        this.current.x -= 1;
      } else if (this.isValidPosition(this.current, this.current.x + 1, this.current.y)) {
        this.current.x += 1;
      } else {
        this.current.shape = originalShape;
        return;
      }
    }
    this.drawBoard();
  }

  lockPiece() {
    for (let row = 0; row < this.current.shape.length; row++) {
      for (let col = 0; col < this.current.shape[row].length; col++) {
        if (!this.current.shape[row][col]) continue;

        const boardX = this.current.x + col;
        const boardY = this.current.y + row;

        if (boardY < 0) {
          this.triggerGameOver();
          return;
        }

        this.board[boardY][boardX] = this.current.color;
      }
    }

    const cleared = this.clearLines();
    if (cleared > 0) {
      const lineScores = [0, 100, 300, 500, 800];
      this.score += lineScores[cleared] * this.level;
      this.lines += cleared;

      if (this.lines >= this.level * 10) {
        this.levelUp();
      }
    }

    this.updateStats();
    this.spawnPiece();
    this.drawBoard();
  }

  clearLines() {
    let cleared = 0;
    outer: for (let row = ROWS - 1; row >= 0; ) {
      for (let col = 0; col < COLS; col++) {
        if (!this.board[row][col]) {
          row--;
          continue outer;
        }
      }

      this.board.splice(row, 1);
      this.board.unshift(Array(COLS).fill(null));
      cleared++;
    }
    return cleared;
  }

  updateStats() {
    const $score = document.getElementById('score');
    const $lines = document.getElementById('lines');
    const $level = document.getElementById('level');
    const $best = document.getElementById('bestScore');

    if ($score) $score.textContent = this.score.toString();
    if ($lines) $lines.textContent = this.lines.toString();
    if ($level) $level.textContent = this.level.toString();

    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      localStorage.setItem('tetris_best', String(this.bestScore));
    }
    if ($best) $best.textContent = this.bestScore.toString();
  }

  drawCell(ctx, x, y, color) {
    const padding = 2;
    const size = BLOCK_SIZE;
    const px = x * size;
    const py = y * size;

    const grd = ctx.createLinearGradient(px, py, px + size, py + size);
    grd.addColorStop(0, color);
    grd.addColorStop(1, '#0b1120');

    ctx.fillStyle = grd;
    ctx.fillRect(px + padding, py + padding, size - padding * 2, size - padding * 2);

    ctx.strokeStyle = 'rgba(15,23,42,0.8)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(px + padding + 0.5, py + padding + 0.5, size - padding * 2 - 1, size - padding * 2 - 1);
  }

  drawBoard() {
    const { ctx } = this;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    ctx.strokeStyle = 'rgba(148,163,184,0.3)';
    ctx.lineWidth = 0.5;
    for (let x = 0; x <= COLS; x++) {
      ctx.beginPath();
      ctx.moveTo(x * BLOCK_SIZE + 0.5, 0);
      ctx.lineTo(x * BLOCK_SIZE + 0.5, ROWS * BLOCK_SIZE);
      ctx.stroke();
    }
    for (let y = 0; y <= ROWS; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * BLOCK_SIZE + 0.5);
      ctx.lineTo(COLS * BLOCK_SIZE, y * BLOCK_SIZE + 0.5);
      ctx.stroke();
    }

    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const cell = this.board[row][col];
        if (cell) {
          this.drawCell(ctx, col, row, cell);
        }
      }
    }

    if (this.current && !this.gameOver) {
      for (let row = 0; row < this.current.shape.length; row++) {
        for (let col = 0; col < this.current.shape[row].length; col++) {
          if (!this.current.shape[row][col]) continue;
          const x = this.current.x + col;
          const y = this.current.y + row;
          if (y >= 0) {
            this.drawCell(ctx, x, y, this.current.color);
          }
        }
      }
    }
  }

  drawNext() {
    const ctx = this.nextCtx;
    const canvas = this.nextCanvas;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const shape = this.next.shape;
    const size = BLOCK_SIZE - 4;
    const rows = shape.length;
    const cols = shape[0].length;

    const totalWidth = cols * size;
    const totalHeight = rows * size;
    const offsetX = (canvas.width - totalWidth) / 2;
    const offsetY = (canvas.height - totalHeight) / 2;

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        if (!shape[row][col]) continue;

        const px = offsetX + col * size;
        const py = offsetY + row * size;

        const grd = ctx.createLinearGradient(px, py, px + size, py + size);
        grd.addColorStop(0, this.next.color);
        grd.addColorStop(1, '#020617');

        ctx.fillStyle = grd;
        ctx.fillRect(px, py, size, size);

        ctx.strokeStyle = 'rgba(15,23,42,0.9)';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(px + 0.5, py + 0.5, size - 1, size - 1);
      }
    }
  }

  displayOverlay(title, subtitle) {
    const { ctx } = this;
    ctx.save();
    ctx.fillStyle = 'rgba(15,23,42,0.82)';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    ctx.fillStyle = '#e5e7eb';
    ctx.font = 'bold 28px system-ui, -apple-system, BlinkMacSystemFont';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, this.canvas.width / 2, this.canvas.height / 2 - 12);

    ctx.fillStyle = '#9ca3af';
    ctx.font = '14px system-ui, -apple-system, BlinkMacSystemFont';
    ctx.fillText(subtitle, this.canvas.width / 2, this.canvas.height / 2 + 14);
    ctx.restore();
  }

  clearOverlay() {
    this.drawBoard();
  }

  loop(timestamp) {
    if (this.started && !this.paused && !this.gameOver) {
      if (!this.lastDropTime) this.lastDropTime = timestamp;
      const delta = timestamp - this.lastDropTime;

      if (delta > this.dropInterval) {
        this.softDrop();
        this.lastDropTime = timestamp;
      }
    }

    requestAnimationFrame(this.loop.bind(this));
  }
}

function initTheme() {
  const saved = localStorage.getItem('tetris_theme');
  const prefersDark =
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = saved || (prefersDark ? 'dark' : 'light');
  document.body.setAttribute('data-theme', theme);
}

window.addEventListener('DOMContentLoaded', () => {
  initTheme();
  const canvas = document.getElementById('tetris');
  const next = document.getElementById('nextPiece');
  if (!(canvas instanceof HTMLCanvasElement) || !(next instanceof HTMLCanvasElement)) {
    return;
  }

  canvas.width = COLS * BLOCK_SIZE;
  canvas.height = ROWS * BLOCK_SIZE;

  new Tetris(canvas, next);
});

