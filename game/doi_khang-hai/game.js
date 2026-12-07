/**
 * ĐỐI KHÁNG HAI NGƯỜI — CYBER FIGHTERS (FIXED & SEPARATED)
 */

// 0. MAPS & CHARACTER CONFIGURATIONS
const CHARACTERS_CONFIG = {
  blaze: {
    id: 'blaze', name: 'BLAZE', hp: 140, speed: 5.5, punch: 10, kick: 18,
    color: '#ff4d6d', accent: '#fbbf24', type: 'blaze', skillCd: 5500
  },
  frost: {
    id: 'frost', name: 'FROST', hp: 140, speed: 5.5, punch: 10, kick: 18,
    color: '#38bdf8', accent: '#a5f3fc', type: 'frost', skillCd: 5500
  },
  messi: {
    id: 'messi', name: 'LIONEL MESSI', hp: 320, speed: 5.5, punch: 20, kick: 28,
    color: '#75aadb', accent: '#ffffff', type: 'messi', skillCd: 14000
  },
  tung: {
    id: 'tung', name: 'TUNG SAHUR', hp: 260, speed: 5.5, punch: 15, kick: 22,
    color: '#c084fc', accent: '#ff6b9d', type: 'tung', skillCd: 7000
  }
};

const MAPS_CONFIG = {
  bamboo: {
    id: 'bamboo',
    name: 'Rừng Tre',
    drawBackground: (ctx, width, height, groundY) => {
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, '#041f1a');
      bg.addColorStop(0.7, '#064e3b');
      bg.addColorStop(1, '#14532d');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = '#065f46';
      for (let x = 30; x < width; x += 60) ctx.fillRect(x, 0, 16, groundY);

      ctx.fillStyle = '#047857';
      for (let x = 70; x < width; x += 110) {
        ctx.fillRect(x, 0, 24, groundY);
        ctx.fillStyle = '#065f46';
        for (let y = 40; y < groundY; y += 80) ctx.fillRect(x - 2, y, 28, 6);
        ctx.fillStyle = '#047857';
      }

      ctx.fillStyle = '#14532d';
      ctx.fillRect(0, groundY, width, height - groundY);
      ctx.fillStyle = '#34d399';
      ctx.fillRect(0, groundY, width, 6);
    }
  },
  colosseum: {
    id: 'colosseum',
    name: 'Đấu Trường Cổ',
    drawBackground: (ctx, width, height, groundY) => {
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, '#2a0b1e');
      bg.addColorStop(0.55, '#6b1d34');
      bg.addColorStop(1, '#9a3412');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = '#292524';
      [{ x: 80, w: 70 }, { x: 280, w: 70 }, { x: 650, w: 70 }, { x: 850, w: 70 }].forEach(p => {
        ctx.fillRect(p.x, 80, p.w, groundY - 80);
        ctx.fillRect(p.x - 10, 60, p.w + 20, 20);
      });

      ctx.beginPath();
      ctx.arc(width / 2, groundY - 20, 120, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 107, 157, 0.25)';
      ctx.fill();

      ctx.fillStyle = '#1c1917';
      ctx.fillRect(0, groundY, width, height - groundY);
      ctx.fillStyle = '#fb923c';
      ctx.fillRect(0, groundY, width, 6);
    }
  },
  cyberpunk: {
    id: 'cyberpunk',
    name: 'Thành Phố Dream Neon',
    drawBackground: (ctx, width, height, groundY) => {
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, '#070116');
      bg.addColorStop(0.65, '#190a3a');
      bg.addColorStop(1, '#2b1055');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = 'rgba(255, 107, 157, 0.06)';
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 50) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, groundY);
        ctx.stroke();
      }

      ctx.fillStyle = '#0c0520';
      [
        { x: 50, w: 90, h: 220 }, { x: 180, w: 110, h: 280 }, { x: 340, w: 80, h: 180 },
        { x: 480, w: 120, h: 310 }, { x: 640, w: 100, h: 240 }, { x: 780, w: 130, h: 290 }
      ].forEach(b => {
        ctx.fillRect(b.x, groundY - b.h, b.w, b.h);
        ctx.fillStyle = 'rgba(255, 107, 157, 0.22)';
        for (let wx = b.x + 12; wx < b.x + b.w - 10; wx += 22) {
          for (let wy = groundY - b.h + 20; wy < groundY - 20; wy += 36) {
            ctx.fillRect(wx, wy, 8, 12);
          }
        }
        ctx.fillStyle = '#0c0520';
      });

      ctx.fillStyle = '#0d0420';
      ctx.fillRect(0, groundY, width, height - groundY);

      const neon = ctx.createLinearGradient(0, 0, width, 0);
      neon.addColorStop(0, '#ff6b9d');
      neon.addColorStop(0.5, '#c084fc');
      neon.addColorStop(1, '#38bdf8');
      ctx.strokeStyle = neon;
      ctx.lineWidth = 4;
      ctx.shadowColor = '#ff6b9d';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(width, groundY);
      ctx.stroke();
      ctx.shadowBlur = 0;

      ctx.strokeStyle = 'rgba(255, 183, 213, 0.1)';
      ctx.lineWidth = 1;
      for (let i = 0; i < width; i += 80) {
        ctx.beginPath();
        ctx.moveTo(i, groundY);
        ctx.lineTo(i + (i - width / 2) * 0.4, height);
        ctx.stroke();
      }
    }
  }
};

// 1. SOUND ENGINE
class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }
  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
  }
  play(type) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();
    const now = this.ctx.currentTime;
    try {
      if (type === 'punch_swing') {
        const osc = this.ctx.createOscillator(), g = this.ctx.createGain();
        osc.type = 'sine'; osc.frequency.setValueAtTime(220, now); osc.frequency.exponentialRampToValueAtTime(60, now + 0.1);
        g.gain.setValueAtTime(0.22, now); g.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        osc.connect(g); g.connect(this.ctx.destination); osc.start(now); osc.stop(now + 0.1);
      } else if (type === 'kick_swing') {
        const osc = this.ctx.createOscillator(), g = this.ctx.createGain();
        osc.type = 'triangle'; osc.frequency.setValueAtTime(180, now); osc.frequency.exponentialRampToValueAtTime(40, now + 0.16);
        g.gain.setValueAtTime(0.32, now); g.gain.exponentialRampToValueAtTime(0.01, now + 0.16);
        osc.connect(g); g.connect(this.ctx.destination); osc.start(now); osc.stop(now + 0.16);
      } else if (type === 'hit_light') {
        const bSize = Math.floor(this.ctx.sampleRate * 0.08);
        const b = this.ctx.createBuffer(1, bSize, this.ctx.sampleRate);
        const d = b.getChannelData(0);
        for (let i = 0; i < bSize; i++) d[i] = Math.random() * 2 - 1;
        const n = this.ctx.createBufferSource(); n.buffer = b;
        const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(800, now);
        const g = this.ctx.createGain(); g.gain.setValueAtTime(0.45, now); g.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
        n.connect(f); f.connect(g); g.connect(this.ctx.destination); n.start(now);
      } else if (type === 'hit_heavy') {
        const osc = this.ctx.createOscillator(), g = this.ctx.createGain();
        osc.type = 'sawtooth'; osc.frequency.setValueAtTime(150, now); osc.frequency.exponentialRampToValueAtTime(30, now + 0.25);
        g.gain.setValueAtTime(0.45, now); g.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
        osc.connect(g); g.connect(this.ctx.destination); osc.start(now); osc.stop(now + 0.25);
      } else if (type === 'jump') {
        const osc = this.ctx.createOscillator(), g = this.ctx.createGain();
        osc.type = 'sine'; osc.frequency.setValueAtTime(150, now); osc.frequency.exponentialRampToValueAtTime(400, now + 0.15);
        g.gain.setValueAtTime(0.16, now); g.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
        osc.connect(g); g.connect(this.ctx.destination); osc.start(now); osc.stop(now + 0.15);
      } else if (type === 'fight') {
        [261.63, 329.63, 392.00, 523.25].forEach(f => {
          const osc = this.ctx.createOscillator(), g = this.ctx.createGain();
          osc.type = 'triangle'; osc.frequency.setValueAtTime(f, now);
          g.gain.setValueAtTime(0.14, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
          osc.connect(g); g.connect(this.ctx.destination); osc.start(now); osc.stop(now + 0.7);
        });
      } else if (type === 'ko') {
        const osc = this.ctx.createOscillator(), g = this.ctx.createGain();
        osc.type = 'sawtooth'; osc.frequency.setValueAtTime(200, now); osc.frequency.exponentialRampToValueAtTime(40, now + 0.75);
        g.gain.setValueAtTime(0.45, now); g.gain.exponentialRampToValueAtTime(0.01, now + 0.75);
        osc.connect(g); g.connect(this.ctx.destination); osc.start(now); osc.stop(now + 0.75);
      } else if (type === 'skill') {
        const osc = this.ctx.createOscillator(), g = this.ctx.createGain();
        osc.type = 'square'; osc.frequency.setValueAtTime(400, now); osc.frequency.exponentialRampToValueAtTime(840, now + 0.28);
        g.gain.setValueAtTime(0.22, now); g.gain.exponentialRampToValueAtTime(0.01, now + 0.28);
        osc.connect(g); g.connect(this.ctx.destination); osc.start(now); osc.stop(now + 0.28);
      }
    } catch (_) {}
  }
}
const sound = new SoundFX();

// 2. CONSTANTS & FX SYSTEM
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const CANVAS_WIDTH = 1000;
const CANVAS_HEIGHT = 562;
const GROUND_Y = 480;
const GRAVITY = 0.7;

const keys = {};
window.addEventListener('keydown', (e) => {
  const tag = document.activeElement ? document.activeElement.tagName : '';
  if (tag !== 'SELECT' && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
    e.preventDefault();
  }
  keys[e.code] = true;
  keys[e.key] = true;
  if (e.code === 'KeyP') togglePause();
});

window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
  keys[e.key] = false;
});

window.addEventListener('blur', () => {
  for (const k in keys) keys[k] = false;
});

let particles = [];
let damageTexts = [];
let cameraShake = { x: 0, y: 0, intensity: 0, duration: 0 };
let activeProjectiles = [];

function addHitSparks(x, y, color, count = 12) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 2.5 + Math.random() * 7;
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: 2 + Math.random() * 3.5,
      color,
      alpha: 1,
      decay: 0.035 + Math.random() * 0.04
    });
  }
}

function addFloatingText(x, y, text, color) {
  damageTexts.push({ x, y, text, color, vy: -2, alpha: 1, scale: 1.35 });
}

function triggerCameraShake(i, d) {
  cameraShake.intensity = i;
  cameraShake.duration = d;
}

// 3. PROJECTILE (Messi Ball / Blaze Fireball / Frost Wave)
class SkillProjectile {
  constructor(x, y, facing, ownerId, kind = 'messi') {
    this.x = x;
    this.y = y;
    this.kind = kind;
    this.vx = facing * (kind === 'messi' ? 19 : 14);
    this.ownerId = ownerId;
    this.active = true;
    this.radius = kind === 'messi' ? 20 : 17;
    this.damage = kind === 'messi' ? 48 : 30;
    this.rotation = 0;
  }

  update() {
    this.x += this.vx;
    this.rotation += 0.45;
    if (this.x < -100 || this.x > CANVAS_WIDTH + 100) {
      this.active = false;
      return;
    }
    // Chỉ tạo 2 hạt đuôi mượt mà (khắc phục lỗi rò rỉ 900 hạt/giây)
    const trailColor = this.kind === 'blaze' ? '#fb923c' : (this.kind === 'frost' ? '#38bdf8' : '#75aadb');
    addHitSparks(this.x, this.y, trailColor, 2);
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);

    if (this.kind === 'messi') {
      ctx.beginPath();
      ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#090218';
      ctx.stroke();

      ctx.beginPath();
      ctx.fillStyle = '#090218';
      for (let i = 0; i < 5; i++) {
        const a = (i * 2 * Math.PI) / 5;
        if (i === 0) ctx.moveTo(Math.cos(a) * 9, Math.sin(a) * 9);
        else ctx.lineTo(Math.cos(a) * 9, Math.sin(a) * 9);
      }
      ctx.closePath();
      ctx.fill();
    } else if (this.kind === 'blaze') {
      ctx.shadowColor = '#f97316';
      ctx.shadowBlur = 18;
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(0, 0, this.radius * 0.55, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 18;
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const r = i % 2 === 0 ? this.radius : this.radius * 0.55;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
}

// 4. FIGHTER CHARACTER CLASS
class Fighter {
  constructor(id, x, configId, controls) {
    this.id = id;
    this.config = CHARACTERS_CONFIG[configId] || CHARACTERS_CONFIG.blaze;
    this.startX = x;
    this.x = x;
    this.y = GROUND_Y;
    this.vx = 0;
    this.vy = 0;

    this.width = 60;
    this.height = 110;
    this.controls = controls;
    this.facing = id === 1 ? 1 : -1;

    this.maxHp = this.config.hp;
    this.hp = this.config.hp;
    this.delayedHp = this.config.hp;
    this.speed = this.config.speed;

    this.isGrounded = true;
    this.state = 'idle';
    this.stateTimer = 0;
    this.attackType = null;
    this.hasHit = false;
    this.cooldown = 0;
    this.hitstun = 0;
    this.animFrame = 0;
    this.lastSkillTime = 0;
  }

  getHurtbox() {
    return { x: this.x - this.width / 2, y: this.y - this.height, width: this.width, height: this.height };
  }

  getHitbox() {
    if (this.state !== 'punch' && this.state !== 'kick') return null;
    if (this.hasHit) return null;
    if (this.state === 'punch' && (this.stateTimer < 3 || this.stateTimer > 12)) return null;
    if (this.state === 'kick' && (this.stateTimer < 5 || this.stateTimer > 18)) return null;

    const range = this.state === 'punch' ? 65 : 95;
    const boxX = this.facing === 1 ? this.x : this.x - range;
    return {
      x: boxX,
      y: this.y + (this.state === 'punch' ? -80 : -60),
      width: range,
      height: this.state === 'punch' ? 30 : 40
    };
  }

  useSkill(opponent) {
    const now = Date.now();
    if (now - this.lastSkillTime < this.config.skillCd) return;

    this.lastSkillTime = now;
    sound.play('skill');

    if (this.config.type === 'messi' || this.config.type === 'blaze' || this.config.type === 'frost') {
      activeProjectiles.push(new SkillProjectile(this.x + this.facing * 42, this.y - 56, this.facing, this.id, this.config.type));
      this.state = this.config.type === 'messi' ? 'kick' : 'punch';
      this.stateTimer = 0;
      this.hasHit = true; // Không gây sát thương cận chiến đè lên đạn
    } else if (this.config.type === 'tung') {
      addHitSparks(this.x, this.y - 55, this.config.accent, 14);
      this.x = opponent.x - opponent.facing * 75;
      if (this.x < 45) this.x = opponent.x + 75;
      if (this.x > CANVAS_WIDTH - 45) this.x = opponent.x - 75;
      this.facing = opponent.x > this.x ? 1 : -1;
      addHitSparks(this.x, this.y - 55, this.config.accent, 18);
      addFloatingText(this.x, this.y - 115, 'BIẾN ẢNH!', '#ff6b9d');
    }
  }

  update(opponent) {
    this.animFrame++;

    if (this.state === 'ko') {
      this.vx *= 0.8;
      this.applyPhysics();
      return;
    }
    if (this.hitstun > 0) {
      this.hitstun--;
      this.state = 'hit';
      this.vx *= 0.85;
      this.applyPhysics();
      return;
    }

    if (this.cooldown > 0) this.cooldown--;
    if (this.isGrounded && this.state !== 'punch' && this.state !== 'kick' && this.state !== 'block') {
      this.facing = opponent.x > this.x ? 1 : -1;
    }

    if (this.state === 'punch' || this.state === 'kick') {
      this.stateTimer++;
      this.vx *= 0.8;
      const limit = this.state === 'punch' ? 15 : 22;
      if (this.stateTimer > limit) {
        this.state = 'idle';
        this.stateTimer = 0;
      }
    } else {
      this.handleInput(opponent);
    }

    this.applyPhysics();
  }

  isSkillKeyPressed() {
    const skillKeys = Array.isArray(this.controls.skill) ? this.controls.skill : [this.controls.skill];
    return skillKeys.some(k => keys[k]);
  }

  handleInput(opponent) {
    const c = this.controls;
    if (this.isSkillKeyPressed()) this.useSkill(opponent);

    if (keys[c.block] && this.isGrounded) {
      this.state = 'block';
      this.vx = 0;
      return;
    }

    if (this.cooldown === 0 && this.isGrounded) {
      if (keys[c.punch]) {
        this.state = 'punch';
        this.attackType = 'punch';
        this.stateTimer = 0;
        this.hasHit = false;
        this.cooldown = 22;
        sound.play('punch_swing');
        return;
      }
      if (keys[c.kick]) {
        this.state = 'kick';
        this.attackType = 'kick';
        this.stateTimer = 0;
        this.hasHit = false;
        this.cooldown = 32;
        sound.play('kick_swing');
        return;
      }
    }

    let moveDir = 0;
    if (keys[c.left]) moveDir -= 1;
    if (keys[c.right]) moveDir += 1;
    this.vx = moveDir * this.speed;

    if (this.isGrounded) {
      if (moveDir !== 0) this.state = 'walk';
      else if (this.state !== 'punch' && this.state !== 'kick') this.state = 'idle';

      if (keys[c.jump]) {
        this.vy = -16;
        this.isGrounded = false;
        this.state = 'jump';
        sound.play('jump');
      }
    }
  }

  applyPhysics() {
    this.vy += GRAVITY;
    this.x += this.vx;
    this.y += this.vy;
    if (this.y >= GROUND_Y) {
      this.y = GROUND_Y;
      this.vy = 0;
      this.isGrounded = true;
      if (this.state === 'jump') this.state = 'idle';
    }
    const margin = 35;
    if (this.x < margin) this.x = margin;
    if (this.x > CANVAS_WIDTH - margin) this.x = CANVAS_WIDTH - margin;
  }

  takeDamage(amount, type, attackerFacing) {
    this.hasHit = false;
    let actualDamage = amount;

    if (this.state === 'block') {
      actualDamage = Math.floor(amount * 0.2);
      sound.play('hit_light');
      addHitSparks(this.x, this.y - 60, '#cbd5e1', 10);
      addFloatingText(this.x, this.y - 105, `Block! -${actualDamage}`, '#cbd5e1');
      this.hp = Math.max(0, this.hp - actualDamage);
      this.vx = attackerFacing * 8;
      return;
    }

    this.hp = Math.max(0, this.hp - actualDamage);
    if (this.hp <= 0) {
      this.state = 'ko';
      this.vy = -8;
      this.vx = attackerFacing * 10;
      sound.play('ko');
    } else {
      this.state = 'hit';
      this.hitstun = type === 'kick' ? 24 : 14;
      this.vy = -4;
      this.vx = attackerFacing * (type === 'kick' ? 14 : 9);
      sound.play(type === 'kick' ? 'hit_heavy' : 'hit_light');
    }

    addHitSparks(this.x, this.y - 60, type === 'kick' ? '#fbbf24' : '#ff6b9d', 14);
    addFloatingText(this.x, this.y - 105, `-${actualDamage}`, type === 'kick' ? '#fbbf24' : '#ff6b9d');
    triggerCameraShake(type === 'kick' ? 12 : 4, type === 'kick' ? 12 : 6);
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.scale(this.facing, 1);

    const isFlashing = this.state === 'hit' && Math.floor(this.animFrame / 2) % 2 === 0;
    const cMain = isFlashing ? '#ffffff' : this.config.color;
    const cGlow = this.config.accent;

    // Shadow
    ctx.beginPath();
    ctx.ellipse(0, 0, 30, 8, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fill();

    if (this.state === 'ko') {
      ctx.rotate(-Math.PI / 2);
      ctx.translate(-50, 20);
    }

    let armAngle = 0, legAngle = 0, bodyTilt = 0;
    if (this.state === 'walk') {
      armAngle = Math.sin(this.animFrame * 0.25) * 0.5;
      legAngle = Math.sin(this.animFrame * 0.25) * 0.6;
    } else if (this.state === 'jump') {
      legAngle = -0.4;
      armAngle = 0.6;
    } else if (this.state === 'hit') {
      bodyTilt = -0.3;
    } else if (this.state === 'block') {
      armAngle = -0.5;
      bodyTilt = 0.1;
    }

    ctx.rotate(bodyTilt);
    ctx.strokeStyle = cMain;
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Legs
    ctx.beginPath();
    ctx.moveTo(0, -50);
    ctx.lineTo(-12 + Math.sin(legAngle) * 15, -25);
    ctx.lineTo(-15 + Math.sin(legAngle) * 20, 0);
    ctx.moveTo(0, -50);
    ctx.lineTo(12 - Math.sin(legAngle) * 15, -25);
    ctx.lineTo(15 - Math.sin(legAngle) * 20, 0);
    if (this.state === 'kick') {
      ctx.moveTo(0, -50);
      ctx.lineTo(35, -55);
      ctx.lineTo(75, -50);
    }
    ctx.stroke();

    // Torso
    ctx.beginPath();
    ctx.moveTo(0, -50);
    ctx.lineTo(0, -90);
    ctx.stroke();

    if (this.config.type === 'messi' && !isFlashing) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(0, -50);
      ctx.lineTo(0, -90);
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(0, -70, 5, 0, Math.PI * 2);
    ctx.fillStyle = cGlow;
    ctx.shadowColor = cGlow;
    ctx.shadowBlur = 10;
    ctx.fill();
    ctx.shadowBlur = 0;

    // Arms
    ctx.strokeStyle = cMain;
    ctx.lineWidth = 14;
    ctx.beginPath();
    if (this.state === 'punch') {
      ctx.moveTo(0, -82); ctx.lineTo(25, -82); ctx.lineTo(60, -82);
      ctx.moveTo(0, -82); ctx.lineTo(-15, -65);
    } else if (this.state === 'block') {
      ctx.moveTo(0, -82); ctx.lineTo(15, -70); ctx.lineTo(10, -95);
      ctx.moveTo(0, -82); ctx.lineTo(5, -70); ctx.lineTo(20, -90);
    } else {
      ctx.moveTo(0, -82); ctx.lineTo(15 + Math.sin(armAngle) * 10, -65); ctx.lineTo(25 + Math.sin(armAngle) * 10, -80);
      ctx.moveTo(0, -82); ctx.lineTo(-15 - Math.sin(armAngle) * 10, -65); ctx.lineTo(-20 - Math.sin(armAngle) * 10, -75);
    }
    ctx.stroke();

    // Head & Visor (đã sửa lỗi ngược hướng khi quay trái)
    ctx.beginPath();
    ctx.arc(0, -102, 15, 0, Math.PI * 2);
    ctx.fillStyle = cMain;
    ctx.fill();

    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(2, -107, 12, 6, 3);
    else ctx.rect(2, -107, 12, 6);
    ctx.fillStyle = cGlow;
    ctx.shadowColor = cGlow;
    ctx.shadowBlur = 12;
    ctx.fill();
    ctx.shadowBlur = 0;

    if (this.state === 'block') {
      ctx.beginPath();
      ctx.arc(10, -70, 50, -1.5, 1.5);
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 4;
      ctx.stroke();
    }

    if (this.state === 'punch' && this.stateTimer > 2 && this.stateTimer < 10) {
      ctx.beginPath(); ctx.arc(35, -82, 30, -0.4, 0.4);
      ctx.strokeStyle = cGlow; ctx.lineWidth = 4; ctx.stroke();
    } else if (this.state === 'kick' && this.stateTimer > 4 && this.stateTimer < 14) {
      ctx.beginPath(); ctx.arc(30, -50, 45, -0.6, 0.6);
      ctx.strokeStyle = cGlow; ctx.lineWidth = 6; ctx.stroke();
    }

    ctx.restore();
  }
}

// 5. ENGINE & COLLISION
let player1 = null;
let player2 = null;
let selectedMapKey = 'cyberpunk';

function checkAttackHit(attacker, defender) {
  const hitbox = attacker.getHitbox();
  if (!hitbox) return;
  const hurtbox = defender.getHurtbox();

  if (
    hitbox.x < hurtbox.x + hurtbox.width &&
    hitbox.x + hitbox.width > hurtbox.x &&
    hitbox.y < hurtbox.y + hurtbox.height &&
    hitbox.y + hitbox.height > hurtbox.y
  ) {
    attacker.hasHit = true;
    const damage = attacker.state === 'kick' ? attacker.config.kick : attacker.config.punch;
    attacker.vx = -attacker.facing * 4;
    defender.takeDamage(damage, attacker.state, attacker.facing);
  }
}

function resolveBodyPushbox(p1, p2) {
  const dx = p2.x - p1.x;
  const minDist = (p1.width + p2.width) * 0.45;
  if (Math.abs(dx) < minDist) {
    const overlap = minDist - Math.abs(dx);
    if (dx >= 0) {
      p1.x -= overlap / 2;
      p2.x += overlap / 2;
    } else {
      p1.x += overlap / 2;
      p2.x -= overlap / 2;
    }
  }
}

function drawStage(ctx) {
  const mapObj = MAPS_CONFIG[selectedMapKey] || MAPS_CONFIG.cyberpunk;
  mapObj.drawBackground(ctx, CANVAS_WIDTH, CANVAS_HEIGHT, GROUND_Y);
}

// 6. MATCH STATE & TIMERS (đã sửa lỗi chồng chéo timeout & nút Tiếp Tục)
let gameState = 'START';
let matchTime = 99;
let timerInterval = null;
let roundTimeout = null;
let endTimeout = null;
let bannerTimeout = null;

const p1Select = document.getElementById('p1-select');
const p2Select = document.getElementById('p2-select');
const mapSelect = document.getElementById('map-select');
const overlayScreen = document.getElementById('overlay-screen');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');

function clearMatchTimers() {
  if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
  if (roundTimeout) { clearTimeout(roundTimeout); roundTimeout = null; }
  if (endTimeout) { clearTimeout(endTimeout); endTimeout = null; }
}

document.getElementById('sound-btn').addEventListener('click', (e) => {
  sound.muted = !sound.muted;
  e.currentTarget.textContent = sound.muted ? '🔇 Âm thanh: TẮT' : '🔊 Âm thanh: BẬT';
});

startBtn.addEventListener('click', () => {
  sound.init();
  if (gameState === 'PAUSED') {
    togglePause();
  } else {
    startMatch();
  }
});

restartBtn.addEventListener('click', () => {
  clearMatchTimers();
  overlayScreen.style.opacity = '1';
  overlayScreen.style.pointerEvents = 'auto';
  document.getElementById('overlay-title').textContent = 'CYBER FIGHTERS';
  document.getElementById('overlay-subtitle').textContent = 'CHỌN NHÂN VẬT & SÂN ĐẤU THI ĐẤU';
  startBtn.textContent = '▶ BẮT ĐẦU TRẬN ĐẤU';
  gameState = 'START';
});

function togglePause() {
  if (gameState === 'PLAYING') {
    gameState = 'PAUSED';
    overlayScreen.style.opacity = '1';
    overlayScreen.style.pointerEvents = 'auto';
    document.getElementById('overlay-title').textContent = 'TẠM DỪNG';
    document.getElementById('overlay-subtitle').textContent = 'Nhấn Tiếp tục hoặc phím P để quay lại trận đấu';
    startBtn.textContent = '▶ TIẾP TỤC';
  } else if (gameState === 'PAUSED') {
    gameState = 'PLAYING';
    overlayScreen.style.opacity = '0';
    overlayScreen.style.pointerEvents = 'none';
  }
}

function showBanner(text, duration = 1000) {
  if (bannerTimeout) clearTimeout(bannerTimeout);
  document.getElementById('banner-content').textContent = text;
  document.getElementById('banner-text').style.opacity = '1';
  bannerTimeout = setTimeout(() => {
    document.getElementById('banner-text').style.opacity = '0';
    bannerTimeout = null;
  }, duration);
}

function startMatch() {
  clearMatchTimers();
  const p1Conf = p1Select.value;
  const p2Conf = p2Select.value;
  selectedMapKey = mapSelect.value;

  player1 = new Fighter(1, 280, p1Conf, {
    left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS',
    punch: 'KeyF', kick: 'KeyG', skill: ['KeyB', 'b']
  });

  player2 = new Fighter(2, 720, p2Conf, {
    left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown',
    punch: 'KeyJ', kick: 'KeyK', skill: ['Digit1', 'Numpad1', '1', 'End']
  });

  document.getElementById('p1-name-display').innerHTML = `<span class="name-dot" style="background:${player1.config.color}"></span> ${player1.config.name}`;
  document.getElementById('p2-name-display').innerHTML = `${player2.config.name} <span class="name-dot" style="background:${player2.config.color}"></span>`;

  activeProjectiles = [];
  particles = [];
  damageTexts = [];
  matchTime = 99;
  document.getElementById('match-timer').textContent = matchTime;
  overlayScreen.style.opacity = '0';
  overlayScreen.style.pointerEvents = 'none';

  gameState = 'COUNTDOWN';
  sound.play('fight');
  showBanner('ROUND 1', 1200);

  roundTimeout = setTimeout(() => {
    if (gameState !== 'COUNTDOWN') return;
    showBanner('FIGHT!', 800);
    gameState = 'PLAYING';
    timerInterval = setInterval(() => {
      if (gameState === 'PLAYING') {
        matchTime--;
        document.getElementById('match-timer').textContent = matchTime;
        if (matchTime <= 0) endMatch('TIME OVER');
      }
    }, 1000);
  }, 1350);
}

function endMatch(reason) {
  clearMatchTimers();
  gameState = 'ENDED';
  const winnerText = player1.hp > player2.hp ? `${player1.config.name} WINS!` : (player2.hp > player1.hp ? `${player2.config.name} WINS!` : 'DRAW MATCH!');
  showBanner(reason || 'K.O.', 1900);

  endTimeout = setTimeout(() => {
    if (gameState !== 'ENDED') return;
    document.getElementById('overlay-title').textContent = winnerText;
    document.getElementById('overlay-subtitle').textContent = `Kết quả: P1 (${Math.ceil(player1.hp)} HP) VS P2 (${Math.ceil(player2.hp)} HP)`;
    startBtn.textContent = '🔄 ĐẤU TRẬN MỚI';
    overlayScreen.style.opacity = '1';
    overlayScreen.style.pointerEvents = 'auto';
  }, 1700);
}

function updateHUD() {
  if (!player1 || !player2) return;
  const p1Pct = (player1.hp / player1.maxHp) * 100;
  document.getElementById('p1-hp-bar').style.width = `calc(${p1Pct}% - 6px)`;
  document.getElementById('p1-hp-text').textContent = `${Math.ceil(player1.hp)} HP`;
  player1.delayedHp -= (player1.delayedHp - player1.hp) * 0.06;
  document.getElementById('p1-hp-delay').style.width = `calc(${(player1.delayedHp / player1.maxHp) * 100}% - 6px)`;

  const p1cd = Math.max(0, (player1.config.skillCd - (Date.now() - player1.lastSkillTime)) / 1000);
  document.getElementById('p1-skill-cd').textContent = p1cd > 0 ? `Skill CD: ${p1cd.toFixed(1)}s` : 'SKILL READY [B]';

  const p2Pct = (player2.hp / player2.maxHp) * 100;
  document.getElementById('p2-hp-bar').style.width = `calc(${p2Pct}% - 6px)`;
  document.getElementById('p2-hp-text').textContent = `${Math.ceil(player2.hp)} HP`;
  player2.delayedHp -= (player2.delayedHp - player2.hp) * 0.06;
  document.getElementById('p2-hp-delay').style.width = `calc(${(player2.delayedHp / player2.maxHp) * 100}% - 6px)`;

  const p2cd = Math.max(0, (player2.config.skillCd - (Date.now() - player2.lastSkillTime)) / 1000);
  document.getElementById('p2-skill-cd').textContent = p2cd > 0 ? `Skill CD: ${p2cd.toFixed(1)}s` : 'SKILL READY [1]';
}

// 7. MAIN LOOP
function gameLoop() {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.save();

  if (cameraShake.duration > 0) {
    cameraShake.duration--;
    cameraShake.x = (Math.random() - 0.5) * cameraShake.intensity;
    cameraShake.y = (Math.random() - 0.5) * cameraShake.intensity;
  } else {
    cameraShake.x = 0;
    cameraShake.y = 0;
  }
  ctx.translate(cameraShake.x, cameraShake.y);

  drawStage(ctx);

  if (player1 && player2 && gameState !== 'START') {
    if (gameState === 'PLAYING') {
      player1.update(player2);
      player2.update(player1);
      checkAttackHit(player1, player2);
      checkAttackHit(player2, player1);
      resolveBodyPushbox(player1, player2);

      for (let i = activeProjectiles.length - 1; i >= 0; i--) {
        const p = activeProjectiles[i];
        p.update();
        const target = p.ownerId === 1 ? player2 : player1;
        if (p.active && target.state !== 'ko') {
          const h = target.getHurtbox();
          if (p.x + p.radius > h.x && p.x - p.radius < h.x + h.width && p.y + p.radius > h.y && p.y - p.radius < h.y + h.height) {
            target.takeDamage(p.damage, 'kick', p.vx > 0 ? 1 : -1);
            p.active = false;
          }
        }
        if (!p.active) activeProjectiles.splice(i, 1);
      }

      if (player1.hp <= 0 || player2.hp <= 0) endMatch('K.O.');
    } else if (gameState === 'ENDED') {
      player1.applyPhysics();
      player2.applyPhysics();
    }

    activeProjectiles.forEach(p => p.draw(ctx));
    player1.draw(ctx);
    player2.draw(ctx);
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.2;
    p.alpha -= p.decay;
    if (p.alpha <= 0) { particles.splice(i, 1); continue; }
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.alpha);
    ctx.fillStyle = p.color;
    ctx.shadowColor = p.color;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  for (let i = damageTexts.length - 1; i >= 0; i--) {
    const dt = damageTexts[i];
    dt.y += dt.vy;
    dt.alpha -= 0.022;
    if (dt.scale > 1) dt.scale -= 0.03;
    if (dt.alpha <= 0) { damageTexts.splice(i, 1); continue; }
    ctx.save();
    ctx.globalAlpha = Math.max(0, dt.alpha);
    ctx.font = `700 ${Math.floor(26 * dt.scale)}px 'Space Grotesk', sans-serif`;
    ctx.fillStyle = dt.color;
    ctx.textAlign = 'center';
    ctx.shadowColor = '#000';
    ctx.shadowBlur = 6;
    ctx.fillText(dt.text, dt.x, dt.y);
    ctx.restore();
  }

  ctx.restore();
  updateHUD();
  requestAnimationFrame(gameLoop);
}

gameLoop();
