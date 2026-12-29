export const getPlayerScripts = () => `
(function() {
  'use strict';

  // 🎯 1. URL Tweak & Parent Notification — পুরনো contract হুবহু অটুট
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
  const floatLabel = document.getElementById('float-label');
  const prevArrow = floatBtn ? floatBtn.querySelector('.float-prev') : null;
  const nextArrow = floatBtn ? floatBtn.querySelector('.float-next') : null;
  const sizeSlider = document.getElementById('size-slider');
  const opacitySlider = document.getElementById('opacity-slider');
  const sizeVal = document.getElementById('size-val');
  const opacityVal = document.getElementById('opacity-val');

  const zixoOverlay = document.getElementById('zixo-picker-overlay');
  const zixoPicker = document.getElementById('zixo-picker');

  const errorCard = document.getElementById('error-card');
  const errorCardMsg = document.getElementById('error-card-msg');
  const errorLangBtn = document.getElementById('error-lang-btn');

  const rememberChk = document.getElementById('toggle-remember');
  const keepOpenChk = document.getElementById('toggle-keep-open');
  const autoDimChk = document.getElementById('toggle-autodim');
  const quickArrowsChk = document.getElementById('toggle-quick-arrows');

  if (!wrapper || !menu || !floatBtn) return;

  const HOLD_MS = 500;
  const MOVE_CANCEL = 10;
  const MIN_LOAD_SPIN = 260;
  const SOFT_LOAD_MS = 3500;
  const LOAD_WATCHDOG_MS = 12000;
  const SWALLOW_MS = 160;
  const AUTO_DIM_MS = 5000;
  const SLOW_NOTICE_MS = 1500;

  const SIZE_KEY = 'sb_size_v2';
  const OPACITY_KEY = 'sb_opacity_v2';
  const POS_KEY = 'sb_pos_v2';
  const REMEMBER_KEY = 'sb_remember_server';
  const KEEP_OPEN_KEY = 'sb_keep_menu';
  const AUTODIM_KEY = 'sb_autodim';
  const QUICK_ARROWS_KEY = 'sb_quick_arrows';
  const ZIXO_LAST_LANG_KEY = 'sb_zixo_last_lang';
  const LAST_PREFIX = 'sb_last_server_';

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

  function getRouteType() {
    try {
      const parts = (window.location.pathname || '').split('/');
      const t = (parts[1] || '').toLowerCase();
      if (t === 'tv' || t === 'movie' || t === 'ani') return t;
    } catch (err) {}
    return 'tv';
  }

  const routeType = getRouteType();

  // ── State (declared early to avoid TDZ in callbacks) ──
  let menuOpen = false;
  let zixoPickerOpen = false;
  let floatInitialized = false;
  let activePointerId = null;
  let isDragging = false;

  // ── Settings state ──
  let rememberEnabled = storage.getItem(REMEMBER_KEY) !== '0';
  let keepMenuEnabled = storage.getItem(KEEP_OPEN_KEY) === '1';
  let autoDimEnabled = storage.getItem(AUTODIM_KEY) !== '0';
  let quickArrowsEnabled = storage.getItem(QUICK_ARROWS_KEY) !== '0';

  if (rememberChk) rememberChk.checked = rememberEnabled;
  if (keepOpenChk) keepOpenChk.checked = keepMenuEnabled;
  if (autoDimChk) autoDimChk.checked = autoDimEnabled;
  if (quickArrowsChk) quickArrowsChk.checked = quickArrowsEnabled;

  if (rememberChk) {
    rememberChk.addEventListener('change', function() {
      rememberEnabled = !!this.checked;
      storage.setItem(REMEMBER_KEY, rememberEnabled ? '1' : '0');
    });
  }
  if (keepOpenChk) {
    keepOpenChk.addEventListener('change', function() {
      keepMenuEnabled = !!this.checked;
      storage.setItem(KEEP_OPEN_KEY, keepMenuEnabled ? '1' : '0');
    });
  }
  if (autoDimChk) {
    autoDimChk.addEventListener('change', function() {
      autoDimEnabled = !!this.checked;
      storage.setItem(AUTODIM_KEY, autoDimEnabled ? '1' : '0');
      if (!autoDimEnabled) clearAutoDim();
      else scheduleAutoDim();
    });
  }
  if (quickArrowsChk) {
    quickArrowsChk.addEventListener('change', function() {
      quickArrowsEnabled = !!this.checked;
      storage.setItem(QUICK_ARROWS_KEY, quickArrowsEnabled ? '1' : '0');
      updateArrowsVisibility();
    });
  }

  // ── Size & Opacity ──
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
    requestAnimationFrame(function() {
      if (floatInitialized) clampFloat();
    });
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
    requestAnimationFrame(function() {
      if (floatInitialized) clampFloat();
    });
    showToast('Size & opacity reset', 1800, 'success');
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

  // ── Float button ──
  function getFloatDims() {
    const fallback = getBtnPx();
    const w = floatBtn.offsetWidth || fallback;
    const h = floatBtn.offsetHeight || fallback;
    return { w: Math.max(fallback, w), h: Math.max(fallback, h) };
  }

  function positionFloat(x, y) {
    if (!isFinite(x) || !isFinite(y)) return;
    floatBtn.style.right = 'auto';
    floatBtn.style.bottom = 'auto';
    floatBtn.style.left = Math.max(0, x) + 'px';
    floatBtn.style.top = Math.max(0, y) + 'px';
  }

  function clampFloat() {
    const W = wrapper.clientWidth;
    const H = wrapper.clientHeight;
    if (!W || !H) return;
    const dims = getFloatDims();
    let x = floatBtn.offsetLeft;
    let y = floatBtn.offsetTop;
    if (!isFinite(x) || !isFinite(y)) {
      setDefaultPosition();
      return;
    }
    x = Math.min(Math.max(0, W - dims.w), Math.max(0, x));
    y = Math.min(Math.max(0, H - dims.h), Math.max(0, y));
    positionFloat(x, y);
  }

  function setDefaultPosition() {
    const W = wrapper.clientWidth || 0;
    const dims = getFloatDims();
    positionFloat(Math.max(0, W - dims.w - 12), 12);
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

  function updateFloatLabel(name) {
    if (!floatLabel) return;
    const clean = (name || '').trim();
    if (clean) {
      floatLabel.textContent = clean;
      floatBtn.classList.add('has-label');
      floatBtn.setAttribute('aria-label', 'Open server menu (current: ' + clean + ')');
    } else {
      floatLabel.textContent = '';
      floatBtn.classList.remove('has-label');
      floatBtn.setAttribute('aria-label', 'Open server menu');
    }
    updateArrowsVisibility();
    requestAnimationFrame(function() {
      if (floatInitialized) clampFloat();
    });
  }

  function setLoadingState(isLoading) {
    if (isLoading) {
      floatBtn.classList.add('is-loading');
      clearAutoDim();
    } else {
      floatBtn.classList.remove('is-loading');
    }
  }

  // ── Auto-dim ──
  let autoDimTimer = null;

  function clearAutoDim() {
    if (autoDimTimer) { clearTimeout(autoDimTimer); autoDimTimer = null; }
    floatBtn.classList.remove('auto-dimmed');
  }

  function scheduleAutoDim() {
    clearAutoDim();
    if (!autoDimEnabled) return;
    if (menuOpen || zixoPickerOpen || isDragging || activePointerId !== null) return;
    autoDimTimer = setTimeout(function() {
      if (!autoDimEnabled || menuOpen || zixoPickerOpen || isDragging || activePointerId !== null) return;
      if (errorCard && errorCard.classList.contains('show')) return;
      floatBtn.classList.add('auto-dimmed');
    }, AUTO_DIM_MS);
  }

  // ── Toast ──
  let toastTimer = null;

  function showToast(msg, duration, type) {
    if (!toast) return;
    if (toastTimer) clearTimeout(toastTimer);
    toast.classList.remove('toast-success', 'toast-error', 'toast-loading');
    if (type) toast.classList.add('toast-' + type);
    toast.textContent = msg;
    toast.classList.add('show');
    toastTimer = setTimeout(function() {
      toast.classList.remove('show');
      toastTimer = null;
    }, duration || 2200);
  }

  // ── Navigation / Menu state ──
  let currentUrl = '';
  let currentTabId = '';
  let currentName = '';
  let navToken = 0;
  let loadWatchdog = null;
  let slowNotice = null;
  let softTimer = null;
  let lastAttempt = null;

  function clearLoadTimers() {
    if (loadWatchdog) { clearTimeout(loadWatchdog); loadWatchdog = null; }
    if (slowNotice) { clearTimeout(slowNotice); slowNotice = null; }
    if (softTimer) { clearTimeout(softTimer); softTimer = null; }
  }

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

  function findNormalBtnByUrl(url, preferredTabId) {
    if (!url) return null;
    if (preferredTabId) {
      const sc = document.getElementById('tab-' + preferredTabId);
      if (sc) {
        const btns = sc.querySelectorAll('.srv-btn[data-action="server"]');
        for (let i = 0; i < btns.length; i++) {
          if (btns[i].getAttribute('data-url') === url) return btns[i];
        }
      }
    }
    const allBtns = menu.querySelectorAll('.srv-btn[data-action="server"]');
    for (let i = 0; i < allBtns.length; i++) {
      if (allBtns[i].getAttribute('data-url') === url) return allBtns[i];
    }
    return null;
  }

  function findZixoLangBtnByUrl(url) {
    if (!url) return null;
    const allBtns = menu.querySelectorAll('[data-action="zixo-lang"]');
    for (let i = 0; i < allBtns.length; i++) {
      if (allBtns[i].getAttribute('data-url') === url) return allBtns[i];
    }
    return null;
  }

  function getZixoWrapBtn() {
    return menu.querySelector('.srv-btn[data-action="zixo-picker"]');
  }

  function resetZixoWrapText() {
    const zWrap = getZixoWrapBtn();
    if (!zWrap) return;
    const nameEl = zWrap.querySelector('.srv-name');
    if (nameEl) nameEl.textContent = 'Zixo';
  }

  function applyActiveServerUI(btn, isZixo, langLabel) {
    menu.querySelectorAll('.srv-btn').forEach(function(b) {
      b.classList.remove('active');
    });
    resetZixoWrapText();

    if (isZixo) {
      const zWrap = getZixoWrapBtn();
      if (zWrap) {
        zWrap.classList.add('active');
        const nameEl = zWrap.querySelector('.srv-name');
        if (nameEl) {
          nameEl.textContent = langLabel ? ('Zixo · ' + langLabel) : 'Zixo';
        }
      }
      currentTabId = 'embeds';
    } else if (btn) {
      btn.classList.add('active');
      const content = btn.closest('.server-content');
      if (content && content.id && content.id.indexOf('tab-') === 0) {
        currentTabId = content.id.slice(4);
      }
    }
  }

  function syncMenuToCurrentServer() {
    const zLang = findZixoLangBtnByUrl(currentUrl);
    if (zLang) {
      const langLabel = zLang.getAttribute('data-lang-label') || '';
      const zWrap = getZixoWrapBtn();
      applyActiveServerUI(zWrap, true, langLabel);
      currentName = 'Zixo' + (langLabel ? ' · ' + langLabel : '');
      updateFloatLabel(currentName);
    } else {
      const normal = findNormalBtnByUrl(currentUrl, currentTabId) || menu.querySelector('.srv-btn.active[data-action="server"]');
      if (normal) {
        applyActiveServerUI(normal, false, '');
        currentName = normal.getAttribute('data-name') || '';
        updateFloatLabel(currentName);
      }
    }

    if (currentTabId) {
      const tabBtn = menu.querySelector('.tabs-container .tab-btn[data-tab="' + currentTabId + '"]');
      if (tabBtn) switchServerTab(currentTabId, tabBtn, true);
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
    if (zixoPickerOpen) return;
    menuOpen = true;
    clearAutoDim();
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
    if (zixoPickerOpen) closeZixoPicker();
    menuOpen = false;
    wrapper.classList.remove('menu-open');
    menu.classList.remove('open');
    menu.setAttribute('aria-hidden', 'true');
    menu.setAttribute('inert', '');
    scheduleAutoDim();
  }

  function toggleMenu() {
    if (menuOpen) closeMenu();
    else openMenu();
  }

  // ── Zixo picker ──
  function openZixoPicker() {
    if (!zixoOverlay) return;
    if (!menuOpen) return;
    if (zixoPickerOpen) return;
    zixoPickerOpen = true;
    clearAutoDim();
    zixoOverlay.classList.add('open');
    zixoOverlay.setAttribute('aria-hidden', 'false');
    menu.setAttribute('inert', '');
  }

  function closeZixoPicker() {
    if (!zixoOverlay) return;
    if (!zixoPickerOpen) return;
    zixoPickerOpen = false;
    zixoOverlay.classList.remove('open');
    zixoOverlay.setAttribute('aria-hidden', 'true');
    if (menuOpen) {
      menu.removeAttribute('inert');
    }
  }

  // ── Zixo last lang (for quick arrows) ──
  function saveZixoLastLang(code, label) {
    if (!code) return;
    try {
      storage.setItem(ZIXO_LAST_LANG_KEY, JSON.stringify({ code: code, label: label || '' }));
    } catch (err) {}
  }

  function getZixoLastLang() {
    try {
      const raw = storage.getItem(ZIXO_LAST_LANG_KEY);
      if (!raw) return null;
      const obj = JSON.parse(raw);
      if (obj && obj.code) return obj;
    } catch (err) {}
    return null;
  }

  // ── Error card ──
  function hideErrorCard() {
    if (!errorCard) return;
    errorCard.classList.remove('show');
  }

  function showErrorCard(message) {
    if (!errorCard) return;
    if (errorCardMsg) errorCardMsg.textContent = message || 'Could not load this server';
    if (errorLangBtn) {
      const isZixoAttempt = !!(lastAttempt && lastAttempt.opts && lastAttempt.opts.isZixo);
      if (isZixoAttempt) {
        errorLangBtn.hidden = false;
        errorLangBtn.removeAttribute('hidden');
      } else {
        errorLangBtn.hidden = true;
        errorLangBtn.setAttribute('hidden', '');
      }
    }
    errorCard.classList.add('show');
  }

  // ── Remember last server ──
  function saveLastServer(entry) {
    if (!rememberEnabled || !entry || !entry.url) return;
    try {
      storage.setItem(LAST_PREFIX + routeType, JSON.stringify(entry));
    } catch (err) {}
  }

  // ✅ FIX: Prefer CURRENT button attributes over stale saved.* values.
  // This fixes renames like Vido → Vixo: old localStorage entries still carry
  // the old name; reading the button's data-name/data-lang-label/data-lang-code
  // first ensures the restored name matches what the UI shows.
  function tryRestoreLastServer() {
    if (!rememberEnabled) return false;
    let saved = null;
    try {
      const raw = storage.getItem(LAST_PREFIX + routeType);
      if (raw) saved = JSON.parse(raw);
    } catch (err) {}
    if (!saved || !saved.url) return false;
    if (saved.url === currentUrl) return false;

    if (saved.isZixo) {
      const zLangBtn = findZixoLangBtnByUrl(saved.url);
      if (!zLangBtn) return false;
      const zWrap = getZixoWrapBtn();
      const langLabel = zLangBtn.getAttribute('data-lang-label') || saved.langLabel || '';
      const langCode = zLangBtn.getAttribute('data-lang-code') || saved.langCode || '';
      const name = 'Zixo' + (langLabel ? ' · ' + langLabel : '');
      switchServer(saved.url, zWrap, name, {
        isZixo: true,
        langLabel: langLabel,
        langCode: langCode,
        fromRestore: true,
        save: false
      });
      return true;
    } else {
      const btn = findNormalBtnByUrl(saved.url, saved.tabId || currentTabId);
      if (!btn) return false;
      const name = btn.getAttribute('data-name') || saved.name || 'server';
      switchServer(saved.url, btn, name, {
        fromRestore: true,
        save: false
      });
      return true;
    }
  }

  // ── Initial (default) server: populate lastAttempt so Retry/Next work ──
  function setInitialLastAttempt() {
    if (!currentUrl || !currentName) return;

    const zLang = findZixoLangBtnByUrl(currentUrl);
    if (zLang) {
      const langLabel = zLang.getAttribute('data-lang-label') || '';
      lastAttempt = {
        url: currentUrl,
        btn: getZixoWrapBtn(),
        name: currentName,
        opts: { isZixo: true, langLabel: langLabel, langCode: zLang.getAttribute('data-lang-code') || '', save: false }
      };
    } else {
      const btn = findNormalBtnByUrl(currentUrl, currentTabId);
      lastAttempt = {
        url: currentUrl,
        btn: btn,
        name: currentName,
        opts: { save: false }
      };
    }
  }

  // ── Initial load tracking (default server) ──
  function setupInitialLoadTracking() {
    const iframeEl = document.getElementById('video-frame');
    if (!iframeEl) return;
    const src = iframeEl.getAttribute('src');
    if (!src || !currentName) return;

    const token = navToken;
    const nameSnapshot = currentName;

    setLoadingState(true);
    if (spinner) spinner.classList.add('show');

    const spinStart = nowMs();
    let done = false;

    function finishSuccess() {
      if (done || token !== navToken) return;
      done = true;
      clearLoadTimers();
      hideErrorCard();
      const remaining = Math.max(0, MIN_LOAD_SPIN - (nowMs() - spinStart));
      setTimeout(function() {
        if (token !== navToken) return;
        if (spinner) spinner.classList.remove('show');
        setLoadingState(false);
      }, remaining);
      showToast('Playing on ' + nameSnapshot, 1600, 'success');
      scheduleAutoDim();
    }

    function finishError() {
      if (done || token !== navToken) return;
      done = true;
      clearLoadTimers();
      if (spinner) spinner.classList.remove('show');
      setLoadingState(false);
      showToast('Failed to load ' + nameSnapshot, 3000, 'error');
      showErrorCard('Could not load ' + nameSnapshot);
      scheduleAutoDim();
    }

    iframeEl.addEventListener('load', finishSuccess, { once: true });
    iframeEl.addEventListener('error', finishError, { once: true });

    slowNotice = setTimeout(function() {
      if (done || token !== navToken) return;
      showToast('Loading ' + nameSnapshot + '...', 2400, 'loading');
    }, SLOW_NOTICE_MS);

    softTimer = setTimeout(function() {
      if (done || token !== navToken) return;
      if (spinner) spinner.classList.remove('show');
      setLoadingState(false);
    }, SOFT_LOAD_MS);

    loadWatchdog = setTimeout(function() {
      if (done || token !== navToken) return;
      finishError();
    }, LOAD_WATCHDOG_MS);
  }

  // ── Server switching (contract unchanged: same iframe, no referrerpolicy) ──
  function switchServer(url, btn, serverName, opts) {
    if (!url) return;
    opts = opts || {};
    const iframeEl = document.getElementById('video-frame');
    if (!iframeEl) return;

    navToken++;
    const token = navToken;

    clearLoadTimers();
    hideErrorCard();

    currentUrl = url;
    currentName = serverName || 'server';
    lastAttempt = { url: url, btn: btn, name: currentName, opts: opts };

    applyActiveServerUI(btn, !!opts.isZixo, opts.langLabel || '');
    updateFloatLabel(currentName);

    if (opts.isZixo && opts.langCode) {
      saveZixoLastLang(opts.langCode, opts.langLabel || '');
    }

    if (!keepMenuEnabled) {
      closeMenu();
    } else {
      if (zixoPickerOpen) closeZixoPicker();
      requestAnimationFrame(function() {
        if (menuOpen) syncMenuToCurrentServer();
      });
    }

    if (spinner) spinner.classList.add('show');
    setLoadingState(true);

    const spinStart = nowMs();

    function finishVisualLoading() {
      if (token !== navToken) return;
      if (spinner) spinner.classList.remove('show');
      setLoadingState(false);
    }

    function hideSpinnerAfterMin() {
      const remaining = Math.max(0, MIN_LOAD_SPIN - (nowMs() - spinStart));
      setTimeout(finishVisualLoading, remaining);
    }

    iframeEl.onload = function() {
      if (token !== navToken) return;
      clearLoadTimers();
      hideErrorCard();
      hideSpinnerAfterMin();
      setLoadingState(false);
      const msg = opts.fromRestore ? ('Restored to ' + currentName) : ('Playing on ' + currentName);
      showToast(msg, 1600, 'success');
      scheduleAutoDim();
    };

    iframeEl.onerror = function() {
      if (token !== navToken) return;
      clearLoadTimers();
      if (spinner) spinner.classList.remove('show');
      setLoadingState(false);
      showToast('Failed to load ' + currentName, 3000, 'error');
      showErrorCard('Could not load ' + currentName);
      scheduleAutoDim();
    };

    iframeEl.src = url;

    if (opts.save !== false) {
      saveLastServer({
        url: url,
        name: currentName,
        isZixo: !!opts.isZixo,
        langCode: opts.langCode || '',
        langLabel: opts.langLabel || '',
        tabId: currentTabId
      });
    }

    slowNotice = setTimeout(function() {
      if (token !== navToken) return;
      showToast('Loading ' + currentName + '...', 2400, 'loading');
    }, SLOW_NOTICE_MS);

    softTimer = setTimeout(function() {
      if (token !== navToken) return;
      if (spinner) spinner.classList.remove('show');
      setLoadingState(false);
    }, SOFT_LOAD_MS);

    loadWatchdog = setTimeout(function() {
      if (token !== navToken) return;
      clearLoadTimers();
      if (spinner) spinner.classList.remove('show');
      setLoadingState(false);
      showToast('Still loading ' + currentName + '...', 3000, 'error');
      showErrorCard('Could not load ' + currentName + ' (timeout)');
      scheduleAutoDim();
    }, LOAD_WATCHDOG_MS);
  }

  function handleZixoLangSelect(btn) {
    if (!btn) return;
    const url = btn.getAttribute('data-url') || '';
    const langLabel = btn.getAttribute('data-lang-label') || '';
    const langCode = btn.getAttribute('data-lang-code') || '';
    const name = 'Zixo' + (langLabel ? ' · ' + langLabel : '');
    const zWrap = getZixoWrapBtn();
    closeZixoPicker();
    switchServer(url, zWrap, name, {
      isZixo: true,
      langLabel: langLabel,
      langCode: langCode,
      save: true
    });
  }

  function handleNextServer() {
    let scope = menu;
    if (lastAttempt && lastAttempt.btn && lastAttempt.btn.closest) {
      const sc = lastAttempt.btn.closest('.server-content');
      if (sc) scope = sc;
    } else {
      const activeContent = menu.querySelector('.server-content.active');
      if (activeContent) scope = activeContent;
    }

    const candidates = Array.prototype.slice.call(
      scope.querySelectorAll('.srv-btn[data-action="server"], .srv-btn[data-action="zixo-picker"]')
    );
    if (!candidates.length) return;

    let curIdx = -1;
    if (lastAttempt && lastAttempt.btn) {
      curIdx = candidates.indexOf(lastAttempt.btn);
    }
    if (curIdx < 0) {
      for (let i = 0; i < candidates.length; i++) {
        if (candidates[i].classList.contains('active')) { curIdx = i; break; }
      }
    }
    const next = candidates[(curIdx + 1) % candidates.length];
    if (!next) return;

    if (next.getAttribute('data-action') === 'zixo-picker') {
      if (!menuOpen) openMenu();
      openZixoPicker();
      return;
    }

    const url = next.getAttribute('data-url') || '';
    const name = next.getAttribute('data-name') || 'server';
    switchServer(url, next, name, { save: true });
  }

  // ── Quick switch arrows (per-tab cycle) ──
  function getCurrentTabCandidates() {
    if (!currentTabId) return [];
    const sc = document.getElementById('tab-' + currentTabId);
    if (!sc) return [];
    return Array.prototype.slice.call(
      sc.querySelectorAll('.srv-btn[data-action="server"], .srv-btn[data-action="zixo-picker"]')
    );
  }

  function updateArrowsVisibility() {
    if (!quickArrowsEnabled || !currentName) {
      floatBtn.classList.remove('has-arrows');
      return;
    }
    const candidates = getCurrentTabCandidates();
    if (candidates.length < 2) {
      floatBtn.classList.remove('has-arrows');
      return;
    }
    floatBtn.classList.add('has-arrows');
  }

  // ✅ FIX: Prefer the button's current data-lang-label over stale saved.label.
  function handleZixoQuickSwitch() {
    const saved = getZixoLastLang();
    if (saved && saved.code) {
      const zWrap = getZixoWrapBtn();
      const zLangBtn = menu.querySelector('[data-action="zixo-lang"][data-lang-code="' + saved.code + '"]');
      if (zLangBtn) {
        const url = zLangBtn.getAttribute('data-url') || '';
        const langLabel = zLangBtn.getAttribute('data-lang-label') || saved.label || '';
        const name = 'Zixo' + (langLabel ? ' · ' + langLabel : '');
        switchServer(url, zWrap, name, {
          isZixo: true,
          langLabel: langLabel,
          langCode: saved.code,
          save: true
        });
        return;
      }
    }
    // No saved lang yet → open menu + picker
    if (!menuOpen) openMenu();
    openZixoPicker();
  }

  function handleQuickArrow(dir) {
    const candidates = getCurrentTabCandidates();
    if (candidates.length < 2) return;

    let curIdx = -1;
    if (lastAttempt && lastAttempt.btn) {
      curIdx = candidates.indexOf(lastAttempt.btn);
    }
    if (curIdx < 0) {
      for (let i = 0; i < candidates.length; i++) {
        if (candidates[i].classList.contains('active')) { curIdx = i; break; }
      }
    }
    if (curIdx < 0) {
      for (let i = 0; i < candidates.length; i++) {
        if (candidates[i].getAttribute('data-url') === currentUrl) { curIdx = i; break; }
      }
    }
    if (curIdx < 0) return;

    let nextIdx;
    if (dir === 'next') {
      nextIdx = (curIdx + 1) % candidates.length;
    } else {
      nextIdx = (curIdx - 1 + candidates.length) % candidates.length;
    }
    const next = candidates[nextIdx];
    if (!next) return;

    if (next.getAttribute('data-action') === 'zixo-picker') {
      handleZixoQuickSwitch();
      return;
    }

    const url = next.getAttribute('data-url') || '';
    const name = next.getAttribute('data-name') || 'server';
    switchServer(url, next, name, { save: true });
  }

  function onArrowPointerDown(e, dir) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.stopPropagation();
    if (e.cancelable) e.preventDefault();
    const arrowEl = e.currentTarget;
    const pid = e.pointerId;
    const sx = e.clientX;
    const sy = e.clientY;
    try { arrowEl.setPointerCapture(pid); } catch (err) {}

    function cleanup() {
      try { arrowEl.releasePointerCapture(pid); } catch (err) {}
      arrowEl.removeEventListener('pointerup', onUp);
      arrowEl.removeEventListener('pointercancel', onCancel);
    }
    function onUp(e2) {
      if (e2.pointerId !== pid) return;
      const dx = Math.abs(e2.clientX - sx);
      const dy = Math.abs(e2.clientY - sy);
      cleanup();
      if (dx <= MOVE_CANCEL && dy <= MOVE_CANCEL) {
        handleQuickArrow(dir);
      }
    }
    function onCancel(e2) {
      if (e2.pointerId !== pid) return;
      cleanup();
    }
    arrowEl.addEventListener('pointerup', onUp);
    arrowEl.addEventListener('pointercancel', onCancel);
  }

  if (prevArrow) {
    prevArrow.addEventListener('pointerdown', function(e) { onArrowPointerDown(e, 'prev'); });
  }
  if (nextArrow) {
    nextArrow.addEventListener('pointerdown', function(e) { onArrowPointerDown(e, 'next'); });
  }

  // ── Swallow the single synthetic click after an open-tap ──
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
    clearAutoDim();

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
    const W = wrapper.clientWidth;
    const H = wrapper.clientHeight;
    const dims = getFloatDims();
    let newX = initialX + (e.clientX - startX);
    let newY = initialY + (e.clientY - startY);
    newX = Math.min(Math.max(0, newX), Math.max(0, W - dims.w));
    newY = Math.min(Math.max(0, newY), Math.max(0, H - dims.h));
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
      scheduleAutoDim();
    } else if (!wasMoved && !cancelled && dx <= MOVE_CANCEL && dy <= MOVE_CANCEL) {
      toggleMenu();
      suppressNextClick();
    } else {
      scheduleAutoDim();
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

  floatBtn.addEventListener('click', function(e) {
    if (e.detail === 0) toggleMenu();
  });

  floatBtn.addEventListener('mouseenter', function() {
    if (autoDimTimer) { clearTimeout(autoDimTimer); autoDimTimer = null; }
    floatBtn.classList.remove('auto-dimmed');
  });
  floatBtn.addEventListener('mouseleave', function() {
    scheduleAutoDim();
  });

  // ── Ripple ──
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

  // ── Global click delegation ──
  document.addEventListener('click', function(e) {
    if (errorCard && errorCard.classList.contains('show') && e.target === errorCard) {
      hideErrorCard();
      scheduleAutoDim();
      return;
    }

    if (zixoPickerOpen) {
      const closeZp = e.target.closest ? e.target.closest('[data-action="close-zixo-picker"]') : null;
      if (closeZp) {
        e.preventDefault();
        closeZixoPicker();
        return;
      }
      const langBtn = e.target.closest ? e.target.closest('[data-action="zixo-lang"]') : null;
      if (langBtn) {
        e.preventDefault();
        handleZixoLangSelect(langBtn);
        return;
      }
      if (zixoPicker && zixoPicker.contains(e.target)) {
        return;
      }
      const mRect = menu.getBoundingClientRect();
      const insideMenuArea = (
        e.clientX >= mRect.left && e.clientX <= mRect.right &&
        e.clientY >= mRect.top && e.clientY <= mRect.bottom
      );
      if (insideMenuArea && menuOpen) {
        closeZixoPicker();
      } else {
        closeZixoPicker();
        closeMenu();
      }
      return;
    }

    const el = e.target && e.target.closest ? e.target.closest('[data-action]') : null;
    if (!el) return;
    const action = el.getAttribute('data-action');
    const insideMenu = !!el.closest('#server-menu');
    const isBackdrop = (el.id === 'menu-backdrop') || !!el.closest('#menu-backdrop');

    if ((insideMenu || isBackdrop) && !menuOpen) return;
    if ((action === 'server' || action === 'tab' || action === 'zixo-picker') && !menuOpen) return;

    if (action === 'server') {
      switchServer(
        el.getAttribute('data-url') || '',
        el,
        el.getAttribute('data-name') || 'server',
        { save: true }
      );
    } else if (action === 'zixo-picker') {
      openZixoPicker();
    } else if (action === 'tab') {
      switchServerTab(el.getAttribute('data-tab'), el, false);
    } else if (action === 'view') {
      const view = el.getAttribute('data-view');
      if (view === 'server' || view === 'settings') switchMenuView(view);
    } else if (action === 'close' || action === 'backdrop') {
      closeMenu();
    } else if (action === 'reset-position') {
      clearAutoDim();
      floatBtn.classList.add('float-animating');
      setDefaultPosition();
      saveFloatPosition();
      setTimeout(function() { floatBtn.classList.remove('float-animating'); }, 320);
      showToast('Button position reset', 1800, 'success');
    } else if (action === 'reset-style') {
      resetStyleSettings();
    } else if (action === 'error-retry') {
      hideErrorCard();
      if (lastAttempt) {
        const retryOpts = {};
        for (const k in lastAttempt.opts) retryOpts[k] = lastAttempt.opts[k];
        retryOpts.fromRestore = false;
        retryOpts.save = false;
        switchServer(lastAttempt.url, lastAttempt.btn, lastAttempt.name, retryOpts);
      }
    } else if (action === 'error-change-lang') {
      hideErrorCard();
      if (!menuOpen) openMenu();
      openZixoPicker();
    } else if (action === 'error-next-server') {
      hideErrorCard();
      handleNextServer();
    }
  });

  document.addEventListener('keydown', function(e) {
    if (e.key !== 'Escape') return;
    if (errorCard && errorCard.classList.contains('show')) {
      hideErrorCard();
      scheduleAutoDim();
      e.preventDefault();
      return;
    }
    if (zixoPickerOpen) {
      closeZixoPicker();
      e.preventDefault();
      return;
    }
    if (menuOpen) closeMenu();
  });

  // ── Layout observers ──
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

  // ── Initial state ──
  function initCurrentState() {
    const iframeEl = document.getElementById('video-frame');
    if (iframeEl) currentUrl = iframeEl.getAttribute('src') || '';

    currentName = '';

    if (!currentTabId) {
      const activeContent = menu.querySelector('.server-content.active');
      if (activeContent && activeContent.id && activeContent.id.indexOf('tab-') === 0) {
        currentTabId = activeContent.id.slice(4);
      } else {
        const activeTab = menu.querySelector('.tabs-container .tab-btn.active');
        if (activeTab) currentTabId = activeTab.getAttribute('data-tab') || '';
      }
    }

    if (currentUrl) {
      const zLang = findZixoLangBtnByUrl(currentUrl);
      if (zLang) {
        const langLabel = zLang.getAttribute('data-lang-label') || '';
        const zWrap = getZixoWrapBtn();
        applyActiveServerUI(zWrap, true, langLabel);
        currentName = 'Zixo' + (langLabel ? ' · ' + langLabel : '');
        currentTabId = 'embeds';
      } else {
        const matched = findNormalBtnByUrl(currentUrl, currentTabId);
        if (matched) {
          menu.querySelectorAll('.srv-btn').forEach(function(b) { b.classList.remove('active'); });
          matched.classList.add('active');
          const content = matched.closest('.server-content');
          if (content && content.id && content.id.indexOf('tab-') === 0) {
            currentTabId = content.id.slice(4);
          }
          currentName = matched.getAttribute('data-name') || '';
        }
      }
    }

    updateFloatLabel(currentName);
  }

  menu.setAttribute('inert', '');
  if (zixoOverlay) {
    zixoOverlay.setAttribute('aria-hidden', 'true');
  }

  initCurrentState();

  const restored = tryRestoreLastServer();

  if (!restored) {
    setInitialLastAttempt();
    setupInitialLoadTracking();
  }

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
    scheduleAutoDim();
  }, 120);
})();
`;
