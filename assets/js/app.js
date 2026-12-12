/* CONTORTUS — compact winter card: theme, motion, dialogs, configuration and owner analytics. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var finePointerQuery = window.matchMedia('(pointer: fine)');
  var systemThemeQuery = window.matchMedia('(prefers-color-scheme: light)');
  var THEME_COLORS = { dark: '#071d26', light: '#eaf4f2' };
  var PROMO_CODE = 'CONTORTUS';
  var CANONICAL_URL = 'https://contortus.space/';
  var VISIT_URL = 'https://track.contortus.space/visit';
  var TRACKER_URL = 'https://track.contortus.space/track';
  var IS_PRODUCTION = /(^|\.)contortus\.space$/.test(window.location.hostname);
  var DEFAULT_AVATAR = 'assets/images/contortus-avatar.webp';
  var toastTimer = 0;

  function safeStorageGet(key) {
    try { return window.localStorage.getItem(key); } catch (error) { return null; }
  }

  function safeStorageSet(key, value) {
    try { window.localStorage.setItem(key, value); } catch (error) { /* Storage can be blocked. */ }
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function createSvgUse(symbolId, className, viewBox) {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    var use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    var allowed = /^#?(i-[a-z0-9-]+|button-snow)$/.test(symbolId) ? symbolId.replace(/^#/, '') : 'i-link';
    use.setAttribute('href', 'icons.svg#' + allowed);
    svg.setAttribute('aria-hidden', 'true');
    if (className) svg.setAttribute('class', className);
    if (viewBox) svg.setAttribute('viewBox', viewBox);
    if (symbolId === 'button-snow') svg.setAttribute('preserveAspectRatio', 'none');
    svg.appendChild(use);
    return svg;
  }

  function createIcon(symbolId, className) {
    return createSvgUse(symbolId, className, null);
  }

  function restartAnimation(element, className) {
    if (!element || reduceMotionQuery.matches || root.dataset.motion === 'paused') return;
    element.classList.remove(className);
    void element.offsetWidth;
    element.classList.add(className);
  }

  function showToast(message, type) {
    var toast = document.getElementById('toast');
    var label = document.getElementById('toast-message');
    if (!toast || !label) return;
    var use = toast.querySelector('use');
    label.textContent = message;
    if (use) use.setAttribute('href', type === 'info' ? 'icons.svg#i-snowflake' : 'icons.svg#i-check');
    window.clearTimeout(toastTimer);
    toast.classList.add('is-visible');
    toastTimer = window.setTimeout(function () { toast.classList.remove('is-visible'); }, 2700);
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (error) { /* Use the selection fallback below. */ }
    }
    var activeElement = document.activeElement;
    var textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.setAttribute('aria-hidden', 'true');
    textarea.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
    document.body.appendChild(textarea);
    textarea.focus({ preventScroll: true });
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);
    var copied = false;
    try { copied = document.execCommand('copy'); } catch (error) { copied = false; }
    textarea.remove();
    if (activeElement && typeof activeElement.focus === 'function') activeElement.focus({ preventScroll: true });
    return copied;
  }

  /* Sprite-cached Canvas snowfall: bounded DPR, bounded count, zero DOM particles. */
  function Snowfall(canvas) {
    this.canvas = canvas;
    this.context = canvas && canvas.getContext ? canvas.getContext('2d', { alpha: true }) : null;
    this.width = 1;
    this.height = 1;
    this.dpr = 1;
    this.flakes = [];
    this.sprites = {};
    this.frame = 0;
    this.lastTime = 0;
    this.running = false;
    this.enabled = false;
    this.burstUntil = 0;
    this.resizeTimer = 0;
    this.theme = root.dataset.theme || 'dark';
    this.tick = this.tick.bind(this);
  }

  Snowfall.prototype.makeSprites = function (theme) {
    if (!this.context) return;
    this.theme = theme;
    var isLight = theme === 'light';
    var dotColor = isLight ? '53, 111, 123' : '236, 251, 247';
    var crystalColor = isLight ? 'rgba(45, 104, 116, .74)' : 'rgba(246, 255, 251, .88)';
    var dot = document.createElement('canvas');
    dot.width = 40;
    dot.height = 40;
    var dotContext = dot.getContext('2d');
    var gradient = dotContext.createRadialGradient(20, 20, 0, 20, 20, 19);
    gradient.addColorStop(0, 'rgba(' + dotColor + ', .96)');
    gradient.addColorStop(.32, 'rgba(' + dotColor + ', .8)');
    gradient.addColorStop(.72, 'rgba(' + dotColor + ', .18)');
    gradient.addColorStop(1, 'rgba(' + dotColor + ', 0)');
    dotContext.fillStyle = gradient;
    dotContext.fillRect(0, 0, 40, 40);

    var crystal = document.createElement('canvas');
    crystal.width = 40;
    crystal.height = 40;
    var crystalContext = crystal.getContext('2d');
    crystalContext.translate(20, 20);
    crystalContext.strokeStyle = crystalColor;
    crystalContext.lineWidth = 1.3;
    crystalContext.lineCap = 'round';
    for (var arm = 0; arm < 6; arm += 1) {
      crystalContext.rotate(Math.PI / 3);
      crystalContext.beginPath();
      crystalContext.moveTo(0, 0);
      crystalContext.lineTo(0, -14);
      crystalContext.moveTo(0, -8);
      crystalContext.lineTo(-3.5, -11);
      crystalContext.moveTo(0, -8);
      crystalContext.lineTo(3.5, -11);
      crystalContext.stroke();
    }
    this.sprites = { dot: dot, crystal: crystal };
  };

  Snowfall.prototype.createFlake = function (randomY) {
    var radius = .7 + Math.random() * 1.9;
    return {
      x: Math.random() * this.width,
      y: randomY ? Math.random() * this.height : -14 - Math.random() * 36,
      radius: radius,
      speed: 15 + radius * 14 + Math.random() * 9,
      drift: -5 + Math.random() * 10,
      amplitude: 6 + Math.random() * 15,
      phase: Math.random() * Math.PI * 2,
      alpha: .2 + Math.random() * .46,
      crystal: Math.random() < .09 && radius > 1.45
    };
  };

  Snowfall.prototype.resize = function () {
    if (!this.context) return;
    this.width = Math.max(1, window.innerWidth);
    this.height = Math.max(1, window.innerHeight);
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.context.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    var lowPower = navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4;
    var count = clamp(Math.round(this.width / 22), 22, 64);
    if (lowPower) count = Math.round(count * .78);
    this.flakes = [];
    for (var index = 0; index < count; index += 1) this.flakes.push(this.createFlake(true));
    this.draw(0);
  };

  Snowfall.prototype.draw = function (time) {
    var context = this.context;
    if (!context) return;
    context.clearRect(0, 0, this.width, this.height);
    for (var index = 0; index < this.flakes.length; index += 1) {
      var flake = this.flakes[index];
      var sprite = flake.crystal ? this.sprites.crystal : this.sprites.dot;
      if (!sprite) continue;
      var size = flake.crystal ? flake.radius * 6.4 : flake.radius * 4.6;
      var swayX = Math.sin(flake.phase + time * .00055) * flake.amplitude * .14;
      context.globalAlpha = flake.alpha * (this.theme === 'light' ? .56 : .82);
      context.drawImage(sprite, flake.x + swayX - size / 2, flake.y - size / 2, size, size);
    }
    context.globalAlpha = 1;
  };

  Snowfall.prototype.tick = function (time) {
    if (!this.running) return;
    var delta = this.lastTime ? Math.min((time - this.lastTime) / 1000, .04) : .016;
    this.lastTime = time;
    var burst = time < this.burstUntil ? 1.85 : 1;
    for (var index = 0; index < this.flakes.length; index += 1) {
      var flake = this.flakes[index];
      flake.y += flake.speed * delta * burst;
      flake.x += (flake.drift + Math.sin(flake.phase + time * .0007) * 5) * delta;
      if (flake.y > this.height + 16) this.flakes[index] = this.createFlake(false);
      else if (flake.x < -20) flake.x = this.width + 18;
      else if (flake.x > this.width + 20) flake.x = -18;
    }
    this.draw(time);
    this.frame = window.requestAnimationFrame(this.tick);
  };

  Snowfall.prototype.start = function () {
    if (!this.context || this.running || !this.enabled || document.hidden || activeModal || reduceMotionQuery.matches) return;
    this.running = true;
    this.lastTime = 0;
    this.frame = window.requestAnimationFrame(this.tick);
  };

  Snowfall.prototype.stop = function () {
    this.running = false;
    if (this.frame) window.cancelAnimationFrame(this.frame);
    this.frame = 0;
  };

  Snowfall.prototype.setEnabled = function (enabled) {
    this.enabled = Boolean(enabled) && !reduceMotionQuery.matches;
    if (this.enabled) this.start();
    else {
      this.stop();
      if (this.context) this.context.clearRect(0, 0, this.width, this.height);
    }
  };

  Snowfall.prototype.setTheme = function (theme) {
    this.makeSprites(theme);
    this.draw(performance.now());
  };

  Snowfall.prototype.burst = function () {
    this.burstUntil = performance.now() + 2200;
  };

  Snowfall.prototype.init = function () {
    if (!this.context) return;
    this.makeSprites(this.theme);
    this.resize();
    var self = this;
    window.addEventListener('resize', function () {
      window.clearTimeout(self.resizeTimer);
      self.resizeTimer = window.setTimeout(function () { self.resize(); }, 160);
    }, { passive: true });
  };

  var activeModal = null;
  var snowfall = new Snowfall(document.getElementById('snow-canvas'));
  snowfall.init();

  /* Theme */
  var themeToggle = document.getElementById('theme-toggle');
  var themeColorMeta = document.getElementById('theme-color');
  var themeChangeTimer = 0;

  function applyTheme(theme, animate) {
    if (theme !== 'light' && theme !== 'dark') return;
    if (animate && !reduceMotionQuery.matches) {
      root.classList.add('theme-changing');
      window.clearTimeout(themeChangeTimer);
    }
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    if (themeColorMeta) themeColorMeta.setAttribute('content', THEME_COLORS[theme]);
    if (themeToggle) {
      var lightNext = theme === 'dark';
      themeToggle.setAttribute('aria-label', lightNext ? 'Включить светлую тему' : 'Включить тёмную тему');
      themeToggle.dataset.tooltip = lightNext ? 'Светлая тема' : 'Тёмная тема';
    }
    snowfall.setTheme(theme);
    if (animate && !reduceMotionQuery.matches) {
      themeChangeTimer = window.setTimeout(function () { root.classList.remove('theme-changing'); }, 440);
    } else {
      root.classList.remove('theme-changing');
    }
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var nextTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      safeStorageSet('contortus-theme', nextTheme);
      applyTheme(nextTheme, true);
      restartAnimation(themeToggle, 'animate__pulse');
    });
    themeToggle.addEventListener('animationend', function () { themeToggle.classList.remove('animate__pulse'); });
  }

  function onSystemThemeChange(event) {
    if (!safeStorageGet('contortus-theme')) applyTheme(event.matches ? 'light' : 'dark', true);
  }
  if (systemThemeQuery.addEventListener) systemThemeQuery.addEventListener('change', onSystemThemeChange);
  else if (systemThemeQuery.addListener) systemThemeQuery.addListener(onSystemThemeChange);
  applyTheme(root.dataset.theme || (systemThemeQuery.matches ? 'light' : 'dark'), false);

  /* Pause control, OS preference and page lifecycle. */
  var motionToggle = document.getElementById('motion-toggle');
  var cardShell = document.getElementById('card-shell');

  function isMotionPaused() {
    return reduceMotionQuery.matches || root.dataset.motion === 'paused';
  }

  function resetCardTilt() {
    if (!cardShell) return;
    cardShell.classList.remove('is-tilting');
    cardShell.style.removeProperty('--tilt-x');
    cardShell.style.removeProperty('--tilt-y');
  }

  function updateMotionControl() {
    if (!motionToggle) return;
    var systemReduced = reduceMotionQuery.matches;
    var paused = isMotionPaused();
    motionToggle.setAttribute('aria-pressed', String(paused));
    motionToggle.setAttribute('aria-disabled', String(systemReduced));
    if (systemReduced) {
      motionToggle.setAttribute('aria-label', 'Анимации отключены в настройках системы');
      motionToggle.dataset.tooltip = 'Отключено системой';
    } else {
      motionToggle.setAttribute('aria-label', paused ? 'Включить снег и анимации' : 'Приостановить снег и анимации');
      motionToggle.dataset.tooltip = paused ? 'Включить анимации' : 'Пауза анимации';
    }
  }

  function setMotionPaused(paused, persist) {
    if (paused || reduceMotionQuery.matches) root.dataset.motion = 'paused';
    else delete root.dataset.motion;
    if (persist && !reduceMotionQuery.matches) safeStorageSet('contortus-motion', paused ? 'paused' : 'running');
    if (isMotionPaused()) {
      root.classList.remove('is-booting');
      resetCardTilt();
    }
    snowfall.setEnabled(!isMotionPaused());
    updateMotionControl();
  }

  if (motionToggle) {
    motionToggle.addEventListener('click', function () {
      if (reduceMotionQuery.matches) {
        showToast('Движение отключено в настройках системы', 'info');
        return;
      }
      setMotionPaused(!isMotionPaused(), true);
    });
  }

  function onReducedMotionChange() {
    setMotionPaused(reduceMotionQuery.matches || safeStorageGet('contortus-motion') === 'paused', false);
  }
  if (reduceMotionQuery.addEventListener) reduceMotionQuery.addEventListener('change', onReducedMotionChange);
  else if (reduceMotionQuery.addListener) reduceMotionQuery.addListener(onReducedMotionChange);
  setMotionPaused(isMotionPaused(), false);

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) snowfall.stop();
    else snowfall.start();
  });
  window.addEventListener('pagehide', function () { snowfall.stop(); });
  window.addEventListener('pageshow', function () { snowfall.start(); });
  window.setTimeout(function () { root.classList.remove('is-booting'); }, 950);

  /* Subtle pointer tilt: one cached rect per hover, one rAF write per frame. */
  if (cardShell) {
    var tiltFrame = 0;
    var tiltRect = null;
    var tiltPoint = { x: 0, y: 0 };
    cardShell.addEventListener('pointerenter', function (event) {
      if (event.pointerType !== 'mouse' || !finePointerQuery.matches || isMotionPaused() || root.classList.contains('is-booting')) return;
      tiltRect = cardShell.getBoundingClientRect();
      cardShell.classList.add('is-tilting');
    });
    cardShell.addEventListener('pointermove', function (event) {
      if (!tiltRect || isMotionPaused() || activeModal) return;
      tiltPoint.x = clamp((event.clientX - tiltRect.left) / tiltRect.width - .5, -.5, .5);
      tiltPoint.y = clamp((event.clientY - tiltRect.top) / tiltRect.height - .5, -.5, .5);
      if (tiltFrame) return;
      tiltFrame = window.requestAnimationFrame(function () {
        tiltFrame = 0;
        if (!tiltRect) return;
        cardShell.style.setProperty('--tilt-x', (-tiltPoint.y * 1.5).toFixed(2) + 'deg');
        cardShell.style.setProperty('--tilt-y', (tiltPoint.x * 1.5).toFixed(2) + 'deg');
      });
    });
    cardShell.addEventListener('pointerleave', function () {
      tiltRect = null;
      if (tiltFrame) window.cancelAnimationFrame(tiltFrame);
      tiltFrame = 0;
      resetCardTilt();
    });
  }

  /* Avatar medallion: a deliberate, user-triggered snow burst. */
  var avatarButton = document.getElementById('avatar-button');
  var avatarMedallion = document.getElementById('avatar-medallion');
  var avatarFlurry = document.getElementById('avatar-flurry');
  var flurryTimer = 0;
  if (avatarButton && avatarMedallion && avatarFlurry) {
    avatarButton.addEventListener('click', function () {
      if (reduceMotionQuery.matches) {
        showToast('Снег отключён в настройках системы', 'info');
        return;
      }
      if (isMotionPaused()) {
        showToast('Включи снег кнопкой снежинки внизу', 'info');
        return;
      }
      restartAnimation(avatarMedallion, 'is-shaking');
      snowfall.burst();
      avatarFlurry.replaceChildren();
      var fragment = document.createDocumentFragment();
      for (var index = 0; index < 20; index += 1) {
        var flake = document.createElement('i');
        flake.className = 'avatar-flake';
        flake.style.setProperty('--flake-x', (-72 + Math.random() * 144).toFixed(0) + 'px');
        flake.style.setProperty('--flake-y', (34 + Math.random() * 72).toFixed(0) + 'px');
        flake.style.setProperty('--flake-size', (2 + Math.random() * 3.5).toFixed(1) + 'px');
        flake.style.setProperty('--flake-duration', (.8 + Math.random() * .55).toFixed(2) + 's');
        flake.style.setProperty('--flake-delay', (Math.random() * .15).toFixed(2) + 's');
        fragment.appendChild(flake);
      }
      avatarFlurry.appendChild(fragment);
      window.clearTimeout(flurryTimer);
      flurryTimer = window.setTimeout(function () { avatarFlurry.replaceChildren(); }, 1650);
    });
    avatarMedallion.addEventListener('animationend', function (event) {
      if (event.animationName === 'medallionShake') avatarMedallion.classList.remove('is-shaking');
    });
  }

  /* Accessible, deep-linkable compact dialogs. */
  var pageWrap = document.getElementById('app');
  var primaryLinks = document.getElementById('primary-links');
  var lastModalTrigger = null;
  var modalBackdrops = Array.from(document.querySelectorAll('.modal-backdrop'));
  var focusableSelector = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  function openModal(modal, trigger) {
    if (!modal) return;
    if (activeModal && activeModal !== modal) {
      activeModal.classList.remove('is-open');
      activeModal.inert = true;
    }
    lastModalTrigger = trigger || document.querySelector('[data-modal-link="' + modal.id + '"]');
    activeModal = modal;
    modal.inert = false;
    modal.classList.add('is-open');
    if (pageWrap) pageWrap.inert = true;
    resetCardTilt();
    snowfall.stop();
    window.requestAnimationFrame(function () {
      if (activeModal !== modal) return;
      var close = modal.querySelector('[data-modal-close]');
      if (close) close.focus({ preventScroll: true });
    });
  }

  function closeModal(restoreFocus, clearHash) {
    if (!activeModal) return;
    var closing = activeModal;
    activeModal = null;
    closing.classList.remove('is-open');
    closing.inert = true;
    if (clearHash && window.location.hash === '#' + closing.id) {
      try { window.history.replaceState(null, '', window.location.href.split('#')[0]); }
      catch (error) { window.location.hash = 'card-shell'; }
    }
    if (pageWrap) pageWrap.inert = false;
    snowfall.start();
    if (restoreFocus) {
      var target = lastModalTrigger && lastModalTrigger.isConnected ? lastModalTrigger : primaryLinks;
      if (target && typeof target.focus === 'function') target.focus({ preventScroll: true });
    }
  }

  function syncModalFromHash() {
    var id = window.location.hash.slice(1);
    try { id = decodeURIComponent(id); } catch (error) { /* Ignore malformed fragments safely. */ }
    var target = id ? document.getElementById(id) : null;
    if (target && target.classList.contains('modal-backdrop')) {
      if (activeModal !== target) openModal(target, null);
    } else closeModal(true, false);
  }

  function navigateToModal(modal, trigger) {
    try {
      var state = window.history.state && typeof window.history.state === 'object' ? window.history.state : {};
      window.history.pushState(Object.assign({}, state, { contortusModal: modal.id }), '', '#' + modal.id);
      openModal(modal, trigger);
    } catch (error) {
      lastModalTrigger = trigger;
      window.location.hash = modal.id;
    }
  }

  function dismissModal() {
    if (!activeModal) return;
    if (window.history.state && window.history.state.contortusModal === activeModal.id) {
      window.history.back();
      return;
    }
    closeModal(true, true);
  }

  modalBackdrops.forEach(function (modal) {
    modal.inert = !modal.matches(':target');
    modal.addEventListener('click', function (event) {
      if (event.target === modal) dismissModal();
    });
  });

  document.addEventListener('click', function (event) {
    var trigger = event.target.closest ? event.target.closest('[data-modal-link]') : null;
    if (trigger) {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      var modal = document.getElementById(trigger.dataset.modalLink || '');
      if (!modal || !modal.classList.contains('modal-backdrop')) return;
      event.preventDefault();
      navigateToModal(modal, trigger);
      return;
    }
    var close = event.target.closest ? event.target.closest('[data-modal-close]') : null;
    if (close && activeModal) {
      event.preventDefault();
      dismissModal();
    }
  });
  window.addEventListener('hashchange', syncModalFromHash);
  window.addEventListener('popstate', syncModalFromHash);
  document.addEventListener('keydown', function (event) {
    if (!activeModal) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      dismissModal();
      return;
    }
    if (event.key !== 'Tab') return;
    var items = Array.from(activeModal.querySelectorAll(focusableSelector)).filter(function (element) {
      return element.getClientRects().length > 0;
    });
    if (!items.length) return;
    var first = items[0];
    var last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
  syncModalFromHash();

  /* Promo, clipboard and sharing feedback. */
  var promoCard = document.getElementById('promo-robux-card');
  var promoLabel = document.getElementById('promo-copy-label');
  var promoGift = document.getElementById('promo-gift');
  var promoResetTimer = 0;

  function showPromoResult(copied) {
    if (!promoCard || !promoLabel) return;
    var ctaUse = promoCard.querySelector('.promo-card__cta use');
    window.clearTimeout(promoResetTimer);
    if (copied) {
      promoCard.classList.add('is-copied');
      promoLabel.textContent = '· скопировано';
      if (ctaUse) ctaUse.setAttribute('href', 'icons.svg#i-check');
      if (promoGift) {
        promoGift.classList.add('animate__animated');
        restartAnimation(promoGift, 'animate__tada');
      }
      showToast('Промокод ' + PROMO_CODE + ' скопирован');
    } else {
      promoLabel.textContent = '· ошибка копии';
      showToast('Скопируй промокод вручную: ' + PROMO_CODE, 'info');
    }
    promoResetTimer = window.setTimeout(function () {
      promoCard.classList.remove('is-copied');
      promoLabel.textContent = '· скопировать';
      if (ctaUse) ctaUse.setAttribute('href', 'icons.svg#i-arrow-up-right');
    }, 2600);
  }

  if (promoCard) {
    promoCard.addEventListener('click', function () {
      copyText(PROMO_CODE).then(showPromoResult);
    });
  }
  if (promoGift) promoGift.addEventListener('animationend', function () { promoGift.classList.remove('animate__tada'); });

  var emailCopyButton = document.getElementById('copy-email-btn') || document.getElementById('copy-email');
  var emailCopyLabel = document.getElementById('copy-email-label');
  var emailResetTimer = 0;
  if (emailCopyButton && emailCopyLabel) {
    emailCopyButton.addEventListener('click', async function () {
      var email = emailCopyButton.dataset.copy || 'jcapswohis@gmail.com';
      var copied = await copyText(email);
      if (!copied) {
        showToast('Скопируй почту вручную: ' + email, 'info');
        return;
      }
      var use = emailCopyButton.querySelector('use');
      emailCopyLabel.textContent = 'Скопировано';
      if (use) use.setAttribute('href', 'icons.svg#i-check');
      showToast('Почта скопирована');
      trackClick('copy_email');
      window.clearTimeout(emailResetTimer);
      emailResetTimer = window.setTimeout(function () {
        emailCopyLabel.textContent = 'Скопировать';
        if (use) use.setAttribute('href', 'icons.svg#i-copy');
      }, 2300);
    });
  }

  var shareButton = document.getElementById('share-btn') || document.getElementById('share-button');
  var shareLabel = document.getElementById('share-label');
  var shareResetTimer = 0;
  if (shareButton) {
    shareButton.addEventListener('click', async function () {
      var shareData = {
        title: 'CONTORTUS — зимний эфир',
        text: 'Все ссылки Contortus: стримы, клипы и новогодний огонёк.',
        url: CANONICAL_URL
      };
      trackClick('share');
      if (navigator.share) {
        try { await navigator.share(shareData); return; }
        catch (error) { if (error && error.name === 'AbortError') return; }
      }
      var copied = await copyText(CANONICAL_URL);
      showToast(copied ? 'Ссылка на сайт скопирована' : 'Ссылка: ' + CANONICAL_URL, copied ? undefined : 'info');
      if (copied && shareLabel) {
        shareLabel.textContent = 'Скопировано';
        window.clearTimeout(shareResetTimer);
        shareResetTimer = window.setTimeout(function () { shareLabel.textContent = 'Поделиться'; }, 2200);
      }
    });
  }

  /* Existing owner analytics, strictly isolated to the production hostname. */
  function trackVisit() {
    if (!IS_PRODUCTION) return;
    try {
      var lastVisit = Number(safeStorageGet('last_visit')) || 0;
      var now = Date.now();
      if (now - lastVisit < 30 * 60 * 1000) return;
      safeStorageSet('last_visit', String(now));
      fetch(VISIT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ page: window.location.pathname }),
        keepalive: true
      }).catch(function () {});
    } catch (error) { /* Analytics never blocks the page. */ }
  }

  function trackClick(buttonName) {
    if (!IS_PRODUCTION) return;
    var data = JSON.stringify({ button: buttonName });
    try {
      if (navigator.sendBeacon) navigator.sendBeacon(TRACKER_URL, new Blob([data], { type: 'application/json' }));
      else fetch(TRACKER_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: data, keepalive: true }).catch(function () {});
    } catch (error) { /* Ignore transport failures. */ }
    if (typeof window.ym === 'function') window.ym(113351229, 'reachGoal', 'click_' + buttonName);
  }

  function loadMetrika() {
    if (!IS_PRODUCTION) return;
    var scheduled = false;
    function inject() {
      if (document.querySelector('script[data-metrika]')) return;
      window.ym = window.ym || function () { (window.ym.a = window.ym.a || []).push(arguments); };
      window.ym.l = Number(new Date());
      var script = document.createElement('script');
      script.async = true;
      script.src = 'https://mc.yandex.ru/metrika/tag.js';
      script.dataset.metrika = '113351229';
      script.onerror = function () { script.remove(); };
      document.head.appendChild(script);
      window.ym(113351229, 'init', { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: false });
    }
    function schedule() {
      if (scheduled) return;
      scheduled = true;
      if ('requestIdleCallback' in window) window.requestIdleCallback(inject, { timeout: 2200 });
      else window.setTimeout(inject, 1200);
    }
    if (document.readyState === 'complete') schedule();
    else window.addEventListener('load', schedule, { once: true });
  }

  document.addEventListener('click', function (event) {
    var trackedElement = event.target.closest ? event.target.closest('[data-track]') : null;
    if (trackedElement) trackClick(trackedElement.dataset.track);
  });
  trackVisit();
  loadMetrika();

  var yearElement = document.getElementById('current-year');
  var currentYear = Number(new Intl.DateTimeFormat('ru-RU', { year: 'numeric' }).format(new Date()));
  if (yearElement && Number.isFinite(currentYear)) yearElement.textContent = String(currentYear);

  /* config.json and editor compatibility. Static markup remains the complete fallback. */
  function detectConfigLanguage(config) {
    if (!config.i18n || !config.i18n.enabled) return null;
    var languages = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'ru'];
    for (var index = 0; index < languages.length; index += 1) {
      var language = String(languages[index] || '').slice(0, 2).toLowerCase();
      if (config.i18n.translations && config.i18n.translations[language]) return language;
    }
    return config.i18n.default || null;
  }

  function translateConfigText(value, config, language) {
    if (value && typeof value === 'object' && language && value[language]) return String(value[language]);
    if (!language || !config.i18n || !config.i18n.translations) return String(value == null ? '' : value);
    var dictionary = config.i18n.translations[language] || {};
    return dictionary[value] || String(value == null ? '' : value);
  }

  function safeLinkUrl(value, fallback) {
    if (!value) return fallback;
    try {
      var url = new URL(String(value), window.location.href);
      if (url.protocol === 'https:' || url.protocol === 'http:' || url.protocol === 'mailto:') return url.href;
    } catch (error) { /* Use the explicit safe fallback. */ }
    return fallback;
  }

  function safeImageUrl(value, fallback) {
    if (!value) return fallback;
    var text = String(value).trim();
    if (window.__IDID_ASSETS__ && window.__IDID_ASSETS__[text]) return window.__IDID_ASSETS__[text];
    if (/^(data:image\/(png|jpe?g|webp|gif|svg\+xml);|blob:)/i.test(text)) return text;
    try {
      var url = new URL(text, window.location.href);
      if (url.protocol === 'https:' || url.protocol === 'http:') return url.href;
    } catch (error) { /* Ignore unsafe image paths. */ }
    return fallback;
  }

  function defaultAvatarUrl() {
    return window.__IDID_ASSETS__ && window.__IDID_ASSETS__[DEFAULT_AVATAR] ? window.__IDID_ASSETS__[DEFAULT_AVATAR] : DEFAULT_AVATAR;
  }

  function iconForConfig(name) {
    var map = {
      telegram: 'i-telegram', kick: 'i-kick', tiktok: 'i-tiktok', discord: 'i-discord',
      whatsapp: 'i-whatsapp', instagram: 'i-instagram', twitter: 'i-twitter', x: 'i-twitter',
      github: 'i-github', linkedin: 'i-linkedin', youtube: 'i-youtube', spotify: 'i-spotify',
      threads: 'i-threads', snapchat: 'i-snapchat', phone: 'i-phone', location: 'i-location',
      donate: 'i-heart', email: 'i-mail', contacts: 'i-mail', about: 'i-gamepad',
      roblox: 'i-roblox', website: 'i-globe', globe: 'i-globe', link: 'i-link',
      send: 'i-send', image: 'i-image'
    };
    return map[String(name || '').toLowerCase()] || 'i-link';
  }

  function createConfigIcon(item) {
    var iconName = String(item.icon || item.action || 'link').toLowerCase();
    var customUrl = item.iconImg && iconName === 'link' ? safeImageUrl(item.iconImg, '') : '';
    if (customUrl) {
      var image = document.createElement('img');
      image.className = 'config-image-icon';
      image.src = customUrl;
      image.alt = '';
      image.width = 40;
      image.height = 40;
      image.decoding = 'async';
      image.addEventListener('error', function () { image.replaceWith(createIcon(iconForConfig(iconName))); }, { once: true });
      return image;
    }
    return createIcon(iconForConfig(iconName));
  }

  function createConfigLink(link, config, language, index, isAction) {
    if (!link || typeof link !== 'object') return null;
    var title = translateConfigText(link.title || '', config, language).trim();
    if (!title) return null;
    var action = /^[a-z0-9-]+$/i.test(String(link.action || '')) ? String(link.action).toLowerCase() : '';
    var modal = action ? document.getElementById('modal-' + action) : null;
    var url = safeLinkUrl(link.url, '');
    if (isAction && !modal) return null;
    if (!isAction && !url) return null;

    var element = document.createElement('a');
    element.className = isAction ? 'link-btn action-link' : 'link-btn';
    element.style.setProperty('--i', String(index));
    var key = String(link.icon || action || 'link').toLowerCase().replace(/[^a-z0-9-]/g, '') || 'link';
    element.dataset.platform = action || key;
    element.dataset.track = action || key;
    if (isAction) {
      element.href = '#modal-' + action;
      element.dataset.modalLink = 'modal-' + action;
    } else {
      element.href = url;
      if (!/^mailto:/i.test(url)) {
        element.target = '_blank';
        element.rel = 'noopener noreferrer';
      }
      element.appendChild(createSvgUse('button-snow', 'link-btn__snow', '0 0 160 16'));
    }

    var icon = document.createElement('span');
    icon.className = 'link-icon';
    icon.appendChild(createConfigIcon(link));
    element.appendChild(icon);

    var body = document.createElement('span');
    body.className = 'link-body';
    var text = document.createElement('span');
    text.className = 'link-text';
    text.textContent = title;
    body.appendChild(text);
    var subtitle = translateConfigText(link.subtitle || '', config, language).trim();
    if (subtitle) {
      var sub = document.createElement('span');
      sub.className = 'link-sub';
      sub.textContent = subtitle;
      sub.title = subtitle;
      body.appendChild(sub);
    }
    element.appendChild(body);

    if (!isAction) {
      var arrow = document.createElement('span');
      arrow.className = 'link-arrow';
      arrow.setAttribute('aria-hidden', 'true');
      arrow.appendChild(createIcon('i-arrow-up-right'));
      element.appendChild(arrow);
    }
    return element;
  }

  function renderConfigLinks(config, language) {
    if (!Array.isArray(config.links) || !primaryLinks) return;
    var actionRoot = document.getElementById('action-links');
    var divider = document.querySelector('.links-divider');
    var primaryFragment = document.createDocumentFragment();
    var actionFragment = document.createDocumentFragment();
    var primaryCount = 0;
    var actionCount = 0;
    config.links.slice(0, 40).forEach(function (link) {
      if (!link || typeof link !== 'object') return;
      var isAction = Boolean(link.action);
      var element = createConfigLink(link, config, language, isAction ? actionCount : primaryCount, isAction);
      if (!element) return;
      if (isAction) { actionFragment.appendChild(element); actionCount += 1; }
      else { primaryFragment.appendChild(element); primaryCount += 1; }
    });
    primaryLinks.replaceChildren(primaryFragment);
    primaryLinks.hidden = primaryCount === 0;
    if (actionRoot) {
      actionRoot.replaceChildren(actionFragment);
      actionRoot.hidden = actionCount === 0;
      actionRoot.classList.toggle('links', actionCount === 1);
      actionRoot.classList.toggle('action-grid', actionCount !== 1);
    }
    if (divider) divider.hidden = primaryCount === 0 || actionCount === 0;
  }

  function applyEditorAppearance(config) {
    var customBackground = document.getElementById('custom-background');
    var background = config.background || {};
    if (customBackground) {
      customBackground.style.removeProperty('background');
      customBackground.style.removeProperty('background-image');
      customBackground.style.setProperty('--custom-veil-alpha', '.7');
      customBackground.style.opacity = '0';
      if (background.type === 'color' && window.CSS && CSS.supports('color', background.color || '')) {
        customBackground.style.background = background.color;
        customBackground.style.opacity = '1';
      } else if (background.type === 'gradient' && background.gradient && !/url\s*\(/i.test(background.gradient) && window.CSS && CSS.supports('background-image', background.gradient)) {
        customBackground.style.backgroundImage = background.gradient;
        customBackground.style.opacity = '1';
      } else if (background.type === 'image' && background.src) {
        var backgroundUrl = safeImageUrl(background.src, '');
        if (backgroundUrl) {
          var parsedOverlay = Number(background.overlay);
          var overlay = Number.isFinite(parsedOverlay) ? clamp(parsedOverlay, 0, .92) : .55;
          var veilAlpha = clamp((.7 - overlay) / Math.max(.08, 1 - overlay), 0, 1);
          customBackground.style.setProperty('--custom-veil-alpha', veilAlpha.toFixed(3));
          customBackground.style.backgroundImage = 'linear-gradient(rgba(4, 19, 27, ' + overlay + '), rgba(4, 19, 27, ' + overlay + ')), url("' + backgroundUrl.replace(/["\\\n\r]/g, '') + '")';
          customBackground.style.opacity = '1';
        }
      }
    }
    var cardStyle = config.theme && config.theme.style;
    if (cardStyle === 'solid' || cardStyle === 'minimal') root.dataset.cardStyle = cardStyle;
    else delete root.dataset.cardStyle;
    if (config.theme && Number.isFinite(Number(config.theme.radius))) {
      var radius = clamp(Number(config.theme.radius), 10, 26);
      root.style.setProperty('--radius-link', radius + 'px');
      root.style.setProperty('--radius-shell', (radius + 12) + 'px');
    } else {
      root.style.removeProperty('--radius-link');
      root.style.removeProperty('--radius-shell');
    }
  }

  function applyConfig(config) {
    if (!config || typeof config !== 'object') return;
    applyEditorAppearance(config);
    var language = detectConfigLanguage(config);
    var name = translateConfigText(config.name || 'CONTORTUS', config, language).trim() || 'CONTORTUS';
    document.querySelectorAll('[data-profile-name]').forEach(function (element) { element.textContent = name; });
    var profileName = document.querySelector('.profile-name');
    if (profileName) profileName.classList.toggle('is-long-name', name.length > 11);

    if (Object.prototype.hasOwnProperty.call(config, 'bio')) {
      var bio = translateConfigText(config.bio, config, language).trim();
      document.querySelectorAll('[data-profile-bio]').forEach(function (element) {
        element.textContent = bio;
        element.hidden = !bio;
      });
    }

    var avatar = document.querySelector('[data-profile-avatar]');
    if (avatar && Object.prototype.hasOwnProperty.call(config, 'avatar')) {
      var fallback = defaultAvatarUrl();
      var desired = safeImageUrl(config.avatar, fallback) || fallback;
      avatar.alt = 'Аватар ' + name;
      avatar.dataset.fallback = '';
      avatar.onerror = function () {
        if (!avatar.dataset.fallback) {
          avatar.dataset.fallback = 'true';
          avatar.src = fallback;
        }
      };
      if (avatar.src !== desired && avatar.getAttribute('src') !== desired) avatar.src = desired;
    }

    if (Array.isArray(config.tags)) {
      var tagsRoot = document.getElementById('profile-tags');
      if (tagsRoot) {
        var tagFragment = document.createDocumentFragment();
        var tagCount = 0;
        config.tags.slice(0, 8).forEach(function (tagValue) {
          var text = translateConfigText(tagValue, config, language).trim();
          if (!text) return;
          var tag = document.createElement('span');
          tag.className = 'profile-tag';
          tag.textContent = text;
          tagFragment.appendChild(tag);
          tagCount += 1;
        });
        tagsRoot.replaceChildren(tagFragment);
        tagsRoot.hidden = tagCount === 0;
      }
    }

    renderConfigLinks(config, language);

    var sectionsRoot = document.getElementById('config-sections');
    if (sectionsRoot) {
      sectionsRoot.replaceChildren();
      (Array.isArray(config.sections) ? config.sections : []).slice(0, 10).forEach(function (section) {
        if (!section || !Array.isArray(section.items) || !section.items.length) return;
        var wrapper = document.createElement('section');
        wrapper.className = 'config-section';
        if (section.title) {
          var heading = document.createElement('h2');
          heading.textContent = translateConfigText(section.title, config, language);
          wrapper.appendChild(heading);
        }
        var grid = document.createElement('div');
        grid.className = 'config-section__grid';
        grid.style.gridTemplateColumns = 'repeat(' + clamp(Number(section.columns) || 2, 1, 4) + ', minmax(0, 1fr))';
        section.items.slice(0, 24).forEach(function (item) {
          if (!item || !item.title) return;
          var itemUrl = safeLinkUrl(item.url, '');
          if (!itemUrl) return;
          var card = document.createElement('a');
          card.className = 'config-catalog-card';
          card.href = itemUrl;
          card.target = '_blank';
          card.rel = 'noopener noreferrer';
          card.appendChild(createConfigIcon(item));
          var label = document.createElement('strong');
          label.textContent = translateConfigText(item.title, config, language);
          card.appendChild(label);
          if (item.subtitle) {
            var itemSubtitle = document.createElement('small');
            itemSubtitle.textContent = translateConfigText(item.subtitle, config, language);
            card.appendChild(itemSubtitle);
          }
          grid.appendChild(card);
        });
        if (grid.children.length) {
          wrapper.appendChild(grid);
          sectionsRoot.appendChild(wrapper);
        }
      });
    }

    if (config.seo) {
      if (config.seo.title) document.title = String(config.seo.title);
      if (config.seo.description) {
        var descriptionMeta = document.querySelector('meta[name="description"]');
        if (descriptionMeta) descriptionMeta.setAttribute('content', String(config.seo.description));
      }
    }
  }

  async function loadConfig() {
    if (window.__IDID_CONFIG__) { applyConfig(window.__IDID_CONFIG__); return; }
    if (window.location.protocol === 'file:') return;
    try {
      var response = await fetch('config.json');
      if (!response || !response.ok) return;
      applyConfig(await response.json());
    } catch (error) { /* The complete static card stays in place. */ }
  }

  window.ContortusSite = Object.freeze({
    applyConfig: applyConfig,
    refreshMetrics: resetCardTilt
  });
  loadConfig();
}());
