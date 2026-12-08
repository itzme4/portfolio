BHATHVIK SRI - PORTFOLIO  (V6)
Open: double-click index.html (offline, no build).

V6 = V5 for desktop + a separate flat mobile site.
- Phones (width <= 760px, or landscape phones) get html.m and css/mobile.css.
- Mobile: normal 2D page, no scroll effects / 3D depth / pinned cards / smooth scroll.
  BHATHVIK fits the screen width on ONE line. Tap-friendly (44px+) buttons, bottom-safe layout.
- Desktop / tablet: exactly the V5 experience.
- Mobile intro (signature) still plays and can be skipped. To remove it on phones,
  call end-of-intro early in js/main.js boot(): replace runIntro() with the reduce branch for isMobile.

Edit: js/config.js (links), js/projects.js (projects), css/mobile.css (mobile only), css/v5.css (desktop look).
