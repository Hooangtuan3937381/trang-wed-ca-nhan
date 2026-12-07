/**
 * Hoàng Thiên Đế — Côn Bằng Pháp
 * Ported to HTML5 Canvas Engine from Pygame
 */

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const introVideo = document.getElementById('introVideo');

// Kích thước màn hình động tràn viền toàn màn hình (Full Screen)
let SCREEN_WIDTH = window.innerWidth;
let SCREEN_HEIGHT = window.innerHeight;
const MAP_WIDTH = 5000;
const MAP_HEIGHT = 3800;

function resizeCanvas() {
  SCREEN_WIDTH = window.innerWidth;
  SCREEN_HEIGHT = window.innerHeight;
  canvas.width = SCREEN_WIDTH;
  canvas.height = SCREEN_HEIGHT;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Hệ thống âm thanh tổng hợp Web Audio API
class GameAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }
  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) this.ctx = new AudioContext();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }
  playHit() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(30, this.ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.1);
      osc.connect(gain); gain.connect(this.ctx.destination);
      osc.start(); osc.stop(this.ctx.currentTime + 0.1);
    } catch(e){}
  }
  playSkillCast() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(280, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(840, this.ctx.currentTime + 0.35);
      gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.35);
      osc.connect(gain); gain.connect(this.ctx.destination);
      osc.start(); osc.stop(this.ctx.currentTime + 0.35);
    } catch(e){}
  }
  playExplosion() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(120, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(25, this.ctx.currentTime + 0.6);
      gain.gain.setValueAtTime(0.25, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.6);
      osc.connect(gain); gain.connect(this.ctx.destination);
      osc.start(); osc.stop(this.ctx.currentTime + 0.6);
    } catch(e){}
  }
}
const sfx = new GameAudio();

// ==================== TẢI TÀI NGUYÊN HÌNH ẢNH ====================
function createSafeImage(src) {
  const img = new Image();
  img.src = src;
  img.loaded = false;
  img.onload = () => { img.loaded = true; };
  return img;
}

const mapImg = createSafeImage('map.jpg');
const playerImg = createSafeImage('hoang_thien_de.png');
const galaxyImg = createSafeImage('image_780750.jpg');
const giantHandImg = createSafeImage('image_78072b.png');
const pinkTreeImg = createSafeImage('image_1303808.png');
const kunpengImg = createSafeImage('image_5d3d0a.png');

// Vẽ đồ họa thủ công tạo sẵn (Fallback/Procedural)
function createGoldenBirdCanvas() {
  const c = document.createElement('canvas');
  c.width = 180; c.height = 120;
  const cx = c.getContext('2d');
  cx.fillStyle = '#ffd700'; cx.strokeStyle = '#ff8c00'; cx.lineWidth = 4;
  cx.beginPath();
  cx.moveTo(180, 60); cx.lineTo(72, 0); cx.lineTo(0, 24); cx.lineTo(36, 60); cx.lineTo(0, 96); cx.lineTo(72, 120);
  cx.closePath(); cx.fill(); cx.stroke();
  return c;
}

function createBlueBeastCanvas() {
  const c = document.createElement('canvas');
  c.width = 180; c.height = 120;
  const cx = c.getContext('2d');
  cx.fillStyle = '#00b4ff'; cx.strokeStyle = '#0050c8'; cx.lineWidth = 4;
  cx.beginPath();
  cx.moveTo(0, 60); cx.lineTo(108, 12); cx.lineTo(180, 36); cx.lineTo(144, 60); cx.lineTo(180, 84); cx.lineTo(108, 108);
  cx.closePath(); cx.fill(); cx.stroke();
  return c;
}

function createTaijiCanvas() {
  const c = document.createElement('canvas');
  const size = 220; c.width = size; c.height = size;
  const cx = c.getContext('2d');
  const r = size / 2;
  // Vòng ngoài
  cx.fillStyle = '#ffd700';
  cx.beginPath(); cx.arc(r, r, r - 5, 0, Math.PI * 2); cx.fill();
  cx.fillStyle = '#0f1932';
  cx.beginPath(); cx.arc(r, r, r - 12, -Math.PI / 2, Math.PI / 2); cx.fill();
  cx.fillStyle = '#ffd700';
  cx.beginPath(); cx.arc(r, r + r / 2, r / 2, 0, Math.PI * 2); cx.fill();
  cx.fillStyle = '#0f1932';
  cx.beginPath(); cx.arc(r, r / 2, r / 2, 0, Math.PI * 2); cx.fill();
  cx.fillStyle = '#ffd700';
  cx.beginPath(); cx.arc(r, r / 2, r / 6, 0, Math.PI * 2); cx.fill();
  cx.fillStyle = '#0f1932';
  cx.beginPath(); cx.arc(r, r + r / 2, r / 6, 0, Math.PI * 2); cx.fill();
  return c;
}

const goldenBirdCanvas = createGoldenBirdCanvas();
const blueBeastCanvas = createBlueBeastCanvas();
const taijiCanvas = createTaijiCanvas();

// ==================== HỆ THỐNG TU VI & SÁT THƯƠNG ====================
const CULTIVATION_STAGES = ["Ban Huyết Cảnh", "Động Thiên Cảnh", "Hóa Linh Cảnh", "Minh Văn Cảnh", "Trận Liệt Cảnh", "Tôn Giả Cảnh", "Thần Hỏa Cảnh"];
const EXP_THRESHOLDS = [150, 450, 1500, 4500, 15000, 50000, 9999999];

function getDamageMultiplier(atkLvl, defLvl) {
  return Math.pow(1.5, atkLvl - defLvl);
}

// Rung màn hình
let shakeTimer = 0;
let shakeIntensity = 0;
function triggerShake(duration, intensity) {
  shakeTimer = duration;
  shakeIntensity = intensity;
}

// ==================== CÁC HIỆU ỨNG ====================
let particles = [];
let floatingTexts = [];
let projectiles = [];
let shockwaves = [];
let fallingPetals = [];

class Petal {
  constructor(x, y) {
    this.x = x; this.y = y;
    this.vx = -(Math.random() * 1.1 + 0.4);
    this.vy = Math.random() * 1.5 + 1.0;
    this.size = Math.random() * 4 + 4;
    this.rotation = Math.random() * Math.PI * 2;
    this.rotSpeed = (Math.random() - 0.5) * 0.08;
  }
  update() {
    this.x += this.vx + Math.sin(this.y * 0.02) * 0.6;
    this.y += this.vy;
    this.rotation += this.rotSpeed;
    if (this.y > MAP_HEIGHT || this.x < 0) {
      this.y = Math.random() * (MAP_HEIGHT / 2);
      this.x = Math.random() * MAP_WIDTH;
    }
  }
  draw(ctx, camX, camY) {
    const px = this.x - camX;
    const py = this.y - camY;
    if (px >= -30 && px <= SCREEN_WIDTH + 30 && py >= -30 && py <= SCREEN_HEIGHT + 30) {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(this.rotation);
      ctx.fillStyle = 'rgba(255, 182, 193, 0.85)';
      ctx.beginPath();
      ctx.ellipse(0, 0, this.size * 1.8, this.size, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}

class Shockwave {
  constructor(x, y, maxR, color, width = 12) {
    this.x = x; this.y = y; this.r = 10; this.maxR = maxR;
    this.color = color; this.width = width; this.alive = true;
  }
  update() {
    this.r += 26;
    if (this.r >= this.maxR) this.alive = false;
  }
  draw(ctx, camX, camY) {
    if (!this.alive) return;
    const alpha = Math.max(0, 1 - this.r / this.maxR);
    ctx.save();
    ctx.strokeStyle = this.color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = this.width;
    ctx.beginPath();
    ctx.arc(this.x - camX, this.y - camY, this.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

class FloatingText {
  constructor(x, y, text, color, size = 16) {
    this.x = x; this.y = y; this.text = text; this.color = color;
    this.size = size; this.life = 55;
  }
  update() {
    this.y -= 1.8;
    this.life--;
  }
  draw(ctx, camX, camY) {
    if (this.life <= 0) return;
    ctx.save();
    ctx.font = `bold ${this.size}px 'Segoe UI', sans-serif`;
    ctx.fillStyle = this.color;
    ctx.globalAlpha = Math.max(0, this.life / 55);
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0,0,0,0.8)';
    ctx.shadowBlur = 6;
    ctx.fillText(this.text, this.x - camX, this.y - camY);
    ctx.restore();
  }
}

class Particle {
  constructor(x, y, vx, vy, color, size, life) {
    this.x = x; this.y = y; this.vx = vx; this.vy = vy;
    this.color = color; this.size = size; this.life = life; this.maxLife = life;
  }
  update() {
    this.x += this.vx; this.y += this.vy; this.life--;
    this.size = Math.max(0, this.size - 0.1);
  }
  draw(ctx, camX, camY) {
    if (this.life <= 0 || this.size <= 0) return;
    ctx.save();
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x - camX, this.y - camY, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

class Projectile {
  constructor(x, y, angle, speed, color, dmg, owner, isSkill = false) {
    this.x = x; this.y = y; this.angle = angle; this.speed = speed;
    this.color = color; this.damage = dmg; this.owner = owner; this.life = 80;
    this.size = isSkill ? 14 : 7;
  }
  update() {
    this.x += Math.cos(this.angle) * this.speed;
    this.y += Math.sin(this.angle) * this.speed;
    this.life--;
    particles.push(new Particle(this.x, this.y, (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 2, this.color, this.size * 0.6, 12));
  }
  draw(ctx, camX, camY) {
    ctx.save();
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x - camX, this.y - camY, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(this.x - camX, this.y - camY, this.size / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// ==================== CÂY CỐI & MÔI TRƯỜNG THÁI CỔ ====================
class EnvObject {
  constructor(x, y) {
    this.x = x; this.y = y;
    this.w = 220; this.h = 260;
  }
  draw(ctx, camX, camY) {
    const px = this.x - camX;
    const py = this.y - camY;
    if (px >= -250 && px <= SCREEN_WIDTH + 250 && py >= -280 && py <= SCREEN_HEIGHT + 280) {
      if (pinkTreeImg.loaded) {
        ctx.drawImage(pinkTreeImg, px, py, this.w, this.h);
      } else {
        ctx.fillStyle = 'rgba(255, 182, 193, 0.8)';
        ctx.beginPath();
        ctx.arc(px + 110, py + 120, 80, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

const envObjects = [];
for (let i = 0; i < 60; i++) {
  envObjects.push(new EnvObject(Math.random() * (MAP_WIDTH - 400) + 200, Math.random() * (MAP_HEIGHT - 400) + 200));
}

// ==================== NHÂN VẬT & CHIẾN ĐẤU ====================
class Character {
  constructor(x, y, name, color, faction, aiType, customImg = null, baseLevel = 0) {
    this.x = x; this.y = y; this.name = name; this.color = color;
    this.faction = faction; this.aiType = aiType; this.customImg = customImg;
    this.width = customImg ? 48 : 36;
    this.height = customImg ? 68 : 55;
    this.speed = faction === 'enemy' ? (Math.random() * 1.0 + 3.0) : 4.6;
    this.level = baseLevel; this.exp = 0;
    this.baseHp = faction === 'enemy' ? 400 : 700;
    this.maxHp = this.baseHp + (this.level * 500);
    this.hp = this.maxHp;
    this.atkTimer = 0;
    this.skillCd = Math.floor(Math.random() * 170) + 80;
    this.target = null;
    this.wanderTarget = { x, y };
    this.wanderTimer = 0;
  }

  tuViName() {
    return CULTIVATION_STAGES[Math.min(this.level, CULTIVATION_STAGES.length - 1)];
  }

  gainExp(amount) {
    if (this.level >= EXP_THRESHOLDS.length - 1) return;
    this.exp += amount;
    if (this.exp >= EXP_THRESHOLDS[this.level]) {
      this.exp -= EXP_THRESHOLDS[this.level];
      this.level++;
      this.maxHp += 500;
      this.hp = this.maxHp;
      floatingTexts.push(new FloatingText(this.x + this.width / 2, this.y - 25, `ĐỘT PHÁ: ${this.tuViName()}`, '#ffd700', 22));
      triggerShake(12, 6);
      sfx.playSkillCast();
    }
  }

  respawn() {
    this.x = Math.random() * (MAP_WIDTH - 1000) + 500;
    this.y = Math.random() * (MAP_HEIGHT - 1000) + 500;
    this.hp = this.maxHp;
    floatingTexts.push(new FloatingText(this.x, this.y, `${this.name} TÁI SINH!`, '#64ff64', 24));
  }

  updateAi(allChars, domain) {
    if (this.hp <= 0) return;
    const speedMod = (domain && domain.active && this !== player) ? 0.25 : 1.0;
    let minDist = Infinity;
    this.target = null;

    for (const other of allChars) {
      if (other !== this && other.hp > 0) {
        const dist = Math.hypot(other.x - this.x, other.y - this.y);
        if (dist < minDist) {
          if (this.aiType === 'bot' && other.faction !== 'enemy') {
            minDist = dist; this.target = other;
          } else if (this.aiType === 'ai_hero') {
            minDist = dist; this.target = other;
          }
        }
      }
    }

    let rx = 0, ry = 0;
    if (this.x < 350) rx = (350 - this.x) * 0.05;
    else if (this.x > MAP_WIDTH - 350) rx = -((this.x - (MAP_WIDTH - 350)) * 0.05);
    if (this.y < 350) ry = (350 - this.y) * 0.05;
    else if (this.y > MAP_HEIGHT - 350) ry = -((this.y - (MAP_HEIGHT - 350)) * 0.05);

    this.skillCd--;

    if (this.aiType === 'bot') {
      if (this.target && minDist < 800) {
        const dx = this.target.x - this.x;
        const dy = this.target.y - this.y;
        if (minDist > 0) {
          this.x += (dx / minDist) * this.speed * speedMod + rx;
          this.y += (dy / minDist) * this.speed * speedMod + ry;
        }
        if (minDist < 280 && this.skillCd <= 0) {
          this.skillCd = 200;
          const angle = Math.atan2(dy, dx);
          projectiles.push(new Projectile(this.x + this.width / 2, this.y + this.height / 2, angle, 9.0, '#dc1e32', Math.floor(Math.random() * 100) + 200, this, true));
          sfx.playHit();
        }
      }
    } else if (this.aiType === 'ai_hero') {
      if (this.target && minDist < 850) {
        const dx = this.target.x - this.x;
        const dy = this.target.y - this.y;
        if (minDist > 220) {
          this.x += (dx / minDist) * this.speed * speedMod + rx;
          this.y += (dy / minDist) * this.speed * speedMod + ry;
        } else if (minDist < 140) {
          this.x -= (dx / minDist) * this.speed * speedMod - rx;
          this.y -= (dy / minDist) * this.speed * speedMod - ry;
        }

        const angle = Math.atan2(dy, dx);
        const pColor = this.name.includes('Tiêu Viêm') ? '#ff641e' : '#00f0ff';
        this.atkTimer--;
        if (this.atkTimer <= 0) {
          this.atkTimer = 40;
          projectiles.push(new Projectile(this.x + this.width / 2, this.y + this.height / 2, angle, 14.0, pColor, Math.floor(Math.random() * 30) + 60, this));
        }
        if (this.skillCd <= 0) {
          this.skillCd = 180;
          [-0.25, 0, 0.25].forEach(offset => {
            projectiles.push(new Projectile(this.x + this.width / 2, this.y + this.height / 2, angle + offset, 15.0, pColor, Math.floor(Math.random() * 80) + 180, this, true));
          });
        }
      } else {
        this.wanderTimer--;
        if (this.wanderTimer <= 0) {
          this.wanderTarget = {
            x: Math.random() * (MAP_WIDTH - 1000) + 500,
            y: Math.random() * (MAP_HEIGHT - 1000) + 500
          };
          this.wanderTimer = Math.floor(Math.random() * 130) + 120;
        }
        const wx = this.wanderTarget.x - this.x;
        const wy = this.wanderTarget.y - this.y;
        const wdist = Math.hypot(wx, wy);
        if (wdist > 0) {
          this.x += (wx / wdist) * (this.speed * 0.6 * speedMod) + rx;
          this.y += (wy / wdist) * (this.speed * 0.6 * speedMod) + ry;
        }
      }
    }

    this.x = Math.max(20, Math.min(this.x, MAP_WIDTH - this.width - 20));
    this.y = Math.max(20, Math.min(this.y, MAP_HEIGHT - this.height - 20));
  }

  draw(ctx, camX, camY) {
    if (this.hp <= 0) return;
    const px = this.x - camX;
    const py = this.y - camY;

    // Bóng dưới chân
    ctx.save();
    ctx.fillStyle = 'rgba(8, 16, 12, 0.55)';
    ctx.beginPath();
    ctx.ellipse(px + this.width / 2, py + this.height - 2, this.width / 2, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hào quang Hoang Thiên Đế
    if (this.name === 'Hoang Thiên Đế') {
      ctx.strokeStyle = 'rgba(255, 215, 0, 0.45)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(px + this.width / 2, py + this.height, 28, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Vẽ Sprite nhân vật
    if (this.customImg && this.customImg.loaded) {
      ctx.drawImage(this.customImg, px, py, this.width, this.height);
    } else {
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(px, py, this.width, this.height, 8) : ctx.rect(px, py, this.width, this.height);
      ctx.fill();
    }

    // Thanh máu
    const barX = px + (this.width - 50) / 2;
    const barY = py - 16;
    const barW = 50;
    ctx.fillStyle = '#141419';
    ctx.fillRect(barX, barY, barW, 6);
    ctx.fillStyle = this.faction === 'enemy' ? '#ff3c3c' : '#28f064';
    ctx.fillRect(barX, barY, Math.max(0, (this.hp / this.maxHp) * barW), 6);

    // Tên & Cảnh giới
    ctx.font = "bold 11px 'Segoe UI', sans-serif";
    ctx.fillStyle = this.faction === 'enemy' ? '#ffa0a0' : '#8ce6ff';
    ctx.textAlign = 'center';
    ctx.fillText(`${this.name} [${this.tuViName()}]`, px + this.width / 2, barY - 4);
    ctx.restore();
  }
}

// ==================== CHIÊU THỨC CÔN BẰNG PHÁP 3 GIAI ĐOẠN ====================
class KunpengSkill {
  constructor(owner) {
    this.owner = owner;
    this.centerX = owner.x + owner.width / 2;
    this.centerY = owner.y - 120;
    this.phase = 'STAGE1_CLASH';
    this.timer = 0;
    this.angle = -Math.PI / 2;
    this.hitTargets = new Set();

    this.birdX = this.centerX - 350;
    this.beastX = this.centerX + 350;
    this.kunX = this.centerX;
    this.kunY = this.centerY;

    triggerShake(15, 8);
    floatingTexts.push(new FloatingText(owner.x, owner.y - 50, "CÔN BẰNG PHÁP: THỦY TỔ THỨC TỈNH!", "#00dcff", 26));
    sfx.playSkillCast();
  }

  update(allTargets) {
    this.timer++;
    if (this.phase === 'STAGE1_CLASH') {
      this.birdX += 12;
      this.beastX -= 12;
      particles.push(new Particle(this.birdX, this.centerY, (Math.random() - 0.5) * 4, (Math.random() - 0.5) * 4, '#ffd700', 8, 20));
      particles.push(new Particle(this.beastX, this.centerY, (Math.random() - 0.5) * 4, (Math.random() - 0.5) * 4, '#00c8ff', 8, 20));

      if (this.birdX >= this.beastX - 30 || this.timer >= 30) {
        this.phase = 'STAGE2_TAIJI';
        this.timer = 0;
        triggerShake(25, 14);
        shockwaves.push(new Shockwave(this.centerX, this.centerY, 350, '#ffd700', 12));
        floatingTexts.push(new FloatingText(this.owner.x, this.owner.y - 60, "ÂM DƯƠNG THÁI CỰC LUÂN CHUYỂN!", "#ffd700", 28));
        sfx.playExplosion();
      }
    } else if (this.phase === 'STAGE2_TAIJI') {
      for (let i = 0; i < 4; i++) {
        const ang = Math.random() * Math.PI * 2;
        const rad = Math.random() * 100 + 20;
        particles.push(new Particle(this.centerX + Math.cos(ang) * rad, this.centerY + Math.sin(ang) * rad, -Math.sin(ang) * 4, Math.cos(ang) * 4, Math.random() > 0.5 ? '#ffd700' : '#00dcff', 7, 25));
      }
      if (this.timer >= 35) {
        this.phase = 'STAGE3_TRANSFORM_SOAR';
        this.timer = 0;
        triggerShake(35, 20);
        shockwaves.push(new Shockwave(this.centerX, this.centerY, 550, '#00dcff', 16));
        floatingTexts.push(new FloatingText(this.owner.x, this.owner.y - 70, "CÔN BẰNG THÁI CỔ HOÀN CHỈNH THUẦN THỤC!", "#ff64ff", 30));
        sfx.playExplosion();
      }
    } else if (this.phase === 'STAGE3_TRANSFORM_SOAR') {
      // Tìm kẻ thù gần nhất để lao vào
      const aliveEnemies = allTargets.filter(b => b !== this.owner && b.hp > 0);
      let tgt = null;
      let minD = Infinity;
      for (const e of aliveEnemies) {
        const d = Math.hypot(e.x - this.kunX, e.y - this.kunY);
        if (d < minD) { minD = d; tgt = e; }
      }

      if (tgt) {
        const targetAng = Math.atan2(tgt.y - this.kunY, tgt.x - this.kunX);
        const fullTurn = Math.PI * 2;
        const diff = (((targetAng - this.angle + Math.PI) % fullTurn) + fullTurn) % fullTurn - Math.PI;
        this.angle += diff * 0.1;
      }

      this.kunX += Math.cos(this.angle) * 11.0;
      this.kunY += Math.sin(this.angle) * 11.0;

      for (let i = 0; i < 4; i++) {
        particles.push(new Particle(this.kunX, this.kunY, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8, Math.random() > 0.5 ? '#00dcff' : '#ffd700', 9, 20));
      }

      for (const t of allTargets) {
        if (t !== this.owner && !this.hitTargets.has(t) && t.hp > 0) {
          if (Math.hypot((t.x + t.width / 2) - this.kunX, (t.y + t.height / 2) - this.kunY) < 150) {
            const dmg = Math.floor((Math.random() * 150 + 350) * getDamageMultiplier(this.owner.level, t.level));
            t.hp -= dmg;
            this.hitTargets.add(t);
            triggerShake(20, 18);
            shockwaves.push(new Shockwave(this.kunX, this.kunY, 320, '#ffd700', 8));
            floatingTexts.push(new FloatingText(t.x, t.y, "-CÔN BẰNG TRẬN SÁT", "#ff3232", 24));
            if (t.hp <= 0) {
              this.owner.gainExp(45 + t.level * 20);
            }
            sfx.playHit();
          }
        }
      }

      if (this.timer >= 200 || (tgt && Math.hypot(tgt.x - this.kunX, tgt.y - this.kunY) < 30)) {
        this.phase = 'EXPLODE';
        this.timer = 0;
        triggerShake(45, 28);
        shockwaves.push(new Shockwave(this.kunX, this.kunY, 800, '#00b4ff', 18));
        shockwaves.push(new Shockwave(this.kunX, this.kunY, 600, '#ffdc64', 14));
        sfx.playExplosion();
      }
    } else if (this.phase === 'EXPLODE') {
      if (this.timer === 1) {
        for (let i = 0; i < 90; i++) {
          const shAng = Math.random() * Math.PI * 2;
          const shSpeed = Math.random() * 14 + 2;
          const colors = ['#ffd700', '#00dcff', '#ffffff', '#1e3c64'];
          const shColor = colors[Math.floor(Math.random() * colors.length)];
          particles.push(new Particle(this.kunX, this.kunY, Math.cos(shAng) * shSpeed, Math.sin(shAng) * shSpeed, shColor, Math.random() * 7 + 4, Math.floor(Math.random() * 20) + 25));
        }
      }
      if (this.timer >= 45) this.phase = 'EXPIRED';
    }
  }

  draw(ctx, camX, camY) {
    const cx = this.centerX - camX;
    const cy = this.centerY - camY;

    if (this.phase === 'STAGE1_CLASH') {
      ctx.drawImage(goldenBirdCanvas, this.birdX - camX - 90, cy - 60);
      ctx.drawImage(blueBeastCanvas, this.beastX - camX - 90, cy - 60);
    } else if (this.phase === 'STAGE2_TAIJI') {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(this.timer * 0.25);
      ctx.drawImage(taijiCanvas, -110, -110);
      ctx.restore();
    } else if (this.phase === 'STAGE3_TRANSFORM_SOAR') {
      ctx.save();
      ctx.translate(this.kunX - camX, this.kunY - camY);
      ctx.rotate(this.angle + Math.PI / 2);
      if (kunpengImg.loaded) {
        ctx.drawImage(kunpengImg, -190, -130, 380, 260);
      } else {
        ctx.fillStyle = '#00dcff';
        ctx.beginPath();
        ctx.moveTo(0, -80); ctx.lineTo(120, 80); ctx.lineTo(0, 40); ctx.lineTo(-120, 80);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
  }
}

// ==================== LÃNH ĐỊA VŨ TRỤ (DOMAIN EXPANSION) ====================
class DomainExpansion {
  constructor(owner) {
    this.owner = owner;
    this.active = true;
    this.alpha = 0;
    this.timer = 0;
    this.phase = 'FADE_IN';
    this.trappedEnemies = [];
    this.illusionPos = null;
    this.handY = -1000;
    triggerShake(25, 12);
    floatingTexts.push(new FloatingText(owner.x, owner.y - 60, "LÃNH ĐỊA VŨ TRỤ: TINH HÀ CHI TRƯỢNG!", "#ffd7ff", 28));
    sfx.playSkillCast();
  }

  triggerIllusion(attacker) {
    this.phase = 'ILLUSION';
    this.timer = 0;
    this.illusionPos = { x: this.owner.x, y: this.owner.y };
    this.owner.hp = this.owner.maxHp;
    this.owner.x = Math.max(40, this.owner.x - 350);
    floatingTexts.push(new FloatingText(this.illusionPos.x, this.illusionPos.y, "ẢO ẢNH PHÂN THÂN TỐI THƯỢNG!", "#64ffff", 32));
    for (let i = 0; i < 50; i++) {
      particles.push(new Particle(this.illusionPos.x, this.illusionPos.y, (Math.random() - 0.5) * 12, (Math.random() - 0.5) * 12, '#00ffff', 9, 35));
    }
    triggerShake(20, 10);
  }

  update(allChars) {
    if (!this.active) return;
    this.timer++;

    if (this.phase === 'FADE_IN') {
      this.alpha = Math.min(1, this.alpha + 0.03);
      if (this.alpha >= 1) {
        this.phase = 'GALAXY';
        this.trappedEnemies = allChars.filter(c => c !== this.owner && Math.hypot(c.x - this.owner.x, c.y - this.owner.y) < 1600);
      }
    } else if (this.phase === 'ILLUSION') {
      if (this.timer > 35) {
        this.phase = 'HAND_DROP';
        this.timer = 0;
        this.handY = -1000;
        triggerShake(55, 6);
      }
    } else if (this.phase === 'HAND_DROP') {
      this.handY += 42;
      if (this.handY >= this.illusionPos.y - 480) {
        this.phase = 'CRUSH';
        this.timer = 0;
        triggerShake(50, 35);
        shockwaves.push(new Shockwave(this.illusionPos.x, this.illusionPos.y, 950, '#3cb4ff', 16));
        shockwaves.push(new Shockwave(this.illusionPos.x, this.illusionPos.y, 650, '#ffdc50', 12));
        sfx.playExplosion();

        for (const enemy of this.trappedEnemies) {
          enemy.hp -= 999999;
          floatingTexts.push(new FloatingText(enemy.x, enemy.y, "-999999 DIỆT THẾ HỦY DIỆT", "#ff0000", 35));
          this.owner.gainExp(60 + enemy.level * 25);
        }
      }
    } else if (this.phase === 'CRUSH') {
      if (this.timer > 50) this.phase = 'CHECK_DEAD';
    } else if (this.phase === 'CHECK_DEAD') {
      if (this.trappedEnemies.every(e => e.hp <= 0) || this.timer > 180) {
        this.phase = 'FADE_OUT';
      }
    } else if (this.phase === 'FADE_OUT') {
      this.alpha = Math.max(0, this.alpha - 0.03);
      if (this.alpha <= 0) this.active = false;
    }
  }

  draw(ctx, camX, camY) {
    if (this.alpha > 0) {
      ctx.save();
      ctx.globalAlpha = this.alpha;
      if (galaxyImg.loaded) {
        ctx.drawImage(galaxyImg, 0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
      } else {
        ctx.fillStyle = '#050a19';
        ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
      }
      ctx.restore();
    }

    if (['HAND_DROP', 'CRUSH', 'CHECK_DEAD'].includes(this.phase) && this.illusionPos) {
      const hx = this.illusionPos.x - 350 - camX;
      const hy = this.handY - camY;
      ctx.save();
      if (giantHandImg.loaded) {
        ctx.shadowColor = '#3cb4ff';
        ctx.shadowBlur = 40;
        ctx.drawImage(giantHandImg, hx, hy, 700, 800);
      } else {
        ctx.fillStyle = 'rgba(50, 150, 255, 0.9)';
        ctx.beginPath();
        ctx.arc(hx + 350, hy + 400, 300, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}

// ==================== KHỞI TẠO ĐỐI TƯỢNG TRÒ CHƠI ====================
for (let i = 0; i < 350; i++) {
  fallingPetals.push(new Petal(Math.random() * MAP_WIDTH, Math.random() * MAP_HEIGHT));
}

const player = new Character(MAP_WIDTH / 2, MAP_HEIGHT / 2, "Hoang Thiên Đế", "#00e6aa", "hero", "player", playerImg, 5);

const aiHeroes = [
  new Character(MAP_WIDTH / 2 + 300, MAP_HEIGHT / 2, "Tiêu Viêm", "#ff5a28", "hero", "ai_hero", null, 5),
  new Character(MAP_WIDTH / 2 - 300, MAP_HEIGHT / 2, "Hàn Lập", "#28dca0", "hero", "ai_hero", null, 5)
];

const bots = [];
for (let i = 0; i < 45; i++) {
  bots.push(new Character(
    Math.random() * (MAP_WIDTH - 400) + 200,
    Math.random() * (MAP_HEIGHT - 400) + 200,
    "Huyết Ma", "#c8283c", "enemy", "bot", null,
    Math.floor(Math.random() * 3) + 4
  ));
}

let activeSkills = [];
let activeDomain = null;
let skillCd = 0;
let domainCd = 0;
let cameraPos = [MAP_WIDTH / 2 - SCREEN_WIDTH / 2, MAP_HEIGHT / 2 - SCREEN_HEIGHT / 2];

// ==================== BẮT SỰ KIỆN PHÍM BẤM ====================
const keys = {};
window.addEventListener('keydown', (e) => {
  keys[e.key.toLowerCase()] = true;
  keys[e.code] = true;

  if (e.code === 'Space') {
    e.preventDefault();
    triggerKunpengSkill();
  }
  if (e.key.toLowerCase() === 'e') {
    e.preventDefault();
    triggerDomainExpansion();
  }
  if ((e.key.toLowerCase() === 'f' && !e.ctrlKey) || e.key === 'F11') {
    e.preventDefault();
    toggleFullScreen();
  }
  if (e.key === 'Escape') {
    if (introVideo.style.display === 'block') {
      introVideo.pause();
      introVideo.style.display = 'none';
      startDomainAfterVideo();
    }
  }
});

window.addEventListener('keyup', (e) => {
  keys[e.key.toLowerCase()] = false;
  keys[e.code] = false;
});

window.addEventListener('blur', () => {
  for (const k in keys) keys[k] = false;
});

// Nút bấm trên UI
document.getElementById('btnSkill').addEventListener('click', triggerKunpengSkill);
document.getElementById('btnDomain').addEventListener('click', triggerDomainExpansion);
const btnSound = document.getElementById('btnSound');
if (btnSound) {
  btnSound.addEventListener('click', () => {
    sfx.muted = !sfx.muted;
    btnSound.textContent = sfx.muted ? '🔇 Tắt tiếng' : '🔊 Âm thanh';
  });
}
const btnFullscreen = document.getElementById('btnFullscreen');
if (btnFullscreen) {
  btnFullscreen.addEventListener('click', toggleFullScreen);
}

function toggleFullScreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {});
    if (btnFullscreen) btnFullscreen.textContent = "Thu Nhỏ [F]";
  } else {
    if (document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
      if (btnFullscreen) btnFullscreen.textContent = "⛶ Toàn Màn Hình [F]";
    }
  }
}

document.addEventListener('fullscreenchange', () => {
  if (btnFullscreen) {
    btnFullscreen.textContent = document.fullscreenElement ? "Thu Nhỏ [F]" : "⛶ Toàn Màn Hình [F]";
  }
  resizeCanvas();
});

function triggerKunpengSkill() {
  if (skillCd <= 0 && player.hp > 0) {
    activeSkills.push(new KunpengSkill(player));
    skillCd = 140;
  }
}

function triggerDomainExpansion() {
  if (domainCd <= 0 && player.hp > 0 && !activeDomain) {
    domainCd = 900;
    // Bật video intro nếu có
    if (introVideo) {
      introVideo.style.display = 'block';
      introVideo.currentTime = 0;
      introVideo.play().then(() => {
        introVideo.onended = () => {
          introVideo.style.display = 'none';
          startDomainAfterVideo();
        };
      }).catch(() => {
        // Nếu không phát được video thì vào thẳng lãnh địa
        introVideo.style.display = 'none';
        startDomainAfterVideo();
      });
    } else {
      startDomainAfterVideo();
    }
  }
}

function startDomainAfterVideo() {
  activeDomain = new DomainExpansion(player);
}

// Cập nhật UI HUD
const hudStage = document.getElementById('hudStage');
const hpFill = document.getElementById('hpFill');
const expFill = document.getElementById('expFill');
const skillCdTxt = document.getElementById('skillCdTxt');
const domainCdTxt = document.getElementById('domainCdTxt');

function updateHUD() {
  hudStage.textContent = `Tu Vi: ${player.tuViName()}`;
  if (hpFill) {
    const hpPct = Math.max(0, Math.min(100, Math.floor((player.hp / player.maxHp) * 100)));
    hpFill.style.width = `${hpPct}%`;
  }
  const maxExp = EXP_THRESHOLDS[player.level] || 1;
  const pct = Math.min(100, Math.floor((player.exp / maxExp) * 100));
  expFill.style.width = `${pct}%`;

  if (skillCd <= 0) {
    skillCdTxt.textContent = "Sẵn sàng";
    skillCdTxt.className = "cd-ready";
  } else {
    skillCdTxt.textContent = `${Math.ceil(skillCd / 60)}s`;
    skillCdTxt.className = "cd-waiting";
  }

  if (domainCd <= 0) {
    domainCdTxt.textContent = "Sẵn sàng";
    domainCdTxt.className = "cd-ready";
  } else {
    domainCdTxt.textContent = `${Math.ceil(domainCd / 60)}s`;
    domainCdTxt.className = "cd-waiting";
  }
}

// ==================== VÒNG LẶP CHÍNH (GAME LOOP) ====================
function gameLoop() {
  requestAnimationFrame(gameLoop);

  if (introVideo && introVideo.style.display === 'block') {
    return;
  }

  // Điều khiển người chơi (chuẩn hóa hướng chéo & giới hạn biên bản đồ)
  let mx = 0, my = 0;
  if (keys['w'] || keys['arrowup']) my -= 1;
  if (keys['s'] || keys['arrowdown']) my += 1;
  if (keys['a'] || keys['arrowleft']) mx -= 1;
  if (keys['d'] || keys['arrowright']) mx += 1;
  if (mx !== 0 && my !== 0) {
    mx *= 0.7071;
    my *= 0.7071;
  }
  player.x = Math.max(20, Math.min(MAP_WIDTH - player.width - 20, player.x + mx * player.speed));
  player.y = Math.max(20, Math.min(MAP_HEIGHT - player.height - 20, player.y + my * player.speed));

  if (skillCd > 0) skillCd--;
  if (domainCd > 0) domainCd--;

  if (player.hp <= 0 && !(activeDomain && activeDomain.active && activeDomain.phase === 'GALAXY')) {
    player.respawn();
  }

  const allChars = [player, ...aiHeroes, ...bots];

  // Cập nhật Lãnh Địa Vũ Trụ
  if (activeDomain) {
    activeDomain.update(allChars);
    if (!activeDomain.active) activeDomain = null;
  }

  // Cập nhật AI Heroes
  for (const h of aiHeroes) {
    if (h.hp <= 0) h.respawn();
    h.updateAi(allChars, activeDomain);
  }

  // Cập nhật Bots
  for (let i = bots.length - 1; i >= 0; i--) {
    const b = bots[i];
    b.updateAi(allChars, activeDomain);
    if (b.hp <= 0) {
      bots.splice(i, 1);
      bots.push(new Character(
        Math.random() * (MAP_WIDTH - 400) + 200,
        Math.random() * (MAP_HEIGHT - 400) + 200,
        "Huyết Ma", "#c8283c", "enemy", "bot", null,
        Math.max(0, player.level + Math.floor(Math.random() * 3) - 1)
      ));
    }
  }

  // Cập nhật Đạn bay (Projectiles)
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const proj = projectiles[i];
    proj.update();
    if (proj.life <= 0) {
      projectiles.splice(i, 1);
      continue;
    }
    for (const target of allChars) {
      if (target !== proj.owner && target.hp > 0) {
        const hitRadius = proj.size > 8 ? 26 : 18;
        if (Math.hypot(target.x - proj.x, target.y - proj.y) < hitRadius) {
          const finalDmg = Math.floor(proj.damage * getDamageMultiplier(proj.owner.level, target.level));
          target.hp -= finalDmg;
          floatingTexts.push(new FloatingText(target.x, target.y, `-${finalDmg}`, proj.color));
          sfx.playHit();

          if (target === player && player.hp <= 0 && activeDomain && activeDomain.active && activeDomain.phase === 'GALAXY') {
            activeDomain.triggerIllusion(proj.owner);
          } else if (target.hp <= 0) {
            proj.owner.gainExp(40 + target.level * 20);
          }

          projectiles.splice(i, 1);
          break;
        }
      }
    }
  }

  // Cập nhật Côn Bằng Pháp
  for (let i = activeSkills.length - 1; i >= 0; i--) {
    const sk = activeSkills[i];
    sk.update(allChars);
    if (sk.phase === 'EXPIRED') activeSkills.splice(i, 1);
  }

  // Hoa đào rơi
  if (!(activeDomain && activeDomain.active && activeDomain.alpha > 0.6)) {
    fallingPetals.forEach(pt => pt.update());
  }

  // Sóng chấn động
  for (let i = shockwaves.length - 1; i >= 0; i--) {
    shockwaves[i].update();
    if (!shockwaves[i].alive) shockwaves.splice(i, 1);
  }

  // Rung màn hình
  let ox = 0, oy = 0;
  if (shakeTimer > 0) {
    ox = (Math.random() - 0.5) * shakeIntensity * 2;
    oy = (Math.random() - 0.5) * shakeIntensity * 2;
    shakeTimer--;
    shakeIntensity *= 0.85;
  }

  // Camera bám mượt mà theo người chơi
  cameraPos[0] += ((player.x + player.width / 2 - SCREEN_WIDTH / 2) - cameraPos[0]) * 0.1;
  cameraPos[1] += ((player.y + player.height / 2 - SCREEN_HEIGHT / 2) - cameraPos[1]) * 0.1;
  const camX = cameraPos[0] + ox;
  const camY = cameraPos[1] + oy;

  // ==================== VẼ TOÀN BỘ LÊN CANVAS ====================
  ctx.clearRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);

  // 1. Bản đồ nền Thái Cổ
  if (mapImg.loaded) {
    ctx.drawImage(mapImg, -camX, -camY, MAP_WIDTH, MAP_HEIGHT);
  } else {
    ctx.fillStyle = '#0a1219';
    ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
  }

  // 2. Cây hoa anh đào cổ thụ
  envObjects.forEach(obj => obj.draw(ctx, camX, camY));

  // 3. Hiệu ứng Lãnh Địa Vũ Trụ (Ngân hà)
  if (activeDomain) {
    activeDomain.draw(ctx, camX, camY);
  }

  // 4. Hoa đào rơi lãng đãng
  if (!(activeDomain && activeDomain.active && activeDomain.alpha > 0.6)) {
    fallingPetals.forEach(pt => pt.draw(ctx, camX, camY));
  }

  // 5. Nhân vật (sắp xếp theo trục Y để tạo chiều sâu trước - sau)
  const renderChars = allChars.filter(c => c.hp > 0).sort((a, b) => a.y - b.y);
  renderChars.forEach(c => c.draw(ctx, camX, camY));

  // 6. Sóng chấn động & Côn Bằng
  shockwaves.forEach(sw => sw.draw(ctx, camX, camY));
  activeSkills.forEach(sk => sk.draw(ctx, camX, camY));

  // 7. Đạn bay & Hạt nổ
  projectiles.forEach(p => p.draw(ctx, camX, camY));
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.update();
    p.draw(ctx, camX, camY);
    if (p.life <= 0) particles.splice(i, 1);
  }

  // 8. Chữ bay sát thương
  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    const ft = floatingTexts[i];
    ft.update();
    ft.draw(ctx, camX, camY);
    if (ft.life <= 0) floatingTexts.splice(i, 1);
  }

  updateHUD();
}

// Khởi chạy vòng lặp trò chơi
gameLoop();
