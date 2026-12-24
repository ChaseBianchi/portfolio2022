// Each mark builds on the same isometric tile, from one plane to a cluster.
const tile = 'M24 6 42 16 24 26 6 16Z';
const cube = tile + ' M6 16V33L24 43 42 33V16 M24 26V43';
const marks = {
  'agentic-delivery': [tile + ' M6 24 24 34 42 24', 'M6 32 24 42 42 32'],
  'ai-hub': [cube, 'M24 16V26 M15 31 24 26 33 31'],
  'developer-enablement': ['M6 23 12 20V15L18 12V7L24 4 42 14V32L24 42 6 32Z M6 23 24 33V42 M12 15 30 25 M12 20 30 30 M18 12 36 22',
    'M18 7 36 17 42 14 M36 17V22L30 25V30L24 33'],
  'enterprise-engineering': ['M24 3 44 14 44 34 24 45 4 34V14Z M4 14 24 25 44 14 M24 25V45',
    'M14 9 34 20V40 M34 9 14 20V40 M4 24 24 35 44 24'],
};

for (const link of document.querySelectorAll('.case-list a')) {
  const mark = marks[link.pathname.split('/')[2]];
  if (!mark) continue;
  link.insertAdjacentHTML('afterbegin', `
    <svg class="architecture" viewBox="0 0 48 48" aria-hidden="true">
      <path d="${mark[0]}"/>
      <path d="${mark[1]}" pathLength="1"/>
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

// Give the visitor a concrete starting point without changing their message.
document.querySelector('#focus').parentElement.remove();
const contact = document.querySelector('#contact');
contact.querySelector('.eyebrow span').textContent = '04';
const title = contact.querySelector('h2');
title.innerHTML = 'What’s slowing <em>your team down?</em>';
title.nextElementSibling.textContent = 'Pick a problem to see where I’d start.';
const topics = [
  ['We can’t trust the AI output.',
    'I’d take the last three mistakes a reviewer caught and turn them into tests. Then we can tell if the next change actually helped.'],
  ['Reviews take longer than the work.',
    'I’d follow one change from the first commit to release. Where did it sit, and what information would’ve let the next person say yes?'],
  ['Nobody uses the tool we built.',
    'I’d watch someone do the job the old way. The first time they reach for a workaround, I’d ask what it gives them that the new tool doesn’t.'],
];
const questions = document.createElement('div');
questions.className = 'starting-points';
questions.innerHTML = topics.map(([problem, response], i) => `
  <details name="problem" ${i === 0 ? 'open' : ''}>
    <summary><span aria-hidden="true">0${i + 1}</span>${problem}</summary>
    <p>${response}</p>
  </details>`).join('');
contact.querySelector('.email-link').before(questions);
contact.querySelector('h3').textContent = 'Get in touch.';
contact.querySelector('textarea').placeholder = 'What have you tried so far?';

const reveal = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    reveal.unobserve(target);
    target.classList.add('shown');
  }
}, { rootMargin: '0px 0px -16% 0px' });
for (const element of document.querySelectorAll('.architecture, .lab-cards')) reveal.observe(element);

export function setSectionMotion(playing) {
  document.querySelector('main').classList.toggle('motion-still', !playing);
}
