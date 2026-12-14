/**
 * 夢の世界 — Dream World Ambient Effects (Cursor + Sakura Petals + Chime)
 */
(function initDreamWorldFX() {
  // 1. Custom Pink Cursor (chỉ bật trên thiết bị dùng chuột)
  const isTouch = window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches;
  if (!isTouch) {
    let dot = document.querySelector('.dw-cursor-dot');
    let ring = document.querySelector('.dw-cursor-ring');
    if (!dot) {
      dot = document.createElement('div');
      dot.className = 'dw-cursor-dot';
      document.body.appendChild(dot);
    }
    if (!ring) {
      ring = document.createElement('div');
      ring.className = 'dw-cursor-ring';
      document.body.appendChild(ring);
    }

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.left = `${mouseX}px`;
      dot.style.top = `${mouseY}px`;
    });

    function tickCursor() {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      ring.style.left = `${ringX}px`;
      ring.style.top = `${ringY}px`;
      requestAnimationFrame(tickCursor);
    }
    tickCursor();

    document.addEventListener('mouseover', (e) => {
      if (e.target.closest('a, button, select, .game-card')) {
        ring.style.width = '50px';
        ring.style.height = '50px';
        ring.style.borderColor = '#ff6b9d';
      }
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest('a, button, select, .game-card')) {
        ring.style.width = '34px';
        ring.style.height = '34px';
        ring.style.borderColor = 'rgba(255, 107, 157, 0.5)';
      }
    });
  }

  // 2. Sakura Petals (tự động tạo nhẹ nhàng, không ảnh hưởng FPS game)
  let sakuraBox = document.querySelector('.dw-sakura-container');
  if (!sakuraBox) {
    sakuraBox = document.createElement('div');
    sakuraBox.className = 'dw-sakura-container';
    document.body.prepend(sakuraBox);
  }

  const maxPetals = document.body.dataset.sakuraCount ? parseInt(document.body.dataset.sakuraCount, 10) : 10;
  function spawnPetal() {
    if (document.hidden || sakuraBox.childElementCount >= maxPetals) return;
    const petal = document.createElement('div');
    petal.className = 'dw-sakura-petal';
    petal.style.left = Math.random() * 100 + 'vw';
    const size = (7 + Math.random() * 8) + 'px';
    petal.style.width = size;
    petal.style.height = size;
    const dur = 8 + Math.random() * 7;
    petal.style.animationDuration = `${dur}s`;
    petal.style.opacity = (0.2 + Math.random() * 0.45).toFixed(2);
    sakuraBox.appendChild(petal);
    setTimeout(() => petal.remove(), dur * 1000 + 500);
  }

  for (let i = 0; i < Math.min(8, maxPetals); i++) {
    setTimeout(spawnPetal, i * 350);
  }
  setInterval(spawnPetal, 1100);
})();
