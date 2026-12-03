/* ==========================================================================
   A&L Technology — Interacciones
   ========================================================================== */

(function () {
  'use strict';

  const doc = document;
  const root = doc.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Año dinámico ---------- */
  const year = doc.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- Cabecera al hacer scroll ---------- */
  const header = doc.getElementById('siteHeader');
  let lastScroll = 0;

  function onScroll() {
    const y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('is-scrolled', y > 10);
    lastScroll = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Menú móvil ---------- */
  const menu = doc.getElementById('mobileMenu');
  const menuBtn = doc.querySelector('.menu-btn');
  const closeBtn = doc.querySelector('.mobile-close');

  function setMenu(open) {
    if (!menu || !menuBtn) return;
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    doc.body.classList.toggle('menu-open', open);
    if (open) {
      if (closeBtn) closeBtn.focus();
      const firstLink = menu.querySelector('.mobile-nav a');
      if (firstLink) firstLink.focus();
    } else {
      menuBtn.focus();
    }
  }

  if (menuBtn) {
    menuBtn.addEventListener('click', function () {
      setMenu(menu.hidden);
    });
  }
  if (closeBtn) {
    closeBtn.addEventListener('click', function () {
      setMenu(false);
    });
  }
  if (menu) {
    menu.querySelectorAll('a[href]').forEach(function (link) {
      link.addEventListener('click', function () {
        setMenu(false);
      });
    });
  }

  doc.addEventListener('keydown', function (e) {
    if (!menu || menu.hidden) return;
    if (e.key === 'Escape') {
      setMenu(false);
      return;
    }
    if (e.key === 'Tab') {
      const focusables = Array.prototype.slice.call(
        menu.querySelectorAll('a[href], button:not([disabled])')
      );
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && doc.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && doc.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  window.addEventListener('resize', function () {
    if (window.innerWidth > 1020 && menu && !menu.hidden) setMenu(false);
  });

  /* ---------- Revelado al entrar en pantalla ---------- */
  const revealItems = Array.prototype.slice.call(doc.querySelectorAll('.reveal'));

  if ('IntersectionObserver' in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
    );
    revealItems.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealItems.forEach(function (el) {
      el.classList.add('is-in');
    });
  }

  /* ---------- Catálogo: filtros y "ver más" ---------- */
  const catalog = doc.getElementById('catalogo');
  const grid = doc.getElementById('productGrid');
  const filterButtons = Array.prototype.slice.call(doc.querySelectorAll('.filter'));
  const countEl = doc.getElementById('filterCount');
  const showMoreBtn = doc.getElementById('showMore');
  const products = grid
    ? Array.prototype.slice.call(grid.querySelectorAll('.product'))
    : [];
  const total = products.length;
  let expanded = false;
  let activeFilter = 'all';

  if (catalog && grid && filterButtons.length) {
    catalog.classList.add('is-collapsed');

    function updateCatalog() {
      let visible = 0;

      products.forEach(function (product) {
        const cats = (product.getAttribute('data-cat') || '').split(/\s+/);
        const matches = activeFilter === 'all' || cats.indexOf(activeFilter) !== -1;
        const isExtra = product.classList.contains('is-extra');
        const hiddenByCollapse = activeFilter === 'all' && !expanded && isExtra;
        const show = matches && !hiddenByCollapse;

        product.classList.toggle('is-hidden', !show);
        if (show) visible += 1;
      });

      if (countEl) countEl.textContent = String(visible);

      if (showMoreBtn) {
        if (activeFilter === 'all' && !expanded) {
          showMoreBtn.hidden = false;
        } else {
          showMoreBtn.hidden = true;
        }
      }
    }

    filterButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeFilter = btn.getAttribute('data-filter') || 'all';
        filterButtons.forEach(function (other) {
          const active = other === btn;
          other.classList.toggle('is-active', active);
          other.setAttribute('aria-pressed', String(active));
        });
        updateCatalog();
      });
    });

    if (showMoreBtn) {
      showMoreBtn.addEventListener('click', function () {
        expanded = true;
        catalog.classList.remove('is-collapsed');
        updateCatalog();
        showMoreBtn.hidden = true;
      });
    }

    /* Enlaces de escenario -> filtro del catálogo */
    doc.querySelectorAll('[data-filter-link]').forEach(function (link) {
      link.addEventListener('click', function () {
        const target = link.getAttribute('data-filter-link');
        const btn = filterButtons.find(function (b) {
          return b.getAttribute('data-filter') === target;
        });
        if (btn) btn.click();
      });
    });

    updateCatalog();
  }

  /* ---------- Acordeón: una pregunta a la vez ---------- */
  const details = Array.prototype.slice.call(doc.querySelectorAll('.faq-list details'));
  details.forEach(function (item) {
    item.addEventListener('toggle', function () {
      if (!item.open) return;
      details.forEach(function (other) {
        if (other !== item) other.open = false;
      });
    });
  });

  /* ---------- Parallax suave de la portada ---------- */
  const coverArt = doc.querySelector('.cover-art');
  if (coverArt && !reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    let raf = null;

    coverArt.addEventListener('pointermove', function (e) {
      if (raf) return;
      raf = window.requestAnimationFrame(function () {
        const rect = coverArt.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        coverArt.style.setProperty('--px', px.toFixed(3));
        coverArt.style.setProperty('--py', py.toFixed(3));
        raf = null;
      });
    });

    coverArt.addEventListener('pointerleave', function () {
      coverArt.style.setProperty('--px', '0');
      coverArt.style.setProperty('--py', '0');
    });
  }

  /* ---------- Año / estado inicial ---------- */
  if (root.classList.contains('js')) {
    doc.body.classList.add('is-ready');
  }
})();
