/* ══════════════════════════════════════════════════════════════
   INSIDE FOOTBALL — script.js
   Daniel Martins · Sports Agent
   Vanilla JS, no dependencies. Every effect degrades gracefully:
   without JS the page is fully readable; with reduced motion the
   decorative motion is skipped.
══════════════════════════════════════════════════════════════ */

/* ─── WHATSAPP / INSTAGRAM (kept global: public API of the page) ─── */
const WHATSAPP_NUMBER  = '+5521983969272';
const WHATSAPP_MESSAGE = 'Olá Daniel! Vi seu site e gostaria de conversar sobre representação esportiva.';
const INSTAGRAM_URL    = 'https://www.instagram.com/insidefootball.service';

function whatsappUrl(message = WHATSAPP_MESSAGE) {
  return `https://wa.me/${WHATSAPP_NUMBER.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
}

function abrirWhatsapp(message) {
  window.open(whatsappUrl(typeof message === 'string' ? message : undefined), '_blank', 'noopener,noreferrer');
}

function abrirInstagram() {
  window.open(INSTAGRAM_URL, '_blank', 'noopener,noreferrer');
}

window.abrirWhatsapp  = abrirWhatsapp;
window.abrirInstagram = abrirInstagram;


(() => {
  'use strict';

  const root          = document.documentElement;
  const reduceMotion  = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer   = window.matchMedia('(hover: hover) and (pointer: fine)');
  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ─── INTRO / READY STATE ─────────────────────────────────── */
  function setReady() {
    if (root.classList.contains('is-ready')) return;
    root.classList.add('is-ready');
    startCounters();
  }

  function initIntro() {
    if (!root.classList.contains('intro')) {
      // No intro: start the hero choreography on the next frame
      requestAnimationFrame(() => requestAnimationFrame(setReady));
      return;
    }
    try { sessionStorage.setItem('if-intro', '1'); } catch (e) { /* private mode */ }

    const started = performance.now();
    const MIN = 750;    // let the mark finish drawing
    const MAX = 1800;   // never block the visitor longer than this
    let done = false;

    const finish = () => {
      if (done) return;
      done = true;
      root.classList.add('intro-done');
      setReady();
      setTimeout(() => root.classList.remove('intro'), 1200);
    };
    const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    fontsReady.then(() => setTimeout(finish, Math.max(0, MIN - (performance.now() - started))));
    setTimeout(finish, MAX);
  }

  /* ─── NAVBAR ──────────────────────────────────────────────── */
  const navbar     = $('#navbar');
  const hamburger  = $('#hamburger');
  const navMenu    = $('#nav-menu');
  const navLinks   = $$('.nav-link');
  const indicator  = $('.nav-indicator');
  const mqMobile   = window.matchMedia('(max-width: 980px)');

  function setMenu(open) {
    navMenu.classList.toggle('open', open);
    hamburger.classList.toggle('active', open);
    hamburger.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('menu-open', open);
    if (open) {
      const first = $('.nav-link', navMenu);
      setTimeout(() => first && first.focus({ preventScroll: true }), 350);
    }
  }

  hamburger?.addEventListener('click', () => setMenu(!navMenu.classList.contains('open')));

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && navMenu.classList.contains('open')) {
      setMenu(false);
      hamburger.focus();
    }
    // Keep focus inside the open mobile menu
    if (e.key === 'Tab' && navMenu.classList.contains('open')) {
      const focusables = [hamburger, ...$$('a', navMenu)];
      const first = focusables[0];
      const last  = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  $$('a', navMenu).forEach(link => link.addEventListener('click', () => setMenu(false)));
  mqMobile.addEventListener?.('change', e => { if (!e.matches) setMenu(false); });

  // Sliding pill under the active desktop link
  function moveIndicator(link) {
    if (!indicator || mqMobile.matches) return;
    if (!link) { indicator.style.setProperty('--o', 0); return; }
    const menuBox = navMenu.getBoundingClientRect();
    const box = link.getBoundingClientRect();
    indicator.style.setProperty('--x', `${box.left - menuBox.left}px`);
    indicator.style.setProperty('--w', `${box.width}px`);
    indicator.style.setProperty('--o', 1);
  }

  // Smooth scroll for in-page anchors (native smooth scrolling + reduced-motion aware)
  $$('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const id = anchor.getAttribute('href');
      if (id.length < 2) return;
      const target = document.getElementById(id.slice(1));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
      history.replaceState(null, '', id === '#home' ? location.pathname + location.search : id);
      // Move focus for keyboard / screen-reader users without jumping
      if (target.tabIndex < 0 && !target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    });
  });

  /* Active section tracking (IntersectionObserver instead of scroll math) */
  const sections = $$('main section[id]');
  let activeId = '';
  const sectionObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        activeId = entry.target.id;
        navLinks.forEach(link => {
          const on = link.getAttribute('href') === `#${activeId}`;
          link.classList.toggle('active', on);
          if (on) link.setAttribute('aria-current', 'true'); else link.removeAttribute('aria-current');
        });
        moveIndicator(navLinks.find(l => l.classList.contains('active') && !l.classList.contains('nav-link--cta')));
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => sectionObs.observe(s));

  window.addEventListener('resize', () => moveIndicator(navLinks.find(l => l.classList.contains('active'))), { passive: true });
  document.fonts?.ready.then(() => moveIndicator(navLinks.find(l => l.classList.contains('active'))));

  /* ─── SCROLL-DRIVEN UI (single rAF loop) ──────────────────── */
  const progress   = $('.scroll-progress');
  const floatWa    = $('.float-whatsapp');
  const watermark  = $('.hero__watermark');
  const parallaxEls = $$('[data-parallax]');
  let ticking = false;

  function onScroll() {
    const y   = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    navbar.classList.toggle('scrolled', y > 40);
    progress?.style.setProperty('--progress', max > 0 ? (y / max).toFixed(4) : 0);
    floatWa?.classList.toggle('is-visible', y > window.innerHeight * 0.6);

    if (!reduceMotion.matches) {
      if (watermark && y < window.innerHeight * 1.2) watermark.style.setProperty('--py', `${y * 0.25}px`);
      parallaxEls.forEach(el => {
        const box = el.parentElement.getBoundingClientRect();
        if (box.bottom < 0 || box.top > window.innerHeight) return;
        const speed  = parseFloat(el.dataset.parallax) || 0;
        const center = box.top + box.height / 2 - window.innerHeight / 2;
        el.style.transform = `translate3d(0, ${(center * speed).toFixed(1)}px, 0)`;
      });
    }
    ticking = false;
  }
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* ─── HERO: counters, spotlight, wall tilt ────────────────── */
  const counters = $$('.hstat-n[data-target]');
  counters.forEach(el => { el.textContent = '0'; });

  function startCounters() {
    counters.forEach((el, i) => {
      const target = parseInt(el.dataset.target, 10);
      if (reduceMotion.matches) { el.textContent = target; return; }
      const duration = 1600;
      const delay = 600 + i * 120;
      const ease = t => 1 - Math.pow(1 - t, 4);
      setTimeout(() => {
        const start = performance.now();
        const frame = now => {
          const p = Math.min((now - start) / duration, 1);
          el.textContent = Math.round(ease(p) * target);
          if (p < 1) requestAnimationFrame(frame);
        };
        requestAnimationFrame(frame);
      }, delay);
    });
  }

  const hero = $('.hero');
  const wall = $('.wall');
  if (hero && finePointer.matches && !reduceMotion.matches) {
    let raf = 0;
    hero.addEventListener('pointermove', e => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r  = hero.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        hero.style.setProperty('--sx', `${(px * 100).toFixed(1)}%`);
        hero.style.setProperty('--sy', `${(py * 100).toFixed(1)}%`);
        if (wall) {
          wall.style.setProperty('--tx', `${((px - 0.5) * -24).toFixed(1)}px`);
          wall.style.setProperty('--ty', `${((py - 0.5) * -18).toFixed(1)}px`);
        }
      });
    });
  }

  // Pause the infinite marquees when they are off-screen (saves CPU/battery)
  const loops = $$('.wall__track, .ticker__track, .partners-track');
  const loopObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      entry.target.style.animationPlayState = entry.isIntersecting ? '' : 'paused';
    });
  });
  loops.forEach(el => loopObs.observe(el));

  /* ─── PARTNERS: duplicate logos for a seamless loop ───────── */
  const partnersTrack = $('.partners-track');
  if (partnersTrack) {
    $$('.partner-item', partnersTrack).forEach(item => {
      const clone = item.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      $('img', clone).alt = '';
      partnersTrack.appendChild(clone);
    });
  }

  /* ─── SPLIT HEADINGS (word mask reveal) ───────────────────── */
  function splitWords(el) {
    let w = 0;
    const walk = node => {
      Array.from(node.childNodes).forEach(child => {
        if (child.nodeType === Node.TEXT_NODE) {
          const parts = child.textContent.split(/(\s+)/);
          const frag  = document.createDocumentFragment();
          parts.forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const outer = document.createElement('span');
            const inner = document.createElement('span');
            outer.className = 'split-w';
            inner.textContent = part;
            inner.style.setProperty('--w', w++);
            outer.appendChild(inner);
            frag.appendChild(outer);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === Node.ELEMENT_NODE) {
          walk(child);
        }
      });
    };
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    walk(el);
    // Hide the fragmented spans from assistive tech; the aria-label carries the text
    $$('.split-w', el).forEach(s => s.setAttribute('aria-hidden', 'true'));
  }

  /* ─── SCROLL REVEAL ───────────────────────────────────────── */
  const athleteCards = $$('.athlete-card');
  athleteCards.forEach((card, i) => {
    card.setAttribute('data-reveal', '');
    card.style.setProperty('--i', i % 4);
  });

  const splitEls = $$('[data-split]');
  if (!reduceMotion.matches) splitEls.forEach(splitWords);

  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in');
      revealObs.unobserve(entry.target);
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });

  if (reduceMotion.matches) {
    $$('[data-reveal], [data-split]').forEach(el => el.classList.add('is-in'));
  } else {
    $$('[data-reveal], [data-split]').forEach(el => revealObs.observe(el));
  }

  /* ─── CARD INTERACTIONS: cursor light + 3D tilt ───────────── */
  if (finePointer.matches && !reduceMotion.matches) {
    $$('.svc-card').forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    });

    athleteCards.forEach(card => {
      let raf = 0;
      card.addEventListener('pointermove', e => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          const r  = card.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width;
          const py = (e.clientY - r.top) / r.height;
          const max = card.classList.contains('featured') ? 4 : 7;
          card.style.setProperty('--ry', `${((px - 0.5) * max * 2).toFixed(2)}deg`);
          card.style.setProperty('--rx', `${((0.5 - py) * max * 2).toFixed(2)}deg`);
          card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
          card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
        });
      });
      card.addEventListener('pointerleave', () => {
        cancelAnimationFrame(raf);
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });

    // Magnetic primary buttons
    $$('[data-magnetic]').forEach(btn => {
      btn.addEventListener('pointermove', e => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.18;
        const y = (e.clientY - r.top - r.height / 2) * 0.28;
        btn.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });
  }

  /* ─── ATHLETE FILTER ──────────────────────────────────────── */
  const filterWrap = $('.athletes-filter');
  const filterBtns = $$('.filter-btn');
  const filterPill = $('.filter-pill');
  const status     = $('#filter-status');

  const counts = {
    all:    athleteCards.length,
    senior: athleteCards.filter(c => c.dataset.category === 'senior').length,
    youth:  athleteCards.filter(c => c.dataset.category === 'youth').length,
  };
  $$('[data-count]').forEach(el => { el.textContent = counts[el.dataset.count] ?? ''; });

  function movePill(btn) {
    if (!filterPill || !btn) return;
    filterPill.style.setProperty('--x', `${btn.offsetLeft}px`);
    filterPill.style.setProperty('--w', `${btn.offsetWidth}px`);
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach(b => {
        const on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      movePill(btn);

      let shown = 0;
      athleteCards.forEach(card => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.classList.remove('is-entering');
        if (match) {
          card.classList.remove('hidden');
          card.classList.add('is-in');
          if (!reduceMotion.matches) {
            card.style.setProperty('--d', shown);
            void card.offsetWidth; // restart the entrance animation
            card.classList.add('is-entering');
          }
          shown++;
        } else {
          card.classList.add('hidden');
        }
      });
      if (status) status.textContent = `Showing ${shown} athletes`;
    });
  });

  movePill($('.filter-btn.active'));
  window.addEventListener('resize', () => movePill($('.filter-btn.active')), { passive: true });
  document.fonts?.ready.then(() => movePill($('.filter-btn.active')));
  filterWrap?.addEventListener('transitionend', () => movePill($('.filter-btn.active')), { once: true });

  /* ─── WHATSAPP LINKS (single source of truth for the URL) ─── */
  $$('.js-whatsapp').forEach(link => { link.href = whatsappUrl(); });

  /* ─── CONTACT FORM → WhatsApp ─────────────────────────────── */
  const contactForm = $('#contactForm');

  const validators = {
    name:    v => v.trim().length >= 2 || 'Please enter your name.',
    email:   v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Please enter a valid email.',
    service: v => v !== '' || 'Please select a service.',
    message: v => v.trim().length >= 5 || 'Please write a short message.',
  };

  function validateField(field) {
    const rule = validators[field.name];
    if (!rule) return true;
    const result = rule(field.value);
    const errEl  = document.getElementById(`${field.id}-err`);
    const ok     = result === true;
    field.setAttribute('aria-invalid', String(!ok));
    if (errEl) {
      errEl.textContent = ok ? '' : result;
      if (!ok) field.setAttribute('aria-describedby', errEl.id); else field.removeAttribute('aria-describedby');
    }
    return ok;
  }

  if (contactForm) {
    const fields = $$('input, select, textarea', contactForm);
    fields.forEach(field => {
      field.addEventListener('blur', () => { if (field.value) validateField(field); });
      field.addEventListener('input', () => { if (field.getAttribute('aria-invalid') === 'true') validateField(field); });
    });

    contactForm.addEventListener('submit', e => {
      e.preventDefault();
      const invalid = fields.filter(f => !validateField(f));
      if (invalid.length) { invalid[0].focus(); return; }

      const data     = new FormData(contactForm);
      const select   = contactForm.elements.service;
      const service  = select.options[select.selectedIndex]?.text || '';
      const lines = [
        WHATSAPP_MESSAGE,
        '',
        `Nome: ${data.get('name').trim()}`,
        `E-mail: ${data.get('email').trim()}`,
        data.get('phone').trim() ? `Telefone: ${data.get('phone').trim()}` : null,
        `Serviço: ${service}`,
        '',
        `${data.get('message').trim()}`,
      ].filter(l => l !== null);

      const btn      = contactForm.querySelector('.btn-submit');
      const label    = $('.btn__label', btn);
      const original = label.textContent;
      const statusEl = $('.form-status', contactForm);

      // Open synchronously (inside the click/submit gesture) so mobile browsers don't block it
      const url = whatsappUrl(lines.join('\n'));
      const win = window.open(url, '_blank');
      if (win) win.opener = null; else window.location.href = url;

      btn.disabled = true;
      btn.classList.add('is-success');
      label.textContent = 'Opening WhatsApp…';
      statusEl.textContent = 'Your message was prepared in WhatsApp — just tap send to deliver it to Daniel.';

      setTimeout(() => {
        contactForm.reset();
        fields.forEach(f => { f.removeAttribute('aria-invalid'); f.removeAttribute('aria-describedby'); });
        btn.disabled = false;
        btn.classList.remove('is-success');
        label.textContent = original;
      }, 4000);
    });
  }

  /* ─── BOOT ────────────────────────────────────────────────── */
  initIntro();
})();
