// stations.js — the train leaves the carriages behind: a signal box in
// the hills, a snowy platform, and the dawn terminus where the journey
// (and the hunt) comes home.
'use strict';

NT_SCENES.push({
  id: 'signalbox',
  title: 'The Signal Box',
  sub: 'An owl keeps the midnight line safe',
  seed: 6060,
  time: 240,
  diffs: [
    { id: 'signal', x: 452, y: 118, r: 38, hint: 'The great signal changed its light.' },
    { id: 'arm', x: 382, y: 168, r: 36, hint: 'The semaphore arm rose to say stop.' },
    { id: 'smoke', x: 150, y: 74, r: 40, hint: 'Count the puffs from the cottage chimney.' },
    { id: 'curtain', x: 128, y: 196, r: 36, hint: 'A cottage curtain changed colour.' },
    { id: 'catwindow', x: 212, y: 200, r: 34, hint: 'A cat silhouette appeared in the window.' },
    { id: 'owlscarf', x: 318, y: 262, r: 32, hint: 'The signal owl got a new scarf.' },
    { id: 'signpost', x: 84, y: 300, r: 38, hint: 'The finger-post points the other way.' },
    { id: 'lamp', x: 508, y: 262, r: 34, hint: 'The platform lamp has gone out.' },
    { id: 'berries', x: 240, y: 330, r: 36, hint: 'The holly bush grew more berries.' },
    { id: 'fence', x: 428, y: 330, r: 36, hint: 'One fence picket lost its point.' },
    { id: 'moon', x: 512, y: 62, r: 36, hint: 'The moon over the gantry changed shape.' },
    { id: 'roofstar', x: 170, y: 92, r: 32, hint: 'The weather vane star turned green.' },
    { id: 'lever', x: 452, y: 300, r: 34, hint: 'A lever in the frame was pulled.' },
  ],
  paint(c, alt) {
    const A = (id) => alt.has(id);
    P.sky(c, [[0, '#101838'], [0.6, '#243266'], [1, '#3a4a86']], PANEL_W, PANEL_H);
    P.stars(c, this.seed, 110, { x: 0, y: 0, w: PANEL_W, h: 240 }, true);
    P.moon(c, 512, 62, 24, A('moon') ? 'full' : 'crescent');
    P.mountains(c, this.seed + 3, 300, '#1c2749', 'rgba(230,238,255,0.8)', 120);
    P.mountains(c, this.seed + 9, 322, '#232f57', null, 70);
    for (const [px, py, s] of [[36, 322, 1.1], [330, 316, 0.9], [540, 326, 1.2], [286, 330, 0.7]]) {
      P.pine(c, px, py, s, '#1e4034', true);
    }
    // signal box cottage
    P.shadow(c, 170, 336, 118, 10, 0.25);
    P.rr(c, 74, 196, 192, 138, 6);
    const wallG = c.createLinearGradient(0, 196, 0, 334);
    wallG.addColorStop(0, '#e8dcc2');
    wallG.addColorStop(1, '#c9b48d');
    c.fillStyle = wallG;
    c.fill();
    c.strokeStyle = '#8a744e';
    c.lineWidth = 2.4;
    c.stroke();
    // brick courses
    c.strokeStyle = 'rgba(150,110,80,0.35)';
    c.lineWidth = 1.4;
    for (let i = 1; i < 7; i++) P.line(c, 78, 196 + i * 19, 262, 196 + i * 19, 'rgba(150,110,80,0.35)', 1.4);
    // roof + chimney + smoke
    P.poly(c, [[58, 200], [170, 122], [282, 200]]);
    P.fillStroke(c, '#7d3b4f', '#4c2434', 2.6);
    for (let i = 0; i < 4; i++) {
      P.line(c, 82 + i * 8, 188 - i * 16, 258 - i * 8, 188 - i * 16, 'rgba(40,20,30,0.35)', 2);
    }
    P.rr(c, 116, 108, 26, 44, 3);
    P.fillStroke(c, '#a85a4a', '#6e352a', 2.2);
    P.rr(c, 112, 102, 34, 10, 3);
    P.fillStroke(c, '#8a4638', '#6e352a', 1.8);
    P.smokePuffs(c, 129, 96, A('smoke') ? 5 : 3, 1);
    // weather vane star
    P.line(c, 170, 122, 170, 96, INK, 3);
    P.starShape(c, 170, 90, 11, A('roofstar') ? '#2e7d6b' : '#f2c14e');
    // glowing windows; one curtain and one cat are differences
    for (const [wx, isCurtain, isCat] of [[96, true, false], [180, false, true]]) {
      P.glow(c, wx + 32, 232, 54, 'rgba(255,205,120,0.35)');
      P.rr(c, wx, 210, 64, 58, 6);
      const wg = c.createLinearGradient(0, 210, 0, 268);
      wg.addColorStop(0, '#ffe2a0');
      wg.addColorStop(1, '#f2a84e');
      c.fillStyle = wg;
      c.fill();
      c.strokeStyle = '#5a4030';
      c.lineWidth = 3.4;
      c.stroke();
      if (isCurtain) {
        P.curtain(c, wx + 2, 212, 26, 54, A('curtain') ? '#2e7d6b' : '#c22f45', -1, null);
        P.curtain(c, wx + 36, 212, 26, 54, '#c22f45', 1, null);
      }
      if (isCat && A('catwindow')) {
        c.fillStyle = '#2c2438';
        P.circle(c, wx + 32, 244, 13);
        c.fill();
        for (const sgn of [-1, 1]) {
          P.poly(c, [[wx + 32 + sgn * 11, 238], [wx + 32 + sgn * 14, 224], [wx + 32 + sgn * 3, 232]]);
          c.fill();
        }
        P.ell(c, wx + 32, 264, 16, 9);
        c.fill();
        c.beginPath();
        c.moveTo(wx + 46, 262);
        c.quadraticCurveTo(wx + 58, 250, wx + 52, 236);
        c.strokeStyle = '#2c2438';
        c.lineWidth = 5;
        c.lineCap = 'round';
        c.stroke();
      }
      P.windowCross(c, wx, 210, 64, 58, '#5a4030');
    }
    // door with a wreath
    P.rr(c, 150, 282, 42, 52, 8);
    P.fillStroke(c, '#2e5f63', '#1d3d40', 2.4);
    P.circle(c, 171, 300, 10);
    c.strokeStyle = '#3f7d4e';
    c.lineWidth = 6;
    c.stroke();
    P.circle(c, 184, 308, 3.4);
    P.fillStroke(c, '#f2c14e', null);
    // signal gantry, right
    P.line(c, 452, 336, 452, 92, '#2c3550', 9);
    P.line(c, 414, 336, 452, 250, '#2c3550', 5);
    P.line(c, 490, 336, 452, 250, '#2c3550', 5);
    for (let i = 0; i < 5; i++) P.line(c, 438, 150 + i * 34, 466, 150 + i * 34, '#46537a', 4);
    P.rr(c, 428, 84, 48, 68, 9);
    P.fillStroke(c, '#1d2438', '#46537a', 2.6);
    const sigCol = A('signal') ? '#7ee2a0' : '#ff6b5e';
    P.circle(c, 452, 104, 11);
    P.fillStroke(c, sigCol, INK, 2);
    P.glow(c, 452, 104, 34, A('signal') ? 'rgba(120,255,170,0.5)' : 'rgba(255,110,90,0.5)');
    P.circle(c, 452, 134, 11);
    P.fillStroke(c, A('signal') ? '#5d2f2f' : '#2f5d3d', INK, 2);
    // semaphore arm
    c.save();
    c.translate(410, 176);
    c.rotate(A('arm') ? -0.72 : 0.1);
    P.rr(c, -52, -7, 58, 14, 6);
    P.fillStroke(c, '#c22f45', '#7d1a2b', 2);
    c.fillStyle = '#fdf6e0';
    c.fillRect(-34, -7, 13, 14);
    c.restore();
    P.circle(c, 410, 176, 7);
    P.fillStroke(c, '#c9a24d', '#7d5f27', 2);
    P.line(c, 410, 176, 410, 336, '#2c3550', 7);
    // lever frame at the gantry foot
    P.rr(c, 424, 316, 58, 20, 4);
    P.fillStroke(c, '#3c4666', INK, 2);
    const leverCols = ['#c22f45', '#f2c14e', '#2e7d6b', '#48689e'];
    leverCols.forEach((col, i) => {
      const lx = 434 + i * 13;
      const pulled = A('lever') && i === 2;
      P.line(c, lx, 318, lx + (pulled ? 9 : -4), 292, '#c7cede', 3.4);
      P.circle(c, lx + (pulled ? 9 : -4), 290, 5);
      P.fillStroke(c, col, shade(col, -44), 1.4);
    });
    // owl signal-keeper on a post
    P.line(c, 318, 336, 318, 286, '#5a4030', 8);
    P.rr(c, 296, 280, 44, 9, 4);
    P.fillStroke(c, '#6b4a2a', '#453014', 1.8);
    drawCritter(c, 'owl', 318, 282, 0.78, {
      fur: '#8a6a4a', muzzle: '#f6e3c8', scarf: A('owlscarf') ? '#f2c14e' : '#c22f45',
    });
    // finger-post sign
    P.line(c, 84, 356, 84, 268, '#5a4030', 7);
    const dir = A('signpost') ? 1 : -1;
    P.poly(c, [[84 - dir * 8, 278], [84 + dir * 52, 278], [84 + dir * 66, 288], [84 + dir * 52, 298], [84 - dir * 8, 298]]);
    P.fillStroke(c, '#fdf3da', '#8a744e', 2.2);
    P.starShape(c, 84 + dir * 26, 288, 7, '#c22f45');
    P.poly(c, [[92, 306], [36, 306], [24, 315], [36, 324], [92, 324]]);
    P.fillStroke(c, '#2e5f63', '#1d3d40', 2.2);
    // holly bush, berries are a difference
    for (const [bx, by, br] of [[216, 330, 26], [244, 320, 30], [268, 332, 24]]) {
      P.circle(c, bx, by, br);
      P.fillStroke(c, '#2c5a38', '#1d4030', 2);
    }
    const berrySpots = [[224, 322], [248, 312], [262, 330], [236, 340], [256, 344], [214, 338]];
    const berryCount = A('berries') ? 6 : 3;
    for (let i = 0; i < berryCount; i++) {
      P.circle(c, berrySpots[i][0], berrySpots[i][1], 4.4);
      P.fillStroke(c, '#e03a4e', '#8a1f30', 1.2);
    }
    // picket fence
    for (let i = 0; i < 7; i++) {
      const fx = 352 + i * 26;
      const flat = A('fence') && i === 3;
      if (flat) {
        P.rr(c, fx - 6, 322, 12, 30, 2);
        P.fillStroke(c, '#e8dcc2', '#a8895e', 1.8);
      } else {
        P.poly(c, [[fx - 6, 352], [fx - 6, 322], [fx, 312], [fx + 6, 322], [fx + 6, 352]]);
        P.fillStroke(c, '#e8dcc2', '#a8895e', 1.8);
      }
    }
    P.line(c, 344, 334, 520, 334, '#c9b48d', 4);
    P.lampPost(c, 508, 356, 92, !A('lamp'));
    // ground and tracks
    c.fillStyle = '#2a3358';
    c.fillRect(0, 352, PANEL_W, 14);
    P.tracks(c, 366, 54);
    P.snowfall(c, this.seed, 40, { x: 0, y: 0, w: PANEL_W, h: PANEL_H });
    P.grain(c, this.seed);
    P.vignette(c, 0.26);
  },
});

NT_SCENES.push({
  id: 'snowy',
  title: 'Snowfall Platform',
  sub: 'Penguin, bear, and the last train home',
  seed: 7777,
  time: 225,
  diffs: [
    { id: 'clock', x: 280, y: 96, r: 38, hint: 'The station clock tells a different time.' },
    { id: 'board', x: 452, y: 108, r: 40, hint: 'A departure dot lit up on the board.' },
    { id: 'icicles', x: 150, y: 184, r: 36, hint: 'Count the icicles on the canopy edge.' },
    { id: 'pompom', x: 150, y: 280, r: 32, hint: 'The penguin\u2019s hat pompom changed colour.' },
    { id: 'mug', x: 352, y: 346, r: 30, hint: 'The bear\u2019s cocoa mug is a new colour.' },
    { id: 'snowman', x: 508, y: 328, r: 30, hint: 'The snowman\u2019s scarf was swapped.' },
    { id: 'nose', x: 496, y: 304, r: 28, hint: 'A carrot nose points the other way.' },
    { id: 'sticker', x: 238, y: 368, r: 38, hint: 'The waiting suitcase wears a new sticker.' },
    { id: 'lamp', x: 58, y: 216, r: 34, hint: 'The left lamp has gone dark.' },
    { id: 'star', x: 84, y: 196, r: 32, hint: 'The pine tree star turned gold.' },
    { id: 'footprints', x: 330, y: 392, r: 38, hint: 'Extra footprints cross the snow.' },
    { id: 'plate', x: 280, y: 168, r: 32, hint: 'The platform number plate changed colour.' },
    { id: 'wreath', x: 392, y: 196, r: 32, hint: 'The wreath on the pillar lost its bow.' },
  ],
  paint(c, alt) {
    const A = (id) => alt.has(id);
    P.sky(c, [[0, '#1a2450'], [0.55, '#33427e'], [1, '#5a6cae']], PANEL_W, PANEL_H);
    P.stars(c, this.seed, 70, { x: 0, y: 0, w: PANEL_W, h: 200 });
    P.moon(c, 64, 58, 22, 'crescent');
    P.mountains(c, this.seed + 5, 268, '#2c3a6e', 'rgba(240,246,255,0.9)', 90);
    // station building behind the canopy
    P.rr(c, 150, 150, 300, 150, 6);
    const bg = c.createLinearGradient(0, 150, 0, 300);
    bg.addColorStop(0, '#8a5a4a');
    bg.addColorStop(1, '#6e4538');
    c.fillStyle = bg;
    c.fill();
    c.strokeStyle = '#4c2e24';
    c.lineWidth = 2.4;
    c.stroke();
    for (const wx of [182, 262, 342]) {
      P.glow(c, wx + 24, 226, 44, 'rgba(255,205,120,0.32)');
      P.rr(c, wx, 200, 48, 56, 20);
      const wg = c.createLinearGradient(0, 200, 0, 256);
      wg.addColorStop(0, '#ffe2a0');
      wg.addColorStop(1, '#f2a84e');
      c.fillStyle = wg;
      c.fill();
      c.strokeStyle = '#4c2e24';
      c.lineWidth = 3;
      c.stroke();
      P.line(c, wx + 24, 200, wx + 24, 256, '#4c2e24', 3);
    }
    // canopy roof with snow and icicles
    P.poly(c, [[96, 156], [280, 108], [464, 156], [464, 172], [96, 172]]);
    P.fillStroke(c, '#2c3550', INK, 2.6);
    P.poly(c, [[110, 150], [280, 106], [450, 150], [430, 152], [280, 118], [130, 152]]);
    P.fillStroke(c, '#eef4ff', '#b9c8e2', 1.6);
    for (const px of [120, 440]) {
      P.line(c, px, 172, px, 330, '#2c3550', 8);
      P.circle(c, px, 196, 7);
      P.fillStroke(c, '#c9a24d', '#7d5f27', 1.6);
    }
    const icicleCount = A('icicles') ? 6 : 4;
    for (let i = 0; i < icicleCount; i++) {
      const ix = 116 + i * 22;
      P.poly(c, [[ix - 4, 172], [ix + 4, 172], [ix, 172 + 20 + (i % 3) * 7]]);
      P.fillStroke(c, 'rgba(205,232,250,0.9)', '#9fc6e8', 1.2);
    }
    // clock and platform plate
    P.clockFace(c, 280, 96, 31, A('clock') ? 1.4 : 4.9, A('clock') ? 5.8 : 0.6, '#2c3550');
    P.signBoard(c, 280, 168, 62, 40, A('plate') ? '#2e7d6b' : '#c22f45', (x, y) => {
      c.fillStyle = '#fdf6e0';
      c.font = '700 24px Georgia, serif';
      c.textAlign = 'center';
      c.fillText('7', x, y + 8);
    });
    // departure board
    P.signBoard(c, 452, 108, 118, 84, '#1d2438', (x, y) => {
      c.fillStyle = '#ffd98a';
      c.font = '700 13px Georgia, serif';
      c.textAlign = 'center';
      c.fillText('DEPARTURES', x, y - 26);
      for (let row = 0; row < 3; row++) {
        const ly = y - 8 + row * 17;
        P.line(c, x - 44, ly, x + 8 - row * 9, ly, 'rgba(253,246,224,0.8)', 3);
        const lit = row === 1 && A('board');
        P.circle(c, x + 36, ly - 1, 5);
        P.fillStroke(c, lit ? '#7ee2a0' : (row === 0 ? '#7ee2a0' : '#5d6a8c'), INK, 1.2);
        if (lit) P.glow(c, x + 36, ly - 1, 16, 'rgba(120,255,170,0.5)');
      }
    });
    // wreath on the right pillar
    P.circle(c, 392, 196, 17);
    c.strokeStyle = '#3f7d4e';
    c.lineWidth = 9;
    c.stroke();
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      P.circle(c, 392 + Math.cos(a) * 17, 196 + Math.sin(a) * 17, 3.4);
      P.fillStroke(c, '#e03a4e', null);
    }
    if (!A('wreath')) {
      for (const sgn of [-1, 1]) {
        P.ell(c, 392 + sgn * 9, 216, 9, 5.5, sgn * 0.5);
        P.fillStroke(c, '#c22f45', '#7d1a2b', 1.4);
      }
      P.circle(c, 392, 216, 4);
      P.fillStroke(c, '#e03a4e', '#7d1a2b', 1.2);
    }
    // snowy ground
    const snowG = c.createLinearGradient(0, 300, 0, PANEL_H);
    snowG.addColorStop(0, '#e8f0fc');
    snowG.addColorStop(1, '#b9ccee');
    c.fillStyle = snowG;
    c.fillRect(0, 300, PANEL_W, 120);
    for (const [sx, sy, sr] of [[70, 352, 60], [300, 338, 80], [500, 356, 66], [180, 404, 90]]) {
      P.ell(c, sx, sy, sr, 15);
      c.fillStyle = 'rgba(255,255,255,0.75)';
      c.fill();
    }
    // pine with a star, left lamp
    P.pine(c, 84, 330, 1.5, '#24503c', true);
    P.starShape(c, 84, 196, 12, A('star') ? '#f2c14e' : '#c25a6b');
    P.lampPost(c, 58, 356, 138, !A('lamp'));
    P.lampPost(c, 524, 356, 118, true);
    // bench, suitcase, passengers
    P.bench(c, 238, 338, 150, '#8a5a34', '#2c3550');
    drawCritter(c, 'penguin', 150, 384, 0.95, {
      fur: '#2c3550', muzzle: '#fdf6ea', hat: '#c22f45', hatBand: '#fdf3da',
      pom: A('pompom') ? '#2e7d6b' : '#fdf6e0', scarf: '#f2c14e',
    });
    drawCritter(c, 'bear', 352, 388, 1.05, {
      fur: '#8a6242', muzzle: '#f0d9b8', scarf: '#48689e', eyes: 'closed',
    });
    P.mug(c, 352, 352, A('mug') ? '#2e7d6b' : '#c22f45', 3);
    P.suitcase(c, 238, 376, 96, 58, '#48689e', '#2c3a5e', A('sticker') ? 'moon' : 'star');
    P.suitcase(c, 316, 388, 70, 44, '#c98a3d', '#8a5a1e', null);
    // snowman greeter
    P.snowman(c, 496, 392, 0.92, A('snowman') ? '#48689e' : '#c22f45', A('nose') ? -1 : 1, '#2e7d6b');
    // footprints in the snow
    const prints = A('footprints') ? 7 : 4;
    for (let i = 0; i < prints; i++) {
      const fx = 288 + i * 17;
      const fy = 398 - (i % 2) * 9;
      P.ell(c, fx, fy, 7, 4.4, 0.3);
      c.fillStyle = 'rgba(120,150,205,0.55)';
      c.fill();
    }
    P.snowfall(c, this.seed, 90, { x: 0, y: 0, w: PANEL_W, h: PANEL_H });
    P.grain(c, this.seed);
    P.vignette(c, 0.22);
  },
});

NT_SCENES.push({
  id: 'terminus',
  title: 'Dawn at the Terminus',
  sub: 'Home again, ninety-one differences later',
  seed: 1234,
  time: 210,
  diffs: [
    { id: 'sun', x: 280, y: 120, r: 44, hint: 'Count the rays of the rising sun.' },
    { id: 'birds', x: 118, y: 76, r: 38, hint: 'One more bird joined the dawn flight.' },
    { id: 'bunting', x: 449, y: 238, r: 34, hint: 'A bunting flag changed colour.' },
    { id: 'clock', x: 280, y: 196, r: 36, hint: 'The terminus clock disagrees with dawn.' },
    { id: 'headlamp', x: 280, y: 322, r: 34, hint: 'The engine\u2019s headlamp has gone out.' },
    { id: 'badge', x: 128, y: 318, r: 30, hint: 'The conductor\u2019s cap badge is different.' },
    { id: 'trolley', x: 452, y: 352, r: 40, hint: 'The trolley suitcase changed colour.' },
    { id: 'arch', x: 452, y: 262, r: 38, hint: 'One more arch window is lit.' },
    { id: 'balloons', x: 74, y: 196, r: 38, hint: 'Count the balloons by the arch.' },
    { id: 'flowers', x: 196, y: 386, r: 34, hint: 'The platform flowers changed colour.' },
    { id: 'signstar', x: 104, y: 230, r: 32, hint: 'The station sign star turned green.' },
    { id: 'tail', x: 168, y: 352, r: 32, hint: 'The conductor\u2019s tail grew stripes.' },
    { id: 'cloud', x: 452, y: 70, r: 40, hint: 'A dawn cloud drifted into a new shape.' },
  ],
  paint(c, alt) {
    const A = (id) => alt.has(id);
    P.sky(c, [[0, '#2c3a72'], [0.45, '#7d5a8e'], [0.75, '#e88a5e'], [1, '#f7c873']], PANEL_W, PANEL_H);
    P.stars(c, this.seed, 36, { x: 0, y: 0, w: PANEL_W, h: 130 });
    // rising sun with countable rays
    const rays = A('sun') ? 9 : 7;
    c.save();
    c.translate(280, 150);
    for (let i = 0; i < rays; i++) {
      const a = Math.PI + (i / (rays - 1)) * Math.PI;
      P.line(c, Math.cos(a) * 46, Math.sin(a) * 46, Math.cos(a) * 68, Math.sin(a) * 68,
        'rgba(255,214,140,0.85)', 5);
    }
    c.restore();
    P.glow(c, 280, 150, 110, 'rgba(255,190,110,0.5)');
    P.circle(c, 280, 150, 40);
    const sunG = c.createRadialGradient(268, 136, 6, 280, 150, 42);
    sunG.addColorStop(0, '#fff3c4');
    sunG.addColorStop(1, '#f7a84e');
    c.fillStyle = sunG;
    c.fill();
    c.strokeStyle = 'rgba(180,100,40,0.5)';
    c.lineWidth = 2;
    c.stroke();
    P.cloud(c, 452, 70, A('cloud') ? 1.25 : 0.85, '#f7c8a8', 0.9);
    P.cloud(c, 96, 120, 0.7, '#e8a8b8', 0.75);
    const birdCount = A('birds') ? 5 : 3;
    const birdSpots = [[84, 66], [118, 50], [150, 72], [104, 92], [140, 96]];
    for (let i = 0; i < birdCount; i++) P.bird(c, birdSpots[i][0], birdSpots[i][1], 1.0, '#2c2440');
    // grand terminus facade with arches
    P.rr(c, 56, 196, 448, 150, 8);
    const facade = c.createLinearGradient(0, 196, 0, 346);
    facade.addColorStop(0, '#7d4a52');
    facade.addColorStop(1, '#5d3540');
    c.fillStyle = facade;
    c.fill();
    c.strokeStyle = '#3d222b';
    c.lineWidth = 2.6;
    c.stroke();
    P.poly(c, [[40, 200], [280, 150], [520, 200]]);
    P.fillStroke(c, '#3c4666', INK, 2.6);
    // clock in the gable
    P.clockFace(c, 280, 196, 27, A('clock') ? 5.9 : 2.2, A('clock') ? 0.4 : 3.6, '#f2c14e');
    // arched windows; the right one lights up in the twin
    [110, 196, 364, 452].forEach((ax, i) => {
      const lit = i < 3 || A('arch');
      c.beginPath();
      c.moveTo(ax - 26, 330);
      c.lineTo(ax - 26, 262);
      c.arc(ax, 262, 26, Math.PI, 0);
      c.lineTo(ax + 26, 330);
      c.closePath();
      const wg = c.createLinearGradient(0, 236, 0, 330);
      if (lit) { wg.addColorStop(0, '#ffe2a0'); wg.addColorStop(1, '#f2a84e'); }
      else { wg.addColorStop(0, '#33417e'); wg.addColorStop(1, '#1d2a5e'); }
      c.fillStyle = wg;
      c.fill();
      c.strokeStyle = '#3d222b';
      c.lineWidth = 3.2;
      c.stroke();
      P.line(c, ax, 238, ax, 330, 'rgba(61,34,43,0.8)', 3);
      P.line(c, ax - 26, 284, ax + 26, 284, 'rgba(61,34,43,0.8)', 3);
    });
    P.bunting(c, 64, 214, 250, 196, ['#c22f45', '#f2c14e', '#2e7d6b', '#48689e'], -1, null);
    P.bunting(c, 316, 196, 500, 214, ['#48689e', '#c25a6b', '#f2c14e', '#2e7d6b'], A('bunting') ? 6 : -1, '#f7f3e8');
    // hanging station sign with its star, clear of the engine
    P.line(c, 104, 196, 104, 210, '#3d222b', 3);
    P.line(c, 216, 196, 216, 210, '#3d222b', 3);
    P.signBoard(c, 160, 230, 150, 42, '#26304d', (x, y) => {
      P.starShape(c, x - 56, y, 11, A('signstar') ? '#2e7d6b' : '#f2c14e');
      c.fillStyle = '#fdf6e0';
      c.font = '700 18px Georgia, serif';
      c.textAlign = 'center';
      c.fillText('TERMINUS', x + 14, y + 6);
    });
    // balloons by the left arch
    const balloonCols = A('balloons')
      ? ['#c22f45', '#f2c14e', '#2e7d6b', '#48689e']
      : ['#c22f45', '#f2c14e', '#2e7d6b'];
    balloonCols.forEach((col, i) => {
      const bx = 58 + i * 26;
      const by = 176 - (i % 2) * 22;
      P.line(c, bx, by + 22, 84, 300, 'rgba(60,44,60,0.55)', 1.6);
      P.ell(c, bx, by, 17, 21);
      const bg2 = c.createRadialGradient(bx - 6, by - 8, 3, bx, by, 22);
      bg2.addColorStop(0, shade(col, 46));
      bg2.addColorStop(1, col);
      c.fillStyle = bg2;
      c.fill();
      c.strokeStyle = shade(col, -44);
      c.lineWidth = 1.8;
      c.stroke();
    });
    // platform
    c.fillStyle = '#6b5a6e';
    c.fillRect(0, 346, PANEL_W, 74);
    P.line(c, 0, 346, PANEL_W, 346, '#f2c14e', 4);
    for (let i = 0; i < 10; i++) P.line(c, i * 62, 420, i * 62 + 30, 346, 'rgba(30,24,44,0.30)', 2);
    // the engine, front and proud, centre stage
    P.shadow(c, 280, 402, 86, 10, 0.3);
    P.rr(c, 214, 268, 132, 118, 26);
    const boiler = c.createLinearGradient(214, 268, 346, 268);
    boiler.addColorStop(0, '#2e5f63');
    boiler.addColorStop(0.5, '#3f8a8e');
    boiler.addColorStop(1, '#24484c');
    c.fillStyle = boiler;
    c.fill();
    c.strokeStyle = '#16303a';
    c.lineWidth = 3;
    c.stroke();
    P.rr(c, 238, 236, 84, 52, 14);
    P.fillStroke(c, '#2c3550', INK, 2.6);
    for (const wx of [258, 302]) {
      P.rr(c, wx - 14, 246, 28, 30, 9);
      P.fillStroke(c, '#ffe2a0', '#8a6a34', 2.4);
    }
    P.rr(c, 262, 208, 36, 34, 8);
    P.fillStroke(c, '#1d2438', INK, 2.4);
    P.smokePuffs(c, 280, 200, 3, -1);
    P.circle(c, 280, 322, 30);
    P.fillStroke(c, '#16303a', '#c9a24d', 4);
    if (!A('headlamp')) {
      P.glow(c, 280, 322, 58, 'rgba(255,226,160,0.55)');
      P.circle(c, 280, 322, 17);
      P.fillStroke(c, '#ffeeb8', '#c9a24d', 2.6);
    } else {
      P.circle(c, 280, 322, 17);
      P.fillStroke(c, '#5d6a8c', '#c9a24d', 2.6);
    }
    for (const wx of [236, 324]) {
      P.circle(c, wx, 300, 9);
      P.fillStroke(c, '#ffd98a', '#8a6a34', 2.2);
    }
    P.poly(c, [[222, 386], [338, 386], [356, 410], [204, 410]]);
    P.fillStroke(c, '#c22f45', '#7d1a2b', 2.4);
    // conductor cat, home at last
    drawCritter(c, 'cat', 128, 404, 1.0, {
      fur: '#e8a35c', muzzle: '#fdeed3', hat: '#26304d', hatBand: '#f2c14e',
      hatBadge: A('badge') ? 'moon' : 'star', scarf: '#c22f45',
      tailStripes: A('tail'),
    });
    // luggage trolley
    P.line(c, 404, 392, 500, 392, '#3c4666', 6);
    P.line(c, 404, 392, 404, 330, '#3c4666', 6);
    P.line(c, 404, 330, 428, 330, '#3c4666', 6);
    for (const wx of [420, 486]) {
      P.circle(c, wx, 400, 11);
      P.fillStroke(c, '#2c3550', INK, 2.4);
      P.circle(c, wx, 400, 4);
      P.fillStroke(c, '#c9a24d', null);
    }
    P.suitcase(c, 452, 362, 96, 56, A('trolley') ? '#2e7d6b' : '#c98a3d', '#5a4030', 'star');
    P.parcel(c, 452, 316, 66, 38, '#c9a876', '#c22f45');
    // flower pots along the platform edge
    for (const fx of [196, 372]) {
      P.plant(c, fx, 392, 0.85, '#b5542f', 5);
      P.flower(c, fx - 12, 356, 9, A('flowers') && fx === 196 ? '#48689e' : '#c25a6b');
      P.flower(c, fx + 13, 362, 8, '#f2c14e');
    }
    P.grain(c, this.seed);
    P.vignette(c, 0.20);
  },
});
