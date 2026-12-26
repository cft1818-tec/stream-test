export const getPlayerScripts = () => `
(function() {
  'use strict';

  // 🎯 1. URL Tweak & Parent Notification (contract unchanged)
  try {
    const currentPath = window.location.pathname;
    if (!currentPath.endsWith('/ok')) {
      const newPath = currentPath.endsWith('/') ? currentPath + 'ok' : currentPath + '/ok';
      window.history.replaceState(null, '', newPath + window.location.search);
    }

    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: 'STREAMOV_PLAYER_READY', status: 'ready' }, '*');
    }
  } catch (e) {
    console.error('History API not available', e);
  }

  const wrapper = document.getElementById('player-wrapper');
  const menu = document.getElementById('server-menu');
  const spinner = document.getElementById('glass-spinner');
  const toast = document.getElementById('toast-notification');
  const floatBtn = document.getElementById('float-btn');
  const sizeSlider = document.getElementById('size-slider');
  const opacitySlider = document.getElementById('opacity-slider');
  const sizeVal = document.getElementById('size-val');
  const opacityVal = document.getElementById('opacity-val');

  if (!wrapper || !menu || !floatBtn) return;

  const HOLD_MS = 500;
  const MOVE_CANCEL = 10;
  const MIN_LOAD_SPIN = 260;
  const LOAD_WATCHDOG_MS = 10000;
  const SWALLOW_MS = 160;

  const SIZE_KEY = 'sb_size_v2';
  const OPACITY_KEY = 'sb_opacity_v2';
  const POS_KEY = 'sb_pos_v2';

  // Safe storage wrapper
  const storage = (function() {
    try {
      const k = '__sb_probe__';
      window.localStorage.setItem(k, '1');
      window.localStorage.removeItem(k);
      return window.localStorage;
    } catch (err) {
      const mem = new Map();
      return {
        getItem: function(k) { return mem.has(k) ? mem.get(k) : null; },
        setItem: function(k, v) { mem.set(k, String(v)); },
        removeItem: function(k) { mem.delete(k); }
      };
    }
  })();

  function clampNum(n, min, max) {
    return Math.min(max, Math.max(min, n));
  }

  function nowMs() {
    return (window.performance && window.performance.now) ? window.performance.now() : Date.now();
  }

  let currentSize = 50;
  let currentOpacity = 50;

  function getBtnPx() {
    return 20 + (currentSize / 100) * 60;
  }

  function applySize(val) {
    val = clampNum(parseInt(val, 10) || 50, 10, 100);
    currentSize = val;
    const px = 20 + (val / 100) * 60;
    document.documentElement.style.setProperty('--btn-size', px + 'px');
  }

  function applyOpacity(val) {
    val = clampNum(parseInt(val, 10) || 50, 10, 100);
    currentOpacity = val;
    document.documentElement.style.setProperty('--btn-opacity', String(val / 100));
  }

  function setSliderFill(slider, val) {
    if (!slider) return;
    const min = parseInt(slider.min, 10) || 10;
    const max = parseInt(slider.max, 10) || 100;
    const pct = ((val - min) / (max - min)) * 100;
    slider.style.setProperty('--fill', Math.max(0, Math.min(100, pct)) + '%');
  }

  function syncSliderUI() {
    if (sizeSlider) {
      sizeSlider.value = String(currentSize);
      setSliderFill(sizeSlider, currentSize);
    }
    if (sizeVal) sizeVal.textContent = currentSize + '%';
    if (opacitySlider) {
      opacitySlider.value = String(currentOpacity);
      setSliderFill(opacitySlider, currentOpacity);
    }
    if (opacityVal) opacityVal.textContent = currentOpacity + '%';
  }

  const savedSizeRaw = storage.getItem(SIZE_KEY);
  const savedOpacityRaw = storage.getItem(OPACITY_KEY);
  const savedSize = parseInt(savedSizeRaw || '50', 10);
  const savedOpacity = parseInt(savedOpacityRaw || '50', 10);
  applySize(isNaN(savedSize) ? 50 : savedSize);
  applyOpacity(isNaN(savedOpacity) ? 50 : savedOpacity);
  syncSliderUI();

  function updateSize(val) {
    applySize(val);
    if (sizeVal) sizeVal.textContent = currentSize + '%';
    if (sizeSlider) setSliderFill(sizeSlider, currentSize);
    storage.setItem(SIZE_KEY, String(currentSize));
    if (floatInitialized) clampFloat();
  }

  function updateOpacity(val) {
    applyOpacity(val);
    if (opacityVal) opacityVal.textContent = currentOpacity + '%';
    if (opacitySlider) setSliderFill(opacitySlider, currentOpacity);
    storage.setItem(OPACITY_KEY, String(currentOpacity));
  }

  function resetStyleSettings() {
    applySize(50);
    applyOpacity(50);
    storage.setItem(SIZE_KEY, '50');
    storage.setItem(OPACITY_KEY, '50');
    syncSliderUI();
    if (floatInitialized) clampFloat();
    showToast('Size & opacity reset', 1800);
  }

  if (sizeSlider) {
    sizeSlider.addEventListener('input', function() { updateSize(this.value); });
  }
  if (opacitySlider) {
    opacitySlider.addEventListener('input', function() { updateOpacity(this.value); });
  }

  function updateCompactMode() {
    const h = wrapper.clientHeight || 0;
    const ultra = h > 0 && h <= 200;
    const compact = h > 200 && h <= 280;
    wrapper.classList.toggle('is-ultra-compact', ultra);
    wrapper.classList.toggle('is-compact', compact);
  }

  let floatInitialized = false;

  function positionFloat(x, y) {
    if (!isFinite(x) || !isFinite(y)) return;
    floatBtn.style.right = 'auto';
    floatBtn.style.bottom = 'auto';
    floatBtn.style.left = Math.max(0, x) + 'px';
    floatBtn.style.top = Math.max(0, y) + 'px';
  }

  function clampFloat() {
    const w = wrapper.clientWidth;
    const h = wrapper.clientHeight;
    if (!w || !h) return;
    const size = getBtnPx();
    let x = floatBtn.offsetLeft;
    let y = floatBtn.offsetTop;
    if (!isFinite(x) || !isFinite(y)) {
      setDefaultPosition();
      return;
    }
    x = Math.min(Math.max(0, w - size), Math.max(0, x));
    y = Math.min(Math.max(0, h - size), Math.max(0, y));
    positionFloat(x, y);
  }

  function setDefaultPosition() {
    const w = wrapper.clientWidth || 0;
    const h = wrapper.clientHeight || 0;
    const size = getBtnPx();
    positionFloat(Math.max(0, w - size - 12), 12);
  }

  function saveFloatPosition() {
    try {
      storage.setItem(POS_KEY, JSON.stringify({
        x: floatBtn.offsetLeft,
        y: floatBtn.offsetTop
      }));
    } catch (err) {}
  }

  function restoreFloatPosition() {
    let applied = false;
    const raw = storage.getItem(POS_KEY);
    if (raw) {
      try {
        const pos = JSON.parse(raw);
        if (pos && typeof pos.x === 'number' && typeof pos.y === 'number' && isFinite(pos.x) && isFinite(pos.y)) {
          positionFloat(pos.x, pos.y);
          applied = true;
        }
      } catch (err) {}
    }
    if (!applied) setDefaultPosition();
    clampFloat();
  }

  function initFloatOnce() {
    if (floatInitialized) return;
    if (!wrapper.clientWidth || !wrapper.clientHeight) return;
    restoreFloatPosition();
    floatInitialized = true;
  }

  let menuOpen = false;
  let currentUrl = '';
  let currentTabId = '';

  function updateNavIndicator() {
    const indicator = menu.querySelector('.nav-indicator');
    const container = menu.querySelector('.menu-nav-btns');
    const active = menu.querySelector('.nav-btn.active');
    if (!indicator || !container || !active) return;
    const cRect = container.getBoundingClientRect();
    const aRect = active.getBoundingClientRect();
    if (!aRect.width || !aRect.height) return;
    const x = aRect.left - cRect.left - container.clientLeft;
    const y = aRect.top - cRect.top - container.clientTop;
    indicator.style.width = aRect.width + 'px';
    indicator.style.height = aRect.height + 'px';
    indicator.style.transform = 'translate(' + x + 'px,' + y + 'px)';
  }

  function initTabAnimations() {
    menu.querySelectorAll('.tab-text').forEach(function(el) {
      const parent = el.parentElement;
      if (!parent) return;
      el.classList.remove('slide');
      el.style.removeProperty('--shift');
      const cs = window.getComputedStyle(parent);
      const padL = parseFloat(cs.paddingLeft) || 0;
      const padR = parseFloat(cs.paddingRight) || 0;
      const avail = parent.clientWidth - padL - padR;
      if (avail > 0 && el.scrollWidth > avail + 1) {
        const shift = el.scrollWidth - avail + 1;
        el.style.setProperty('--shift', '-' + shift + 'px');
        el.classList.add('slide');
      }
    });
  }

  function scrollActiveTabIntoView(smooth) {
    const tabs = menu.querySelector('.tabs-container');
    if (!tabs) return;
    const active = tabs.querySelector('.tab-btn.active');
    if (!active) return;
    const tabsRect = tabs.getBoundingClientRect();
    const activeRect = active.getBoundingClientRect();
    const targetLeft = tabs.scrollLeft + (activeRect.left - tabsRect.left) - (tabs.clientWidth - activeRect.width) / 2;
    const left = Math.max(0, targetLeft);
    if (smooth && tabs.scrollTo) {
      tabs.scrollTo({ left: left, behavior: 'smooth' });
    } else {
      tabs.scrollLeft = left;
    }
  }

  function switchMenuView(view) {
    if (view !== 'server' && view !== 'settings') return;
    menu.querySelectorAll('.nav-btn').forEach(function(b) {
      b.classList.remove('active');
      b.setAttribute('aria-pressed', 'false');
    });
    menu.querySelectorAll('.menu-view').forEach(function(v) {
      v.classList.remove('active');
    });
    const btn = menu.querySelector('.nav-btn[data-view="' + view + '"]');
    if (btn) {
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
    }
    const viewEl = document.getElementById(view === 'settings' ? 'view-settings' : 'view-server');
    if (viewEl) viewEl.classList.add('active');
    updateNavIndicator();
    if (view === 'server') {
      requestAnimationFrame(function() {
        initTabAnimations();
        scrollActiveTabIntoView(false);
      });
    }
  }

  function switchServerTab(tabId, btn, instant) {
    if (!tabId || !btn) return;
    const parent = btn.closest('.tabs-container');
    if (parent) {
      parent.querySelectorAll('.tab-btn').forEach(function(b) {
        b.classList.remove('active');
      });
    }
    btn.classList.add('active');
    const menuView = document.getElementById('view-server');
    if (menuView) {
      menuView.querySelectorAll('.server-content').forEach(function(c) {
        c.classList.remove('active');
      });
    }
    const target = document.getElementById('tab-' + tabId);
    if (target) target.classList.add('active');
    scrollActiveTabIntoView(!instant);
    requestAnimationFrame(initTabAnimations);
  }

  function syncMenuToCurrentServer() {
    let activeBtn = menu.querySelector('.srv-btn.active');
    if (!activeBtn && currentUrl) {
      const allBtns = menu.querySelectorAll('.srv-btn');
      for (let i = 0; i < allBtns.length; i++) {
        if (allBtns[i].getAttribute('data-url') === currentUrl) {
          activeBtn = allBtns[i];
          break;
        }
      }
    }
    let tabId = currentTabId;
    if (activeBtn) {
      const content = activeBtn.closest('.server-content');
      if (content && content.id && content.id.indexOf('tab-') === 0) {
        tabId = content.id.slice(4);
        currentTabId = tabId;
      }
    }
    if (tabId) {
      const tabBtn = menu.querySelector('.tabs-container .tab-btn[data-tab="' + tabId + '"]');
      if (tabBtn) switchServerTab(tabId, tabBtn, true);
    }
    requestAnimationFrame(function() {
      const active = menu.querySelector('.server-content.active .srv-btn.active');
      if (!active) return;
      const sc = active.closest('.server-content');
      if (!sc) return;
      const scRect = sc.getBoundingClientRect();
      const activeRect = active.getBoundingClientRect();
      const targetTop = sc.scrollTop + (activeRect.top - scRect.top) - (sc.clientHeight - activeRect.height) / 2;
      sc.scrollTop = Math.max(0, targetTop);
    });
  }

  function openMenu() {
    menuOpen = true;
    wrapper.classList.add('menu-open');
    menu.classList.add('open');
    menu.removeAttribute('inert');
    menu.setAttribute('aria-hidden', 'false');
    switchMenuView('server');
    syncMenuToCurrentServer();
    updateCompactMode();
    requestAnimationFrame(function() {
      updateNavIndicator();
      initTabAnimations();
      scrollActiveTabIntoView(false);
    });
    setTimeout(function() {
      if (!menuOpen) return;
      updateNavIndicator();
      initTabAnimations();
    }, 260);
  }

  function closeMenu() {
    menuOpen = false;
    wrapper.classList.remove('menu-open');
    menu.classList.remove('open');
    menu.setAttribute('aria-hidden', 'true');
    menu.setAttribute('inert', '');
  }

  function toggleMenu() {
    if (menuOpen) closeMenu();
    else openMenu();
  }

  let toastTimer = null;

  function showToast(msg, duration) {
    if (!toast) return;
    if (toastTimer) clearTimeout(toastTimer);
    toast.textContent = msg;
    toast.classList.add('show');
    toastTimer = setTimeout(function() {
      toast.classList.remove('show');
      toastTimer = null;
    }, duration || 2200);
  }

  let navToken = 0;
  let loadWatchdog = null;
  let slowNotice = null;

  function switchServer(url, btn, serverName) {
    if (!url) return;
    navToken++;
    const token = navToken;

    if (loadWatchdog) { clearTimeout(loadWatchdog); loadWatchdog = null; }
    if (slowNotice) { clearTimeout(slowNotice); slowNotice = null; }

    currentUrl = url;
    if (btn) {
      const content = btn.closest('.server-content');
      if (content && content.id && content.id.indexOf('tab-') === 0) {
        currentTabId = content.id.slice(4);
      }
    }

    menu.querySelectorAll('.srv-btn').forEach(function(b) {
      b.classList.remove('active');
    });
    if (btn) btn.classList.add('active');

    closeMenu();
    if (spinner) spinner.classList.add('show');

    const spinStart = nowMs();
    const name = serverName || 'server';

    const newIframe = document.createElement('iframe');
    newIframe.id = 'video-frame';
    newIframe.src = url;
    newIframe.setAttribute('allowfullscreen', '');
    newIframe.setAttribute('allow', 'autoplay; fullscreen; encrypted-media; picture-in-picture');
    newIframe.setAttribute('referrerpolicy', 'no-referrer-when-downgrade');

    function hideSpinnerAfterMin() {
      const remaining = Math.max(0, MIN_LOAD_SPIN - (nowMs() - spinStart));
      setTimeout(function() {
        if (token !== navToken) return;
        if (spinner) spinner.classList.remove('show');
      }, remaining);
    }

    newIframe.addEventListener('load', function() {
      if (token !== navToken) return;
      if (loadWatchdog) { clearTimeout(loadWatchdog); loadWatchdog = null; }
      if (slowNotice) { clearTimeout(slowNotice); slowNotice = null; }
      hideSpinnerAfterMin();
      showToast('Playing on ' + name, 1600);
    }, { once: true });

    newIframe.addEventListener('error', function() {
      if (token !== navToken) return;
      if (loadWatchdog) { clearTimeout(loadWatchdog); loadWatchdog = null; }
      if (slowNotice) { clearTimeout(slowNotice); slowNotice = null; }
      if (spinner) spinner.classList.remove('show');
      showToast('Failed to load ' + name, 3000);
    }, { once: true });

    const oldIframe = document.getElementById('video-frame');
    if (oldIframe && oldIframe.parentNode) {
      oldIframe.parentNode.replaceChild(newIframe, oldIframe);
    } else {
      wrapper.insertBefore(newIframe, wrapper.firstChild);
    }

    slowNotice = setTimeout(function() {
      if (token !== navToken) return;
      showToast('Loading ' + name + '...', 2600);
    }, 550);

    loadWatchdog = setTimeout(function() {
      if (token !== navToken) return;
      if (spinner) spinner.classList.remove('show');
      showToast('Still loading ' + name + '...', 3000);
    }, LOAD_WATCHDOG_MS);
  }

  // ── Swallow the single synthetic click that follows an open-tap ──
  let swallowClickUntil = 0;

  function suppressNextClick() {
    swallowClickUntil = nowMs() + SWALLOW_MS;
  }

  document.addEventListener('click', function(e) {
    if (swallowClickUntil && nowMs() <= swallowClickUntil) {
      swallowClickUntil = 0;
      e.stopPropagation();
      if (e.cancelable) e.preventDefault();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    }
  }, true);

  // ── Pointer / Drag ──
  let pressTimer = null;
  let activePointerId = null;
  let isDragging = false;
  let moved = false;
  let startX = 0;
  let startY = 0;
  let initialX = 0;
  let initialY = 0;

  function resetPointerState() {
    if (pressTimer) { clearTimeout(pressTimer); pressTimer = null; }
    activePointerId = null;
    isDragging = false;
    moved = false;
    floatBtn.classList.remove('dragging');
  }

  function onFloatPointerDown(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    // Recover cleanly if a previous gesture didn't finish.
    if (activePointerId !== null) {
      if (pressTimer) { clearTimeout(pressTimer); pressTimer = null; }
      try { floatBtn.releasePointerCapture(activePointerId); } catch (err) {}
      activePointerId = null;
      isDragging = false;
      moved = false;
      floatBtn.classList.remove('dragging');
    }

    activePointerId = e.pointerId;
    moved = false;
    isDragging = false;
    startX = e.clientX;
    startY = e.clientY;
    initialX = floatBtn.offsetLeft;
    initialY = floatBtn.offsetTop;

    try { floatBtn.setPointerCapture(e.pointerId); } catch (err) {}
    if (pressTimer) clearTimeout(pressTimer);
    pressTimer = setTimeout(function() {
      if (activePointerId !== e.pointerId) return;
      isDragging = true;
      floatBtn.classList.add('dragging');
      if (navigator.vibrate) {
        try { navigator.vibrate(30); } catch (err) {}
      }
    }, HOLD_MS);

    if (e.cancelable) e.preventDefault();
  }

  function onPointerMove(e) {
    if (activePointerId === null || e.pointerId !== activePointerId) return;
    if (!isDragging) {
      if (Math.abs(e.clientX - startX) > MOVE_CANCEL || Math.abs(e.clientY - startY) > MOVE_CANCEL) {
        moved = true;
        if (pressTimer) { clearTimeout(pressTimer); pressTimer = null; }
      }
      return;
    }
    const size = getBtnPx();
    const w = wrapper.clientWidth;
    const h = wrapper.clientHeight;
    let newX = initialX + (e.clientX - startX);
    let newY = initialY + (e.clientY - startY);
    newX = Math.min(Math.max(0, newX), Math.max(0, w - size));
    newY = Math.min(Math.max(0, newY), Math.max(0, h - size));
    positionFloat(newX, newY);
    if (e.cancelable) e.preventDefault();
  }

  function endPointer(e, cancelled) {
    if (activePointerId === null || e.pointerId !== activePointerId) return;
    if (pressTimer) { clearTimeout(pressTimer); pressTimer = null; }
    const wasDragging = isDragging;
    const wasMoved = moved;
    const dx = Math.abs(e.clientX - startX);
    const dy = Math.abs(e.clientY - startY);

    activePointerId = null;
    isDragging = false;
    moved = false;
    floatBtn.classList.remove('dragging');
    try { floatBtn.releasePointerCapture(e.pointerId); } catch (err) {}

    if (wasDragging) {
      if (!cancelled) saveFloatPosition();
    } else if (!wasMoved && !cancelled && dx <= MOVE_CANCEL && dy <= MOVE_CANCEL) {
      toggleMenu();
      suppressNextClick();
    }
  }

  floatBtn.addEventListener('pointerdown', onFloatPointerDown);
  window.addEventListener('pointermove', onPointerMove, { passive: false });
  window.addEventListener('pointerup', function(e) { endPointer(e, false); });
  window.addEventListener('pointercancel', function(e) { endPointer(e, true); });

  floatBtn.addEventListener('lostpointercapture', function(e) {
    if (activePointerId !== null && activePointerId === e.pointerId) {
      resetPointerState();
    }
  });

  floatBtn.addEventListener('contextmenu', function(e) { e.preventDefault(); });

  // Keyboard accessibility (detail === 0 → keyboard-generated click)
  floatBtn.addEventListener('click', function(e) {
    if (e.detail === 0) toggleMenu();
  });

  // Ripple
  document.addEventListener('click', function(e) {
    if (e.detail === 0) return;
    const target = e.target && e.target.closest ? e.target.closest('.has-ripple') : null;
    if (!target || target.disabled) return;
    const rect = target.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    ripple.style.width = size + 'px';
    ripple.style.height = size + 'px';
    ripple.style.left = x + 'px';
    ripple.style.top = y + 'px';
    target.appendChild(ripple);
    setTimeout(function() {
      if (ripple.parentNode) ripple.parentNode.removeChild(ripple);
    }, 600);
  });

  // Event delegation with strict guards
  document.addEventListener('click', function(e) {
    const el = e.target && e.target.closest ? e.target.closest('[data-action]') : null;
    if (!el) return;
    const action = el.getAttribute('data-action');
    const insideMenu = !!el.closest('#server-menu');
    const isBackdrop = (el.id === 'menu-backdrop') || !!el.closest('#menu-backdrop');

    if ((insideMenu || isBackdrop) && !menuOpen) return;
    if ((action === 'server' || action === 'tab') && !menuOpen) return;

    if (action === 'server') {
      switchServer(
        el.getAttribute('data-url') || '',
        el,
        el.getAttribute('data-name') || 'server'
      );
    } else if (action === 'tab') {
      switchServerTab(el.getAttribute('data-tab'), el, false);
    } else if (action === 'view') {
      const view = el.getAttribute('data-view');
      if (view === 'server' || view === 'settings') switchMenuView(view);
    } else if (action === 'close' || action === 'backdrop') {
      closeMenu();
    } else if (action === 'reset-position') {
      setDefaultPosition();
      saveFloatPosition();
      showToast('Button position reset', 1800);
    } else if (action === 'reset-style') {
      resetStyleSettings();
    }
  });

  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && menuOpen) closeMenu();
  });

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(function() {
      updateCompactMode();
      initFloatOnce();
      if (floatInitialized) clampFloat();
      if (menuOpen) {
        initTabAnimations();
        updateNavIndicator();
      }
    });
    ro.observe(wrapper);
  } else {
    window.addEventListener('resize', function() {
      updateCompactMode();
      initFloatOnce();
      if (floatInitialized) clampFloat();
    });
  }

  window.addEventListener('orientationchange', function() {
    setTimeout(function() {
      updateCompactMode();
      initFloatOnce();
      if (floatInitialized) clampFloat();
      if (menuOpen) updateNavIndicator();
    }, 250);
  });

  function initCurrentState() {
    const activeBtn = menu.querySelector('.srv-btn.active');
    const iframeEl = document.getElementById('video-frame');
    if (iframeEl) currentUrl = iframeEl.getAttribute('src') || '';
    if (activeBtn) {
      currentUrl = activeBtn.getAttribute('data-url') || currentUrl;
      const content = activeBtn.closest('.server-content');
      if (content && content.id && content.id.indexOf('tab-') === 0) {
        currentTabId = content.id.slice(4);
      }
    }
    if (!currentTabId) {
      const activeTab = menu.querySelector('.tabs-container .tab-btn.active');
      if (activeTab) currentTabId = activeTab.getAttribute('data-tab') || '';
    }
  }

  menu.setAttribute('inert', '');
  initCurrentState();
  updateCompactMode();
  initFloatOnce();

  requestAnimationFrame(function() {
    updateCompactMode();
    initFloatOnce();
    updateNavIndicator();
  });

  setTimeout(function() {
    updateCompactMode();
    initFloatOnce();
    if (floatInitialized) clampFloat();
    updateNavIndicator();
  }, 120);
})();
`;
