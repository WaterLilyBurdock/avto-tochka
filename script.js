(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isDesktop = window.matchMedia('(min-width: 769px)').matches;
  const allowMotion = !prefersReducedMotion && isDesktop && typeof gsap !== 'undefined';
  const progressBar = document.querySelector('.scroll-progress');

  /* Мобильная навигация со скользящей пилюлей */
  const mobNav = document.getElementById('mobNav');
  const mobItems = [...document.querySelectorAll('.mob-nav__item')];
  const mobPill = document.getElementById('mobNavPill');

  const moveMobPill = (item) => {
    if (!item || !mobPill || !mobNav || !item.offsetWidth) return;
    mobPill.style.width = `${item.offsetWidth}px`;
    mobPill.style.transform = `translateX(${item.offsetLeft}px)`;
  };

  const setActiveMob = (sectionId) => {
    const target = mobItems.find((a) => (a.dataset.sections || '').split(' ').includes(sectionId));
    if (!target) return;
    mobItems.forEach((a) => a.classList.toggle('is-active', a === target));
    moveMobPill(target);
  };

  if (mobItems.length) {
    requestAnimationFrame(() => moveMobPill(mobItems.find((a) => a.classList.contains('is-active')) || mobItems[0]));
    window.addEventListener('resize', () => moveMobPill(mobItems.find((a) => a.classList.contains('is-active'))), { passive: true });
    mobItems.forEach((a) => a.addEventListener('click', () => setActiveMob(a.dataset.sections)));

    const spy = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) setActiveMob(e.target.id);
      });
    }, { rootMargin: '-35% 0px -45% 0px' });
    document.querySelectorAll('main section[id]').forEach((s) => spy.observe(s));
  }

  /* Прогресс-бар прокрутки */
  const onScroll = () => {
    if (!progressBar) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, window.scrollY / max) : 0;
    progressBar.style.transform = `scaleX(${ratio})`;
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Фолбэк изображений */
  document.querySelectorAll('img[data-fallback]').forEach((img) => {
    img.addEventListener('error', () => {
      if (img.dataset.fb) return;
      img.dataset.fb = '1';
      const label = encodeURIComponent(img.dataset.fallback || 'АВТО ТОЧКА');
      img.src = `data:image/svg+xml;charset=UTF-8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><rect width="800" height="600" fill="%23181B21"/><text x="48" y="310" fill="%23F4F5F7" font-family="sans-serif" font-size="38" font-weight="700">${label}</text></svg>`;
    });
  });

  /* Фильтрация и поиск по каталогу */
  const filterBtns = document.querySelectorAll('#carFilters .pill');
  const searchInput = document.getElementById('carSearch');
  const cards = document.querySelectorAll('.car-card');
  let activeCat = 'all';

  const applyFilter = () => {
    const q = (searchInput?.value || '').trim().toLowerCase();
    const visible = [];
    cards.forEach((c) => {
      const catOk = activeCat === 'all' || c.dataset.cat === activeCat;
      const textOk = !q || c.textContent.toLowerCase().includes(q);
      const show = catOk && textOk;
      c.classList.toggle('is-hidden', !show);
      if (show) visible.push(c);
    });
    if (allowMotion && visible.length) {
      gsap.fromTo(
        visible,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.35, stagger: 0.03, ease: 'power2.out', overwrite: 'auto', clearProps: 'transform' }
      );
    }
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCat = btn.dataset.filter || 'all';
      filterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      applyFilter();
    });
  });
  searchInput?.addEventListener('input', applyFilter);

  /* Модальное окно автомобиля */
  const modal = document.getElementById('carModal');
  const modalBox = modal?.querySelector('.car-modal__box');
  const modalImg = document.getElementById('carModalImg');
  const modalTitle = document.getElementById('carModalTitle');
  const modalDesc = document.getElementById('carModalDesc');
  const modalTg = document.getElementById('carModalTg');
  const modalWa = document.getElementById('carModalWa');
  const cardList = [...cards];
  let activeCarIdx = 0;

  const fillCarModal = (idx) => {
    activeCarIdx = (idx + cardList.length) % cardList.length;
    const card = cardList[activeCarIdx];
    const img = card.querySelector('img');
    const title = card.querySelector('h3')?.textContent || '';
    const desc = card.querySelector('p')?.textContent || '';
    if (modalImg && img) {
      modalImg.src = img.src;
      modalImg.alt = title;
    }
    if (modalTitle) modalTitle.textContent = title;
    if (modalDesc) modalDesc.textContent = `${desc}. Осмотр на площадке «АВТО ТОЧКА» (г. Шахты, ул. Дачная, 359). Возможен автокредит и обмен.`;

    const text = encodeURIComponent(`Здравствуйте! Интересует автомобиль ${title} с площадки АВТО ТОЧКА (Дачная, 359). Подскажите цену и условия.`);
    if (modalTg) modalTg.href = `https://t.me/Serega_555_61?text=${text}`;
    if (modalWa) modalWa.href = `https://wa.me/79045058555?text=${text}`;
  };

  cardList.forEach((card, idx) => {
    card.addEventListener('click', () => {
      fillCarModal(idx);
      modal?.classList.add('is-open');
      modal?.setAttribute('aria-hidden', 'false');
      if (allowMotion && modal) {
        gsap.fromTo(modal, { opacity: 0 }, { opacity: 1, duration: 0.22 });
        if (modalBox) gsap.fromTo(modalBox, { y: 16, scale: 0.97 }, { y: 0, scale: 1, duration: 0.28, ease: 'power3.out' });
      } else if (modal) {
        modal.style.opacity = '1';
      }
    });
  });

  document.getElementById('carPrev')?.addEventListener('click', () => fillCarModal(activeCarIdx - 1));
  document.getElementById('carNext')?.addEventListener('click', () => fillCarModal(activeCarIdx + 1));

  const closeModal = () => {
    modal?.classList.remove('is-open');
    modal?.setAttribute('aria-hidden', 'true');
    if (modal) modal.style.opacity = '0';
  };
  modal?.querySelectorAll('[data-close-car]').forEach((el) => el.addEventListener('click', closeModal));
  document.addEventListener('keydown', (e) => {
    if (!modal?.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'ArrowLeft') fillCarModal(activeCarIdx - 1);
    if (e.key === 'ArrowRight') fillCarModal(activeCarIdx + 1);
  });

  /* Минималистичная motion-графика */
  if (prefersReducedMotion || typeof gsap === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger);

  /* Мобильная версия: лёгкая тактильная motion-графика без тяжёлого SVG-фона */
  if (!isDesktop) {
    gsap.from('.hero__info > *', {
      opacity: 0,
      y: 12,
      duration: 0.45,
      stagger: 0.06,
      ease: 'power2.out',
      clearProps: 'transform',
    });

    const mobTicker = document.getElementById('mobMotionTicker');
    if (mobTicker) {
      const mobPhrases = ['ВЫКУП ЗА 15 МИНУТ', 'ОБМЕН TRADE-IN', 'КРЕДИТ ПО 2 ДОКУМЕНТАМ', 'ДАЧНАЯ, 359'];
      let mIdx = 0;
      setInterval(() => {
        mIdx = (mIdx + 1) % mobPhrases.length;
        gsap.to(mobTicker, {
          opacity: 0,
          duration: 0.2,
          onComplete: () => {
            mobTicker.textContent = mobPhrases[mIdx];
            gsap.to(mobTicker, { opacity: 1, duration: 0.25 });
          },
        });
      }, 2600);
    }

    gsap.utils.toArray('.car-card, .feature-card').forEach((el) => {
      gsap.from(el, {
        opacity: 0,
        y: 14,
        duration: 0.4,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: { trigger: el, start: 'top 92%', once: true },
      });
    });
    return;
  }

  /* Появление контента первого экрана */
  gsap.from('.hero__info > *', {
    opacity: 0,
    y: 18,
    duration: 0.65,
    stagger: 0.08,
    ease: 'power3.out',
    clearProps: 'transform',
  });

  gsap.from('.hero__motion', {
    opacity: 0,
    y: 20,
    duration: 0.7,
    ease: 'power3.out',
    clearProps: 'transform',
  });

  /* Векторная отрисовка силуэта авто (draw-in) */
  document.querySelectorAll('.m-body, .m-cabin, .m-chassis, .m-detail').forEach((path, i) => {
    if (typeof path.getTotalLength !== 'function') return;
    const len = path.getTotalLength();
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
    gsap.to(path, {
      strokeDashoffset: 0,
      duration: 1.15,
      delay: 0.15 + i * 0.09,
      ease: 'power2.out',
    });
  });

  /* Непрерывная кинетика колёс, потока воздуха и разметки */
  gsap.to('.m-spokes', {
    rotation: 360,
    transformOrigin: 'center center',
    duration: 2.2,
    repeat: -1,
    ease: 'none',
  });

  gsap.to('.m-dash', {
    x: -70,
    opacity: 0.08,
    duration: 1.1,
    stagger: 0.15,
    repeat: -1,
    ease: 'none',
  });

  gsap.to('.m-air', {
    x: -55,
    opacity: 0,
    duration: 1.5,
    stagger: 0.25,
    repeat: -1,
    ease: 'power1.in',
  });

  gsap.to('.motion-car', {
    y: -2.5,
    duration: 1.4,
    yoyo: true,
    repeat: -1,
    ease: 'sine.inOut',
  });

  /* Смена тикера статусов в motion-блоке */
  const tickerEl = document.getElementById('motionTicker');
  if (tickerEl) {
    const phrases = ['ВЫКУП АВТО ЗА 15 МИНУТ', 'ОБМЕН TRADE-IN', 'КРЕДИТ ПО 2 ДОКУМЕНТАМ', 'УЛ. ДАЧНАЯ, 359'];
    let pIdx = 0;
    setInterval(() => {
      pIdx = (pIdx + 1) % phrases.length;
      gsap.to(tickerEl, {
        opacity: 0,
        y: -4,
        duration: 0.22,
        onComplete: () => {
          tickerEl.textContent = phrases[pIdx];
          gsap.fromTo(tickerEl, { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.26 });
        },
      });
    }, 2800);
  }

  /* ScrollTrigger анимации секций */
  gsap.from('.car-card', {
    opacity: 0,
    y: 22,
    duration: 0.55,
    stagger: 0.055,
    ease: 'power3.out',
    clearProps: 'transform',
    scrollTrigger: { trigger: '.cars-grid', start: 'top 88%', once: true },
  });

  gsap.from('.feature-card', {
    opacity: 0,
    y: 20,
    duration: 0.55,
    stagger: 0.09,
    ease: 'power3.out',
    clearProps: 'transform',
    scrollTrigger: { trigger: '.features-grid', start: 'top 88%', once: true },
  });

  gsap.from('.map-grid > *', {
    opacity: 0,
    y: 20,
    duration: 0.6,
    stagger: 0.1,
    ease: 'power3.out',
    clearProps: 'transform',
    scrollTrigger: { trigger: '.map-grid', start: 'top 88%', once: true },
  });
})();
