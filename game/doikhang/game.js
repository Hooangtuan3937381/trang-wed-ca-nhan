/**
 * NHẬT MINH: TRỐN KHỎI CĂN PHÒNG CỦA TEAMING (FIXED & SEPARATED)
 * - Khắc phục lỗi cộng dồn requestAnimationFrame khi chơi lại
 * - Chuẩn hóa vật lý theo dt (mượt như nhau trên màn 60Hz, 120Hz, 144Hz)
 * - Hỗ trợ đầy đủ W/A/S/D, C, Space, Mũi tên & Cảm ứng điện thoại
 */
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Logical resolution giữ chuẩn thiết kế level 800x450, tự co giãn nét trên mọi màn
canvas.width = 800;
canvas.height = 450;

const breathBar = document.getElementById('breathBar');
const breathBarWrap = document.getElementById('breathBarWrap');
const breathPct = document.getElementById('breathPct');
const gasStatusTxt = document.getElementById('gasStatusTxt');
const distPct = document.getElementById('distPct');

const uiStart = document.getElementById('ui-start');
const uiGameOver = document.getElementById('ui-gameover');
const uiWin = document.getElementById('ui-win');
const hud = document.getElementById('hud');
const progressHud = document.getElementById('progressHud');

let gameState = 'START';
let lastTime = performance.now();
let animId = null;
const camera = { x: 0 };
const worldWidth = 2400;

const keys = { left: false, right: false, up: false, slide: false };

function setKeyByCode(code, pressed) {
  if (code === 'ArrowLeft' || code === 'KeyA') keys.left = pressed;
  if (code === 'ArrowRight' || code === 'KeyD') keys.right = pressed;
  if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') keys.up = pressed;
  if (code === 'ArrowDown' || code === 'KeyC' || code === 'KeyS') keys.slide = pressed;
}

window.addEventListener('keydown', (e) => {
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) {
    e.preventDefault();
  }
  setKeyByCode(e.code, true);
});

window.addEventListener('keyup', (e) => {
  setKeyByCode(e.code, false);
});

window.addEventListener('blur', () => {
  keys.left = false;
  keys.right = false;
  keys.up = false;
  keys.slide = false;
});

// Touch Controls
document.querySelectorAll('.m-btn').forEach(btn => {
  const k = btn.dataset.key;
  const press = (e) => { e.preventDefault(); keys[k] = true; };
  const release = (e) => { e.preventDefault(); keys[k] = false; };
  btn.addEventListener('mousedown', press);
  btn.addEventListener('mouseup', release);
  btn.addEventListener('mouseleave', release);
  btn.addEventListener('touchstart', press, { passive: false });
  btn.addEventListener('touchend', release, { passive: false });
});

const player = {
  x: 100, y: 300,
  w: 30,
  h_stand: 40,
  h_slide: 20,
  h: 40,
  vx: 0, vy: 0,
  speed: 4.1,
  jumpPower: 11.2,
  gravity: 0.6,
  grounded: false,
  sliding: false,
  maxBreath: 100,
  breath: 100
};

const blocks = [
  { x: -100, y: 0, w: 100, h: 450 },   // Tường trái
  { x: 0, y: 400, w: 2500, h: 50 },    // Sàn nhà
  { x: 400, y: 350, w: 80, h: 50 },    // Cụm 1: Bậc nhảy tránh độc
  { x: 480, y: 280, w: 80, h: 120 },
  { x: 800, y: 0, w: 150, h: 370 },    // Cụm 2: Khe trượt ngắn
  { x: 1100, y: 330, w: 65, h: 70 },   // Cụm 3: Bệ đứng an toàn
  { x: 1250, y: 250, w: 70, h: 150 },
  { x: 1500, y: 0, w: 400, h: 370 },   // Cụm 4: Đường hầm tử thần
  { x: 2100, y: 0, w: 100, h: 370 },   // Cụm 5: Cổng hẹp cuối
  { x: 2320, y: 0, w: 100, h: 450 }    // Tường chặn phải bảo vệ biên
];

const winZone = { x: 2205, y: 365, w: 55, h: 35 };

let gasTimer = 0;
let gasActive = false;
const GAS_CYCLE = 5000;
const GAS_DURATION = 2000;
const GAS_Y_LEVEL = 330;

function startGame() {
  if (animId) {
    cancelAnimationFrame(animId);
    animId = null;
  }

  player.x = 100;
  player.y = 300;
  player.vx = 0;
  player.vy = 0;
  player.h = player.h_stand;
  player.breath = player.maxBreath;
  player.sliding = false;
  player.grounded = false;

  gasTimer = 0;
  gasActive = false;
  gameState = 'PLAYING';

  uiStart.classList.add('hidden');
  uiGameOver.classList.add('hidden');
  uiWin.classList.add('hidden');
  hud.classList.remove('hidden');
  progressHud.classList.remove('hidden');

  lastTime = performance.now();
  animId = requestAnimationFrame(gameLoop);
}

function checkCollision(r1, r2) {
  return (
    r1.x < r2.x + r2.w &&
    r1.x + r1.w > r2.x &&
    r1.y < r2.y + r2.h &&
    r1.y + r1.h > r2.y
  );
}

function update(dt) {
  const step = dt / 16.6667; // Chuẩn hóa tốc độ 60FPS

  if (keys.right) player.vx = player.speed;
  else if (keys.left) player.vx = -player.speed;
  else player.vx = 0;

  if (player.sliding) player.vx *= 0.64;

  // Trượt người
  if (keys.slide && player.grounded) {
    if (!player.sliding) {
      player.sliding = true;
      player.h = player.h_slide;
      player.y += (player.h_stand - player.h_slide);
    }
  } else if (player.sliding) {
    const tempPlayer = {
      x: player.x,
      y: player.y - (player.h_stand - player.h_slide),
      w: player.w,
      h: player.h_stand
    };
    const canStand = !blocks.some(b => checkCollision(tempPlayer, b));
    if (canStand) {
      player.sliding = false;
      player.h = player.h_stand;
      player.y -= (player.h_stand - player.h_slide);
    }
  }

  // Di chuyển trục X
  player.x += player.vx * step;
  for (const b of blocks) {
    if (checkCollision(player, b)) {
      if (player.vx > 0) player.x = b.x - player.w;
      else if (player.vx < 0) player.x = b.x + b.w;
    }
  }

  // Nhảy & Trọng lực trục Y
  if (keys.up && player.grounded && !player.sliding) {
    player.vy = -player.jumpPower;
    player.grounded = false;
  }

  player.vy += player.gravity * step;
  player.y += player.vy * step;
  player.grounded = false;

  for (const b of blocks) {
    if (checkCollision(player, b)) {
      if (player.vy > 0) {
        player.y = b.y - player.h;
        player.grounded = true;
        player.vy = 0;
      } else if (player.vy < 0) {
        player.y = b.y + b.h;
        player.vy = 0;
      }
    }
  }

  // Camera
  camera.x = player.x - canvas.width / 3;
  if (camera.x < 0) camera.x = 0;
  if (camera.x > worldWidth - canvas.width) camera.x = worldWidth - canvas.width;

  // Chu kỳ Khí độc Teaming
  gasTimer += dt;
  if (gasTimer >= GAS_CYCLE) gasTimer %= GAS_CYCLE;

  const warnStart = GAS_CYCLE - GAS_DURATION;
  gasActive = gasTimer > warnStart;
  const inGasZone = (player.y + player.h > GAS_Y_LEVEL) && gasActive;

  if (inGasZone) {
    player.breath -= (45 * dt / 1000);
    breathBarWrap.classList.add('danger');
  } else {
    player.breath += (20 * dt / 1000);
    breathBarWrap.classList.remove('danger');
  }

  if (gasActive) {
    const rem = Math.max(0, (GAS_CYCLE - gasTimer) / 1000).toFixed(1);
    gasStatusTxt.textContent = `☠️ ĐANG XẢ KHÍ ĐỘC (${rem}s)`;
    gasStatusTxt.className = 'gas-status active';
  } else {
    const untilGas = Math.max(0, (warnStart - gasTimer) / 1000).toFixed(1);
    gasStatusTxt.textContent = `⏳ Sắp xả độc sau: ${untilGas}s`;
    gasStatusTxt.className = 'gas-status';
  }

  player.breath = Math.max(0, Math.min(player.maxBreath, player.breath));
  const pct = Math.round((player.breath / player.maxBreath) * 100);
  breathBar.style.width = `${pct}%`;
  breathPct.textContent = `${pct}%`;

  const progress = Math.min(100, Math.max(0, Math.round(((player.x - 100) / (winZone.x - 100)) * 100)));
  distPct.textContent = `${progress}%`;

  if (player.breath <= 0) {
    gameState = 'GAMEOVER';
    hud.classList.add('hidden');
    progressHud.classList.add('hidden');
    uiGameOver.classList.remove('hidden');
    return;
  }

  if (checkCollision(player, winZone)) {
    gameState = 'WIN';
    hud.classList.add('hidden');
    progressHud.classList.add('hidden');
    uiWin.classList.remove('hidden');
  }
}

function draw(nowMs = performance.now()) {
  const bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
  bg.addColorStop(0, '#0a0319');
  bg.addColorStop(1, '#16092e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.translate(-camera.x, 0);

  // Boss Teaming khổng lồ ở nền Parallax
  const teamingX = camera.x * 0.88 + 90;
  ctx.fillStyle = 'rgba(7, 2, 16, 0.92)';
  ctx.fillRect(teamingX, 20, 560, 410);

  // Mắt Boss phát sáng hồng/đỏ
  ctx.save();
  ctx.shadowColor = gasActive ? '#ff2a6d' : '#701a45';
  ctx.shadowBlur = gasActive ? 26 : 8;
  ctx.fillStyle = gasActive ? '#ff2a6d' : '#581c3c';
  ctx.beginPath();
  ctx.arc(teamingX + 190, 145, 24, 0, Math.PI * 2);
  ctx.arc(teamingX + 350, 145, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (gasActive) {
    ctx.fillStyle = '#34d399';
    ctx.fillRect(teamingX + 175, 275, 190, 14);
  }

  // Lớp khí độc mượt mà (không bị nháy Math.random mỗi frame)
  if (gasActive) {
    const pulse = 0.34 + Math.sin(nowMs / 110) * 0.08;
    ctx.fillStyle = `rgba(34, 197, 94, ${pulse})`;
    ctx.fillRect(camera.x, GAS_Y_LEVEL, canvas.width, 450 - GAS_Y_LEVEL);

    ctx.fillStyle = 'rgba(74, 222, 128, 0.25)';
    for (let i = 0; i < 24; i++) {
      const pX = camera.x + ((nowMs * 0.08 * (1 + (i % 3) * 0.35) + i * 73) % canvas.width);
      const pY = 392 - ((i * 19) % 58) - Math.sin(nowMs / 240 + i) * 10;
      const r = 12 + (i % 12);
      ctx.beginPath();
      ctx.arc(pX, pY, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Vẽ kiến trúc màn chơi mang viền tím hồng Dream World
  for (const b of blocks) {
    ctx.fillStyle = '#1b1033';
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.strokeStyle = 'rgba(255, 107, 157, 0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(b.x, b.y, b.w, b.h);

    ctx.fillStyle = '#120924';
    if (b.w > 12 && b.h > 12) {
      ctx.fillRect(b.x + 5, b.y + 5, b.w - 10, b.h - 10);
    }
  }

  // Cổng thoát hiểm ánh sáng hồng - ngọc
  ctx.save();
  ctx.fillStyle = '#ffb7d5';
  ctx.shadowColor = '#ff6b9d';
  ctx.shadowBlur = 26;
  ctx.fillRect(winZone.x, winZone.y, 14, winZone.h);
  ctx.restore();

  // Nhân vật Nhật Minh
  ctx.save();
  ctx.shadowColor = '#38bdf8';
  ctx.shadowBlur = 14;
  ctx.fillStyle = '#38bdf8';
  if (ctx.roundRect) {
    ctx.beginPath();
    ctx.roundRect(player.x, player.y, player.w, player.h, 6);
    ctx.fill();
  } else {
    ctx.fillRect(player.x, player.y, player.w, player.h);
  }
  ctx.restore();

  ctx.fillStyle = '#ffffff';
  const eyeOffsetX = player.vx < 0 ? 4 : (player.vx > 0 ? 14 : 9);
  const eyeY = player.sliding ? player.y + 5 : player.y + 8;
  ctx.fillRect(player.x + eyeOffsetX, eyeY, 5, 5);
  ctx.fillRect(player.x + eyeOffsetX + 8, eyeY, 5, 5);

  ctx.restore();

  // Hiệu ứng Spotlight theo nhân vật
  const sx = player.x - camera.x + player.w / 2;
  const sy = player.y + player.h / 2;
  const gradient = ctx.createRadialGradient(sx, sy, 60, sx, sy, 460);
  gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
  gradient.addColorStop(0.72, 'rgba(6, 1, 16, 0.62)');
  gradient.addColorStop(1, 'rgba(5, 0, 14, 0.92)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function gameLoop(timestamp) {
  if (gameState !== 'PLAYING') {
    animId = null;
    return;
  }

  let dt = timestamp - lastTime;
  if (dt > 80) dt = 16.6667;
  lastTime = timestamp;

  update(dt);
  draw(timestamp);

  if (gameState === 'PLAYING') {
    animId = requestAnimationFrame(gameLoop);
  }
}

draw();
