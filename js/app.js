/**
 * Main Application Entry Point
 * Loads restaurant.json (with optional LocalStorage owner-preview override),
 * applies branding & theme tokens, builds primary action buttons, and manages
 * smooth SPA transition between the hero screen and digital menu.
 */
(function () {
  const STORAGE_KEY = 'qr_menu_restaurant_data_v1';

  const ICONS = {
    menu: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h10"></path></svg>',
    instagram: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>',
    star: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>',
    'map-pin': '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>',
    arrow: '<svg class="action-arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7"></path></svg>'
  };

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function applyTheme(theme) {
    if (!theme) return;
    const root = document.documentElement.style;
    if (theme.charcoal) root.setProperty('--bg-charcoal', theme.charcoal);
    if (theme.chilli) root.setProperty('--accent-chilli', theme.chilli);
    if (theme.saffron) root.setProperty('--accent-saffron', theme.saffron);
    if (theme.ivory) {
      root.setProperty('--ink-ivory', theme.ivory);
      root.setProperty('--surface-ivory', theme.ivory);
    }
    if (theme.olive) root.setProperty('--accent-olive', theme.olive);
    if (theme.mutedBrown) root.setProperty('--accent-brown', theme.mutedBrown);
  }

  function openMenuView() {
    const view = document.getElementById('menuView');
    if (!view) return;
    view.classList.add('is-open');
    view.setAttribute('aria-hidden', 'false');
    document.body.classList.add('menu-open');
    const backBtn = document.getElementById('backToHomeBtn');
    if (backBtn) backBtn.focus({ preventScroll: true });
    if (location.hash !== '#menu') {
      history.pushState({ menuOpen: true }, '', '#menu');
    }
  }

  function closeMenuView() {
    const view = document.getElementById('menuView');
    if (!view) return;
    if (window.MenuModule) window.MenuModule.closeDishModal();
    view.classList.remove('is-open');
    view.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('menu-open');
  }

  function getHrefForButton(btn, links) {
    if (!links) return '#';
    if (btn.id === 'instagram') return links.instagram || '#';
    if (btn.id === 'reviews') return links.googleReviews || '#';
    if (btn.id === 'directions') return links.googleMaps || '#';
    return '#';
  }

  function renderBranding(r) {
    document.title = `${r.name} | Digital Menu`;
    const heroBg = document.getElementById('heroBg');
    if (heroBg) heroBg.style.backgroundImage = `url('${r.heroImage || 'assets/images/hero.webp'}')`;

    const logo = document.getElementById('restaurantLogo');
    const menuLogo = document.getElementById('menuLogo');
    if (logo && r.logo) logo.src = r.logo;
    if (menuLogo && r.logo) menuLogo.src = r.logo;

    const localEl = document.getElementById('restaurantLocalName');
    if (localEl) {
      localEl.textContent = r.localName || '';
      localEl.hidden = !r.localName;
    }

    document.getElementById('restaurantName').textContent = r.name || 'Restaurant';
    document.getElementById('restaurantTagline').textContent = r.tagline || '';

    const metaRating = document.getElementById('metaRating');
    if (metaRating && r.rating) {
      metaRating.textContent = `★ ${r.rating}${r.reviewCount ? ` (${r.reviewCount})` : ''}`;
    }
    const reviewSummary = document.getElementById('reviewSummary');
    if (reviewSummary && r.rating) {
      reviewSummary.textContent = `${r.rating} out of 5${r.reviewCount ? ` from ${r.reviewCount} reviews` : ''}`;
    }

    const metaHours = document.getElementById('metaHours');
    if (metaHours && r.hours) {
      metaHours.textContent = r.hours.replace('Mon – Sun: ', '');
    }

    // Menu header & footer
    document.getElementById('menuRestaurantName').textContent = r.name || '';
    document.getElementById('menuCuisineLine').textContent = r.cuisineType || r.city || '';
    document.getElementById('footerAddress').textContent = r.address || '';
    document.getElementById('footerHoursPhone').textContent = [r.hours, r.phone].filter(Boolean).join('  •  ');
    const mapsLink = document.getElementById('footerMapsLink');
    if (mapsLink) mapsLink.href = (r.links && r.links.googleMaps) || '#';

    // Four Primary Action Buttons
    const actionsWrap = document.getElementById('primaryActions');
    if (actionsWrap) {
      const buttons = r.buttons || [];
      actionsWrap.innerHTML = buttons.map((btn, idx) => {
        const isPrimary = btn.style === 'primary' || btn.action === 'openMenu';
        const isLastOdd = !isPrimary && buttons.length % 2 === 0 && idx === buttons.length - 1;
        const iconSvg = ICONS[btn.icon] || ICONS.menu;
        const sub = btn.sublabel ? `<span class="action-sublabel">${escapeHtml(btn.sublabel)}</span>` : '';

        if (isPrimary) {
          return `
            <button type="button" class="action-btn action-btn-primary" id="openMenuBtn">
              <span class="action-icon">${iconSvg}</span>
              <span class="action-text">
                <span class="action-label">${escapeHtml(btn.label)}</span>
                ${sub}
              </span>
              ${ICONS.arrow}
            </button>
          `;
        }

        const href = getHrefForButton(btn, r.links);
        return `
          <a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" class="action-btn action-btn-secondary${isLastOdd ? ' action-btn-wide' : ''}">
            <span class="action-icon">${iconSvg}</span>
            <span class="action-text">
              <span class="action-label">${escapeHtml(btn.label)}</span>
              ${sub}
            </span>
          </a>
        `;
      }).join('');

      const openBtn = document.getElementById('openMenuBtn');
      if (openBtn) openBtn.addEventListener('click', openMenuView);
    }
  }

  async function loadRestaurantData() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (_) {
      // Fallback to restaurant.json
    }

    const res = await fetch('data/restaurant.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error('Unable to load restaurant data');
    return res.json();
  }

  async function bootstrap() {
    try {
      const data = await loadRestaurantData();
      applyTheme(data.restaurant.theme);
      renderBranding(data.restaurant);
      if (window.ReviewsModule) {
        window.ReviewsModule.init(data.reviews, data.restaurant.carouselSpeedSeconds);
      }
      if (window.MenuModule) {
        window.MenuModule.init(data);
      }

      const backBtn = document.getElementById('backToHomeBtn');
      if (backBtn) {
        backBtn.addEventListener('click', () => {
          closeMenuView();
          if (location.hash === '#menu') history.back();
        });
      }

      window.addEventListener('popstate', () => {
        if (location.hash === '#menu') {
          openMenuView();
        } else {
          closeMenuView();
        }
      });

      if (location.hash === '#menu') {
        openMenuView();
      }
    } catch (err) {
      console.error('Failed to initialize QR menu:', err);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})();
