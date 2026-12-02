/* ==========================================================================
   Eid Al Etihad 2026 — interactions
   ========================================================================== */
(() => {
  'use strict';

  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fmt = new Intl.NumberFormat('en-US');

  /* ------------------------------------------------------------------
   * Navigation
   * ------------------------------------------------------------------ */
  const nav = $('#nav');
  const onScroll = () => nav && nav.classList.toggle('is-scrolled', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const toggle = $('.nav-toggle');
  const menu = $('#mobile-menu');
  const setMenu = (open) => {
    if (!toggle || !menu) return;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.hidden = !open;
    document.body.classList.toggle('menu-open', open);
    nav && nav.classList.toggle('is-open', open);
  };
  if (toggle && menu) {
    toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
    $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
    window.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
    window.matchMedia('(min-width: 901px)').addEventListener('change', e => { if (e.matches) setMenu(false); });
  }

  // Highlight the section currently in view
  const navLinks = $$('.nav-links a');
  const sections = navLinks.map(a => $(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const navIO = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        navLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id));
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    sections.forEach(s => navIO.observe(s));
  }

  // Back to top
  const toTop = document.createElement('button');
  toTop.className = 'to-top';
  toTop.type = 'button';
  toTop.setAttribute('aria-label', 'Back to top');
  toTop.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  document.body.appendChild(toTop);
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));
  window.addEventListener('scroll', () => toTop.classList.toggle('is-visible', window.scrollY > 600), { passive: true });

  /* ------------------------------------------------------------------
   * Reveal on scroll
   * ------------------------------------------------------------------ */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('in'));
  }

  /* ------------------------------------------------------------------
   * "Today" label + counters
   * ------------------------------------------------------------------ */
  const todayLabel = $('#today-label');
  if (todayLabel) {
    try {
      const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dubai', day: 'numeric', month: 'numeric' }).formatToParts(new Date());
      const d = +parts.find(p => p.type === 'day').value, m = +parts.find(p => p.type === 'month').value;
      todayLabel.textContent = (d === 2 && m === 12) ? 'Today' : 'Commemorating';
    } catch (e) { /* keep default */ }
  }

  const UNION = new Date('1971-12-02T00:00:00+04:00');
  const daysEl = $('#days-of-union');
  if (daysEl) daysEl.dataset.count = String(Math.max(0, Math.floor((Date.now() - UNION.getTime()) / 864e5)));

  const animateCount = (el) => {
    const target = +el.dataset.count || 0;
    if (reduceMotion) { el.textContent = fmt.format(target); return; }
    const dur = 1500, t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt.format(Math.round(target * e));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const counters = $$('[data-count]');
  if ('IntersectionObserver' in window) {
    const cio = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { animateCount(en.target); cio.unobserve(en.target); } });
    }, { threshold: 0.4 });
    counters.forEach(el => cio.observe(el));
  } else counters.forEach(animateCount);

  /* ------------------------------------------------------------------
   * Hero: fireworks canvas + falcon parallax
   * ------------------------------------------------------------------ */
  const hero = $('#top');
  const canvas = $('#fx');

  if (hero && canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    let W = 0, H = 0, stars = [], rockets = [], sparks = [];
    let raf = 0, last = 0, nextLaunch = 600, running = false;
    const PALETTE = ['#ff4d4d', '#ff8a80', '#37d67a', '#9df5c2', '#ffffff', '#fff4c7', '#ffd166', '#f1d27b'];

    const makeStars = () => {
      const n = Math.min(240, Math.floor(W * H / 8000));
      stars = Array.from({ length: n }, () => ({
        x: Math.random() * W, y: Math.random() * H * 0.62,
        r: Math.random() * 1.1 + 0.25, p: Math.random() * Math.PI * 2, s: 0.5 + Math.random() * 1.6
      }));
    };
    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = hero.clientWidth; H = hero.clientHeight;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      makeStars();
      if (reduceMotion) drawStatic();
    };

    const drawStatic = () => {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#fff';
      stars.forEach(s => { ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill(); });
      ctx.globalAlpha = 1;
    };

    const explode = (x, y, big = false) => {
      const n = big ? 150 : 95;
      const a0 = PALETTE[(Math.random() * PALETTE.length) | 0];
      const a1 = PALETTE[(Math.random() * PALETTE.length) | 0];
      const power = big ? 9 : 6.5;
      for (let i = 0; i < n; i++) {
        const ang = (i / n) * Math.PI * 2 + Math.random() * 0.25;
        const sp = (0.35 + Math.random() * 0.65) * power;
        sparks.push({ x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: 1, decay: 0.011 + Math.random() * 0.012, c: i % 6 === 0 ? a1 : a0, r: Math.random() * 1.5 + 0.9 });
      }
    };
    const launch = (x) => {
      const rx = x === undefined ? W * (0.12 + Math.random() * 0.76) : x;
      rockets.push({ x: rx, y: H + 8, vy: -(9.5 + Math.random() * 3), ty: H * (0.1 + Math.random() * 0.3) });
    };

    const frame = (t) => {
      raf = requestAnimationFrame(frame);
      const dt = last ? Math.min(2.5, (t - last) / 16.67) : 1;
      last = t;
      ctx.clearRect(0, 0, W, H);

      // Stars
      ctx.fillStyle = '#fff';
      for (const s of stars) {
        s.p += 0.025 * dt * s.s;
        ctx.globalAlpha = 0.3 + 0.4 * (0.5 + 0.5 * Math.sin(s.p));
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Automatic launches
      nextLaunch -= dt * 16.67;
      if (nextLaunch <= 0) { launch(); nextLaunch = 1900 + Math.random() * 2300; }

      // Rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.y += r.vy * dt; r.vy += 0.07 * dt;
        ctx.globalAlpha = 0.9; ctx.fillStyle = '#fff3c4';
        ctx.beginPath(); ctx.arc(r.x, r.y, 1.7, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 0.3; ctx.fillRect(r.x - 0.6, r.y, 1.2, 16 * dt);
        if (r.y <= r.ty || r.vy >= -1.2) { rockets.splice(i, 1); explode(r.x, r.y); }
      }
      ctx.globalAlpha = 1;

      // Sparks
      ctx.globalCompositeOperation = 'lighter';
      const fr = Math.pow(0.975, dt);
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.x += p.vx * dt; p.y += p.vy * dt;
        p.vy += 0.045 * dt; p.vx *= fr; p.vy *= fr;
        p.life -= p.decay * dt;
        if (p.life <= 0) { sparks.splice(i, 1); continue; }
        ctx.globalAlpha = Math.min(1, p.life * 1.2);
        ctx.fillStyle = p.c;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * p.life + 0.35, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    };

    const start = () => { if (running) return; running = true; last = 0; raf = requestAnimationFrame(frame); };
    const stop  = () => { if (!running) return; running = false; cancelAnimationFrame(raf); };

    resize();
    window.addEventListener('resize', resize);

    if (reduceMotion) {
      drawStatic();
    } else {
      new IntersectionObserver(([en]) => { en.isIntersecting ? start() : stop(); }, { threshold: 0 }).observe(hero);
      document.addEventListener('visibilitychange', () => { document.hidden ? stop() : (hero.getBoundingClientRect().bottom > 0 && start()); });

      hero.addEventListener('click', (e) => {
        if (e.target.closest('a, button')) return;
        const rect = hero.getBoundingClientRect();
        const x = e.clientX - rect.left, y = e.clientY - rect.top;
        explode(x, y, true);
        setTimeout(() => explode(x + (Math.random() - 0.5) * 160, y + (Math.random() - 0.5) * 60), 200);
      });
      const celebrate = $('#celebrate-btn');
      if (celebrate) celebrate.addEventListener('click', () => {
        for (let i = 0; i < 6; i++) setTimeout(() => launch(W * (0.15 + Math.random() * 0.7)), i * 170);
      });

      // Gentle parallax on the falcon
      const falcon = $('.hero-falcon');
      if (falcon && window.matchMedia('(hover: hover)').matches) {
        hero.addEventListener('pointermove', (e) => {
          const r = hero.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - 0.5;
          const y = (e.clientY - r.top) / r.height - 0.5;
          falcon.style.setProperty('--px', (x * 22).toFixed(1) + 'px');
          falcon.style.setProperty('--py', (y * 16).toFixed(1) + 'px');
        });
      }
    }
  }

  /* ------------------------------------------------------------------
   * Emirates explorer
   * ------------------------------------------------------------------ */
  const EMIRATES = [
    { en: 'Abu Dhabi', ar: 'أبوظبي', img: 'assets/img/em-abudhabi.jpg', alt: 'Sheikh Zayed Grand Mosque in Abu Dhabi at golden hour',
      tag: 'Capital of the UAE · Joined 1971', capital: 'Abu Dhabi City', landmark: 'Sheikh Zayed Grand Mosque',
      desc: 'The largest emirate and the seat of the federal capital, Abu Dhabi holds most of the country\u2019s land — and the vision that built it, from the white domes of the Grand Mosque to the islands of the Corniche.',
      fact: 'Sheikh Zayed Grand Mosque has 82 domes and room for more than 40,000 worshippers.' },
    { en: 'Dubai', ar: 'دبي', img: 'assets/img/em-dubai.jpg', alt: 'Downtown Dubai skyline with the Burj Khalifa at dusk',
      tag: 'Joined 1971', capital: 'Dubai City', landmark: 'Burj Khalifa',
      desc: 'The commercial engine of the union. A pearl-diving creek town became a global city of record-breaking towers, ports and an airline that carries the UAE\u2019s name across the world.',
      fact: 'The Burj Khalifa stands 828 metres tall — the world\u2019s tallest building since 2010.' },
    { en: 'Sharjah', ar: 'الشارقة', img: 'assets/img/em-sharjah.jpg', alt: 'The golden dome of the Museum of Islamic Civilization on the Sharjah corniche at sunset',
      tag: 'Joined 1971 · UNESCO Arab Cultural Capital 1998', capital: 'Sharjah City', landmark: 'Museum of Islamic Civilization',
      desc: 'The cultural heart of the Emirates. Museums, book fairs and a restored heritage quarter earned Sharjah the titles of UNESCO Arab Cultural Capital and World Book Capital — and its east-coast enclaves face the Gulf of Oman.',
      fact: 'Sharjah is the only emirate with coastline on both the Arabian Gulf and the Gulf of Oman.' },
    { en: 'Ajman', ar: 'عجمان', img: 'assets/img/em-ajman.jpg', alt: 'The historic fort of Ajman at golden hour',
      tag: 'Joined 1971', capital: 'Ajman City', landmark: 'Ajman Museum (the old fort)',
      desc: 'Small in size, big in shipbuilding. Ajman\u2019s yards still build wooden dhows by hand, while its eighteenth-century fort — once the ruler\u2019s residence — now tells the emirate\u2019s story as a museum.',
      fact: 'The smallest emirate by area, at roughly 259 km².' },
    { en: 'Umm Al Quwain', ar: 'أم القيوين', img: 'assets/img/em-uaq.jpg', alt: 'Flamingos wading in the mangrove lagoon of Al Sinniyah Island at sunrise',
      tag: 'Joined 1971', capital: 'Umm Al Quwain City', landmark: 'Al Sinniyah Island',
      desc: 'Quiet and coastal. Mangrove-fringed islands, a lagoon loved by kitesurfers and some of the oldest archaeological sites in the Emirates — Umm Al Quwain moves at its own gentle pace.',
      fact: 'The least populous emirate — and a haven for migratory birds on the Al Sinniyah islands.' },
    { en: 'Ras Al Khaimah', ar: 'رأس الخيمة', img: 'assets/img/em-rak.jpg', alt: 'A mountain road winding through the Hajar Mountains at Jebel Jais at sunrise',
      tag: 'Joined 10 February 1972', capital: 'Ras Al Khaimah City', landmark: 'Jebel Jais',
      desc: 'The northern emirate of mountains. Jebel Jais, the UAE\u2019s highest peak, draws climbers and zipliners, while terraced date farms and a historic port town look out over the Gulf.',
      fact: 'Jebel Jais rises 1,934 metres — and snow has fallen on its slopes more than once.' },
    { en: 'Fujairah', ar: 'الفجيرة', img: 'assets/img/em-fujairah.jpg', alt: 'The ancient Al Badiyah Mosque in Fujairah with the Hajar mountains behind',
      tag: 'Joined 1971', capital: 'Fujairah City', landmark: 'Al Badiyah Mosque',
      desc: 'The only emirate that lies entirely on the east coast, with the Hajar Mountains at its back and the Gulf of Oman at its feet — home to the country\u2019s oldest mosque and some of its best diving.',
      fact: 'Al Badiyah Mosque, built around 1446, is the oldest known mosque in the UAE.' }
  ];

  const emTabs = $$('.em-tab');
  const emPanel = $('#em-panel');
  if (emTabs.length && emPanel) {
    const img = $('#em-img'), progress = $('#em-progress'), count = $('#em-count');
    const els = { tag: $('#em-tag'), en: $('#em-name-en'), ar: $('#em-name-ar'), desc: $('#em-desc'), capital: $('#em-capital'), landmark: $('#em-landmark'), fact: $('#em-fact') };
    EMIRATES.forEach(e => { const i = new Image(); i.src = e.img; });

    let idx = 0, timer = null, auto = !reduceMotion;
    const DURATION = 6500;

    const restartProgress = () => {
      emPanel.classList.toggle('is-auto', auto);
      if (!auto || !progress) return;
      progress.style.animation = 'none';
      void progress.offsetWidth;
      progress.style.animation = '';
    };
    const render = (i) => {
      const e = EMIRATES[i];
      emTabs.forEach((t, k) => { const on = k === i; t.classList.toggle('is-active', on); t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
      emPanel.setAttribute('aria-labelledby', 'em-tab-' + i);
      if (img) { img.classList.add('is-fading'); setTimeout(() => { img.src = e.img; img.alt = e.alt; img.classList.remove('is-fading'); }, reduceMotion ? 0 : 180); }
      els.en.textContent = e.en; els.ar.textContent = e.ar; els.tag.textContent = e.tag; els.desc.textContent = e.desc;
      els.capital.textContent = e.capital; els.landmark.textContent = e.landmark; els.fact.textContent = e.fact;
      count.textContent = String(i + 1).padStart(2, '0') + ' / ' + String(EMIRATES.length).padStart(2, '0');
      restartProgress();
    };
    const schedule = () => { clearTimeout(timer); if (!auto) return; timer = setTimeout(() => { idx = (idx + 1) % EMIRATES.length; render(idx); schedule(); }, DURATION); };
    const select = (i, manual) => { idx = (i + EMIRATES.length) % EMIRATES.length; if (manual) { auto = false; clearTimeout(timer); } render(idx); schedule(); };

    emTabs.forEach(t => {
      t.addEventListener('click', () => select(+t.dataset.i, true));
      t.addEventListener('keydown', (e) => {
        const k = emTabs.indexOf(t);
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); const n = emTabs[(k + 1) % emTabs.length]; n.focus(); select(+n.dataset.i, true); }
        if (e.key === 'ArrowUp'   || e.key === 'ArrowLeft')  { e.preventDefault(); const n = emTabs[(k - 1 + emTabs.length) % emTabs.length]; n.focus(); select(+n.dataset.i, true); }
      });
    });
    $('#em-next')?.addEventListener('click', () => select(idx + 1, true));
    $('#em-prev')?.addEventListener('click', () => select(idx - 1, true));

    let hoverPaused = false;
    emPanel.addEventListener('mouseenter', () => { if (!auto) return; hoverPaused = true; clearTimeout(timer); emPanel.classList.add('is-paused'); });
    emPanel.addEventListener('mouseleave', () => { if (!auto || !hoverPaused) return; hoverPaused = false; emPanel.classList.remove('is-paused'); restartProgress(); schedule(); });

    render(0); schedule();
  }

  /* ------------------------------------------------------------------
   * Facts carousel
   * ------------------------------------------------------------------ */
  const FACTS = [
    'The UAE flag was designed in 1971 by Abdullah Mohammed Al Maainah — he was just nineteen years old.',
    'The Union House in Dubai, where the declaration was signed on 2 December 1971, now sits at the heart of the Etihad Museum.',
    'Sheikh Zayed Grand Mosque has 82 domes, more than a thousand columns, and room for over 40,000 worshippers.',
    'The Arabian Oryx was extinct in the wild by 1972. Captive breeding in the Gulf brought it back — the first species ever saved from that fate.',
    'The dirham arrived in 1973, replacing the Bahraini dinar in Abu Dhabi and the Qatar–Dubai riyal in the other emirates.',
    'Falconry, a living human heritage, is on UNESCO\u2019s Intangible Cultural Heritage list \u2014 inscribed for the UAE in 2021.',
    'The ghaf tree can live for more than a century and survive years of drought — which is why it is the UAE\u2019s national tree.',
    'Al Badiyah Mosque in Fujairah, built around 1446, is the oldest known mosque in the country.',
    'Jebel Jais in Ras Al Khaimah rises 1,934 metres above sea level — and snow has fallen on its slopes more than once.',
    'Harees — wheat and meat cooked for hours until silky — joined UNESCO’s heritage list in 2023, nominated by the UAE.',
    'Almost nine in ten residents of the UAE were born abroad — National Day is celebrated in hundreds of languages.',
    'Al Ayyala, the dance of rows of men with bamboo sticks seen at every National Day parade, has been on UNESCO’s list since 2014.'
  ];
  const factText = $('#fact-text'), factCount = $('#fact-count');
  if (factText && factCount) {
    let fi = 0, ftimer = null, fbusy = false;
    const show = (i, animate = true) => {
      fi = (i + FACTS.length) % FACTS.length;
      const apply = () => { factText.textContent = FACTS[fi]; factCount.textContent = (fi + 1) + ' / ' + FACTS.length; factText.classList.remove('is-out'); fbusy = false; };
      if (!animate || reduceMotion) { apply(); return; }
      fbusy = true; factText.classList.add('is-out'); setTimeout(apply, 320);
    };
    const scheduleFacts = () => { clearTimeout(ftimer); if (reduceMotion) return; ftimer = setTimeout(() => { show(fi + 1); scheduleFacts(); }, 7500); };
    $('#fact-next')?.addEventListener('click', () => { show(fi + 1); scheduleFacts(); });
    $('#fact-prev')?.addEventListener('click', () => { show(fi - 1); scheduleFacts(); });
    const card = $('.fact-card');
    card?.addEventListener('mouseenter', () => clearTimeout(ftimer));
    card?.addEventListener('mouseleave', scheduleFacts);
    scheduleFacts();
  }

  /* ------------------------------------------------------------------
   * Founding Father — quotes carousel
   * ------------------------------------------------------------------ */
  const quoteSlides = $$('.quote-slide');
  const dotsWrap = $('#q-dots');
  if (quoteSlides.length && dotsWrap) {
    let qi = 0, qtimer = null;
    quoteSlides.forEach((_, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-label', 'Quote ' + (i + 1) + ' of ' + quoteSlides.length);
      b.addEventListener('click', () => { showQuote(i); scheduleQuotes(); });
      dotsWrap.appendChild(b);
    });
    const dots = $$('button', dotsWrap);
    const showQuote = (i) => {
      qi = (i + quoteSlides.length) % quoteSlides.length;
      quoteSlides.forEach((s, k) => s.classList.toggle('is-active', k === qi));
      dots.forEach((d, k) => d.classList.toggle('is-active', k === qi));
    };
    const scheduleQuotes = () => {
      clearTimeout(qtimer);
      if (reduceMotion) return;
      qtimer = setTimeout(() => { showQuote(qi + 1); scheduleQuotes(); }, 8500);
    };
    $('#q-next')?.addEventListener('click', () => { showQuote(qi + 1); scheduleQuotes(); });
    $('#q-prev')?.addEventListener('click', () => { showQuote(qi - 1); scheduleQuotes(); });
    const quotesWrap = $('#quotes');
    if (quotesWrap) {
      quotesWrap.addEventListener('mouseenter', () => clearTimeout(qtimer));
      quotesWrap.addEventListener('mouseleave', scheduleQuotes);
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(([en]) => { en.isIntersecting ? scheduleQuotes() : clearTimeout(qtimer); }, { threshold: 0.3 }).observe(quotesWrap);
      }
    }
    showQuote(0);
  }

  /* ------------------------------------------------------------------
   * The Union Quiz
   * ------------------------------------------------------------------ */
  const QUIZ = [
    { q: 'On what date was the United Arab Emirates founded?',
      a: ['2 December 1971', '18 July 1971', '10 February 1972', '1 January 1971'], c: 0,
      why: 'The constitution was signed at the Union House in Dubai on 2 December 1971 — the day we celebrate every year.' },
    { q: 'Which emirate joined the federation in February 1972, completing the seven?',
      a: ['Fujairah', 'Ras Al Khaimah', 'Ajman', 'Umm Al Quwain'], c: 1,
      why: 'Ras Al Khaimah joined on 10 February 1972, two months after the other six.' },
    { q: 'Where was the Union Pledge signed in July 1971?',
      a: ['Dubai', 'Abu Dhabi', 'Al Ain', 'Sharjah'], c: 2,
      why: 'The rulers of six emirates signed the Union Pledge in Al Ain on 18 July 1971.' },
    { q: 'What is the national animal of the UAE?',
      a: ['The falcon', 'The camel', 'The Arabian oryx', 'The sand gazelle'], c: 2,
      why: 'The Arabian oryx — Al Maha — is the national animal. The falcon is the national bird.' },
    { q: 'Which emirate has coastline on both the Arabian Gulf and the Gulf of Oman?',
      a: ['Dubai', 'Fujairah', 'Sharjah', 'Ajman'], c: 2,
      why: 'Sharjah\u2019s east-coast enclaves — Khor Fakkan, Kalba and Dibba Al Hisn — face the Gulf of Oman.' },
    { q: 'What does the national anthem\u2019s title, \u201cIshy Bilady\u201d, mean?',
      a: ['Land of peace', 'Long live my nation', 'My home is the desert', 'One people, one flag'], c: 1,
      why: '\u201cIshy Bilady\u201d means \u201cLong Live My Nation\u201d.' },
    { q: 'Which is the highest peak in the UAE?',
      a: ['Jebel Hafeet', 'Jebel Yibir', 'Jebel Jais', 'Jebel Hatta'], c: 2,
      why: 'Jebel Jais in Ras Al Khaimah rises 1,934 metres — Jebel Hafeet, by comparison, is about 1,240 m.' }
  ];
  const quizBody = $('#quiz-body'), quizResult = $('#quiz-result');
  if (quizBody && quizResult && $('#quiz-q') && $('#quiz-options')) {
    const qEl = $('#quiz-q'), optsEl = $('#quiz-options'), fbEl = $('#quiz-feedback'), nextBtn = $('#quiz-next'), stepEl = $('#quiz-step'), barEl = $('#quiz-bar-fill');
    const KEYS = 'ABCD';
    let qIndex = 0, score = 0, answered = false, current = null;

    const renderQ = () => {
      answered = false;
      const item = QUIZ[qIndex];
      const order = item.a.map((text, i) => ({ text, correct: i === item.c }));
      for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
      current = order;
      stepEl.textContent = 'Question ' + (qIndex + 1) + ' of ' + QUIZ.length;
      barEl.style.width = (qIndex / QUIZ.length * 100) + '%';
      qEl.textContent = item.q;
      fbEl.innerHTML = '';
      nextBtn.disabled = true;
      nextBtn.textContent = qIndex === QUIZ.length - 1 ? 'See my result' : 'Next question';
      optsEl.innerHTML = '';
      order.forEach((o, i) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'quiz-opt';
        const k = document.createElement('span'); k.className = 'k'; k.textContent = KEYS[i];
        const t = document.createElement('span'); t.textContent = o.text;
        b.append(k, t);
        b.addEventListener('click', () => answer(i));
        optsEl.appendChild(b);
      });
    };
    const answer = (i) => {
      if (answered) return;
      answered = true;
      const btns = $$('.quiz-opt', optsEl);
      btns.forEach((b, k) => { b.disabled = true; if (current[k].correct) b.classList.add('is-correct'); });
      const correct = current[i].correct;
      if (!correct) btns[i].classList.add('is-wrong'); else score++;
      fbEl.innerHTML = (correct ? '<b>Correct!</b> ' : '<b>Not quite.</b> ') + QUIZ[qIndex].why;
      barEl.style.width = ((qIndex + 1) / QUIZ.length * 100) + '%';
      nextBtn.disabled = false;
    };
    const showResult = () => {
      quizBody.hidden = true; quizResult.hidden = false;
      $('#quiz-score-n').textContent = String(score);
      const n = QUIZ.length;
      const v = score === n ? { t: 'Perfect union!', ar: 'ممتاز!', p: 'Seven out of seven — you could teach the story yourself. Eid Etihad Saeed!' }
        : score >= 5 ? { t: 'A true child of the union', ar: '', p: 'A proud score. The timeline above holds the rest of the story.' }
        : score >= 3 ? { t: 'Not bad at all', ar: '', p: 'You know the landmarks — now go back and read the timeline once more.' }
        : { t: 'Time for a refresher', ar: '', p: 'Scroll up to the story of 1971 — it is worth the read, and the fireworks are worth the wait.' };
      const verdict = $('#quiz-verdict');
      verdict.textContent = v.t;
      if (v.ar) { const s = document.createElement('span'); s.setAttribute('lang', 'ar'); s.setAttribute('dir', 'rtl'); s.textContent = v.ar; verdict.appendChild(s); }
      $('#quiz-result-text').textContent = v.p;
    };
    nextBtn.addEventListener('click', () => {
      if (!answered) return;
      if (qIndex < QUIZ.length - 1) { qIndex++; renderQ(); } else showResult();
    });
    $('#quiz-restart')?.addEventListener('click', () => {
      qIndex = 0; score = 0; quizResult.hidden = true; quizBody.hidden = false; renderQ();
    });
    renderQ();
  }

  /* ------------------------------------------------------------------
   * Greeting card generator (canvas)
   * ------------------------------------------------------------------ */
  const gCanvas = $('#g-canvas');
  if (gCanvas && gCanvas.getContext) {
    const GW = 1200, GH = 675;
    const ctx = gCanvas.getContext('2d');
    const MESSAGES = [
      { ar: 'عيد اتحاد سعيد',           en: 'Wishing you and your family a blessed Eid Al Etihad.' },
      { ar: 'خمس وخمسون عاماً من الاتحاد', en: '55 years of unity, pride and progress. Happy National Day!' },
      { ar: 'دام الاتحاد',               en: 'May the union endure — Eid Etihad Saeed to you and yours.' }
    ];
    const TPL = {
      midnight: { bg: ['#070b16', '#111a30'], fg: '#f6efe0', gold: '#e3c468', sub: 'rgba(255,255,255,.74)', pattern: 'rgba(212,175,55,.13)', frame: 'rgba(212,175,55,.45)' },
      union:    { bg: ['#fbf8f1', '#ede4cf'], fg: '#111a30', gold: '#8a6a12', sub: 'rgba(17,26,48,.72)',   pattern: 'rgba(11,18,34,.07)',   frame: 'rgba(11,18,34,.25)' },
      dunes:    { bg: ['#f3d98b', '#d08f3c'], fg: '#2b1a05', gold: '#5a3a0a', sub: 'rgba(43,26,5,.75)',     pattern: 'rgba(255,255,255,.22)',frame: 'rgba(43,26,5,.3)' }
    };
    const state = { tpl: 'midnight', to: '', from: '', msg: 0 };
    const form = $('#g-form');
    const nameInput = $('#g-name'), fromInput = $('#g-from');
    const note = $('#g-note');
    let noteTimer = null;
    const flash = (text) => { if (!note) return; clearTimeout(noteTimer); note.textContent = text; note.classList.add('is-flash'); noteTimer = setTimeout(() => { note.classList.remove('is-flash'); note.textContent = '1200 × 675 px · perfect for WhatsApp, Instagram or a story'; }, 2200); };

    const star = (cx, cy, r) => {
      ctx.save(); ctx.translate(cx, cy);
      ctx.beginPath();
      ctx.rect(-r * 0.7, -r * 0.7, r * 1.4, r * 1.4);
      ctx.rotate(Math.PI / 4);
      ctx.rect(-r * 0.7, -r * 0.7, r * 1.4, r * 1.4);
      ctx.stroke();
      ctx.restore();
    };
    const flag = (x, y, w, h) => {
      const red = w * 0.25, sh = h / 3;
      ctx.fillStyle = '#00732f'; ctx.fillRect(x, y, w, sh);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y + sh, w, sh);
      ctx.fillStyle = '#000000'; ctx.fillRect(x, y + sh * 2, w, sh);
      ctx.fillStyle = '#ff0000'; ctx.fillRect(x, y, red, h);
    };
    const wrap = (text, maxWidth) => {
      const words = text.split(' '), lines = []; let line = '';
      for (const w of words) {
        const test = line ? line + ' ' + w : w;
        if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = w; } else line = test;
      }
      if (line) lines.push(line);
      return lines;
    };
    const setSpacing = (px) => { try { ctx.letterSpacing = px + 'px'; } catch (e) { /* unsupported */ } };

    const draw = () => {
      const t = TPL[state.tpl], m = MESSAGES[state.msg];
      const to = state.to.trim(), from = state.from.trim();

      // Background
      const g = ctx.createLinearGradient(0, 0, GW, GH);
      g.addColorStop(0, t.bg[0]); g.addColorStop(1, t.bg[1]);
      ctx.fillStyle = g; ctx.fillRect(0, 0, GW, GH);

      if (state.tpl === 'midnight') {
        const rg = ctx.createRadialGradient(GW / 2, GH * 0.42, 50, GW / 2, GH * 0.42, 700);
        rg.addColorStop(0, 'rgba(212,175,55,.16)'); rg.addColorStop(1, 'rgba(212,175,55,0)');
        ctx.fillStyle = rg; ctx.fillRect(0, 0, GW, GH);
      }
      if (state.tpl === 'dunes') {
        const dune = (yBase, amp, color) => {
          ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, GH);
          ctx.bezierCurveTo(GW * 0.25, yBase - amp, GW * 0.45, yBase + amp * 0.4, GW * 0.62, yBase - amp * 0.2);
          ctx.bezierCurveTo(GW * 0.8, yBase - amp * 0.9, GW * 0.9, yBase + amp * 0.3, GW, yBase - amp * 0.3);
          ctx.lineTo(GW, GH); ctx.closePath(); ctx.fill();
        };
        dune(GH - 120, 70, 'rgba(120,70,20,.18)');
        dune(GH - 70, 50, 'rgba(120,70,20,.26)');
      }

      // Geometric lattice
      ctx.strokeStyle = t.pattern; ctx.lineWidth = 1.2;
      const step = 112;
      for (let y = -step; y < GH + step; y += step) {
        const off = ((y / step) % 2 === 0) ? 0 : step / 2;
        for (let x = -step; x < GW + step; x += step) star(x + off, y, 52);
      }

      // Frame + accents
      if (state.tpl === 'midnight') {
        ctx.strokeStyle = t.frame; ctx.lineWidth = 1.5;
        ctx.strokeRect(28, 28, GW - 56, GH - 56);
      }
      if (state.tpl === 'union') {
        flag(0, 0, 56, GH);
      }

      // Small flag top-left
      flag(72, 72, 96, 48);

      // Header
      ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ctx.fillStyle = t.gold; ctx.font = '700 22px Manrope, sans-serif'; setSpacing(5);
      ctx.fillText('2 DECEMBER 2026', GW - 72, 96);
      setSpacing(0);

      // Headline (Arabic)
      ctx.textAlign = 'center';
      ctx.fillStyle = t.fg; ctx.font = '700 104px Amiri, "Noto Naskh Arabic", serif';
      ctx.direction = 'rtl';
      ctx.fillText(m.ar, GW / 2, 236);
      ctx.direction = 'ltr';

      // Sub-headline
      ctx.fillStyle = t.gold; ctx.font = 'italic 500 58px "Cormorant Garamond", Georgia, serif';
      ctx.fillText('55th UAE National Day', GW / 2, 340);

      // Rule
      ctx.strokeStyle = t.frame; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(GW / 2 - 60, 388); ctx.lineTo(GW / 2 + 60, 388); ctx.stroke();

      // Message
      ctx.fillStyle = t.sub; ctx.font = '400 30px Manrope, sans-serif';
      const lines = wrap(m.en, 900);
      let y = 440 - (lines.length - 1) * 20;
      lines.forEach(l => { ctx.fillText(l, GW / 2, y); y += 42; });

      // To / From
      let by = 572;
      if (to) { ctx.fillStyle = t.fg; ctx.font = '600 32px Manrope, sans-serif'; ctx.fillText('To ' + to, GW / 2, by); by += 46; }
      else if (!from) { ctx.fillStyle = t.sub; ctx.font = '400 26px Manrope, sans-serif'; ctx.fillText('United Arab Emirates  ·  دولة الإمارات العربية المتحدة', GW / 2, by); by += 40; }
      if (from) { ctx.fillStyle = t.gold; ctx.font = 'italic 500 36px "Cormorant Garamond", Georgia, serif'; ctx.fillText('With love, ' + from, GW / 2, by); }

      // Footer tag
      ctx.textAlign = 'left'; ctx.fillStyle = t.sub; ctx.font = '600 18px Manrope, sans-serif'; setSpacing(2);
      ctx.fillText('#EIDALETIHAD  ·  #UAENATIONALDAY', 72, GH - 72);
      setSpacing(0);
      ctx.textAlign = 'right';
      ctx.fillText('1971 — 2026', GW - 72, GH - 72);
      ctx.textAlign = 'center';
    };

    const redraw = () => { draw(); };
    draw();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(redraw);
    // Make sure canvas text uses the web fonts once they are available
    if (document.fonts && document.fonts.load) {
      Promise.all([
        document.fonts.load('700 104px Amiri', 'عيد'),
        document.fonts.load('italic 500 58px "Cormorant Garamond"', '55th'),
        document.fonts.load('600 32px Manrope', 'To')
      ]).then(redraw).catch(() => {});
    }

    form?.addEventListener('change', (e) => {
      const t = e.target;
      if (t.name === 'tpl') state.tpl = t.value;
      if (t.name === 'msg') state.msg = +t.value;
      redraw();
    });
    nameInput?.addEventListener('input', () => { state.to = nameInput.value; redraw(); });
    fromInput?.addEventListener('input', () => { state.from = fromInput.value; redraw(); });
    form?.addEventListener('submit', (e) => e.preventDefault());

    const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const fileName = () => 'eid-al-etihad-2026' + (state.to.trim() ? '-to-' + slug(state.to) : '') + '.png';
    const messageText = () => {
      const m = MESSAGES[state.msg];
      let s = m.ar + ' — ' + m.en + ' Happy 55th UAE National Day! 🇦🇪';
      if (state.to.trim()) s = 'To ' + state.to.trim() + ': ' + s;
      if (state.from.trim()) s += ' — ' + state.from.trim();
      return s;
    };
    const canvasBlob = () => new Promise(res => gCanvas.toBlob(b => res(b), 'image/png'));
    const copyText = async (text) => {
      try { await navigator.clipboard.writeText(text); return true; }
      catch (e) {
        const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        let ok = false; try { ok = document.execCommand('copy'); } catch (_) {}
        ta.remove(); return ok;
      }
    };

    $('#g-download')?.addEventListener('click', async () => {
      const blob = await canvasBlob();
      if (!blob) { flash('Sorry — your browser could not export the image.'); return; }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = fileName(); document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      flash('Saved — check your downloads. Eid Etihad Saeed!');
    });
    $('#g-copy')?.addEventListener('click', async () => {
      const ok = await copyText(messageText());
      flash(ok ? 'Message copied to your clipboard.' : 'Could not copy — please select the text manually.');
    });
    $('#g-share')?.addEventListener('click', async () => {
      const text = messageText();
      try {
        const blob = await canvasBlob();
        const file = blob ? new File([blob], fileName(), { type: 'image/png' }) : null;
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: 'Eid Al Etihad 2026', text });
          return;
        }
        if (navigator.share) { await navigator.share({ title: 'Eid Al Etihad 2026', text, url: location.href }); return; }
      } catch (e) {
        if (e && e.name === 'AbortError') return;
      }
      const ok = await copyText(text + ' ' + location.href);
      flash(ok ? 'Sharing is not available here — link and message copied instead.' : 'Sharing is not available in this browser.');
    });
  }

  /* ------------------------------------------------------------------
   * Flag: respect reduced motion (pause SMIL animation)
   * ------------------------------------------------------------------ */
  const flagSvg = $('.flag');
  if (flagSvg && reduceMotion && flagSvg.pauseAnimations) flagSvg.pauseAnimations();
})();
