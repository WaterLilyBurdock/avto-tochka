(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.querySelector('.header');
  const progressBar = document.querySelector('.scroll-progress');

  /* Плавающий мобильный док (как в портфолио) */
  const mobNav = document.getElementById('mobNav');
  const mobItems = [...document.querySelectorAll('.mob-nav__item')];
  const mobPill = document.getElementById('mobNavPill');
  const mobProgress = document.getElementById('mobNavProgress');

  const moveMobPill = (item) => {
    if (!item || !mobPill || !mobNav || !item.offsetWidth) return;
    mobPill.style.width = `${item.offsetWidth}px`;
    mobPill.style.transform = `translateX(${item.offsetLeft}px)`;
    if (item.dataset.accent) mobNav.style.setProperty('--dock-accent', item.dataset.accent);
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

  const onScroll = () => {
    header?.classList.toggle('is-scrolled', window.scrollY > 36);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, window.scrollY / max) : 0;
    if (progressBar) progressBar.style.transform = `scaleX(${ratio})`;
    if (mobProgress) mobProgress.style.transform = `scaleX(${ratio})`;
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Фолбэк изображений */
  document.querySelectorAll('img[data-fallback]').forEach((img) => {
    img.addEventListener('error', () => {
      if (img.dataset.fb) return;
      img.dataset.fb = '1';
      const label = encodeURIComponent(img.dataset.fallback || 'АВТО ТОЧКА');
      img.src = `data:image/svg+xml;charset=UTF-8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><rect width="800" height="600" fill="%23141821"/><text x="48" y="310" fill="%234ADE80" font-family="sans-serif" font-size="38" font-weight="700">${label}</text></svg>`;
    });
  });

  /* Фильтрация и поиск по библиотеке машин */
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
    if (!prefersReducedMotion && typeof gsap !== 'undefined' && visible.length) {
      gsap.fromTo(visible, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.35, stagger: 0.04, overwrite: 'auto', clearProps: 'transform' });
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
      if (!prefersReducedMotion && typeof gsap !== 'undefined') {
        gsap.fromTo(modal, { opacity: 0 }, { opacity: 1, duration: 0.25 });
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

  /* GSAP + ScrollTrigger */
  if (prefersReducedMotion || typeof gsap === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger);

  gsap.fromTo('.word', { yPercent: 115 }, { yPercent: 0, duration: 0.9, stagger: 0.1, ease: 'power4.out' });

  gsap.to('.parallax-bg', {
    yPercent: 14,
    ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
  });

  gsap.utils.toArray('.reveal').forEach((el) => {
    gsap.fromTo(
      el,
      { opacity: 0, y: 22 },
      { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', clearProps: 'transform', scrollTrigger: { trigger: el, start: 'top 92%', once: true } }
    );
  });

  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.car-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
        card.style.setProperty('--my', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
      });
    });

    document.querySelectorAll('.magnetic').forEach((btn) => {
      const xTo = gsap.quickTo(btn, 'x', { duration: 0.35, ease: 'power3.out' });
      const yTo = gsap.quickTo(btn, 'y', { duration: 0.35, ease: 'power3.out' });
      btn.addEventListener('mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.2);
        yTo((e.clientY - r.top - r.height / 2) * 0.2);
      });
      btn.addEventListener('mouseleave', () => {
        gsap.to(btn, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.4)' });
      });
    });
  }
})();
