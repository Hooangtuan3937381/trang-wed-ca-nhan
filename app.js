/**
 * 夢の世界 — DREAM WORLD
 * Image-based Anime Hero UI (no Three.js 3D)
 * Parallax images, sakura petals, smooth transitions
 */

// ==========================================
// 1. Audio: Anime Music Box
// ==========================================
class AnimeMusicBox {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.scale = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25];
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  playNote(freq, duration = 0.4) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.setValueAtTime(4.5, now);
      lfoGain.gain.setValueAtTime(3.0, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start(now);
      lfo.stop(now + duration);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.07, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    } catch (e) {}
  }

  playRandomTone() {
    const note = this.scale[Math.floor(Math.random() * this.scale.length)];
    this.playNote(note, 0.5);
  }

  playMelody() {
    if (!this.enabled) return;
    this.init();
    const melody = [523.25, 659.25, 783.99, 659.25, 523.25, 392.00, 523.25, 659.25];
    melody.forEach((f, i) => {
      setTimeout(() => this.playNote(f, 0.5), i * 130);
    });
  }

  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  }
}

const audio = new AnimeMusicBox();

// ==========================================
// 2. Custom Cursor
// ==========================================
const cursorDot = document.getElementById('cursorDot');
const cursorRing = document.getElementById('cursorRing');
let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;
let ringX = mouseX;
let ringY = mouseY;

window.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursorDot.style.left = `${mouseX}px`;
  cursorDot.style.top = `${mouseY}px`;
});

function animateCursor() {
  ringX += (mouseX - ringX) * 0.14;
  ringY += (mouseY - ringY) * 0.14;
  cursorRing.style.left = `${ringX}px`;
  cursorRing.style.top = `${ringY}px`;
  requestAnimationFrame(animateCursor);
}
animateCursor();

document.querySelectorAll('a, button, .gallery-card').forEach(el => {
  el.addEventListener('mouseenter', () => {
    cursorRing.style.width = '55px';
    cursorRing.style.height = '55px';
    cursorRing.style.borderColor = '#ff6b9d';
    audio.playRandomTone();
  });
  el.addEventListener('mouseleave', () => {
    cursorRing.style.width = '36px';
    cursorRing.style.height = '36px';
    cursorRing.style.borderColor = 'rgba(255,107,157,0.5)';
  });
});

// Sound Toggle
const soundToggle = document.getElementById('soundToggle');
soundToggle.addEventListener('click', () => {
  const isEnabled = audio.toggle();
  soundToggle.style.color = isEnabled ? '#fff' : 'rgba(255,255,255,0.3)';
  soundToggle.style.borderColor = isEnabled ? '#ff6b9d' : 'rgba(255,255,255,0.15)';
  if (isEnabled) audio.playMelody();
});

// ==========================================
// 3. Sakura Petals Generator
// ==========================================
const sakuraContainer = document.getElementById('sakuraContainer');

function createSakuraPetal() {
  const petal = document.createElement('div');
  petal.classList.add('sakura-petal');
  petal.style.left = Math.random() * 100 + 'vw';
  const size = (8 + Math.random() * 10) + 'px';
  petal.style.width = size;
  petal.style.height = size;
  petal.style.animationDuration = (6 + Math.random() * 8) + 's';
  petal.style.animationDelay = Math.random() * 3 + 's';
  petal.style.opacity = 0.3 + Math.random() * 0.5;
  sakuraContainer.appendChild(petal);
  setTimeout(() => petal.remove(), 16000);
}

for (let i = 0; i < 20; i++) {
  setTimeout(() => createSakuraPetal(), i * 250);
}
setInterval(createSakuraPetal, 600);

// ==========================================
// 4. Hero Image Parallax & Switching
// ==========================================
const heroImages = document.querySelectorAll('.hero-image');
const heroContainer = document.getElementById('heroImageContainer');
let currentImageIndex = 0;
const imageIds = ['heroImg1', 'heroImg2', 'heroImg3', 'heroImg4'];

// Parallax on mouse move
window.addEventListener('mousemove', (e) => {
  const moveX = (e.clientX / window.innerWidth - 0.5) * 20;
  const moveY = (e.clientY / window.innerHeight - 0.5) * 10;
  
  heroImages.forEach(img => {
    if (img.classList.contains('active')) {
      img.style.transform = `scale(1.05) translate(${-moveX}px, ${-moveY}px)`;
    }
  });
});

function switchHeroImage(targetId) {
  heroImages.forEach(img => {
    img.classList.remove('active');
    img.style.transform = 'scale(1.08)';
  });
  const target = document.getElementById(targetId);
  if (target) {
    target.classList.add('active');
  }
}

// ==========================================
// 5. Destinations & Card Interactions
// ==========================================
const destinationsData = {
  tokyo: {
    name: '東京の夜 — ĐÊM TOKYO RỰC RỠ',
    coord: 'TOKYO • 東京 • JAPAN',
    overlayGrad: 'linear-gradient(180deg, rgba(26,10,62,0.45) 0%, rgba(255,107,157,0.08) 40%, rgba(192,132,252,0.1) 60%, rgba(5,0,16,0.7) 100%)',
    skyGrad: 'linear-gradient(180deg, #0a0020 0%, #1a0a3e 30%, #2d1b5e44 55%, #ff6b9d15 75%, #050010 100%)',
    sunColor: '#ff6b9d',
    imgId: 'heroImg1'
  },
  japan: {
    name: '日本の風景 — PHONG CẢNH NHẬT BẢN',
    coord: 'JAPAN • 日本 • LANDSCAPE',
    overlayGrad: 'linear-gradient(180deg, rgba(10,30,20,0.4) 0%, rgba(52,211,153,0.08) 40%, rgba(16,185,129,0.08) 60%, rgba(5,0,16,0.7) 100%)',
    skyGrad: 'linear-gradient(180deg, #051510 0%, #0a2e1e 30%, #34d39944 55%, #22d3ee15 75%, #020d08 100%)',
    sunColor: '#34d399',
    imgId: 'heroImg2'
  },
  temple: {
    name: '古都の寺院 — ĐỀN CỔ LINH THIÊNG',
    coord: 'KYOTO • 京都 • TEMPLE',
    overlayGrad: 'linear-gradient(180deg, rgba(30,15,5,0.45) 0%, rgba(249,115,22,0.1) 40%, rgba(251,191,36,0.08) 60%, rgba(5,0,16,0.7) 100%)',
    skyGrad: 'linear-gradient(180deg, #100805 0%, #2d1a0e 30%, #f9731644 55%, #fbbf2415 75%, #0a0502 100%)',
    sunColor: '#f97316',
    imgId: 'heroImg3'
  },
  sakura: {
    name: '桜の季節 — MÙA HOA ANH ĐÀO',
    coord: 'SAKURA • 桜 • SPRING',
    overlayGrad: 'linear-gradient(180deg, rgba(30,10,25,0.4) 0%, rgba(255,107,157,0.12) 40%, rgba(251,113,133,0.08) 60%, rgba(5,0,16,0.7) 100%)',
    skyGrad: 'linear-gradient(180deg, #150a18 0%, #2e1530 30%, #ff6b9d44 55%, #fda4af15 75%, #0a0510 100%)',
    sunColor: '#fb7185',
    imgId: 'heroImg4'
  }
};

const galleryCards = document.querySelectorAll('.gallery-card');
const skyBackground = document.querySelector('.sky-background');
const sunGlow = document.querySelector('.sun-glow');
const overlay = document.querySelector('.hero-image-overlay');
const activeDestName = document.getElementById('activeDestName');
const coordText = document.getElementById('coordText');

galleryCards.forEach(card => {
  card.addEventListener('click', () => {
    galleryCards.forEach(c => c.classList.remove('active'));
    card.classList.add('active');

    const destKey = card.dataset.dest;
    const dest = destinationsData[destKey];
    if (!dest) return;

    audio.playMelody();

    // Update text
    activeDestName.textContent = dest.name;
    coordText.textContent = dest.coord;

    // Switch hero image
    switchHeroImage(dest.imgId);

    // Update atmosphere
    skyBackground.style.background = dest.skyGrad;
    sunGlow.style.background = `radial-gradient(ellipse at center, ${dest.sunColor}30 0%, transparent 70%)`;
    overlay.style.background = dest.overlayGrad;
  });
});

// Play button: cycle through images
const playBtn = document.getElementById('playBtn');
playBtn.addEventListener('click', () => {
  audio.playMelody();

  // Go to next card
  currentImageIndex = (currentImageIndex + 1) % galleryCards.length;
  galleryCards[currentImageIndex].click();

  // Zoom animation on current image
  const activeImg = document.querySelector('.hero-image.active');
  if (activeImg) {
    gsap.fromTo(activeImg,
      { scale: 1.15, opacity: 0.6 },
      { scale: 1.05, opacity: 1, duration: 1.5, ease: "power2.out" }
    );
  }
});

// ==========================================
// 6. Auto slideshow (every 8 seconds)
// ==========================================
let autoSlideTimer = setInterval(() => {
  currentImageIndex = (currentImageIndex + 1) % galleryCards.length;
  galleryCards[currentImageIndex].click();
}, 8000);

// Reset timer when user clicks a card
galleryCards.forEach(card => {
  card.addEventListener('click', () => {
    clearInterval(autoSlideTimer);
    autoSlideTimer = setInterval(() => {
      currentImageIndex = (currentImageIndex + 1) % galleryCards.length;
      galleryCards[currentImageIndex].click();
    }, 8000);
  });
});

// ==========================================
// 7. Entrance Animation
// ==========================================
window.addEventListener('load', () => {
  // Fade in title
  gsap.from('.main-title .line-1', {
    y: 60, opacity: 0, duration: 1.2, delay: 0.3, ease: "power3.out"
  });
  gsap.from('.main-title .line-2', {
    y: 60, opacity: 0, duration: 1.2, delay: 0.5, ease: "power3.out"
  });
  gsap.from('.sub-caption', {
    y: 30, opacity: 0, duration: 1.0, delay: 0.8, ease: "power2.out"
  });
  gsap.from('.sub-caption-vi', {
    y: 30, opacity: 0, duration: 1.0, delay: 1.0, ease: "power2.out"
  });

  // Fade in cards
  galleryCards.forEach((card, i) => {
    gsap.from(card, {
      y: 50, opacity: 0, duration: 0.8, delay: 1.2 + i * 0.15, ease: "power2.out"
    });
  });

  // Navbar
  gsap.from('.navbar', {
    y: -30, opacity: 0, duration: 0.8, delay: 0.2, ease: "power2.out"
  });

  // Play button
  gsap.from('.center-play-btn', {
    scale: 0, opacity: 0, duration: 0.8, delay: 1.5, ease: "back.out(1.7)"
  });
});
