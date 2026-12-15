// One laundromat panel (608x520): sign band, garment rail, a wall of
// eight drum machines, folding table. Both panels render the same
// scene model; the right one carries the lies.
import { INK, rr, shape, drawGarment, drawBottle, drawTowelStack, drawSock, drawPlant, drawBubble } from './draw-garments.js';

export function drawMachine(g, m, t) {
  const x = m.x - 62, y = m.y - 62;
  rr(g, x, y, 124, 124, 14); shape(g, m.body, INK, 4);
  rr(g, x + 6, y + 6, 112, 26, 8); shape(g, '#fffaf0', INK, 2.5);
  // number badge + ready light + dial
  g.beginPath(); g.arc(m.x - 46, m.y - 46, 15, 0, 7); shape(g, '#f2b705', INK, 3);
  g.fillStyle = INK; g.font = '900 20px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(String(m.num), m.x - 46, m.y - 45);
  g.beginPath(); g.arc(m.x + 52, m.y - 46, 7, 0, 7);
  shape(g, m.light ? '#7fb069' : '#d8d2c4', INK, 2.5);
  g.beginPath(); g.arc(m.x + 44, m.y - 44, 0, 0, 7); g.fill();
  g.beginPath(); g.arc(m.x + 28, m.y - 46, 11, 0, 7); shape(g, '#fffaf0', INK, 3);
  const a = (m.knob - 90) * Math.PI / 180;
  g.strokeStyle = '#e63b2e'; g.lineWidth = 4; g.lineCap = 'round';
  g.beginPath(); g.moveTo(m.x + 28, m.y - 46);
  g.lineTo(m.x + 28 + Math.cos(a) * 9, m.y - 46 + Math.sin(a) * 9); g.stroke();
  // drum window with the wash inside
  g.beginPath(); g.arc(m.x, m.y + 14, 42, 0, 7); shape(g, '#dff3fb', INK, 5);
  g.save();
  g.beginPath(); g.arc(m.x, m.y + 14, 38, 0, 7); g.clip();
  g.fillStyle = '#a8dadc'; g.fillRect(m.x - 40, m.y + 22, 80, 34);
  if (m.garment) {
    const bob = Math.sin(t * 1.7 + m.num) * 3;
    g.beginPath(); g.ellipse(m.x - 10, m.y + 12 + bob, 24, 17, 0.5, 0, 7); shape(g, m.drum, INK, 3);
    g.beginPath(); g.ellipse(m.x + 14, m.y + 24 - bob, 19, 13, -0.4, 0, 7); shape(g, m.drum2, INK, 3);
    g.beginPath(); g.ellipse(m.x + 2, m.y + 2 + bob, 15, 10, 0.2, 0, 7); shape(g, m.drum2, INK, 2.5);
    g.strokeStyle = 'rgba(22,50,79,0.55)'; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(m.x - 20, m.y + 8 + bob); g.quadraticCurveTo(m.x, m.y + 18 + bob, m.x + 22, m.y + 6 + bob); g.stroke();
    g.beginPath(); g.moveTo(m.x - 14, m.y + 24 - bob); g.quadraticCurveTo(m.x + 4, m.y + 32 - bob, m.x + 24, m.y + 20 - bob); g.stroke();
  }
  for (let i = 0; i < 6; i++) drawBubble(g, m.x - 28 + i * 11, m.y + 30 + Math.sin(t * 2 + i * 2 + m.num) * 4, 4 + (i % 3) * 2, 0.75);
  g.restore();
  g.beginPath(); g.arc(m.x, m.y + 14, 42, 0, 7); shape(g, null, INK, 5);
  g.beginPath(); g.arc(m.x - 16, m.y - 8, 12, Math.PI * 0.9, Math.PI * 1.5);
  g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 5; g.stroke();
  // coin slot + feet
  g.fillStyle = INK; g.fillRect(m.x - 52, m.y + 48, 18, 5);
  g.fillRect(x + 10, y + 124, 14, 8); g.fillRect(x + 100, y + 124, 14, 8);
}

export function drawScenePanel(g, scene, t) {
  const { load } = scene;
  const shift = load.shift, pal = load.customer.palette;
  // tiled wall + floor
  g.fillStyle = shift.wall; g.fillRect(0, 0, 608, 520);
  g.strokeStyle = shift.tile; g.lineWidth = 2;
  for (let x = 0; x <= 608; x += 38) { g.beginPath(); g.moveTo(x, 56); g.lineTo(x, 440); g.stroke(); }
  for (let y = 56; y <= 440; y += 38) { g.beginPath(); g.moveTo(0, y); g.lineTo(608, y); g.stroke(); }
  g.fillStyle = shift.floor; g.fillRect(0, 440, 608, 80);
  g.strokeStyle = 'rgba(22,50,79,0.25)';
  for (let x = -80; x < 608; x += 56) { g.beginPath(); g.moveTo(x, 520); g.lineTo(x + 40, 440); g.stroke(); }
  // sign band
  g.fillStyle = shift.band; g.fillRect(0, 0, 608, 56);
  g.fillStyle = '#fff3d6'; g.font = '900 25px Arial'; g.textAlign = 'left'; g.textBaseline = 'middle';
  g.font = '900 23px Arial';
  const signW = g.measureText(load.customer.sign).width;
  if (signW > 192) g.font = `900 ${Math.floor(23 * 192 / signW)}px Arial`;
  g.fillText(load.customer.sign, 104, 29);
  rr(g, 8, 8, 84, 40, 8); shape(g, scene.signWord === 'OPEN' ? '#7fb069' : '#e63b2e', INK, 3);
  g.fillStyle = '#ffffff'; g.font = '900 21px Arial'; g.textAlign = 'center';
  g.fillText(scene.signWord, 50, 29);
  // poster with arrow
  rr(g, 306, 6, 94, 46, 6); shape(g, '#f2b705', INK, 3);
  g.fillStyle = INK; g.font = '900 21px Arial'; g.fillText(scene.posterWord, 344, 29);
  g.save(); g.translate(384, 29); g.scale(scene.posterArrow, 1);
  g.beginPath(); g.moveTo(-8, -8); g.lineTo(10, 0); g.lineTo(-8, 8); g.closePath(); shape(g, '#e63b2e', INK, 2);
  g.restore();
  // price board + clock
  rr(g, 428, 6, 78, 46, 6); shape(g, '#fffaf0', INK, 3);
  g.fillStyle = INK; g.font = '900 24px Arial'; g.fillText(`$${scene.price}`, 467, 29);
  g.beginPath(); g.arc(556, 28, 23, 0, 7); shape(g, '#fffaf0', INK, 3.5);
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    g.fillStyle = INK; g.fillRect(556 + Math.cos(a) * 18 - 1.5, 28 + Math.sin(a) * 18 - 1.5, 3, 3);
  }
  const ha = (scene.clock / 12) * Math.PI * 2 - Math.PI / 2;
  g.strokeStyle = INK; g.lineWidth = 4; g.lineCap = 'round';
  g.beginPath(); g.moveTo(556, 28); g.lineTo(556 + Math.cos(ha) * 13, 28 + Math.sin(ha) * 13); g.stroke();
  g.strokeStyle = '#e63b2e'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(556, 28); g.lineTo(556, 28 - 17); g.stroke();
  g.fillStyle = INK; g.font = '900 15px Arial'; g.fillText(String(scene.clock), 556, 47);
  // garment rail
  g.strokeStyle = INK; g.lineWidth = 5;
  g.beginPath(); g.moveTo(16, 78); g.lineTo(592, 78); g.stroke();
  g.fillStyle = INK; g.fillRect(14, 70, 6, 16); g.fillRect(588, 70, 6, 16);
  scene.rail.forEach((item) => {
    if (item.gone) {
      g.strokeStyle = INK; g.lineWidth = 3;
      g.beginPath(); g.moveTo(item.x, 78); g.lineTo(item.x, 86);
      g.moveTo(item.x - 22, 98); g.lineTo(item.x, 86); g.lineTo(item.x + 22, 98); g.stroke();
    } else drawGarment(g, item.x, 112, item.type, item.color, item.flip);
  });
  // detergent boxes on the machine wall
  scene.detergent.forEach((c, i) => {
    const x = [82, 228, 374, 520][i] - 38;
    rr(g, x - 17, 138, 34, 26, 4); shape(g, c, INK, 3);
    g.fillStyle = '#ffffff'; g.font = '900 13px Arial'; g.textAlign = 'center';
    g.fillText('SUD', x, 152);
  });
  // bunting string for density
  g.strokeStyle = 'rgba(22,50,79,0.5)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(0, 158); g.quadraticCurveTo(304, 182, 608, 158); g.stroke();
  for (let i = 0; i < 12; i++) {
    const x = 26 + i * 50, y = 163 + Math.sin(i / 11 * Math.PI) * 10;
    g.beginPath(); g.moveTo(x - 11, y); g.lineTo(x + 11, y); g.lineTo(x, y + 18); g.closePath();
    shape(g, pal[i % pal.length], INK, 2);
  }
  scene.machines.forEach((m) => drawMachine(g, m, t));
  // folding table: towel stacks, sock basket, bottle shelf, plant
  g.fillStyle = '#8a5a33'; g.fillRect(8, 492, 592, 12);
  g.fillStyle = INK; g.fillRect(20, 504, 8, 16); g.fillRect(580, 504, 8, 16);
  scene.towels.forEach((n, i) => drawTowelStack(g, 66 + i * 74, 480, n, pal));
  // basket of socks
  g.beginPath(); g.moveTo(272, 466); g.lineTo(360, 466); g.lineTo(348, 506); g.lineTo(284, 506); g.closePath();
  shape(g, scene.basket, INK, 3.5);
  g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 3;
  for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(280 + i * 20, 468); g.lineTo(288 + i * 18, 504); g.stroke(); }
  for (let i = 0; i < scene.socks; i++) {
    drawSock(g, 288 + i * 15, 458, pal[(i + 2) % pal.length], (i % 3 - 1) * 0.35);
  }
  // bottle shelf
  g.fillStyle = '#8a5a33'; g.fillRect(392, 484, 196, 9);
  scene.bottles.forEach((b) => { if (!b.gone) drawBottle(g, b.x, 464, b.color); });
  if (scene.plant) drawPlant(g, 566, 452);
  else { rr(g, 548, 486, 36, 10, 4); shape(g, '#d8d2c4', INK, 2.5); }
  // stray bubbles drifting up the wall
  for (let i = 0; i < 8; i++) {
    const bx = 40 + ((i * 79 + Math.sin(t * 0.7 + i) * 8) % 540);
    const by = 430 - ((t * 14 + i * 53) % 300);
    drawBubble(g, bx, by, 5 + (i % 4) * 2, 0.4);
  }
}
