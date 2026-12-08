/* Bhathvik Sri · Portfolio V1 · main.js
   GSAP 3.15 (+ScrollTrigger, SplitText, DrawSVG), no build step. */
(() => {
  'use strict';

  const CFG = window.PORTFOLIO_CONFIG || {};
  const SIG = window.SIG_V4;
  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const NS = 'http://www.w3.org/2000/svg';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* storage blocked: fine */ } }
  };

  /* V6: phones get the flat mobile site (html.m is set in index.html). Desktop keeps V5. */
  const isMobile = root.classList.contains('m');
  const mobileMQ = matchMedia('(max-width:760px),(max-height:500px) and (pointer:coarse)');
  mobileMQ.addEventListener?.('change', e => { if (e.matches !== isMobile) location.reload(); });

  if (!window.gsap) { document.body.classList.remove('is-loading'); $('#intro')?.remove(); return; }
  gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin);

  /* ---------- social links from config ---------- */
  $$('[data-social]').forEach(a => { const u = CFG[a.dataset.social]; if (u) a.href = u; });

  /* ---------- cinematic light follows the pointer ---------- */
  let lightRaf = 0, lx = 50, ly = 30;
  addEventListener('pointermove', e => {
    lx = (e.clientX / innerWidth) * 100; ly = (e.clientY / innerHeight) * 100;
    if (!lightRaf) lightRaf = requestAnimationFrame(() => {
      root.style.setProperty('--mx', lx + '%'); root.style.setProperty('--my', ly + '%'); lightRaf = 0;
    });
  }, { passive: true });

  /* ---------- helpers ---------- */
  function fitText(el, targetW) {
    el.style.fontSize = '100px';
    const r = document.createRange(); r.selectNodeContents(el);
    const w = r.getBoundingClientRect().width;
    if (w) el.style.fontSize = (100 * targetW / w) + 'px';
  }
  function el(tag, attrs = {}, kids = []) {
    const n = tag in { defs: 1, svg: 1, path: 1, g: 1, mask: 1, circle: 1, use: 1 } ? document.createElementNS(NS, tag) : document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'text') n.textContent = v; else if (k === 'class') n.setAttribute('class', v); else n.setAttribute(k, v);
    }
    kids.forEach(c => n.append(c));
    return n;
  }

  /* ==========================================================
     SIGNATURE: traced from the notebook page (js/sig-v4.js)
     1) bottom stroke  2) top-to-bottom stroke  3) the name is written
     ========================================================== */
  const SD = Object.fromEntries(SIG.strokes.map(s => [s.id, s.d]));
  function buildSignature(svg) {
    const mask = el('mask', { id: 'pen', maskUnits: 'userSpaceOnUse', x: -20, y: -20, width: 710, height: 370 },
      SIG.strokes.map(s => el('path', { class: 'wipe', 'data-id': s.id, d: s.d, stroke: '#fff', 'stroke-width': (s.id === 'base' || s.id === 'slash') ? 8 : 11, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none' })));
    svg.append(el('defs', {}, [mask]),
      el('path', { class: 'glow g1', d: SD.base }), el('path', { class: 'glow g2', d: SD.slash }),
      el('g', { class: 'letters', mask: 'url(#pen)' }, [el('path', { class: 'ink', d: SIG.ink, 'fill-rule': 'evenodd' })]));
  }
  buildSignature($('#sig'));
  const nib = el('circle', { class: 'nib', r: 5, cx: -50, cy: -50 });
  $('#sig').append(nib);
  function follow(tl, path, dur, ease, at) {
    const len = path.getTotalLength();
    tl.to(path, { drawSVG: '100%', duration: dur, ease: ease || 'none', onUpdate() {
      const p = path.getPointAtLength(len * this.progress());
      nib.setAttribute('cx', p.x); nib.setAttribute('cy', p.y);
    } }, at);
  }

  /* ==========================================================
     SMOKE (left to right) on the welcome screen
     ========================================================== */
  function createSmoke(canvas) {
    const ctx = canvas.getContext('2d');
    let frameN = 0, w = 0, h = 0, dpr = 1, parts = [], running = false, spawning = false, last = 0, raf = 0, t0 = 0;
    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const rnd = (a, b) => a + Math.random() * (b - a);
    function spawn(n, spread) {
      const band = h * 0.13 + 40;                 // vertical centre of the welcome text
      for (let i = 0; i < n; i++) parts.push({
        x: rnd(-(spread || 160), -20), y: band + rnd(-70, 70), r: rnd(60, 120), grow: rnd(.3, .7),
        vx: rnd(2.2, 5.4), vy: rnd(-.25, .25), life: 0, max: rnd(150, 260), a: rnd(.035, .075), seed: Math.random() * 10
      });
    }
    function frame(ts) {
      if (!running) return;
      const dt = Math.min((ts - last) / 16.7, 2.5) || 1; last = ts;
      ctx.clearRect(0, 0, w, h);
      if (spawning && (frameN++ % 2 === 0)) spawn(1);
      parts = parts.filter(p => p.life < p.max && p.x - p.r < w + 100);
      for (const p of parts) {
        p.life += dt; p.x += p.vx * dt;
        p.y += (p.vy + Math.sin((ts * .0015) + p.seed) * .45 - .06) * dt; p.r += p.grow * dt;
        const k = p.life / p.max, a = p.a * Math.sin(Math.PI * Math.min(k * 1.15, 1));
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        g.addColorStop(0, `rgba(48,48,44,${a})`); g.addColorStop(.6, `rgba(70,70,64,${a * .45})`); g.addColorStop(1, 'rgba(90,90,84,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
      }
      if (!spawning && !parts.length) { running = false; return; }
      raf = requestAnimationFrame(frame);
    }
    return {
      start() { resize(); spawn(14, 900); running = true; spawning = true; last = performance.now(); raf = requestAnimationFrame(frame); },
      stopSpawning() { spawning = false; },
      destroy() { running = false; cancelAnimationFrame(raf); ctx.clearRect(0, 0, w, h); }
    };
  }

  /* ==========================================================
     LIQUID GLASS: refraction map for the nav (Chromium) + fallback
     ========================================================== */
  const isChromium = (() => {
    const ua = navigator.userAgent;
    return /Chrome\/|Chromium\/|Edg\//.test(ua) && !/CriOS|FxiOS|Firefox/.test(ua);
  })();

  function buildDisplacementMap(w, h, bezel) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const cx = c.getContext('2d'), img = cx.createImageData(w, h), d = img.data;
    const r = h / 2, hx = w / 2 - r, hy = h / 2 - r;
    const sd = (x, y) => {                                   // signed distance to the pill (negative inside)
      const qx = Math.abs(x - w / 2) - hx, qy = Math.abs(y - h / 2) - hy;
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
    };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const depth = -sd(x + .5, y + .5), i = (y * w + x) * 4;
      let R = 128, G = 128;
      if (depth > 0 && depth < bezel) {
        const gx = sd(x + 1.5, y + .5) - sd(x - .5, y + .5), gy = sd(x + .5, y + 1.5) - sd(x + .5, y - .5);
        const len = Math.hypot(gx, gy) || 1;
        const nx = -gx / len, ny = -gy / len;               // inward normal
        const t = depth / bezel, m = Math.pow(1 - t, 2.1);  // convex lens profile
        R = 128 + nx * m * 127; G = 128 + ny * m * 127;
      }
      d[i] = R; d[i + 1] = G; d[i + 2] = 128; d[i + 3] = 255;
    }
    cx.putImageData(img, 0, 0);
    return c.toDataURL('image/png');
  }

  function setupGlass() {
    const nav = $('#glass-nav');
    if (!nav || !isChromium || isMobile) return;
    let timer = 0;
    const apply = () => {
      const w = Math.round(nav.offsetWidth), h = Math.round(nav.offsetHeight);
      if (w < 50 || h < 30) return;
      const bezel = Math.round(h * .62), scale = Math.round(h * .66);
      const f = $('#lg-filter');
      f.setAttribute('width', w); f.setAttribute('height', h);
      const im = $('#lg-map'); im.setAttribute('width', w); im.setAttribute('height', h);
      im.setAttribute('href', buildDisplacementMap(w, h, bezel));
      $('#lg-dr').setAttribute('scale', scale); $('#lg-dg').setAttribute('scale', Math.round(scale * .92)); $('#lg-db').setAttribute('scale', Math.round(scale * .84));
      root.classList.add('lg-ready');
    };
    const ro = new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(apply, 120); });
    ro.observe(nav); apply();
  }

  /* ---------- nav zooms as the pointer comes close (dock-style magnify) ---------- */
  function setupNavZoom() {
    const nav = $('#glass-nav');
    if (!nav || reduce || isMobile || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
    const items = $$('.brand, .nav-links a, .soc-btn', nav);
    const setNav = v => gsap.to(nav, { scale: v, duration: .55, ease: 'power3.out', overwrite: 'auto' });
    const setItems = items.map(i => v => gsap.to(i, { scale: v, duration: .35, ease: 'power3.out', overwrite: 'auto' }));
    let cx = 0, cy = 0, base = null;
    const measure = () => {
      const r = nav.getBoundingClientRect();
      base = { l: r.left, r: r.right, t: r.top, b: r.bottom, c: items.map(i => { const q = i.getBoundingClientRect(); return q.left + q.width / 2; }) };
    };
    addEventListener('resize', () => { base = null; });
    addEventListener('pointermove', e => {
      if (!base) measure();
      cx = e.clientX; cy = e.clientY;
      const dx = Math.max(base.l - cx, 0, cx - base.r), dy = Math.max(base.t - cy, 0, cy - base.b);
      const k = 1 - Math.min(Math.hypot(dx, dy) / 220, 1), kk = k * k * (3 - 2 * k);
      setNav(1 + .13 * kk);
      items.forEach((_, n) => setItems[n](1 + .3 * kk * Math.exp(-Math.pow((cx - base.c[n]) / 80, 2))));
      nav.style.setProperty('--nx', ((cx - base.l) / (base.r - base.l) * 100).toFixed(1) + '%');
      nav.style.setProperty('--ny', ((cy - base.t) / (base.b - base.t) * 100).toFixed(1) + '%');
    }, { passive: true });
    document.addEventListener('pointerleave', () => { setNav(1); setItems.forEach(f => f(1)); });
  }

  /* ---------- nav behaviour ---------- */
  function setupNav() {
    const toggle = $('#nav-toggle'), links = $('#nav-links');
    const close = () => { links.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); toggle.setAttribute('aria-label', 'Open menu'); };
    toggle.addEventListener('click', () => {
      const open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open)); toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    links.addEventListener('click', e => { if (e.target.closest('a')) close(); });
    addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    document.addEventListener('click', e => { if (links.classList.contains('open') && !e.target.closest('#glass-nav')) close(); });
  }

  /* V6 mobile: highlight the current section in the menu (plain, no animation) */
  function setupMobileSpy() {
    if (!('IntersectionObserver' in window)) return;
    const map = { soft: 'skills' };
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (!en.isIntersecting) return;
      const key = map[en.target.id] || en.target.id;
      $$('[data-nav]').forEach(a => a.classList.toggle('active', a.dataset.nav === key));
    }), { rootMargin: '-45% 0px -50% 0px' });
    $$('#site > section').forEach(sec => io.observe(sec));
  }

  /* ==========================================================
     3D tilt with glare (pointer devices only)
     ========================================================== */
  function setupTilt(nodes) {
    if (!matchMedia('(hover:hover) and (pointer:fine)').matches || reduce || isMobile) return;
    nodes.forEach(n => {
      const rx = gsap.quickTo(n, 'rotationX', { duration: .5, ease: 'power3' });
      const ry = gsap.quickTo(n, 'rotationY', { duration: .5, ease: 'power3' });
      n.addEventListener('pointermove', e => {
        const b = n.getBoundingClientRect(), px = (e.clientX - b.left) / b.width, py = (e.clientY - b.top) / b.height;
        ry((px - .5) * 14); rx(-(py - .5) * 14);
        n.style.setProperty('--gx', px * 100 + '%'); n.style.setProperty('--gy', py * 100 + '%');
        $('.glare', n)?.style.setProperty('--gx', px * 100 + '%'); $('.glare', n)?.style.setProperty('--gy', py * 100 + '%');
      });
      n.addEventListener('pointerleave', () => { rx(0); ry(0); });
      gsap.set(n, { transformPerspective: 1000 });
    });
  }

  /* ==========================================================
     PROJECTS: cards + detail modal
     ========================================================== */
  function teddyCover() {
    const s = el('svg', { class: 'cover-teddy', viewBox: '0 0 400 500', role: 'img', 'aria-label': 'Illustration of a teddy bear with a chat bubble' });
    s.innerHTML = `
      <g transform="translate(200 270)">
        <ellipse cx="0" cy="170" rx="120" ry="16" fill="#000" opacity=".28"/>
        <circle cx="-84" cy="-96" r="46" fill="#B9793E"/><circle cx="-84" cy="-96" r="24" fill="#E9B987"/>
        <circle cx="84" cy="-96" r="46" fill="#B9793E"/><circle cx="84" cy="-96" r="24" fill="#E9B987"/>
        <ellipse cx="0" cy="100" rx="104" ry="92" fill="#C98745"/>
        <ellipse cx="0" cy="116" rx="62" ry="62" fill="#E9B987"/>
        <circle cx="-86" cy="150" r="34" fill="#B9793E"/><circle cx="86" cy="150" r="34" fill="#B9793E"/>
        <circle cx="0" cy="-30" r="112" fill="#C98745"/>
        <ellipse cx="0" cy="2" rx="52" ry="40" fill="#E9B987"/>
        <circle cx="-38" cy="-40" r="11" fill="#1A1208"/><circle cx="38" cy="-40" r="11" fill="#1A1208"/>
        <circle cx="-34" cy="-44" r="3.6" fill="#fff"/><circle cx="42" cy="-44" r="3.6" fill="#fff"/>
        <ellipse cx="0" cy="-8" rx="15" ry="11" fill="#1A1208"/>
        <path d="M0 3v13M-16 20c9 9 23 9 32 0" fill="none" stroke="#1A1208" stroke-width="4.5" stroke-linecap="round"/>
        <circle cx="-66" cy="-4" r="13" fill="#E86A5C" opacity=".45"/><circle cx="66" cy="-4" r="13" fill="#E86A5C" opacity=".45"/>
      </g>
      <g transform="translate(262 78)">
        <rect x="0" y="0" width="118" height="64" rx="22" fill="#fff" opacity=".96"/>
        <path d="M26 62 14 86l34-24z" fill="#fff" opacity=".96"/>
        <circle cx="34" cy="32" r="7" fill="#1F1F1F"/><circle cx="59" cy="32" r="7" fill="#1F1F1F" opacity=".7"/><circle cx="84" cy="32" r="7" fill="#1F1F1F" opacity=".4"/>
      </g>`;
    return s;
  }

  function renderProjects() {
    const grid = $('#project-grid'); if (!grid || !window.PROJECTS) return;
    window.PROJECTS.forEach((p, i) => {
      const cover = p.cover.type === 'img'
        ? el('img', { class: 'cover', src: p.cover.src, alt: '', loading: 'lazy', width: 1366, height: 768 })
        : teddyCover();
      const b = el('button', { class: 'pcard', type: 'button', 'data-tilt': '', 'data-id': p.id, 'aria-haspopup': 'dialog', 'aria-label': `${p.title}: view project details` }, [
        cover,
        el('span', { class: 'glare', 'aria-hidden': 'true' }),
        ...(p.badge ? [el('span', { class: 'pbadge', text: p.badge })] : []),
        el('span', { class: 'pgo', 'aria-hidden': 'true' }),
        el('span', { class: 'ptitle' }, [
          el('span', { class: 'pnum', text: p.kicker }),
          el('span', { class: 'pname', text: p.title }),
          el('span', { class: 'ptag', text: p.tag })
        ])
      ]);
      const go = $('.pgo', b);
      const svg = el('svg', { class: 'ico', viewBox: '0 0 24 24' }, [el('use', { href: '#i-arrow' })]);
      go.append(svg);
      b.addEventListener('click', () => openProject(p, b));
      grid.append(b);
    });
  }

  const dlg = $('#proj-modal');
  let opener = null;
  function mediaFor(p, d) {
    if (d) return el('img', { src: d.src, alt: d.alt });
    return p.cover.type === 'teddy' ? teddyCover() : el('img', { src: p.cover.src, alt: p.cover.alt });
  }
  function openProject(p, from) {
    opener = from;
    $('#pm-kicker').textContent = p.kicker + ' / Details';
    $('#pm-title').textContent = p.title;
    $('#pm-tag').textContent = p.tag;

    const main = $('#pm-main'), thumbs = $('#pm-thumbs');
    main.replaceChildren(); thumbs.replaceChildren();
    const demos = p.demos || [];
    main.append(mediaFor(p, demos[0]));
    if (demos.length > 1) {
      const cap = el('p', { class: 'pm-cap', text: demos[0].caption });
      demos.forEach((d, i) => {
        const t = el('button', { class: 'pm-thumb', type: 'button', 'aria-pressed': String(i === 0), 'aria-label': `Show picture: ${d.caption}` }, [el('img', { src: d.src, alt: '' })]);
        t.addEventListener('click', () => {
          main.replaceChildren(mediaFor(p, d)); cap.textContent = d.caption;
          $$('.pm-thumb', thumbs).forEach(x => x.setAttribute('aria-pressed', String(x === t)));
        });
        thumbs.append(t);
      });
      thumbs.append(cap);
    } else if (demos.length === 1) {
      thumbs.append(el('p', { class: 'pm-cap', text: demos[0].caption }));
    } else {
      thumbs.append(el('p', { class: 'pm-cap', text: 'Illustrated cover' }));
    }

    const secs = $('#pm-sections'); secs.replaceChildren();
    p.sections.forEach(s => {
      const box = el('div', { class: 'pm-sec' }, [el('h4', { text: s.h })]);
      if (s.p) box.append(el('p', { text: s.p }));
      if (s.list) box.append(el('ul', {}, s.list.map(t => el('li', { text: t }))));
      if (s.chips) box.append(el('ul', { class: 'chips' }, s.chips.map(t => el('li', { class: 'chip', text: t }))));
      secs.append(box);
    });

    const act = $('#pm-actions'); act.replaceChildren();
    (p.links || []).forEach(l => {
      const a = el('a', { class: 'btn', href: l.href, target: '_blank', rel: 'noopener' });
      a.append(el('svg', { class: 'ico fill', viewBox: '0 0 24 24' }, [el('use', { href: '#i-github' })]), document.createTextNode(l.label));
      act.append(a);
    });

    document.body.classList.add('modal-open');
    dlg.showModal();
    $('.pm-body', dlg).scrollTop = 0; $('.pm-media', dlg).scrollTop = 0;
    if (!reduce) {
      gsap.fromTo('.pm-card', { y: 50, scale: .94, opacity: 0, rotationX: 8, transformPerspective: 1200 }, { y: 0, scale: 1, opacity: 1, rotationX: 0, duration: .7, ease: 'expo.out' });
      gsap.fromTo('.pm-body > *, .pm-sec', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .05, delay: .15, ease: 'power3.out' });
    }
  }
  function closeProject() {
    if (!dlg.open) return;
    if (reduce) return dlg.close();
    gsap.to('.pm-card', { y: 30, scale: .96, opacity: 0, duration: .28, ease: 'power2.in', onComplete: () => dlg.close() });
  }
  $('#pm-close').addEventListener('click', closeProject);
  dlg.addEventListener('click', e => { if (e.target === dlg) closeProject(); });
  dlg.addEventListener('cancel', e => { e.preventDefault(); closeProject(); });
  dlg.addEventListener('close', () => { document.body.classList.remove('modal-open'); opener?.focus({ preventScroll: true }); });

  /* ==========================================================
     INTRO TIMELINE
     ========================================================== */
  function finishIntro() {
    $('#intro')?.remove();
    document.body.classList.remove('is-loading');
    window.Explore.refresh();
  }

  function heroIn(fast) {
    const split = isMobile ? null : SplitText.create('#hero-title .ht', { type: 'chars', charsClass: 'ch' });
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    if (fast) { gsap.set('.nav-wrap', { opacity: 1, y: 0 }); return; }
    tl.fromTo('.hero-inner', { scale: 1.22, transformOrigin: '50% 42%' }, { scale: 1, duration: 1.6, ease: 'power3.out' }, 0)
      .add(() => { if (split) gsap.from(split.chars, { yPercent: 40, opacity: 0, duration: 1.1, stagger: .05 }); else gsap.from('#hero-title .ht', { yPercent: 25, opacity: 0, duration: .9 }); }, .1)
      .fromTo('.hero-cutout', { y: 60, opacity: .0 }, { y: 0, opacity: 1, duration: 1.2 }, 0)
      .from('.hero-sri', { x: 60, opacity: 0, rotate: -14, duration: 1.1 }, .5)
      .from('.hero-meta > *', { y: 24, opacity: 0, stagger: .08, duration: .8 }, .7)
      .fromTo('.nav-wrap', { opacity: 0, y: -40 }, { opacity: 1, y: 0, duration: 1.1 }, .5);
  }

  function runIntro() {
    const smoke = createSmoke($('#smoke'));
    const welcome = SplitText.create('#welcome-text', { type: 'chars', charsClass: 'ch', aria: 'auto' });
    gsap.set('#welcome-stage', { visibility: 'hidden' });
    gsap.set('#sig .glow, .wipe', { drawSVG: '0%', autoAlpha: 0 });
    gsap.set('.wipe', { autoAlpha: 1 });
    gsap.set('.hero-inner', { opacity: 0 });
    gsap.set('.nav-wrap', { opacity: 0 });

    let done = false;
    const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' } });

    const end = () => {
      if (done) return; done = true;
      tl.kill(); smoke.destroy();
      gsap.killTweensOf('.hero-inner, .nav-wrap');
      gsap.set('.hero-inner', { opacity: 1, scale: 1, clearProps: 'transform' });
      finishIntro();
      heroIn(true);
      gsap.to('.nav-wrap', { opacity: 1, y: 0, duration: .6 });
    };
    $('#skip').addEventListener('click', end);

    /* 1) bottom stroke  2) top-to-bottom stroke  3) write the name (same as the notebook) */
    const W_ = id => $(`#sig .wipe[data-id="${id}"]`);
    const slice = (id, glow, dur, at) => {
      tl.set(glow, { autoAlpha: 1 }, at);
      follow(tl, W_(id), dur, 'power2.inOut', at);
      tl.to(glow, { drawSVG: '100%', duration: dur, ease: 'power2.inOut' }, '<')
        .fromTo('#sig', { x: -7, y: 4 }, { x: 0, y: 0, duration: .35, ease: 'elastic.out(1.4,.25)', immediateRender: false })
        .to(glow, { opacity: 0, duration: .45 }, '<');
    };
    slice('base', '#sig .g1', .8, .3);
    slice('slash', '#sig .g2', .55, '+=.25');
    tl.addLabel('name', '+=.2');
    SIG.strokes.slice(2).forEach(st => {
      const w = W_(st.id), len = w.getTotalLength();
      follow(tl, w, Math.max(.1, len / 900), 'none');
    });
    tl.set(nib, { autoAlpha: 0 });
    tl.add(() => { $('#sig .letters').removeAttribute('mask'); })

      /* 4) sign flies from centre to bottom right while the picture arrives */
      .set('#welcome-stage', { visibility: 'visible' }, '+=.5')
      .add('move')
      .to('#sig', {
        x: () => { const a = $('#sig').getBoundingClientRect(), b = $('#welcome-sig').getBoundingClientRect(); return b.left + b.width / 2 - (a.left + a.width / 2); },
        y: () => { const a = $('#sig').getBoundingClientRect(), b = $('#welcome-sig').getBoundingClientRect(); return b.top + b.height / 2 - (a.top + a.height / 2); },
        scale: () => $('#welcome-sig').offsetWidth / $('#sig').getBoundingClientRect().width,
        duration: 1.4, ease: 'power3.inOut' }, 'move')
      .fromTo('.intro-cutout', { yPercent: 14, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.3, ease: 'power3.out', onStart: () => smoke.start() }, 'move+=.2')
      .fromTo(welcome.chars, { opacity: 0, x: -90, filter: 'blur(20px)' }, { opacity: 1, x: 0, filter: 'blur(0px)', duration: 1.1, stagger: .045 }, 'move+=.5')
      .add(() => smoke.stopSpawning(), '+=.3')

      /* 5) zoom through into the hero */
      .to('#welcome-stage', { scale: 7, duration: 1.35, ease: 'power3.in', transformOrigin: '50% 38%' }, '+=.7')
      .to('#sign-stage', { opacity: 0, duration: .4 }, '<')
      .to('#welcome-stage', { opacity: 0, duration: .5 }, '<+=.85')
      .to('#intro', { opacity: 0, duration: .5, ease: 'none' }, '<')
      .fromTo('.hero-inner', { opacity: 0 }, { opacity: 1, duration: .6, ease: 'none' }, '<')
      .add(() => { done = true; smoke.destroy(); finishIntro(); heroIn(false); });
  }

  /* ---------- boot ---------- */
  function boot() {
    const hero = $('#hero-title .ht');
    // full-screen name: fit the width, then stretch to the screen height
    const fit = () => {
      if (isMobile) {                       // flat: one line, exact phone width, no stretching
        const w = root.clientWidth - 32;
        hero.style.transform = 'none';
        fitText(hero, w);
        root.style.setProperty('--nfs', hero.style.fontSize);
        const fb = $('#finale-bg'); fitText(fb, w);
        root.style.setProperty('--ifs', fb.style.fontSize);
        return;
      }
      // measure with the pages flat, otherwise 3D depth distorts the text size
      const secs = $$('#site section'), saved = secs.map(x => x.style.transform);
      secs.forEach(x => { x.style.transform = 'none'; });
      hero.style.transform = 'none';
      fitText(hero, innerWidth * .96);
      const k = Math.max(1, Math.min(3.4, innerHeight * .72 / (hero.offsetHeight || 1)));
      hero.style.transform = `scaleY(${k})`;
      fitText($('#finale-bg'), innerWidth * .98);
      secs.forEach((x, i) => { x.style.transform = saved[i]; });
    };
    fit();
    window.fitName = fit;
    let rt = 0; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { fit(); window.Explore.refresh(); }, 150); });

    renderProjects();
    setupGlass();
    setupNavZoom();
    setupNav();
    if (isMobile) {
      setupMobileSpy();
      const hint = $('.hint'); if (hint) hint.textContent = 'Tap a project to view its details';
    } else if (!reduce) window.Explore.init();
    setupTilt($$('[data-tilt]'));

    if (reduce) {
      $('#intro')?.remove(); document.body.classList.remove('is-loading'); gsap.set('.nav-wrap', { opacity: 1, y: 0 });
    } else {
      runIntro();
    }
  }

  const ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  Promise.race([ready, new Promise(r => setTimeout(r, 1800))]).then(() => {
    document.fonts?.load?.('100px Anton'); // ensure display face is in before fitting
    boot();
    // fonts may arrive a touch later: re-fit once
    document.fonts?.ready?.then(() => { window.fitName?.(); window.Explore.refresh(); });
  });
})();
