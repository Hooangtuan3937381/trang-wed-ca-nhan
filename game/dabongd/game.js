/**
 * SIÊU CÚP ĐÁ BÓNG — HAXBALL PRO (FIXED & SEPARATED)
 */
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const banner = document.getElementById('banner');

// Hệ thống Coin & Mở khóa cầu thủ
const storedCoins = localStorage.getItem('haxball_coins');
let coins = storedCoins !== null && !Number.isNaN(parseInt(storedCoins, 10)) ? parseInt(storedCoins, 10) : 15;
let unlockedPlayers = [];
try {
  unlockedPlayers = JSON.parse(localStorage.getItem('haxball_unlocked')) || [];
} catch (_) {
  unlockedPlayers = [];
}

function updateCoinDisplay() {
  const coinEl = document.getElementById('coin-display');
  if (coinEl) coinEl.innerText = `💰 ${coins}`;
  const shopCoins = document.getElementById('shop-coins');
  if (shopCoins) shopCoins.innerText = coins;
}

const PITCH = {
  left: 88, right: 1037, top: 88, bottom: 1600,
  width: 950, height: 1512, centerX: 563, centerY: 844,
  goalWidth: 250, goalDepth: 50
};

const GOAL_TOP = { left: PITCH.centerX - PITCH.goalWidth / 2, right: PITCH.centerX + PITCH.goalWidth / 2, y: PITCH.top };
const GOAL_BOTTOM = { left: PITCH.centerX - PITCH.goalWidth / 2, right: PITCH.centerX + PITCH.goalWidth / 2, y: PITCH.bottom };

const STATES = { PRE_MATCH: -1, PLAYING: 0, KICKOFF: 1, CORNER: 2, THROW_IN: 3, GOAL_KICK: 4, GOAL_SCORED: 5, MATCH_OVER: 6 };
let gameState = STATES.PRE_MATCH;
let stateBeforeModal = STATES.PRE_MATCH;
let currentMode = 11;
let score = { red: 0, blue: 0 };
let lastTouchTeam = 'red';
let lastTouchPlayer = null;
let teamPossession = 'none';
let isAutoSwitchEnabled = true;
let currentTactics = '4-3-3';
let currentStyle = 'quick-counter';

const MATCH_DURATION_REAL = 180; // 3 phút thực tế = 90 phút trận đấu
let matchTimeReal = 0;
let isHalfTimeBreak = false;
let hasPlayedHalfTime = false;

let bannerTimeoutId = null;
let matchTimers = [];

function scheduleMatchTimer(fn, delay) {
  const id = setTimeout(() => {
    matchTimers = matchTimers.filter(t => t !== id);
    fn();
  }, delay);
  matchTimers.push(id);
  return id;
}

function clearPendingTimers() {
  matchTimers.forEach(id => clearTimeout(id));
  matchTimers = [];
}

// Hệ thống thống kê trận đấu
let matchStats = {
  goals: [],
  shots: { red: 0, blue: 0 },
  passes: { red: 0, blue: 0 },
  possessionFrames: { red: 0, blue: 0 },
  playerStats: {}
};

function resetStats() {
  matchStats = {
    goals: [],
    shots: { red: 0, blue: 0 },
    passes: { red: 0, blue: 0 },
    possessionFrames: { red: 0, blue: 0 },
    playerStats: {}
  };
}

function recordPlayerStat(player, type) {
  if (!player || !player.name) return;
  if (!matchStats.playerStats[player.name]) {
    matchStats.playerStats[player.name] = { name: player.name, team: player.team, goals: 0, passes: 0, shots: 0 };
  }
  if (type === 'goal') matchStats.playerStats[player.name].goals++;
  if (type === 'pass') matchStats.playerStats[player.name].passes++;
  if (type === 'shot') matchStats.playerStats[player.name].shots++;
}

function calculateMOTM() {
  let bestPlayer = null;
  let maxScore = -1;
  for (const name in matchStats.playerStats) {
    const p = matchStats.playerStats[name];
    const scoreVal = p.goals * 10 + p.shots * 3 + p.passes;
    if (scoreVal > maxScore) {
      maxScore = scoreVal;
      bestPlayer = p;
    }
  }
  return bestPlayer ? `${bestPlayer.name} (${bestPlayer.team === 'red' ? 'Đội Đỏ' : 'Đội Xanh'})` : 'Chưa xác định';
}

function updateStatsUI() {
  const totalPoss = (matchStats.possessionFrames.red + matchStats.possessionFrames.blue) || 1;
  const redPoss = Math.round((matchStats.possessionFrames.red / totalPoss) * 100);
  const bluePoss = 100 - redPoss;

  const tbody = document.getElementById('stats-table-body');
  tbody.innerHTML = `
    <tr>
      <td style="color:#ff6b9d; font-weight:700;">${redPoss}%</td>
      <td style="color:#cbd5e1;">Kiểm soát bóng</td>
      <td style="color:#38bdf8; font-weight:700;">${bluePoss}%</td>
    </tr>
    <tr>
      <td style="font-weight:700;">${matchStats.shots.red}</td>
      <td style="color:#cbd5e1;">Số cú sút</td>
      <td style="font-weight:700;">${matchStats.shots.blue}</td>
    </tr>
    <tr>
      <td style="font-weight:700;">${matchStats.passes.red}</td>
      <td style="color:#cbd5e1;">Lượt chuyền</td>
      <td style="font-weight:700;">${matchStats.passes.blue}</td>
    </tr>
  `;

  document.getElementById('motm-name').innerText = calculateMOTM();
  const scorersDiv = document.getElementById('scorers-list');
  if (matchStats.goals.length === 0) {
    scorersDiv.innerHTML = 'Chưa có bàn thắng nào.';
  } else {
    scorersDiv.innerHTML = matchStats.goals.map(g =>
      `<div style="margin-bottom:4px;">• <b style="color:${g.team === 'red' ? '#ff6b9d' : '#38bdf8'};">${g.name}</b> (${g.team === 'red' ? 'Đội Đỏ' : 'Đội Xanh'}) — ⏱️ <b>${g.minute}'</b></div>`
    ).join('');
  }
}

function openStatsModal() {
  updateStatsUI();
  document.getElementById('statsModal').style.display = 'flex';
}

// Danh sách cầu thủ dự bị & cửa hàng
const BENCH_ROSTER = [
  { name: 'Pedri', role: 'MID', shoot: 76, speed: 78, pass: 90, tackle: 70, stamina: 88, strength: 65, price: 5 },
  { name: 'Fermín', role: 'MID', shoot: 80, speed: 82, pass: 82, tackle: 68, stamina: 85, strength: 70, price: 3 },
  { name: 'J. Bellingham', role: 'MID', shoot: 86, speed: 84, pass: 88, tackle: 80, stamina: 92, strength: 86, price: 10 },
  { name: 'H. Kane', role: 'ATT', shoot: 94, speed: 72, pass: 84, tackle: 45, stamina: 82, strength: 88, price: 12 },
  { name: 'Kvaratskhelia', role: 'LW', shoot: 84, speed: 88, pass: 83, tackle: 42, stamina: 82, strength: 74, price: 8 },
  { name: 'L. Messi', role: 'ATT', shoot: 93, speed: 80, pass: 95, tackle: 35, stamina: 75, strength: 65, price: 15 },
  { name: 'C. Ronaldo', role: 'ATT', shoot: 94, speed: 82, pass: 78, tackle: 38, stamina: 82, strength: 86, price: 15 },
  { name: 'V. van Dijk', role: 'DEF', shoot: 60, speed: 78, pass: 75, tackle: 95, stamina: 85, strength: 95, price: 10 },
  { name: 'R. Araujo', role: 'DEF', shoot: 55, speed: 84, pass: 70, tackle: 90, stamina: 84, strength: 92, price: 8 },
  { name: 'Vinícius Jr', role: 'LW', shoot: 89, speed: 96, pass: 81, tackle: 30, stamina: 88, strength: 72, price: 14 },
  { name: 'Rodrygo', role: 'RW', shoot: 86, speed: 90, pass: 82, tackle: 35, stamina: 85, strength: 68, price: 10 },
  { name: 'Rodri', role: 'MID', shoot: 82, speed: 72, pass: 92, tackle: 88, stamina: 92, strength: 85, price: 12 },
  { name: 'B. Saka', role: 'RW', shoot: 85, speed: 88, pass: 84, tackle: 50, stamina: 87, strength: 74, price: 9 },
  { name: 'J. Musiala', role: 'MID', shoot: 84, speed: 87, pass: 88, tackle: 55, stamina: 84, strength: 68, price: 10 },
  { name: 'F. Wirtz', role: 'MID', shoot: 85, speed: 84, pass: 90, tackle: 50, stamina: 83, strength: 65, price: 10 },
  { name: 'L. Martínez', role: 'ATT', shoot: 88, speed: 83, pass: 78, tackle: 45, stamina: 86, strength: 82, price: 11 },
  { name: 'J. Álvarez', role: 'ATT', shoot: 86, speed: 85, pass: 80, tackle: 50, stamina: 88, strength: 75, price: 10 },
  { name: 'E. Martínez', role: 'GK', shoot: 40, speed: 50, pass: 70, tackle: 85, stamina: 70, strength: 82, price: 6 },
  { name: 'R. Sánchez', role: 'GK', shoot: 45, speed: 52, pass: 68, tackle: 82, stamina: 68, strength: 78, price: 4 },
  { name: 'Alisson', role: 'GK', shoot: 40, speed: 52, pass: 85, tackle: 88, stamina: 72, strength: 85, price: 8 },
  { name: 'R. Dias', role: 'DEF', shoot: 50, speed: 70, pass: 75, tackle: 92, stamina: 85, strength: 90, price: 9 },
  { name: 'W. Saliba', role: 'DEF', shoot: 45, speed: 82, pass: 78, tackle: 90, stamina: 84, strength: 88, price: 9 },
  { name: 'A. Rüdiger', role: 'DEF', shoot: 55, speed: 88, pass: 72, tackle: 91, stamina: 85, strength: 92, price: 10 },
  { name: 'K. Mbappé', role: 'ATT', shoot: 92, speed: 97, pass: 82, tackle: 36, stamina: 88, strength: 78, price: 15 },
  { name: 'L. Yamal', role: 'RW', shoot: 82, speed: 88, pass: 86, tackle: 40, stamina: 84, strength: 65, price: 12 },
  { name: 'O. Dembélé', role: 'RW', shoot: 81, speed: 94, pass: 82, tackle: 34, stamina: 80, strength: 68, price: 11 }
];

const keys = {};
let remoteKeys = {};
let lastGPressTime = 0;
let lobReady = false;

function isTypingInField() {
  const el = document.activeElement;
  return el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT');
}

window.addEventListener('keydown', (e) => {
  if (isTypingInField()) return;
  const key = e.key.toLowerCase();
  if (key === ' ' || ['arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
    e.preventDefault();
  }
  keys[key] = true;

  if (key === 'g') {
    const now = Date.now();
    if (now - lastGPressTime < 300) lobReady = true;
    lastGPressTime = now;
  }
  if (key === ' ' && (gameState === STATES.PLAYING || gameState === STATES.THROW_IN || gameState === STATES.CORNER || gameState === STATES.GOAL_KICK)) {
    manualSwitchPlayer();
  }
  sendNetworkInput();
});

window.addEventListener('keyup', (e) => {
  const key = e.key.toLowerCase();
  keys[key] = false;
  if (userPlayer && userPlayer.charging && userPlayer.chargeType === key) {
    executeKick(userPlayer, lobReady ? 'lob' : key, userPlayer.chargePower);
    userPlayer.charging = false;
    userPlayer.chargePower = 0;
    lobReady = false;
  }
  sendNetworkInput();
});

window.addEventListener('blur', () => {
  for (const k in keys) keys[k] = false;
  if (userPlayer) {
    userPlayer.charging = false;
    userPlayer.chargePower = 0;
  }
});

const ball = {
  x: PITCH.centerX, y: PITCH.centerY, z: 0,
  vx: 0, vy: 0, vz: 0, spinX: 0, spinY: 0,
  radius: 13, mass: 0.35, friction: 0.96
};

class Player {
  constructor(id, team, role, homeX, homeY, name = 'Cầu Thủ', stats = {}, isUser = false) {
    this.id = id;
    this.team = team;
    this.role = role;
    this.name = name;
    this.x = homeX;
    this.y = homeY;
    this.homeX = homeX;
    this.homeY = homeY;
    this.vx = 0;
    this.vy = 0;
    this.radius = 18;
    this.isUser = isUser;

    this.shoot = stats.shoot || 65;
    this.speed = stats.speed || 65;
    this.pass = stats.pass || 65;
    this.tackle = stats.tackle || 60;
    this.stamina = stats.stamina || 70;
    this.strength = stats.strength || 60;

    this.mass = 0.5 + (this.strength / 100) * 0.8;
    this.energy = 100;

    this.dashActive = false; this.dashTimer = 0; this.dashCd = 0;
    this.isTackling = false; this.tackleTimer = 0; this.tackleCd = 0;
    this.isDiving = false; this.diveTimer = 0;
    this.charging = false; this.chargeType = null; this.chargePower = 0;
  }

  getStatMult() {
    if (this.energy < 15) return 0.25;
    if (this.energy < 50) return 0.75;
    return 1.0;
  }

  resetPos() {
    this.x = this.homeX;
    this.y = this.homeY;
    this.vx = 0;
    this.vy = 0;
    this.isTackling = false;
    this.isDiving = false;
    this.charging = false;
    this.chargePower = 0;
  }
}

let players = [];
let userPlayer = null;
let remoteBluePlayer = null;

function generatePositions(formation, teamStr) {
  const parts = formation.split('-');
  const defCount = parseInt(parts[0], 10);
  const midCount = parseInt(parts[1], 10);
  const attCount = parseInt(parts[2], 10);
  const isRed = teamStr === 'red';

  const yGk = isRed ? 1550 : 135;
  const yDef = isRed ? 1300 : 380;
  const yMid = isRed ? 1000 : 680;
  const yAtt = isRed ? 700 : 980;

  const getXCoords = (count) => {
    const gap = PITCH.width / (count + 1);
    const arr = [];
    for (let i = 1; i <= count; i++) arr.push(PITCH.left + gap * i);
    return arr;
  };

  const defX = getXCoords(defCount);
  const midX = getXCoords(midCount);
  const attX = getXCoords(attCount);

  const config = [{ role: 'GK', x: PITCH.centerX, y: yGk, name: isRed ? 'Thủ Môn Đỏ' : 'Thủ Môn Xanh' }];
  defX.forEach((x, i) => config.push({ role: 'DEF', x, y: yDef, name: `Hậu Vệ ${i + 1}` }));
  midX.forEach((x, i) => config.push({ role: 'MID', x, y: yMid, name: `Tiền Vệ ${i + 1}` }));
  attX.forEach((x, i) => config.push({ role: 'ATT', x, y: yAtt, name: `Tiền Đạo ${i + 1}` }));

  return config;
}

function createTeams(mode, tactics) {
  players = [];
  userPlayer = null;
  remoteBluePlayer = null;
  currentMode = mode;

  let redConfigs = [];
  let blueConfigs = [];
  if (mode === 11) {
    redConfigs = generatePositions(tactics, 'red');
    blueConfigs = generatePositions(tactics, 'blue');
    blueConfigs[blueConfigs.length - 1].name = 'Bot Tiền Đạo';
  } else if (mode === 7) {
    redConfigs = generatePositions('3-2-1', 'red');
    blueConfigs = generatePositions('3-2-1', 'blue');
  } else {
    redConfigs = generatePositions('2-1-1', 'red');
    blueConfigs = generatePositions('2-1-1', 'blue');
  }
  redConfigs[redConfigs.length - 1].user = true;

  let id = 1;
  redConfigs.forEach(c => {
    const p = new Player(id++, 'red', c.role, c.x, c.y, c.name, c.stats || {}, !!c.user);
    if (c.user) userPlayer = p;
    players.push(p);
  });
  blueConfigs.forEach(c => {
    const p = new Player(id++, 'blue', c.role, c.x, c.y, c.name, c.stats || {}, false);
    if (c.role === 'ATT') remoteBluePlayer = p;
    players.push(p);
  });
  resetMatchPositions();
}

function setupPreMatch(m, btnEl) {
  clearPendingTimers();
  document.querySelectorAll('#ui-header .mode-btn').forEach(btn => btn.classList.remove('active'));
  if (btnEl) {
    btnEl.classList.add('active');
  } else {
    const target = document.querySelector(`#ui-header .mode-btn[data-mode="${m}"]`);
    if (target) target.classList.add('active');
  }
  currentMode = m;
  gameState = STATES.PRE_MATCH;
  document.getElementById('preMatchModal').style.display = 'flex';
}

function startMatch() {
  clearPendingTimers();
  currentTactics = document.getElementById('formation-select').value;
  currentStyle = document.getElementById('playstyle-select').value;
  score = { red: 0, blue: 0 };
  document.getElementById('score-text').innerText = '0 - 0';
  document.getElementById('match-timer').innerText = "⏳ 00'";
  matchTimeReal = 0;
  isHalfTimeBreak = false;
  hasPlayedHalfTime = false;
  resetStats();
  document.getElementById('preMatchModal').style.display = 'none';
  createTeams(currentMode, currentTactics);
  openSubModal(true);
}

function showBanner(text, duration = 2000) {
  if (bannerTimeoutId) clearTimeout(bannerTimeoutId);
  banner.innerText = text;
  banner.style.opacity = 1;
  bannerTimeoutId = setTimeout(() => {
    banner.style.opacity = 0;
    bannerTimeoutId = null;
  }, duration);
}

function resetMatchPositions() {
  if (gameState === STATES.MATCH_OVER) return;
  ball.x = PITCH.centerX;
  ball.y = PITCH.centerY;
  ball.z = 0;
  ball.vx = 0;
  ball.vy = 0;
  ball.vz = 0;
  ball.spinX = 0;
  ball.spinY = 0;
  players.forEach(p => p.resetPos());
  gameState = STATES.KICKOFF;
  teamPossession = 'none';
  lastTouchPlayer = null;
  showBanner('GIAO BÓNG');
}

function openSubModal(isPreMatch = false, keepBenchIdx = 0) {
  if (players.length === 0) {
    createTeams(currentMode, currentTactics);
  }
  const fieldSelect = document.getElementById('field-player-select');
  const benchSelect = document.getElementById('bench-player-select');
  const prevFieldVal = fieldSelect.value;

  fieldSelect.innerHTML = '';
  benchSelect.innerHTML = '';

  players.filter(p => p.team === 'red').forEach(p => {
    fieldSelect.innerHTML += `<option value="${p.id}">${p.name} (${p.role}) - Thể lực: ${Math.round(p.energy)}%</option>`;
  });
  if (prevFieldVal && [...fieldSelect.options].some(o => o.value === prevFieldVal)) {
    fieldSelect.value = prevFieldVal;
  } else if (fieldSelect.options.length > 0) {
    fieldSelect.selectedIndex = 0;
  }

  BENCH_ROSTER.forEach((b, idx) => {
    const isUnlocked = unlockedPlayers.includes(b.name);
    const prefix = isUnlocked ? '✔️' : '🔒';
    benchSelect.innerHTML += `<option value="${idx}">${prefix} ${b.name} (${b.role}) - 💰 ${b.price} Coin</option>`;
  });

  updateCoinDisplay();
  document.getElementById('subModal').style.display = 'flex';

  if (!isPreMatch && gameState !== STATES.PRE_MATCH) {
    stateBeforeModal = gameState;
    gameState = STATES.PRE_MATCH;
  }

  benchSelect.selectedIndex = Math.min(keepBenchIdx, BENCH_ROSTER.length - 1);
  updatePlayerInfo();
}

function updatePlayerInfo() {
  const bIdx = document.getElementById('bench-player-select').value;
  if (bIdx === undefined || bIdx === null || bIdx === '') return;
  const b = BENCH_ROSTER[bIdx];
  if (!b) return;
  const isUnlocked = unlockedPlayers.includes(b.name);
  let details = `<b>${b.name}</b> | Sút ${b.shoot} | Tốc ${b.speed} | Chuyền ${b.pass} | Thủ ${b.tackle} | Thể lực ${b.stamina} | Khỏe ${b.strength}`;

  const btn = document.getElementById('buy-sub-btn');
  if (!isUnlocked) {
    details += `<br><span style="color:#ff9800; font-weight:700;">Giá Mua: ${b.price} Coins (Bạn có: ${coins})</span>`;
    btn.innerText = `🛒 Mua Cầu Thủ (${b.price} Coin)`;
    btn.className = 'action-btn sub flex-1';
  } else {
    btn.innerText = '🔄 Đổi Cầu Thủ Này Vào Sân';
    btn.className = 'mode-btn active flex-1';
  }
  document.getElementById('player-details').innerHTML = details;
}

function handleSubOrBuy() {
  const bIdxStr = document.getElementById('bench-player-select').value;
  if (bIdxStr === undefined || bIdxStr === null || bIdxStr === '') {
    return alert('Vui lòng chọn cầu thủ dự bị/cửa hàng!');
  }
  const bIdx = parseInt(bIdxStr, 10);
  const b = BENCH_ROSTER[bIdx];
  const isUnlocked = unlockedPlayers.includes(b.name);

  if (!isUnlocked) {
    if (coins >= b.price) {
      coins -= b.price;
      unlockedPlayers.push(b.name);
      localStorage.setItem('haxball_coins', String(coins));
      localStorage.setItem('haxball_unlocked', JSON.stringify(unlockedPlayers));
      updateCoinDisplay();
      openSubModal(true, bIdx);
      showBanner(`MUA THÀNH CÔNG: ${b.name}!`, 2200);
    } else {
      alert(`Không đủ tiền! Bạn cần ${b.price} coins (hiện có ${coins}).`);
    }
    return;
  }

  const fieldId = parseInt(document.getElementById('field-player-select').value, 10);
  if (!fieldId) return alert('Vui lòng chọn cầu thủ trên sân để thay ra!');
  const p = players.find(x => x.id === fieldId);

  if (p) {
    p.name = b.name;
    p.role = b.role;
    p.shoot = b.shoot;
    p.speed = b.speed;
    p.pass = b.pass;
    p.tackle = b.tackle;
    p.stamina = b.stamina;
    p.strength = b.strength;
    p.mass = 0.5 + (p.strength / 100) * 0.8;
    p.energy = 100;
    showBanner(`CẬP NHẬT: ${b.name} ĐÃ VÀO SÂN`, 2000);
    openSubModal(true, bIdx);
  }
}

function finishSquadSetup() {
  document.getElementById('subModal').style.display = 'none';
  if (players.length === 0) createTeams(currentMode, currentTactics);

  if (matchTimeReal === 0) {
    resetMatchPositions();
  } else if (isHalfTimeBreak) {
    isHalfTimeBreak = false;
    players.forEach(p => { p.energy = 100; });
    resetMatchPositions();
  } else {
    gameState = stateBeforeModal === STATES.PRE_MATCH ? STATES.PLAYING : stateBeforeModal;
  }
}

function closeModal(id) {
  document.getElementById(id).style.display = 'none';
}

function autoSwitchPlayer() {
  if (!isAutoSwitchEnabled || ball.z > 15 || !userPlayer) return;
  const redPlayers = players.filter(p => p.team === 'red');
  const ballCarrier = redPlayers.find(p => Math.hypot(ball.x - p.x, ball.y - p.y) < p.radius + ball.radius + 15);
  let bestPlayer = userPlayer;

  if (ballCarrier) {
    bestPlayer = ballCarrier;
  } else if (teamPossession !== 'red') {
    let minDist = Infinity;
    redPlayers.forEach(p => {
      const dist = Math.hypot(ball.x - p.x, ball.y - p.y);
      if (dist < minDist && p.role !== 'GK') {
        minDist = dist;
        bestPlayer = p;
      }
    });
  }

  if (bestPlayer && bestPlayer !== userPlayer) {
    userPlayer.isUser = false;
    userPlayer.charging = false;
    bestPlayer.isUser = true;
    userPlayer = bestPlayer;
  }
}

function manualSwitchPlayer() {
  if (!userPlayer) return;
  const redPlayers = players.filter(p => p.team === 'red' && p !== userPlayer && p.role !== 'GK');
  let bestPlayer = null;
  let minDist = Infinity;
  redPlayers.forEach(p => {
    const dist = Math.hypot(ball.x - p.x, ball.y - p.y);
    if (dist < minDist) {
      minDist = dist;
      bestPlayer = p;
    }
  });
  if (bestPlayer) {
    userPlayer.isUser = false;
    userPlayer.charging = false;
    bestPlayer.isUser = true;
    userPlayer = bestPlayer;
  }
}

function resolveCircleCollision(c1, c2, restitution = 0.75) {
  if ((c1 === ball || c2 === ball) && ball.z > 15) return;
  const dx = c2.x - c1.x;
  const dy = c2.y - c1.y;
  const dist = Math.hypot(dx, dy);
  const minDist = c1.radius + c2.radius;

  if (dist < minDist && dist > 0) {
    const overlap = minDist - dist;
    const nx = dx / dist;
    const ny = dy / dist;
    const m1 = c1.mass || 1;
    const m2 = c2.mass || 1;
    const totalM = m1 + m2;

    c1.x -= nx * overlap * (m2 / totalM);
    c1.y -= ny * overlap * (m2 / totalM);
    c2.x += nx * overlap * (m1 / totalM);
    c2.y += ny * overlap * (m1 / totalM);

    const impulse = 2 * (nx * (c1.vx - c2.vx) + ny * (c1.vy - c2.vy)) / totalM;
    c1.vx -= impulse * m2 * nx * restitution;
    c1.vy -= impulse * m2 * ny * restitution;
    c2.vx += impulse * m1 * nx * restitution;
    c2.vy += impulse * m1 * ny * restitution;

    if (c1 === ball || c2 === ball) {
      const playerTouch = c1 === ball ? c2 : c1;
      lastTouchTeam = playerTouch.team;
      lastTouchPlayer = playerTouch;
      teamPossession = playerTouch.team;
      ball.z = 0;
      ball.vz = 0;
      if (gameState !== STATES.PLAYING && gameState !== STATES.GOAL_SCORED && gameState !== STATES.MATCH_OVER) {
        gameState = STATES.PLAYING;
      }
    }
  }
}

function update() {
  if (gameState === STATES.PRE_MATCH) return;

  if (gameState === STATES.PLAYING) {
    matchTimeReal += 1 / 60;
    const gameMins = Math.min(90, Math.floor((matchTimeReal / MATCH_DURATION_REAL) * 90));
    document.getElementById('match-timer').innerText = `⏳ ${gameMins.toString().padStart(2, '0')}'`;

    if (teamPossession === 'red') matchStats.possessionFrames.red++;
    else if (teamPossession === 'blue') matchStats.possessionFrames.blue++;

    if (gameMins === 45 && !hasPlayedHalfTime) {
      hasPlayedHalfTime = true;
      isHalfTimeBreak = true;
      gameState = STATES.PRE_MATCH;
      showBanner('HẾT HIỆP 1 — NGHỈ GIẢI LAO', 2500);
      scheduleMatchTimer(() => openSubModal(true), 2300);
      return;
    }

    if (matchTimeReal >= MATCH_DURATION_REAL) {
      gameState = STATES.MATCH_OVER;
      const coinReward = score.red > score.blue ? 5 : (score.red === score.blue ? 2 : 0);
      coins += coinReward;
      localStorage.setItem('haxball_coins', String(coins));
      updateCoinDisplay();
      showBanner(`HẾT GIỜ! BẠN NHẬN +${coinReward} COIN`, 3800);
      scheduleMatchTimer(openStatsModal, 2400);
    }
  }

  autoSwitchPlayer();

  players.forEach(p => {
    if (p.dashCd > 0) p.dashCd -= 1 / 60;
    if (p.dashActive) { p.dashTimer -= 1 / 60; if (p.dashTimer <= 0) p.dashActive = false; }
    if (p.tackleCd > 0) p.tackleCd -= 1 / 60;
    if (p.isTackling) { p.tackleTimer -= 1 / 60; if (p.tackleTimer <= 0) p.isTackling = false; }
    if (p.isDiving) { p.diveTimer -= 1 / 60; if (p.diveTimer <= 0) p.isDiving = false; }

    if (gameState === STATES.PLAYING) {
      const speedCurrent = Math.hypot(p.vx, p.vy);
      if (speedCurrent > 0.5) {
        const drain = p.dashActive ? 0.07 : 0.015;
        const staminaFactor = (150 - p.stamina) / 100;
        p.energy = Math.max(0, p.energy - drain * staminaFactor);
      } else {
        p.energy = Math.min(100, p.energy + 0.01);
      }
    }
  });

  if (userPlayer && gameState !== STATES.MATCH_OVER) {
    let moveX = 0;
    let moveY = 0;
    if (keys['w']) moveY -= 1;
    if (keys['s']) moveY += 1;
    if (keys['a']) moveX -= 1;
    if (keys['d']) moveX += 1;
    if (moveX !== 0 && moveY !== 0) {
      moveX *= 0.7071;
      moveY *= 0.7071;
    }

    const statMult = userPlayer.getStatMult();
    if (keys['q'] && userPlayer.dashCd <= 0 && !userPlayer.dashActive) {
      userPlayer.dashActive = true;
      userPlayer.dashTimer = 1.0 + ((userPlayer.stamina * statMult) / 100) * 1.5;
      userPlayer.dashCd = 6.0 - ((userPlayer.stamina * statMult) / 100) * 2.0;
    }

    let currentSpeed = 2.0 * ((userPlayer.speed * statMult) / 80);
    if (userPlayer.dashActive) currentSpeed *= 1.35;

    userPlayer.vx = moveX * currentSpeed;
    userPlayer.vy = moveY * currentSpeed;

    if (keys['k'] && userPlayer.tackleCd <= 0) {
      userPlayer.tackleCd = 2.5;
      userPlayer.isTackling = true;
      userPlayer.tackleTimer = 0.4;
      const angle = Math.atan2(ball.y - userPlayer.y, ball.x - userPlayer.x);
      const tacklePower = 4.0 + ((userPlayer.tackle * statMult) / 100) * 4.0;
      userPlayer.vx += Math.cos(angle) * tacklePower;
      userPlayer.vy += Math.sin(angle) * tacklePower;
    }

    const activeKey = keys['f'] ? 'f' : keys['g'] ? 'g' : keys['h'] ? 'h' : keys['c'] ? 'c' : null;
    if (activeKey) {
      userPlayer.charging = true;
      userPlayer.chargeType = activeKey;
      if (userPlayer.chargePower === 0) userPlayer.chargePower = 35;
      if (userPlayer.chargePower < 100) userPlayer.chargePower += 4.5;
    }

    if (!userPlayer.charging && !userPlayer.isTackling && ball.z < 5) {
      const dist = Math.hypot(ball.x - userPlayer.x, ball.y - userPlayer.y);
      if (dist < userPlayer.radius + ball.radius + 10) {
        teamPossession = userPlayer.team;
        if (userPlayer.vx !== 0 || userPlayer.vy !== 0) {
          const moveAngle = Math.atan2(userPlayer.vy, userPlayer.vx);
          const targetX = userPlayer.x + Math.cos(moveAngle) * (userPlayer.radius + ball.radius + 2);
          const targetY = userPlayer.y + Math.sin(moveAngle) * (userPlayer.radius + ball.radius + 2);
          ball.x += (targetX - ball.x) * 0.45;
          ball.y += (targetY - ball.y) * 0.45;
          ball.vx = userPlayer.vx;
          ball.vy = userPlayer.vy;
          lastTouchTeam = userPlayer.team;
          lastTouchPlayer = userPlayer;
        }
      }
    }
  }

  // Điều khiển đội Xanh từ đối thủ Online (khi Host đang kết nối)
  const isRemoteControllingBlue = Boolean(isHost && conn && conn.open && remoteBluePlayer);
  if (isRemoteControllingBlue && gameState !== STATES.MATCH_OVER) {
    let rx = 0, ry = 0;
    if (remoteKeys['w']) ry -= 1;
    if (remoteKeys['s']) ry += 1;
    if (remoteKeys['a']) rx -= 1;
    if (remoteKeys['d']) rx += 1;
    if (rx !== 0 && ry !== 0) { rx *= 0.7071; ry *= 0.7071; }
    remoteBluePlayer.vx = rx * 2.5;
    remoteBluePlayer.vy = ry * 2.5;
    if (remoteKeys['f']) executeKick(remoteBluePlayer, 'f', 80);
    else if (remoteKeys['g']) executeKick(remoteBluePlayer, 'g', 70);
  }

  players.forEach(p => {
    const controlledByRemote = isRemoteControllingBlue && p === remoteBluePlayer;
    if (!p.isUser && !controlledByRemote && gameState !== STATES.MATCH_OVER) {
      updateAI(p);
    }
    p.x += p.vx;
    p.y += p.vy;
    p.vx *= 0.82;
    p.vy *= 0.82;
    p.x = Math.max(PITCH.left + p.radius, Math.min(PITCH.right - p.radius, p.x));
    p.y = Math.max(PITCH.top + p.radius, Math.min(PITCH.bottom - p.radius, p.y));
  });

  if (Math.abs(ball.spinX) > 0.001) {
    const currentAngle = Math.atan2(ball.vy, ball.vx) + ball.spinX;
    const currentSpeed = Math.hypot(ball.vx, ball.vy);
    ball.vx = Math.cos(currentAngle) * currentSpeed;
    ball.vy = Math.sin(currentAngle) * currentSpeed;
    ball.spinX *= 0.96;
  }

  ball.x += ball.vx;
  ball.y += ball.vy;
  ball.z += ball.vz;
  ball.vz -= 0.3;

  if (ball.z <= 0) {
    if (ball.vz < -2) ball.vz *= -0.4;
    else { ball.z = 0; ball.vz = 0; }
  }
  ball.vx *= (ball.z > 0 ? 0.99 : ball.friction);
  ball.vy *= (ball.z > 0 ? 0.99 : ball.friction);

  for (let i = 0; i < players.length; i++) {
    resolveCircleCollision(players[i], ball);
    for (let j = i + 1; j < players.length; j++) {
      resolveCircleCollision(players[i], players[j]);
    }
  }

  checkPitchBoundaries();
}

function executeKick(p, type, power) {
  const dist = Math.hypot(ball.x - p.x, ball.y - p.y);
  if (dist > p.radius + ball.radius + 25) return;

  let angle = Math.atan2(ball.y - p.y, ball.x - p.x);
  if (p.vx !== 0 || p.vy !== 0) angle = Math.atan2(p.vy, p.vx);

  if (type === 'f' || type === 'c') {
    const targetGoalY = (p.team === 'red') ? PITCH.top : PITCH.bottom;
    angle = Math.atan2(targetGoalY - ball.y, PITCH.centerX - ball.x);
  }

  let force = (power / 100) * 12;
  const statMult = p.getStatMult();

  if (type === 'f') {
    force = (power / 100) * (6 + (p.shoot * statMult) * 0.08);
    ball.vx = Math.cos(angle) * force;
    ball.vy = Math.sin(angle) * force;
    ball.vz = force * 0.2;
    matchStats.shots[p.team]++;
    recordPlayerStat(p, 'shot');
  } else if (type === 'g') {
    force = (power / 100) * (4 + (p.pass * statMult) * 0.06);
    ball.vx = Math.cos(angle) * force;
    ball.vy = Math.sin(angle) * force;
    ball.vz = 0;
    matchStats.passes[p.team]++;
    recordPlayerStat(p, 'pass');
  } else if (type === 'lob') {
    force = (power / 100) * (5 + (p.pass * statMult) * 0.06);
    ball.vx = Math.cos(angle) * force;
    ball.vy = Math.sin(angle) * force;
    ball.vz = 6 + (power / 100) * 4;
    matchStats.passes[p.team]++;
    recordPlayerStat(p, 'pass');
  } else if (type === 'h') {
    force = (power / 100) * (6 + (p.pass * statMult) * 0.07);
    ball.vx = Math.cos(angle) * force;
    ball.vy = Math.sin(angle) * force;
    ball.vz = 0;
    matchStats.passes[p.team]++;
    recordPlayerStat(p, 'pass');
  } else if (type === 'c') {
    force = (power / 100) * (5 + (p.shoot * statMult) * 0.07);
    ball.vx = Math.cos(angle) * force;
    ball.vy = Math.sin(angle) * force;
    let curveDir = (ball.x > PITCH.centerX) ? -0.035 : 0.035;
    if (p.team === 'blue') curveDir *= -1;
    ball.spinX = curveDir;
    ball.vz = force * 0.1;
    matchStats.shots[p.team]++;
    recordPlayerStat(p, 'shot');
  }

  lastTouchTeam = p.team;
  teamPossession = p.team;
  lastTouchPlayer = p;
  if (gameState !== STATES.PLAYING && gameState !== STATES.GOAL_SCORED && gameState !== STATES.MATCH_OVER) {
    gameState = STATES.PLAYING;
  }
}

function checkPitchBoundaries() {
  if (gameState === STATES.GOAL_SCORED || gameState === STATES.MATCH_OVER) return;

  if (ball.x > GOAL_TOP.left && ball.x < GOAL_TOP.right && ball.z < 35) {
    let isGoal = false;
    let scoringTeam = '';
    if (ball.y < PITCH.top) { score.red++; scoringTeam = 'red'; isGoal = true; }
    else if (ball.y > PITCH.bottom) { score.blue++; scoringTeam = 'blue'; isGoal = true; }

    if (isGoal) {
      document.getElementById('score-text').innerText = `${score.red} - ${score.blue}`;
      const minute = Math.min(90, Math.floor((matchTimeReal / MATCH_DURATION_REAL) * 90));

      let scorerName = 'Phản lưới nhà';
      if (lastTouchPlayer) {
        if (lastTouchPlayer.team === scoringTeam) {
          scorerName = lastTouchPlayer.name;
          recordPlayerStat(lastTouchPlayer, 'goal');
        } else {
          scorerName = `${lastTouchPlayer.name} (Phản lưới)`;
        }
      }

      matchStats.goals.push({ name: scorerName, team: scoringTeam, minute });
      showBanner(`⚽ VÀOOO!!! ${scorerName} (${minute}')`, 3400);
      gameState = STATES.GOAL_SCORED;
      scheduleMatchTimer(resetMatchPositions, 3400);
      return;
    }
  }

  if (ball.x < PITCH.left || ball.x > PITCH.right) {
    const advantageTeam = lastTouchTeam === 'red' ? 'blue' : 'red';
    gameState = STATES.THROW_IN;
    ball.x = ball.x < PITCH.left ? PITCH.left + 15 : PITCH.right - 15;
    ball.vx = 0; ball.vy = 0; ball.vz = 0; ball.z = 0;
    showBanner(`NÉM BIÊN (${advantageTeam === 'red' ? 'ĐỘI ĐỎ' : 'ĐỘI XANH'})`);
    positionSetPieceTaker(advantageTeam, ball.x, ball.y);
    return;
  }

  if (ball.y < PITCH.top || ball.y > PITCH.bottom) {
    const isTop = ball.y < PITCH.top;
    const defendingTeam = isTop ? 'blue' : 'red';
    const attackingTeam = isTop ? 'red' : 'blue';
    ball.vx = 0; ball.vy = 0; ball.vz = 0; ball.z = 0;

    if (lastTouchTeam === defendingTeam) {
      gameState = STATES.CORNER;
      ball.x = ball.x < PITCH.centerX ? PITCH.left + 15 : PITCH.right - 15;
      ball.y = isTop ? PITCH.top + 15 : PITCH.bottom - 15;
      showBanner(`PHẠT GÓC (${attackingTeam === 'red' ? 'ĐỘI ĐỎ' : 'ĐỘI XANH'})`);
      positionSetPieceTaker(attackingTeam, ball.x, ball.y);
    } else {
      gameState = STATES.GOAL_KICK;
      ball.x = PITCH.centerX;
      ball.y = isTop ? PITCH.top + 100 : PITCH.bottom - 100;
      showBanner(`PHÁT BÓNG LÊN (${defendingTeam === 'red' ? 'ĐỘI ĐỎ' : 'ĐỘI XANH'})`);
      positionSetPieceTaker(defendingTeam, ball.x, ball.y);
    }
  }
}

function positionSetPieceTaker(team, bx, by) {
  const taker = players.find(p => p.team === team && p.role !== 'GK');
  if (taker) {
    taker.x = bx + (team === 'red' ? -30 : 30);
    taker.y = by + (by > PITCH.centerY ? -30 : 30);
    if (taker.team === 'red') {
      if (userPlayer) userPlayer.isUser = false;
      taker.isUser = true;
      userPlayer = taker;
    }
  }
}

function updateAI(p) {
  if (gameState === STATES.MATCH_OVER) return;
  const statMult = p.getStatMult();

  if (p.role === 'GK') {
    const goalY = (p.team === 'red') ? PITCH.bottom - 20 : PITCH.top + 20;
    const distToBall = Math.hypot(ball.x - p.x, ball.y - p.y);

    if (distToBall < 180 && distToBall > 40 && !p.isDiving && Math.abs(ball.vx) > 3) {
      p.isDiving = true;
      p.diveTimer = 0.8;
      const diveAngle = Math.atan2(ball.y - p.y, ball.x - p.x);
      p.vx += Math.cos(diveAngle) * 9;
      p.vy += Math.sin(diveAngle) * 9;
    }
    const targetX = Math.max(GOAL_TOP.left + 25, Math.min(GOAL_TOP.right - 25, ball.x));
    const targetY = (distToBall < 130) ? ball.y : goalY;

    if (!p.isDiving) {
      const speed = 2.0 * ((p.speed * statMult) / 80);
      const dx = targetX - p.x;
      const dy = targetY - p.y;
      const len = Math.hypot(dx, dy);
      if (len > 0) {
        p.vx = (dx / len) * Math.min(len, speed);
        p.vy = (dy / len) * Math.min(len, speed);
      }
    }
    if (distToBall < p.radius + ball.radius + 15) executeKick(p, 'f', 85);
    return;
  }

  const ballDist = Math.hypot(ball.x - p.x, ball.y - p.y);
  let targetX = p.homeX;
  let targetY = p.homeY;
  const isAttacking = (teamPossession === p.team);
  const attackDir = p.team === 'red' ? -1 : 1;

  if (isAttacking) {
    if (currentStyle === 'quick-counter') targetY += attackDir * 350;
    else if (currentStyle === 'possession') { targetY += attackDir * 150; targetX += (ball.x - targetX) * 0.4; }
    else if (currentStyle === 'long-ball' && p.role === 'ATT') targetY += attackDir * 500;
    if (p.role === 'RW') targetX += 100;
    if (p.role === 'LW') targetX -= 100;
  } else {
    targetY = p.homeY + (ball.y - PITCH.centerY) * 0.5;
    targetX = p.homeX + (ball.x - PITCH.centerX) * 0.4;
  }

  const isClosest = !players.some(o => o.team === p.team && o !== p && o.role !== 'GK' && Math.hypot(ball.x - o.x, ball.y - o.y) < ballDist);
  if (isClosest && !isAttacking) {
    targetX = ball.x;
    targetY = ball.y;
  }

  if (ballDist < p.radius + ball.radius + 15 && ball.z < 15) {
    const enemyGoalY = (p.team === 'red') ? PITCH.top : PITCH.bottom;
    if (Math.abs(p.y - enemyGoalY) < 400) executeKick(p, 'f', 90);
    else executeKick(p, 'g', 75);
  }

  const dx = targetX - p.x;
  const dy = targetY - p.y;
  const len = Math.hypot(dx, dy);
  const speed = 2.0 * ((p.speed * statMult) / 80);
  if (len > 0) {
    p.vx += (dx / len) * Math.min(len, speed) * 0.15;
    p.vy += (dy / len) * Math.min(len, speed) * 0.15;
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#1f6f3b';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#257e44';
  for (let i = PITCH.top; i < PITCH.bottom; i += 120) {
    ctx.fillRect(PITCH.left, i, PITCH.width, 60);
  }

  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 4;
  ctx.strokeRect(PITCH.left, PITCH.top, PITCH.width, PITCH.height);
  ctx.beginPath();
  ctx.moveTo(PITCH.left, PITCH.centerY);
  ctx.lineTo(PITCH.right, PITCH.centerY);
  ctx.arc(PITCH.centerX, PITCH.centerY, 110, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeRect(PITCH.centerX - 250, PITCH.top, 500, 220);
  ctx.strokeRect(PITCH.centerX - 250, PITCH.bottom - 220, 500, 220);

  ctx.fillStyle = 'rgba(255, 183, 213, 0.2)';
  ctx.fillRect(GOAL_TOP.left, GOAL_TOP.y - PITCH.goalDepth, PITCH.goalWidth, PITCH.goalDepth);
  ctx.strokeRect(GOAL_TOP.left, GOAL_TOP.y - PITCH.goalDepth, PITCH.goalWidth, PITCH.goalDepth);
  ctx.fillRect(GOAL_BOTTOM.left, GOAL_BOTTOM.y, PITCH.goalWidth, PITCH.goalDepth);
  ctx.strokeRect(GOAL_BOTTOM.left, GOAL_BOTTOM.y, PITCH.goalWidth, PITCH.goalDepth);

  if (userPlayer) {
    ctx.beginPath();
    ctx.arc(userPlayer.x, userPlayer.y, userPlayer.radius + 12, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 107, 157, 0.75)';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.save();
    ctx.beginPath();
    ctx.setLineDash([8, 6]);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.lineWidth = 2.5;
    ctx.moveTo(ball.x, ball.y);
    let aimAngle = Math.atan2(ball.y - userPlayer.y, ball.x - userPlayer.x);
    if (userPlayer.vx !== 0 || userPlayer.vy !== 0) aimAngle = Math.atan2(userPlayer.vy, userPlayer.vx);
    if (keys['f'] || keys['c']) {
      const targetGoalY = (userPlayer.team === 'red') ? PITCH.top : PITCH.bottom;
      aimAngle = Math.atan2(targetGoalY - ball.y, PITCH.centerX - ball.x);
    }
    ctx.lineTo(ball.x + Math.cos(aimAngle) * 250, ball.y + Math.sin(aimAngle) * 250);
    ctx.stroke();
    ctx.restore();
  }

  players.forEach(p => {
    ctx.beginPath();
    if (p.isDiving) ctx.ellipse(p.x, p.y, p.radius * 1.5, p.radius * 0.8, Math.atan2(p.vy, p.vx), 0, Math.PI * 2);
    else ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);

    let color = p.team === 'red' ? '#f43f5e' : '#0ea5e9';
    if (p.role === 'GK') color = p.team === 'red' ? '#a855f7' : '#14b8a6';
    if (p.dashActive) color = '#f59e0b';
    if (p.isTackling) color = '#ec4899';

    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = p.isUser ? 4 : 2;
    ctx.strokeStyle = p.isUser ? '#fde047' : '#ffffff';
    ctx.stroke();

    const barWidth = 26;
    const barHeight = 4;
    const barX = p.x - barWidth / 2;
    const barY = p.y - p.radius - 12;

    ctx.fillStyle = '#090218';
    ctx.fillRect(barX - 1, barY - 1, barWidth + 2, barHeight + 2);
    let energyColor = '#34d399';
    if (p.energy < 50) energyColor = '#fbbf24';
    if (p.energy < 15) energyColor = '#f43f5e';
    ctx.fillStyle = energyColor;
    ctx.fillRect(barX, barY, (p.energy / 100) * barWidth, barHeight);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(p.name, p.x, barY - 6);

    if (p.charging) {
      ctx.fillStyle = lobReady ? '#34d399' : '#fbbf24';
      ctx.fillRect(p.x - 20, p.y + 25, (p.chargePower / 100) * 40, 6);
      ctx.strokeStyle = '#000';
      ctx.strokeRect(p.x - 20, p.y + 25, 40, 6);
    }
  });

  const shadowOffset = ball.z * 0.5;
  const ballScale = ball.radius + (ball.z * 0.3);
  ctx.beginPath();
  ctx.arc(ball.x + shadowOffset, ball.y + shadowOffset, ball.radius, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(ball.x, ball.y - ball.z, ballScale, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#090218';
  ctx.stroke();
}

// PeerJS Online Solo
let peer = null;
let conn = null;
let isHost = false;

function openRoomModal() {
  document.getElementById('roomModal').style.display = 'flex';
}

function hostRoom() {
  if (typeof Peer === 'undefined') {
    document.getElementById('connection-status').innerHTML = '❌ Không tải được thư viện PeerJS (cần kết nối mạng).';
    return;
  }
  const roomId = 'HAX-' + Math.floor(1000 + Math.random() * 9000);
  document.getElementById('connection-status').innerHTML = '⏳ Đang kết nối server tạo phòng...';
  peer = new Peer(roomId);
  isHost = true;

  peer.on('open', id => {
    document.getElementById('connection-status').innerHTML = `✅ Đã tạo phòng! ID của bạn là: <b>${id}</b><br>(Copy và gửi ID này cho bạn bè)`;
    document.getElementById('join-room-id').value = id;
  });

  peer.on('connection', connection => {
    conn = connection;
    conn.on('open', () => {
      document.getElementById('connection-status').innerHTML = '🎮 Có người chơi tham gia! Bắt đầu...';
      setTimeout(() => closeModal('roomModal'), 1200);
    });
    conn.on('data', handleNetworkData);
  });

  peer.on('error', err => {
    document.getElementById('connection-status').innerHTML = `❌ Lỗi: ${err.type}`;
  });
}

function joinRoom() {
  if (typeof Peer === 'undefined') {
    document.getElementById('connection-status').innerHTML = '❌ Không tải được thư viện PeerJS.';
    return;
  }
  const roomId = document.getElementById('join-room-id').value.trim();
  if (!roomId) return alert('Vui lòng nhập ID phòng!');
  document.getElementById('connection-status').innerHTML = `⏳ Đang kết nối tới phòng ${roomId}...`;
  peer = new Peer();
  isHost = false;

  peer.on('open', () => {
    conn = peer.connect(roomId, { reliable: true });
    conn.on('open', () => {
      document.getElementById('connection-status').innerHTML = '🎮 Đã kết nối thành công! Vào trận...';
      const blueAttacker = players.find(p => p.team === 'blue' && p.role === 'ATT');
      if (blueAttacker) {
        if (userPlayer) userPlayer.isUser = false;
        blueAttacker.isUser = true;
        userPlayer = blueAttacker;
      }
      setTimeout(() => closeModal('roomModal'), 1200);
    });
    conn.on('error', () => {
      document.getElementById('connection-status').innerHTML = '❌ Không thể vào phòng.';
    });
  });

  peer.on('error', () => {
    document.getElementById('connection-status').innerHTML = '❌ Lỗi: Không tìm thấy ID phòng.';
  });
}

function handleNetworkData(data) {
  if (isHost && data && data.type === 'INPUT') {
    remoteKeys = data.keys || {};
  }
}

function sendNetworkInput() {
  if (conn && conn.open && !isHost) {
    conn.send({ type: 'INPUT', keys: { w: !!keys.w, a: !!keys.a, s: !!keys.s, d: !!keys.d, f: !!keys.f, g: !!keys.g } });
  }
}

function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

// Khởi tạo đội hình mặc định ngay khi mở trang để tránh lỗi null khi mở Shop sớm
updateCoinDisplay();
createTeams(currentMode, currentTactics);
gameState = STATES.PRE_MATCH;
gameLoop();
