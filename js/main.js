
(() => {
  const $  = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lockScroll = (on) => { document.body.style.overflow = on ? 'hidden' : ''; };

  /* ---------- шапка при скролле ---------- */
  const header = $('#header');
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 6);
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- слайдер (точная копия urfu) ---------- */
  const slider = $('#promo-slider');
  if (slider) {
    const track = $('.promo-slider__track', slider);
    const prevButton = $('.js-prev', slider);
    const nextButton = $('.js-next', slider);
    const desktopSlideWidth = 570;
    const desktopContentWidth = 480;
    const duration = 380;
    let activeElement;
    let busy = false;
    let touchStartX = null;

    const items = () => [...track.children];
    const isCompact = () => window.matchMedia('(max-width: 950px)').matches;

    const setActive = (target) => {
      items().forEach((item) => item.classList.remove('is-active', 'is-adjacent'));
      target.classList.add('is-active');
      const list = items();
      const index = list.indexOf(target);
      list[(index - 1 + list.length) % list.length].classList.add('is-adjacent');
      list[(index + 1) % list.length].classList.add('is-adjacent');
      activeElement = target;
      const heading = target.querySelector('h1, h2');
      if (heading) slider.setAttribute('aria-label', `Промо-слайды. Активный: ${heading.textContent}`);
    };

    const desktopBaseOffset = () => -(desktopSlideWidth + (desktopSlideWidth + desktopContentWidth) / 2);

    const positionImmediately = () => {
      track.style.setProperty('--slide-count', String(items().length));
      if (isCompact()) {
        slider.classList.add('is-compact');
        track.style.width = `${items().length * slider.clientWidth}px`;
        track.style.transition = 'none';
        track.style.transform = `translate3d(${-slider.clientWidth}px, 0, 0)`;
        track.style.marginLeft = '0';
      } else {
        slider.classList.remove('is-compact');
        track.style.transition = 'none';
        track.style.transform = 'none';
        track.style.width = `${items().length * desktopSlideWidth + desktopContentWidth}px`;
        track.style.marginLeft = `${desktopBaseOffset()}px`;
      }
      track.offsetHeight;
      track.style.transition = '';
    };

    const finish = (direction, target) => {
      if (direction === 'next') {
        track.appendChild(track.firstElementChild);
      } else {
        track.insertBefore(track.lastElementChild, track.firstElementChild);
      }
      setActive(target);
      positionImmediately();
      busy = false;
    };

    const go = (direction) => {
      if (busy || items().length < 2) return;
      busy = true;
      const list = items();
      const current = activeElement;
      const target = direction === 'next'
        ? list[(list.indexOf(current) + 1) % list.length]
        : list[(list.indexOf(current) - 1 + list.length) % list.length];
      setActive(target);

      if (isCompact()) {
        const width = slider.clientWidth;
        if (direction === 'next') {
          track.style.transition = `transform ${duration}ms ease-in-out`;
          track.style.transform = `translate3d(${-width * 2}px, 0, 0)`;
          window.setTimeout(() => finish(direction, target), duration);
        } else {
          track.insertBefore(track.lastElementChild, track.firstElementChild);
          track.style.transition = 'none';
          track.style.transform = `translate3d(${-width * 2}px, 0, 0)`;
          track.offsetHeight;
          track.style.transition = `transform ${duration}ms ease-in-out`;
          track.style.transform = `translate3d(${-width}px, 0, 0)`;
          window.setTimeout(() => {
            setActive(target);
            positionImmediately();
            busy = false;
          }, duration);
        }
        return;
      }

      const nextOffset = direction === 'next'
        ? desktopBaseOffset() - desktopSlideWidth
        : desktopBaseOffset() + desktopSlideWidth;
      track.style.transition = `margin-left ${duration}ms ease-in-out`;
      track.style.marginLeft = `${nextOffset}px`;
      window.setTimeout(() => finish(direction, target), duration);
    };

    const handleResize = () => { if (!busy) positionImmediately(); };

    activeElement = track.children[1];
    setActive(activeElement);
    positionImmediately();

    prevButton.addEventListener('click', () => go('prev'));
    nextButton.addEventListener('click', () => go('next'));

    track.addEventListener('touchstart', (event) => {
      touchStartX = event.changedTouches[0].clientX;
    }, { passive: true });
    track.addEventListener('touchend', (event) => {
      if (touchStartX === null) return;
      const delta = event.changedTouches[0].clientX - touchStartX;
      touchStartX = null;
      if (Math.abs(delta) > 40) go(delta < 0 ? 'next' : 'prev');
    }, { passive: true });

    window.addEventListener('resize', handleResize);
    window.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') go('prev');
      if (event.key === 'ArrowRight') go('next');
    });
  }

  /* ---------- новости, добавленные из личного кабинета ---------- */
  const NEWS_KEY = 'kutts_news';
  const escapeNews = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
  const safeImage = (url) => /^(https?:\/\/|assets\/|\/)/i.test(String(url || '')) ? url : '';
  const NEWS_LABELS = { students: 'Студентам', wins: 'Достижения', events: 'События' };
  const formatNewsDate = (iso) => {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  const newsGrid = $('#news-grid');
  if (newsGrid) {
    try {
      const saved = JSON.parse(localStorage.getItem(NEWS_KEY) || 'null');
      if (Array.isArray(saved) && saved.length) {
        newsGrid.innerHTML = saved.slice(0, 6).map((n, i) => {
          const img = safeImage(n.image);
          const category = NEWS_LABELS[n.category] ? n.category : 'events';
          return `
          <article class="card card--${(i % 3) + 1}" data-cat="${category}">
            <div class="card__media">
              ${img ? `<img class="card__photo" src="${escapeNews(img)}" alt="">` : ''}
              <span class="card__shade" aria-hidden="true"></span>
              <span class="card__chip">${escapeNews(NEWS_LABELS[category])}</span>
            </div>
            <div class="card__body">
              <span class="card__date"><time datetime="${escapeNews(n.date)}">${escapeNews(formatNewsDate(n.date))}</time></span>
              <h3 class="card__title"><a href="#">${escapeNews(n.title || 'Без заголовка')}</a></h3>
              <p class="card__text">${escapeNews(n.text || '')}</p>
              <span class="card__link">Читать
                <svg class="icon" aria-hidden="true"><use href="#i-arrow-r"/></svg>
              </span>
            </div>
          </article>`;
        }).join('');
      }
    } catch (err) { /* ignore */ }
  }

  /* ---------- фильтр новостей ---------- */
  const filter = $('#filter');
  if (filter) {
    const btn     = $('#filter-btn');
    const menu    = $('#filter-menu');
    const current = $('#filter-current');
    const cards   = $$('.card', $('#news-grid'));
    const empty   = $('#news-empty');

    const setOpen = (open) => {
      btn.setAttribute('aria-expanded', String(open));
      menu.hidden = !open;
    };

    btn.addEventListener('click', () => setOpen(menu.hidden));
    document.addEventListener('click', (e) => { if (!filter.contains(e.target)) setOpen(false); });

    $$('.filter__opt', menu).forEach((opt) => {
      opt.addEventListener('click', () => {
        $$('.filter__opt', menu).forEach((o) => o.setAttribute('aria-selected', String(o === opt)));
        const value = opt.dataset.filter;
        current.textContent = opt.dataset.title;
        let visible = 0;
        cards.forEach((card) => {
          const match = value === 'all' || card.dataset.cat === value;
          card.classList.toggle('is-hidden', !match);
          if (match) visible++;
        });
        empty.hidden = visible !== 0;
        setOpen(false);
        btn.focus();
      });
    });

    filter.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !menu.hidden) { setOpen(false); btn.focus(); }
    });
  }

  /* ---------- мега-меню «Все разделы» ---------- */
  const allMenu = $('#all-menu');
  const allBtn = $('.js-all-menu');

  const setAllMenu = (open) => {
    if (!allMenu || !allBtn) return;
    allMenu.classList.toggle('is-open', open);
    allBtn.setAttribute('aria-expanded', String(open));
  };

  if (allMenu && allBtn) {
    allBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setAllMenu(!allMenu.classList.contains('is-open'));
    });
    allMenu.addEventListener('click', (e) => {
      if (e.target.closest('a')) setAllMenu(false);
    });
    document.addEventListener('click', (e) => {
      if (allMenu.classList.contains('is-open') && !allMenu.contains(e.target) && !allBtn.contains(e.target)) {
        setAllMenu(false);
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setAllMenu(false);
    });
  }

  /* ---------- мобильное меню ---------- */
  const drawer = $('#drawer');
  const pageState = { open: null, lastFocus: null };

  const openOverlay = (el, focusTarget) => {
    if (!el) return;
    setAllMenu(false);
    pageState.open = el;
    pageState.lastFocus = document.activeElement;
    el.classList.add('is-open');
    lockScroll(true);
    if (focusTarget) setTimeout(() => focusTarget.focus(), 120);
  };

  const closeOverlay = () => {
    if (!pageState.open) return;
    pageState.open.classList.remove('is-open');
    lockScroll(false);
    pageState.open = null;
    $$('.js-burger').forEach((b) => b.setAttribute('aria-expanded', 'false'));
    if (pageState.lastFocus) pageState.lastFocus.focus();
  };

  if (drawer) {
    $('.js-burger')?.addEventListener('click', (e) => {
      e.currentTarget.setAttribute('aria-expanded', 'true');
      openOverlay(drawer, $('.js-close', drawer));
    });

    $$('.drawer__link, .drawer__all a', drawer).forEach((a) => a.addEventListener('click', closeOverlay));

    drawer.addEventListener('click', (e) => { if (e.target === drawer) closeOverlay(); });
    $$('.js-close', drawer).forEach((b) => b.addEventListener('click', closeOverlay));
  }

  /* ---------- поиск в шапке (инлайн, без полноэкранного окна) ---------- */
  const headerEl = $('#header');
  const headerSearch = $('#header-search');
  const searchInput = $('#search-input');
  const searchStatus = $('#search-status');
  const searchBtns = $$('.js-search');

  const setSearchOpen = (open) => {
    if (!headerEl) return;
    headerEl.classList.toggle('is-search-open', open);
    searchBtns.forEach((b) => b.setAttribute('aria-expanded', String(open)));
    if (open) {
      setAllMenu(false);
      if (searchInput) setTimeout(() => searchInput.focus(), 200);
    } else {
      searchInput?.blur();
      if (searchStatus) searchStatus.textContent = '';
    }
  };

  if (headerEl) {
    searchBtns.forEach((b) => b.addEventListener('click', (e) => {
      e.stopPropagation();
      setSearchOpen(!headerEl.classList.contains('is-search-open'));
    }));

    document.addEventListener('click', (e) => {
      if (!headerEl.classList.contains('is-search-open')) return;
      if (headerSearch && headerSearch.contains(e.target)) return;
      if (e.target.closest('.js-search')) return;
      setSearchOpen(false);
    });

    headerSearch?.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = searchInput.value.trim();
      if (searchStatus) {
        searchStatus.textContent = q
          ? `Демо-поиск: «${q}» — подключим к реальному поиску сайта.`
          : 'Введите запрос, чтобы найти раздел.';
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    closeOverlay();
    setSearchOpen(false);
  });

  /* ---------- год в подвале ---------- */
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();


  /* ---------- пароль: показать / скрыть ---------- */
  $$('.js-password-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = btn.closest('.input-wrap')?.querySelector('input');
      if (!input) return;
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.textContent = show ? 'Скрыть' : 'Показать';
      btn.setAttribute('aria-label', show ? 'Скрыть пароль' : 'Показать пароль');
    });
  });

  /* ---------- форма отправки сообщения ---------- */
  const messageForm = $('#message-form');
  if (messageForm) {
    const success = $('#message-success');
    messageForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!messageForm.reportValidity()) return;
      const data = Object.fromEntries(new FormData(messageForm).entries());
      try {
        const list = JSON.parse(localStorage.getItem('kutts_messages') || '[]');
        list.unshift({
          id: Date.now(),
          name: data.name || '',
          email: data.email || '',
          topic: data.topic || '',
          text: data.text || '',
          date: new Date().toISOString(),
          read: false,
        });
        localStorage.setItem('kutts_messages', JSON.stringify(list.slice(0, 100)));
      } catch (err) { /* ignore */ }
      messageForm.hidden = true;
      success?.classList.add('is-visible');
      success?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    $('#message-again')?.addEventListener('click', () => {
      messageForm.reset();
      messageForm.hidden = false;
      messageForm.querySelector('input, textarea, select')?.focus();
      success?.classList.remove('is-visible');
    });
  }

  /* ---------- вход и регистрация (демо) ---------- */
  $$('.js-auth-form').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const btn = form.querySelector('button[type="submit"]');
      if (btn) {
        btn.disabled = true;
        btn.dataset.label = btn.textContent;
        btn.textContent = 'Проверяем…';
      }
      setTimeout(() => {
        window.location.href = form.dataset.redirect || 'dashboard.html';
      }, 600);
    });
  });

})();
