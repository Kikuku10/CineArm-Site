// Keep links shared before the standalone downloads page was added.
function followOldLink() {
  const target = new Map([
    ['#download', 'download.html'], ['#dobot', 'download.html#dobot'],
    ['#plans', 'plans.html'], ['#quick-faq', 'faq.html']
  ]).get(location.hash);
  if (target) location.replace(target);
}
followOldLink();
window.addEventListener('hashchange', followOldLink);

// The preview links and release links also work without JavaScript.
const screenLink = document.querySelector('.screen');
const preview = screenLink.querySelector('img');
const shots = document.querySelectorAll('[data-shot]');
const dialog = document.querySelector('dialog');
const expand = document.querySelector('.switcher button');

for (const link of shots) {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    shots.forEach(item => item.setAttribute('aria-current', String(item === link)));
    screenLink.href = preview.src = link.href;
    preview.alt = link.dataset.shot;
  });
}
if (dialog.showModal) {
  function enlarge() {
    const image = dialog.querySelector('img');
    image.src = preview.src;
    image.alt = preview.alt;
    dialog.showModal();
  }
  screenLink.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    enlarge();
  });
  expand.hidden = false;
  expand.addEventListener('click', enlarge);
  dialog.addEventListener('click', () => dialog.close());
}

const clips = document.querySelectorAll('main video');
for (const current of clips) {
  current.addEventListener('play', () => {
    for (const clip of clips) if (clip !== current) clip.pause();
  });
}

const film = document.querySelector('#film video');
const cover = document.querySelector('.play-film');
const sound = document.querySelector('.film-sound');
function syncSound() {
  const silent = film.muted || film.volume === 0;
  sound.classList.toggle('silent', silent);
  sound.querySelector('span').textContent = silent ? sound.dataset.unmute : sound.dataset.mute;
}
sound.addEventListener('click', () => {
  if (film.volume === 0) {
    film.volume = 1;
    film.muted = false;
  } else {
    film.muted = !film.muted;
  }
  syncSound();
});
film.addEventListener('volumechange', syncSound);
function showFilm() {
  cover.hidden = true;
  syncSound();
  sound.hidden = false;
}
film.addEventListener('play', showFilm);
cover.addEventListener('click', () => {
  cover.hidden = true;
  film.play().catch(() => { film.controls = true; });
});

// Keep native controls available if the browser declines autoplay.
film.play().then(showFilm).catch(error => {
  if (error.name === 'NotAllowedError' && film.paused) cover.hidden = false;
});
