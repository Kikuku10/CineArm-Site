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
  sound.title = silent ? sound.dataset.unmute : sound.dataset.mute;
  sound.querySelector('span').textContent = sound.title;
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
  film.play().catch(() => {
    film.controls = true;
    film.closest('.player').querySelector('.transport').hidden = true;
  });
});

// Keep native controls available if the browser declines autoplay.
film.play().then(showFilm).catch(error => {
  if (error.name === 'NotAllowedError' && film.paused) cover.hidden = false;
});

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
let requested;
function select(link) {
  shots.forEach(item => item.setAttribute('aria-current', String(item === link)));
}
for (const link of shots) {
  link.addEventListener('click', async event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    select(link);
    const next = requested = new Image();
    screenLink.classList.add('loading');
    next.src = link.href;
    try {
      await next.decode();
    } catch {
      if (requested === next) {
        select([...shots].find(item => item.href === preview.src));
        screenLink.classList.remove('loading');
      }
      return;
    }
    if (requested !== next) return;
    screenLink.classList.remove('loading');
    if (preview.src === link.href) return;
    screenLink.querySelector('.outgoing')?.remove();
    if (preview.complete && preview.animate && !reduceMotion.matches) {
      const old = preview.cloneNode();
      old.className = 'outgoing';
      old.alt = '';
      screenLink.append(old);
      old.animate([{opacity:1},{opacity:0}], {duration:360,easing:'ease-in-out'}).onfinish = () => old.remove();
    }
    screenLink.href = preview.src = link.href;
    preview.alt = link.dataset.shot;
  });
}

const english = document.documentElement.lang === 'en';
const sprite = document.querySelector('.download-link use').getAttribute('href').split('#')[0];
function clock(seconds) {
  if (!Number.isFinite(seconds)) return '--:--';
  return [Math.floor(seconds/60),Math.floor(seconds%60)].map(n=>String(n).padStart(2,'0')).join(':');
}
function icon(button, name, label) {
  button.title = label;
  button.setAttribute('aria-label',label);
  button.innerHTML = '<svg class="tool-icon" width="18" height="18" aria-hidden="true"><use href="'+sprite+'#'+name+'"/></svg>';
}

for (const video of clips) {
  const player = video.closest('.player');
  const transport = document.createElement('div');
  transport.className = 'transport';
  const play = document.createElement('button');
  const full = document.createElement('button');
  play.type = full.type = 'button';
  const counter = document.createElement('span');
  const duration = document.createElement('span');
  duration.className = 'duration';
  const seek = document.createElement('input');
  seek.type = 'range';
  seek.step = '0.1';
  seek.min = '0';
  seek.setAttribute('aria-label',english?'Seek':'播放位置');
  function progress() {
    seek.disabled = !Number.isFinite(video.duration);
    if (!seek.disabled) seek.max = video.duration;
    seek.value = video.currentTime;
    const elapsed = clock(video.currentTime);
    const time = elapsed + ' / ' + clock(video.duration);
    seek.setAttribute('aria-valuetext',time);
    if (counter.title !== time) {
      counter.textContent = elapsed;
      counter.title = time;
      duration.textContent = clock(video.duration);
    }
  }
  seek.addEventListener('input', () => { video.currentTime = Number(seek.value); });
  function togglePlayback() {
    if (!video.paused) video.pause();
    else video.play().catch(error => {
      if (error.name !== 'AbortError') {
        video.controls = true;
        transport.hidden = true;
        player.classList.remove('loading');
      }
    });
  }
  function state() {
    if (video.paused) icon(play,'play',english?'Play':'播放');
    else icon(play,'pause',english?'Pause':'暂停');
    player.classList.toggle('loading',!video.paused && video.readyState < 3 && !video.error);
  }
  play.addEventListener('click',togglePlayback);
  video.addEventListener('click',() => { if (!video.controls) togglePlayback(); });
  for (const name of ['play','playing','pause','waiting','canplay','error']) video.addEventListener(name,state);
  for (const name of ['timeupdate','durationchange','loadedmetadata']) video.addEventListener(name,progress);
  transport.append(play,counter,seek,duration);
  if (video === film) transport.append(sound);
  if (document.fullscreenEnabled || video.webkitEnterFullscreen) {
    function fullscreen() {
      if (document.fullscreenElement === player) icon(full,'restore',english?'Exit full screen':'退出全屏');
      else icon(full,'fullscreen',english?'Full screen':'全屏');
    }
    full.addEventListener('click',async () => {
      try {
        if (document.fullscreenElement === player) await document.exitFullscreen();
        else if (document.fullscreenEnabled) await player.requestFullscreen();
        else video.webkitEnterFullscreen();
      } catch { video.controls = true; transport.hidden = true; }
    });
    document.addEventListener('fullscreenchange',fullscreen);
    fullscreen();
    transport.append(full);
  }
  progress();
  state();
  player.append(transport);
  video.controls = false;
}
