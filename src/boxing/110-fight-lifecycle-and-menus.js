  function resetPositions() {
    state.player.x = gameConfig.playerInitialX ?? 427;
    state.player.y = (gameConfig.camera?.playerGroundY || 466) - (gameConfig.spriteRender?.playerHeight || 174);
    state.player.stamina = gameConfig.staminaMax;
    state.player.action = null;
    state.player.hitTimer = 0;
    state.player.hitKind = null;
    state.player.hitVariant = 0;
    state.player.lastMoveX = 0;
    state.player.moveHoldTime = 0;
    state.player.blocking = false;
    state.player.sideSwitchCooldown = 0;
    state.player.lastMoveInput = 0;
    state.player.blockCooldown = 0;
    state.player.blockHoldTime = 0;
    state.player.attackCooldown.left = 0;
    state.player.attackCooldown.right = 0;

    state.opponent.x = gameConfig.opponentInitialX ?? 421;
    state.opponent.y = (gameConfig.camera?.opponentGroundY || 378) - opponentRenderHeight();
    state.opponent.state = 'idle';
    state.opponent.stateTimer = 0;
    state.opponent.cooldown = 1.15;
    state.opponent.attack = null;
    state.opponent.guardAfterHit = 0;
    state.opponent.hitDuration = 0;
    state.opponent.round3Frenzy = false;
    state.opponent.moveDirection = 0;
    state.opponent.blockVariant = 0;
    state.opponent.hitVariant = 0;
    state.opponent.loseVariant = 0;
    state.opponent.victoryVariant = 0;
    state.opponent.cornerSitVariant = 0;
    state.opponent.activeSkills = new Set();
    state.opponent.skillCooldowns = Object.create(null);
    state.opponent.superPunchesUsed = 0;
    state.opponent.comboQueue = [];
    state.opponent.quickFeetTimer = 0;
    state.opponent.fakerElapsed = 0;
    state.opponent.fakerDuration = 0;
    state.opponent.fakerStrikeAt = 0;
    state.opponent.fakerPulseTimer = 0;
    state.opponent.counterAfterGuard = false;
    state.opponent.evadeDirection = 0;
    state.opponent.tactic = 'balanced';
    state.opponent.tacticTimer = 0;
    state.opponent.actionStamina = 4;
    state.opponent.actionStaminaMax = 4;
    state.opponent.staminaResting = false;

    state.referee.x = gameConfig.referee.xMin;
    state.referee.groundY = gameConfig.referee.groundYMin;
    state.referee.targetX = gameConfig.referee.xMax;
    state.referee.targetGroundY = rand(gameConfig.referee.groundYMin, gameConfig.referee.groundYMax);
    state.referee.moveTimer = 0;
    state.referee.moving = true;
    state.referee.fightTimer = 0;
    state.referee.reaction = null;
    state.referee.reactionTimer = 0;
    state.referee.ambientTimer = rand(
      Number(gameConfig.referee.ambientMinSeconds || 1.8),
      Number(gameConfig.referee.ambientMaxSeconds || 3.6)
    );
  }

  function resetFight() {
    state.round = 1;
    state.roundTime = gameConfig.roundSeconds;
    state.playerHealth = gameConfig.maxHealth;
    state.opponentHealth = gameConfig.maxHealth;
    state.result = null;
    state.roundClapperPlayed = false;
    state.halfHealthShoutPlayed = false;
    state.fightActiveMs = 0;
    crowdDuckToken += 1;
    crowdDuckFactor = 1;
    applyCrowdVolume();
    state.stats = freshStats();
    playerComboResetFight?.();
    floaters.length = 0;
    resetPositions();
    rollOpponentSkills();
    updateHud();
  }

  function stopTransientFightAudio() {
    [
      'win', 'lose', 'countGo', 'bell', 'bellEnd', 'clapper', 'shout', 'pause',
      'charge1', 'charge2', 'charge3', 'block1', 'block2', 'block3',
      'jab1', 'jab2', 'hard', 'dodge1', 'dodge2'
    ].forEach((name) => {
      const sound = audio[name];
      if (!sound) return;
      try {
        sound.pause();
        sound.currentTime = 0;
      } catch (_) {}
    });
  }

  function startFight() {
    if (!assetsReady) return;
    syncSelectedOpponentUi();
    hidePauseMenu();
    hideOverlay();
    hideGameMenu();
    stopTheme();
    stopTransientFightAudio();
    pausedPhase = null;
    keys.clear();
    crowdClock = 0;
    lastTime = performance.now();
    resetFight();
    progression?.recordFightStart?.(fighterProfile().id);
    updateStatisticsUi();
    playTheme();
    startRound(1);
  }

  function restartFightFromResults() {
    if (!assetsReady) return;
    // Rebuild the combat state from scratch instead of reusing any finished-round state.
    // REPEAT FIGHT is intentionally the only launch path that bypasses the cinematic intro.
    state.phase = 'restarting';
    state.phaseTime = 0;
    hideOverlay();
    startFight();
  }

  function startRound(round) {
    playerComboBreak?.('round-start');
    state.round = round;
    state.roundTime = currentRoundDurationSeconds?.() ?? gameConfig.roundSeconds;
    state.roundClapperPlayed = false;
    state.phase = 'countdown';
    state.phaseTime = gameConfig.countdownSeconds;
    state.player.action = null;
    state.player.stamina = gameConfig.staminaMax;
    state.player.hitTimer = 0;
    state.player.hitKind = null;
    state.player.hitVariant = 0;
    state.player.lastMoveX = 0;
    state.player.moveHoldTime = 0;
    state.player.blocking = false;
    state.player.sideSwitchCooldown = 0;
    state.player.lastMoveInput = 0;
    state.player.blockCooldown = 0;
    state.player.blockHoldTime = 0;
    state.player.attackCooldown.left = 0;
    state.player.attackCooldown.right = 0;
    state.opponent.state = 'idle';
    state.opponent.attack = null;
    state.opponent.cooldown = 0.8;
    resetOpponentSkillRoundState();
    const roundCenterX = Number(gameConfig.roundTransition?.centerX ?? gameConfig.opponentInitialX ?? 421);
    state.opponent.moveDirection = round > 1 && Math.abs(state.opponent.x - roundCenterX) > 0.75
      ? Math.sign(roundCenterX - state.opponent.x)
      : 0;
    state.referee.fightTimer = 0;
    state.referee.reaction = null;
    state.referee.reactionTimer = 0;
    state.referee.ambientTimer = rand(
      Number(gameConfig.referee.ambientMinSeconds || 1.8),
      Number(gameConfig.referee.ambientMaxSeconds || 3.6)
    );
    state.referee.moving = false;
    if (round === 3 && !tutorialIsActive?.()) {
      state.opponent.round3Frenzy = Math.random() < gameConfig.round3FrenzyChance;
    }
    keys.clear();

    setOverlayMode('countdown');
    showOverlay();
    dom.overlayKicker.textContent = `COMIENZA ROUND ${round}`;
    dom.overlayTitle.textContent = '3';
    // The countdown is intentionally only ROUND + 3/2/1. No advice text.
    dom.overlayText.textContent = '';
    dom.overlayStats.classList.add('hidden');
    dom.startButton.hidden = true;
    dom.menuReturnButton.hidden = true;
    playSfx('countGo', 0.40, 'sfx');
    setStatus(`Preparando round ${round}.`);
    updateHud();
  }

  function beginRoundCombat() {
    state.phase = 'fighting';
    const roundCenterX = Number(gameConfig.roundTransition?.centerX ?? gameConfig.opponentInitialX ?? 421);
    state.opponent.x = roundCenterX;
    state.opponent.moveDirection = 0;
    const diff = difficulty();
    state.opponent.cooldown = rand(0.72, 1.02) / diff.speed;
    state.referee.fightTimer = 0.68;
    state.referee.reaction = null;
    state.referee.reactionTimer = 0;
    state.referee.moving = false;
    hideOverlay();
    playSfx('bell', 0.65, 'sfx');
    setStatus(`Round ${state.round}: pelea.`);
  }

  function endRound() {
    playerComboBreak?.('round-end');
    state.player.action = null;
    state.opponent.attack = null;
    state.opponent.state = 'idle';
    state.opponent.staminaResting = false;
    keys.clear();
    playSfx('bellEnd', 0.65, 'sfx');

    if (state.round >= gameConfig.rounds) {
      finishByDecision();
      return;
    }

    // cornerSit is selected once for the whole between-round sequence. During
    // FIN DE ROUND the opponent walks from its current position toward the left
    // corner. MIDROUND then keeps the selected corner pose for exactly 5 seconds.
    const cornerSitFrames = (activeOpponentSprites?.cornerSit || []).filter(Boolean);
    state.opponent.cornerSitVariant = Math.floor(Math.random() * Math.max(1, cornerSitFrames.length));

    const roundTransition = gameConfig.roundTransition || {};
    const cornerX = Number(roundTransition.cornerX ?? gameConfig.opponentMoveMinX ?? 228);
    state.opponent.moveDirection = state.opponent.x > cornerX + 0.75 ? -1 : 0;
    state.referee.reaction = null;
    state.referee.reactionTimer = 0;
    state.referee.moving = false;

    state.phase = 'round-end';
    state.phaseTime = Math.max(0.1, Number(gameConfig.roundEndSeconds ?? 3));
    setOverlayMode('round-summary');
    showOverlay();
    dom.overlayKicker.textContent = '';
    dom.overlayTitle.textContent = `FIN DE ROUND ${state.round}`;
    dom.overlayText.textContent = '';
    dom.overlayStats.classList.add('hidden');
    dom.startButton.hidden = true;
    dom.menuReturnButton.hidden = true;
    setStatus(`Fin del round ${state.round}.`);
  }

  function beginMidround() {
    const roundTransition = gameConfig.roundTransition || {};
    state.opponent.x = Number(roundTransition.cornerX ?? gameConfig.opponentMoveMinX ?? 228);
    state.opponent.moveDirection = 0;
    state.opponent.state = 'idle';
    state.opponent.attack = null;
    state.phase = 'midround';
    state.phaseTime = Math.max(0.1, Number(gameConfig.breakSeconds ?? 5));
    setOverlayMode('round-summary');
    showOverlay();
    dom.overlayKicker.textContent = '';
    dom.overlayTitle.textContent = 'MIDROUND';
    dom.overlayText.textContent = '';
    dom.overlayStats.classList.add('hidden');
    dom.startButton.hidden = true;
    dom.menuReturnButton.hidden = true;
    setStatus(`Midround ${state.round}: descanso.`);
  }

  function finishByDecision() {
    const scores = currentJudgeScores();
    const playerScore = scores.player;
    const opponentScore = scores.opponent;
    const diff = playerScore - opponentScore;
    finishFight(diff >= 0 ? 'decision_win' : 'decision_loss', {
      playerScore,
      opponentScore,
      close: Math.abs(diff) <= 12
    });
  }

  function finishFight(outcome, extra = {}) {
    if (tutorialIsSparring?.()) {
      finishTutorialSparFight?.(outcome, extra);
      return;
    }
    if (state.phase === 'finished') return;
    state.phase = 'finished';
    playerComboBreak?.('fight-finished');
    state.player.action = null;
    state.opponent.attack = null;
    keys.clear();
    stopTheme();

    const playerWon = outcome === 'ko_win' || outcome === 'decision_win';
    triggerRefereeReaction(playerWon ? 'happyMax' : 'surpriseMax', 1.35);
    if (playerWon) {
      // lose es RANDOM_POOL: elegir una pose de derrota y mantenerla fija.
      const loseFrames = (activeOpponentSprites?.lose || []).filter(Boolean);
      state.opponent.loseVariant = Math.floor(Math.random() * Math.max(1, loseFrames.length));
    } else {
      // victory es RANDOM_POOL: elegir una pose de victoria y mantenerla fija.
      const victoryFrames = (activeOpponentSprites?.victory || []).filter(Boolean);
      state.opponent.victoryVariant = Math.floor(Math.random() * Math.max(1, victoryFrames.length));
    }

    progression?.recordFight?.({
      fighterId: fighterProfile().id,
      outcome,
      koMs: outcome === 'ko_win' ? state.fightActiveMs : null,
      perfectWin: playerWon && Number(state.stats.opponentDamage || 0) <= 0
    });
    if (playerWon && runMode.type === 'ibaiChallenge') {
      progression?.recordIbaiChallengeDefeat?.(fighterProfile().id);
    }
    if (playerWon && runMode.type === 'story') {
      registerStoryVictory?.(fighterProfile().id);
    }
    runMode.elapsedFightMs += Math.max(0, Number(state.fightActiveMs || 0));

    if (runMode.type === 'tower' && playerWon) {
      runMode.defeated += 1;
      progression?.recordTowerFloor?.(runMode.defeated);
    }
    if (runMode.type === 'ibaiChallenge' && playerWon && runMode.challengeIndex >= IBAI_CHALLENGE_ORDER.length - 1) {
      runMode.finished = true;
      progression?.completeIbaiChallenge?.(runMode.elapsedFightMs);
    }
    if ((runMode.type === 'tower' || runMode.type === 'ibaiChallenge') && !playerWon) {
      runMode.finished = true;
    }

    refreshMedalsGridSelection();
    updateMedalsCollectionText();
    updateStatisticsUi();

    playSfx(playerWon ? 'win' : 'lose', 0.65, 'music');

    const resultLabels = {
      ko_win: 'VICTORIA POR KO',
      decision_win: 'VICTORIA POR DECISIÓN',
      decision_loss: 'DERROTA POR DECISIÓN',
      ko_loss: 'DERROTA POR KO'
    };

    const title = resultLabels[outcome] || (playerWon ? 'VICTORIA' : 'DERROTA');
    setOverlayMode('result');
    if (runMode.type === 'quickplay') dom.overlay.classList.add('quickplay-result-mode');
    showOverlay();
    dom.overlayKicker.textContent = '';
    dom.overlayTitle.textContent = title;
    dom.overlayText.textContent = '';
    dom.overlayStats.innerHTML = [
      statHtml(Math.round(state.stats.playerDamage), 'Daño hecho'),
      statHtml(state.stats.punchesLanded, 'Golpes conectados'),
      statHtml(state.stats.dodges, 'Esquivas'),
      statHtml(state.stats.counters, 'Contras'),
      statHtml(Math.max(0, Math.ceil(state.playerHealth)), 'Tu vida'),
      statHtml(Math.max(0, Number(state.stats.opponentHits || 0)), 'Golpes recibidos')
    ].join('');
    dom.overlayStats.classList.remove('hidden');
    dom.startButton.hidden = false;
    dom.menuReturnButton.hidden = false;
    dom.menuReturnButton.textContent = 'VOLVER AL MENÚ';

    if (runMode.type === 'ibaiChallenge') {
      if (playerWon && runMode.challengeIndex >= IBAI_CHALLENGE_ORDER.length - 1) {
        dom.startButton.textContent = 'VOLVER AL MENÚ';
        dom.menuReturnButton.hidden = true;
      } else if (playerWon) {
        dom.startButton.textContent = 'SIGUIENTE COMBATE';
      } else {
        dom.startButton.textContent = 'VOLVER AL MENÚ';
        dom.menuReturnButton.hidden = true;
      }
    } else if (runMode.type === 'story') {
      dom.startButton.textContent = 'VOLVER A HISTORIA';
      dom.menuReturnButton.hidden = true;
    } else if (runMode.type === 'tower') {
      if (playerWon) {
        dom.startButton.textContent = 'SIGUIENTE PISO';
      } else {
        dom.startButton.textContent = 'VOLVER AL MENÚ';
        dom.menuReturnButton.hidden = true;
      }
    } else {
      dom.startButton.textContent = 'REPETIR COMBATE';
    }
    setStatus(title.toLowerCase().replace(/^./, c => c.toUpperCase()) + '.');

    state.result = {
      outcome,
      winner: playerWon ? 'player' : 'opponent',
      close: Boolean(extra.close),
      round: state.round,
      playerHealth: Math.max(0, state.playerHealth),
      opponentHealth: Math.max(0, state.opponentHealth),
      stats: { ...state.stats },
      scores: extra.playerScore == null ? null : {
        player: extra.playerScore,
        opponent: extra.opponentScore
      }
    };

    window.dispatchEvent(new CustomEvent('streamhub:boxing-result', { detail: state.result }));
  }

  function statHtml(value, label) {
    return `<div class="overlay-stat"><strong>${value}</strong><span>${label}</span></div>`;
  }

  function setOverlayMode(mode = '') {
    if (!dom.overlay) return;
    dom.overlay.classList.remove('countdown-mode', 'round-summary-mode', 'result-mode', 'quickplay-result-mode');
    if (mode) dom.overlay.classList.add(`${mode}-mode`);
  }

  function showOverlay() {
    dom.overlay.classList.remove('hidden');
  }

  function hideOverlay() {
    // Keep the current visual mode while the opacity transition finishes.
    // Removing it immediately made the default boxed overlay flash for a frame
    // between FIN DE ROUND / countdown / combat. The next show path always
    // calls setOverlayMode() explicitly, so no eager reset is necessary.
    dom.overlay.classList.add('hidden');
  }

  function hidePrimaryMenuPanels() {
    if (dom.mainMenuPanel) dom.mainMenuPanel.hidden = true;
    if (dom.playModeMenuPanel) dom.playModeMenuPanel.hidden = true;
    if (dom.optionsMenuPanel) dom.optionsMenuPanel.hidden = true;
    if (dom.informationMenuPanel) dom.informationMenuPanel.hidden = true;
    if (dom.historyMenuPanel) dom.historyMenuPanel.hidden = true;
    if (dom.quickplayMenuPanel) dom.quickplayMenuPanel.hidden = true;
    if (dom.medalsMenuPanel) dom.medalsMenuPanel.hidden = true;
    if (dom.statisticsMenuPanel) dom.statisticsMenuPanel.hidden = true;
    if (dom.nameEditMenuPanel) dom.nameEditMenuPanel.hidden = true;
    if (dom.deleteSaveMenuPanel) dom.deleteSaveMenuPanel.hidden = true;
    dom.gameMenu.classList.remove('information-open', 'history-open', 'quickplay-open', 'medals-open', 'statistics-open', 'name-edit-open', 'delete-save-open');
  }

  function showMainMenuPanel() {
    stopQuickplayPreview();
    stopMedalsPreview();
    stopStatisticsPreview();
    stopFighterSelectAudio();
    hidePrimaryMenuPanels();
    if (dom.mainMenuPanel) dom.mainMenuPanel.hidden = false;
    playMenuMusic();
  }

  function openPlayModeMenu() {
    stopQuickplayPreview();
    stopMedalsPreview();
    stopStatisticsPreview();
    stopFighterSelectAudio();
    hidePrimaryMenuPanels();
    updatePlayModeLocks?.();
    if (dom.playModeMenuPanel) dom.playModeMenuPanel.hidden = false;
    playMenuMusic();
  }

  function openQuickplayMenu() {
    if (!assetsReady || !tutorialCompleted()) return;
    hidePrimaryMenuPanels();
    if (dom.quickplayMenuPanel) dom.quickplayMenuPanel.hidden = false;
    dom.gameMenu.classList.add('quickplay-open');
    buildQuickplayGrid();
    normalizeQuickplaySelectionForUnlocks?.();
    quickplayCursorIndex = clamp(quickplayCursorIndex, 0, Math.max(0, FIGHTER_ORDER.length - 1));
    previewQuickplayFighter(quickplayCursorIndex, true);
    playMenuMusic();
  }

  function closeQuickplayMenu() {
    stopQuickplayPreview();
    stopFighterSelectAudio();
    quickplayCursorIndex = selectedFighterIndex;
    hidePrimaryMenuPanels();
    if (dom.playModeMenuPanel) dom.playModeMenuPanel.hidden = false;
    playMenuMusic();
  }

  function openMedalsMenu() {
    if (!assetsReady) return;
    stopQuickplayPreview();
    stopFighterSelectAudio();
    hidePrimaryMenuPanels();
    if (dom.medalsMenuPanel) dom.medalsMenuPanel.hidden = false;
    dom.gameMenu.classList.add('medals-open');
    buildMedalsGrid();
    refreshMedalsGridSelection();
    medalsSelectedIndex = clamp(medalsSelectedIndex, 0, Math.max(0, FIGHTER_ORDER.length - 1));
    medalsCursorIndex = medalsSelectedIndex;
    startMedalsPreview(medalsSelectedIndex);
    playMenuMusic();
  }

  function closeMedalsMenu() {
    stopMedalsPreview();
    hidePrimaryMenuPanels();
    if (dom.mainMenuPanel) dom.mainMenuPanel.hidden = false;
    playMenuMusic();
  }

  function openStatisticsMenu() {
    if (!assetsReady) return;
    stopQuickplayPreview();
    stopMedalsPreview();
    stopFighterSelectAudio();
    hidePrimaryMenuPanels();
    if (dom.statisticsMenuPanel) dom.statisticsMenuPanel.hidden = false;
    dom.gameMenu.classList.add('statistics-open');
    updateStatisticsUi();
    setStatisticsSaveStatus('');
    if (dom.statisticsList) dom.statisticsList.scrollTop = 0;
    window.requestAnimationFrame(updateStatisticsScrollIndicators);
    startStatisticsPlayerPreview({ rerollChampion: true });
    playMenuMusic();
  }

  function closeStatisticsMenu() {
    stopStatisticsPreview();
    resetStatisticsChampionSelection();
    hidePrimaryMenuPanels();
    if (dom.mainMenuPanel) dom.mainMenuPanel.hidden = false;
    playMenuMusic();
  }

  function saveMobileUiSettings() {
    try { localStorage.setItem(MOBILE_UI_SETTINGS_KEY, JSON.stringify(mobileUiSettings)); } catch (_) {}
  }

  function loadMobileUiSettings() {
    try {
      const raw = localStorage.getItem(MOBILE_UI_SETTINGS_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (Number.isFinite(Number(saved?.controlsScale))) mobileUiSettings.controlsScale = clamp(Number(saved.controlsScale), 0.75, 1.25);
      if (Number.isFinite(Number(saved?.controlsOpacity))) mobileUiSettings.controlsOpacity = clamp(Number(saved.controlsOpacity), 0.35, 1);
      if (Number.isFinite(Number(saved?.hudScale))) mobileUiSettings.hudScale = clamp(Number(saved.hudScale), 0.85, 1.15);
      if (typeof saved?.vibration === 'boolean') mobileUiSettings.vibration = saved.vibration;
    } catch (_) {}
  }

  function applyMobileUiSettings() {
    const root = document.documentElement;
    root.style.setProperty('--mobile-controls-scale', String(mobileUiSettings.controlsScale));
    root.style.setProperty('--mobile-controls-opacity', String(mobileUiSettings.controlsOpacity));
    root.style.setProperty('--mobile-hud-scale', String(mobileUiSettings.hudScale));

    const sizePercent = Math.round(mobileUiSettings.controlsScale * 100);
    const opacityPercent = Math.round(mobileUiSettings.controlsOpacity * 100);
    const hudPercent = Math.round(mobileUiSettings.hudScale * 100);
    const vibrationText = mobileUiSettings.vibration ? 'ON' : 'OFF';

    [dom.mobileControlSizeInput, dom.pauseMobileControlSizeInput].filter(Boolean).forEach((input) => {
      input.value = String(sizePercent);
    });
    [dom.mobileControlSizeValue, dom.pauseMobileControlSizeValue].filter(Boolean).forEach((label) => {
      label.textContent = `${sizePercent}%`;
    });
    [dom.mobileControlOpacityInput, dom.pauseMobileControlOpacityInput].filter(Boolean).forEach((input) => {
      input.value = String(opacityPercent);
    });
    [dom.mobileControlOpacityValue, dom.pauseMobileControlOpacityValue].filter(Boolean).forEach((label) => {
      label.textContent = `${opacityPercent}%`;
    });
    [dom.mobileHudSizeInput, dom.pauseMobileHudSizeInput].filter(Boolean).forEach((input) => {
      input.value = String(hudPercent);
    });
    [dom.mobileHudSizeValue, dom.pauseMobileHudSizeValue].filter(Boolean).forEach((label) => {
      label.textContent = `${hudPercent}%`;
    });
    [dom.mobileVibrationInput, dom.pauseMobileVibrationInput].filter(Boolean).forEach((input) => {
      input.checked = mobileUiSettings.vibration;
    });
    [dom.mobileVibrationValue, dom.pauseMobileVibrationValue].filter(Boolean).forEach((label) => {
      label.textContent = vibrationText;
    });
  }

  function setupMobileOptionControls() {
    loadMobileUiSettings();
    applyMobileUiSettings();
    if (!mobileLike) return;

    const bindRangeGroup = (inputs, applyValue) => {
      inputs.filter(Boolean).forEach((input) => {
        input.addEventListener('input', () => {
          applyValue(Number(input.value));
          applyMobileUiSettings();
          saveMobileUiSettings();
        });
      });
    };

    bindRangeGroup([dom.mobileControlSizeInput, dom.pauseMobileControlSizeInput], (value) => {
      mobileUiSettings.controlsScale = clamp(value / 100, 0.75, 1.25);
    });
    bindRangeGroup([dom.mobileControlOpacityInput, dom.pauseMobileControlOpacityInput], (value) => {
      mobileUiSettings.controlsOpacity = clamp(value / 100, 0.35, 1);
    });
    bindRangeGroup([dom.mobileHudSizeInput, dom.pauseMobileHudSizeInput], (value) => {
      mobileUiSettings.hudScale = clamp(value / 100, 0.85, 1.15);
    });

    [dom.mobileVibrationInput, dom.pauseMobileVibrationInput].filter(Boolean).forEach((input) => {
      input.addEventListener('change', () => {
        mobileUiSettings.vibration = Boolean(input.checked);
        applyMobileUiSettings();
        saveMobileUiSettings();
      });
    });
  }

  function showMobileOptionsRoot() {
    if (!mobileLike) return;
    if (dom.optionsDesktopPanel) dom.optionsDesktopPanel.hidden = true;
    if (dom.mobileOptionsRoot) dom.mobileOptionsRoot.hidden = false;
    if (dom.mobileOptionsGamePanel) dom.mobileOptionsGamePanel.hidden = true;
    if (dom.mobileOptionsSoundPanel) dom.mobileOptionsSoundPanel.hidden = true;
  }

  function showMobileOptionsGame() {
    if (!mobileLike) return;
    if (dom.mobileOptionsRoot) dom.mobileOptionsRoot.hidden = true;
    if (dom.mobileOptionsGamePanel) dom.mobileOptionsGamePanel.hidden = false;
    if (dom.mobileOptionsSoundPanel) dom.mobileOptionsSoundPanel.hidden = true;
  }

  function showMobileOptionsSound() {
    if (!mobileLike) return;
    if (dom.mobileOptionsRoot) dom.mobileOptionsRoot.hidden = true;
    if (dom.mobileOptionsGamePanel) dom.mobileOptionsGamePanel.hidden = true;
    if (dom.mobileOptionsSoundPanel) dom.mobileOptionsSoundPanel.hidden = false;
  }

  function openOptionsMenu() {
    stopQuickplayPreview();
    stopMedalsPreview();
    stopStatisticsPreview();
    stopFighterSelectAudio();
    hidePrimaryMenuPanels();
    if (dom.optionsMenuPanel) dom.optionsMenuPanel.hidden = false;
    if (mobileLike) {
      showMobileOptionsRoot();
    } else {
      if (dom.optionsDesktopPanel) dom.optionsDesktopPanel.hidden = false;
      if (dom.mobileOptionsRoot) dom.mobileOptionsRoot.hidden = true;
      if (dom.mobileOptionsGamePanel) dom.mobileOptionsGamePanel.hidden = true;
      if (dom.mobileOptionsSoundPanel) dom.mobileOptionsSoundPanel.hidden = true;
    }
    playMenuMusic();
  }

  function closeOptionsMenu() {
    if (dom.optionsMenuPanel) dom.optionsMenuPanel.hidden = true;
    if (mobileLike) showMobileOptionsRoot();
    showMainMenuPanel();
  }

  function openInformationMenu() {
    stopQuickplayPreview();
    stopMedalsPreview();
    stopStatisticsPreview();
    stopFighterSelectAudio();
    hidePrimaryMenuPanels();
    if (dom.informationMenuPanel) dom.informationMenuPanel.hidden = false;
    dom.gameMenu.classList.add('information-open');
    playMenuMusic();
  }

  function closeInformationMenu() {
    if (dom.informationMenuPanel) dom.informationMenuPanel.hidden = true;
    dom.gameMenu.classList.remove('information-open');
    showMainMenuPanel();
  }

  function showPauseMainPanel() {
    if (dom.pauseOptionsPanel) dom.pauseOptionsPanel.hidden = true;
    if (dom.pauseMenuConfirmPanel) dom.pauseMenuConfirmPanel.hidden = true;
    if (dom.pauseMainPanel) dom.pauseMainPanel.hidden = false;
  }

  function showPauseMobileOptionsRoot() {
    if (!mobileLike) return;
    if (dom.pauseDesktopOptionsPanel) dom.pauseDesktopOptionsPanel.hidden = true;
    if (dom.pauseMobileOptionsRoot) dom.pauseMobileOptionsRoot.hidden = false;
    if (dom.pauseMobileGamePanel) dom.pauseMobileGamePanel.hidden = true;
    if (dom.pauseMobileSoundPanel) dom.pauseMobileSoundPanel.hidden = true;
  }

  function showPauseMobileGameOptions() {
    if (!mobileLike) return;
    if (dom.pauseMobileOptionsRoot) dom.pauseMobileOptionsRoot.hidden = true;
    if (dom.pauseMobileGamePanel) dom.pauseMobileGamePanel.hidden = false;
    if (dom.pauseMobileSoundPanel) dom.pauseMobileSoundPanel.hidden = true;
  }

  function showPauseMobileSoundOptions() {
    if (!mobileLike) return;
    if (dom.pauseMobileOptionsRoot) dom.pauseMobileOptionsRoot.hidden = true;
    if (dom.pauseMobileGamePanel) dom.pauseMobileGamePanel.hidden = true;
    if (dom.pauseMobileSoundPanel) dom.pauseMobileSoundPanel.hidden = false;
  }

  function showPauseOptionsPanel() {
    if (dom.pauseMainPanel) dom.pauseMainPanel.hidden = true;
    if (dom.pauseMenuConfirmPanel) dom.pauseMenuConfirmPanel.hidden = true;
    if (dom.pauseOptionsPanel) dom.pauseOptionsPanel.hidden = false;

    if (mobileLike) {
      showPauseMobileOptionsRoot();
    } else {
      if (dom.pauseDesktopOptionsPanel) dom.pauseDesktopOptionsPanel.hidden = false;
      if (dom.pauseMobileOptionsRoot) dom.pauseMobileOptionsRoot.hidden = true;
      if (dom.pauseMobileGamePanel) dom.pauseMobileGamePanel.hidden = true;
      if (dom.pauseMobileSoundPanel) dom.pauseMobileSoundPanel.hidden = true;
    }
  }

  function showPauseMenuConfirmation() {
    if (dom.pauseMainPanel) dom.pauseMainPanel.hidden = true;
    if (dom.pauseOptionsPanel) dom.pauseOptionsPanel.hidden = true;
    if (dom.pauseMenuConfirmPanel) dom.pauseMenuConfirmPanel.hidden = false;
  }

  function cancelPauseMenuConfirmation() {
    showPauseMainPanel();
  }

  function confirmPauseMenuReturn() {
    showGameMenu();
  }

  function hidePauseMenu() {
    stopSfx('pause');
    pausedPhase = null;
    dom.pauseMenu.classList.add('hidden');
    dom.pauseMenu.setAttribute('aria-hidden', 'true');
    showPauseMainPanel();
  }

  function pauseGame() {
    if (!['fighting', 'countdown', 'round-end', 'midround'].includes(state.phase)) return;
    pausedPhase = state.phase;
    state.phase = 'paused';
    keys.clear();
    pauseTheme();
    if (!tutorialIsActive?.()) playSfx('pause', 0.40, 'sfx');
    showPauseMainPanel();
    dom.pauseMenu.classList.remove('hidden');
    dom.pauseMenu.setAttribute('aria-hidden', 'false');
    setStatus('Juego en pausa.');
  }

  function resumeGame() {
    if (state.phase !== 'paused') return;
    stopSfx('pause');
    const nextPhase = pausedPhase || 'fighting';
    pausedPhase = null;
    state.phase = nextPhase;
    keys.clear();
    dom.pauseMenu.classList.add('hidden');
    dom.pauseMenu.setAttribute('aria-hidden', 'true');
    showPauseMainPanel();
    if (!tutorialIsActive?.()) resumeTheme();
    lastTime = performance.now();
    setStatus(nextPhase === 'fighting' ? `Round ${state.round}: pelea.` : 'Combate reanudado.');
  }

  function togglePause() {
    if (state.phase === 'paused') resumeGame();
    else pauseGame();
  }

  function showGameMenu() {
    if (tutorialState?.active) abortTutorialMode?.();
    progression?.flush?.();
    resetRunMode('quickplay');
    updatePlayModeLocks?.();
    stopTheme();
    stopTransientFightAudio();
    stopFighterSelectAudio();
    cancelIntroSequence();
    hidePauseMenu();
    keys.clear();
    state.phase = 'menu';
    state.result = null;
    hideOverlay();
    dom.startButton.hidden = true;
    dom.menuReturnButton.hidden = true;
    showMainMenuPanel();
    dom.gameMenu.classList.remove('hidden');
    dom.gameCard.classList.remove('is-playing');
    playMenuMusic();
    setStatus('Menu principal.');
  }

  function hideGameMenu() {
    stopMenuMusic();
    stopFighterSelectAudio();
    dom.gameMenu.classList.add('hidden');
    dom.gameCard.classList.add('is-playing');
  }

