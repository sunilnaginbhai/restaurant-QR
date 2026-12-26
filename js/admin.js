/**
 * Owner Management Dashboard
 */
(function () {
  const STORAGE_KEY = 'qr_menu_restaurant_data_v1';
  const AUTH_KEY = 'qr_menu_admin_authenticated_v1';
  const ADMIN_PHONE = '8401377249';
  const ADMIN_PASSWORD = '12345';
  let data = null;

  function setupAuth() {
    const login = document.getElementById('adminLogin');
    const app = document.getElementById('adminApp');
    const form = document.getElementById('adminLoginForm');
    const error = document.getElementById('loginError');
    const unlock = () => { login.hidden = true; app.hidden = false; };

    if (sessionStorage.getItem(AUTH_KEY) === 'true') unlock();
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const phone = document.getElementById('adminPhone').value.trim();
      const password = document.getElementById('adminPassword').value;
      if (phone === ADMIN_PHONE && password === ADMIN_PASSWORD) {
        sessionStorage.setItem(AUTH_KEY, 'true');
        error.hidden = true;
        form.reset();
        unlock();
        initDashboard();
      } else {
        error.hidden = false;
        document.getElementById('adminPassword').select();
      }
    });
    document.getElementById('adminLogoutBtn').addEventListener('click', () => {
      sessionStorage.removeItem(AUTH_KEY);
      app.hidden = true;
      login.hidden = false;
      document.getElementById('adminPhone').focus();
    });
    return sessionStorage.getItem(AUTH_KEY) === 'true';
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(msg) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => { t.hidden = true; }, 2800);
  }

  function saveLocal() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    document.getElementById('adminRestName').textContent = data.restaurant.name;
  }

  function slugify(str) {
    return String(str || 'item')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || `item-${Date.now()}`;
  }

  /* ---- Branding ---- */
  function fillBrandingForm() {
    const r = data.restaurant;
    document.getElementById('adminRestName').textContent = r.name;
    document.getElementById('bName').value = r.name || '';
    document.getElementById('bLocalName').value = r.localName || '';
    document.getElementById('bTagline').value = r.tagline || '';
    document.getElementById('bAddress').value = r.address || '';
    document.getElementById('bPhone').value = r.phone || '';
    document.getElementById('bHours').value = r.hours || '';
    document.getElementById('bHeroImage').value = r.heroImage || '';
    document.getElementById('bHeroPreview').src = r.heroImage || '';
    document.getElementById('bLogo').value = r.logo || '';
    document.getElementById('bLogoPreview').src = r.logo || '';
    document.getElementById('bInstagram').value = (r.links && r.links.instagram) || '';
    document.getElementById('bReviewsUrl').value = (r.links && r.links.googleReviews) || '';
    document.getElementById('bMapsUrl').value = (r.links && r.links.googleMaps) || '';
    document.getElementById('cCharcoal').value = (r.theme && r.theme.charcoal) || '#191713';
    document.getElementById('cChilli').value = (r.theme && r.theme.chilli) || '#C83224';
    document.getElementById('cSaffron').value = (r.theme && r.theme.saffron) || '#E5A32F';
    document.getElementById('cIvory').value = (r.theme && r.theme.ivory) || '#FFF5E5';
    document.getElementById('cOlive').value = (r.theme && r.theme.olive) || '#59613B';
    document.getElementById('bCarouselSpeed').value = r.carouselSpeedSeconds || 34;
  }

  /* ---- Editor Modal ---- */
  function openModal(title, formHtml, onSubmit) {
    const modal = document.getElementById('editorModal');
    document.getElementById('editorTitle').textContent = title;
    const form = document.getElementById('editorForm');
    form.innerHTML = formHtml;
    form.onsubmit = (e) => {
      e.preventDefault();
      onSubmit(form);
      modal.hidden = true;
    };
    modal.hidden = false;
  }

  /* ---- Menu Items List ---- */
  function renderItemsList() {
    const list = document.getElementById('itemsList');
    document.getElementById('itemCountBadge').textContent = data.items.length;

    list.innerHTML = data.items.map((item, idx) => {
      const thumb = (item.images && item.images[0]) || 'assets/images/kathiyawadi-thali.webp';
      const offerTag = item.offer && item.offer.active ? ' • Offer Active' : '';
      return `
        <div class="list-row">
          <div class="row-main">
            <img src="${escapeHtml(thumb)}" class="row-thumb" alt="" onerror="this.src='assets/images/kathiyawadi-thali.webp'" />
            <div>
              <div class="row-title">${escapeHtml(item.name)} — ₹${item.price}</div>
              <div class="row-meta">${escapeHtml(item.category)} • ${item.available === false ? 'Sold Out' : 'Available'}${offerTag}</div>
            </div>
          </div>
          <div class="item-actions">
            <button type="button" class="btn btn-outline btn-sm" data-move="up" data-idx="${idx}" ${idx === 0 ? 'disabled' : ''}>↑</button>
            <button type="button" class="btn btn-outline btn-sm" data-move="down" data-idx="${idx}" ${idx === data.items.length - 1 ? 'disabled' : ''}>↓</button>
            <button type="button" class="btn btn-outline btn-sm" data-edit-item="${idx}">Edit</button>
            <button type="button" class="btn btn-danger btn-sm" data-del-item="${idx}">Delete</button>
          </div>
        </div>
      `;
    }).join('');

    list.querySelectorAll('[data-move]').forEach(btn => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.idx);
        const dir = btn.dataset.move === 'up' ? -1 : 1;
        const j = i + dir;
        if (j < 0 || j >= data.items.length) return;
        [data.items[i], data.items[j]] = [data.items[j], data.items[i]];
        saveLocal();
        renderItemsList();
      });
    });

    list.querySelectorAll('[data-edit-item]').forEach(btn => {
      btn.addEventListener('click', () => openItemEditor(Number(btn.dataset.editItem)));
    });

    list.querySelectorAll('[data-del-item]').forEach(btn => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.delItem);
        if (confirm(`Delete "${data.items[i].name}"?`)) {
          data.items.splice(i, 1);
          saveLocal();
          renderItemsList();
          showToast('Dish deleted');
        }
      });
    });
  }

  function openItemEditor(index) {
    const isNew = index === null;
    const item = isNew ? {
      id: '',
      name: '',
      category: 'main-course',
      price: 150,
      originalPrice: '',
      isVeg: true,
      available: true,
      rating: 4.5,
      badges: [],
      description: '',
      images: ['assets/images/kathiyawadi-thali.webp'],
      portionSize: '',
      ingredients: [],
      accompaniments: [],
      allergens: [],
      offer: { active: false, label: '', startDate: '', endDate: '' }
    } : data.items[index];

    const catOptions = data.categories
      .filter(c => c.id !== 'all' && c.id !== 'offers')
      .map(c => `<option value="${escapeHtml(c.id)}" ${item.category === c.id ? 'selected' : ''}>${escapeHtml(c.name)}</option>`)
      .join('');

    openModal(isNew ? 'Add New Dish' : `Edit ${item.name}`, `
      <label class="field"><span>Dish Name *</span><input name="name" required value="${escapeHtml(item.name)}" /></label>
      <label class="field"><span>Category</span><select name="category">${catOptions}</select></label>
      <div class="form-grid">
        <label class="field"><span>Price (₹) *</span><input type="number" name="price" required value="${item.price}" /></label>
        <label class="field"><span>Original Price (₹, optional)</span><input type="number" name="originalPrice" value="${item.originalPrice || ''}" /></label>
      </div>
      <label class="field"><span>Short Description</span><textarea name="description" rows="2">${escapeHtml(item.description)}</textarea></label>
      <label class="field"><span>Image Paths (comma-separated)</span><input name="images" value="${escapeHtml((item.images || []).join(', '))}" /></label>
      <label class="field"><span>Portion Size</span><input name="portionSize" value="${escapeHtml(item.portionSize)}" /></label>
      <label class="field"><span>Accompaniments / Thali Contents (comma-separated)</span><textarea name="accompaniments" rows="2">${escapeHtml((item.accompaniments || []).join(', '))}</textarea></label>
      <label class="field"><span>Ingredients (comma-separated)</span><input name="ingredients" value="${escapeHtml((item.ingredients || []).join(', '))}" /></label>
      <label class="field"><span>Badges (e.g. Bestseller, Chef's Special, Spicy)</span><input name="badges" value="${escapeHtml((item.badges || []).join(', '))}" /></label>
      <div class="checkbox-row">
        <label><input type="checkbox" name="isVeg" ${item.isVeg !== false ? 'checked' : ''} /> Vegetarian</label>
        <label><input type="checkbox" name="available" ${item.available !== false ? 'checked' : ''} /> Available</label>
        <label><input type="checkbox" name="offerActive" ${item.offer && item.offer.active ? 'checked' : ''} /> Active Special Offer</label>
      </div>
      <div class="form-grid">
        <label class="field"><span>Offer Label</span><input name="offerLabel" value="${escapeHtml((item.offer && item.offer.label) || '')}" placeholder="e.g. ₹50 Off • Today's Special" /></label>
        <label class="field"><span>Offer End Date (optional)</span><input type="date" name="offerEndDate" value="${escapeHtml((item.offer && item.offer.endDate) || '')}" /></label>
      </div>
      <button type="submit" class="btn btn-primary">${isNew ? 'Add Dish' : 'Save Dish'}</button>
    `, (form) => {
      const fd = new FormData(form);
      const splitList = (key) => String(fd.get(key) || '').split(',').map(s => s.trim()).filter(Boolean);
      const updated = {
        ...item,
        id: item.id || slugify(fd.get('name')),
        name: String(fd.get('name')).trim(),
        category: String(fd.get('category')),
        price: Number(fd.get('price')) || 0,
        originalPrice: fd.get('originalPrice') ? Number(fd.get('originalPrice')) : null,
        description: String(fd.get('description') || '').trim(),
        images: splitList('images').length ? splitList('images') : ['assets/images/kathiyawadi-thali.webp'],
        portionSize: String(fd.get('portionSize') || '').trim(),
        accompaniments: splitList('accompaniments'),
        ingredients: splitList('ingredients'),
        badges: splitList('badges'),
        isVeg: form.elements.isVeg.checked,
        available: form.elements.available.checked,
        offer: {
          active: form.elements.offerActive.checked,
          label: String(fd.get('offerLabel') || '').trim(),
          startDate: (item.offer && item.offer.startDate) || '',
          endDate: String(fd.get('offerEndDate') || '').trim()
        }
      };
      if (isNew) data.items.push(updated);
      else data.items[index] = updated;
      saveLocal();
      renderItemsList();
      showToast(isNew ? 'Dish added' : 'Dish updated');
    });
  }

  /* ---- Categories List ---- */
  function renderCategoriesList() {
    const list = document.getElementById('categoriesList');
    list.innerHTML = data.categories.map((cat, idx) => `
      <div class="list-row">
        <div class="row-main">
          <div>
            <div class="row-title">${escapeHtml(cat.name)} ${cat.highlight ? '(Highlighted)' : ''}</div>
            <div class="row-meta">ID: ${escapeHtml(cat.id)} • Order: ${cat.order}</div>
          </div>
        </div>
        <div class="item-actions">
          <button type="button" class="btn btn-outline btn-sm" data-cat-move="up" data-idx="${idx}" ${idx === 0 ? 'disabled' : ''}>↑</button>
          <button type="button" class="btn btn-outline btn-sm" data-cat-move="down" data-idx="${idx}" ${idx === data.categories.length - 1 ? 'disabled' : ''}>↓</button>
          <button type="button" class="btn btn-outline btn-sm" data-edit-cat="${idx}">Edit</button>
          ${(cat.id !== 'all' && cat.id !== 'offers') ? `<button type="button" class="btn btn-danger btn-sm" data-del-cat="${idx}">Delete</button>` : ''}
        </div>
      </div>
    `).join('');

    list.querySelectorAll('[data-cat-move]').forEach(btn => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.idx);
        const j = i + (btn.dataset.catMove === 'up' ? -1 : 1);
        if (j < 0 || j >= data.categories.length) return;
        [data.categories[i], data.categories[j]] = [data.categories[j], data.categories[i]];
        data.categories.forEach((c, k) => { c.order = k + 1; });
        saveLocal();
        renderCategoriesList();
      });
    });

    list.querySelectorAll('[data-edit-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.editCat);
        const cat = data.categories[i];
        openModal('Edit Category', `
          <label class="field"><span>Category Name *</span><input name="name" required value="${escapeHtml(cat.name)}" /></label>
          <label><input type="checkbox" name="highlight" ${cat.highlight ? 'checked' : ''} /> Highlight with accent colour</label>
          <button type="submit" class="btn btn-primary">Save Category</button>
        `, (form) => {
          cat.name = String(new FormData(form).get('name')).trim();
          cat.highlight = form.elements.highlight.checked;
          saveLocal();
          renderCategoriesList();
          showToast('Category updated');
        });
      });
    });

    list.querySelectorAll('[data-del-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.delCat);
        if (confirm(`Delete category "${data.categories[i].name}"?`)) {
          data.categories.splice(i, 1);
          saveLocal();
          renderCategoriesList();
          showToast('Category deleted');
        }
      });
    });
  }

  /* ---- Reviews List ---- */
  function renderReviewsList() {
    const list = document.getElementById('reviewsList');
    list.innerHTML = data.reviews.map((rev, idx) => `
      <div class="list-row">
        <div class="row-main">
          <div>
            <div class="row-title">${escapeHtml(rev.author)} • ${'★'.repeat(rev.rating || 5)}</div>
            <div class="row-meta">${escapeHtml(rev.text)}</div>
          </div>
        </div>
        <div class="item-actions">
          <button type="button" class="btn btn-outline btn-sm" data-edit-rev="${idx}">Edit</button>
          <button type="button" class="btn btn-danger btn-sm" data-del-rev="${idx}">Delete</button>
        </div>
      </div>
    `).join('');

    list.querySelectorAll('[data-edit-rev]').forEach(btn => {
      btn.addEventListener('click', () => openReviewEditor(Number(btn.dataset.editRev)));
    });

    list.querySelectorAll('[data-del-rev]').forEach(btn => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.delRev);
        if (confirm('Delete this review?')) {
          data.reviews.splice(i, 1);
          saveLocal();
          renderReviewsList();
          showToast('Review deleted');
        }
      });
    });
  }

  function openReviewEditor(index) {
    const isNew = index === null;
    const rev = isNew ? { id: '', author: '', rating: 5, text: '', dish: '', source: 'Google Reviews', featured: true, isDemo: false } : data.reviews[index];
    openModal(isNew ? 'Add Review' : 'Edit Review', `
      <label class="field"><span>Customer Name *</span><input name="author" required value="${escapeHtml(rev.author)}" /></label>
      <label class="field"><span>Rating (1–5)</span><input type="number" name="rating" min="1" max="5" value="${rev.rating || 5}" /></label>
      <label class="field"><span>Review Text *</span><textarea name="text" required rows="3">${escapeHtml(rev.text)}</textarea></label>
      <label class="field"><span>Favourite Dish (optional)</span><input name="dish" value="${escapeHtml(rev.dish)}" /></label>
      <label class="field"><span>Source</span><input name="source" value="${escapeHtml(rev.source)}" /></label>
      <div class="checkbox-row">
        <label><input type="checkbox" name="featured" ${rev.featured !== false ? 'checked' : ''} /> Show on Landing Page</label>
        <label><input type="checkbox" name="isDemo" ${rev.isDemo ? 'checked' : ''} /> Mark as Demo Content</label>
      </div>
      <button type="submit" class="btn btn-primary">Save Review</button>
    `, (form) => {
      const fd = new FormData(form);
      const updated = {
        id: rev.id || `rev-${Date.now()}`,
        author: String(fd.get('author')).trim(),
        rating: Math.max(1, Math.min(5, Number(fd.get('rating')) || 5)),
        text: String(fd.get('text')).trim(),
        dish: String(fd.get('dish') || '').trim(),
        source: String(fd.get('source') || 'Google Reviews').trim(),
        featured: form.elements.featured.checked,
        isDemo: form.elements.isDemo.checked
      };
      if (isNew) data.reviews.push(updated);
      else data.reviews[index] = updated;
      saveLocal();
      renderReviewsList();
      showToast('Review saved');
    });
  }

  function bindUI() {
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => {
          b.classList.remove('is-active');
          b.setAttribute('aria-selected', 'false');
        });
        document.querySelectorAll('.tab-panel').forEach(p => { p.hidden = true; });
        btn.classList.add('is-active');
        btn.setAttribute('aria-selected', 'true');
        document.getElementById(`tab-${btn.dataset.tab}`).hidden = false;
      });
    });

    document.getElementById('brandingForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const r = data.restaurant;
      r.name = document.getElementById('bName').value.trim();
      r.localName = document.getElementById('bLocalName').value.trim();
      r.tagline = document.getElementById('bTagline').value.trim();
      r.address = document.getElementById('bAddress').value.trim();
      r.phone = document.getElementById('bPhone').value.trim();
      r.hours = document.getElementById('bHours').value.trim();
      r.heroImage = document.getElementById('bHeroImage').value.trim();
      r.logo = document.getElementById('bLogo').value.trim();
      r.links = {
        ...r.links,
        instagram: document.getElementById('bInstagram').value.trim(),
        googleReviews: document.getElementById('bReviewsUrl').value.trim(),
        googleMaps: document.getElementById('bMapsUrl').value.trim()
      };
      r.theme = {
        charcoal: document.getElementById('cCharcoal').value,
        chilli: document.getElementById('cChilli').value,
        saffron: document.getElementById('cSaffron').value,
        ivory: document.getElementById('cIvory').value,
        olive: document.getElementById('cOlive').value,
        mutedBrown: (r.theme && r.theme.mutedBrown) || '#827263'
      };
      r.carouselSpeedSeconds = Number(document.getElementById('bCarouselSpeed').value) || 34;
      saveLocal();
      fillBrandingForm();
      showToast('Branding saved to LocalStorage');
    });

    ['bHeroImage', 'bLogo'].forEach(id => {
      document.getElementById(id).addEventListener('input', (e) => {
        const prev = document.getElementById(id === 'bHeroImage' ? 'bHeroPreview' : 'bLogoPreview');
        if (prev) prev.src = e.target.value;
      });
    });

    document.getElementById('addItemBtn').addEventListener('click', () => openItemEditor(null));
    document.getElementById('addCategoryBtn').addEventListener('click', () => {
      openModal('Add Category', `
        <label class="field"><span>Category Name *</span><input name="name" required /></label>
        <label><input type="checkbox" name="highlight" /> Highlight with accent colour</label>
        <button type="submit" class="btn btn-primary">Add Category</button>
      `, (form) => {
        const name = String(new FormData(form).get('name')).trim();
        data.categories.push({ id: slugify(name), name, order: data.categories.length + 1, highlight: form.elements.highlight.checked });
        saveLocal();
        renderCategoriesList();
        showToast('Category added');
      });
    });
    document.getElementById('addReviewBtn').addEventListener('click', () => openReviewEditor(null));
    document.getElementById('editorCloseBtn').addEventListener('click', () => {
      document.getElementById('editorModal').hidden = true;
    });
    document.getElementById('editorModal').addEventListener('click', (e) => {
      if (e.target.id === 'editorModal') e.currentTarget.hidden = true;
    });
  }

  async function init() {
    if (!setupAuth()) return;
    initDashboard();
  }

  async function initDashboard() {
    if (data) return;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        data = JSON.parse(saved);
      } else {
        const res = await fetch('data/restaurant.json', { cache: 'no-cache' });
        data = await res.json();
      }
    } catch (_) {
      showToast('Error loading data/restaurant.json');
      return;
    }

    fillBrandingForm();
    renderItemsList();
    renderCategoriesList();
    renderReviewsList();
    bindUI();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
