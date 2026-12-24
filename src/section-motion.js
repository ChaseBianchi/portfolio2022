// The case illustrations are decorative. The project, metric and link stay in HTML.
const path = d => `<path d="${d}" pathLength="1"/>`;
const node = (x, y, r = 4) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
const group = (x, y, content) => `<g transform="translate(${x} ${y})">${content}</g>`;

// Independent branches pass through two review gates.
function delivery() {
  const gate = x => group(x, 78, path('M-14 0 0-17 14 0 0 17Z') + node(0, 0));
  return [-1, 0, 1].map(i => {
    const y = 78 + i * 44;
    return path(`M45 ${y} C103 ${y} 88 78 141 78 S183 ${y} 210 ${y} S243 78 279 78 H375`) +
      node(45, y) + node(210, y, 6);
  }).join('') + gate(141) + gate(279) + node(375, 78, 9);
}

// A shared core distributes context to the tools around it.
function hub() {
  return repeat(12, i => {
    const a = i * Math.PI / 6;
    const x = 210 + 157 * Math.cos(a), y = 78 + 57 * Math.sin(a);
    return path(`M210 78 Q${210 + 80 * Math.cos(a + .65)} ${78 + 43 * Math.sin(a + .65)} ${x} ${y}`) +
      node(x, y, i % 2 ? 3 : 6);
  }) + path('M177 60 210 42 243 60V96L210 114 177 96Z') +
    path('M177 60 210 78 243 60 M210 78V114') + node(210, 78, 6);
}

// Eleven reusable training modules assemble into a staircase.
function training() {
  return repeat(11, i => group(55 + 31 * i, 115 - i * 8,
    path('M-25 0 0-12 25 0V9L0 21 -25 9Z') +
    path('M-25 0 0 12 25 0M0 12V21') + node(0, 0, 2.5)));
}

function enterprise() {
  const stack = (x, y) => group(x, y, repeat(3, i => group(0, -i * 15,
    path('M-43 0 0-20 43 0V8L0 28 -43 8Z') + path('M-43 0 0 20 43 0') + node(25, 13, 2))));
  return path('M80 93H340 M80 93 210 58 340 93 M80 93 210 128 340 93') +
    stack(80, 93) + stack(340, 93) + stack(210, 69) + node(210, 128, 5);
}

const projects = {
  'agentic-delivery': ['#ff9863', delivery],
  'ai-hub': ['#59ead0', hub],
  'developer-enablement': ['#bf9bff', training],
  'enterprise-engineering': ['#7cbfff', enterprise],
};
for (const link of document.querySelectorAll('.case-list a')) {
  const project = projects[link.pathname.split('/')[2]];
  if (!project) continue;
  const [ink, draw] = project;
  link.insertAdjacentHTML('beforeend', `
    <svg class="architecture" style="--signal:${ink}" viewBox="0 0 420 156" aria-hidden="true">
      <g class="traces">${draw()}</g>
    </svg>`);
}

// Draw between actual milestones, so text wrapping can change the distance.
const stops = [...document.querySelectorAll('.route li')];
const vertical = matchMedia('(max-width: 1080px)');
function traceRoute() {
  const boxes = stops.map(stop => stop.getBoundingClientRect());
  const cursor = innerHeight * .58;
  const progress = (cursor - boxes[0].top) / (innerHeight * .32);
  boxes.forEach((box, i) => {
    const fraction = vertical.matches ? (cursor - box.top) / box.height : progress * (stops.length - 1) - i;
    stops[i].style.setProperty('--travel', Math.min(1, Math.max(0, fraction)));
    stops[i].classList.toggle('reached', fraction >= 0);
  });
}
window.addEventListener('scroll', traceRoute, { passive: true });
window.addEventListener('resize', traceRoute);
new ResizeObserver(traceRoute).observe(document.querySelector('.route'));
traceRoute();

// Scattered points collapse into a single light above the invitation.
const field = document.createElement('canvas');
field.className = 'gather';
field.width = 960;
field.height = 272;
field.setAttribute('aria-hidden', 'true');
document.querySelector('#contact h2').before(field);
const ctx = field.getContext('2d');
const points = Array.from({ length: 230 }, (_, i) => ({
  x: Math.sin(i * 32.17) * 444,
  y: Math.sin(i * 2.781) * 115,
  delay: (i % 17) / 55,
}));

function gather(t) {
  ctx.clearRect(0, 0, 960, 272);
  ctx.save();
  ctx.translate(480, 136);
  const color = getComputedStyle(field).color;
  ctx.fillStyle = ctx.strokeStyle = color;
  for (const { x, y, delay } of points) {
    const remaining = 1 - Math.max(0, t - delay) / (1 - delay);
    const scale = remaining ** 2 * (3 - 2 * remaining);
    ctx.globalAlpha = .75 * Math.min(1, scale * 6);
    ctx.beginPath();
    ctx.arc(x * scale, y * scale + 45 * Math.sin(x) * Math.sin(scale * Math.PI), 2.8, 0, 2 * Math.PI);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.shadowColor = color;
  ctx.shadowBlur = 24;
  ctx.lineWidth = 2;
  const flare = 1 + .6 * Math.exp(-(((t - .8) * 12) ** 2));
  ctx.scale(flare, flare);
  ctx.fill(new Path2D('M-280 0 C-14 -4 -5 -4 0 -62 C5 -4 14 -4 280 0 C14 4 5 4 0 62 C-5 4 -14 4 -280 0'));
  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, 2 * Math.PI);
  ctx.fillStyle = '#fff0ce';
  ctx.fill();
  for (const r of [26, 51, 76]) {
    ctx.globalAlpha = 12 / r;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, 2 * Math.PI);
    ctx.stroke();
  }
  ctx.restore();
}

const main = document.querySelector('main');
let frame, started;
function finish() {
  cancelAnimationFrame(frame);
  gather(1);
}
function animate(now) {
  started ??= now;
  const t = Math.min(1, (now - started) / 2150);
  gather(t);
  if (t < 1) frame = requestAnimationFrame(animate);
}
const reveal = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    reveal.unobserve(target);
    if (target === field && !main.classList.contains('motion-still')) frame = requestAnimationFrame(animate);
    target.classList.add('shown');
  }
}, { rootMargin: '0px 0px -16% 0px' });
for (const element of document.querySelectorAll('.architecture, .lab-cards, .gather')) reveal.observe(element);
document.addEventListener('themechange', finish);
export function setSectionMotion(playing) {
  main.classList.toggle('motion-still', !playing);
  if (!playing) finish();
}
