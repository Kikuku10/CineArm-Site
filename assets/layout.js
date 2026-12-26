// Only change disclosure state when the layout changes, not when browser chrome moves.
(() => {
  const menu = document.querySelector('.nav-drop');
  const toggle = menu.querySelector('summary');
  const closeOutside = event => {
    if (menu.open && !menu.contains(event.target)) menu.open = false;
  };
  document.addEventListener('click', closeOutside);
  document.addEventListener('focusin', closeOutside);
  menu.addEventListener('click', event => {
    if (event.target.closest('a')) menu.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !menu.open) return;
    menu.open = false;
    toggle.focus();
  });
  matchMedia('(max-width: 72em)').addEventListener('change', () => { menu.open = false; });

  // A bookmarked FAQ should show its answer as well as the question.
  if (document.querySelector('.faq')) {
    function revealAnswer() {
      const question = document.getElementById(location.hash.slice(1));
      if (question?.matches('.faq details')) question.open = true;
    }
    revealAnswer();
    window.addEventListener('hashchange', revealAnswer);
  }

  function disclosure(selector, query) {
    const section = document.querySelector(selector);
    if (!section) return;
    const compact = matchMedia(query);
    const layout = () => {
      section.open = !compact.matches;
      if (compact.matches || !section.closest('.docs-nav')) return;
      const nav = section.closest('.docs-nav');
      const current = nav.querySelector('[aria-current="page"]');
      if (current) nav.scrollTop = current.offsetTop - (nav.clientHeight - current.offsetHeight) / 2;
    };
    layout();
    compact.addEventListener('change', layout);
  }
  disclosure('.docs-toc', '(max-width: 56.25em)');
  disclosure('.section-list', '(max-width: 44em)');
})();
