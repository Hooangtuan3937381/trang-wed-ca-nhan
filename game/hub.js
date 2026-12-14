/**
 * 夢のゲーム — Dream World Game Hub Logic
 */
if (typeof lucide !== 'undefined') {
  lucide.createIcons();
}

// 1. Anime Music Box đồng bộ với Trang Chính
class AnimeChime {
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
  playRandomTone() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const freq = this.scale[Math.floor(Math.random() * this.scale.length)];
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.05, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.4);
    } catch (_) {}
  }
}

const chime = new AnimeChime();
const soundToggle = document.getElementById('soundToggle');
if (soundToggle) {
  soundToggle.addEventListener('click', () => {
    chime.enabled = !chime.enabled;
    soundToggle.style.opacity = chime.enabled ? '1' : '0.4';
    if (chime.enabled) chime.playRandomTone();
  });
}

document.querySelectorAll('a, button, .game-card').forEach(el => {
  el.addEventListener('mouseenter', () => chime.playRandomTone());
});

// 2. Filter & Live Search
let activeCategory = 'all';
const filterBtns = document.querySelectorAll('.filter-btn');
const gameItems = document.querySelectorAll('.game-item');
const searchInput = document.getElementById('gameSearch');
const emptyState = document.getElementById('emptyState');

function applyFilter() {
  const q = searchInput ? searchInput.value.trim().toLowerCase() : '';
  let visibleCount = 0;

  gameItems.forEach(card => {
    const cats = card.dataset.category.split(' ');
    const text = (card.textContent + ' ' + (card.dataset.search || '')).toLowerCase();
    const matchCat = activeCategory === 'all' || cats.includes(activeCategory);
    const matchSearch = !q || text.includes(q);

    if (matchCat && matchSearch) {
      card.style.display = 'flex';
      visibleCount++;
    } else {
      card.style.display = 'none';
    }
  });

  if (emptyState) {
    emptyState.style.display = visibleCount === 0 ? 'block' : 'none';
  }
}

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeCategory = btn.dataset.filter;
    applyFilter();
  });
});

if (searchInput) {
  searchInput.addEventListener('input', applyFilter);
}

// 3. Entrance Animations
window.addEventListener('load', () => {
  if (typeof gsap !== 'undefined') {
    gsap.from('.hub-hero > *', {
      y: 30,
      opacity: 0,
      duration: 0.85,
      stagger: 0.1,
      ease: 'power3.out'
    });
    gsap.from('.toolbar', {
      y: 22,
      opacity: 0,
      duration: 0.75,
      delay: 0.3,
      ease: 'power2.out'
    });
    gsap.from('.game-card', {
      y: 36,
      opacity: 0,
      duration: 0.7,
      stagger: 0.08,
      delay: 0.4,
      ease: 'power2.out'
    });
  }
});
