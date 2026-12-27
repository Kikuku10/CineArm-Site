(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!Element.prototype.animate || !window.ResizeObserver) return;

  // Separate hover from selection so a pointer never changes the active page.
  for (const rail of document.querySelectorAll('.primary, .switcher, .chapter-nav .toc, .nav-drop__panel, .docs-nav ol')) {
    const links = [...rail.querySelectorAll('a')];
    const toolbar = rail.matches('.primary, .switcher');
    const selected = () => links.find(a => a.matches('[aria-current]:not([aria-current=false])'));
    function layer(name) {
      const node = document.createElement(rail.matches('ol') ? 'li' : 'span');
      node.className = name;
      node.setAttribute('aria-hidden','true');
      node.append(document.createElement('span'));
      rail.append(node);
      return node;
    }
    const glide = layer('glide');
    const marker = layer('marker');
    const fill = marker.firstChild;
    rail.classList.add('motion-rail');

    function place(node, link, move) {
      if (!link?.offsetWidth) {
        node.classList.remove('placed');
        node.style.width = node.style.height = '0';
        return;
      }
      const rect = link.getBoundingClientRect(), box = rail.getBoundingClientRect();
      const x = rect.left - box.left + rail.scrollLeft - rail.clientLeft;
      const y = rect.top - box.top + rail.scrollTop - rail.clientTop;
      const to = 'translate(' + x + 'px,' + y + 'px)';
      const canMove = move && node.classList.contains('placed') && !reduced.matches;
      const from = getComputedStyle(node).transform;
      const dx = rect.left - node.getBoundingClientRect().left;
      const width = getComputedStyle(node).width;
      const shape = getComputedStyle(node.firstChild).transform;
      for (const anim of [...node.getAnimations(), ...node.firstChild.getAnimations()]) anim.cancel();
      Object.assign(node.style,{transform:to,width:rect.width+'px',height:rect.height+'px'});
      node.classList.add('placed');
      if (!canMove) return;
      const elastic = toolbar && node === marker;
      node.animate([{transform:from,width},{transform:to,width:rect.width+'px'}], {
        duration: elastic ? 220 : node === glide ? 180 : 300,
        easing: elastic ? 'linear' : 'cubic-bezier(.22,.72,.25,1)'
      });
      if (!elastic || Math.abs(dx)<.5) return;
      const stretch = 1 + Math.min(.35, Math.abs(dx) / rect.width * .24);
      fill.animate([
        {transform:shape},
        {offset:.3,transform:'scale('+stretch+',.74) skewX('+(-4*Math.sign(dx))+'deg)',borderRadius:'50%'},
        {offset:2/3,transform:'none',borderRadius:'4px'},
        {offset:.82,transform:'scale(1.07)'},
        {transform:'none'}
      ],330);
    }
    const prior = document.referrer && new URL(document.referrer);
    const previous = prior && links.find(a => a.origin === prior.origin && a.pathname === prior.pathname);
    if (previous && previous !== selected()) place(marker,previous,false);
    place(marker,selected(),true);
    const observe = new MutationObserver(() => place(marker,selected(),true));
    observe.observe(rail,{subtree:true,attributes:true,attributeFilter:['aria-current']});
    let hovered;
    function hover(link) {
      hovered = link;
      place(glide,link === selected() ? null : link,true);
    }
    for (const a of links) {
      a.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') hover(a); });
      a.addEventListener('focus', () => { if (a.matches(':focus-visible')) hover(a); });
    }
    rail.addEventListener('pointerleave', () => hover(null));
    rail.addEventListener('focusout', e => { if (!rail.contains(e.relatedTarget)) hover(null); });
    function reset() {
      place(marker,selected(),false);
      place(glide,hovered === selected() ? null : hovered,false);
    }
    let initial = true;
    const resize = new ResizeObserver(() => {
      if (!initial || (selected()?.offsetWidth && !marker.offsetWidth)) reset();
      initial = false;
    });
    [rail,...links].forEach(el => resize.observe(el));
    reduced.addEventListener('change', reset);
  }

  // Pulse the heading, never the whole section or document.
  function locate(el) {
    if (!el || reduced.matches) return;
    el.getAnimations().filter(a => a.id === 'locate').forEach(a => a.cancel());
    el.animate([{}, {color:'var(--accent-soft)'}, {}],
      {id:'locate',duration:500,iterations:2,easing:'ease-in-out'});
  }
  function destination() {
    const target = document.getElementById(location.hash.slice(1));
    if (target) locate(target.querySelector('h1,h2,h3,summary') || target.closest('h2,h3'));
  }
  window.addEventListener('hashchange',destination);
  destination();
  const results = document.querySelector('.results');
  if (results) new MutationObserver(() => locate(results)).observe(results,{childList:true});

  // Native disclosure state remains the source of truth for links and Escape.
  for (const panel of document.querySelectorAll('.faq details, .docs-toc, .nav-drop, .section-list')) {
    const popup = panel.matches('.nav-drop, .section-list');
    const body = popup ? panel.querySelector('.nav-drop__panel,.toc') : panel;
    const title = panel.querySelector('summary');
    let animation;
    function run(opening) {
      const start = panel.offsetHeight;
      if (animation) animation.cancel();
      panel.open = true;
      const small = title.offsetHeight + panel.offsetHeight - panel.clientHeight;
      const frames = popup
        ? [{opacity:0,transform:'translateY(-6px) scale(.98)'},{opacity:1,transform:'none'}]
        : [{height:small+'px',overflow:'hidden'}, {height:panel.offsetHeight+'px',overflow:'hidden'}];
      if (!opening) frames.reverse();
      if (!popup) frames[0].height = start + 'px';
      const current = body.animate(frames, {duration:opening?160:120,easing:opening?'cubic-bezier(.2,.75,.25,1)':'ease-in'});
      animation = current;
      current.onfinish = () => {
        if (animation !== current) return;
        animation = null;
        if (!opening && title.offsetWidth) panel.open = false;
      };
    }
    title.addEventListener('click', e => {
      if (reduced.matches) return;
      e.preventDefault();
      const open = !panel.open || animation?.id === 'closing';
      run(open);
      if (!open) animation.id = 'closing';
    });
  }
})();
