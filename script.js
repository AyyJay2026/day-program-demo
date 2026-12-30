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
try { const saved = localStorage.getItem('motion'); if (saved) moving = saved === 'on'; } catch {}
const motionButton = $('#motion');
function setMotion() {
  root.classList.toggle('motion', moving);
  root.classList.toggle('still', !moving);
  setPlaying(moving);
  motionButton.textContent = moving ? 'Turn off motion' : 'Turn on motion';
  scrolled();
}
motionButton.addEventListener('click', () => {
  moving = !moving;
  try { localStorage.setItem('motion', moving ? 'on' : 'off'); } catch {}
  setMotion();
});

// Hero: the photos move through the day
const hero = $('.hero'), scenes = $$('.scene'), hours = $$('.hours button'), play = $('#play');
let scene = 0, playing = false, timer;
function goTo(n) {
  if (n !== scene) {
    scenes.forEach((s, i) => { s.classList.toggle('was', i === scene); s.classList.toggle('on', i === n); });
    hours.forEach((h, i) => i === n ? h.setAttribute('aria-current', 'true') : h.removeAttribute('aria-current'));
    scene = n;
  }
  clearTimeout(timer);
  if (playing) timer = setTimeout(() => goTo((scene + 1) % scenes.length), 5500);
}
function setPlaying(on) {
  playing = on;
  hero.classList.toggle('playing', on); hero.classList.toggle('paused', !on);
  play.classList.toggle('off', !on);
  play.setAttribute('aria-label', on ? 'Pause the photos' : 'Play the photos');
  goTo(scene);
}
hours.forEach((h, i) => h.addEventListener('click', () => { goTo(i); setPlaying(false); }));
play.addEventListener('click', () => {
  if (!moving) { moving = true; setMotion(); } else setPlaying(!playing);
});
new IntersectionObserver(i => { if (playing) { clearTimeout(timer); if (i[0].isIntersecting) goTo(scene); } }).observe(hero);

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
$$('.huge').forEach(p => {
  // Split the statement into words that light up on scroll
  const walk = n => [...n.childNodes].forEach(k => {
    if (k.nodeType === 1) return walk(k);
    const f = document.createDocumentFragment();
    k.textContent.split(/(\s+)/).forEach(w => {
      if (!w.trim()) return f.append(w);
      const s = document.createElement('span'); s.className = 't'; s.textContent = w; f.append(s);
    });
    k.replaceWith(f);
  });
  walk(p);
});
// Section headings rise in word by word, like the hero
$$('h2').forEach(h => {
  if (h.closest('.words') || h.children.length) return;
  const words = h.textContent.trim().split(/\s+/);
  h.textContent = '';
  words.forEach((word, i) => {
    const w = document.createElement('span'), s = document.createElement('span');
    w.className = 'w'; s.textContent = word; s.style.setProperty('--i', i);
    w.append(s); h.append(i ? ' ' : '', w);
  });
});
$$('.rv, .zoom, .hl, h2, .areas article, .room').forEach(el => revealer.observe(el));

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
const header = $('header'), steps = $('.steps'), statements = $$('.huge'), rows = $$('.row'), deep = $$('.purpose .photo, .health .photo');
let waiting = false;
function scrolled() {
  waiting = false;
  header.classList.toggle('stuck', scrollY > 60);
  const vh = innerHeight, page = root.scrollHeight - vh;
  header.style.setProperty('--read', page > 0 ? scrollY / page : 0);
  if (moving) {
    statements.forEach(p => {
      const r = p.getBoundingClientRect(), t = $$('.t', p);
      const n = (vh * .88 - r.top) / (vh * .3 + r.height) * t.length;
      t.forEach((s, i) => s.classList.toggle('lit', i < n));
    });
    rows.forEach(w => {
      const r = w.getBoundingClientRect();
      if (r.top < vh * 1.2 && r.bottom > -100) w.style.setProperty('--x', `${(vh - r.top) * .28 * w.dataset.dir}px`);
    });
    deep.forEach(f => {
      const r = f.getBoundingClientRect();
      if (r.top < vh && r.bottom > 0) $('img', f).style.setProperty('--y', `${((r.top + r.height / 2) / vh - .5) * -11}%`);
    });
  }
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
