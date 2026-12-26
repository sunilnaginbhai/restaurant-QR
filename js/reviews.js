/**
 * Accessible Infinite Customer Review Carousel
 * Supports left-to-right seamless looping, touch-swipe pause,
 * play/pause toggle, and prefers-reduced-motion.
 */
window.ReviewsModule = (function () {
  const PLAY_ICON = '<polygon points="6 4 20 12 6 20 6 4"></polygon>';
  const PAUSE_ICON = '<rect x="6" y="5" width="4" height="14" rx="1"></rect><rect x="14" y="5" width="4" height="14" rx="1"></rect>';

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderStars(rating) {
    const rounded = Math.max(1, Math.min(5, Math.round(Number(rating) || 5)));
    return '★'.repeat(rounded) + '☆'.repeat(5 - rounded);
  }

  function buildCard(review) {
    const isDemo = Boolean(review.isDemo);
    const sourceText = escapeHtml(review.source || (isDemo ? 'Demo Content' : 'Google Reviews'));
    const dishHtml = review.dish
      ? `<span class="review-dish">${escapeHtml(review.dish)}</span>`
      : '<span></span>';

    return `
      <article class="review-card" aria-label="Review by ${escapeHtml(review.author)}">
        <div class="review-card-top">
          <span class="review-author">${escapeHtml(review.author || 'Guest')}</span>
          <span class="review-stars" aria-label="${Number(review.rating) || 5} out of 5 stars">${renderStars(review.rating)}</span>
        </div>
        <p class="review-text">${escapeHtml(review.text)}</p>
        <div class="review-card-foot">
          ${dishHtml}
          <span class="review-source-tag${isDemo ? ' is-demo' : ''}">${sourceText}</span>
        </div>
      </article>
    `;
  }

  function init(reviews, speedSeconds) {
    const track = document.getElementById('reviewTrack');
    const viewport = document.getElementById('reviewViewport');
    const toggleBtn = document.getElementById('carouselToggleBtn');
    const toggleIcon = document.getElementById('carouselToggleIcon');
    const toggleText = document.getElementById('carouselToggleText');

    if (!track || !viewport) return;

    const featured = (reviews || []).filter(r => r.featured !== false && !r.isDemo);
    if (featured.length === 0) {
      const strip = document.querySelector('.review-strip');
      if (strip) strip.hidden = true;
      return;
    }

    const duration = Math.max(12, Math.min(90, Number(speedSeconds) || 34));
    document.documentElement.style.setProperty('--carousel-duration', `${duration}s`);

    // Duplicate items for seamless infinite marquee
    const cardsMarkup = featured.map(buildCard).join('');
    track.innerHTML = cardsMarkup + cardsMarkup;

    let manuallyPaused = false;
    const setPaused = (paused, isManual = false) => {
      if (isManual) manuallyPaused = paused;
      viewport.classList.toggle('is-paused', paused);
      if (toggleBtn && isManual) {
        toggleBtn.setAttribute('aria-pressed', String(paused));
        toggleBtn.setAttribute('aria-label', paused ? 'Play review carousel' : 'Pause review carousel');
        if (toggleIcon) toggleIcon.innerHTML = paused ? PLAY_ICON : PAUSE_ICON;
        if (toggleText) toggleText.textContent = paused ? 'Play' : 'Pause';
      }
    };

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => setPaused(!manuallyPaused, true));
    }

    // Touch-swipe interaction pauses smoothly during drag
    let touchStartX = 0;
    let resumeTimer = null;

    viewport.addEventListener('touchstart', (e) => {
      touchStartX = e.touches[0].clientX;
      clearTimeout(resumeTimer);
      setPaused(true, false);
    }, { passive: true });

    viewport.addEventListener('touchend', (e) => {
      const diff = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(diff) > 35) {
        viewport.scrollBy({ left: diff > 0 ? -240 : 240, behavior: 'smooth' });
      }
      if (!manuallyPaused) {
        resumeTimer = setTimeout(() => setPaused(false, false), 2800);
      }
    }, { passive: true });
  }

  return { init };
})();
