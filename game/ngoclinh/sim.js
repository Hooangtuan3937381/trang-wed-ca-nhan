/**
 * MÔ PHỎNG ĐỘ LỆCH PHA & THỜI ĐIỂM HAI VẬT CÙNG VỊ TRÍ (FIXED & SEPARATED)
 */
const motionCanvas = document.getElementById('motionCanvas');
const circleCanvas = document.getElementById('circleCanvas');
const graphCanvas = document.getElementById('graphCanvas');

const ctxMotion = motionCanvas.getContext('2d');
const ctxCircle = circleCanvas.getContext('2d');
const ctxGraph = graphCanvas.getContext('2d');

const x1Disp = document.getElementById('x1Disp');
const x2Disp = document.getElementById('x2Disp');
const timeDisp = document.getElementById('timeDisp');

const a1Input = document.getElementById('a1Input');
const a2Input = document.getElementById('a2Input');
const phi1Input = document.getElementById('phi1Input');
const phi2Input = document.getElementById('phi2Input');
const freqInput = document.getElementById('freqInput');

const deltaPhiRad = document.getElementById('deltaPhiRad');
const deltaPhiDeg = document.getElementById('deltaPhiDeg');
const phaseRelationTag = document.getElementById('phaseRelationTag');

let A1 = 8.0;
let A2 = 4.0;
let f = 1.0;
let omega = 2 * Math.PI * f;
let phi1 = 0;
let phi2 = 0.5 * Math.PI;

let currentTime = 0;
let isRunning = true;
let lastTimestamp = performance.now();

function getX1(t) { return A1 * Math.cos(omega * t + phi1); }
function getX2(t) { return A2 * Math.cos(omega * t + phi2); }

function updateParameters() {
  A1 = Math.max(0.1, parseFloat(a1Input.value) || 1.0);
  A2 = Math.max(0.1, parseFloat(a2Input.value) || 1.0);
  f = Math.max(0.1, parseFloat(freqInput.value) || 1.0);
  omega = 2 * Math.PI * f;

  const xPhi1 = parseFloat(phi1Input.value) || 0;
  const xPhi2 = parseFloat(phi2Input.value) || 0;
  phi1 = xPhi1 * Math.PI;
  phi2 = xPhi2 * Math.PI;

  calculatePhaseDifference();
}

function calculatePhaseDifference() {
  let dPhi = phi2 - phi1;
  while (dPhi > Math.PI) dPhi -= 2 * Math.PI;
  while (dPhi <= -Math.PI) dPhi += 2 * Math.PI;

  const dPhiPI = (Math.abs(dPhi) / Math.PI).toFixed(2);
  const dPhiDegVal = (dPhi * 180 / Math.PI).toFixed(1);

  deltaPhiRad.textContent = `Δφ = |φ₂ - φ₁| = ${dPhiPI}π rad`;
  deltaPhiDeg.textContent = `(${Math.abs(dPhiDegVal)}°)`;

  const eps = 0.02;
  if (Math.abs(dPhi) < eps) {
    phaseRelationTag.textContent = 'Hai dao động CÙNG PHA (Δφ = 0)';
  } else if (Math.abs(Math.abs(dPhi) - Math.PI) < eps) {
    phaseRelationTag.textContent = 'Hai dao động NGƯỢC PHA (Δφ = π)';
  } else if (Math.abs(Math.abs(dPhi) - Math.PI / 2) < eps) {
    phaseRelationTag.textContent = 'Hai dao động VUÔNG PHA (Δφ = 0.5π)';
  } else if (dPhi > 0) {
    phaseRelationTag.textContent = `Dao động 2 SỚM PHA hơn Dao động 1 góc ${(dPhi / Math.PI).toFixed(2)}π rad`;
  } else {
    phaseRelationTag.textContent = `Dao động 2 TRỄ PHA hơn Dao động 1 góc ${(Math.abs(dPhi) / Math.PI).toFixed(2)}π rad`;
  }
}

// Đã sửa lỗi % 1.5 làm lệch điểm giao nhau khi tần số f lẻ
function findIntersectionInRange(tStart, tEnd) {
  let t = tStart;
  const dtStep = 0.0005;
  while (t + dtStep <= tEnd) {
    const diff1 = getX1(t) - getX2(t);
    const diff2 = getX1(t + dtStep) - getX2(t + dtStep);
    if (diff1 * diff2 <= 0) {
      // Chia đôi tinh chỉnh chính xác thời điểm x1 = x2
      let lo = t, hi = t + dtStep;
      for (let k = 0; k < 10; k++) {
        const mid = (lo + hi) / 2;
        if ((getX1(lo) - getX2(lo)) * (getX1(mid) - getX2(mid)) <= 0) hi = mid;
        else lo = mid;
      }
      return (lo + hi) / 2;
    }
    t += dtStep;
  }
  return null;
}

function jumpToSamePosition() {
  let foundT = findIntersectionInRange(currentTime + 0.004, 1.5);
  if (foundT === null) {
    foundT = findIntersectionInRange(0, Math.min(1.5, currentTime + 0.004));
  }
  if (foundT !== null) {
    currentTime = foundT;
    if (isRunning) togglePlay();
  }
}

function drawMotion(tCurrent) {
  const w = motionCanvas.width;
  const h = motionCanvas.height;
  const cx = w / 2;
  const maxA = Math.max(A1, A2, 10);
  const scale = (w / 2 - 55) / maxA;

  ctxMotion.clearRect(0, 0, w, h);

  ctxMotion.strokeStyle = 'rgba(255, 183, 213, 0.3)';
  ctxMotion.setLineDash([4, 4]);
  ctxMotion.beginPath(); ctxMotion.moveTo(cx, 10); ctxMotion.lineTo(cx, h - 10); ctxMotion.stroke();
  ctxMotion.setLineDash([]);

  ctxMotion.fillStyle = '#ffb7d5';
  ctxMotion.font = '11px monospace';
  ctxMotion.fillText('O', cx - 4, h - 4);

  const y1 = 30;
  ctxMotion.strokeStyle = '#1f1038';
  ctxMotion.lineWidth = 6;
  ctxMotion.beginPath(); ctxMotion.moveTo(cx - A1 * scale, y1); ctxMotion.lineTo(cx + A1 * scale, y1); ctxMotion.stroke();

  const posX1 = cx + getX1(tCurrent) * scale;
  ctxMotion.fillStyle = '#ff6b9d';
  ctxMotion.beginPath(); ctxMotion.arc(posX1, y1, 10, 0, Math.PI * 2); ctxMotion.fill();
  ctxMotion.strokeStyle = '#ffffff'; ctxMotion.lineWidth = 1.5; ctxMotion.stroke();
  ctxMotion.font = 'bold 11px Outfit, sans-serif';
  ctxMotion.fillText('Vật 1', 15, y1 + 4);

  const y2 = 65;
  ctxMotion.strokeStyle = '#1f1038';
  ctxMotion.lineWidth = 6;
  ctxMotion.beginPath(); ctxMotion.moveTo(cx - A2 * scale, y2); ctxMotion.lineTo(cx + A2 * scale, y2); ctxMotion.stroke();

  const posX2 = cx + getX2(tCurrent) * scale;
  ctxMotion.fillStyle = '#38bdf8';
  ctxMotion.beginPath(); ctxMotion.arc(posX2, y2, 10, 0, Math.PI * 2); ctxMotion.fill();
  ctxMotion.strokeStyle = '#ffffff'; ctxMotion.lineWidth = 1.5; ctxMotion.stroke();
  ctxMotion.fillText('Vật 2', 15, y2 + 4);

  if (Math.abs(getX1(tCurrent) - getX2(tCurrent)) < 0.12) {
    ctxMotion.strokeStyle = '#fbbf24';
    ctxMotion.lineWidth = 2;
    ctxMotion.setLineDash([3, 3]);
    ctxMotion.beginPath(); ctxMotion.moveTo(posX1, y1 - 12); ctxMotion.lineTo(posX1, y2 + 12); ctxMotion.stroke();
    ctxMotion.setLineDash([]);
  }
}

function drawCircles(tCurrent) {
  const w = circleCanvas.width;
  const h = circleCanvas.height;
  const cx = w / 2;
  const cy = h / 2;
  const maxA = Math.max(A1, A2, 10);
  const scale = (w / 2 - 35) / maxA;

  ctxCircle.clearRect(0, 0, w, h);

  ctxCircle.strokeStyle = 'rgba(255,255,255,0.16)';
  ctxCircle.lineWidth = 1;
  ctxCircle.beginPath();
  ctxCircle.moveTo(15, cy); ctxCircle.lineTo(w - 15, cy);
  ctxCircle.moveTo(cx, 15); ctxCircle.lineTo(cx, h - 15);
  ctxCircle.stroke();

  const r1 = A1 * scale;
  const r2 = A2 * scale;

  ctxCircle.strokeStyle = 'rgba(255, 107, 157, 0.28)';
  ctxCircle.lineWidth = 1.5;
  ctxCircle.beginPath(); ctxCircle.arc(cx, cy, r1, 0, Math.PI * 2); ctxCircle.stroke();

  ctxCircle.strokeStyle = 'rgba(56, 189, 248, 0.28)';
  ctxCircle.beginPath(); ctxCircle.arc(cx, cy, r2, 0, Math.PI * 2); ctxCircle.stroke();

  const phase1 = omega * tCurrent + phi1;
  const phase2 = omega * tCurrent + phi2;

  const vx1 = cx + r1 * Math.cos(phase1);
  const vy1 = cy - r1 * Math.sin(phase1);
  ctxCircle.strokeStyle = '#ff6b9d'; ctxCircle.lineWidth = 2.5;
  ctxCircle.beginPath(); ctxCircle.moveTo(cx, cy); ctxCircle.lineTo(vx1, vy1); ctxCircle.stroke();
  ctxCircle.fillStyle = '#ff6b9d'; ctxCircle.beginPath(); ctxCircle.arc(vx1, vy1, 5, 0, Math.PI * 2); ctxCircle.fill();

  const vx2 = cx + r2 * Math.cos(phase2);
  const vy2 = cy - r2 * Math.sin(phase2);
  ctxCircle.strokeStyle = '#38bdf8'; ctxCircle.lineWidth = 2.5;
  ctxCircle.beginPath(); ctxCircle.moveTo(cx, cy); ctxCircle.lineTo(vx2, vy2); ctxCircle.stroke();
  ctxCircle.fillStyle = '#38bdf8'; ctxCircle.beginPath(); ctxCircle.arc(vx2, vy2, 5, 0, Math.PI * 2); ctxCircle.fill();

  ctxCircle.font = '10px monospace';
  ctxCircle.fillStyle = '#ff6b9d'; ctxCircle.fillText(`A₁ (${A1}cm)`, vx1 + 5, vy1);
  ctxCircle.fillStyle = '#38bdf8'; ctxCircle.fillText(`A₂ (${A2}cm)`, vx2 + 5, vy2);
  ctxCircle.fillStyle = '#94a3b8'; ctxCircle.fillText('x (cm)', w - 45, cy - 8);
}

function drawGraph(tCurrent) {
  const w = graphCanvas.width;
  const h = graphCanvas.height;
  ctxGraph.clearRect(0, 0, w, h);

  const originX = 45;
  const originY = h / 2;
  const scaleX = 290;
  const maxA = Math.max(A1, A2, 5);
  const scaleY = (h / 2 - 30) / maxA;

  ctxGraph.strokeStyle = 'rgba(255,255,255,0.07)';
  ctxGraph.lineWidth = 1;
  const stepY = maxA > 10 ? 5 : (maxA > 4 ? 2 : 1);
  for (let val = -Math.ceil(maxA); val <= Math.ceil(maxA); val += stepY) {
    if (val === 0) continue;
    const y = originY - val * scaleY;
    ctxGraph.beginPath(); ctxGraph.moveTo(originX, y); ctxGraph.lineTo(w - 15, y); ctxGraph.stroke();
    ctxGraph.fillStyle = '#94a3b8'; ctxGraph.font = '10px monospace'; ctxGraph.fillText(val.toString(), 15, y + 3);
  }

  for (let t = 0; t <= 1.5; t += 0.25) {
    const x = originX + t * scaleX;
    ctxGraph.beginPath(); ctxGraph.moveTo(x, 15); ctxGraph.lineTo(x, h - 20); ctxGraph.stroke();
    ctxGraph.fillStyle = '#94a3b8'; ctxGraph.font = '10px monospace'; ctxGraph.fillText(t.toFixed(2), x - 10, h - 5);
  }

  ctxGraph.strokeStyle = 'rgba(255, 183, 213, 0.45)';
  ctxGraph.lineWidth = 1.5;
  ctxGraph.beginPath(); ctxGraph.moveTo(originX, originY); ctxGraph.lineTo(w - 10, originY); ctxGraph.stroke();
  ctxGraph.fillText('t (s)', w - 30, originY - 6);
  ctxGraph.beginPath(); ctxGraph.moveTo(originX, h - 15); ctxGraph.lineTo(originX, 10); ctxGraph.stroke();
  ctxGraph.fillText('x (cm)', originX - 10, 12);

  // x1(t)
  ctxGraph.strokeStyle = '#ff6b9d';
  ctxGraph.lineWidth = 2.5;
  ctxGraph.beginPath();
  for (let t = 0; t <= 1.5; t += 0.003) {
    const px = originX + t * scaleX;
    const py = originY - getX1(t) * scaleY;
    if (t === 0) ctxGraph.moveTo(px, py);
    else ctxGraph.lineTo(px, py);
  }
  ctxGraph.stroke();

  // x2(t)
  ctxGraph.strokeStyle = '#38bdf8';
  ctxGraph.lineWidth = 2.5;
  ctxGraph.beginPath();
  for (let t = 0; t <= 1.5; t += 0.003) {
    const px = originX + t * scaleX;
    const py = originY - getX2(t) * scaleY;
    if (t === 0) ctxGraph.moveTo(px, py);
    else ctxGraph.lineTo(px, py);
  }
  ctxGraph.stroke();

  const curPx = originX + (tCurrent % 1.5) * scaleX;
  ctxGraph.strokeStyle = 'rgba(251, 191, 36, 0.65)';
  ctxGraph.setLineDash([3, 3]);
  ctxGraph.beginPath(); ctxGraph.moveTo(curPx, 15); ctxGraph.lineTo(curPx, h - 20); ctxGraph.stroke();
  ctxGraph.setLineDash([]);

  const curPy1 = originY - getX1(tCurrent) * scaleY;
  const curPy2 = originY - getX2(tCurrent) * scaleY;

  ctxGraph.beginPath(); ctxGraph.arc(curPx, curPy1, 5, 0, Math.PI * 2);
  ctxGraph.fillStyle = '#ff6b9d'; ctxGraph.fill();

  ctxGraph.beginPath(); ctxGraph.arc(curPx, curPy2, 5, 0, Math.PI * 2);
  ctxGraph.fillStyle = '#38bdf8'; ctxGraph.fill();

  if (Math.abs(getX1(tCurrent) - getX2(tCurrent)) < 0.1) {
    ctxGraph.beginPath(); ctxGraph.arc(curPx, curPy1, 8, 0, Math.PI * 2);
    ctxGraph.strokeStyle = '#fbbf24'; ctxGraph.lineWidth = 3; ctxGraph.stroke();
  }
}

function togglePlay() {
  isRunning = !isRunning;
  document.getElementById('playText').textContent = isRunning ? '⏸ Tạm dừng' : '▶ Tiếp tục';
}

function resetSim() {
  currentTime = 0;
  if (!isRunning) togglePlay();
}

function animate(timestamp) {
  const dt = Math.min(0.08, (timestamp - lastTimestamp) / 1000);
  lastTimestamp = timestamp;

  if (isRunning) {
    currentTime += dt * 0.4;
    if (currentTime > 1.5) currentTime = 0;
  }

  x1Disp.textContent = getX1(currentTime).toFixed(2);
  x2Disp.textContent = getX2(currentTime).toFixed(2);
  timeDisp.textContent = currentTime.toFixed(2);

  drawMotion(currentTime);
  drawCircles(currentTime);
  drawGraph(currentTime);

  requestAnimationFrame(animate);
}

updateParameters();
requestAnimationFrame(animate);
