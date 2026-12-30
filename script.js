// Sample week, from the program design.
const FRAME = {
  medical: ['Health check and choosing the day’s activities', 'Lunch and meal skills', 'Personal care and a look back at the day'],
  day: ['Health check and reading the day’s schedule', 'Making lunch and cleaning up', 'Reviewing goals'],
};
const WEEK = {
  medical: {
    Mon: ['Gym: arm cycling and mat stretching', 'Communication with a picture board or switch', 'Music'],
    Tue: ['Grooming skills', 'Library outing', 'Art'],
    Wed: ['Gym: reaching and positioning', 'Adapted cooking', 'Current events with pictures'],
    Thu: ['Grooming skills', 'Park outing', 'Sensory activity'],
    Fri: ['Gym: adapted ball game', 'Gardening', 'Social game'],
  },
  day: {
    Mon: ['Making a shopping list', 'Shopping at a store', 'Counting money and comparing prices'],
    Tue: ['Gym: bikes and light weights', 'Cooking a simple meal', 'Self-advocacy: my rights'],
    Wed: ['Laundry steps', 'Volunteer project', 'Job interests'],
    Thu: ['Gym: bikes and light weights', 'Bus skills', 'Current events and technology'],
    Fri: ['Kitchen safety', 'Community class or library', 'Art, music or dance'],
  },
};
const TIMES = ['8:00', '8:45', '10:00', '11:45', '1:00', '2:15'];

const root = document.documentElement;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// Motion: follows the device setting, and the button at the top turns it off.
let moving = !matchMedia('(prefers-reduced-motion: reduce)').matches;
try { if (localStorage.getItem('motion') === 'off') moving = false; } catch {}
const motionButton = $('#motion');
function setMotion() {
  root.classList.toggle('motion', moving);
  root.classList.toggle('still', !moving);
  motionButton.textContent = moving ? 'Turn off motion' : 'Turn on motion';
  scrolled();
}
motionButton.addEventListener('click', () => {
  moving = !moving;
  try { localStorage.setItem('motion', moving ? 'on' : 'off'); } catch {}
  setMotion();
});

// A photo that fails to load leaves its colour behind.
$$('.photo img').forEach(img => {
  const hide = () => { img.style.visibility = 'hidden'; };
  img.addEventListener('error', hide);
  if (img.complete && !img.naturalWidth) hide();
});

// Menu on small screens
const menu = $('.menu'), nav = $('nav');
const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); } });

// Move things in as they are reached
const revealer = new IntersectionObserver(items => items.forEach(i => {
  if (i.isIntersecting) { i.target.classList.add('in'); revealer.unobserve(i.target); }
}), { rootMargin: '0px 0px -8% 0px' });
$$('.rv, .zoom, .hl').forEach(el => revealer.observe(el));

// Activity picture follows the text
const shots = $$('.stage .photo');
let current = 0;
function show(n) {
  if (n === current) return;
  shots.forEach((s, i) => { s.classList.toggle('was', i === current); s.classList.toggle('on', i === n); });
  current = n;
}
const areaWatcher = new IntersectionObserver(items => items.forEach(i => {
  if (i.isIntersecting) show(+i.target.dataset.n);
}), { rootMargin: '-48% 0px -48% 0px' });
$$('.areas article').forEach(a => areaWatcher.observe(a));

// Scroll-linked: header, hero photos, step line
const header = $('header'), steps = $('.steps'), layers = $$('[data-speed]');
let waiting = false;
function scrolled() {
  waiting = false;
  header.classList.toggle('stuck', scrollY > 60);
  if (scrollY < innerHeight * 1.3) layers.forEach(l => { l.style.translate = moving && innerWidth > 820 ? `0 ${scrollY * l.dataset.speed}px` : ''; });
  const r = steps.getBoundingClientRect();
  steps.style.setProperty('--p', moving ? Math.min(1, Math.max(0, (innerHeight * .65 - r.top) / r.height)) : 1);
}
addEventListener('scroll', () => { if (!waiting) { waiting = true; requestAnimationFrame(scrolled); } }, { passive: true });
addEventListener('resize', scrolled);

// The day planner: the photo and the list change with the choices
const blocks = $('.blocks'), dayPhoto = $('#dayphoto');
const PHOTO = { medical: { Tue: 'learning' }, day: { Tue: 'life' } };
function drawDay() {
  const g = $('[name=group]:checked').value, d = $('[name=day]:checked').value;
  const w = WEEK[g][d], f = FRAME[g];
  const text = [f[0], w[0], w[1], f[1], w[2], f[2]];
  blocks.innerHTML = text.map((t, i) => `<li style="--i:${i}"${[1, 2, 4].includes(i) ? ' class="mine"' : ''}><b>${TIMES[i]}</b><span>${t}</span></li>`).join('');
  blocks.classList.remove('play'); void blocks.offsetWidth; blocks.classList.add('play');
  const src = `img/${PHOTO[g][d] || `${g[0]}_${d}`}.jpg`;
  if (dayPhoto.lastElementChild.getAttribute('src') === src) return;
  const img = new Image();
  img.alt = ''; img.className = 'new'; img.src = src;
  while (dayPhoto.children.length > 1) dayPhoto.firstElementChild.remove();
  dayPhoto.append(img);
}
$('.pick').addEventListener('change', drawDay);
drawDay();

setMotion();
