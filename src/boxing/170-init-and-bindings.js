  async function init() {
    if (dom.menuPlayButton) {
      dom.menuPlayButton.disabled = true;
      dom.menuPlayButton.textContent = 'JUGAR';
    }
    if (dom.quickplayStartButton) dom.quickplayStartButton.disabled = true;
    dom.startButton.disabled = true;
    configureAudioSession();
    installAudioUnlockHandlers();
    setupVolumeControls();
    setupMobileOptionControls();
    setupMobileControls();
    syncSelectedOpponentUi();

    if (mobileLike && dom.introSkipButton) {
      const label = dom.introSkipButton.querySelector('.intro-skip-label');
      if (label) label.textContent = 'MANTÉN PARA SALTAR';
    }

    if (CONFIG.images.menu) {
      dom.gameMenu.style.backgroundImage = `url("${CONFIG.images.menu}")`;
    }
    // The home logo is now a layered HTML composition. Keep support for the
    // previous single-image markup without assigning .src to the new DIV.
    if (CONFIG.images.logo && dom.menuLogo instanceof HTMLImageElement) {
      dom.menuLogo.src = CONFIG.images.logo;
    }
    if (CONFIG.images.infoLogo && dom.infoLogo) {
      dom.infoLogo.src = CONFIG.images.infoLogo;
    }
    if (dom.startupPresentLogo) {
      dom.startupPresentLogo.src = startupConfig.logo || CONFIG.images.infoLogo || '';
    }
    if (dom.startupIOSAudioImage && startupConfig.iosAudioNoticeImage) {
      dom.startupIOSAudioImage.src = startupConfig.iosAudioNoticeImage;
    }
    if (dom.startupFullscreenImage && startupConfig.fullscreenNoticeImage) {
      dom.startupFullscreenImage.src = startupConfig.fullscreenNoticeImage;
    }
    if (dom.historyMosaic || dom.quickplayMosaic || dom.medalsMosaic || dom.statisticsMosaic || dom.nameEditMosaic || dom.deleteSaveMosaic) {
      const tileLogo = quickplayConfig.tileLogo || CONFIG.images.infoLogo || '';
      if (tileLogo && dom.historyMosaic) dom.historyMosaic.style.backgroundImage = `url("${tileLogo}")`;
      if (tileLogo && dom.quickplayMosaic) dom.quickplayMosaic.style.backgroundImage = `url("${tileLogo}")`;
      if (tileLogo && dom.medalsMosaic) dom.medalsMosaic.style.backgroundImage = `url("${tileLogo}")`;
      if (tileLogo && dom.statisticsMosaic) dom.statisticsMosaic.style.backgroundImage = `url("${tileLogo}")`;
      if (tileLogo && dom.nameEditMosaic) dom.nameEditMosaic.style.backgroundImage = `url("${tileLogo}")`;
      if (tileLogo && dom.deleteSaveMosaic) dom.deleteSaveMosaic.style.backgroundImage = `url("${tileLogo}")`;
    }
    if (dom.historyMenuPanel && quickplayConfig.backgroundColor) {
      dom.historyMenuPanel.style.backgroundColor = quickplayConfig.backgroundColor;
    }
    if (dom.quickplayMenuPanel && quickplayConfig.backgroundColor) {
      dom.quickplayMenuPanel.style.backgroundColor = quickplayConfig.backgroundColor;
    }
    if (dom.medalsMenuPanel && quickplayConfig.backgroundColor) {
      dom.medalsMenuPanel.style.backgroundColor = quickplayConfig.backgroundColor;
    }
    if (dom.statisticsMenuPanel && quickplayConfig.backgroundColor) {
      dom.statisticsMenuPanel.style.backgroundColor = quickplayConfig.backgroundColor;
    }
    if (dom.nameEditMenuPanel && quickplayConfig.backgroundColor) {
      dom.nameEditMenuPanel.style.backgroundColor = quickplayConfig.backgroundColor;
    }

    showGameMenu();

    try {
      await preloadAllGameAssets();

      {
        createAudio();
        await activateFighter(fighterProfile());

        assetsReady = true;
        buildStoryRoute?.();
        buildQuickplayGrid();
        buildMedalsGrid();
        updateMedalsCollectionText();
        updateStatisticsUi();
        updatePlayModeLocks();
        refreshQuickplayGridSelection();
        if (dom.menuPlayButton) dom.menuPlayButton.disabled = false;
        if (dom.quickplayStartButton) dom.quickplayStartButton.disabled = false;
        dom.startButton.disabled = false;
        dom.startButton.textContent = 'REPETIR COMBATE';
        setStatus('Assets listos. Esperando combate.');
      }
      await runStartupSequence();
      playMenuMusic();
    } catch (error) {
      assetsReady = false;
      if (dom.menuPlayButton) dom.menuPlayButton.disabled = true;
      if (dom.quickplayStartButton) dom.quickplayStartButton.disabled = true;
      setStatus('No se pudieron cargar los assets.');
      showStartupError(error);
    }

    updateHud();
    lastTime = performance.now();
    requestAnimationFrame(loop);
  }

  if (dom.menuPlayButton) dom.menuPlayButton.addEventListener('click', openPlayModeMenu);
  if (dom.menuTutorialButton) dom.menuTutorialButton.addEventListener('click', startTutorialMode);
  if (dom.tutorialNextButton) dom.tutorialNextButton.addEventListener('click', tutorialAdvanceConversation);
  if (dom.tutorialPracticeAgainButton) dom.tutorialPracticeAgainButton.addEventListener('click', restartTutorialPractice);
  if (dom.tutorialFightButton) dom.tutorialFightButton.addEventListener('click', startTutorialSparFight);
  if (dom.menuHistoryButton) dom.menuHistoryButton.addEventListener('click', openStoryMenu);
  if (dom.menuQuickplayButton) dom.menuQuickplayButton.addEventListener('click', openQuickplayMenu);
  if (dom.menuIbaiChallengeButton) dom.menuIbaiChallengeButton.addEventListener('click', startIbaiChallenge);
  if (dom.menuTowerButton) dom.menuTowerButton.addEventListener('click', startTowerMode);
  if (dom.playModeBackButton) dom.playModeBackButton.addEventListener('click', showMainMenuPanel);
  if (dom.historyBackButton) dom.historyBackButton.addEventListener('click', closeStoryMenu);
  if (dom.historyStartButton) dom.historyStartButton.addEventListener('click', handleStoryAction);
  if (dom.quickplayBackButton) dom.quickplayBackButton.addEventListener('click', closeQuickplayMenu);
  if (dom.quickplayStartButton) dom.quickplayStartButton.addEventListener('click', handleQuickplayAction);
  if (dom.quickplayPreview) {
    dom.quickplayPreview.addEventListener('click', selectQuickplayVisibleFighter);
  }
  if (dom.menuMedalsButton) dom.menuMedalsButton.addEventListener('click', openMedalsMenu);
  if (dom.medalsBackButton) dom.medalsBackButton.addEventListener('click', closeMedalsMenu);
  // Fightercard export remains implemented but is intentionally not exposed in this draft.
  if (dom.menuStatisticsButton) dom.menuStatisticsButton.addEventListener('click', openStatisticsMenu);
  if (dom.statisticsBackButton) dom.statisticsBackButton.addEventListener('click', closeStatisticsMenu);
  if (dom.statisticsList) dom.statisticsList.addEventListener('scroll', updateStatisticsScrollIndicators, { passive: true });
  window.addEventListener('resize', () => { if (statisticsIsOpen()) window.requestAnimationFrame(updateStatisticsScrollIndicators); }, { passive: true });
  if (dom.statisticsEditNameButton) dom.statisticsEditNameButton.addEventListener('click', openStatisticsNameEditor);
  if (dom.statisticsNameConfirmButton) dom.statisticsNameConfirmButton.addEventListener('click', confirmStatisticsPlayerName);
  if (dom.fighterCardButton) dom.fighterCardButton.addEventListener('click', downloadTrainerCard);
  if (dom.exportSaveButton) dom.exportSaveButton.addEventListener('click', exportProgressSave);
  if (dom.importSaveButton && dom.importSaveInput) {
    dom.importSaveButton.addEventListener('click', () => dom.importSaveInput.click());
    dom.importSaveInput.addEventListener('change', () => importProgressSaveFromFile(dom.importSaveInput.files?.[0] || null));
  }
  if (dom.deleteSaveButton) dom.deleteSaveButton.addEventListener('click', deleteProgressSave);
  if (dom.deleteSaveConfirmButton) dom.deleteSaveConfirmButton.addEventListener('click', confirmDeleteProgressSave);
  if (dom.deleteSaveCancelButton) dom.deleteSaveCancelButton.addEventListener('click', cancelDeleteProgressSave);
  if (dom.menuOptionsButton) dom.menuOptionsButton.addEventListener('click', openOptionsMenu);
  if (dom.menuOptionsBackButton) dom.menuOptionsBackButton.addEventListener('click', closeOptionsMenu);
  if (dom.mobileOptionsBackButton) dom.mobileOptionsBackButton.addEventListener('click', closeOptionsMenu);
  if (dom.mobileOptionsGameButton) dom.mobileOptionsGameButton.addEventListener('click', showMobileOptionsGame);
  if (dom.mobileOptionsSoundButton) dom.mobileOptionsSoundButton.addEventListener('click', showMobileOptionsSound);
  if (dom.mobileGameBackButton) dom.mobileGameBackButton.addEventListener('click', showMobileOptionsRoot);
  if (dom.mobileSoundBackButton) dom.mobileSoundBackButton.addEventListener('click', showMobileOptionsRoot);
  if (dom.menuInfoButton) dom.menuInfoButton.addEventListener('click', openInformationMenu);
  if (dom.infoBackButton) dom.infoBackButton.addEventListener('click', closeInformationMenu);
  if (dom.infoCreditsButton) dom.infoCreditsButton.addEventListener('click', () => launchCreditsSequence('information'));
  if (dom.creditsCloseButton) dom.creditsCloseButton.addEventListener('click', closeCreditsSequence);
  dom.pauseResumeButton.addEventListener('click', resumeGame);
  dom.pauseOptionsButton.addEventListener('click', showPauseOptionsPanel);
  dom.pauseMenuButton.addEventListener('click', showPauseMenuConfirmation);
  dom.pauseOptionsBackButton.addEventListener('click', showPauseMainPanel);
  if (dom.pauseMobileGameButton) dom.pauseMobileGameButton.addEventListener('click', showPauseMobileGameOptions);
  if (dom.pauseMobileSoundButton) dom.pauseMobileSoundButton.addEventListener('click', showPauseMobileSoundOptions);
  if (dom.pauseMobileOptionsBackButton) dom.pauseMobileOptionsBackButton.addEventListener('click', showPauseMainPanel);
  if (dom.pauseMobileGameBackButton) dom.pauseMobileGameBackButton.addEventListener('click', showPauseMobileOptionsRoot);
  if (dom.pauseMobileSoundBackButton) dom.pauseMobileSoundBackButton.addEventListener('click', showPauseMobileOptionsRoot);
  if (dom.pauseMenuConfirmButton) dom.pauseMenuConfirmButton.addEventListener('click', confirmPauseMenuReturn);
  if (dom.pauseMenuCancelButton) dom.pauseMenuCancelButton.addEventListener('click', cancelPauseMenuConfirmation);
  if (dom.introSkipButton) {
    dom.introSkipButton.addEventListener('pointerdown', beginIntroSkipHold);
    dom.introSkipButton.addEventListener('pointerup', () => cancelIntroSkipHold('pointer'));
    dom.introSkipButton.addEventListener('pointercancel', () => cancelIntroSkipHold('pointer'));
    dom.introSkipButton.addEventListener('pointerleave', () => cancelIntroSkipHold('pointer'));
    dom.introSkipButton.addEventListener('contextmenu', (event) => event.preventDefault());
    dom.introSkipButton.addEventListener('click', (event) => event.preventDefault());
  }
  [dom.startupNameInput, dom.statisticsNameInput].filter(Boolean).forEach((input) => {
    input.addEventListener('input', () => {
      const safe = sanitizePlayerNameInput(input.value);
      if (input.value !== safe) input.value = safe;
      input.classList.remove('invalid');
    });
  });
  if (dom.statisticsNameInput) {
    dom.statisticsNameInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        confirmStatisticsPlayerName();
      }
    });
  }

  window.addEventListener('punchhub:progress-changed', () => {
    updateStatisticsUi();
    updatePlayModeLocks();
    refreshMedalsGridSelection();
    refreshQuickplayGridSelection();
    updateQuickplayActionButton();
    if (storyIsOpen?.()) {
      refreshStoryRouteSelection?.();
      updateStorySummary?.();
    }
    updateMedalsCollectionText();
    if (medalsIsOpen()) startMedalsPreview(medalsSelectedIndex);
  });

  document.addEventListener('click', (event) => {
    const button = event.target?.closest?.('button');
    if (!button || button.disabled) return;
    if (button.closest('.game-menu') || button.closest('.pause-menu')) playMenuClickSound();
  });

  dom.startButton.addEventListener('click', advanceModeAfterResult);
  dom.menuReturnButton.addEventListener('click', showGameMenu);
  document.addEventListener('dragstart', (event) => {
    if (event.target instanceof HTMLImageElement || event.target === canvas) event.preventDefault();
  });
  window.addEventListener('keydown', handleKeyDown, { passive: false });
  window.addEventListener('keyup', handleKeyUp);
  window.addEventListener('blur', () => { keys.clear(); clearMobilePointers(); });
  window.addEventListener('beforeunload', () => {
    stopQuickplayPreview();
    stopMedalsPreview();
    stopStatisticsPreview();
    progression?.flush?.();
    stopFighterSelectAudio();
    if (introVideoBlobUrl) URL.revokeObjectURL(introVideoBlobUrl);
    if (startupStoryVideoBlobUrl) URL.revokeObjectURL(startupStoryVideoBlobUrl);
  });
  document.addEventListener('visibilitychange', () => {
    keys.clear();
    clearMobilePointers();
    lastTime = performance.now();
    if (document.visibilityState === 'visible') syncMobileRuntimeUi(true);
    else releaseGameWakeLock();
  });

  init();
