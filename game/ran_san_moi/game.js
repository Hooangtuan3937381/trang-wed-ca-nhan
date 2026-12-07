/**
 * RẮN SĂN MỒI 2D — DREAM WORLD EDITION
 * Mượt mà 60FPS, hiệu ứng hạt anh đào, 3 chế độ chơi & tương thích mọi trình duyệt
 */

const canvas = document.getElementById('snakeCanvas');
const ctx = canvas.getContext('2d');

const GRID_COUNT = 25;
const CELL_SIZE = canvas.width / GRID_COUNT;

const scoreVal = document.getElementById('scoreVal');
const highScoreVal = document.getElementById('highScoreVal');
const lengthVal = document.getElementById('lengthVal');
const speedLevelVal = document.getElementById('speedLevelVal');
const buffStatus = document.getElementById('buffStatus');
const gameOverlay = document.getElementById('gameOverlay');
const overlayBadge = document.getElementById('overlayBadge');
const overlayTitle = document.getElementById('overlayTitle');
const overlayDesc = document.getElementById('overlayDesc');
const finalScoreBox = document.getElementById('finalScoreBox');
const finalScore = document.getElementById('finalScore');
const newRecordTag = document.getElementById('newRecordTag');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const soundBtn = document.getElementById('soundBtn');
const canvasFrame = document.getElementById('canvasFrame');

function drawRoundRect(c, x, y, w, h, r) {
  c.beginPath();
  if (c.roundRect) {
    c.roundRect(x, y, w, h, r);
  } else {
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
}

class SoundFX {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  beep(freq, duration = 0.1, type = 'sine', gainVal = 0.08) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    } catch (_) {}
  }

  eat() {
    this.beep(523.25, 0.08, 'triangle', 0.09);
    setTimeout(() => this.beep(783.99, 0.11, 'triangle', 0.09), 50);
  }

  bonus() {
    [587.33, 783.99, 1046.5].forEach((f, idx) => {
      setTimeout(() => this.beep(f, 0.12, 'sine', 0.1), idx * 60);
    });
  }

  gameOver() {
    [320, 240, 175].forEach((f, idx) => {
      setTimeout(() => this.beep(f, 0.18, 'sawtooth', 0.08), idx * 110);
    });
  }
}

const sfx = new SoundFX();

let gameMode = 'classic';
let baseSpeed = 10;
let currentSpeed = 10;

let state = 'MENU';
let score = 0;
let snake = [];
let prevSnake = [];
let dir = { x: 1, y: 0 };
let inputQueue = [];
let obstacles = [];

let food = { x: 15, y: 12 };
let specialItem = null;
let doubleScoreTimer = 0;

let particles = [];
let floatingTexts = [];

let accumulator = 0;
let lastTimestamp = performance.now();
let foodCountSinceSpecial = 0;

function getHighScoreKey() {
  return `mywed_snake_high_${gameMode}`;
}

function getHighScore() {
  return parseInt(localStorage.getItem(getHighScoreKey()) || '0', 10);
}

function setHighScore(val) {
  localStorage.setItem(getHighScoreKey(), String(val));
}

function buildMazeObstacles() {
  const obs = [];
  if (gameMode !== 'maze') return obs;
  const coords = [
    [5, 5], [6, 5], [7, 5], [5, 6], [5, 7],
    [19, 5], [18, 5], [17, 5], [19, 6], [19, 7],
    [5, 19], [6, 19], [7, 19], [5, 18], [5, 17],
    [19, 19], [18, 19], [17, 19], [19, 18], [19, 17],
    [11, 8], [12, 8], [13, 8],
    [11, 16], [12, 16], [13, 16]
  ];
  for (const [x, y] of coords) obs.push({ x, y });
  return obs;
}

function isCellOccupied(x, y) {
  for (const seg of snake) if (seg.x === x && seg.y === y) return true;
  for (const ob of obstacles) if (ob.x === x && ob.y === y) return true;
  if (food && food.x === x && food.y === y) return true;
  if (specialItem && specialItem.x === x && specialItem.y === y) return true;
  return false;
}

function randomFreeCell() {
  const free = [];
  for (let x = 0; x < GRID_COUNT; x++) {
    for (let y = 0; y < GRID_COUNT; y++) {
      if (!isCellOccupied(x, y)) free.push({ x, y });
    }
  }
  if (free.length === 0) return { x: 0, y: 0 };
  return free[Math.floor(Math.random() * free.length)];
}

function spawnParticles(gridX, gridY, color, count = 16) {
  const cx = (gridX + 0.5) * CELL_SIZE;
  const cy = (gridY + 0.5) * CELL_SIZE;
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1.2 + Math.random() * 3.6;
    particles.push({
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 2.5 + Math.random() * 3.5,
      color,
      life: 1.0
    });
  }
}

function spawnFloatingText(gridX, gridY, text, color) {
  floatingTexts.push({
    x: (gridX + 0.5) * CELL_SIZE,
    y: gridY * CELL_SIZE,
    text,
    color,
    life: 1.0
  });
}

function recalculateSpeed() {
  currentSpeed = Math.min(baseSpeed + Math.floor(Math.max(0, snake.length - 3) / 4) * 0.8, 26);
}

function resetGame() {
  score = 0;
  dir = { x: 1, y: 0 };
  inputQueue = [];
  snake = [
    { x: 8, y: 12 },
    { x: 7, y: 12 },
    { x: 6, y: 12 }
  ];
  prevSnake = snake.map(s => ({ ...s }));
  obstacles = buildMazeObstacles();
  specialItem = null;
  doubleScoreTimer = 0;
  foodCountSinceSpecial = 0;
  recalculateSpeed();
  food = { x: -1, y: -1 };
  food = randomFreeCell();
  particles = [];
  floatingTexts = [];
  accumulator = 0;
  updateHUD();
}

function updateHUD() {
  scoreVal.textContent = score;
  highScoreVal.textContent = Math.max(score, getHighScore());
  lengthVal.textContent = snake.length;
  const mult = (currentSpeed / baseSpeed).toFixed(1);
  speedLevelVal.textContent = `${mult}x`;

  if (doubleScoreTimer > 0) {
    buffStatus.textContent = `X2 Điểm (${Math.ceil(doubleScoreTimer)}s)`;
    buffStatus.className = 'buff-active';
  } else {
    buffStatus.textContent = 'Bình thường';
    buffStatus.className = 'buff-none';
  }
}

function startGame() {
  sfx.init();
  resetGame();
  state = 'PLAYING';
  gameOverlay.classList.add('hidden');
  pauseBtn.textContent = '⏸ Tạm dừng';
}

function togglePause() {
  if (state === 'PLAYING') {
    state = 'PAUSED';
    overlayBadge.textContent = 'TẠM DỪNG';
    overlayTitle.textContent = 'ĐANG TẠM DỪNG';
    overlayDesc.textContent = 'Nhấn Tiếp tục hoặc phím Space / P để quay lại trận đấu.';
    finalScoreBox.classList.add('hidden');
    startBtn.textContent = '▶ TIẾP TỤC';
    gameOverlay.classList.remove('hidden');
    pauseBtn.textContent = '▶ Tiếp tục';
  } else if (state === 'PAUSED') {
    state = 'PLAYING';
    gameOverlay.classList.add('hidden');
    pauseBtn.textContent = '⏸ Tạm dừng';
  }
}

function triggerGameOver() {
  state = 'GAMEOVER';
  sfx.gameOver();
  pauseBtn.textContent = '⏸ Tạm dừng';

  const prevBest = getHighScore();
  const isNewRecord = score > prevBest && score > 0;
  if (score > prevBest) setHighScore(score);
  updateHUD();

  overlayBadge.textContent = 'KẾT THÚC';
  overlayTitle.textContent = 'GAME OVER!';
  overlayDesc.textContent = 'Đừng bỏ cuộc, hãy thử phá kỷ lục ở lượt chơi tiếp theo nhé!';
  finalScore.textContent = score;
  finalScoreBox.classList.remove('hidden');
  newRecordTag.classList.toggle('hidden', !isNewRecord);
  startBtn.textContent = '🔄 CHƠI LẠI NGAY';
  gameOverlay.classList.remove('hidden');
}

function queueDirection(nx, ny) {
  const lastDir = inputQueue.length > 0 ? inputQueue[inputQueue.length - 1] : dir;
  if (nx === -lastDir.x && ny === -lastDir.y) return;
  if (nx === lastDir.x && ny === lastDir.y) return;
  if (inputQueue.length < 2) inputQueue.push({ x: nx, y: ny });
}

function stepSnake() {
  prevSnake = snake.map(s => ({ ...s }));
  if (inputQueue.length > 0) dir = inputQueue.shift();

  let nextX = snake[0].x + dir.x;
  let nextY = snake[0].y + dir.y;

  if (gameMode === 'portal') {
    nextX = (nextX + GRID_COUNT) % GRID_COUNT;
    nextY = (nextY + GRID_COUNT) % GRID_COUNT;
  } else if (nextX < 0 || nextX >= GRID_COUNT || nextY < 0 || nextY >= GRID_COUNT) {
    spawnParticles(snake[0].x, snake[0].y, '#ff6b9d', 28);
    triggerGameOver();
    return;
  }

  for (const ob of obstacles) {
    if (ob.x === nextX && ob.y === nextY) {
      spawnParticles(nextX, nextY, '#ff6b9d', 28);
      triggerGameOver();
      return;
    }
  }

  const willEatFood = (nextX === food.x && nextY === food.y);
  const willEatSpecial = (specialItem && nextX === specialItem.x && nextY === specialItem.y);

  const checkLength = (willEatFood || willEatSpecial) ? snake.length : snake.length - 1;
  for (let i = 0; i < checkLength; i++) {
    if (snake[i].x === nextX && snake[i].y === nextY) {
      spawnParticles(nextX, nextY, '#ff6b9d', 28);
      triggerGameOver();
      return;
    }
  }

  snake.unshift({ x: nextX, y: nextY });

  if (willEatFood) {
    const gained = doubleScoreTimer > 0 ? 20 : 10;
    score += gained;
    sfx.eat();
    spawnParticles(nextX, nextY, '#ff6b9d', 18);
    spawnFloatingText(nextX, nextY, `+${gained}`, '#ffb7d5');

    recalculateSpeed();
    food = randomFreeCell();
    foodCountSinceSpecial++;

    if (!specialItem && foodCountSinceSpecial >= 4) {
      foodCountSinceSpecial = 0;
      const pos = randomFreeCell();
      const type = Math.random() < 0.65 ? 'gold' : 'x2';
      specialItem = { x: pos.x, y: pos.y, type, timer: 7.5, maxTimer: 7.5 };
    }
  } else if (willEatSpecial) {
    sfx.bonus();
    recalculateSpeed();
    if (specialItem.type === 'gold') {
      const gained = doubleScoreTimer > 0 ? 100 : 50;
      score += gained;
      spawnParticles(nextX, nextY, '#fbbf24', 26);
      spawnFloatingText(nextX, nextY, `+${gained} ★`, '#fbbf24');
    } else {
      score += 20;
      doubleScoreTimer = 8.0;
      spawnParticles(nextX, nextY, '#38bdf8', 26);
      spawnFloatingText(nextX, nextY, 'X2 ĐIỂM!', '#38bdf8');
    }
    specialItem = null;
  } else {
    snake.pop();
  }

  updateHUD();
}

function updateEffects(dt) {
  if (state === 'PLAYING') {
    if (specialItem) {
      specialItem.timer -= dt;
      if (specialItem.timer <= 0) specialItem = null;
    }
    if (doubleScoreTimer > 0) {
      doubleScoreTimer = Math.max(0, doubleScoreTimer - dt);
      updateHUD();
    }
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vx *= 0.95;
    p.vy *= 0.95;
    p.life -= dt * 2.1;
    if (p.life <= 0) particles.splice(i, 1);
  }

  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    const ft = floatingTexts[i];
    ft.y -= 28 * dt;
    ft.life -= dt * 1.4;
    if (ft.life <= 0) floatingTexts.splice(i, 1);
  }
}

function lerpCoord(prevVal, currVal, alpha) {
  if (Math.abs(currVal - prevVal) > 1) return currVal;
  return prevVal + (currVal - prevVal) * alpha;
}

function drawArena(alpha, timeSec) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Nền caro Dream World tím than huyền ảo
  for (let x = 0; x < GRID_COUNT; x++) {
    for (let y = 0; y < GRID_COUNT; y++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? '#09031a' : '#0f0626';
      ctx.fillRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
    }
  }

  // Tường mê cung
  for (const ob of obstacles) {
    const ox = ob.x * CELL_SIZE + 2;
    const oy = ob.y * CELL_SIZE + 2;
    const sz = CELL_SIZE - 4;
    ctx.fillStyle = '#241242';
    ctx.strokeStyle = 'rgba(255, 107, 157, 0.55)';
    ctx.lineWidth = 1.5;
    drawRoundRect(ctx, ox, oy, sz, sz, 5);
    ctx.fill();
    ctx.stroke();
  }

  // Ngọc Anh Đào
  if (food.x >= 0) {
    const fx = (food.x + 0.5) * CELL_SIZE;
    const fy = (food.y + 0.5) * CELL_SIZE;
    const pulse = 1 + Math.sin(timeSec * 6) * 0.12;

    ctx.save();
    ctx.shadowColor = '#ff6b9d';
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#ff6b9d';
    ctx.beginPath();
    ctx.arc(fx, fy, (CELL_SIZE * 0.36) * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffe4ef';
    ctx.beginPath();
    ctx.arc(fx - 2.5, fy - 2.5, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Vật phẩm đặc biệt
  if (specialItem) {
    const sx = (specialItem.x + 0.5) * CELL_SIZE;
    const sy = (specialItem.y + 0.5) * CELL_SIZE;
    const isGold = specialItem.type === 'gold';
    const mainColor = isGold ? '#fbbf24' : '#38bdf8';
    const ratio = Math.max(0, specialItem.timer / specialItem.maxTimer);

    ctx.save();
    ctx.shadowColor = mainColor;
    ctx.shadowBlur = 18;
    ctx.fillStyle = mainColor;
    ctx.beginPath();
    ctx.arc(sx, sy, CELL_SIZE * 0.38, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.strokeStyle = mainColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sx, sy, CELL_SIZE * 0.48, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
    ctx.stroke();
    ctx.restore();
  }

  // Rắn Neon Dream World (chuyển sắc Hồng Sakura -> Tím Lavender -> Xanh Ngọc)
  const interpFactor = state === 'PLAYING' ? alpha : 1;
  for (let i = snake.length - 1; i >= 0; i--) {
    const curr = snake[i];
    const prev = prevSnake[i] || curr;
    const gx = lerpCoord(prev.x, curr.x, interpFactor);
    const gy = lerpCoord(prev.y, curr.y, interpFactor);

    const px = gx * CELL_SIZE;
    const py = gy * CELL_SIZE;
    const t = i / Math.max(1, snake.length - 1);

    let segColor;
    if (doubleScoreTimer > 0) {
      segColor = i === 0 ? '#7dd3fc' : `hsl(${195 + t * 65}, 92%, ${62 - t * 18}%)`;
    } else {
      segColor = i === 0 ? '#ff85b3' : `hsl(${332 - t * 62}, 88%, ${64 - t * 18}%)`;
    }

    const pad = i === 0 ? 1.5 : 2.4 + t * 2.2;
    const size = CELL_SIZE - pad * 2;

    ctx.save();
    if (i === 0) {
      ctx.shadowColor = doubleScoreTimer > 0 ? '#38bdf8' : '#ff6b9d';
      ctx.shadowBlur = 18;
    }
    ctx.fillStyle = segColor;
    drawRoundRect(ctx, px + pad, py + pad, size, size, i === 0 ? 8 : 6);
    ctx.fill();
    ctx.restore();

    if (i === 0) {
      const cx = px + CELL_SIZE / 2;
      const cy = py + CELL_SIZE / 2;
      const fwdX = dir.x * 4.5;
      const fwdY = dir.y * 4.5;
      const sideX = -dir.y * 4.5;
      const sideY = dir.x * 4.5;

      ctx.fillStyle = '#1f0524';
      ctx.beginPath();
      ctx.arc(cx + fwdX + sideX, cy + fwdY + sideY, 2.5, 0, Math.PI * 2);
      ctx.arc(cx + fwdX - sideX, cy + fwdY - sideY, 2.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx + fwdX + sideX + 0.6, cy + fwdY + sideY - 0.6, 1.0, 0, Math.PI * 2);
      ctx.arc(cx + fwdX - sideX + 0.6, cy + fwdY - sideY - 0.6, 1.0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  for (const p of particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  for (const ft of floatingTexts) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, ft.life);
    ctx.font = '700 14px "Space Grotesk", sans-serif';
    ctx.fillStyle = ft.color;
    ctx.textAlign = 'center';
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }
}

function loop(now) {
  const dt = Math.min(0.1, (now - lastTimestamp) / 1000);
  lastTimestamp = now;

  const stepInterval = 1 / currentSpeed;
  if (state === 'PLAYING') {
    accumulator += dt;
    while (accumulator >= stepInterval && state === 'PLAYING') {
      stepSnake();
      accumulator -= stepInterval;
    }
  }

  updateEffects(dt);
  const alpha = Math.min(1, accumulator / stepInterval);
  drawArena(alpha, now / 1000);

  requestAnimationFrame(loop);
}

window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
    e.preventDefault();
  }

  if (key === ' ' || key === 'p') {
    if (state === 'MENU' || state === 'GAMEOVER') startGame();
    else togglePause();
    return;
  }

  if (key === 'r') {
    startGame();
    return;
  }

  if (state !== 'PLAYING') return;

  if (key === 'arrowup' || key === 'w') queueDirection(0, -1);
  else if (key === 'arrowdown' || key === 's') queueDirection(0, 1);
  else if (key === 'arrowleft' || key === 'a') queueDirection(-1, 0);
  else if (key === 'arrowright' || key === 'd') queueDirection(1, 0);
});

document.querySelectorAll('.dpad-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    if (state === 'MENU' || state === 'GAMEOVER') startGame();
    const d = btn.dataset.dir;
    if (d === 'UP') queueDirection(0, -1);
    if (d === 'DOWN') queueDirection(0, 1);
    if (d === 'LEFT') queueDirection(-1, 0);
    if (d === 'RIGHT') queueDirection(1, 0);
  });
});

let touchStartX = 0;
let touchStartY = 0;
canvas.addEventListener('touchstart', (e) => {
  touchStartX = e.touches[0].clientX;
  touchStartY = e.touches[0].clientY;
}, { passive: true });

canvas.addEventListener('touchend', (e) => {
  if (state !== 'PLAYING') return;
  const dx = e.changedTouches[0].clientX - touchStartX;
  const dy = e.changedTouches[0].clientY - touchStartY;
  if (Math.hypot(dx, dy) < 20) return;
  if (Math.abs(dx) > Math.abs(dy)) queueDirection(dx > 0 ? 1 : -1, 0);
  else queueDirection(0, dy > 0 ? 1 : -1);
}, { passive: true });

startBtn.addEventListener('click', () => {
  if (state === 'PAUSED') togglePause();
  else startGame();
});

pauseBtn.addEventListener('click', () => {
  if (state === 'PLAYING' || state === 'PAUSED') togglePause();
});

soundBtn.addEventListener('click', () => {
  sfx.enabled = !sfx.enabled;
  soundBtn.textContent = sfx.enabled ? '🔊 Âm thanh' : '🔇 Tắt tiếng';
});

document.querySelectorAll('.mode-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    gameMode = btn.dataset.mode;
    canvasFrame.classList.toggle('portal-border', gameMode === 'portal');
    resetGame();
    if (state === 'PLAYING' || state === 'PAUSED') {
      state = 'MENU';
      pauseBtn.textContent = '⏸ Tạm dừng';
      overlayBadge.textContent = 'ĐÃ ĐỔI CHẾ ĐỘ';
      overlayTitle.textContent = 'SẴN SÀNG CHƠI';
      overlayDesc.textContent = 'Nhấn Bắt đầu để vào chế độ chơi mới!';
      finalScoreBox.classList.add('hidden');
      startBtn.textContent = '▶ BẮT ĐẦU CHƠI';
      gameOverlay.classList.remove('hidden');
    }
  });
});

document.querySelectorAll('.diff-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    baseSpeed = parseInt(btn.dataset.speed, 10);
    recalculateSpeed();
    updateHUD();
  });
});

resetGame();
requestAnimationFrame(loop);
