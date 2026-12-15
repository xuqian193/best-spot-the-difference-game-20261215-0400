// Garments and small props, drawn as flat poster shapes with ink outlines.
export const INK = '#16324f';
export function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
export function shape(g, fill, stroke = INK, lw = 3) {
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}
export function drawGarment(g, x, y, type, color, flip = false, scale = 1) {
  g.save(); g.translate(x, y); g.scale((flip ? -1 : 1) * scale, scale);
  // hanger
  g.strokeStyle = INK; g.lineWidth = 3;
  g.beginPath(); g.moveTo(0, -34); g.lineTo(0, -26); g.moveTo(-22, -14); g.lineTo(0, -26); g.lineTo(22, -14); g.stroke();
  if (type === 'tutu') {
    g.beginPath(); g.moveTo(-12, -14); g.lineTo(12, -14); g.lineTo(30, 18); g.quadraticCurveTo(0, 30, -30, 18); g.closePath(); shape(g, color);
    g.beginPath(); g.moveTo(-24, 8); g.quadraticCurveTo(0, 20, 24, 8); g.stroke();
  } else if (type === 'cape' || type === 'sheet' || type === 'quilt' || type === 'bunting') {
    rr(g, -26, -14, 52, 58, 4); shape(g, color);
    if (type === 'quilt' || type === 'bunting') {
      const cols = ['#e63b2e', '#f2b705', '#2e86ab', '#7fb069'];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
        g.fillStyle = cols[(r * 3 + c) % 4]; g.globalAlpha = 0.75;
        g.fillRect(-24 + c * 16, -12 + r * 18, 14, 16); g.globalAlpha = 1;
      }
      rr(g, -26, -14, 52, 58, 4); shape(g, null);
    } else {
      g.beginPath(); g.moveTo(-26, 10); g.quadraticCurveTo(0, 22, 26, 10); g.stroke();
    }
  } else if (type === 'apron' || type === 'suit' || type === 'jacket') {
    // shoulders and sleeves so it reads as clothing, not a coffin
    g.beginPath();
    g.moveTo(-12, -16); g.lineTo(-30, -2); g.lineTo(-23, 14); g.lineTo(-17, 8); g.lineTo(-15, 44);
    g.lineTo(15, 44); g.lineTo(17, 8); g.lineTo(23, 14); g.lineTo(30, -2); g.lineTo(12, -16);
    g.quadraticCurveTo(0, -9, -12, -16); g.closePath();
    shape(g, color);
    if (type === 'apron') {
      rr(g, -9, 2, 18, 38, 4); shape(g, '#ffffff', INK, 2.5);
      g.strokeStyle = INK; g.lineWidth = 2.5;
      g.beginPath(); g.moveTo(-9, 22); g.lineTo(9, 22); g.stroke();
    }
    g.beginPath(); g.moveTo(0, -14); g.lineTo(0, 44); g.stroke();
    g.fillStyle = '#f2b705'; g.fillRect(-14, 16, 28, 7);
    if (type === 'suit') { g.beginPath(); g.arc(0, -2, 8, 0, 7); shape(g, '#bfe3f2'); }
  } else {
    // shirt / jersey / stripe / mixed
    g.beginPath();
    g.moveTo(-12, -16); g.lineTo(-30, -4); g.lineTo(-22, 12); g.lineTo(-16, 6); g.lineTo(-16, 42);
    g.lineTo(16, 42); g.lineTo(16, 6); g.lineTo(22, 12); g.lineTo(30, -4); g.lineTo(12, -16);
    g.quadraticCurveTo(0, -8, -12, -16); g.closePath(); shape(g, color);
    if (type === 'stripe' || type === 'jersey') {
      g.save(); g.clip();
      g.fillStyle = type === 'stripe' ? INK : '#ffffff';
      for (let i = 0; i < 3; i++) g.fillRect(-32, 2 + i * 14, 64, 6);
      g.restore();
      g.beginPath(); g.moveTo(-12, -16); g.lineTo(-30, -4); g.lineTo(-22, 12); g.lineTo(-16, 6); g.lineTo(-16, 42);
      g.lineTo(16, 42); g.lineTo(16, 6); g.lineTo(22, 12); g.lineTo(30, -4); g.lineTo(12, -16);
      g.quadraticCurveTo(0, -8, -12, -16); g.closePath(); shape(g, null);
    }
    if (type === 'jersey') {
      g.fillStyle = INK; g.font = '900 22px Arial'; g.textAlign = 'center'; g.fillText('9', 0, 32);
    }
  }
  // asymmetric chest patch: a flipped garment always shows it
  g.save(); g.translate(-13, 14);
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 4 : 9;
    const px = Math.cos(a) * r, py = Math.sin(a) * r;
    i ? g.lineTo(px, py) : g.moveTo(px, py);
  }
  g.closePath(); shape(g, '#e63b2e', INK, 2);
  g.restore();
  g.restore();
}
export function drawBottle(g, x, y, color) {
  rr(g, x - 11, y - 18, 22, 38, 5); shape(g, color);
  g.fillStyle = INK; g.fillRect(x - 6, y - 27, 12, 9);
  rr(g, x - 8, y - 6, 16, 16, 3); shape(g, '#fffaf0', INK, 2);
  g.beginPath(); g.arc(x, y + 2, 4, 0, 7); shape(g, color, null);
}
export function drawTowelStack(g, x, y, count, palette) {
  for (let i = 0; i < count; i++) {
    rr(g, x - 30, y - i * 13, 60, 12, 5);
    shape(g, palette[i % palette.length], INK, 2.5);
  }
}
export function drawSock(g, x, y, color, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot);
  g.beginPath(); g.moveTo(-6, -14); g.lineTo(6, -14); g.lineTo(6, 4); g.quadraticCurveTo(16, 8, 14, 15);
  g.quadraticCurveTo(12, 21, 2, 19); g.lineTo(-6, 14); g.closePath(); shape(g, color, INK, 2.5);
  g.fillStyle = '#ffffff'; g.fillRect(-6, -14, 12, 5);
  g.restore();
}
export function drawPlant(g, x, y) {
  g.beginPath(); g.moveTo(x - 16, y + 18); g.lineTo(x + 16, y + 18); g.lineTo(x + 11, y + 42); g.lineTo(x - 11, y + 42); g.closePath();
  shape(g, '#c05621');
  g.strokeStyle = '#386641'; g.lineWidth = 4;
  for (const [dx, dy] of [[-20, -18], [-8, -30], [4, -34], [16, -24], [24, -8]]) {
    g.beginPath(); g.moveTo(x, y + 18); g.quadraticCurveTo(x + dx * 0.5, y, x + dx, y + dy); g.stroke();
    g.beginPath(); g.ellipse(x + dx, y + dy, 9, 5, dx * 0.05, 0, 7); shape(g, '#6a994e', INK, 2);
  }
}
export function drawBubble(g, x, y, r, alpha = 0.5) {
  g.save(); g.globalAlpha = alpha;
  g.beginPath(); g.arc(x, y, r, 0, 7);
  g.fillStyle = '#dff3fb'; g.fill();
  g.strokeStyle = '#7fb3d5'; g.lineWidth = 2; g.stroke();
  g.beginPath(); g.arc(x - r * 0.35, y - r * 0.35, r * 0.28, 0, 7);
  g.fillStyle = '#ffffff'; g.fill();
  g.restore();
}
