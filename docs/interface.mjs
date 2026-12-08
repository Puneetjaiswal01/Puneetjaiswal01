const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('#main-nav');
function closeMenu() {
  nav.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', 'Open navigation');
}
toggle.addEventListener('click', () => {
  const open = toggle.getAttribute('aria-expanded') !== 'true';
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  nav.classList.toggle('open', open);
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    closeMenu(); toggle.focus();
  }
});
window.matchMedia('(min-width: 641px)').addEventListener('change', event => {
  if (event.matches) closeMenu();
});
const cards = [...document.querySelectorAll('.project-card')];
const filters = [...document.querySelectorAll('[data-filter]')];
const more = document.querySelector('#more-projects');
const count = document.querySelector('.project-count');
let selected = 'all';
let expanded = false;
function renderProjects() {
  const matching = cards.filter(card => selected === 'all' || card.dataset.category === selected);
  cards.forEach(card => { card.hidden = !matching.includes(card) || (!expanded && matching.indexOf(card) >= 6); });
  more.hidden = matching.length <= 6;
  more.replaceChildren(document.createTextNode(expanded ? 'Show fewer projects ' : `Show all ${matching.length} projects `));
  const plus = document.createElement('span'); plus.setAttribute('aria-hidden', 'true'); plus.textContent = expanded ? '−' : '＋'; more.append(plus);
  more.setAttribute('aria-expanded', String(expanded));
  count.textContent = `${matching.length} projects`;
}
filters.forEach(filter => filter.addEventListener('click', () => {
  selected = filter.dataset.filter; expanded = false;
  filters.forEach(button => { const active = button === filter; button.classList.toggle('active', active); button.setAttribute('aria-pressed', String(active)); });
  renderProjects();
}));
more.addEventListener('click', () => {
  expanded = !expanded;
  renderProjects();
  if (!expanded) document.querySelector('.project-toolbar').scrollIntoView({block: 'start'});
});
renderProjects();
document.querySelector('#year').textContent = new Date().getFullYear();
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
  }), { threshold: 0.08 });
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('.section-heading, .featured-project, .case-notes, .about-heading, .expertise-grid, .career-row').forEach(el => {
      el.classList.add('reveal'); observer.observe(el);
    });
  }
}
