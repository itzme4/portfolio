/* V5: scroll = fly through the pages in 3D depth */
window.Explore = (() => {
  let on = false, pages = [], spacer, decks = {}, raf = 0;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => t * t * (3 - 2 * t);

  function buildDecks() {
    const make = (sel, cardSel, build) => {
      const box = document.querySelector(sel), cards = gsap.utils.toArray(cardSel);
      box.classList.add('deck');
      const tl = gsap.timeline({ paused: true });
      build(tl, cards);
      return { tl, n: cards.length };
    };
    decks.skills = make('#tech-grid', '.tcard', (tl, cards) => {
      const place = d => ({ y: -d * 14, scale: 1 - d * .05 });
      cards.forEach((c, i) => gsap.set(c, { ...place(i), zIndex: cards.length - i }));
      cards.slice(0, -1).forEach((c, i) => {
        tl.to(c, { yPercent: -130, rotation: i % 2 ? 8 : -8, duration: 1 }, i).to(c, { autoAlpha: 0, duration: .3 }, i + .7);
        cards.slice(i + 1).forEach((o, d) => tl.to(o, { ...place(d), duration: 1 }, i));
      });
    });
    decks.soft = make('#stairs', '.scard', (tl, cards) => {
      cards.forEach((c, i) => {
        gsap.set(c, { rotationX: i ? 90 : 0, autoAlpha: i ? 0 : 1, transformOrigin: '50% 100%', zIndex: i + 1 });
        if (!i) return;
        tl.to(c, { autoAlpha: 1, duration: .1 }, i - 1).to(c, { rotationX: 0, duration: 1 }, i - 1)
          .to(cards[i - 1], { scale: .9, autoAlpha: 0, duration: .6 }, i - .6);
      });
    });
  }

  function refresh() {
    if (!on) return;
    const vh = innerHeight; let y = 0;
    pages.forEach(p => {
      p.over = p.el.id === 'hero' ? 0 : Math.max(0, p.inner.offsetHeight - vh);
      const d = decks[p.el.id];
      p.deckLen = d ? (d.n - 1) * vh * .55 : 0;
      p.hold = p.over + p.deckLen + (p.el.id === 'hero' ? 0 : vh * .35);
      p.start = y; y += p.hold + vh;
    });
    spacer.style.height = y + 'px';
    render();
  }

  function render() {
    raf = 0;
    const s = scrollY, vh = innerHeight;
    let pos = 0;
    pages.forEach((p, i) => {
      if (s >= p.start) pos = i + (i < pages.length - 1 ? clamp((s - p.start - p.hold) / vh) : 0);
    });
    const e = Math.floor(pos) + ease(pos % 1);
    const active = Math.round(pos);
    pages.forEach((p, i) => {
      const d = i - e;
      let z, x = 0, y = 0, ry = 0, o;
      if (d >= 0) {                       // waiting behind
        z = -d * 700;
        const side = i % 2 ? 1 : -1, k = clamp(d);
        x = side * k * innerWidth * .2; y = -k * vh * .05; ry = -side * k * 18;
        o = d <= 1 ? 1 - d * .12 : clamp(.88 - (d - 1) * .34);
      } else {                            // flying past the camera
        z = -d * 800; o = clamp(1 + d * 1.5);
      }
      const st = p.el.style;
      st.transform = `translate3d(${x}px,${y}px,${z}px) rotateY(${ry}deg)`;
      st.opacity = o;
      st.visibility = o < .01 ? 'hidden' : 'visible';
      st.zIndex = pages.length - i;
      st.pointerEvents = i === active ? 'auto' : 'none';
      p.el.inert = i !== active;
      const local = s - p.start;
      if (p.el.id !== 'hero') p.inner.style.transform = `translateY(${-clamp(local, 0, p.over)}px)`;
      const deck = decks[p.el.id];
      if (deck) deck.tl.progress(clamp((local - p.over) / (p.deckLen || 1)));
    });
    const id = pages[active].el.id, key = id === 'soft' ? 'skills' : id;
    document.querySelectorAll('[data-nav]').forEach(a => a.classList.toggle('active', a.dataset.nav === key));
  }

  const queue = () => { if (!raf) raf = requestAnimationFrame(render); };

  function init() {
    const main = document.getElementById('site');
    const stage = document.createElement('div'); stage.className = 'stage';
    pages = [...main.querySelectorAll(':scope > section')].map(el => {
      stage.append(el);
      if (el.id === 'hero') return { el, inner: el };
      const inner = document.createElement('div'); inner.className = 'page-in';
      inner.append(...el.childNodes); el.append(inner);
      return { el, inner };
    });
    spacer = document.createElement('div');
    main.append(stage, spacer);
    document.documentElement.classList.add('explore');
    document.documentElement.style.scrollBehavior = 'auto';
    on = true;
    buildDecks();
    addEventListener('scroll', queue, { passive: true });
    document.addEventListener('click', ev => {
      const a = ev.target.closest('a[href^="#"]'); if (!a) return;
      const p = pages.find(q => '#' + q.el.id === a.getAttribute('href')); if (!p) return;
      ev.preventDefault();
      scrollTo({ top: p.start, behavior: 'smooth' });
    });
    refresh();
    addEventListener('load', refresh);
  }
  return { init, refresh };
})();
