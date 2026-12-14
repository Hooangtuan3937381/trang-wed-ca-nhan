/**
 * DREAM WORLD MUSIC LOUNGE — SYNTHESIZER & VISUALIZER
 */
const TRACKS = [
  {
    title: 'Sakura Starlight — 夜桜の夢',
    artist: 'Dream World Lounge • Đinh Kiến Huy',
    tempo: 380,
    notes: [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25, 587.33, 783.99, 659.25, 523.25, 440.0, 523.25],
    lyrics: [
      'Cánh hoa anh đào khẽ rơi giữa bầu trời đêm Tokyo...',
      'Bước chung đường hai hàng cây xanh lá, ánh sao dịu êm...',
      'Giai điệu hộp nhạc ngân vang trong thế giới giấc mơ...'
    ]
  },
  {
    title: 'Tokyo Midnight Rain — 東京の雨',
    artist: 'Cyber Lo-Fi Synth • Dream World',
    tempo: 430,
    notes: [440.0, 523.25, 659.25, 587.33, 493.88, 392.0, 440.0, 523.25, 392.0, 329.63],
    lyrics: [
      'Ánh đèn Neon phản chiếu trên mặt đường mưa lấp lánh...',
      'Thả lỏng tâm trí sau những giờ học tập và thi đấu căng thẳng...',
      'Nhịp điệu êm dịu dẫn lối qua phố đêm Shibuya...'
    ]
  },
  {
    title: 'Kyoto Moon Temple — 古都の月光',
    artist: 'Ambient Koto Chime • Dream World',
    tempo: 480,
    notes: [329.63, 392.0, 440.0, 587.33, 659.25, 587.33, 440.0, 392.0, 329.63, 293.66],
    lyrics: [
      'Ánh trăng bạc phủ lên mái đền cổ kính nơi cố đô Kyoto...',
      'Tiếng chuông gió ngân dài hòa cùng làn sương mờ ảo...',
      'Bình yên lắng đọng trong từng khoảnh khắc...'
    ]
  }
];

const vinylDisc = document.getElementById('vinylDisc');
const trackTitle = document.getElementById('trackTitle');
const trackArtist = document.getElementById('trackArtist');
const lyricsBox = document.getElementById('lyricsBox');
const playPauseBtn = document.getElementById('playPauseBtn');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const playlistEl = document.getElementById('playlist');
const vizCanvas = document.getElementById('vizCanvas');
const vctx = vizCanvas.getContext('2d');

let currentIdx = 0;
let isPlaying = false;
let noteIndex = 0;
let lyricIndex = 0;
let seqTimer = null;
let audioCtx = null;
const bars = new Array(28).fill(6);

function ensureAudio() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
}

function playBellNote(freq, dur = 0.75) {
  ensureAudio();
  if (!audioCtx) return;
  try {
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const sub = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'sine';
    sub.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    sub.frequency.setValueAtTime(freq / 2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(gain);
    sub.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    sub.start(now);
    osc.stop(now + dur);
    sub.stop(now + dur);
  } catch (_) {}
}

function renderPlaylist() {
  playlistEl.innerHTML = '';
  TRACKS.forEach((tr, i) => {
    const div = document.createElement('div');
    div.className = 'track-item' + (i === currentIdx ? ' active' : '');
    div.innerHTML = `<span>0${i + 1}. ${tr.title}</span><span>🎵</span>`;
    div.addEventListener('click', () => {
      selectTrack(i, true);
    });
    playlistEl.appendChild(div);
  });
}

function selectTrack(idx, autoPlay = false) {
  currentIdx = (idx + TRACKS.length) % TRACKS.length;
  const tr = TRACKS[currentIdx];
  trackTitle.textContent = tr.title;
  trackArtist.textContent = tr.artist;
  noteIndex = 0;
  lyricIndex = 0;
  lyricsBox.textContent = tr.lyrics[0];
  renderPlaylist();
  if (autoPlay) {
    stopSequencer();
    startSequencer();
  }
}

function stepNote() {
  if (!isPlaying) return;
  const tr = TRACKS[currentIdx];
  const freq = tr.notes[noteIndex % tr.notes.length];
  playBellNote(freq, 0.85);

  const centerBar = Math.floor(((freq - 280) / 800) * bars.length);
  for (let i = 0; i < bars.length; i++) {
    const dist = Math.abs(i - centerBar);
    if (dist < 6) bars[i] = Math.min(82, bars[i] + (6 - dist) * 11);
  }

  noteIndex++;
  if (noteIndex % 6 === 0) {
    lyricIndex = (lyricIndex + 1) % tr.lyrics.length;
    lyricsBox.textContent = tr.lyrics[lyricIndex];
  }
  seqTimer = setTimeout(stepNote, tr.tempo);
}

function startSequencer() {
  isPlaying = true;
  vinylDisc.classList.add('playing');
  playPauseBtn.textContent = '⏸ TẠM DỪNG';
  stepNote();
}

function stopSequencer() {
  isPlaying = false;
  vinylDisc.classList.remove('playing');
  playPauseBtn.textContent = '▶ PHÁT NHẠC';
  if (seqTimer) {
    clearTimeout(seqTimer);
    seqTimer = null;
  }
}

playPauseBtn.addEventListener('click', () => {
  if (isPlaying) stopSequencer();
  else startSequencer();
});

prevBtn.addEventListener('click', () => selectTrack(currentIdx - 1, isPlaying));
nextBtn.addEventListener('click', () => selectTrack(currentIdx + 1, isPlaying));

function drawVisualizer() {
  vctx.clearRect(0, 0, vizCanvas.width, vizCanvas.height);
  const w = vizCanvas.width;
  const h = vizCanvas.height;
  const barW = (w - 24) / bars.length;

  for (let i = 0; i < bars.length; i++) {
    bars[i] = Math.max(6, bars[i] * 0.92 + (isPlaying ? Math.random() * 3 : 0));
    const bh = bars[i];
    const x = 12 + i * barW;
    const y = h - bh - 10;

    const grad = vctx.createLinearGradient(0, y, 0, h - 10);
    grad.addColorStop(0, '#ff6b9d');
    grad.addColorStop(1, '#c084fc');
    vctx.fillStyle = grad;
    vctx.fillRect(x + 2, y, barW - 4, bh);
  }
  requestAnimationFrame(drawVisualizer);
}

selectTrack(0, false);
drawVisualizer();
