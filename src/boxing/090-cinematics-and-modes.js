  function shouldPlayIntroFromMenu() {
    // Any fight launched from the home menu always runs the complete cinematic.
    // Only the REPEAT FIGHT action from the result screen bypasses the intro.
    return Boolean(introConfig && introConfig.enabled !== false);
  }

  function stopIntroVideo() {
    stopIntroSubtitleLoop(true);
    if (!dom.introVideo) return;
    try {
      dom.introVideo.pause();
      dom.introVideo.currentTime = 0;
    } catch (_) {}
  }

  function resetIntroSkipUi() {
    if (introSkipHoldRaf) cancelAnimationFrame(introSkipHoldRaf);
    introSkipHoldRaf = 0;
    introSkipHoldStartedAt = 0;
    introSkipHolding = false;
    introSkipHoldSource = '';
    if (!dom.introSkipButton) return;
    dom.introSkipButton.classList.remove('is-holding', 'is-complete');
    dom.introSkipButton.style.setProperty('--skip-progress', '0%');
    const label = dom.introSkipButton.querySelector('.intro-skip-label');
    if (label) label.textContent = 'MANTÉN PARA SALTAR';
  }

  function cancelIntroSkipHold(source = '') {
    if (source && introSkipHoldSource && source !== introSkipHoldSource) return;
    if (!introSkipHolding && !introSkipHoldRaf) return;
    resetIntroSkipUi();
  }

  function completeIntroSkipHold() {
    if (!introSkipHolding) return;
    introSkipHolding = false;
    introSkipHoldSource = '';
    if (introSkipHoldRaf) cancelAnimationFrame(introSkipHoldRaf);
    introSkipHoldRaf = 0;
    if (dom.introSkipButton) {
      dom.introSkipButton.classList.remove('is-holding');
      dom.introSkipButton.classList.add('is-complete');
      dom.introSkipButton.style.setProperty('--skip-progress', '100%');
      const label = dom.introSkipButton.querySelector('.intro-skip-label');
      if (label) label.textContent = 'SALTANDO...';
    }
    const resolveSkip = introSkipResolve;
    introSkipResolve = null;
    if (resolveSkip) resolveSkip();
  }

  function updateIntroSkipHold(now) {
    if (!introSkipHolding) return;
    const holdMs = Math.max(500, Number(introConfig.skipHoldSeconds || 3) * 1000);
    const progress = clamp((now - introSkipHoldStartedAt) / holdMs, 0, 1);
    if (dom.introSkipButton) {
      dom.introSkipButton.style.setProperty('--skip-progress', `${Math.round(progress * 100)}%`);
    }
    if (progress >= 1) {
      completeIntroSkipHold();
      return;
    }
    introSkipHoldRaf = requestAnimationFrame(updateIntroSkipHold);
  }

  function beginIntroSkipHold(event) {
    if (!dom.introSkipButton || state.phase !== 'intro' || !introSkipResolve) return;
    event?.preventDefault?.();
    if (introSkipHolding) return;
    resetIntroSkipUi();
    introSkipHolding = true;
    introSkipHoldSource = 'pointer';
    introSkipHoldStartedAt = performance.now();
    dom.introSkipButton.classList.add('is-holding');
    introSkipHoldRaf = requestAnimationFrame(updateIntroSkipHold);
  }

  function beginIntroKeyboardSkipHold(code, event) {
    if (!dom.introSkipButton || state.phase !== 'intro' || !introSkipResolve) return;
    event?.preventDefault?.();
    if (introSkipHolding) return;
    resetIntroSkipUi();
    introSkipHolding = true;
    introSkipHoldSource = `key:${code}`;
    introSkipHoldStartedAt = performance.now();
    dom.introSkipButton.classList.add('is-holding');
    introSkipHoldRaf = requestAnimationFrame(updateIntroSkipHold);
  }

  function cancelIntroKeyboardSkipHold(code) {
    cancelIntroSkipHold(`key:${code}`);
  }

  function resetIntroOverlay() {
    introSkipResolve = null;
    resetIntroSkipUi();
    if (!dom.introSequence) return;
    dom.introSequence.className = 'intro-sequence hidden';
    dom.introSequence.setAttribute('aria-hidden', 'true');
    stopIntroVideo();
    dom.gameMenu.classList.remove('intro-launching');
  }

  function cancelIntroSequence() {
    introRunToken += 1;
    stopIntroVideo();
    resetIntroOverlay();
  }

  function playIntroVideoToEnd(token) {
    return new Promise((resolve) => {
      if (!dom.introVideo || !introConfig.video) {
        resolve(false);
        return;
      }

      let settled = false;
      resetIntroSkipUi();
      const finish = (ok) => {
        if (settled) return;
        settled = true;
        dom.introVideo.removeEventListener('ended', onEnded);
        dom.introVideo.removeEventListener('error', onError);
        stopIntroSubtitleLoop(true);
        introSkipResolve = null;
        dom.introSequence?.classList.remove('can-skip');
        resetIntroSkipUi();
        resolve(ok && token === introRunToken);
      };
      const onEnded = () => finish(true);
      const onError = () => finish(false);

      introSkipResolve = () => {
        stopIntroVideo();
        finish(true);
      };
      dom.introSequence?.classList.add('can-skip');

      dom.introVideo.addEventListener('ended', onEnded, { once: true });
      dom.introVideo.addEventListener('error', onError, { once: true });
      try {
        ensureAudioReady().catch(() => {});
        dom.introVideo.currentTime = 0;
        dom.introVideo.volume = introVideoAudioSource ? 1 : (muted ? 0 : channelVolume('music'));
        startIntroSubtitleLoop();
        const promise = dom.introVideo.play();
        if (promise?.catch) promise.catch(() => finish(false));
      } catch (_) {
        finish(false);
      }
    });
  }

  function restoreMainIntroVideoSource() {
    if (!dom.introVideo || !introConfig.video) return;
    const source = introVideoBlobUrl || introConfig.video;
    if (dom.introVideo.src !== source) {
      dom.introVideo.src = source;
      dom.introVideo.preload = 'auto';
      dom.introVideo.load();
    }
  }

  function playModeVideoToEnd(token, videoPath) {
    return new Promise((resolve) => {
      if (!dom.introVideo || !videoPath) {
        resolve(false);
        return;
      }

      let settled = false;
      resetIntroSkipUi();
      stopIntroSubtitleLoop(true);
      const finish = (ok) => {
        if (settled) return;
        settled = true;
        dom.introVideo.removeEventListener('ended', onEnded);
        dom.introVideo.removeEventListener('error', onError);
        introSkipResolve = null;
        dom.introSequence?.classList.remove('can-skip');
        resetIntroSkipUi();
        resolve(ok && token === introRunToken);
      };
      const onEnded = () => finish(true);
      const onError = () => finish(false);

      introSkipResolve = () => {
        stopIntroVideo();
        finish(true);
      };
      dom.introSequence?.classList.add('can-skip');
      dom.introVideo.addEventListener('ended', onEnded, { once: true });
      dom.introVideo.addEventListener('error', onError, { once: true });

      try {
        dom.introVideo.pause();
        dom.introVideo.src = videoPath;
        dom.introVideo.preload = 'auto';
        dom.introVideo.load();
        ensureAudioReady().catch(() => {});
        dom.introVideo.currentTime = 0;
        dom.introVideo.volume = introVideoAudioSource ? 1 : (muted ? 0 : channelVolume('music'));
        const promise = dom.introVideo.play();
        if (promise?.catch) promise.catch(() => finish(false));
      } catch (_) {
        finish(false);
      }
    });
  }

  async function playModeCinematic(videoPath) {
    if (!videoPath || !dom.introSequence) return;
    const token = ++introRunToken;
    const blackoutMs = (Number(introConfig.blackoutSeconds) || 0.85) * 1000;
    const whiteRevealMs = (Number(introConfig.whiteRevealSeconds) || 0.52) * 1000;

    state.phase = 'intro';
    keys.clear();
    stopMenuMusic();
    stopFighterSelectAudio();
    stopTheme();
    hidePauseMenu();
    hideOverlay();
    dom.gameCard.classList.remove('is-playing');
    dom.menuPlayButton.disabled = true;
    dom.gameMenu.classList.add('intro-launching');

    dom.introSequence.style.setProperty('--intro-blackout-duration', `${blackoutMs}ms`);
    dom.introSequence.style.setProperty('--intro-white-reveal-duration', `${whiteRevealMs}ms`);
    dom.introSequence.className = 'intro-sequence closing';
    dom.introSequence.setAttribute('aria-hidden', 'false');

    await wait(blackoutMs);
    if (token !== introRunToken) return;
    dom.introSequence.className = 'intro-sequence black video-mode';
    dom.gameMenu.classList.add('hidden');
    await playModeVideoToEnd(token, videoPath);
    if (token !== introRunToken) return;
    stopIntroVideo();
    restoreMainIntroVideoSource();
    resetIntroOverlay();
    dom.menuPlayButton.disabled = !assetsReady;
  }

  async function activateFighterById(id) {
    const index = FIGHTER_ORDER.indexOf(id);
    if (index < 0) throw new Error(`Fighter desconocido: ${id}`);
    selectedFighterIndex = index;
    const fighter = FIGHTERS[id];
    await activateFighter(fighter);
    return fighter;
  }

  async function startIbaiChallenge() {
    if (!assetsReady || !IBAI_CHALLENGE_ORDER.length || !tutorialCompleted() || completedFightCount() < 3) return;
    resetRunMode('ibaiChallenge');
    const videoPath = modeConfig.ibaiChallenge?.video || 'assets/audio/ibaichallenge.mp4';
    await playModeCinematic(videoPath);
    runMode.challengeIndex = 0;
    runMode.difficultyMultiplier = 1;
    progression?.recordIbaiChallengeStage?.(1);
    await activateFighterById(IBAI_CHALLENGE_ORDER[0]);
    startFight();
  }

  async function startTowerMode() {
    if (!assetsReady || !tutorialCompleted() || completedFightCount() < 5) return;
    resetRunMode('tower');
    runMode.towerFloor = 1;
    runMode.difficultyMultiplier = 1;
    const id = randomTowerFighterId();
    if (!id) return;
    await activateFighterById(id);
    startFight();
  }

  async function advanceModeAfterResult() {
    if (runMode.type === 'tutorial' && tutorialIsSparring?.()) {
      restartTutorialSparFight?.();
      return;
    }

    if (runMode.type === 'story') {
      openStoryMenu?.();
      return;
    }

    if (runMode.type === 'ibaiChallenge') {
      if (runMode.finished || state.result?.winner !== 'player') {
        showGameMenu();
        return;
      }
      runMode.challengeIndex += 1;
      const nextId = IBAI_CHALLENGE_ORDER[runMode.challengeIndex];
      if (!nextId) {
        showGameMenu();
        return;
      }
      const step = Math.max(0, Number(modeConfig.ibaiChallenge?.difficultyStep ?? 0.05));
      runMode.difficultyMultiplier = 1 + runMode.challengeIndex * step;
      progression?.recordIbaiChallengeStage?.(runMode.challengeIndex + 1);
      await activateFighterById(nextId);
      startFight();
      return;
    }

    if (runMode.type === 'tower') {
      if (runMode.finished || state.result?.winner !== 'player') {
        showGameMenu();
        return;
      }
      runMode.towerFloor += 1;
      // Tower bonuses are derived from the floor in currentTowerStackCount().
      // Both player and opponent stop stacking after the configured maximum.
      runMode.difficultyMultiplier = 1;
      const id = randomTowerFighterId();
      if (!id) {
        showGameMenu();
        return;
      }
      await activateFighterById(id);
      startFight();
      return;
    }

    restartFightFromResults();
  }

  async function playIntroSequence() {
    if (!dom.introSequence) {
      startFight();
      return;
    }

    const token = ++introRunToken;
    const blackoutMs = (Number(introConfig.blackoutSeconds) || 0.85) * 1000;
    const fallbackHoldMs = (Number(introConfig.fallbackBlackHoldSeconds) || 0.30) * 1000;
    const whiteRevealMs = (Number(introConfig.whiteRevealSeconds) || 0.52) * 1000;

    state.phase = 'intro';
    keys.clear();
    stopMenuMusic();
    stopFighterSelectAudio();
    stopTheme();
    hidePauseMenu();
    hideOverlay();
    closeOptionsMenu();
    closeInformationMenu();
    dom.gameCard.classList.remove('is-playing');
    dom.menuPlayButton.disabled = true;
    dom.gameMenu.classList.add('intro-launching');

    dom.introSequence.style.setProperty('--intro-blackout-duration', `${blackoutMs}ms`);
    dom.introSequence.style.setProperty('--intro-white-reveal-duration', `${whiteRevealMs}ms`);
    dom.introSequence.className = 'intro-sequence closing';
    dom.introSequence.setAttribute('aria-hidden', 'false');
    setStatus('Iniciando presentacion.');

    await wait(blackoutMs);
    if (token !== introRunToken) return;

    dom.introSequence.className = 'intro-sequence black video-mode';
    dom.gameMenu.classList.add('hidden');

    let videoPlayed = false;
    if (introConfig.video && (introVideoReady || dom.introVideo?.src)) {
      videoPlayed = await playIntroVideoToEnd(token);
    }
    if (!videoPlayed) {
      await wait(fallbackHoldMs);
    }
    if (token !== introRunToken) return;

    stopIntroVideo();

    // sequence.mp4 finishes on white. Hold that white frame, start the fight
    // underneath it, then reveal the canvas with an inverse white flash.
    dom.introSequence.className = 'intro-sequence white-hold';
    startFight();
    if (token !== introRunToken) return;
    await wait(34);
    dom.introSequence.className = 'intro-sequence white-opening';
    await wait(whiteRevealMs);
    if (token !== introRunToken) return;

    resetIntroOverlay();
    dom.menuPlayButton.disabled = !assetsReady;
  }

  function startFightFromMenu() {
    if (!assetsReady) return;
    resetRunMode('quickplay');
    syncSelectedOpponentUi();
    if (shouldPlayIntroFromMenu()) {
      playIntroSequence();
      return;
    }
    startFight();
  }

  function setStatus(text, narrated = false) {
    if (!dom.fightStatus) return;
    dom.fightStatus.textContent = text;
    dom.fightStatus.classList.toggle('narrated', narrated);
    dom.fightStatus.classList.remove('is-visible');
    // Force animation restart so consecutive combat messages always fade independently.
    void dom.fightStatus.offsetWidth;
    dom.fightStatus.classList.add('is-visible');
  }

  function announceCombat(kind) {
    if (tutorialIsActive?.()) return;
    const lines = commentaryLines[kind];
    if (!lines || !lines.length) return;
    const speaker = commentators[Math.floor(Math.random() * commentators.length)];
    const opponentName = selectedOpponentProfile().name;
    const template = lines[Math.floor(Math.random() * lines.length)];
    const line = template.split('{opponent}').join(opponentName);
    setStatus(`${speaker}: ${line}`, true);
  }

