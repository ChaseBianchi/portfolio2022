import './styles/motion.css';
import { scenes } from './scenes.js';
import { setSectionMotion } from './section-motion.js';

const hero = document.querySelector('.hero');
const figure = document.createElement('figure');
figure.className = 'studies';
figure.innerHTML = `
  <canvas aria-hidden="true"></canvas>
  <figcaption>
    <span class="study-index" aria-live="polite"><span class="number"></span><span class="total"> / 08</span></span>
    <label><select aria-label="Motion study"></select></label>
    <button class="playback" type="button"></button>
    <button type="button" aria-label="Previous study">←</button>
    <button type="button" aria-label="Next study">→</button>
  </figcaption>`;
const canvas = figure.querySelector('canvas');
const ctx = canvas.getContext('2d');
const menu = figure.querySelector('select');
const [play, prev, next] = figure.querySelectorAll('button');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const url = new URL(location.href);
let playing = !reduced.matches;
let visible = true;
let frame, last = 0, time = 0;
let current = 0;

function draw() {
  ctx.clearRect(0, 0, 600, 400);
  ctx.save();
  scenes[current].draw(ctx, time);
  ctx.restore();
}

function tick(now) {
  frame = requestAnimationFrame(tick);
  if (now - last < 1000 / 32) return;
  time += Math.min(80, now - last) / 1000;
  last = now;
  draw();
}

function sync() {
  cancelAnimationFrame(frame);
  play.setAttribute('aria-label', playing ? 'Pause motion' : 'Play motion');
  play.innerHTML = playing
    ? '<svg viewBox="0 0 16 16"><path d="M4 2h3v12H4zm6 0h3v12h-3z"/></svg>'
    : '<svg viewBox="0 0 16 16"><path d="M4 1l11 7-11 7z"/></svg>';
  if (visible && playing && !document.hidden) frame = requestAnimationFrame(tick);
}

function playback(enabled) {
  playing = enabled;
  setSectionMotion(playing);
  sync();
}

function show(index) {
  current = (index + scenes.length) % scenes.length;
  const scene = scenes[current];
  time = 0;
  menu.selectedIndex = current;
  hero.style.setProperty('--study-color', scene.color);
  figure.querySelector('.number').textContent = '0' + (current + 1);
  url.searchParams.set('motion', scene.id);
  url.hash = location.hash;
  history.replaceState(history.state, '', url);
  draw();
}

if (ctx) {
  hero.classList.add('with-studies');
  hero.querySelector('.hero-copy').after(figure);
  hero.querySelector('.console').id = 'delivery';
  hero.querySelector('.hero-lede').insertAdjacentHTML('afterend',
    '<a class="try-run" href="#delivery">Try the delivery simulation ↓</a>');
  for (const scene of scenes) menu.add(new Option(scene.name, scene.id));
  menu.onchange = () => show(menu.selectedIndex);
  prev.onclick = () => show(current - 1);
  next.onclick = () => show(current + 1);
  // In-page navigation should keep the selected preview and its playback state.
  document.querySelectorAll('.nav-links a[href^="/#"]').forEach(link => link.setAttribute('href', link.hash));
  play.onclick = () => playback(!playing);
  reduced.onchange = () => playback(!reduced.matches);
  document.addEventListener('visibilitychange', sync);

  let start;
  canvas.onpointerdown = e => {
    start = e.clientX;
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointerup = e => {
    if (Math.abs(e.clientX - start) > 45) show(current + Math.sign(start - e.clientX));
  };

  new ResizeObserver(() => {
    const scale = Math.min(2, canvas.clientWidth * devicePixelRatio / 600);
    canvas.width = Math.round(600 * scale);
    canvas.height = Math.round(400 * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    draw();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(canvas);
  show(Math.max(0, scenes.findIndex(scene => scene.id === url.searchParams.get('motion'))));
  playback(playing);
}
