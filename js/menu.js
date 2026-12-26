/**
 * Digital Menu, Category Filters, Live Search, Special Offers
 * and Swipeable Bottom-Sheet / Modal Detail Viewer
 */
window.MenuModule = (function () {
  let state = {
    data: null,
    activeCategory: 'all',
    searchQuery: '',
    currentDish: null,
    galleryIndex: 0
  };

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatINR(amount) {
    if (amount === null || amount === undefined || amount === '') return '';
    return `₹${Number(amount).toLocaleString('en-IN')}`;
  }

  function isOfferActive(item) {
    if (!item || !item.offer || !item.offer.active) return false;
    const today = new Date().toISOString().slice(0, 10);
    if (item.offer.startDate && today < item.offer.startDate) return false;
    if (item.offer.endDate && today > item.offer.endDate) return false;
    return true;
  }

  function getBadgeClass(label) {
    const l = String(label || '').toLowerCase();
    if (l.includes('bestseller')) return 'label-bestseller';
    if (l.includes('chef')) return 'label-chef';
    if (l.includes('spicy')) return 'label-spicy';
    return '';
  }

  function getValidCategories(categories, items) {
    const sorted = [...(categories || [])].sort((a, b) => (a.order || 99) - (b.order || 99));
    return sorted.filter(cat => {
      if (cat.id === 'all') return true;
      if (cat.id === 'offers') return items.some(isOfferActive);
      return items.some(item => item.category === cat.id);
    });
  }

  function renderCategories() {
    const bar = document.getElementById('categoryBar');
    if (!bar) return;

    const validCats = getValidCategories(state.data.categories, state.data.items);
    if (!validCats.some(c => c.id === state.activeCategory)) {
      state.activeCategory = 'all';
    }

    bar.innerHTML = validCats.map(cat => {
      const isActive = cat.id === state.activeCategory;
      const cls = ['cat-chip'];
      if (cat.highlight || cat.id === 'offers') cls.push('is-highlight');
      if (isActive) cls.push('is-active');
      return `<button type="button" role="tab" aria-selected="${isActive}" class="${cls.join(' ')}" data-cat="${escapeHtml(cat.id)}">${escapeHtml(cat.name)}</button>`;
    }).join('');

    bar.querySelectorAll('.cat-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        state.activeCategory = btn.dataset.cat;
        renderCategories();
        renderItems();
        btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      });
    });
  }

  function getFilteredItems() {
    const q = state.searchQuery.trim().toLowerCase();
    return (state.data.items || []).filter(item => {
      const matchesCat =
        state.activeCategory === 'all' ||
        (state.activeCategory === 'offers' ? isOfferActive(item) : item.category === state.activeCategory);

      if (!matchesCat) return false;
      if (!q) return true;

      const haystack = [
        item.name,
        item.description,
        item.category,
        (item.ingredients || []).join(' '),
        (item.accompaniments || []).join(' '),
        (item.badges || []).join(' ')
      ].join(' ').toLowerCase();

      return haystack.includes(q);
    });
  }

  function renderOffersBanner() {
    const banner = document.getElementById('offersBanner');
    if (!banner) return;
    const activeOffers = (state.data.items || []).filter(isOfferActive);
    const shouldShow = activeOffers.length > 0 && state.activeCategory === 'all' && !state.searchQuery.trim();
    banner.hidden = !shouldShow;
    if (shouldShow) {
      const title = document.getElementById('offersBannerTitle');
      if (title) {
        title.textContent = `${activeOffers.length} active offer${activeOffers.length > 1 ? 's' : ''} on Kathiyawadi favourites`;
      }
    }
  }

  function renderItems() {
    const grid = document.getElementById('menuGrid');
    const empty = document.getElementById('menuEmptyState');
    const countEl = document.getElementById('menuCountText');
    if (!grid) return;

    renderOffersBanner();
    const items = getFilteredItems();

    if (countEl) {
      const catObj = (state.data.categories || []).find(c => c.id === state.activeCategory);
      const label = state.activeCategory === 'all' ? 'dishes' : `${catObj ? catObj.name : ''} dishes`.trim();
      countEl.textContent = `Showing ${items.length} ${label}`;
    }

    if (items.length === 0) {
      grid.innerHTML = '';
      if (empty) empty.hidden = false;
      return;
    }

    if (empty) empty.hidden = true;

    grid.innerHTML = items.map(item => {
      const thumb = (item.images && item.images[0]) ? item.images[0] : 'assets/images/kathiyawadi-thali.webp';
      const hasOffer = isOfferActive(item);
      const badgeHtml = (item.badges || []).slice(0, 2).map(b =>
        `<span class="dish-label ${getBadgeClass(b)}">${escapeHtml(b)}</span>`
      ).join('');
      const soldOut = item.available === false;
      const showStrike = hasOffer && item.originalPrice && Number(item.originalPrice) > Number(item.price);
      const offerBadgeHtml = hasOffer ? '<span class="dish-label label-offer">Special offer</span>' : '';

      return `
        <button type="button" class="food-card${soldOut ? ' is-sold-out' : ''}${hasOffer ? ' has-offer' : ''}" role="listitem" data-dish-id="${escapeHtml(item.id)}" aria-label="View details for ${escapeHtml(item.name)}, ${formatINR(item.price)}">
          <div class="food-thumb-wrap">
            <img class="food-thumb" src="${escapeHtml(thumb)}" alt="${escapeHtml(item.name)}" loading="lazy" width="420" height="315" onerror="this.src='assets/images/kathiyawadi-thali.webp'" />
            ${hasOffer && item.offer.label ? `<span class="thumb-offer-pill">${escapeHtml(item.offer.label.split('•')[0].trim())}</span>` : ''}
          </div>
          <div class="food-content">
            <div>
              <div class="food-top-row">
                <span class="veg-indicator${item.isVeg === false ? ' is-nonveg' : ''}" aria-label="${item.isVeg === false ? 'Non-vegetarian' : 'Vegetarian'}"></span>
                ${offerBadgeHtml}${badgeHtml}
              </div>
              <h3 class="food-name">${escapeHtml(item.name)}</h3>
              <p class="food-desc">${escapeHtml(item.description)}</p>
            </div>
            <div class="food-bottom-row">
              <div class="food-price-group">
                <span class="food-price">${formatINR(item.price)}</span>
                ${showStrike ? `<span class="food-original-price">${formatINR(item.originalPrice)}</span>` : ''}
              </div>
              <div class="food-meta-right">
                ${soldOut ? '<span class="sold-out-pill">Sold Out</span>' : ''}
                ${!soldOut && item.rating ? `<span class="food-rating">★ ${Number(item.rating).toFixed(1)}</span>` : ''}
              </div>
            </div>
          </div>
        </button>
      `;
    }).join('');

    grid.querySelectorAll('.food-card').forEach(card => {
      card.addEventListener('click', () => {
        const dish = state.data.items.find(i => i.id === card.dataset.dishId);
        if (dish) openDishModal(dish);
      });
    });
  }

  /* ---- Gallery Controls ---- */
  function updateGallery(index) {
    const track = document.getElementById('galleryTrack');
    const dots = document.querySelectorAll('.gallery-dot');
    if (!track || !state.currentDish) return;

    const images = state.currentDish.images && state.currentDish.images.length
      ? state.currentDish.images
      : ['assets/images/kathiyawadi-thali.webp'];

    state.galleryIndex = (index + images.length) % images.length;
    track.style.transform = `translateX(-${state.galleryIndex * 100}%)`;
    dots.forEach((d, idx) => d.classList.toggle('is-active', idx === state.galleryIndex));
  }

  /* ---- Dish Detail Modal / Bottom Sheet ---- */
  function openDishModal(dish) {
    state.currentDish = dish;
    state.galleryIndex = 0;

    const modal = document.getElementById('dishModal');
    const track = document.getElementById('galleryTrack');
    const dotsWrap = document.getElementById('galleryDots');
    const prevBtn = document.getElementById('galleryPrev');
    const nextBtn = document.getElementById('galleryNext');
    const offerTag = document.getElementById('modalOfferTag');

    const images = dish.images && dish.images.length ? dish.images : ['assets/images/kathiyawadi-thali.webp'];
    track.innerHTML = images.map(src =>
      `<div class="gallery-slide"><img src="${escapeHtml(src)}" alt="${escapeHtml(dish.name)}" onerror="this.src='assets/images/kathiyawadi-thali.webp'" /></div>`
    ).join('');
    track.style.transform = 'translateX(0)';

    const multi = images.length > 1;
    prevBtn.hidden = !multi;
    nextBtn.hidden = !multi;
    dotsWrap.innerHTML = multi
      ? images.map((_, i) => `<button type="button" class="gallery-dot${i === 0 ? ' is-active' : ''}" data-idx="${i}" aria-label="View photo ${i + 1}"></button>`).join('')
      : '';

    dotsWrap.querySelectorAll('.gallery-dot').forEach(dot => {
      dot.addEventListener('click', () => updateGallery(Number(dot.dataset.idx)));
    });

    const hasOffer = isOfferActive(dish);
    if (hasOffer && dish.offer.label) {
      offerTag.textContent = dish.offer.label;
      offerTag.hidden = false;
    } else {
      offerTag.hidden = true;
    }

    const vegEl = document.getElementById('modalVegIndicator');
    vegEl.classList.toggle('is-nonveg', dish.isVeg === false);
    vegEl.setAttribute('aria-label', dish.isVeg === false ? 'Non-vegetarian' : 'Vegetarian');

    const availEl = document.getElementById('modalAvailability');
    availEl.textContent = dish.available === false ? 'Currently Sold Out' : 'Available Now';
    availEl.classList.toggle('is-sold-out', dish.available === false);

    const badgesEl = document.getElementById('modalBadges');
    badgesEl.innerHTML = (dish.badges || []).map(b =>
      `<span class="dish-label ${getBadgeClass(b)}">${escapeHtml(b)}</span>`
    ).join('');

    document.getElementById('modalDishName').textContent = dish.name;
    document.getElementById('modalPrice').textContent = formatINR(dish.price);

    const origEl = document.getElementById('modalOriginalPrice');
    if (hasOffer && dish.originalPrice && Number(dish.originalPrice) > Number(dish.price)) {
      origEl.textContent = formatINR(dish.originalPrice);
      origEl.hidden = false;
    } else {
      origEl.hidden = true;
    }

    const ratingEl = document.getElementById('modalRating');
    if (dish.rating) {
      const count = dish.reviewCount ? ` (${dish.reviewCount})` : '';
      ratingEl.textContent = `★ ${Number(dish.rating).toFixed(1)}${count}`;
      ratingEl.hidden = false;
    } else {
      ratingEl.hidden = true;
    }

    document.getElementById('modalDescription').textContent = dish.description || '';

    // Portion & Serving meta
    const metaGrid = document.getElementById('modalMetaGrid');
    const metaBoxes = [];
    if (dish.portionSize) {
      metaBoxes.push(`<div class="detail-meta-box"><span class="detail-meta-label">Portion Size</span><span class="detail-meta-value">${escapeHtml(dish.portionSize)}</span></div>`);
    }
    if (dish.servingInfo) {
      metaBoxes.push(`<div class="detail-meta-box"><span class="detail-meta-label">Serving Note</span><span class="detail-meta-value">${escapeHtml(dish.servingInfo)}</span></div>`);
    }
    metaGrid.innerHTML = metaBoxes.join('');

    // Accompaniments / Thali contents
    const accBlock = document.getElementById('modalAccompanimentsBlock');
    const accList = document.getElementById('modalAccompanimentsList');
    if (dish.accompaniments && dish.accompaniments.length) {
      accList.innerHTML = dish.accompaniments.map(a => `<li>${escapeHtml(a)}</li>`).join('');
      accBlock.hidden = false;
    } else {
      accBlock.hidden = true;
    }

    // Ingredients
    const ingBlock = document.getElementById('modalIngredientsBlock');
    const ingList = document.getElementById('modalIngredientsList');
    if (dish.ingredients && dish.ingredients.length) {
      ingList.innerHTML = dish.ingredients.map(i => `<span class="info-chip">${escapeHtml(i)}</span>`).join('');
      ingBlock.hidden = false;
    } else {
      ingBlock.hidden = true;
    }

    // Allergens
    const allBlock = document.getElementById('modalAllergensBlock');
    const allList = document.getElementById('modalAllergensList');
    if (dish.allergens && dish.allergens.length) {
      allList.innerHTML = dish.allergens.map(a => `<span class="info-chip">${escapeHtml(a)}</span>`).join('');
      allBlock.hidden = false;
    } else {
      allBlock.hidden = true;
    }

    const scrollArea = document.getElementById('modalScrollArea');
    if (scrollArea) scrollArea.scrollTop = 0;

    modal.hidden = false;
    requestAnimationFrame(() => modal.classList.add('is-open'));
    document.body.classList.add('modal-open');
    document.getElementById('modalCloseBtn').focus();
  }

  function closeDishModal() {
    const modal = document.getElementById('dishModal');
    if (!modal || modal.hidden) return;
    modal.classList.remove('is-open');
    document.body.classList.remove('modal-open');
    setTimeout(() => { modal.hidden = true; }, 280);
  }

  function bindEvents() {
    const searchInput = document.getElementById('menuSearchInput');
    const clearBtn = document.getElementById('clearSearchBtn');
    const resetBtn = document.getElementById('resetFilterBtn');
    const viewOffersBtn = document.getElementById('viewOffersBtn');
    const searchToggle = document.getElementById('openSearchToggle');
    const searchWrap = document.getElementById('menuSearchWrap');
    const modal = document.getElementById('dishModal');
    const closeBtn = document.getElementById('modalCloseBtn');
    const prevBtn = document.getElementById('galleryPrev');
    const nextBtn = document.getElementById('galleryNext');
    const galleryWrap = document.getElementById('galleryWrap');

    if (searchInput) {
      searchInput.addEventListener('input', () => {
        state.searchQuery = searchInput.value;
        if (clearBtn) clearBtn.hidden = !state.searchQuery;
        renderItems();
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        state.searchQuery = '';
        searchInput.value = '';
        clearBtn.hidden = true;
        searchInput.focus();
        renderItems();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        state.searchQuery = '';
        state.activeCategory = 'all';
        if (searchInput) searchInput.value = '';
        if (clearBtn) clearBtn.hidden = true;
        renderCategories();
        renderItems();
      });
    }

    if (viewOffersBtn) {
      viewOffersBtn.addEventListener('click', () => {
        state.activeCategory = 'offers';
        renderCategories();
        renderItems();
      });
    }

    if (searchToggle && searchWrap && searchInput) {
      searchToggle.addEventListener('click', () => {
        searchInput.focus();
        searchWrap.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    }

    if (closeBtn) closeBtn.addEventListener('click', closeDishModal);
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeDishModal();
      });
    }

    if (prevBtn) prevBtn.addEventListener('click', () => updateGallery(state.galleryIndex - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => updateGallery(state.galleryIndex + 1));

    // Touch swipe on image gallery
    if (galleryWrap) {
      let startX = 0;
      galleryWrap.addEventListener('touchstart', (e) => {
        startX = e.touches[0].clientX;
      }, { passive: true });
      galleryWrap.addEventListener('touchend', (e) => {
        const diff = e.changedTouches[0].clientX - startX;
        if (Math.abs(diff) > 40) {
          updateGallery(diff > 0 ? state.galleryIndex - 1 : state.galleryIndex + 1);
        }
      }, { passive: true });
    }

    // Keyboard accessibility
    document.addEventListener('keydown', (e) => {
      const isModalOpen = modal && !modal.hidden;
      if (e.key === 'Escape' && isModalOpen) {
        closeDishModal();
      } else if (isModalOpen && e.key === 'ArrowRight') {
        updateGallery(state.galleryIndex + 1);
      } else if (isModalOpen && e.key === 'ArrowLeft') {
        updateGallery(state.galleryIndex - 1);
      }
    });
  }

  function init(data) {
    state.data = data;
    renderCategories();
    renderItems();
    bindEvents();
  }

  return { init, closeDishModal };
})();
