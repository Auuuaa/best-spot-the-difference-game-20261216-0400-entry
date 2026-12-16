// cars.js — the first four carriages of the night train: sleeper cabin,
// dining car, observatory dome and luggage van. Each scene paints both
// panels from one seed; `alt` holds the twin's planned differences.
'use strict';

const NT_SCENES = [];

function sceneShell(c, wall, trim, floorY) {
  P.wallPanels(c, 0, 0, PANEL_W, floorY, wall, trim);
  c.fillStyle = shade(wall, -52);
  c.fillRect(0, floorY - 8, PANEL_W, 8);
  P.woodFloor(c, floorY, PANEL_H - floorY, '#7a5230');
  // brass picture rail along the ceiling
  P.line(c, 0, 16, PANEL_W, 16, 'rgba(201,162,77,0.65)', 3);
}

// A night window: sky, stars, far peaks and whatever the painter adds.
function nightWindow(c, x, y, w, h, seed, inner) {
  c.save();
  P.rr(c, x, y, w, h, 11);
  c.clip();
  P.sky(c, [[0, '#141c44'], [0.62, '#27356e'], [1, '#3d4a86']], PANEL_W, PANEL_H);
  P.stars(c, seed, 46, { x, y, w, h: h * 0.72 });
  if (inner) inner(x, y, w, h);
  P.mountains(c, seed + 7, y + h, '#1c2749', 'rgba(230,238,255,0.85)', h * 0.34);
  c.restore();
  P.windowFrame(c, x, y, w, h, '#5a4030');
}

NT_SCENES.push({
  id: 'sleeper',
  title: 'Berth No. 9 — Sleeper Cabin',
  sub: 'The cat conductor dreams of timetables',
  seed: 1909,
  time: 300,
  diffs: [
    { id: 'moon', x: 152, y: 104, r: 34, hint: 'The moon over the peaks cannot decide its shape.' },
    { id: 'star', x: 76, y: 84, r: 26, hint: 'One star outside the glass shines too proudly.' },
    { id: 'curtain', x: 52, y: 196, r: 30, hint: 'A hem of the left curtain has changed its trim.' },
    { id: 'clock', x: 298, y: 84, r: 36, hint: 'The cabin clock disagrees about the hour.' },
    { id: 'poster', x: 392, y: 96, r: 40, hint: 'The travel poster has gained a second moon.' },
    { id: 'lamp', x: 282, y: 176, r: 32, hint: 'The reading lamp wears a different shade.' },
    { id: 'pillow', x: 452, y: 140, r: 34, hint: 'The top bunk pillow changed its pattern.' },
    { id: 'scarf', x: 474, y: 292, r: 32, hint: 'Somebody knitted the conductor a new scarf.' },
    { id: 'book', x: 302, y: 292, r: 30, hint: 'Tonight\u2019s bedtime book has a new cover.' },
    { id: 'mug', x: 342, y: 282, r: 28, hint: 'Count the curls rising from the cocoa.' },
    { id: 'suitcase', x: 118, y: 368, r: 40, hint: 'The suitcase sticker tells another story.' },
    { id: 'slippers', x: 228, y: 392, r: 32, hint: 'The slippers by the rug changed colour.' },
    { id: 'rug', x: 360, y: 379, r: 36, hint: 'One diamond in the rug has turned.' },
  ],
  paint(c, alt) {
    const A = (id) => alt.has(id);
    sceneShell(c, '#2e5f63', 'rgba(20,44,48,0.55)', 332);
    nightWindow(c, 38, 52, 196, 168, this.seed, () => {
      P.moon(c, 152, 104, 25, A('moon') ? 'full' : 'crescent');
      if (A('star')) {
        P.starShape(c, 76, 84, 9, '#fff3c4');
        P.glow(c, 76, 84, 26, 'rgba(255,240,190,0.5)');
      }
      // a distant signal light sliding past
      P.circle(c, 64, 196, 4);
      P.fillStroke(c, '#7ee2a0', null);
      P.glow(c, 64, 196, 16, 'rgba(120,255,170,0.4)');
    });
    P.rod(c, 26, 42, 220);
    P.curtain(c, 30, 44, 46, 182, '#7d3b4f', -1, A('curtain') ? '#f2c14e' : null);
    P.curtain(c, 196, 44, 46, 182, '#7d3b4f', 1, null);
    // clock and poster
    P.clockFace(c, 298, 84, 29, A('clock') ? 5.6 : 2.9, A('clock') ? 1.2 : 4.4, '#8a6a34');
    P.poster(c, 350, 48, 86, 108, '#22315e', (x, y, w, h) => {
      P.sky(c, [[0, '#1b2650'], [1, '#46579b']], PANEL_W, PANEL_H);
      P.stars(c, 44, 22, { x, y, w, h: h * 0.6 });
      P.moon(c, x + w - 18, y + 20, 10, 'full');
      if (A('poster')) P.moon(c, x + 16, y + 16, 7, 'crescent');
      P.mountains(c, 45, y + h, '#141d3d', null, 30);
      // little train crossing the poster
      c.fillStyle = '#10162e';
      P.rr(c, x + 10, y + h - 26, 56, 15, 4);
      c.fill();
      for (const wx of [18, 34, 52]) { P.circle(c, x + wx, y + h - 9, 4.5); c.fill(); }
      for (let i = 0; i < 3; i++) {
        P.rr(c, x + 15 + i * 17, y + h - 22, 11, 8, 2);
        c.fillStyle = '#ffd98a';
        c.fill();
        c.fillStyle = '#10162e';
      }
    });
    P.wallSconce(c, 282, 168, true, A('lamp') ? '#2e7d6b' : '#b5542f');
    // bunk beds, right wall
    const bunkX = 428;
    for (const bx of [bunkX, 538]) P.line(c, bx, 108, bx, 332, '#4c3620', 8);
    for (const by of [152, 272]) {
      P.rr(c, bunkX - 6, by, 122, 17, 6);
      P.fillStroke(c, '#6b4a2a', '#453014', 2);
      P.rr(c, bunkX - 2, by - 15, 114, 17, 7);
      P.fillStroke(c, by === 152 ? '#48689e' : '#7d3b4f', 'rgba(20,24,48,0.5)', 1.8);
    }
    // top pillow, pattern is a difference
    P.rr(c, 436, 122, 58, 26, 11);
    P.fillStroke(c, '#fdf3da', '#c9b183', 2);
    if (A('pillow')) {
      c.strokeStyle = '#c25a6b';
      c.lineWidth = 3;
      for (let i = 0; i < 3; i++) P.line(c, 442, 129 + i * 7, 488, 129 + i * 7, '#c25a6b', 3);
    } else {
      c.fillStyle = '#48689e';
      for (const [dx, dy] of [[448, 132], [464, 140], [480, 131], [456, 143], [486, 141]]) {
        P.circle(c, dx, dy, 3.2);
        c.fill();
      }
    }
    // folded blanket + ladder
    P.rr(c, 496, 120, 44, 30, 8);
    P.fillStroke(c, '#c98a3d', '#8a5a1e', 2);
    P.line(c, 500, 128, 540, 128, 'rgba(255,246,221,0.6)', 3);
    for (let i = 0; i < 4; i++) P.line(c, 404, 196 + i * 34, 428, 196 + i * 34, '#8a6a34', 5);
    P.line(c, 404, 188, 404, 306, '#8a6a34', 5);
    // the cat conductor, off duty
    drawCritter(c, 'cat', 476, 330, 0.92, {
      fur: '#e8a35c', muzzle: '#fdeed3', eyes: 'closed',
      nightcap: '#48689e', scarf: A('scarf') ? '#2e7d6b' : '#c22f45',
    });
    P.steam(c, 520, 226, 2, 'rgba(255,255,255,0.5)', 0.7); // dream wisps
    // side table with book and cocoa
    P.table(c, 318, 306, 104, '#6b4a2a', '#453014');
    P.book(c, 302, 292, 34, 44, A('book') ? '#2e7d6b' : '#7d3b4f', -0.12);
    P.mug(c, 342, 294, '#48689e', A('mug') ? 3 : 2);
    P.plant(c, 262, 252, 0.9, '#b5542f', 6);
    P.rr(c, 232, 258, 60, 7, 3);
    P.fillStroke(c, '#4c3620', null);
    // rug, suitcase, slippers
    P.rug(c, 150, 352, 300, 54, '#5d2f45', '#e8b25e');
    if (A('rug')) { // exactly one diamond turns green in the twin
      P.poly(c, [[360, 365], [373, 379], [360, 393], [347, 379]]);
      P.fillStroke(c, '#7ee2a0', null);
      P.circle(c, 360, 379, 3.4);
      c.fillStyle = '#5d2f45';
      c.fill();
    }
    P.suitcase(c, 118, 368, 104, 62, '#8a5a34', '#4c3620', A('suitcase') ? 'moon' : 'star');
    for (const dx of [-16, 16]) {
      P.ell(c, 228 + dx, 392, 17, 8);
      P.fillStroke(c, A('slippers') ? '#2e7d6b' : '#c25a6b', 'rgba(40,24,40,0.5)', 1.8);
      P.ell(c, 228 + dx - 6, 388, 8, 5.5);
      P.fillStroke(c, '#fdf3da', null);
    }
    P.grain(c, this.seed);
    P.vignette(c, 0.26);
  },
});

NT_SCENES.push({
  id: 'dining',
  title: 'The Dining Car at Midnight',
  sub: 'Fox serves; owl judges the cake',
  seed: 2718,
  time: 285,
  diffs: [
    { id: 'signal', x: 88, y: 150, r: 28, hint: 'A signal outside the window changed its mind.' },
    { id: 'lamp', x: 290, y: 78, r: 34, hint: 'The middle lamp has gone to sleep.' },
    { id: 'menu', x: 510, y: 64, r: 32, hint: 'Tonight\u2019s special earned a star.' },
    { id: 'teapot', x: 120, y: 272, r: 36, hint: 'The teapot was polished into another colour.' },
    { id: 'cherries', x: 206, y: 250, r: 32, hint: 'Count the cherries crowning the cake.' },
    { id: 'bowtie', x: 288, y: 352, r: 30, hint: 'The waiter\u2019s bow tie is not what it was.' },
    { id: 'earbow', x: 52, y: 228, r: 30, hint: 'A ribbon on a long ear changed colour.' },
    { id: 'glasses', x: 498, y: 288, r: 34, hint: 'The owl\u2019s spectacles changed their shape.' },
    { id: 'candle', x: 366, y: 268, r: 30, hint: 'One candle flame has been blown out.' },
    { id: 'flowers', x: 448, y: 252, r: 36, hint: 'The vase holds one bloom more than before.' },
    { id: 'plate', x: 158, y: 300, r: 30, hint: 'The pattern on the supper plate turned.' },
    { id: 'cushion', x: 520, y: 298, r: 34, hint: 'A chair cushion was swapped in the night.' },
    { id: 'tile', x: 290, y: 386, r: 32, hint: 'One floor tile glows a different colour.' },
  ],
  paint(c, alt) {
    const A = (id) => alt.has(id);
    P.wallPanels(c, 0, 0, PANEL_W, 322, '#6b3049', 'rgba(46,18,32,0.55)');
    c.fillStyle = '#3d1a2b';
    c.fillRect(0, 314, PANEL_W, 8);
    P.checkFloor(c, 322, 98, '#e8dcc2', '#4a3a55');
    // the one rebellious tile
    P.poly(c, [[290, 368], [322, 386], [290, 404], [258, 386]]);
    P.fillStroke(c, A('tile') ? '#2e7d6b' : '#c98a3d', 'rgba(30,20,40,0.45)', 2);
    P.starShape(c, 290, 386, 8, 'rgba(255,246,221,0.85)');
    nightWindow(c, 42, 50, 204, 152, this.seed, () => {
      P.moon(c, 196, 92, 19, 'crescent');
      P.circle(c, 88, 150, 6);
      P.fillStroke(c, A('signal') ? '#ff6b5e' : '#7ee2a0', INK, 1.6);
      P.glow(c, 88, 150, 22, A('signal') ? 'rgba(255,110,90,0.45)' : 'rgba(120,255,170,0.45)');
      P.line(c, 88, 156, 88, 202, '#10162e', 5);
    });
    P.rod(c, 30, 40, 228);
    P.curtain(c, 34, 42, 42, 166, '#2e7d6b', -1, '#f2c14e');
    P.curtain(c, 212, 42, 42, 166, '#2e7d6b', 1, '#f2c14e');
    // menu board
    P.signBoard(c, 472, 108, 112, 126, '#26304d', (x, y) => {
      c.fillStyle = '#f2c14e';
      c.font = '700 17px Georgia, serif';
      c.textAlign = 'center';
      c.fillText('MENU', x, y - 38);
      c.strokeStyle = 'rgba(253,246,224,0.75)';
      c.lineWidth = 2.4;
      for (let i = 0; i < 4; i++) {
        const ly = y - 18 + i * 19;
        P.line(c, x - 38, ly, x + 16 - (i % 2) * 12, ly, 'rgba(253,246,224,0.75)', 2.4);
        P.circle(c, x + 34, ly - 1, 3);
        c.fillStyle = '#ffd98a';
        c.fill();
      }
      if (A('menu')) P.starShape(c, x + 38, y - 44, 11, '#f2c14e');
    });
    // hanging lamps; the middle one is a difference
    P.hangingLamp(c, 130, 0, 44, '#2e7d6b', true);
    P.hangingLamp(c, 290, 0, 52, '#b5542f', !A('lamp'));
    P.hangingLamp(c, 386, 0, 40, '#2e7d6b', true);
    // chairs behind the guests
    P.chair(c, 74, 330, 1.0, '#5a4030', '#c98a3d');
    P.chair(c, 518, 330, 1.0, '#5a4030', A('cushion') ? '#2e7d6b' : '#c25a6b');
    // rabbit guest with an ear ribbon
    drawCritter(c, 'rabbit', 62, 348, 0.88, { fur: '#d9d3e8', muzzle: '#fdf6ea', inner: '#f2b8c6' });
    P.heartShape(c, 50, 232, 0.9, A('earbow') ? '#2e7d6b' : '#c22f45');
    // owl guest, severe about cake
    drawCritter(c, 'owl', 498, 348, 0.92, {
      fur: '#8a6a4a', muzzle: '#f6e3c8', glasses: A('glasses') ? 'square' : 'round',
    });
    // fox waiter with a tray
    drawCritter(c, 'fox', 288, 392, 1.02, {
      fur: '#d97b3f', muzzle: '#fdf3da', bowtie: A('bowtie') ? '#48689e' : '#c22f45', armLift: true,
    });
    P.ell(c, 340, 292, 34, 8);
    P.fillStroke(c, '#c9a24d', '#7d5f27', 2);
    for (const gx of [326, 352]) {
      P.poly(c, [[gx - 7, 292], [gx - 5, 268], [gx + 5, 268], [gx + 7, 292]]);
      P.fillStroke(c, 'rgba(190,225,245,0.75)', '#7d9db5', 1.6);
      P.ell(c, gx, 276, 5.4, 3);
      P.fillStroke(c, '#e8a35c', null);
    }
    // left table: teapot, cake, plate, candle
    P.table(c, 166, 306, 168, '#fdf3da', '#4c3620');
    P.teapot(c, 120, 280, 0.92, A('teapot') ? '#48689e' : '#c22f45');
    P.cakeStand(c, 206, 262, A('cherries') ? 2 : 3, '#f2b8c6');
    P.plate(c, 158, 302, 27, A('plate') ? '#2e7d6b' : '#c22f45');
    P.candle(c, 244, 300, 26, true);
    // right table: candle, flowers, cocoa
    P.table(c, 414, 306, 150, '#fdf3da', '#4c3620');
    P.candle(c, 366, 298, 30, !A('candle'));
    P.vaseFlowers(c, 448, 302, '#48689e',
      A('flowers') ? ['#c25a6b', '#f2c14e', '#e8e3f5', '#e87c2e'] : ['#c25a6b', '#f2c14e', '#e8e3f5']);
    P.mug(c, 404, 300, '#2e7d6b', 2);
    P.plate(c, 428, 312, 23, '#48689e');
    P.grain(c, this.seed);
    P.vignette(c, 0.24);
  },
});

NT_SCENES.push({
  id: 'observatory',
  title: 'The Observatory Dome',
  sub: 'A mouse maps the midnight sky',
  seed: 3141,
  time: 270,
  diffs: [
    { id: 'moon', x: 94, y: 86, r: 38, hint: 'The moon is showing a different face.' },
    { id: 'planet', x: 456, y: 94, r: 42, hint: 'A ringed planet has lost its ring.' },
    { id: 'constellation', x: 302, y: 72, r: 36, hint: 'The constellation grew a new star.' },
    { id: 'comet', x: 192, y: 58, r: 34, hint: 'The comet\u2019s tail streams the other way.' },
    { id: 'garland', x: 396, y: 180, r: 30, hint: 'One paper star on the string turned green.' },
    { id: 'lantern', x: 502, y: 150, r: 34, hint: 'The right lantern has gone dark.' },
    { id: 'chart', x: 84, y: 252, r: 42, hint: 'The star chart was redrawn by someone.' },
    { id: 'telescope', x: 212, y: 262, r: 42, hint: 'A brass band on the telescope changed.' },
    { id: 'badge', x: 336, y: 284, r: 30, hint: 'The astronomer\u2019s cap badge is different.' },
    { id: 'globe', x: 468, y: 298, r: 46, hint: 'The globe\u2019s continents changed colour.' },
    { id: 'seat', x: 96, y: 344, r: 36, hint: 'A viewing seat was reupholstered.' },
    { id: 'books', x: 398, y: 362, r: 34, hint: 'The top atlas has a new cover.' },
    { id: 'rug', x: 274, y: 385, r: 38, hint: 'One rug diamond turned another colour.' },
  ],
  paint(c, alt) {
    const A = (id) => alt.has(id);
    P.sky(c, [[0, '#0e1436'], [0.55, '#1d2a5e'], [1, '#33417e']], PANEL_W, PANEL_H);
    P.stars(c, this.seed, 130, { x: 0, y: 0, w: PANEL_W, h: 300 }, true);
    P.moon(c, 94, 86, 30, A('moon') ? 'crescent' : 'full');
    // ringed planet
    P.glow(c, 456, 94, 62, 'rgba(190,170,255,0.28)');
    if (!A('planet')) {
      c.save();
      c.translate(456, 94);
      c.rotate(-0.32);
      P.ell(c, 0, 0, 46, 13);
      c.strokeStyle = '#e8c98a';
      c.lineWidth = 6;
      c.stroke();
      c.restore();
    }
    P.circle(c, 456, 94, 24);
    const pg = c.createRadialGradient(446, 84, 4, 456, 94, 26);
    pg.addColorStop(0, '#d9c8f5');
    pg.addColorStop(1, '#8a6fc9');
    c.fillStyle = pg;
    c.fill();
    c.strokeStyle = 'rgba(60,40,110,0.6)';
    c.lineWidth = 2;
    c.stroke();
    c.save();
    P.circle(c, 456, 94, 24);
    c.clip();
    c.fillStyle = 'rgba(255,255,255,0.28)';
    c.fillRect(430, 86, 54, 7);
    c.fillRect(430, 100, 54, 5);
    c.restore();
    // constellation, with a spare star in the twin
    const cons = [[262, 96], [288, 66], [316, 84], [340, 52], [366, 78]];
    c.strokeStyle = 'rgba(190,210,255,0.55)';
    c.lineWidth = 1.6;
    c.beginPath();
    cons.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py)));
    c.stroke();
    for (const [px, py] of cons) P.starShape(c, px, py, 6, '#eef2ff');
    if (A('constellation')) {
      P.line(c, 302, 72, 316, 84, 'rgba(190,210,255,0.55)', 1.6);
      P.starShape(c, 302, 72, 8, '#ffe9b8');
      P.glow(c, 302, 72, 24, 'rgba(255,240,190,0.5)');
    }
    // comet
    const dir = A('comet') ? 1 : -1;
    for (let i = 0; i < 3; i++) {
      P.line(c, 192, 58, 192 + dir * (58 - i * 9), 58 - 26 + i * 10,
        'rgba(170,220,255,' + (0.75 - i * 0.2) + ')', 4.5 - i);
    }
    P.circle(c, 192, 58, 7);
    P.fillStroke(c, '#eaf6ff', '#9fc6e8', 1.6);
    P.glow(c, 192, 58, 30, 'rgba(170,220,255,0.45)');
    // glass dome ribs over everything
    c.strokeStyle = 'rgba(160,190,235,0.35)';
    c.lineWidth = 5;
    for (const rx of [120, 280, 440]) {
      c.beginPath();
      c.ellipse(280, 332, rx, 318, 0, Math.PI, Math.PI * 2);
      c.stroke();
    }
    c.beginPath();
    c.ellipse(280, 332, 272, 150, 0, Math.PI, Math.PI * 2);
    c.strokeStyle = 'rgba(160,190,235,0.22)';
    c.stroke();
    // paper-star garland
    const garlandCols = ['#f2c14e', '#c25a6b', '#7ee2a0', '#e8e3f5', '#e87c2e', '#48689e', '#f2c14e'];
    c.beginPath();
    c.moveTo(120, 150);
    c.quadraticCurveTo(300, 196, 470, 146);
    c.strokeStyle = 'rgba(240,230,200,0.6)';
    c.lineWidth = 1.8;
    c.stroke();
    garlandCols.forEach((col, i) => {
      const t = (i + 0.5) / garlandCols.length;
      const gx = lerp(120, 470, t);
      const gy = lerp(150, 146, t) + Math.sin(t * Math.PI) * 34 + 12;
      P.starShape(c, gx, gy, 10, i === 5 && A('garland') ? '#2e7d6b' : col);
    });
    // floor and rug
    P.woodFloor(c, 332, 88, '#4c3a5e');
    P.rug(c, 118, 360, 250, 50, '#26304d', '#f2c14e');
    if (A('rug')) {
      P.poly(c, [[274, 372], [287, 385], [274, 398], [261, 385]]);
      P.fillStroke(c, '#c25a6b', null);
      P.circle(c, 274, 385, 3.4);
      c.fillStyle = '#26304d';
      c.fill();
    }
    // star chart on an easel
    P.line(c, 52, 318, 84, 196, '#6b4a2a', 6);
    P.line(c, 116, 318, 84, 196, '#6b4a2a', 6);
    P.poster(c, 38, 196, 94, 112, '#1d2a5e', (x, y, w, h) => {
      P.stars(c, 99, 26, { x, y, w, h });
      const pts = A('chart')
        ? [[18, 70], [34, 44], [52, 58], [66, 30], [78, 52]]
        : [[18, 70], [34, 44], [52, 58], [78, 52]];
      c.strokeStyle = 'rgba(190,210,255,0.8)';
      c.lineWidth = 1.8;
      c.beginPath();
      pts.forEach(([dx, dy], i) => (i ? c.lineTo(x + dx, y + dy) : c.moveTo(x + dx, y + dy)));
      c.stroke();
      for (const [dx, dy] of pts) P.starShape(c, x + dx, y + dy, 5.5, '#ffe9b8');
      P.circle(c, x + w - 16, y + h - 16, 8);
      P.fillStroke(c, '#8a6fc9', null);
    });
    // telescope and its mouse
    P.telescope(c, 212, 272, 1.08, '#8a5a34', A('telescope') ? '#2e7d6b' : '#c22f45');
    drawCritter(c, 'mouse', 336, 378, 0.98, {
      fur: '#b9b3c9', muzzle: '#fdf0ec', inner: '#f2b8c6',
      hat: '#26304d', hatBand: '#f2c14e', hatBadge: A('badge') ? 'moon' : 'star',
      scarf: '#c25a6b',
    });
    // globe, atlases, seats, lanterns
    P.globe(c, 468, 298, 42, '#3d6e9e', A('globe') ? '#c98a3d' : '#4c9459');
    P.book(c, 398, 378, 52, 15, '#48689e', 0.04);
    P.book(c, 398, 362, 46, 14, A('books') ? '#2e7d6b' : '#c22f45', -0.05);
    P.chair(c, 96, 372, 0.92, '#3c4666', A('seat') ? '#c25a6b' : '#2e7d6b');
    P.chair(c, 158, 378, 0.92, '#3c4666', '#c98a3d');
    P.hangingLamp(c, 58, 60, 66, '#b5542f', true);
    P.hangingLamp(c, 502, 60, 58, '#2e7d6b', !A('lantern'));
    P.grain(c, this.seed);
    P.vignette(c, 0.28);
  },
});

NT_SCENES.push({
  id: 'luggage',
  title: 'The Luggage Van',
  sub: 'Every suitcase keeps a secret',
  seed: 4242,
  time: 255,
  diffs: [
    { id: 'porthole', x: 280, y: 92, r: 40, hint: 'Something flew past the porthole.' },
    { id: 'lantern', x: 140, y: 128, r: 34, hint: 'The hanging lantern changed its coat.' },
    { id: 'rope', x: 398, y: 148, r: 36, hint: 'Count the coils of rope on the wall.' },
    { id: 'sign', x: 478, y: 104, r: 38, hint: 'The route sign points the other way.' },
    { id: 'parcel', x: 92, y: 176, r: 36, hint: 'The parcel ribbon was retied in green.' },
    { id: 'keys', x: 344, y: 204, r: 32, hint: 'A third key joined the ring.' },
    { id: 'crate', x: 92, y: 322, r: 44, hint: 'The big crate was stencilled anew.' },
    { id: 'hatband', x: 196, y: 238, r: 32, hint: 'The top hat on the rack changed its band.' },
    { id: 'umbrella', x: 240, y: 292, r: 36, hint: 'Somebody swapped the umbrella.' },
    { id: 'tag', x: 404, y: 262, r: 30, hint: 'A luggage tag changed colour.' },
    { id: 'sticker', x: 466, y: 362, r: 38, hint: 'The bottom suitcase wears a new sticker.' },
    { id: 'scarf', x: 322, y: 342, r: 32, hint: 'The basket cat got a warmer scarf.' },
    { id: 'boots', x: 252, y: 394, r: 34, hint: 'The boots by the basket are not the same pair.' },
  ],
  paint(c, alt) {
    const A = (id) => alt.has(id);
    sceneShell(c, '#4f5d43', 'rgba(32,42,28,0.55)', 336);
    // porthole with the night rushing by
    P.circle(c, 280, 92, 50);
    P.fillStroke(c, '#8a6a34', '#6b5024', 3);
    c.save();
    P.circle(c, 280, 92, 43);
    c.clip();
    P.sky(c, [[0, '#141c44'], [1, '#3d4a86']], PANEL_W, PANEL_H);
    P.stars(c, this.seed, 30, { x: 232, y: 44, w: 96, h: 80 });
    P.moon(c, 306, 72, 13, 'crescent');
    P.mountains(c, 51, 140, '#1c2749', null, 34);
    if (A('porthole')) {
      P.bird(c, 258, 92, 1.5, '#0e1436');
      P.bird(c, 288, 112, 1.05, '#0e1436');
    }
    c.restore();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      P.circle(c, 280 + Math.cos(a) * 47, 92 + Math.sin(a) * 47, 3.4);
      P.fillStroke(c, '#c9a24d', '#7d5f27', 1.2);
    }
    P.hangingLamp(c, 140, 44, 58, A('lantern') ? '#48689e' : '#b5542f', true);
    // coiled rope
    const coils = A('rope') ? 2 : 3;
    for (let i = 0; i < coils; i++) {
      P.circle(c, 398, 148, 30 - i * 9);
      c.strokeStyle = i % 2 ? '#a8875a' : '#c2a06b';
      c.lineWidth = 6;
      c.stroke();
    }
    P.line(c, 398, 112, 398, 96, '#6b5024', 4);
    // route sign
    P.signBoard(c, 478, 104, 104, 56, '#26304d', (x, y) => {
      const dir = A('sign') ? -1 : 1;
      c.fillStyle = '#f2c14e';
      P.poly(c, [[x - dir * 30, y - 7], [x + dir * 14, y - 7], [x + dir * 14, y - 16],
        [x + dir * 34, y], [x + dir * 14, y + 16], [x + dir * 14, y + 7], [x - dir * 30, y + 7]]);
      c.fill();
    });
    // crate tower, left
    P.crate(c, 92, 322, 118, 92, '#a87c4a', A('crate') ? 'moon' : 'star');
    P.crate(c, 92, 238, 100, 76, '#96703e', null);
    P.parcel(c, 92, 182, 78, 44, '#c9a876', A('parcel') ? '#2e7d6b' : '#c22f45');
    // hat rack with hat and umbrella
    P.line(c, 196, 356, 196, 216, '#4c3620', 7);
    P.ell(c, 196, 358, 26, 6);
    P.fillStroke(c, '#4c3620', null);
    for (const sgn of [-1, 1]) {
      c.beginPath();
      c.arc(196 + sgn * 16, 232, 13, Math.PI * 0.9, Math.PI * 2.1);
      c.strokeStyle = '#8a6a34';
      c.lineWidth = 4;
      c.stroke();
    }
    P.hat(c, 196, 222, 1.0, '#26304d', A('hatband') ? '#c22f45' : '#f2c14e', null);
    P.hat(c, 164, 262, 0.8, '#7d3b4f', '#fdf3da', '#f2c14e');
    P.umbrella(c, 240, 300, A('umbrella') ? '#c98a3d' : '#48689e', false);
    // key ring on a hook
    P.line(c, 344, 176, 344, 190, '#8a6a34', 4);
    P.circle(c, 344, 198, 9);
    c.strokeStyle = '#c9a24d';
    c.lineWidth = 3;
    c.stroke();
    const keyCount = A('keys') ? 3 : 2;
    for (let i = 0; i < keyCount; i++) {
      const kx = 344 + (i - (keyCount - 1) / 2) * 17;
      P.circle(c, kx, 214, 6);
      c.strokeStyle = '#c9a24d';
      c.lineWidth = 3;
      c.stroke();
      P.line(c, kx, 220, kx, 240, '#c9a24d', 4);
      P.line(c, kx, 234, kx + 7, 234, '#c9a24d', 3.4);
      P.line(c, kx, 241, kx + 6, 241, '#c9a24d', 3.4);
    }
    // suitcase stack, right
    P.suitcase(c, 466, 362, 128, 74, '#7d3b4f', '#4c2434', A('sticker') ? '#2e7d6b' : 'star');
    P.suitcase(c, 458, 290, 108, 64, '#2e5f63', '#1d3d40', 'moon');
    P.tag(c, 404, 272, A('tag') ? '#c22f45' : '#f2c14e', 0.35);
    P.tag(c, 512, 330, '#7ee2a0', -0.3);
    // cat asleep in a basket
    drawCritter(c, 'cat', 322, 374, 0.78, {
      fur: '#9aa3b8', muzzle: '#fdf0ec', eyes: 'closed',
      scarf: A('scarf') ? '#f2c14e' : '#48689e',
    });
    P.poly(c, [[272, 368], [372, 368], [358, 404], [286, 404]]);
    const basketG = c.createLinearGradient(0, 368, 0, 404);
    basketG.addColorStop(0, '#c2a06b');
    basketG.addColorStop(1, '#96703e');
    c.fillStyle = basketG;
    c.fill();
    c.strokeStyle = '#6b4a2a';
    c.lineWidth = 2.4;
    c.stroke();
    for (let i = 0; i < 4; i++) {
      P.line(c, 278 + i * 4, 380 + i * 7, 366 - i * 4, 380 + i * 7, 'rgba(107,74,42,0.55)', 3);
    }
    P.rr(c, 268, 360, 108, 13, 6);
    P.fillStroke(c, '#a87c4a', '#6b4a2a', 2);
    // boots
    for (const dx of [-17, 17]) {
      const bx = 252 + dx;
      P.poly(c, [[bx - 10, 372], [bx + 8, 372], [bx + 8, 396], [bx + 18, 396], [bx + 18, 406], [bx - 10, 406]]);
      P.fillStroke(c, A('boots') ? '#48689e' : '#b5542f', 'rgba(30,20,20,0.55)', 2);
      c.fillStyle = '#fdf3da';
      c.fillRect(bx - 10, 372, 18, 7);
    }
    // a bicycle wheel leaning in the corner, just for company
    P.circle(c, 524, 196, 34);
    c.strokeStyle = 'rgba(40,44,66,0.8)';
    c.lineWidth = 4;
    c.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      P.line(c, 524, 196, 524 + Math.cos(a) * 32, 196 + Math.sin(a) * 32, 'rgba(160,170,200,0.6)', 1.6);
    }
    P.grain(c, this.seed);
    P.vignette(c, 0.26);
  },
});
