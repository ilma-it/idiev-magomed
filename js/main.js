/**
 * Main Interactive Features for "Умная теплица" Website
 * Gallery Carousel, Video Player, Economics Calculator, Lightbox & Navigation
 */

document.addEventListener('DOMContentLoaded', function () {
  // =========================================================================
  // 1. Data Sources for Galleries
  // =========================================================================
  const galleryData = {
    rendered: [
      {
        src: 'Отрендеренные фото/Мой_первый_3D_проект_9.jpg_20261005164022.jpg',
        title: 'Умная теплица — Общий вид экстерьера',
        tag: 'Рендер'
      },
      {
        src: 'Отрендеренные фото/Camera_panning_up_to_reveal_20261011142936.jpg',
        title: 'Фито-освещение и системы гидропоники',
        tag: 'Рендер'
      },
      {
        src: 'Отрендеренные фото/Camera_zooming_out_to_wide_20261011142958.jpg',
        title: 'Широкий план модульных грядок',
        tag: 'Рендер'
      },
      {
        src: 'Отрендеренные фото/Мой_первый_3D_проект_8.jpg_20261011143015.jpg',
        title: 'Внутреннее пространство и датчики микроклимата',
        tag: 'Рендер'
      },
      {
        src: 'Отрендеренные фото/Camera_zooming_on_subject_detail_20261011143131.jpg',
        title: 'Детализация конструкции и капельного полива',
        tag: 'Рендер'
      },
      {
        src: 'Отрендеренные фото/Rotate_camera_for_new_perspective_20261011142931.jpg',
        title: 'Перспективный вид сверху и вентиляция',
        tag: 'Рендер'
      }
    ],
    raw: [
      {
        src: 'Сырые фото/Мой первый 3D проект 1.jpg',
        title: 'Процесс 3D-моделирования — Ракурс 1',
        tag: 'Сырое фото'
      },
      {
        src: 'Сырые фото/Мой первый 3D проект 2.jpg',
        title: 'Построение каркаса и геометрии теплицы',
        tag: 'Сырое фото'
      },
      {
        src: 'Сырые фото/Мой первый 3D проект 3.jpg',
        title: 'Размещение лотков и модулей выращивания',
        tag: 'Сырое фото'
      },
      {
        src: 'Сырые фото/Мой первый 3D проект 4.jpg',
        title: 'Настройка источников света и фитоламп',
        tag: 'Сырое фото'
      },
      {
        src: 'Сырые фото/Мой первый 3D проект 5.jpg',
        title: 'Текстурирование почвы и металлических конструкций',
        tag: 'Сырое фото'
      },
      {
        src: 'Сырые фото/Мой первый 3D проект 6.jpg',
        title: 'Настройка прозрачности поликарбоната',
        tag: 'Сырое фото'
      },
      {
        src: 'Сырые фото/Мой первый 3D проект 7.jpg',
        title: 'Проверка пропорций и эргономики проходов',
        tag: 'Сырое фото'
      },
      {
        src: 'Сырые фото/Мой первый 3D проект 8.jpg',
        title: 'Система вентиляции и климат-контроля',
        tag: 'Сырое фото'
      },
      {
        src: 'Сырые фото/Мой первый 3D проект 9.jpg',
        title: 'Подготовка к финальному рендерингу',
        tag: 'Сырое фото'
      },
      {
        src: 'Сырые фото/Мой первый 3D проект 10.jpg',
        title: 'Тестовые проходы камеры и ракурсы',
        tag: 'Сырое фото'
      }
    ]
  };

  let currentCategory = 'rendered';
  let currentIndex = 0;

  // =========================================================================
  // 2. Gallery 3D Carousel Implementation
  // =========================================================================
  const galleryStage = document.getElementById('gallery-stage');
  const thumbsContainer = document.getElementById('gallery-thumbs');
  const prevBtn = document.getElementById('gallery-prev-btn');
  const nextBtn = document.getElementById('gallery-next-btn');
  const tabButtons = document.querySelectorAll('.gallery-tab-btn');

  function renderGallery() {
    const items = galleryData[currentCategory];
    if (currentIndex >= items.length) currentIndex = 0;
    if (currentIndex < 0) currentIndex = items.length - 1;

    // Render Stage Cards
    galleryStage.innerHTML = '';
    items.forEach((item, index) => {
      const card = document.createElement('div');
      card.className = 'gallery-card';

      // Assign position classes for 3D coverflow
      const prevIdx = (currentIndex - 1 + items.length) % items.length;
      const nextIdx = (currentIndex + 1) % items.length;

      if (index === currentIndex) {
        card.classList.add('card-active');
      } else if (index === prevIdx) {
        card.classList.add('card-prev');
      } else if (index === nextIdx) {
        card.classList.add('card-next');
      } else {
        card.classList.add('card-hidden');
      }

      card.innerHTML = `
        <img src="${item.src}" alt="Фото ${index + 1}" loading="lazy" />
        <div class="gallery-photo-badge">${index + 1} / ${items.length}</div>
      `;

      card.addEventListener('click', function (e) {
        if (index === prevIdx) {
          prevSlide();
        } else if (index === nextIdx) {
          nextSlide();
        } else if (index === currentIndex) {
          openLightbox(index);
        }
      });

      galleryStage.appendChild(card);
    });

    // Render Thumbnails
    thumbsContainer.innerHTML = '';
    items.forEach((item, index) => {
      const thumb = document.createElement('div');
      thumb.className = `gallery-thumb ${index === currentIndex ? 'active' : ''}`;
      thumb.innerHTML = `<img src="${item.src}" alt="миниатюра" loading="lazy" />`;
      thumb.addEventListener('click', () => {
        currentIndex = index;
        renderGallery();
      });
      thumbsContainer.appendChild(thumb);
    });
  }

  function nextSlide() {
    const items = galleryData[currentCategory];
    currentIndex = (currentIndex + 1) % items.length;
    renderGallery();
  }

  function prevSlide() {
    const items = galleryData[currentCategory];
    currentIndex = (currentIndex - 1 + items.length) % items.length;
    renderGallery();
  }

  if (prevBtn) prevBtn.addEventListener('click', prevSlide);
  if (nextBtn) nextBtn.addEventListener('click', nextSlide);

  // =========================================================================
  // Gallery Tabs Sliding Indicator
  // =========================================================================
  const galleryTabsCapsule = document.getElementById('gallery-tabs-capsule') || document.querySelector('.gallery-tabs-capsule');
  let galleryTabsIndicator = document.getElementById('gallery-tabs-indicator');
  let isHoveringGalleryTabs = false;

  function moveGalleryIndicator(targetEl, immediate = false) {
    if (!targetEl || !galleryTabsIndicator || !galleryTabsCapsule) return;
    const capsuleRect = galleryTabsCapsule.getBoundingClientRect();
    const targetRect = targetEl.getBoundingClientRect();

    const left = targetRect.left - capsuleRect.left;
    const top = targetRect.top - capsuleRect.top;
    const width = targetRect.width;
    const height = targetRect.height;

    if (immediate) {
      galleryTabsIndicator.style.transition = 'none';
    } else {
      galleryTabsIndicator.style.transition = '';
    }

    galleryTabsIndicator.style.transform = `translate3d(${left}px, ${top}px, 0)`;
    galleryTabsIndicator.style.width = `${width}px`;
    galleryTabsIndicator.style.height = `${height}px`;
    galleryTabsIndicator.style.opacity = '1';

    if (immediate) {
      void galleryTabsIndicator.offsetWidth;
      galleryTabsIndicator.style.transition = '';
    }
  }

  function getActiveGalleryTab() {
    return (galleryTabsCapsule && galleryTabsCapsule.querySelector('.gallery-tab-btn.active')) || tabButtons[0];
  }

  if (galleryTabsCapsule) {
    if (!galleryTabsIndicator) {
      galleryTabsIndicator = document.createElement('div');
      galleryTabsIndicator.id = 'gallery-tabs-indicator';
      galleryTabsIndicator.className = 'gallery-tabs-indicator';
      galleryTabsCapsule.prepend(galleryTabsIndicator);
    }
    galleryTabsCapsule.classList.add('has-indicator');

    // Hover effect: smooth gliding between tab buttons
    tabButtons.forEach((btn) => {
      btn.addEventListener('mouseenter', () => {
        isHoveringGalleryTabs = true;
        moveGalleryIndicator(btn);
      });
    });

    // Mouse leaves switcher: glide smoothly back to the currently active tab
    galleryTabsCapsule.addEventListener('mouseleave', () => {
      isHoveringGalleryTabs = false;
      moveGalleryIndicator(getActiveGalleryTab());
    });

    // Initial placement
    window.addEventListener('load', () => moveGalleryIndicator(getActiveGalleryTab(), true));
    if (document.fonts) {
      document.fonts.ready.then(() => moveGalleryIndicator(getActiveGalleryTab(), true));
    }
    setTimeout(() => moveGalleryIndicator(getActiveGalleryTab(), true), 60);

    // Reposition on window resize
    window.addEventListener('resize', () => {
      const current = isHoveringGalleryTabs ? (galleryTabsCapsule.querySelector('.gallery-tab-btn:hover') || getActiveGalleryTab()) : getActiveGalleryTab();
      moveGalleryIndicator(current, true);
    });
  }

  // Switch Tabs (Rendered / Raw)
  tabButtons.forEach((btn) => {
    btn.addEventListener('click', function () {
      tabButtons.forEach((b) => b.classList.remove('active'));
      this.classList.add('active');
      moveGalleryIndicator(this);
      currentCategory = this.getAttribute('data-tab');
      currentIndex = 0;
      renderGallery();
    });
  });

  // Initial gallery render
  renderGallery();

  // =========================================================================
  // 3. Fullscreen Lightbox Modal
  // =========================================================================
  const lightboxModal = document.getElementById('lightbox-modal');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');
  let lightboxIndex = 0;

  function openLightbox(index) {
    const items = galleryData[currentCategory];
    lightboxIndex = index;
    updateLightbox();
    lightboxModal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightboxModal.classList.remove('active');
    document.body.style.overflow = '';
  }

  function updateLightbox() {
    const items = galleryData[currentCategory];
    const item = items[lightboxIndex];
    lightboxImg.src = item.src;
    lightboxCaption.textContent = `${lightboxIndex + 1} / ${items.length}`;
  }

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxPrev) {
    lightboxPrev.addEventListener('click', (e) => {
      e.stopPropagation();
      const items = galleryData[currentCategory];
      lightboxIndex = (lightboxIndex - 1 + items.length) % items.length;
      updateLightbox();
    });
  }
  if (lightboxNext) {
    lightboxNext.addEventListener('click', (e) => {
      e.stopPropagation();
      const items = galleryData[currentCategory];
      lightboxIndex = (lightboxIndex + 1) % items.length;
      updateLightbox();
    });
  }

  // Close lightbox on backdrop click
  if (lightboxModal) {
    lightboxModal.addEventListener('click', (e) => {
      if (e.target === lightboxModal) closeLightbox();
    });
  }

  // Keyboard navigation
  window.addEventListener('keydown', (e) => {
    if (lightboxModal && lightboxModal.classList.contains('active')) {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') lightboxPrev.click();
      if (e.key === 'ArrowRight') lightboxNext.click();
    } else {
      if (e.key === 'ArrowLeft' && isElementInViewport(galleryStage)) prevSlide();
      if (e.key === 'ArrowRight' && isElementInViewport(galleryStage)) nextSlide();
    }
  });

  function isElementInViewport(el) {
    if (!el) return false;
    const rect = el.getBoundingClientRect();
    return rect.top < window.innerHeight && rect.bottom > 0;
  }

  // =========================================================================
  // 4. Custom Video Player Controls
  // =========================================================================
  const video = document.getElementById('main-video');
  const videoCard = document.getElementById('video-card');
  const centerPlayBtn = document.getElementById('video-center-play');
  const playPauseBtn = document.getElementById('video-play-pause');
  const progressContainer = document.getElementById('video-progress-container');
  const progressFilled = document.getElementById('video-progress-filled');
  const progressBuffered = document.getElementById('video-progress-buffered');
  const timeDisplay = document.getElementById('video-time');
  const volumeSlider = document.getElementById('video-volume');
  const muteBtn = document.getElementById('video-mute-btn');
  const rewind5Btn = document.getElementById('video-rewind-5') || document.getElementById('video-rewind-10');
  const forward5Btn = document.getElementById('video-forward-5') || document.getElementById('video-forward-10');
  const fullscreenVideoBtn = document.getElementById('video-fullscreen-btn');

  let controlsHideTimeout = null;

  function togglePlay() {
    if (!video) return;
    if (video.paused || video.ended) {
      video.play();
    } else {
      video.pause();
    }
  }

  if (video) {
    centerPlayBtn.addEventListener('click', togglePlay);
    playPauseBtn.addEventListener('click', togglePlay);
    video.addEventListener('click', togglePlay);

    video.addEventListener('play', () => {
      videoCard.classList.add('playing');
      updatePlayIcons(true);
      resetControlsTimeout();
    });

    video.addEventListener('pause', () => {
      videoCard.classList.remove('playing');
      videoCard.classList.remove('controls-hidden');
      updatePlayIcons(false);
      clearTimeout(controlsHideTimeout);
    });

    video.addEventListener('timeupdate', () => {
      const percent = (video.currentTime / video.duration) * 100;
      progressFilled.style.width = `${percent}%`;
      timeDisplay.textContent = `${formatTime(video.currentTime)} / ${formatTime(video.duration || 0)}`;

      if (video.buffered.length > 0) {
        const bufferedEnd = video.buffered.end(video.buffered.length - 1);
        const bufferedPercent = (bufferedEnd / video.duration) * 100;
        progressBuffered.style.width = `${bufferedPercent}%`;
      }
    });

    videoCard.addEventListener('mousemove', () => {
      videoCard.classList.remove('controls-hidden');
      resetControlsTimeout();
    });

    videoCard.addEventListener('mouseleave', () => {
      if (!video.paused) {
        videoCard.classList.add('controls-hidden');
      }
    });

    // Seek bar click
    progressContainer.addEventListener('click', (e) => {
      const rect = progressContainer.getBoundingClientRect();
      const pos = (e.clientX - rect.left) / rect.width;
      video.currentTime = pos * video.duration;
    });

    // Volume & Mute
    volumeSlider.addEventListener('input', (e) => {
      video.volume = e.target.value;
      video.muted = video.volume === 0;
      updateVolumeIcon();
    });

    muteBtn.addEventListener('click', () => {
      video.muted = !video.muted;
      updateVolumeIcon();
    });

    // Rewind / Forward 5 seconds
    if (rewind5Btn) {
      rewind5Btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!video) return;
        video.currentTime = Math.max(0, video.currentTime - 5);
        resetControlsTimeout();
      });
    }

    if (forward5Btn) {
      forward5Btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!video) return;
        video.currentTime = Math.min(video.duration || Infinity, video.currentTime + 5);
        resetControlsTimeout();
      });
    }

    // Fullscreen
    fullscreenVideoBtn.addEventListener('click', () => {
      if (!document.fullscreenElement) {
        if (videoCard.requestFullscreen) {
          videoCard.requestFullscreen();
        }
      } else {
        document.exitFullscreen();
      }
    });
  }

  function resetControlsTimeout() {
    clearTimeout(controlsHideTimeout);
    if (!video.paused) {
      controlsHideTimeout = setTimeout(() => {
        videoCard.classList.add('controls-hidden');
      }, 3000);
    }
  }

  function updatePlayIcons(isPlaying) {
    if (isPlaying) {
      centerPlayBtn.style.opacity = '0';
      centerPlayBtn.style.pointerEvents = 'none';
      playPauseBtn.innerHTML = `
        <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
          <rect x="6" y="4" width="4" height="16" rx="1"></rect>
          <rect x="14" y="4" width="4" height="16" rx="1"></rect>
        </svg>
      `;
    } else {
      centerPlayBtn.style.opacity = '1';
      centerPlayBtn.style.pointerEvents = 'auto';
      playPauseBtn.innerHTML = `
        <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
          <polygon points="5 3 19 12 5 21 5 3"></polygon>
        </svg>
      `;
    }
  }

  function updateVolumeIcon() {
    if (video.muted || video.volume === 0) {
      muteBtn.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="1" y1="1" x2="23" y2="23"></line>
          <path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6"></path>
          <path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2a7 7 0 0 1-.11 1.23"></path>
          <line x1="12" y1="19" x2="12" y2="23"></line>
          <line x1="8" y1="23" x2="16" y2="23"></line>
        </svg>
      `;
    } else {
      muteBtn.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path>
        </svg>
      `;
    }
  }

  function formatTime(seconds) {
    if (isNaN(seconds)) return '00:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  // =========================================================================
  // 5. Interactive Economics Calculator
  // =========================================================================
  const calcArea = document.getElementById('calc-area');
  const calcCrop = document.getElementById('calc-crop');
  const resYield = document.getElementById('res-yield');
  const resRevenue = document.getElementById('res-revenue');
  const resCost = document.getElementById('res-cost');
  const resProfit = document.getElementById('res-profit');

  const cropPresets = {
    strawberry: { name: 'Клубника', price: 1500, yieldPerSqm: 1.25, costPerSqm: 335 },
    cucumber: { name: 'Огурцы', price: 400, yieldPerSqm: 18.0, costPerSqm: 345 },
    greens: { name: 'Зелень', price: 800, yieldPerSqm: 5.0, costPerSqm: 220 }
  };

  function updateCalculator() {
    if (!calcArea || !calcCrop) return;
    const area = Math.max(10, parseFloat(calcArea.value) || 100);
    const cropKey = calcCrop.value;
    const preset = cropPresets[cropKey];

    const totalYield = Math.round(area * preset.yieldPerSqm);
    const revenue = Math.round(totalYield * preset.price);
    const cost = Math.round(area * preset.costPerSqm);
    const profit = revenue - cost;

    resYield.textContent = `${totalYield.toLocaleString('ru-RU')} кг`;
    resRevenue.textContent = `${revenue.toLocaleString('ru-RU')} ₽`;
    resCost.textContent = `${cost.toLocaleString('ru-RU')} ₽`;
    resProfit.textContent = `${profit.toLocaleString('ru-RU')} ₽`;

    if (profit > 0) {
      resProfit.style.color = '#4ade80';
    } else {
      resProfit.style.color = '#e74c3c';
    }
  }

  if (calcArea) calcArea.addEventListener('input', updateCalculator);
  if (calcCrop) calcCrop.addEventListener('change', updateCalculator);
  updateCalculator();

  // =========================================================================
  // 6. Sliding Floating Capsule Navigation & Centered Smooth Scroll
  // =========================================================================
  const navCapsule = document.getElementById('nav-capsule') || document.querySelector('.nav-capsule');
  let indicatorPill = document.getElementById('nav-indicator-pill');
  const navLinks = document.querySelectorAll('.nav-capsule .nav-link');
  const sections = document.querySelectorAll('section[id], header[id]');

  let isHoveringNav = false;
  let isClickScrolling = false;
  let scrollEndTimer = null;

  function moveIndicator(targetEl, immediate = false) {
    if (!targetEl || !indicatorPill || !navCapsule) return;
    const capsuleRect = navCapsule.getBoundingClientRect();
    const targetRect = targetEl.getBoundingClientRect();

    const left = targetRect.left - capsuleRect.left;
    const top = targetRect.top - capsuleRect.top;
    const width = targetRect.width;
    const height = targetRect.height;

    if (immediate) {
      indicatorPill.style.transition = 'none';
    } else {
      indicatorPill.style.transition = '';
    }

    indicatorPill.style.transform = `translate3d(${left}px, ${top}px, 0)`;
    indicatorPill.style.width = `${width}px`;
    indicatorPill.style.height = `${height}px`;
    indicatorPill.style.opacity = '1';

    if (immediate) {
      void indicatorPill.offsetWidth;
      indicatorPill.style.transition = '';
    }
  }

  function getActiveNavLink() {
    return (navCapsule && navCapsule.querySelector('.nav-link.active')) || navLinks[0];
  }

  function setActiveNavLinkById(id) {
    let changed = false;
    navLinks.forEach((link) => {
      const href = link.getAttribute('href');
      if (href === `#${id}`) {
        if (!link.classList.contains('active')) {
          link.classList.add('active');
          changed = true;
        }
      } else {
        link.classList.remove('active');
      }
    });

    if (changed && !isHoveringNav && navCapsule) {
      moveIndicator(getActiveNavLink());
    }
  }

  // Smoothly scroll so that the focal element/card of the target section is in the center of the viewport
  function scrollToFocalElement(targetId) {
    const isModelOpen = document.getElementById('model-container') && document.getElementById('model-container').style.display !== 'none';
    const focalMap = {
      'hero': document.getElementById('hero'),
      'video-section': document.getElementById('video-card') || document.getElementById('video-section'),
      'gallery-section': document.querySelector('.gallery-showcase') || document.getElementById('gallery-section'),
      'economics-section': document.querySelector('.economics-glass-card') || document.getElementById('economics-section'),
      'model-section': isModelOpen ? document.getElementById('model-container') : (document.getElementById('model-closed-card') || document.getElementById('model-section'))
    };

    if (targetId === 'hero') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const targetEl = focalMap[targetId] || document.getElementById(targetId);
    if (!targetEl) return;

    const rect = targetEl.getBoundingClientRect();
    const currentScrollY = window.pageYOffset || document.documentElement.scrollTop;
    const targetCenter = currentScrollY + rect.top + rect.height / 2;
    const viewportHeight = window.innerHeight;
    const headerHeight = 75; // Space for fixed capsule header

    let targetScrollY = targetCenter - viewportHeight / 2;

    // If card is taller than viewport space, align neatly below header with comfortable breathing room
    if (rect.height > (viewportHeight - headerHeight - 30)) {
      targetScrollY = currentScrollY + rect.top - (headerHeight + 20);
    }

    targetScrollY = Math.max(0, Math.round(targetScrollY));

    window.scrollTo({
      top: targetScrollY,
      behavior: 'smooth'
    });
  }

  window.scrollToFocalElement = scrollToFocalElement;

  // Handle all section link clicks (Navbar, Hero button, Footer links)
  const allHashLinks = document.querySelectorAll('a[href^="#"]');
  allHashLinks.forEach((link) => {
    link.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (!href || href === '#') return;
      const targetId = href.substring(1);
      const targetSection = document.getElementById(targetId);
      if (!targetSection) return;

      e.preventDefault();

      // If user clicked 3D Model link and model is closed, open it automatically
      if (targetId === 'model-section' && window.openGreenhouse3D) {
        window.openGreenhouse3D();
      }

      // Lock scroll spy while smooth scrolling
      isClickScrolling = true;
      clearTimeout(scrollEndTimer);

      // Update active nav link immediately and move indicator smoothly
      setActiveNavLinkById(targetId);
      moveIndicator(getActiveNavLink());

      // Scroll with focal element centered
      scrollToFocalElement(targetId);

      // Release click lock when scrolling ends
      scrollEndTimer = setTimeout(() => {
        isClickScrolling = false;
        updateActiveNav();
      }, 1000);
    });
  });

  // End of scroll listener to safely unlock click scrolling
  if ('onscrollend' in window) {
    window.addEventListener('scrollend', () => {
      isClickScrolling = false;
      updateActiveNav();
    });
  }

  if (navCapsule) {
    if (!indicatorPill) {
      indicatorPill = document.createElement('div');
      indicatorPill.id = 'nav-indicator-pill';
      indicatorPill.className = 'nav-indicator-pill';
      navCapsule.prepend(indicatorPill);
    }
    navCapsule.classList.add('has-indicator');

    // Hover effect: smooth gliding between links
    navLinks.forEach((link) => {
      link.addEventListener('mouseenter', () => {
        isHoveringNav = true;
        moveIndicator(link);
      });
    });

    // Mouse leaves navbar: glide smoothly back to the currently active link
    navCapsule.addEventListener('mouseleave', () => {
      isHoveringNav = false;
      moveIndicator(getActiveNavLink());
    });

    // Initial placement
    window.addEventListener('load', () => moveIndicator(getActiveNavLink(), true));
    if (document.fonts) {
      document.fonts.ready.then(() => moveIndicator(getActiveNavLink(), true));
    }
    setTimeout(() => moveIndicator(getActiveNavLink(), true), 60);

    // Reposition on window resize
    window.addEventListener('resize', () => {
      const current = isHoveringNav ? (navCapsule.querySelector('.nav-link:hover') || getActiveNavLink()) : getActiveNavLink();
      moveIndicator(current, true);
    });
  }

  // =========================================================================
  // 7. Active Nav Link on Scroll Spy
  // =========================================================================
  function updateActiveNav() {
    if (isClickScrolling) return;

    // If near the very bottom of page, activate last item (3D Model)
    if ((window.innerHeight + window.scrollY) >= (document.documentElement.scrollHeight - 70)) {
      setActiveNavLinkById('model-section');
      return;
    }

    // If near top of page, activate hero
    if (window.scrollY < 120) {
      setActiveNavLinkById('hero');
      return;
    }

    // Focal line for determining active section (middle of screen)
    const focalY = window.innerHeight * 0.45;
    let closestSectionId = 'hero';
    let minDistance = Infinity;

    sections.forEach((section) => {
      const rect = section.getBoundingClientRect();
      if (rect.top <= focalY && rect.bottom >= focalY) {
        closestSectionId = section.getAttribute('id');
        minDistance = 0;
      } else {
        const dist = Math.min(Math.abs(rect.top - focalY), Math.abs(rect.bottom - focalY));
        if (minDistance !== 0 && dist < minDistance) {
          minDistance = dist;
          closestSectionId = section.getAttribute('id');
        }
      }
    });

    setActiveNavLinkById(closestSectionId);
  }

  window.addEventListener('scroll', () => {
    if (isClickScrolling) {
      clearTimeout(scrollEndTimer);
      scrollEndTimer = setTimeout(() => {
        isClickScrolling = false;
        updateActiveNav();
      }, 120);
      return;
    }
    updateActiveNav();
  }, { passive: true });

  updateActiveNav();

  // Scroll to Top Button
  const scrollTopBtn = document.getElementById('scroll-top-btn');
  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', (e) => {
      e.preventDefault();
      isClickScrolling = true;
      setActiveNavLinkById('hero');
      moveIndicator(getActiveNavLink());
      window.scrollTo({ top: 0, behavior: 'smooth' });
      clearTimeout(scrollEndTimer);
      scrollEndTimer = setTimeout(() => {
        isClickScrolling = false;
        updateActiveNav();
      }, 1000);
    });
  }
});
