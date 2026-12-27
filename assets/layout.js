(() => {
  const menu = document.querySelector('.nav-drop');
  const toggle = menu.querySelector('summary');
  const language = document.querySelector('.lang');
  const contents = document.querySelector('.chapter-nav');
  const chapters = contents?.querySelector('details');
  const compact = matchMedia('(max-width: 56.25em)');
  const english = document.documentElement.lang === 'en';
  const search = document.getElementById('search');
  const chapterLinks = [...document.querySelectorAll('.chapter-nav .toc a')];

  function closeOutside(event) {
    if (!menu.contains(event.target)) menu.open = false;
    if (compact.matches && chapters && !chapters.contains(event.target)) chapters.open = false;
  }
  document.addEventListener('click', closeOutside);
  document.addEventListener('focusin', closeOutside);
  menu.addEventListener('click', event => {
    if (event.target.closest('a')) menu.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (menu.open) {
      menu.open = false;
      toggle.focus();
    } else if (compact.matches && chapters?.open) {
      chapters.open = false;
      chapters.querySelector('summary').focus();
    }
  });
  matchMedia('(max-width: 72em)').addEventListener('change', () => { menu.open = false; });

  const docs = document.querySelector('.docs-toc');
  function layout() {
    if (chapters) chapters.open = !compact.matches;
    if (!docs) return;
    docs.open = !compact.matches;
    if (compact.matches) return;
    const current = docs.querySelector('[aria-current="page"]');
    const rail = docs.closest('.docs-nav');
    if (current) rail.scrollTop = current.offsetTop - (rail.clientHeight - current.offsetHeight) / 2;
  }
  layout();
  compact.addEventListener('change', layout);

  // Carry a deep link across languages, including a bookmarked FAQ answer.
  function localizeLink() {
    const selected = document.getElementById(location.hash.slice(1));
    if (selected?.matches('.faq details')) selected.open = true;
    language.hash = selected ? location.hash : '';
  }
  localizeLink();
  window.addEventListener('hashchange', localizeLink);
  for (const answer of document.querySelectorAll('.faq details[id]')) {
    answer.addEventListener('toggle', () => {
      if (answer.open) language.hash = answer.id;
      else if (language.hash === '#' + answer.id) language.hash = '';
    });
  }

  if (chapters) {
    const title = chapters.querySelector('summary');
    const initial = title.textContent;
    const anchors = chapterLinks.map(a => document.getElementById(a.hash.slice(1)));
    function activeHeading() {
      const line = Math.max(130, innerHeight * .25);
      let active = -1;
      anchors.forEach((section, i) => {
        if (section.getBoundingClientRect().top <= line) active = i;
      });
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) active = anchors.length - 1;
      // A short final section may share a viewport with the previous one.
      const linked = chapterLinks.findIndex(a => a.hash === location.hash);
      if (linked >= 0) {
        const y = anchors[linked].getBoundingClientRect().top;
        if (y >= 0 && (y <= line || (y < innerHeight && innerHeight + scrollY >= document.documentElement.scrollHeight - 2))) active = linked;
      }
      if (active >= 0 && chapterLinks[active].hasAttribute('aria-current')) return;
      chapterLinks.forEach((a, i) => {
        if (i === active) a.setAttribute('aria-current','location');
        else a.removeAttribute('aria-current');
      });
      title.textContent = active >= 0 ? initial + ' · ' + chapterLinks[active].textContent : initial;
    }
    chapters.addEventListener('click', event => {
      if (compact.matches && event.target.closest('a')) chapters.open = false;
    });
    window.addEventListener('scroll', activeHeading, {passive:true});
    window.addEventListener('hashchange', activeHeading);
    window.addEventListener('resize', activeHeading);
    activeHeading();
  }

  if (search) {
    const finder = search.closest('.finder');
    const result = finder.querySelector('.results');
    const isGuide = document.body.classList.contains('page-features');
    const groups = [...document.querySelectorAll('main > section')];
    const entries = groups.map(group => {
      const items = group.querySelectorAll(isGuide ? '.topic-list a' : '.directory li');
      return [...items].map(item => {
        const a = item.closest('a') || item.querySelector('a');
        return {item, a, terms: (a.textContent + ' ' + (a.dataset.terms || '')).toLowerCase()};
      });
    });
    const fallback = document.createElement('a');
    fallback.textContent = english ? 'Search the directory' : '在全站目录里找';
    function filter() {
      const q = search.value.trim().toLowerCase();
      const words = q.split(/\s+/);
      let hits = 0;
      groups.forEach((group, i) => {
        let matches = 0;
        for (const {item, terms} of entries[i]) {
          item.hidden = !words.every(word => terms.includes(word));
          if (!item.hidden) matches++;
        }
        group.hidden = !matches;
        hits += matches;
      });
      document.body.classList.toggle('filtering', !!q);
      result.textContent = !q ? '' : hits
        ? (english ? hits + (hits === 1 ? ' result' : ' results') : '找到 ' + hits + ' 项')
        : (english ? 'No matches. Try a shorter term.' : '没有找到，试试更短的关键词。');
      if (isGuide && q) {
        fallback.href = 'sitemap.html?q=' + encodeURIComponent(search.value.trim());
        result.append('　',fallback);
      }
      const url = new URL(location.href);
      if (q) {
        url.searchParams.set('q', search.value.trim());
        url.hash = '';
      } else url.searchParams.delete('q');
      if (url.href !== location.href) history.replaceState(null, '', url);
      localizeLink();
    }
    finder.hidden = false;
    const restore = () => {
      search.value = new URLSearchParams(location.search).get('q') || '';
      filter();
    };
    restore();
    window.addEventListener('pageshow', restore);
    search.addEventListener('input', filter);
    search.addEventListener('keydown', event => {
      if (event.isComposing) return;
      if (event.key === 'Escape') { search.value = ''; filter(); }
      if (event.key === 'Enter' && search.value.trim()) {
        const found = entries.flat().filter(({item}) => !item.hidden);
        if (found.length === 1) found[0].a.click();
      }
    });
  }

  // Guide images keep a working link to the original if dialogs are unavailable.
  const shots = document.querySelectorAll('.docs-main .shot a, .chapter-preview a');
  if (shots.length && typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal) {
    const viewer = document.createElement('dialog');
    const close = document.createElement('button');
    const image = document.createElement('img');
    close.setAttribute('aria-label',english?'Close':'关闭');
    close.textContent = '×';
    viewer.append(close,image);
    document.body.append(viewer);
    viewer.addEventListener('click', () => viewer.close());
    for (const link of shots) link.addEventListener('click', event => {
      if (event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return;
      event.preventDefault();
      image.src = link.href;
      image.alt = link.querySelector('img').alt;
      viewer.setAttribute('aria-label',image.alt);
      viewer.showModal();
    });
  }
})();

