/* BeautyOblivion — lightweight homepage interactions */
(() => {
  'use strict';
  const header = document.querySelector('.site-header');
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');
  const searchButton = document.querySelector('.search-toggle');
  const searchPanel = document.querySelector('#wallpaper-search');
  const searchInput = document.querySelector('#wallpaper-search-input');
  const searchClose = document.querySelector('.search-close');
  const searchStatus = document.querySelector('#search-status');
  const progress = document.querySelector('.scroll-progress span');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mobile navigation
  const setMenu = (open) => {
    if (!menuButton || !nav) return;
    nav.classList.toggle('is-open', open);
    header?.classList.toggle('menu-open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
  };
  menuButton?.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('click', (event) => {
    if (header?.classList.contains('menu-open') && !header.contains(event.target)) setMenu(false);
  });

  // Search panel and live filtering of homepage category and featured cards
  const searchable = [...document.querySelectorAll('.category-card, .wallpaper-card')];
  let noResults = document.querySelector('.search-no-results');
  if (!noResults && document.querySelector('.category-grid')) {
    noResults = document.createElement('p');
    noResults.className = 'search-no-results';
    noResults.textContent = 'No wallpapers found. Try another keyword or category.';
    noResults.hidden = true;
    document.querySelector('.category-grid').append(noResults);
  }
  const setSearch = (open) => {
    if (!searchPanel || !searchButton) return;
    searchPanel.hidden = !open;
    searchButton.setAttribute('aria-expanded', String(open));
    searchButton.setAttribute('aria-label', open ? 'Close wallpaper search' : 'Open wallpaper search');
    if (open) {
      setMenu(false);
      window.setTimeout(() => searchInput?.focus(), 30);
    } else if (searchInput) {
      searchInput.value = '';
      filterCards('');
    }
  };
  const filterCards = (value) => {
    const query = value.trim().toLowerCase();
    let matches = 0;
    searchable.forEach(card => {
      const text = `${card.innerText} ${card.querySelector('img')?.alt || ''} ${card.getAttribute('href') || ''}`.toLowerCase();
      const match = !query || text.includes(query);
      card.classList.toggle('search-hidden', !match);
      card.classList.toggle('search-match', Boolean(query && match));
      if (match) matches++;
    });
    if (noResults) noResults.hidden = !(query && matches === 0);
    if (searchStatus) searchStatus.textContent = query ? `${matches} result${matches === 1 ? '' : 's'} across categories and featured wallpapers.` : 'Search categories and featured wallpapers.';
  };
  searchButton?.addEventListener('click', () => setSearch(searchPanel?.hidden));
  searchClose?.addEventListener('click', () => setSearch(false));
  searchInput?.addEventListener('input', event => filterCards(event.target.value));

  // Escape closes overlays; Ctrl/Cmd+K opens search.
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      setSearch(false);
      setMenu(false);
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      setSearch(true);
    }
  });

  // Scroll state and progress bar
  let ticking = false;
  const updateScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const percent = max > 0 ? (window.scrollY / max) * 100 : 0;
    if (progress) progress.style.width = `${Math.min(100, Math.max(0, percent))}%`;
    header?.classList.toggle('is-scrolled', window.scrollY > 18);
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(updateScroll);
      ticking = true;
    }
  }, { passive: true });
  updateScroll();

  // Gentle reveal on scroll (disabled when reduced motion is requested)
  const revealTargets = document.querySelectorAll('.section-heading, .category-card, .wallpaper-card, .feature-band, .closing-cta');
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
    revealTargets.forEach((element, index) => {
      element.classList.add('js-reveal');
      element.style.transitionDelay = `${Math.min(index % 5, 4) * 55}ms`;
      revealObserver.observe(element);
    });
  }

  // Keep footer year current.
  const year = document.querySelector('#year');
  if (year) year.textContent = new Date().getFullYear();

  // If a local preview image is missing, keep the card usable and mark it gently.
  document.querySelectorAll('img').forEach(img => {
    img.addEventListener('error', () => {
      img.classList.add('image-missing');
      img.alt = img.alt || 'Wallpaper preview unavailable';
    }, { once: true });
  });
})();
