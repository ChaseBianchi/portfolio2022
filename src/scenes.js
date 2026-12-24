// All studies use a 600 × 400 drawing plane. Time is in seconds.
const { sin, cos, PI, exp, pow } = Math;
const tau = 2 * PI;
const frac = n => n - Math.floor(n);
const noise = i => frac(43758.5453 * sin(i * 78.233 + 41));
const bell = x => exp(-x * x);

function gradient(c, x, y, dx, dy, ...stops) {
  const g = c.createLinearGradient(x, y, dx, dy);
  stops.forEach((color, i) => g.addColorStop(i / (stops.length - 1), color));
  return g;
}

function dot(c, x, y, r, color) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fill();
}

function glow(c, x, y, size, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, size);
  g.addColorStop(0, color);
  g.addColorStop(1, color.slice(0, 7) + '00');
  c.fillStyle = g;
  c.fillRect(x - size, y - size, size * 2, size * 2);
}

function line(c, color, width = 1) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}

// Many possible paths, two approval gates, one release.
function convergence(c, t) {
  const ink = gradient(c, 0, 0, 418, 0, '#8f4a25', '#ff7835', '#ffc478', '#ff7037');
  c.globalCompositeOperation = 'lighter';
  for (const x of [224, 418]) {
    const energy = bell((frac(t * .21 - x / 600 + .5) - .5) * 10);
    glow(c, x, 200, 96 + energy * 32, '#fe481735');
    c.beginPath();
    c.ellipse(x, 200, 17, 74, 0, 0, tau);
    line(c, '#ffad7999', 1.3);
    c.beginPath();
    c.ellipse(x, 200, 23, 89, 0, 0, tau);
    line(c, '#fa8c5344');
    glow(c, x, 200, 24 + energy * 24, '#ff6a29');
  }
  for (let i = 0; i < 100; i++) {
    const a = i * 2.4;
    const u = (i / 99 - .5) * 2;
    const y = x => {
      if (x < 224) {
        const f = 1 - x / 224;
        return 200 + f * (u * 121 + 44 * sin(f * 6 + u * 2 + t * .64) + sin(a + f * 4 + t) * 23);
      }
      if (x < 418) {
        const f = (x - 224) / 194;
        return 200 + sin(PI * f) * (74 * sin(u * 3 + f * 3 + t * .65) + 18 * sin(a + t));
      }
      return 200;
    };
    c.beginPath();
    for (let x = 0; x < 418; x += 4) c.lineTo(x, y(x));
    c.lineTo(418, 200);
    c.globalAlpha = .13 + .3 * noise(i);
    line(c, ink, .85);
    c.globalAlpha = 1;
    const x = frac(noise(i + 11) + t * .21) * 600;
    if (x < 418) dot(c, x, y(x), .8 + noise(i) * 1.3, '#ffd893');
  }
  c.beginPath();
  c.moveTo(418, 200); c.lineTo(600, 200);
  line(c, '#ff57102b', 12);
  line(c, '#ff772b70', 5);
  line(c, '#ffe6bc', 1.7);
  const x = 418 + 182 * frac((t * .21 * 600 - 418) / 182);
  glow(c, x, 200, 18, '#ff892f');
  dot(c, x, 200, 3.4, '#fff6cd');
}

// A branching search with a highlighted route from root to leaf.
function branches(c, t) {
  glow(c, 300, 200, 198, '#15564051');
  const route = Math.floor(t * .34 + 83) % 128;
  function split(x, y, angle, length, depth, seed, active) {
    const endX = x + cos(angle) * length;
    const endY = y + sin(angle) * length;
    const ink = active ? '#ffdf99' : depth > 3 ? '#76dbb9a8' : '#97ffcf80';
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x, y - length * .35, endX, endY);
    line(c, ink, active ? 2.6 : .7 + depth * .22);
    if (active) glow(c, endX, endY, depth ? 16 : 45, '#ffba4b50');
    dot(c, endX, endY, active ? 3.6 : depth ? 1.9 : 1.4, ink);
    if (!depth) return;
    for (const sign of [-1, 1]) {
      const key = seed * 2 + (sign === 1 ? 1 : 0);
      const drift = sin(t * .55 + key) * .045;
      const direction = angle * .77 - PI * .115 + sign * (.33 + noise(key) * .43) + drift;
      const chosen = ((route >> (depth - 1)) & 1) === key % 2;
      split(endX, endY, direction, length * (.71 + .17 * noise(key + 7)), depth - 1, key, active && chosen);
    }
  }
  split(300, 365, -PI / 2, 84, 7, 1, true);
}

// The river card rises out of a fanned deck.
function river(c, t) {
  glow(c, 300, 184, 185, '#264e9990');
  c.translate(300, 588);
  const open = .93 + .07 * sin(t * .92);
  for (let i = -10; i <= 10; i++) {
    if (i === 0) continue;
    c.save();
    c.rotate(i * .052 * open);
    c.translate(-63, -460);
    c.shadowColor = '#040817ca';
    c.shadowBlur = 12;
    c.beginPath();
    c.roundRect(0, 0, 126, 184, 9);
    c.fillStyle = gradient(c, 0, 0, 126, 184, '#517eff', '#17369c', '#071032');
    c.fill();
    c.shadowBlur = 0;
    line(c, '#a4c9ff', 1.3);
    c.beginPath();
    c.roundRect(6, 6, 114, 172, 5);
    line(c, '#b3d7ff');
    c.clip();
    c.beginPath();
    for (let x = -180; x < 300; x += 9) {
      c.moveTo(x, 6); c.lineTo(x + 172, 178);
      c.moveTo(x, 6); c.lineTo(x - 172, 178);
    }
    line(c, '#a4d1ff6b', .8);
    c.restore();
  }
  c.translate(0, -425 - 22 * sin(t * 1.12));
  c.rotate(.07 * sin(t * .82));
  c.shadowBlur = 24;
  c.shadowColor = '#010413b0';
  c.beginPath();
  c.roundRect(-72, -104, 144, 208, 11);
  c.fillStyle = gradient(c, -75, -92, 90, 100, '#ffffff', '#f7f2df', '#c9defd');
  c.fill();
  c.shadowBlur = 0;
  c.fillStyle = '#101942';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = '108px Georgia, serif';
  c.fillText('♠', 0, 4);
  for (let i = 0; i < 2; i++) {
    c.font = 'bold 27px Georgia, serif';
    c.fillText('A', -52, -79);
    c.font = '21px Georgia, serif';
    c.fillText('♠', -52, -55);
    c.rotate(PI);
  }
}

// Sample the surface of a rotating trefoil, shading by depth.
function knot(c, t) {
  const angle = t * .25;
  const ca = cos(angle), sa = sin(angle);
  glow(c, 300, 200, 190, '#1e686355');
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 260; i++) {
    const a = i * tau / 260;
    const r = 106 + 42 * cos(3 * a);
    for (let j = 0; j < 32; j++) {
      const b = j * tau / 32 + a * 5 + t * .46;
      const x = (r + 33 * cos(b)) * cos(2 * a);
      const y = (r + 33 * cos(b)) * sin(2 * a);
      const z = 55 * sin(3 * a) + 33 * sin(b);
      const h = y * .84 - z * .54;
      const depth = (y * .54 + z * .84 + 150) / 300;
      const d = .55 + 1.85 * depth;
      c.globalAlpha = .14 + .85 * depth ** 2;
      c.fillStyle = j % 8 === 0 ? '#fdfeff' : z > 0 ? '#60ffd9' : '#5478ff';
      c.fillRect(300 + x * ca - h * sa, 200 + x * sa + h * ca, d, d);
    }
  }
}

// A sunset seen across moving layers of contour lines.
function terrain(c, t) {
  const sky = gradient(c, 0, 20, 0, 270, '#0d0e10', '#341937', '#af4061');
  c.fillStyle = sky;
  c.fillRect(0, 20, 600, 310);
  for (let i = 0; i < 100; i++) {
    dot(c, noise(i) * 600, 40 + noise(i + 90) * 135, noise(i + 47), '#ffd7d9aa');
  }
  const y = 169 + 14 * sin(t * .36);
  glow(c, 357, y, 146, '#ff623e91');
  dot(c, 357, y, 85, gradient(c, 0, y - 85, 0, y + 85, '#fff6ac', '#ff8054', '#f02d57'));
  for (let i = 0; i < 56; i++) {
    const d = i / 55;
    c.beginPath();
    for (let x = -4; x <= 606; x += 4) {
      const u = x / 600 + t * .017 * d;
      const height = 33 * sin(u * 9 + d * 8) + 14 * sin(u * 17 + d * 5) + 6 * sin(u * 36 + d * 16);
      c.lineTo(x, 200 + d * 169 - height - 32 * cos(u * 6.3));
    }
    c.lineTo(606, 440); c.lineTo(-4, 440);
    c.fillStyle = '#130f20';
    c.fill();
    line(c, gradient(c, 0, 0, 600, 0, '#7b61b9', '#da6897', '#ff9c72', '#8457bc'), 1.2);
  }
  c.fillStyle = gradient(c, 0, 288, 0, 398, '#0d0e1000', '#0d0e10');
  c.fillRect(0, 288, 600, 112);
}

// Exploded isometric stack. Each plane carries its own circuit traces.
function layers(c, t) {
  c.translate(300, 200);
  glow(c, 0, 0, 192, '#06449677');
  const gap = 68 + 15 * sin(t * .9);
  for (let i = 1; i >= -1; i--) {
    c.save();
    c.translate(0, i * gap);
    c.transform(1, .48, -1, .48, 0, 0);
    const ink = ['#8aefff', '#6184ff', '#c698ff'][i + 1];
    for (const offset of [9, 0]) {
      c.beginPath();
      c.roundRect(-100 + offset, -100 + offset, 200, 200, 9);
      c.fillStyle = offset ? '#0c1831ba' : gradient(c, -95, -90, 92, 90, ink + 'ae', '#0f2049c9', ink + '69');
      c.fill();
      line(c, ink, offset ? .8 : 2);
    }
    for (let j = 0; j < 4; j++) {
      c.rotate(PI / 2);
      for (let k = -3; k <= 3; k++) {
        const x = k * 9;
        c.beginPath();
        c.moveTo(x, 30); c.lineTo(x, 48); c.lineTo(x * 2, 68); c.lineTo(x * 2, 87);
        line(c, ink + '8a');
        dot(c, x * 2, 87, 1.8, ink);
      }
    }
    c.fillStyle = '#0f2049';
    c.fillRect(-32, -32, 64, 64);
    c.strokeStyle = ink;
    c.strokeRect(-32, -32, 64, 64);
    glow(c, 0, 0, 50, ink);
    c.fillStyle = '#edffff';
    c.fillRect(-14, -14, 28, 28);
    c.restore();
    if (i === -1) break;
    for (const x of [-145, 0, 145]) {
      const y = i * gap + (x ? 16 : 77);
      c.beginPath();
      c.moveTo(x, y); c.lineTo(x, y - gap);
      line(c, '#a8e8ff73');
      const packet = y - frac(t * .72 + x * .005) * gap;
      glow(c, x, packet, 16, ink);
      dot(c, x, packet, 3, '#ffffff');
    }
  }
}

// Draw the far side of the disk before the sphere and the near side after.
function orbit(c, t) {
  c.translate(300, 200);
  c.rotate(-.29 + .05 * sin(t * .44));
  glow(c, 0, 0, 196, '#ff762b91');
  for (const side of [-1, 1]) {
    if (side === 1) {
      glow(c, 0, 0, 132, '#ff852b');
      dot(c, 0, 0, 106, gradient(c, -66, -86, 74, 94, '#fff5c1', '#e04e03', '#3a140e'));
      dot(c, 0, 2, 103, gradient(c, 0, -100, 0, 100, '#321914', '#08090e', '#0a090b'));
      glow(c, -38, -95, 36, '#ff8933b3');
    }
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 66; i++) {
      const r = 124 + pow(i / 65, 1.6) * 148;
      const a = t * 100 / r + 16 * noise(i);
      c.beginPath();
      c.ellipse(0, 0, r, r * .215, 0, side < 0 ? PI : 0, side < 0 ? tau : PI);
      line(c, i % 7 ? '#ff72151f' : '#ffb36875', 1.3);
      for (let j = 0; j < 18; j++) {
        const b = a + j * 2.4;
        if (sin(b) * side < 0) continue;
        dot(c, r * cos(b), r * .215 * sin(b), 1.4 * noise(j + i), '#ffa655');
      }
    }
    c.globalCompositeOperation = 'source-over';
  }
}

// One thousand samples, matching the decision lab's run size.
function thousand(c, t) {
  glow(c, 300, 200, 185, '#37327855');
  for (let row = 0; row < 25; row++) {
    const z = row / 24;
    for (let col = 0; col < 40; col++) {
      const n = row * 40 + col;
      const phase = col * .22 - t * .92 + z * 5;
      const x = 300 + (col - 19.5) * (10 + 4.5 * z);
      const wave = 39 * sin(phase) + 20 * cos(z * 7 + t * .86);
      const y = 90 + z * 222 + wave - 23 * noise(n);
      const hit = n === 658;
      const size = hit ? 9 : 1.6 + 2.5 * z - wave * .03;
      if (hit) glow(c, x, y, 40, '#ff793e');
      c.fillStyle = hit ? '#fff3b9' : wave < -24 ? '#dacdff' : wave < 10 ? '#978aff' : '#5e54bc';
      c.fillRect(x - size / 2, y - size / 2, size, size);
    }
  }
}

export const scenes = [
  { id: 'convergence', name: 'Convergence', color: '#ff8553', draw: convergence },
  { id: 'branches', name: 'Decision tree', color: '#8de2bd', draw: branches },
  { id: 'river', name: 'The river', color: '#90aeff', draw: river },
  { id: 'knot', name: 'Trefoil', color: '#6df1d4', draw: knot },
  { id: 'terrain', name: 'Afterglow', color: '#ff936f', draw: terrain },
  { id: 'layers', name: 'Glass stack', color: '#8aefff', draw: layers },
  { id: 'orbit', name: 'Orbit', color: '#ffad64', draw: orbit },
  { id: 'thousand', name: '1,000 hands', color: '#b7a6ff', draw: thousand },
];
