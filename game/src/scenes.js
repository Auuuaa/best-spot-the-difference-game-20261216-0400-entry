// The six rooms of the Midnight Bakery, each painted twice: once as it was
// before midnight, once after. A scene painter receives `on(id)` which is true
// only on the right-hand panel when that difference was dealt into this run,
// so the two panels differ in exactly the dealt set and nothing else.
// Panel space is 580 x 504. Difference coordinates live in the same space.

import {
  SERIF, SANS, HAND, roundedRect, fillRound, circle, ellipse, strokeLine, poly,
  label, verticalGradient, glowDot, softShadow, plankWall, brickWall, woodShelf,
  drawLoaf, drawBaguette, drawCroissant, drawCupcake, drawLayerCake, drawJar,
  drawMug, drawSteam, drawTeapot, drawPendantLamp, drawCat, drawClock,
  drawWindow, drawChalkboard, drawBunting, drawStringLights, drawPretzel,
  drawDonut, drawPlantPot, drawCandle, drawBook, drawSack, drawGingerbread,
  drawScale, drawCopperPot, drawWoodenPeel, drawChair, drawPictureFrame,
  drawRug, drawFireplace, drawCurtain, drawBicycle, drawPigeon, drawStreetLamp,
  drawCrate, drawAwning, drawSnowGround, drawPineTree,
} from './paint.js';

export const PANEL_W = 580;
export const PANEL_H = 504;

function floorBoards(ctx, y, base) {
  ctx.fillStyle = base;
  ctx.fillRect(0, y, PANEL_W, PANEL_H - y);
  ctx.strokeStyle = 'rgba(60,35,18,0.4)';
  ctx.lineWidth = 1.6;
  for (let x = 30; x < PANEL_W; x += 58) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 14, PANEL_H);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,220,170,0.14)';
  ctx.fillRect(0, y, PANEL_W, 5);
}

function hangingSign(ctx, x, y, text, boardColor) {
  strokeLine(ctx, x - 34, y - 34, x - 30, y, '#3a2a1c', 2.4);
  strokeLine(ctx, x + 34, y - 34, x + 30, y, '#3a2a1c', 2.4);
  fillRound(ctx, x - 52, y, 104, 38, 7, boardColor || '#5d3a1e');
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 2;
  roundedRect(ctx, x - 47, y + 5, 94, 28, 5);
  ctx.stroke();
  label(ctx, text, x, y + 20, 17, '#ffe9b8', SERIF);
}

function paintCounter(ctx, on) {
  plankWall(ctx, 0, 0, PANEL_W, 392, '#6e4630', 'rgba(40,22,12,0.35)');
  verticalGradient(ctx, 0, 0, PANEL_W, 392, [[0, 'rgba(30,16,10,0.35)'], [0.4, 'rgba(30,16,10,0)'], [1, 'rgba(20,10,6,0.3)']]);
  floorBoards(ctx, 392, '#7a5230');
  drawRug(ctx, 120, 446, 340, 46, on('rug') ? '#3f6b6e' : '#8a3b46', '#e8c98a', true);

  drawWindow(ctx, 428, 34, 118, 132, '#1c2a4a', '#3a4a72', 30, !on('moon'));
  hangingSign(ctx, 487, 196, on('sign') ? 'CLOSED' : 'OPEN', on('sign') ? '#6e2a2a' : '#33523e');

  drawChalkboard(ctx, 26, 40, 150, 128, [
    'sourdough ... 6',
    'croissant ... 4',
    on('menu') ? 'moon bun .... 9' : 'moon bun .... 5',
    'plum tart ... 7',
    'cocoa ....... 3',
  ], '~ TONIGHT ~');

  drawBunting(ctx, 196, 26, 216, on('bunting')
    ? ['#3f6b8a', '#e8c98a', '#3f6b8a', '#e8c98a']
    : ['#c8556e', '#e8b64c', '#4a7a5c', '#e88aa8'], 8);

  drawPendantLamp(ctx, 292, 60, on('lamp') ? '#3f6b8a' : '#c8842a', true);
  drawPendantLamp(ctx, 452, 66, '#4a7a5c', !on('lampoff'));

  drawClock(ctx, 352, 128, 30, on('clock') ? 0.5 : 0, on('clock') ? 3.6 : 0.35, '#f6ecd8');

  // bread shelf under the menu
  woodShelf(ctx, 22, 252, 196, '#7a4a26');
  drawLoaf(ctx, 58, 232, 62, '#c98a45', on('scores') ? 5 : 3);
  drawLoaf(ctx, 124, 234, 56, '#d9a35c', 3);
  drawBaguette(ctx, 182, 228, 74, -0.5);
  drawBaguette(ctx, 196, 234, 74, -0.72);
  woodShelf(ctx, 224, 252, 56, '#7a4a26');
  drawPlantPot(ctx, 252, 224, 34, on('plant') ? '#b5546e' : '#4a7a44');

  // glass display case
  const caseY = 292;
  fillRound(ctx, 30, caseY + 96, 400, 58, 6, '#5d3a1e');
  fillRound(ctx, 30, caseY + 96, 400, 10, 4, '#8a5f2a');
  for (let i = 0; i < 5; i++) fillRound(ctx, 52 + i * 78, caseY + 112, 58, 30, 4, 'rgba(0,0,0,0.22)');
  fillRound(ctx, 36, caseY, 388, 100, 8, 'rgba(190,220,228,0.28)');
  fillRound(ctx, 36, caseY + 48, 388, 5, 2, 'rgba(230,245,250,0.5)');
  // top shelf of the case
  drawCupcake(ctx, 84, caseY + 30, 34, '#f2a8c0', on('cherry') ? '#2a5fd0' : '#c81f3d', true);
  drawCupcake(ctx, 148, caseY + 30, 34, '#a8d8c8', '#c81f3d', !on('cherrygone'));
  drawDonut(ctx, 216, caseY + 26, 40, on('donut') ? '#4ecdc4' : '#e88aa8', true);
  drawDonut(ctx, 278, caseY + 26, 40, '#8a5a34', true);
  drawLayerCake(ctx, 366, caseY + 26, 86, '#f2d8e0', '#c81f3d', on('berries') ? 3 : 5);
  // bottom shelf of the case
  drawCroissant(ctx, 80, caseY + 76, 30);
  drawCroissant(ctx, 140, caseY + 76, 30);
  if (!on('croissant')) drawCroissant(ctx, 200, caseY + 76, 30);
  drawPretzel(ctx, 268, caseY + 72, 34);
  drawCupcake(ctx, 330, caseY + 76, 32, '#f6d98a', '#7a3a8a', true);
  drawMug(ctx, 386, caseY + 74, 30, on('mug') ? '#3f7a4a' : '#b5546e', true);
  ctx.strokeStyle = 'rgba(240,250,252,0.75)';
  ctx.lineWidth = 3;
  roundedRect(ctx, 36, caseY, 388, 100, 8);
  ctx.stroke();
  poly(ctx, [[70, caseY + 96], [150, caseY + 4], [196, caseY + 4], [116, caseY + 96]], 'rgba(255,255,255,0.10)');

  // stool with Miso
  fillRound(ctx, 470, 404, 84, 14, 5, '#6e4525');
  fillRound(ctx, 480, 418, 10, 56, 3, '#5d3a1e');
  fillRound(ctx, 534, 418, 10, 56, 3, '#5d3a1e');
  drawCat(ctx, 508, 356, 44, '#e0a05c', '#3f7a4a', !on('catnap'));
  drawCandle(ctx, 452, 452, 30, true);
  drawSack(ctx, 66, 448, 62, 66, 'FLOUR', '#d8c49c');
}

function paintPantry(ctx, on) {
  plankWall(ctx, 0, 0, PANEL_W, 400, '#5d4630', 'rgba(35,22,12,0.4)');
  verticalGradient(ctx, 0, 0, PANEL_W, 400, [[0, 'rgba(25,14,8,0.4)'], [0.5, 'rgba(25,14,8,0)'], [1, 'rgba(20,10,6,0.32)']]);
  floorBoards(ctx, 400, '#6e4a2c');
  drawRug(ctx, 150, 452, 300, 42, '#7a4a5c', '#e8c98a', false);

  drawWindow(ctx, 470, 30, 84, 104, '#22304f', '#46587e', 20, true);
  drawPendantLamp(ctx, 290, 52, on('lamp') ? '#7a3a8a' : '#a63d40', true);

  // hanging herb bundles
  const herbCount = on('herbs') ? 2 : 4;
  for (let i = 0; i < herbCount; i++) {
    const hx = 52 + i * 44;
    strokeLine(ctx, hx, 0, hx, 34, '#8a7a5c', 2);
    for (let j = 0; j < 6; j++) {
      ellipse(ctx, hx + (j % 3 - 1) * 8, 52 + Math.floor(j / 3) * 18, 6, 15, j % 2 ? '#4a7a44' : '#5d8a50', (j % 3 - 1) * 0.4);
    }
    fillRound(ctx, hx - 7, 30, 14, 7, 3, '#b89a6c');
  }
  label(ctx, 'THE PANTRY', 392, 46, 19, '#ffe9b8', SERIF);
  label(ctx, 'mind the jars', 392, 68, 12.5, 'rgba(255,233,184,0.75)', HAND, 'center', 'normal');

  // three jar shelves
  const shelfRows = [
    { y: 168, jars: [
      ['#c8556e', '#a63d40', 'JAM'], ['#e8a13c', '#3f6b8a', 'HONEY'], ['#7a4a8a', '#a63d40', 'PLUM'],
      ['#d8c49c', '#4a7a5c', 'OATS'], ['#b5546e', '#c8842a', 'FIG'], ['#8a5a34', '#a63d40', 'COCOA'],
    ] },
    { y: 262, jars: [
      ['#a8c256', '#4a7a5c', 'PEAS'], ['#e88aa8', '#7a3a8a', 'ROSE'], ['#f2d98a', '#a63d40', 'LEMON'],
      ['#c83a3a', '#3f6b8a', 'CHILI'], ['#d9a35c', '#4a7a5c', 'NUTS'], ['#6e8aa8', '#c8842a', 'SALT'],
    ] },
    { y: 356, jars: [
      ['#8a4a6e', '#a63d40', 'BERRY'], ['#e0b85c', '#7a3a8a', 'CORN'], ['#4a7a6e', '#a63d40', 'MINT'],
      ['#c98a45', '#3f6b8a', 'RYE'], ['#e8e0cc', '#b5546e', 'SUGAR'], ['#a63d40', '#4a7a5c', 'BEET'],
    ] },
  ];
  shelfRows.forEach((row, r) => {
    woodShelf(ctx, 30, row.y, 400, '#6e4525');
    row.jars.forEach((jar, i) => {
      const jx = 66 + i * 66;
      if (r === 1 && i === 3 && on('jargone')) return;
      let contents = jar[0];
      let lid = jar[1];
      let text = jar[2];
      if (r === 0 && i === 1 && on('honey')) text = 'GOLD';
      if (r === 0 && i === 4 && on('lid')) lid = '#2a5fd0';
      if (r === 2 && i === 0 && on('jamcolor')) contents = '#3f9a6e';
      if (r === 2 && i === 4 && on('sugar')) text = 'SALT';
      drawJar(ctx, jx, row.y - 34, 46, 58, contents, lid, text);
    });
  });

  // ladder leaning on the shelves
  ctx.save();
  ctx.translate(452, 408);
  ctx.rotate(on('ladder') ? -0.3 : -0.16);
  fillRound(ctx, -26, -300, 9, 300, 4, '#8a5f2a');
  fillRound(ctx, 17, -300, 9, 300, 4, '#8a5f2a');
  for (let i = 0; i < 7; i++) fillRound(ctx, -26, -282 + i * 42, 52, 8, 3, '#a9713f');
  ctx.restore();

  drawSack(ctx, 76, 448, 74, 78, on('sack') ? 'RICE' : 'FLOUR', '#d8c49c');
  drawSack(ctx, 150, 456, 60, 62, on('sack2') ? 'OATS' : 'RYE', '#cbb086');
  drawScale(ctx, 300, 420, 62, on('scale') ? -0.9 : 0.7);
  drawLoaf(ctx, 300, 372, 52, '#c98a45', 3);
  drawCandle(ctx, 392, 440, 34, !on('candle'));
  drawBook(ctx, 492, 396, 30, 74, on('book') ? '#3f6b8a' : '#a63d40', 'RECIPES');
  drawBook(ctx, 524, 404, 26, 66, '#4a7a5c', 'SOUPS');
  drawCat(ctx, 516, 330, 36, '#8a93a5', '#e8a13c', !on('catnap'));
  fillRound(ctx, 476, 368, 88, 12, 5, '#6e4525');
}

function paintOvenRoom(ctx, on) {
  brickWall(ctx, 0, 0, PANEL_W, 396, '#8a4636', '#6e3a2e');
  verticalGradient(ctx, 0, 0, PANEL_W, 396, [[0, 'rgba(20,10,8,0.45)'], [0.45, 'rgba(20,10,8,0)'], [1, 'rgba(15,8,6,0.35)']]);
  floorBoards(ctx, 396, '#5d4030');
  drawRug(ctx, 60, 450, 280, 44, '#6e3a2e', '#e8c98a', on('rug'));

  drawClock(ctx, 78, 92, 34, on('clock') ? 2.2 : 0, on('clock') ? 0.2 : 0.5, '#f6ecd8');
  drawWindow(ctx, 478, 44, 80, 100, '#1c2a4a', '#3a4a72', 18, !on('moon'));

  // copper pots on hooks
  strokeLine(ctx, 150, 58, 330, 58, '#3a2a1c', 4);
  drawCopperPot(ctx, 186, 104, 46);
  if (!on('potgone')) drawCopperPot(ctx, 252, 110, 52);
  drawCopperPot(ctx, 322, 102, 42);
  if (on('potcolor')) {
    circle(ctx, 186, 104, 20, 'rgba(90,140,160,0.55)');
  }

  // the great brick oven
  const ox = 56;
  const oy = 176;
  fillRound(ctx, ox, oy, 272, 224, 16, '#9a5540');
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 5; col++) {
      fillRound(ctx, ox + 8 + col * 53 + (row % 2) * 20 - 10, oy + 8 + row * 24, 46, 18, 4, row % 2 ? '#8a4a38' : '#a55f45');
    }
  }
  fillRound(ctx, ox - 8, oy - 14, 288, 20, 7, '#6e4525');
  drawLoaf(ctx, ox + 52, oy - 30, 64, '#c98a45', 3);
  drawLoaf(ctx, ox + 140, oy - 32, 70, '#d9a35c', on('scores') ? 1 : 4);
  drawJar(ctx, ox + 228, oy - 36, 40, 50, '#e8a13c', '#a63d40', 'HONEY');
  // oven mouth
  const mx = ox + 136;
  const my = oy + 196;
  ctx.fillStyle = '#241009';
  ctx.beginPath();
  ctx.moveTo(mx - 88, my);
  ctx.lineTo(mx - 88, my - 78);
  ctx.arc(mx, my - 78, 88, Math.PI, 0);
  ctx.lineTo(mx + 88, my);
  ctx.closePath();
  ctx.fill();
  const fs = on('flames') ? 0.45 : 1;
  glowDot(ctx, mx, my - 60, 110, 'rgba(255,140,50,0.5)');
  for (const [dx, fh, col] of [[-52, 96, '#e86a2a'], [-18, 134, '#f28c38'], [20, 118, '#e86a2a'], [54, 86, '#f28c38'], [0, 80, '#ffc84d'], [-34, 62, '#ffc84d'], [36, 58, '#ffe2a0']]) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(mx + dx - 17, my - 10);
    ctx.quadraticCurveTo(mx + dx, my - fh * fs - 16, mx + dx + 17, my - 10);
    ctx.quadraticCurveTo(mx + dx, my - 2, mx + dx - 17, my - 10);
    ctx.fill();
  }
  fillRound(ctx, mx - 76, my - 18, 152, 14, 6, '#4a2c18');
  fillRound(ctx, mx - 58, my - 32, 118, 12, 6, '#5d3a1e');
  for (let i = 0; i < 9; i++) circle(ctx, mx - 62 + i * 15, my - 8 - (i % 3) * 5, 3.4, '#ffb84d');
  if (on('ovendoor')) {
    fillRound(ctx, mx + 92, my - 120, 16, 124, 6, '#3a3f44');
    circle(ctx, mx + 100, my - 60, 7, '#c8a24a');
  } else {
    fillRound(ctx, mx - 108, my - 120, 16, 124, 6, '#3a3f44');
    circle(ctx, mx - 100, my - 60, 7, '#c8a24a');
  }
  label(ctx, on('thermo') ? '260°' : '220°', mx, oy + 26, 16, '#ffe9b8', SANS);
  circle(ctx, mx, oy + 26, 21, 'rgba(0,0,0,0)');
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(mx, oy + 26, 21, 0, Math.PI * 2);
  ctx.stroke();

  // cooling rack of loaves
  fillRound(ctx, 372, 196, 188, 10, 4, '#6e4525');
  fillRound(ctx, 372, 272, 188, 10, 4, '#6e4525');
  fillRound(ctx, 380, 196, 9, 170, 3, '#5d3a1e');
  fillRound(ctx, 542, 196, 9, 170, 3, '#5d3a1e');
  drawLoaf(ctx, 414, 178, 62, '#c98a45', 3);
  drawLoaf(ctx, 482, 178, 62, '#d9a35c', 3);
  if (!on('loafgone')) drawLoaf(ctx, 540, 180, 52, '#b5793a', 2);
  drawCroissant(ctx, 412, 256, 28);
  drawCroissant(ctx, 470, 256, 28);
  drawPretzel(ctx, 530, 250, 32);
  drawBaguette(ctx, 430, 336, 104, 0.12);
  drawBaguette(ctx, 436, 356, 104, -0.06);
  if (on('baguettes')) drawBaguette(ctx, 424, 316, 104, 0.3);

  drawWoodenPeel(ctx, on('peel') ? 362 : 350, 356, 54, on('peel') ? 0.55 : 0.22);
  drawSack(ctx, 404, 448, 68, 72, on('sack') ? 'SUGAR' : 'FLOUR', '#d8c49c');
  // wood pile
  const logs = on('logs') ? 4 : 7;
  for (let i = 0; i < logs; i++) {
    const lx = 472 + (i % 3) * 34;
    const ly = 466 - Math.floor(i / 3) * 24;
    fillRound(ctx, lx - 24, ly - 10, 48, 19, 9, '#7a5230');
    ellipse(ctx, lx + 22, ly, 7, 9, '#d8b98a');
    ellipse(ctx, lx + 22, ly, 3.4, 4.6, '#b89a6c');
  }
  drawCat(ctx, 252, 438, 38, '#4a4038', on('cateyes') ? '#4ecdc4' : '#e8b64c', true);
  drawCandle(ctx, 88, 446, 32, !on('candle'));
}

function paintTeaSalon(ctx, on) {
  plankWall(ctx, 0, 0, PANEL_W, 392, '#7a5a6e', 'rgba(45,28,40,0.35)');
  verticalGradient(ctx, 0, 0, PANEL_W, 392, [[0, 'rgba(35,18,30,0.35)'], [0.5, 'rgba(35,18,30,0)'], [1, 'rgba(25,12,20,0.3)']]);
  floorBoards(ctx, 392, '#6e4a34');
  drawRug(ctx, 90, 424, 380, 62, on('rug') ? '#33523e' : '#8a3b5c', '#e8c98a', true);

  // window with curtains
  drawWindow(ctx, 52, 44, 128, 168, '#24304f', '#4a5a82', 26, true);
  const curtainColor = on('curtain') ? '#3f6b8a' : '#a63d5c';
  drawCurtain(ctx, 34, 30, 52, 196, curtainColor, 1);
  drawCurtain(ctx, 146, 30, 52, 196, curtainColor, -1);
  fillRound(ctx, 28, 24, 176, 9, 4, '#c8a24a');
  drawPlantPot(ctx, 116, 232, 36, '#4a7a44');

  drawPictureFrame(ctx, 238, 48, 104, 84, on('painting') ? 'hills' : 'cake');
  drawPictureFrame(ctx, 368, 56, 72, 96, 'wheat');
  drawClock(ctx, 486, 84, 30, on('clock') ? 1.4 : 0.2, on('clock') ? 0.1 : 2.4, '#f6ecd8');
  drawPendantLamp(ctx, 202, 34, '#b5546e', !on('lampoff'));

  // fireplace
  drawFireplace(ctx, 438, 196, 128, 168, on('flames') ? 0.4 : 1);
  drawCandle(ctx, 462, 168, 28, true);
  drawCandle(ctx, 542, 168, 28, !on('candle'));
  drawJar(ctx, 502, 160, 34, 42, '#c8556e', '#4a7a5c', 'JAM');

  // tea table
  ellipse(ctx, 262, 470, 150, 14, 'rgba(40,18,8,0.3)');
  fillRound(ctx, 252, 368, 20, 96, 6, '#5d3a1e');
  ellipse(ctx, 262, 468, 62, 10, '#5d3a1e');
  ellipse(ctx, 262, 364, 158, 26, '#8a5f2a');
  ellipse(ctx, 262, 358, 158, 26, '#f2e6cf');
  ellipse(ctx, 262, 358, 138, 20, '#e8d8bc');
  drawTeapot(ctx, 196, 330, 52, on('teapot') ? '#3f7a8a' : '#b5546e');
  // cake stand
  fillRound(ctx, 300, 338, 10, 24, 3, '#c8a24a');
  ellipse(ctx, 305, 340, 58, 9, '#e8dcc8');
  drawLayerCake(ctx, 305, 312, 92, '#f2a8c0', on('berries') ? '#2a5fd0' : '#c81f3d', 5);
  drawMug(ctx, 142, 352, 30, '#3f6b8a', !on('steam'));
  if (!on('cupgone')) drawMug(ctx, 404, 352, 30, '#c8842a', true);
  drawCupcake(ctx, 248, 350, 26, '#a8d8c8', '#c81f3d', true);
  drawDonut(ctx, 344, 334, 34, '#e88aa8', !on('sprinkles'));

  // armchair with Miso
  fillRound(ctx, 44, 330, 104, 86, 16, '#7a3a4e');
  fillRound(ctx, 34, 368, 28, 66, 12, '#8a4660');
  fillRound(ctx, 130, 368, 28, 66, 12, '#8a4660');
  fillRound(ctx, 58, 398, 76, 30, 10, '#9a5570');
  for (let i = 0; i < 4; i++) circle(ctx, 72 + i * 16, 356, 3.4, 'rgba(0,0,0,0.3)');
  drawCat(ctx, 96, 388, 34, '#e8e0d0', '#3f7a4a', !on('catnap'));

  // books on a side shelf
  woodShelf(ctx, 226, 196, 200, '#6e4525');
  drawBook(ctx, 238, 138, 26, 58, '#a63d40', 'TEA');
  drawBook(ctx, 266, 132, 28, 64, on('book') ? '#e8b64c' : '#33523e', 'CAKES');
  drawBook(ctx, 296, 142, 24, 54, '#3f6b8a', 'POEMS');
  drawJar(ctx, 348, 164, 38, 48, '#7a4a8a', '#c8842a', 'PLUM');
  if (on('vase')) {
    poly(ctx, [[404, 196], [416, 156], [428, 196]], '#4ecdc4');
    circle(ctx, 416, 148, 10, '#e88aa8');
    circle(ctx, 402, 156, 8, '#f2d98a');
    circle(ctx, 430, 156, 8, '#c8556e');
  }
}

function paintMarketStall(ctx, on) {
  verticalGradient(ctx, 0, 0, PANEL_W, 360, [[0, '#2a3a5e'], [0.62, '#5a6a92'], [1, '#93a3bd']]);
  for (let i = 0; i < 42; i++) {
    circle(ctx, (i * 83) % PANEL_W, (i * 47) % 300, 1.5 + (i % 3) * 0.8, 'rgba(255,255,255,0.8)');
  }
  circle(ctx, 522, 52, 22, '#f4eed2');
  glowDot(ctx, 522, 52, 58, 'rgba(240,240,210,0.4)');
  drawPineTree(ctx, 36, 330, 150, !on('treesnow'));
  drawPineTree(ctx, 548, 336, 168, true);
  drawPineTree(ctx, 500, 322, 104, true);
  drawSnowGround(ctx, 0, 392, PANEL_W, PANEL_H - 392);

  // stall posts and awning
  fillRound(ctx, 84, 128, 12, 300, 4, '#5d3a1e');
  fillRound(ctx, 484, 128, 12, 300, 4, '#5d3a1e');
  drawAwning(ctx, 62, 66, 456, on('awning') ? '#3f6b8a' : '#a63d40', '#f2e6cf', 10);
  hangingSign(ctx, 290, 140, on('sign') ? 'HOT SOUP' : 'HOT BUNS', '#5d3a1e');
  drawStringLights(ctx, 92, 196, 396, on('bulbs') ? 7 : 11, on('bulbcolor') ? '#8ad8ff' : '#ffd98a', 30);

  // counter
  fillRound(ctx, 78, 330, 424, 96, 8, '#6e4525');
  fillRound(ctx, 70, 318, 440, 18, 6, '#8a5f2a');
  for (let i = 0; i < 6; i++) fillRound(ctx, 96 + i * 68, 348, 52, 60, 5, 'rgba(0,0,0,0.2)');
  ellipse(ctx, 290, 322, 220, 10, 'rgba(255,255,255,0.75)');

  drawGingerbread(ctx, 128, 272, 44, on('ginger') ? '#8ad8ff' : '#fff6e8');
  drawGingerbread(ctx, 196, 278, 38, '#fff6e8');
  drawLayerCake(ctx, 276, 292, 84, '#f6ecd8', '#c81f3d', on('berries') ? 7 : 5);
  drawJar(ctx, 356, 282, 42, 54, '#c8556e', on('lid') ? '#3f7a4a' : '#a63d40', 'JAM');
  drawJar(ctx, 406, 286, 38, 48, '#e8a13c', '#3f6b8a', 'HONEY');
  drawMug(ctx, 462, 298, 34, '#b5546e', !on('steam'));
  drawLoaf(ctx, 128, 316, 58, '#c98a45', on('scores') ? 5 : 2);
  drawPretzel(ctx, 196, 310, 30);
  if (!on('pretzelgone')) drawPretzel(ctx, 240, 312, 30);
  drawCupcake(ctx, 330, 312, 28, '#a8d8c8', on('cherry') ? '#f2d23e' : '#c81f3d', true);
  drawDonut(ctx, 430, 314, 36, '#8a5a34', true);

  drawCrate(ctx, 36, 428, 104, 58, on('crate') ? 'apples' : 'loaves');
  drawCrate(ctx, 452, 434, 100, 54, 'apples');
  // little snowman
  softShadow(ctx, 196, 486, 40, 7);
  circle(ctx, 196, 462, 26, '#f4f8fb');
  circle(ctx, 196, 426, 18, '#f8fbfd');
  poly(ctx, [[210, 426], [232, 430], [210, 434]], '#e87a2a');
  circle(ctx, 190, 420, 2.8, '#2a2a2a');
  circle(ctx, 202, 420, 2.8, '#2a2a2a');
  fillRound(ctx, 178, 438, 36, 9, 4, on('scarf') ? '#3f7a4a' : '#c83a3a');
  fillRound(ctx, 204, 444, 10, 26, 4, on('scarf') ? '#3f7a4a' : '#c83a3a');
  circle(ctx, 196, 458, 3.2, '#2a2a2a');
  circle(ctx, 196, 472, 3.2, '#2a2a2a');
  strokeLine(ctx, 174, 452, 146, 432, '#6e4525', 4);
  strokeLine(ctx, 218, 452, 244, 436, '#6e4525', 4);

  drawCat(ctx, 356, 452, 36, '#e0a05c', '#3f7a4a', !on('catnap'));
  drawCandle(ctx, 290, 448, 34, !on('lantern'));
  fillRound(ctx, 272, 414, 36, 8, 3, '#3a3f44');
  label(ctx, 'cocoa 3 · buns 4 · gingerbread 5', 290, 380, 15, '#ffe9b8', HAND);
}

function paintFirstLight(ctx, on) {
  verticalGradient(ctx, 0, 0, PANEL_W, 372, [[0, '#7a86b8'], [0.45, '#c8a8b8'], [0.78, '#f2c98a'], [1, '#f8dcA8']]);
  const sunX = on('sun') ? 470 : 430;
  const sunY = on('sun') ? 66 : 104;
  glowDot(ctx, sunX, sunY, 96, 'rgba(255,205,120,0.55)');
  circle(ctx, sunX, sunY, 30, '#ffe9b0');
  circle(ctx, sunX, sunY, 24, '#fff3cc');
  // distant roofs
  poly(ctx, [[330, 250], [390, 206], [450, 250], [450, 330], [330, 330]], '#6e5a72');
  poly(ctx, [[330, 250], [390, 206], [450, 250]], '#54445c');
  if (!on('roofsnow')) poly(ctx, [[344, 242], [390, 210], [436, 242], [420, 246], [390, 224], [360, 246]], 'rgba(240,246,250,0.9)');
  fillRound(ctx, 414, 196, 18, 34, 3, '#54445c');
  if (!on('smoke')) {
    for (let i = 0; i < 4; i++) {
      circle(ctx, 424 + i * 9, 186 - i * 17, 8 + i * 3.4, 'rgba(245,240,238,0.55)');
    }
  }
  fillRound(ctx, 356, 268, 26, 34, 3, '#ffe2a0');
  fillRound(ctx, 398, 268, 26, 34, 3, '#8a7a92');
  poly(ctx, [[452, 286], [508, 248], [564, 286], [564, 350], [452, 350]], '#7a6478');
  poly(ctx, [[452, 286], [508, 248], [564, 286]], '#5d4a62');
  fillRound(ctx, 490, 300, 28, 36, 3, '#ffe2a0');
  // cloud
  if (!on('cloud')) {
    ellipse(ctx, 150, 66, 52, 17, 'rgba(255,244,235,0.85)');
    ellipse(ctx, 186, 56, 38, 15, 'rgba(255,244,235,0.85)');
    ellipse(ctx, 118, 58, 32, 13, 'rgba(255,244,235,0.8)');
  }
  ellipse(ctx, 300, 44, 40, 13, 'rgba(255,244,235,0.7)');
  ellipse(ctx, 330, 36, 28, 11, 'rgba(255,244,235,0.7)');

  // the bakery shopfront
  fillRound(ctx, 22, 128, 268, 268, 8, '#e8d8bc');
  fillRound(ctx, 22, 128, 268, 268, 8, 'rgba(180,120,80,0.12)');
  poly(ctx, [[10, 132], [156, 76], [302, 132]], '#8a4a3a');
  poly(ctx, [[34, 124], [156, 82], [278, 124], [250, 126], [156, 96], [62, 126]], 'rgba(240,246,250,0.85)');
  fillRound(ctx, 40, 140, 232, 40, 6, '#33523e');
  label(ctx, on('sign') ? 'THE MOON BAKERY' : 'MIDNIGHT BAKERY', 156, 161, 19, '#ffe9b8', SERIF);
  drawAwning(ctx, 44, 188, 224, on('awning') ? '#4a7a5c' : '#a63d40', '#f2e6cf', 8);
  // shop window with cakes
  fillRound(ctx, 48, 252, 132, 104, 6, '#5d3a1e');
  verticalGradient(ctx, 54, 258, 120, 92, [[0, '#ffe9c0'], [1, '#f2c98a']]);
  fillRound(ctx, 54, 300, 120, 5, 2, '#8a5f2a');
  drawLayerCake(ctx, 92, 288, 58, '#f2a8c0', '#c81f3d', 3);
  drawCupcake(ctx, 142, 290, 26, '#a8d8c8', on('cherry') ? '#2a5fd0' : '#c81f3d', true);
  drawLoaf(ctx, 86, 332, 54, '#c98a45', 3);
  drawCroissant(ctx, 140, 334, 24);
  if (on('windowcat')) drawCat(ctx, 114, 322, 24, '#4a4038', '#e8b64c', true);
  poly(ctx, [[62, 348], [112, 260], [136, 260], [86, 348]], 'rgba(255,255,255,0.16)');
  // door
  fillRound(ctx, 200, 248, 72, 148, 7, on('door') ? '#3f6b8a' : '#7a3a4e');
  fillRound(ctx, 212, 262, 48, 52, 5, '#ffe9c0');
  strokeLine(ctx, 236, 262, 236, 314, '#5d3a1e', 4);
  circle(ctx, 260, 330, 5, '#e8b64c');
  hangingSign(ctx, 236, 216, on('open') ? 'OPEN' : 'SOON', '#33523e');
  drawPlantPot(ctx, 52, 372, 34, '#4a7a44');
  drawPlantPot(ctx, 268, 372, 34, on('plant') ? '#c8556e' : '#4a7a44');

  // street
  verticalGradient(ctx, 0, 396, PANEL_W, PANEL_H - 396, [[0, '#9aa4b2'], [1, '#78828f']]);
  ellipse(ctx, 120, 404, 150, 12, '#eef2f6');
  ellipse(ctx, 470, 408, 140, 12, '#e8eef4');
  for (let i = 0; i < 7; i++) fillRound(ctx, 30 + i * 80, 452, 44, 7, 3, 'rgba(255,250,235,0.55)');

  drawStreetLamp(ctx, 356, 404, 168, !on('lampoff'));
  drawBicycle(ctx, 452, 472, 118, on('bike') ? '#a63d40' : '#33586e', on('loaves') ? 1 : 3);
  drawCrate(ctx, 306, 430, 92, 52, on('crate') ? 'apples' : 'loaves');
  drawPigeon(ctx, 150, 452, 34, '#8a93a5', 0);
  drawPigeon(ctx, 212, 466, 30, '#7a8496', 4);
  if (!on('pigeon')) drawPigeon(ctx, 96, 472, 28, '#98a2b2', 0);
  drawCat(ctx, 316, 402, 30, '#e0a05c', '#3f7a4a', !on('catnap'));
  label(ctx, on('poster') ? 'FRESH AT 6' : 'FRESH AT 5', 156, 384, 13, '#6b4a2a', HAND);
}

export const SCENES = [
  {
    id: 'counter',
    name: 'The Counter at Midnight',
    sub: 'Glass case, chalk menu, and Miso on her stool',
    paint: paintCounter,
    diffs: [
      { id: 'cherry', x: 84, y: 294, r: 30, label: 'The cherry turned blue!' },
      { id: 'lamp', x: 292, y: 78, r: 38, label: 'The middle lamp changed colour!' },
      { id: 'menu', x: 100, y: 124, r: 34, label: 'The moon bun price jumped!' },
      { id: 'catnap', x: 508, y: 340, r: 44, label: 'Miso fell asleep!' },
      { id: 'scores', x: 58, y: 232, r: 36, label: 'The loaf gained extra scores!' },
      { id: 'moon', x: 517, y: 66, r: 36, label: 'The moon slipped away!' },
      { id: 'bunting', x: 304, y: 44, r: 42, label: 'The bunting changed colours!' },
      { id: 'berries', x: 366, y: 300, r: 40, label: 'Two berries vanished from the cake!' },
      { id: 'donut', x: 216, y: 318, r: 34, label: 'The donut icing turned teal!' },
      { id: 'plant', x: 248, y: 214, r: 34, label: 'The plant turned pink!' },
      { id: 'clock', x: 352, y: 128, r: 34, label: 'The clock leapt forward!' },
      { id: 'mug', x: 386, y: 366, r: 32, label: 'The cocoa mug turned green!' },
      { id: 'croissant', x: 200, y: 368, r: 34, label: 'A croissant went missing!' },
      { id: 'sign', x: 487, y: 215, r: 44, label: 'The sign flipped to CLOSED!' },
    ],
  },
  {
    id: 'pantry',
    name: 'The Pantry of a Hundred Jars',
    sub: 'Labels, ladders, and things in glass',
    paint: paintPantry,
    diffs: [
      { id: 'honey', x: 132, y: 134, r: 34, label: 'The honey jar now says GOLD!' },
      { id: 'lid', x: 330, y: 108, r: 32, label: 'A jar lid turned blue!' },
      { id: 'jargone', x: 264, y: 228, r: 36, label: 'The chili jar vanished!' },
      { id: 'herbs', x: 140, y: 56, r: 44, label: 'Two herb bundles are gone!' },
      { id: 'sack', x: 76, y: 448, r: 42, label: 'The flour sack says RICE now!' },
      { id: 'scale', x: 300, y: 452, r: 40, label: 'The scale needle swung!' },
      { id: 'ladder', x: 430, y: 260, r: 48, label: 'The ladder leaned further!' },
      { id: 'candle', x: 392, y: 424, r: 32, label: 'The candle went out!' },
      { id: 'book', x: 507, y: 433, r: 38, label: 'The recipe book turned blue!' },
      { id: 'jamcolor', x: 66, y: 322, r: 34, label: 'The berry jam turned green!' },
      { id: 'sugar', x: 330, y: 322, r: 34, label: 'Sugar became salt!' },
      { id: 'lamp', x: 290, y: 70, r: 38, label: 'The pantry lamp turned purple!' },
      { id: 'catnap', x: 516, y: 316, r: 40, label: 'Miso dozed off on the shelf!' },
      { id: 'sack2', x: 150, y: 456, r: 36, label: 'Rye became oats!' },
    ],
  },
  {
    id: 'oven',
    name: 'The Oven Room',
    sub: 'Brick, firelight, and cooling loaves',
    paint: paintOvenRoom,
    diffs: [
      { id: 'flames', x: 192, y: 330, r: 52, label: 'The oven flames shrank!' },
      { id: 'clock', x: 78, y: 92, r: 38, label: 'The oven clock jumped!' },
      { id: 'potgone', x: 252, y: 110, r: 42, label: 'A copper pot disappeared!' },
      { id: 'loafgone', x: 540, y: 180, r: 38, label: 'A cooling loaf vanished!' },
      { id: 'peel', x: 354, y: 336, r: 44, label: 'The wooden peel tilted!' },
      { id: 'sack', x: 404, y: 448, r: 42, label: 'Flour became sugar!' },
      { id: 'logs', x: 520, y: 452, r: 46, label: 'Firewood went missing!' },
      { id: 'cateyes', x: 252, y: 420, r: 40, label: "Miso's eyes turned teal!" },
      { id: 'scores', x: 196, y: 144, r: 40, label: 'The big loaf lost its scores!' },
      { id: 'thermo', x: 192, y: 202, r: 34, label: 'The oven got hotter!' },
      { id: 'ovendoor', x: 92, y: 330, r: 44, label: 'The oven door swung sides!' },
      { id: 'baguettes', x: 430, y: 330, r: 44, label: 'An extra baguette appeared!' },
      { id: 'moon', x: 539, y: 68, r: 34, label: 'The moon hid itself!' },
      { id: 'candle', x: 88, y: 430, r: 32, label: 'The candle blew out!' },
    ],
  },
  {
    id: 'salon',
    name: 'The Tea Salon',
    sub: 'Teapot, cake stand, and fireside crumbs',
    paint: paintTeaSalon,
    diffs: [
      { id: 'teapot', x: 196, y: 330, r: 46, label: 'The teapot turned teal!' },
      { id: 'berries', x: 305, y: 282, r: 42, label: 'The cake berries turned blue!' },
      { id: 'cupgone', x: 404, y: 352, r: 34, label: 'A teacup vanished!' },
      { id: 'curtain', x: 116, y: 120, r: 52, label: 'The curtains changed colour!' },
      { id: 'painting', x: 290, y: 90, r: 48, label: 'The painting changed scene!' },
      { id: 'flames', x: 502, y: 320, r: 46, label: 'The fireplace flames sank!' },
      { id: 'clock', x: 486, y: 84, r: 34, label: 'Tea time moved on the clock!' },
      { id: 'book', x: 280, y: 164, r: 36, label: 'The cake book turned gold!' },
      { id: 'candle', x: 542, y: 152, r: 32, label: 'A mantel candle went out!' },
      { id: 'rug', x: 280, y: 455, r: 48, label: 'The rug changed colour!' },
      { id: 'catnap', x: 96, y: 374, r: 40, label: 'Miso curled up asleep!' },
      { id: 'steam', x: 142, y: 322, r: 34, label: 'The tea stopped steaming!' },
      { id: 'sprinkles', x: 344, y: 334, r: 34, label: 'The donut lost its sprinkles!' },
      { id: 'vase', x: 416, y: 176, r: 38, label: 'A vase of flowers appeared!' },
    ],
  },
  {
    id: 'market',
    name: 'The Winter Market Stall',
    sub: 'String lights, gingerbread, and snow',
    paint: paintMarketStall,
    diffs: [
      { id: 'awning', x: 290, y: 92, r: 52, label: 'The awning stripes turned blue!' },
      { id: 'bulbs', x: 290, y: 214, r: 48, label: 'Some string lights vanished!' },
      { id: 'ginger', x: 128, y: 262, r: 42, label: 'The gingerbread icing turned blue!' },
      { id: 'steam', x: 462, y: 268, r: 34, label: 'The cocoa stopped steaming!' },
      { id: 'sign', x: 290, y: 159, r: 48, label: 'The stall sign changed!' },
      { id: 'crate', x: 88, y: 448, r: 48, label: 'Loaves became apples!' },
      { id: 'treesnow', x: 36, y: 262, r: 44, label: 'The pine lost its snow!' },
      { id: 'scores', x: 128, y: 316, r: 38, label: 'The loaf gained scores!' },
      { id: 'lid', x: 356, y: 252, r: 32, label: 'The jam lid turned green!' },
      { id: 'scarf', x: 196, y: 442, r: 40, label: "The snowman's scarf turned green!" },
      { id: 'lantern', x: 290, y: 432, r: 34, label: 'The lantern went dark!' },
      { id: 'pretzelgone', x: 240, y: 312, r: 34, label: 'A pretzel disappeared!' },
      { id: 'cherry', x: 330, y: 288, r: 32, label: 'The cherry turned yellow!' },
      { id: 'catnap', x: 356, y: 438, r: 40, label: 'Miso napped in the snow!' },
    ],
  },
  {
    id: 'dawn',
    name: 'First Light Delivery',
    sub: 'A bicycle, pigeons, and the morning bake',
    paint: paintFirstLight,
    diffs: [
      { id: 'sun', x: 448, y: 86, r: 52, label: 'The sun rose higher!' },
      { id: 'sign', x: 156, y: 161, r: 52, label: 'The shop sign changed!' },
      { id: 'lampoff', x: 356, y: 224, r: 40, label: 'The street lamp switched off!' },
      { id: 'loaves', x: 540, y: 352, r: 44, label: 'Baguettes left the basket!' },
      { id: 'pigeon', x: 96, y: 472, r: 36, label: 'A pigeon flew away!' },
      { id: 'cherry', x: 142, y: 268, r: 32, label: 'The window cherry turned blue!' },
      { id: 'awning', x: 156, y: 212, r: 48, label: 'The awning turned green!' },
      { id: 'crate', x: 352, y: 448, r: 46, label: 'The crate filled with apples!' },
      { id: 'door', x: 236, y: 322, r: 46, label: 'The door changed colour!' },
      { id: 'cloud', x: 152, y: 60, r: 48, label: 'A cloud drifted off!' },
      { id: 'windowcat', x: 114, y: 322, r: 38, label: 'Miso appeared in the window!' },
      { id: 'poster', x: 156, y: 384, r: 38, label: 'Fresh-bread time changed!' },
      { id: 'smoke', x: 438, y: 158, r: 42, label: 'The chimney smoke stopped!' },
      { id: 'bike', x: 452, y: 420, r: 52, label: 'The bicycle turned red!' },
    ],
  },
];

export function sceneByIndex(index) {
  return SCENES[((index % SCENES.length) + SCENES.length) % SCENES.length];
}
