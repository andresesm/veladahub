  function handleKeyDown(event) {
    if (startupFlowActive) return;
    const code = event.code;

    // Text-entry screens own their keyboard input. Do not interpret letters as
    // boxing/menu controls while the player is typing a name.
    const targetTag = String(event.target?.tagName || '').toUpperCase();
    if (targetTag === 'INPUT' || targetTag === 'TEXTAREA') return;

    const introHoldKeys = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyJ', 'KeyK'];

    // Desktop shortcut: Space skips sequence.mp4 immediately. This is explicitly
    // shown in the intro UI so it is never a hidden control.
    if (state.phase === 'intro' && introSkipResolve && code === 'Space') {
      event.preventDefault();
      if (!event.repeat) {
        resetIntroSkipUi();
        if (dom.introSkipButton) {
          dom.introSkipButton.classList.add('is-complete');
          dom.introSkipButton.style.setProperty('--skip-progress', '100%');
          const label = dom.introSkipButton.querySelector('.intro-skip-label');
          if (label) label.textContent = 'SALTANDO...';
        }
        const resolveSkip = introSkipResolve;
        introSkipResolve = null;
        if (resolveSkip) resolveSkip();
      }
      return;
    }

    // During sequence.mp4, holding any gameplay key for 3 seconds skips the intro.
    // Repeated keydown events never restart the timer.
    if (state.phase === 'intro' && introSkipResolve && introHoldKeys.includes(code)) {
      event.preventDefault();
      if (!event.repeat) beginIntroKeyboardSkipHold(code, event);
      return;
    }

    if (storyIsOpen()) {
      const storyHandled = ['KeyA', 'KeyD', 'KeyJ', 'KeyK', 'Enter', 'Space'].includes(code);
      if (storyHandled) event.preventDefault();
      if (code === 'KeyA') { moveStoryCursor(-1); return; }
      if (code === 'KeyD') { moveStoryCursor(1); return; }
      if (!event.repeat && (code === 'KeyJ' || code === 'KeyK' || code === 'Enter' || code === 'Space')) {
        handleStoryAction();
        return;
      }
    }

    if (quickplayIsOpen()) {
      const quickplayHandled = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyJ', 'KeyK', 'Enter', 'Space'].includes(code);
      if (quickplayHandled) event.preventDefault();
      if (code === 'KeyW') { moveQuickplayCursor(0, -1); return; }
      if (code === 'KeyA') { moveQuickplayCursor(-1, 0); return; }
      if (code === 'KeyS') { moveQuickplayCursor(0, 1); return; }
      if (code === 'KeyD') { moveQuickplayCursor(1, 0); return; }
      if (!event.repeat && (code === 'KeyJ' || code === 'KeyK' || code === 'Enter' || code === 'Space')) {
        handleQuickplayAction();
        return;
      }
    }

    if (medalsIsOpen()) {
      const medalsHandled = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyJ', 'KeyK', 'Enter', 'Space'].includes(code);
      if (medalsHandled) event.preventDefault();
      if (code === 'KeyW') { moveMedalsCursor(0, -1); return; }
      if (code === 'KeyA') { moveMedalsCursor(-1, 0); return; }
      if (code === 'KeyS') { moveMedalsCursor(0, 1); return; }
      if (code === 'KeyD') { moveMedalsCursor(1, 0); return; }
      if (!event.repeat && (code === 'KeyJ' || code === 'KeyK' || code === 'Enter' || code === 'Space')) {
        selectFocusedMedalsFighter();
        return;
      }
    }

    const handled = ['KeyA', 'KeyD', 'KeyS', 'KeyJ', 'KeyK', 'KeyP'].includes(code);
    if (handled) event.preventDefault();
    if (event.repeat) return;

    if (code === 'KeyP') {
      togglePause();
      return;
    }

    if (state.phase === 'paused') return;
    if (code === 'KeyA' || code === 'KeyD') {
      tryPlayerMoveInput(code);
      return;
    }
    if (code === 'KeyS') {
      tryPlayerBlockInput();
      return;
    }
    if (code === 'KeyJ') tryPlayerAttack('left');
    if (code === 'KeyK') tryPlayerAttack('right');
  }

  function handleKeyUp(event) {
    if (startupFlowActive) { keys.clear(); return; }
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyJ', 'KeyK'].includes(event.code)) {
      cancelIntroKeyboardSkipHold(event.code);
    }
    if (event.code === 'KeyS') {
      if (state.player.blocking) startPlayerBlockCooldown();
      else {
        keys.delete(event.code);
        state.player.blockHoldTime = 0;
      }
    } else {
      keys.delete(event.code);
    }
    if (!keys.has('KeyA') && !keys.has('KeyD')) {
      state.player.lastMoveX = 0;
      state.player.moveHoldTime = 0;
    }
  }

  function mobileLandscape() {
    const viewport = window.visualViewport;
    const width = Number(viewport?.width || window.innerWidth || 0);
    const height = Number(viewport?.height || window.innerHeight || 0);
    return width >= height;
  }

  function setMobileGateVisible(visible) {
    if (!dom.mobilePlayGate) return;
    dom.mobilePlayGate.hidden = !visible;
    dom.mobilePlayGate.setAttribute('aria-hidden', visible ? 'false' : 'true');
  }

  function syncMobileGate() {
    document.documentElement.classList.toggle('mobile-game', mobileLike);
    if (startupFlowActive || !mobileLike || !dom.mobilePlayGate) {
      setMobileGateVisible(false);
      return;
    }

    const landscape = mobileLandscape();
    dom.mobilePlayGate.classList.toggle('is-ready', landscape);

    if (!landscape) {
      if (dom.mobilePlayGateTitle) dom.mobilePlayGateTitle.textContent = 'GIRA TU TELÉFONO';
      if (dom.mobilePlayGateCopy) dom.mobilePlayGateCopy.textContent = 'VELADA SE JUEGA EN HORIZONTAL.';
      if (dom.mobileFullscreenButton) dom.mobileFullscreenButton.hidden = true;
      if (dom.mobileIgnoreButton) dom.mobileIgnoreButton.hidden = true;
      setMobileGateVisible(true);
      return;
    }

    if (!mobileSessionStarted) {
      if (dom.mobilePlayGateTitle) dom.mobilePlayGateTitle.textContent = 'VELADA MÓVIL';
      if (dom.mobilePlayGateCopy) dom.mobilePlayGateCopy.textContent = 'USA EL TELÉFONO EN HORIZONTAL. TOCA EL BOTÓN PARA OCUPAR TODA LA PANTALLA CUANDO EL NAVEGADOR LO PERMITA.';
      if (dom.mobileFullscreenButton) dom.mobileFullscreenButton.hidden = false;
      if (dom.mobileIgnoreButton) dom.mobileIgnoreButton.hidden = false;
      setMobileGateVisible(true);
      return;
    }

    if (dom.mobileFullscreenButton) dom.mobileFullscreenButton.hidden = true;
    if (dom.mobileIgnoreButton) dom.mobileIgnoreButton.hidden = true;
    setMobileGateVisible(false);
  }

  function ignoreMobileFullscreen() {
    if (!mobileLike || !mobileLandscape()) return;
    mobileSessionStarted = true;
    syncMobileGate();
    syncMobileRuntimeUi(true);
  }

  async function enterMobileGameMode() {
    if (!mobileLike) return;
    mobileSessionStarted = true;

    if (!standaloneMode && !document.fullscreenElement && document.documentElement.requestFullscreen) {
      try {
        await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
      } catch (_) {
        try { await document.documentElement.requestFullscreen(); } catch (_) {}
      }
    }

    try {
      if (screen.orientation?.lock) await screen.orientation.lock('landscape');
    } catch (_) {
      // Orientation lock is best-effort. The portrait gate below remains the
      // authoritative lock when the platform does not expose this API.
    }

    syncMobileGate();
  }

  function mobileControlPhaseActive() {
    return mobileLike && mobileSessionStarted && ['countdown', 'fighting', 'round-end', 'midround', 'paused'].includes(state.phase);
  }

  function clearMobilePointers() {
    mobilePointerState.forEach((entry) => {
      try { handleKeyUp({ code: entry.code }); } catch (_) {}
      entry.button?.classList.remove('is-pressed');
    });
    mobilePointerState.clear();
  }

  function mobileKeyDown(code, target) {
    handleKeyDown({
      code,
      target,
      repeat: false,
      preventDefault() {}
    });
  }

  function bindMobileControlButton(button) {
    if (!button) return;
    const code = button.dataset.mobileCode;
    const mode = button.dataset.mobileMode || 'hold';
    if (!code) return;

    const releasePointer = (event) => {
      const entry = mobilePointerState.get(event.pointerId);
      if (!entry || entry.button !== button) return;
      mobilePointerState.delete(event.pointerId);
      button.classList.remove('is-pressed');
      if (mode === 'hold') handleKeyUp({ code });
      try { button.releasePointerCapture?.(event.pointerId); } catch (_) {}
    };

    button.addEventListener('pointerdown', (event) => {
      if (!mobileControlPhaseActive()) return;
      event.preventDefault();
      event.stopPropagation();
      if (mobilePointerState.has(event.pointerId)) return;
      try { button.setPointerCapture?.(event.pointerId); } catch (_) {}
      mobilePointerState.set(event.pointerId, { button, code, mode });
      button.classList.add('is-pressed');
      mobileKeyDown(code, button);
      if (mobileUiSettings.vibration && navigator.vibrate) {
        try { navigator.vibrate(8); } catch (_) {}
      }
      if (mode === 'tap') {
        window.setTimeout(() => button.classList.remove('is-pressed'), 90);
      }
    }, { passive: false });

    button.addEventListener('pointerup', releasePointer, { passive: false });
    button.addEventListener('pointercancel', releasePointer, { passive: false });
    button.addEventListener('lostpointercapture', releasePointer, { passive: false });
    button.addEventListener('contextmenu', (event) => event.preventDefault());
  }

  function setupMobileControls() {
    document.documentElement.classList.toggle('mobile-game', mobileLike);
    if (!mobileLike) {
      if (dom.mobileControls) dom.mobileControls.hidden = true;
      return;
    }

    document.querySelectorAll('[data-mobile-code]').forEach(bindMobileControlButton);
    if (dom.mobileFullscreenButton) {
      dom.mobileFullscreenButton.addEventListener('click', enterMobileGameMode);
    }
    if (dom.mobileIgnoreButton) {
      dom.mobileIgnoreButton.addEventListener('click', ignoreMobileFullscreen);
    }

    const refresh = () => {
      clearMobilePointers();
      syncMobileGate();
      syncMobileRuntimeUi(true);
    };
    window.addEventListener('resize', refresh, { passive: true });
    window.addEventListener('orientationchange', refresh, { passive: true });
    window.visualViewport?.addEventListener('resize', refresh, { passive: true });
    document.addEventListener('fullscreenchange', syncMobileGate);
    syncMobileGate();
  }

  async function requestGameWakeLock() {
    if (!mobileLike || !navigator.wakeLock?.request || wakeLockSentinel || wakeLockPending || document.visibilityState !== 'visible') return;
    wakeLockPending = true;
    try {
      wakeLockSentinel = await navigator.wakeLock.request('screen');
      wakeLockSentinel.addEventListener?.('release', () => { wakeLockSentinel = null; });
    } catch (_) {
      wakeLockSentinel = null;
    } finally {
      wakeLockPending = false;
    }
  }

  async function releaseGameWakeLock() {
    const sentinel = wakeLockSentinel;
    wakeLockSentinel = null;
    if (!sentinel) return;
    try { await sentinel.release(); } catch (_) {}
  }

  function syncMobileRuntimeUi(force = false) {
    if (!mobileLike || !dom.mobileControls) return;
    const key = `${state.phase}:${mobileSessionStarted}:${mobileLandscape()}`;
    if (!force && key === mobileRuntimePhase) return;
    mobileRuntimePhase = key;

    const active = mobileControlPhaseActive() && mobileLandscape();
    dom.mobileControls.hidden = !active;
    dom.mobileControls.setAttribute('aria-hidden', active ? 'false' : 'true');
    dom.mobileControls.classList.toggle('is-paused', state.phase === 'paused');

    if (!active) clearMobilePointers();
    if (active && state.phase !== 'paused') requestGameWakeLock();
    else releaseGameWakeLock();
  }

