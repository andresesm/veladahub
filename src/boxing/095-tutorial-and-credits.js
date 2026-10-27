  const tutorialConfig = modeConfig.tutorial || {};

  const TUTORIAL_INTRO_CONVERSATION = Object.freeze([
    Object.freeze({
      text: 'Aquí vas a tener que hacer las cosas bien antes de poderte dar por entrenado.',
      pose: 'trainerArmsCrossed'
    }),
    Object.freeze({
      text: 'No necesito que llegues sabiendo pelear. Necesito que prestes atención, repitas lo que haga falta y no te rindas cuando algo no salga a la primera.',
      pose: 'trainerCommenting'
    }),
    Object.freeze({
      text: 'En este gimnasio equivocarse no es perder el tiempo. Es la forma de descubrir qué tienes que corregir antes de subir a un ring de verdad.',
      pose: 'trainerPointing'
    }),
    Object.freeze({
      text: 'Haz bien lo básico, mantén la cabeza fría y lo demás se construye encima. Si estás dispuesto a trabajar, yo estoy dispuesto a entrenarte.',
      pose: 'trainerCommenting'
    }),
    Object.freeze({
      text: 'Bien. Empecemos por lo más importante: moverte, administrar tu estamina y saber cuándo golpear o salir de la línea de ataque.',
      pose: 'trainerPointing'
    })
  ]);

  let tutorialState = null;
  let tutorialTrainerBundle = null;
  let tutorialGymBackground = null;
  let tutorialGymRing = null;
  let tutorialRestoreFighterIndex = null;
  let tutorialPoseTimer = 0;
  let tutorialStepTimer = 0;
  let tutorialVisual = null;

  let creditsRunToken = 0;
  let creditsScrollRaf = 0;
  let creditsSource = 'information';

  function tutorialIsActive() {
    return Boolean(tutorialState?.active && runMode.type === 'tutorial');
  }

  function tutorialIsLesson() {
    return Boolean(tutorialIsActive() && tutorialState?.mode === 'lesson');
  }

  function tutorialIsSparring() {
    return Boolean(tutorialIsActive() && tutorialState?.mode === 'spar');
  }

  function currentRoundDurationSeconds() {
    if (tutorialIsSparring()) return Math.max(10, Number(tutorialConfig.sparRoundSeconds || 30));
    return gameConfig.roundSeconds;
  }

  function tutorialInputAllowed(kind) {
    if (!tutorialIsActive()) return true;
    if (tutorialIsSparring()) return true;
    if (!tutorialIsLesson()) return false;
    if (kind === 'move') return tutorialState.step === 'movement' || tutorialState.step === 'dodge';
    if (kind === 'attack') return tutorialState.step === 'stamina' || tutorialState.step === 'punches';
    if (kind === 'block') return false;
    return false;
  }

  function clearTutorialTimers() {
    if (tutorialPoseTimer) window.clearTimeout(tutorialPoseTimer);
    if (tutorialStepTimer) window.clearTimeout(tutorialStepTimer);
    tutorialPoseTimer = 0;
    tutorialStepTimer = 0;
  }

  function resetTutorialVisual() {
    clearTutorialTimers();
    tutorialVisual = {
      pose: 'trainerIdle',
      poolIndex: 0,
      sequence: null,
      sequenceStartedAt: 0,
      sequenceFrameMs: 135,
      sequenceCallback: null,
      commentingIndex: chooseTrainerPoolIndex('trainerCommenting'),
      commentingChangeAt: Math.random() < 0.5 ? 2 : 3,
      nextBlinkAt: performance.now() + rand(4500, 9000)
    };
  }

  function trainerFrames(name) {
    return (activeOpponentSprites?.[name] || []).filter(Boolean);
  }

  function chooseTrainerPoolIndex(name) {
    const frames = trainerFrames(name);
    return frames.length ? Math.floor(Math.random() * frames.length) : 0;
  }

  function setTrainerIdle() {
    if (!tutorialVisual) resetTutorialVisual();
    tutorialVisual.pose = 'trainerIdle';
    tutorialVisual.poolIndex = 0;
    tutorialVisual.nextBlinkAt = performance.now() + rand(4500, 9000);
  }

  function setTrainerPoolPose(name, holdMs = 850) {
    if (!tutorialVisual) resetTutorialVisual();
    if (tutorialPoseTimer) window.clearTimeout(tutorialPoseTimer);
    tutorialVisual.sequence = null;
    tutorialVisual.pose = name;

    if (name === 'trainerCommenting') tutorialVisual.poolIndex = tutorialVisual.commentingIndex;
    else tutorialVisual.poolIndex = chooseTrainerPoolIndex(name);

    tutorialPoseTimer = window.setTimeout(() => {
      tutorialPoseTimer = 0;
      if (tutorialIsLesson() && tutorialVisual?.pose === name && !tutorialVisual.sequence) setTrainerIdle();
    }, Math.max(250, Number(holdMs || 850)));
  }

  function playTrainerSequence(name, callback = null, frameMs = 135) {
    if (!tutorialVisual) resetTutorialVisual();
    if (tutorialPoseTimer) window.clearTimeout(tutorialPoseTimer);
    tutorialPoseTimer = 0;
    tutorialVisual.sequence = name;
    tutorialVisual.sequenceStartedAt = performance.now();
    tutorialVisual.sequenceFrameMs = Math.max(70, Number(frameMs || 135));
    tutorialVisual.sequenceCallback = typeof callback === 'function' ? callback : null;
  }

  function completeTrainerSequence() {
    if (!tutorialVisual?.sequence) return;
    const callback = tutorialVisual.sequenceCallback;
    tutorialVisual.sequence = null;
    tutorialVisual.sequenceCallback = null;
    setTrainerIdle();
    if (callback) window.setTimeout(callback, 0);
  }

  function currentTrainerTutorialImage() {
    if (!tutorialIsLesson()) return null;
    if (!tutorialVisual) resetTutorialVisual();

    const now = performance.now();
    if (!tutorialVisual.sequence && tutorialVisual.pose === 'trainerIdle' && now >= tutorialVisual.nextBlinkAt) {
      playTrainerSequence('trainerBlink', null, 110);
    }

    if (tutorialVisual.sequence) {
      const frames = trainerFrames(tutorialVisual.sequence);
      if (frames.length) {
        const elapsed = Math.max(0, now - tutorialVisual.sequenceStartedAt);
        const index = Math.floor(elapsed / tutorialVisual.sequenceFrameMs);
        if (index < frames.length) return frames[index];
        completeTrainerSequence();
      } else {
        completeTrainerSequence();
      }
    }

    if (tutorialVisual.pose === 'trainerIdle') {
      const frames = trainerFrames('trainerIdle');
      if (frames.length) return frames[Math.floor(animationClock * 4) % frames.length];
    }

    const pool = trainerFrames(tutorialVisual.pose);
    if (pool.length) return pool[tutorialVisual.poolIndex % pool.length];
    return pickAnimatedFrame(activeOpponentSprites?.idle, 4);
  }

  function currentTrainerSparResultImage() {
    if (!tutorialIsSparring() || state.phase !== 'finished' || !tutorialState?.resultSequenceName) return null;
    const frames = trainerFrames(tutorialState.resultSequenceName);
    if (!frames.length) return null;
    const elapsed = Math.max(0, performance.now() - Number(tutorialState.resultSequenceStartedAt || 0));
    const frameMs = 170;
    return frames[Math.min(frames.length - 1, Math.floor(elapsed / frameMs))];
  }

  function tutorialDialogue(text, pose = 'trainerCommenting') {
    if (!tutorialIsLesson()) return;
    tutorialState.bubbles += 1;
    if (tutorialVisual && tutorialState.bubbles >= tutorialVisual.commentingChangeAt) {
      const frames = trainerFrames('trainerCommenting');
      let nextIndex = chooseTrainerPoolIndex('trainerCommenting');
      if (frames.length > 1 && nextIndex === tutorialVisual.commentingIndex) {
        nextIndex = (nextIndex + 1 + Math.floor(Math.random() * (frames.length - 1))) % frames.length;
      }
      tutorialVisual.commentingIndex = nextIndex;
      tutorialVisual.commentingChangeAt = tutorialState.bubbles + (Math.random() < 0.5 ? 2 : 3);
    }
    if (dom.tutorialSpeechText) dom.tutorialSpeechText.textContent = text;
    setTrainerPoolPose(pose, 1050);
  }

  function tutorialProgressLines(lines = []) {
    if (!dom.tutorialProgress) return;
    dom.tutorialProgress.innerHTML = lines
      .filter(Boolean)
      .map((line) => `<div class="tutorial-progress-line">${line}</div>`)
      .join('');
    dom.tutorialProgress.hidden = !lines.filter(Boolean).length;
  }

  function hideTutorialActionButtons() {
    if (dom.tutorialNextButton) dom.tutorialNextButton.hidden = true;
    if (dom.tutorialPracticeAgainButton) dom.tutorialPracticeAgainButton.hidden = true;
    if (dom.tutorialFightButton) dom.tutorialFightButton.hidden = true;
  }

  function showTutorialNextButton(label = 'CONTINUAR') {
    hideTutorialActionButtons();
    if (!dom.tutorialNextButton) return;
    dom.tutorialNextButton.textContent = label;
    dom.tutorialNextButton.hidden = false;
  }

  function showTutorialDecisionButtons() {
    hideTutorialActionButtons();
    if (dom.tutorialPracticeAgainButton) dom.tutorialPracticeAgainButton.hidden = false;
    if (dom.tutorialFightButton) dom.tutorialFightButton.hidden = false;
  }

  function showTutorialUi() {
    if (!dom.tutorialUi) return;
    dom.tutorialUi.classList.remove('hidden');
    dom.tutorialUi.setAttribute('aria-hidden', 'false');
    if (dom.tutorialSpeaker) dom.tutorialSpeaker.textContent = TRAINER_PROFILE.name.toUpperCase();
  }

  function hideTutorialUi() {
    hideTutorialActionButtons();
    if (!dom.tutorialUi) return;
    dom.tutorialUi.classList.add('hidden');
    dom.tutorialUi.setAttribute('aria-hidden', 'true');
  }

  function tutorialCenterFighters() {
    state.player.x = gameConfig.playerInitialX ?? 427;
    state.opponent.x = gameConfig.opponentInitialX ?? 421;
    state.player.lastMoveX = 0;
    state.player.moveHoldTime = 0;
    keys.clear();
  }

  function tutorialStepReaction(next) {
    if (!tutorialIsLesson() || tutorialState.transitioning) return;
    tutorialState.transitioning = true;
    if (Math.random() < 0.33 && trainerFrames('trainerNod').length) {
      playTrainerSequence('trainerNod', next, 125);
    } else {
      tutorialStepTimer = window.setTimeout(next, 260);
    }
  }

  function resetTutorialPracticeCounters() {
    if (!tutorialState) return;
    tutorialState.movesTotal = 0;
    tutorialState.movesLeft = 0;
    tutorialState.movesRight = 0;
    tutorialState.staminaPunchDone = false;
    tutorialState.punchLeft = 0;
    tutorialState.punchRight = 0;
    tutorialState.receivedHit = false;
    tutorialState.dodgeLeft = 0;
    tutorialState.dodgeRight = 0;
    tutorialState.dodgeIntent = '';
    tutorialState.expectedDodge = '';
    tutorialState.attackScheduledAt = 0;
    tutorialState.transitioning = false;
  }

  function tutorialShowConversationLine() {
    if (!tutorialIsLesson() || tutorialState.step !== 'conversation') return;
    const index = clamp(Number(tutorialState.conversationIndex || 0), 0, TUTORIAL_INTRO_CONVERSATION.length - 1);
    const line = TUTORIAL_INTRO_CONVERSATION[index];
    tutorialDialogue(line.text, line.pose);
    tutorialProgressLines([]);
    const finalLine = index >= TUTORIAL_INTRO_CONVERSATION.length - 1;
    showTutorialNextButton(finalLine ? 'EMPEZAR' : 'CONTINUAR');
  }

  function tutorialAdvanceConversation() {
    if (!tutorialIsLesson() || tutorialState.step !== 'conversation') return;
    if (tutorialState.conversationIndex < TUTORIAL_INTRO_CONVERSATION.length - 1) {
      tutorialState.conversationIndex += 1;
      tutorialShowConversationLine();
      return;
    }
    hideTutorialActionButtons();
    resetTutorialPracticeCounters();
    tutorialSetStep('movement');
  }

  function tutorialSetStep(step) {
    if (!tutorialIsLesson()) return;
    tutorialState.step = step;
    tutorialState.transitioning = false;
    tutorialState.dodgeIntent = '';
    tutorialState.expectedDodge = '';
    tutorialState.attackScheduledAt = 0;
    hideTutorialActionButtons();
    tutorialCenterFighters();

    if (step === 'movement') {
      tutorialDialogue('Primero, muévete con A y D. Haz al menos seis movimientos y asegúrate de ir como mínimo dos veces hacia cada lado.', 'trainerPointing');
      tutorialProgressLines([
        `MOVIMIENTOS ${tutorialState.movesTotal}/6`,
        `A · IZQUIERDA ${tutorialState.movesLeft}/2`,
        `D · DERECHA ${tutorialState.movesRight}/2`
      ]);
      return;
    }

    if (step === 'stamina') {
      tutorialDialogue('La barra de ESTAMINA limita tus acciones. Lanza un golpe con J o K y fíjate en cómo baja y luego vuelve a recuperarse.', 'trainerPointing');
      tutorialProgressLines(['LANZA 1 GOLPE']);
      return;
    }

    if (step === 'punches') {
      tutorialDialogue('Ahora practica el golpeo básico. Necesito seis golpes con J y seis golpes con K.', 'trainerCommenting');
      tutorialProgressLines([
        `J ${tutorialState.punchLeft}/6`,
        `K ${tutorialState.punchRight}/6`
      ]);
      return;
    }

    if (step === 'receive') {
      tutorialDialogue('Cuando recibes un golpe también pierdes estamina. No hace falta memorizar una cantidad: solo recuerda que recibir daño también te cansa.', 'trainerArmsCrossed');
      tutorialProgressLines(['RECIBE 1 GOLPE']);
      tutorialState.attackScheduledAt = performance.now() + 1250;
      return;
    }

    if (step === 'dodge') {
      tutorialDialogue('Por último, vamos a practicar las esquivas. Te atacaré hacia un lado al azar. Esquiva tres veces hacia cada lado.', 'trainerPointing');
      tutorialProgressLines([
        `IZQUIERDA ${tutorialState.dodgeLeft}/3`,
        `DERECHA ${tutorialState.dodgeRight}/3`,
        'PREPÁRATE...'
      ]);
      tutorialState.attackScheduledAt = performance.now() + 1250;
      return;
    }

    if (step === 'decision') {
      tutorialDialogue('¿Entendiste todo? Si quieres, practicamos otra vez. Si estás listo, demuéstramelo peleando conmigo.', 'trainerArmsCrossed');
      tutorialProgressLines([]);
      showTutorialDecisionButtons();
    }
  }

  async function prepareTutorialAssets() {
    tutorialTrainerBundle = await loadFighterAssets(TRAINER_PROFILE);
    const [background, ring] = await Promise.all([
      tutorialConfig.gymBackground
        ? loadImage(tutorialConfig.gymBackground).catch(() => null)
        : Promise.resolve(null),
      tutorialConfig.gymRing
        ? loadImage(tutorialConfig.gymRing).catch(() => null)
        : Promise.resolve(null)
    ]);
    tutorialGymBackground = background;
    tutorialGymRing = ring;
    return Boolean(tutorialTrainerBundle);
  }

  async function startTutorialMode() {
    if (!assetsReady || tutorialCompleted() || tutorialIsActive()) return;

    tutorialRestoreFighterIndex = selectedFighterIndex;
    const assetsPromise = prepareTutorialAssets();
    const videoPath = String(tutorialConfig.video || 'assets/audio/tutorial.mp4').trim();
    if (videoPath) await playModeCinematic(videoPath);

    try {
      await assetsPromise;
    } catch (error) {
      console.error('[tutorial] No se pudieron cargar los assets del entrenador.', error);
      setStatus('No se pudieron cargar los assets del tutorial.');
      return;
    }

    resetRunMode('tutorial');
    activeFighter = TRAINER_PROFILE;
    activeOpponentSprites = tutorialTrainerBundle.sprites;
    stopMenuMusic();
    stopFighterSelectAudio();
    stopTheme();
    stopTransientFightAudio();
    hidePauseMenu();
    hideOverlay();
    hideGameMenu();
    keys.clear();
    resetFight();

    state.phase = 'fighting';
    state.round = 1;
    state.roundTime = currentRoundDurationSeconds();
    state.playerHealth = gameConfig.maxHealth;
    state.opponentHealth = gameConfig.maxHealth;
    state.player.stamina = gameConfig.staminaMax;
    state.opponent.state = 'idle';
    state.opponent.attack = null;
    state.opponent.cooldown = 999;
    lastTime = performance.now();

    tutorialState = {
      active: true,
      mode: 'lesson',
      step: 'conversation',
      conversationIndex: 0,
      bubbles: 0,
      movesTotal: 0,
      movesLeft: 0,
      movesRight: 0,
      staminaPunchDone: false,
      punchLeft: 0,
      punchRight: 0,
      receivedHit: false,
      dodgeLeft: 0,
      dodgeRight: 0,
      dodgeIntent: '',
      expectedDodge: '',
      attackScheduledAt: 0,
      transitioning: false,
      resultSequenceName: '',
      resultSequenceStartedAt: 0
    };
    resetTutorialVisual();
    showTutorialUi();
    syncOpponentHudPortrait(TRAINER_PROFILE);
    if (dom.opponentNameText) dom.opponentNameText.textContent = TRAINER_PROFILE.name.toUpperCase();
    tutorialShowConversationLine();
    updateHud();
    setStatus('Tutorial.');
  }

  function abortTutorialMode() {
    if (!tutorialState?.active) return;
    clearTutorialTimers();
    tutorialState.active = false;
    hideTutorialUi();
    keys.clear();

    const restoreIndex = clamp(Number(tutorialRestoreFighterIndex ?? 0), 0, Math.max(0, FIGHTER_ORDER.length - 1));
    tutorialRestoreFighterIndex = null;
    const fighter = fighterAt(restoreIndex);
    const bundle = fighter ? fighterAssetCache.get(fighter.id) : null;
    if (fighter && bundle) {
      selectedFighterIndex = restoreIndex;
      quickplayCursorIndex = restoreIndex;
      activeFighter = fighter;
      activeOpponentSprites = bundle.sprites;
      syncSelectedOpponentUi();
    }
  }

  function restartTutorialPractice() {
    if (!tutorialIsLesson()) return;
    clearTutorialTimers();
    resetFight();
    state.phase = 'fighting';
    state.round = 1;
    state.roundTime = currentRoundDurationSeconds();
    state.opponent.cooldown = 999;
    resetTutorialPracticeCounters();
    resetTutorialVisual();
    showTutorialUi();
    tutorialSetStep('movement');
    updateHud();
  }

  function startTutorialSparFight() {
    if (!tutorialIsActive()) return;
    clearTutorialTimers();
    hideTutorialUi();
    tutorialState.mode = 'spar';
    tutorialState.step = 'spar';
    tutorialState.resultSequenceName = '';
    tutorialState.resultSequenceStartedAt = 0;
    keys.clear();
    stopTheme();
    stopTransientFightAudio();
    resetFight();
    state.roundTime = currentRoundDurationSeconds();
    lastTime = performance.now();
    startRound(1);
    if (dom.opponentNameText) dom.opponentNameText.textContent = TRAINER_PROFILE.name.toUpperCase();
    setStatus('Pelea de entrenamiento.');
  }

  function restartTutorialSparFight() {
    if (!tutorialIsSparring()) return;
    hideOverlay();
    startTutorialSparFight();
  }

  function finishTutorialSparFight(outcome, extra = {}) {
    if (!tutorialIsSparring() || state.phase === 'finished') return;
    state.phase = 'finished';
    state.player.action = null;
    state.opponent.attack = null;
    keys.clear();
    stopTheme();

    const playerWon = outcome === 'ko_win' || outcome === 'decision_win';
    tutorialState.resultSequenceName = playerWon ? 'lose' : 'victory';
    tutorialState.resultSequenceStartedAt = performance.now();
    if (playerWon) progression?.completeTutorial?.();

    const resultLabels = {
      ko_win: 'ENTRENAMIENTO SUPERADO',
      decision_win: 'ENTRENAMIENTO SUPERADO',
      decision_loss: 'ENTRENAMIENTO NO SUPERADO',
      ko_loss: 'ENTRENAMIENTO NO SUPERADO'
    };
    const title = resultLabels[outcome] || (playerWon ? 'ENTRENAMIENTO SUPERADO' : 'ENTRENAMIENTO NO SUPERADO');

    setOverlayMode('result');
    showOverlay();
    dom.overlayKicker.textContent = `PELEA CON ${TRAINER_PROFILE.name.toUpperCase()}`;
    dom.overlayTitle.textContent = title;
    dom.overlayText.textContent = playerWon
      ? 'Ya estás listo para pelear por tu cuenta.'
      : 'Todavía no. Puedes repetir la pelea o volver al menú y comenzar el entrenamiento desde cero.';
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
    dom.startButton.textContent = 'REPETIR PELEA';
    dom.menuReturnButton.hidden = false;
    dom.menuReturnButton.textContent = 'IR AL MENÚ';

    state.result = {
      outcome,
      winner: playerWon ? 'player' : 'opponent',
      close: Boolean(extra.close),
      round: state.round,
      playerHealth: Math.max(0, state.playerHealth),
      opponentHealth: Math.max(0, state.opponentHealth),
      stats: { ...state.stats },
      tutorial: true,
      scores: extra.playerScore == null ? null : {
        player: extra.playerScore,
        opponent: extra.opponentScore
      }
    };
    updatePlayModeLocks?.();
    setStatus(title.toLowerCase().replace(/^./, (c) => c.toUpperCase()) + '.');
    window.dispatchEvent(new CustomEvent('streamhub:boxing-result', { detail: state.result }));
  }

  function tutorialOnMove(direction) {
    if (!tutorialIsLesson()) return;
    if (tutorialState.step === 'movement') {
      tutorialState.movesTotal += 1;
      if (direction === 'left') tutorialState.movesLeft += 1;
      if (direction === 'right') tutorialState.movesRight += 1;
      tutorialProgressLines([
        `MOVIMIENTOS ${Math.min(tutorialState.movesTotal, 6)}/6`,
        `A · IZQUIERDA ${Math.min(tutorialState.movesLeft, 2)}/2`,
        `D · DERECHA ${Math.min(tutorialState.movesRight, 2)}/2`
      ]);
      if (tutorialState.movesTotal >= 6 && tutorialState.movesLeft >= 2 && tutorialState.movesRight >= 2) {
        tutorialStepReaction(() => tutorialSetStep('stamina'));
      }
      return;
    }

    if (tutorialState.step === 'dodge' && tutorialState.expectedDodge) tutorialState.dodgeIntent = direction;
  }

  function tutorialOnPlayerAttack(type) {
    if (!tutorialIsLesson()) return;
    if (tutorialState.step === 'stamina' && !tutorialState.staminaPunchDone) {
      tutorialState.staminaPunchDone = true;
      tutorialProgressLines(['ESTAMINA CONSUMIDA · OBSERVA CÓMO SE RECUPERA']);
      tutorialStepTimer = window.setTimeout(() => tutorialStepReaction(() => tutorialSetStep('punches')), 1200);
      return;
    }

    if (tutorialState.step !== 'punches') return;
    if (type === 'left') tutorialState.punchLeft += 1;
    if (type === 'right') tutorialState.punchRight += 1;
    tutorialProgressLines([
      `J ${Math.min(tutorialState.punchLeft, 6)}/6`,
      `K ${Math.min(tutorialState.punchRight, 6)}/6`
    ]);
    if (tutorialState.punchLeft >= 6 && tutorialState.punchRight >= 6) {
      tutorialStepReaction(() => tutorialSetStep('receive'));
    }
  }

  function tutorialPrepareTrainerAttack() {
    if (!tutorialIsLesson()) return;
    tutorialCenterFighters();
    state.opponent.state = 'idle';
    state.opponent.attack = null;

    if (tutorialState.step === 'receive') {
      tutorialState.attackScheduledAt = 0;
      beginOpponentAttack('jab', { telegraphMultiplier: 1.35 });
      return;
    }

    if (tutorialState.step === 'dodge') {
      const available = [];
      if (tutorialState.dodgeLeft < 3) available.push('left');
      if (tutorialState.dodgeRight < 3) available.push('right');
      if (!available.length) {
        tutorialSetStep('decision');
        return;
      }
      const direction = available[Math.floor(Math.random() * available.length)];
      tutorialState.expectedDodge = direction;
      tutorialState.dodgeIntent = '';
      tutorialState.attackScheduledAt = 0;
      tutorialProgressLines([
        `IZQUIERDA ${tutorialState.dodgeLeft}/3`,
        `DERECHA ${tutorialState.dodgeRight}/3`,
        direction === 'left' ? 'ESQUIVA HACIA LA IZQUIERDA · A' : 'ESQUIVA HACIA LA DERECHA · D'
      ]);
      beginOpponentAttack(direction === 'left' ? 'hookLeft' : 'hookRight', { telegraphMultiplier: 1.35 });
    }
  }

  function tutorialOverrideOpponentHit(hit) {
    if (!tutorialIsLesson()) return hit;
    if (tutorialState.step !== 'dodge' || !tutorialState.expectedDodge) return hit;
    return tutorialState.dodgeIntent === tutorialState.expectedDodge ? false : true;
  }

  function tutorialOnOpponentAttackResolved(hit, blocked = false) {
    if (!tutorialIsLesson()) return;

    if (tutorialState.step === 'receive') {
      if (hit && !blocked) {
        tutorialState.receivedHit = true;
        tutorialProgressLines(['GOLPE RECIBIDO · LA ESTAMINA TAMBIÉN BAJÓ']);
        tutorialStepReaction(() => tutorialSetStep('dodge'));
      } else {
        tutorialState.attackScheduledAt = performance.now() + 850;
      }
      return;
    }

    if (tutorialState.step !== 'dodge') return;
    if (!hit && tutorialState.dodgeIntent === tutorialState.expectedDodge) {
      if (tutorialState.expectedDodge === 'left') tutorialState.dodgeLeft += 1;
      if (tutorialState.expectedDodge === 'right') tutorialState.dodgeRight += 1;
    }
    tutorialState.expectedDodge = '';
    tutorialState.dodgeIntent = '';

    if (tutorialState.dodgeLeft >= 3 && tutorialState.dodgeRight >= 3) {
      tutorialStepReaction(() => tutorialSetStep('decision'));
      return;
    }

    tutorialProgressLines([
      `IZQUIERDA ${tutorialState.dodgeLeft}/3`,
      `DERECHA ${tutorialState.dodgeRight}/3`,
      hit ? 'INTÉNTALO DE NUEVO...' : 'BIEN · PREPÁRATE...'
    ]);
    tutorialState.attackScheduledAt = performance.now() + 900;
  }

  function updateTutorialTrainer(dt) {
    if (!tutorialIsLesson()) return;
    const opponent = state.opponent;

    if (opponent.state === 'telegraph' || opponent.state === 'directWindup') {
      opponent.moveDirection = 0;
      opponent.stateTimer -= dt;
      if (opponent.stateTimer <= 0) resolveOpponentAttack();
      return;
    }

    if (opponent.state === 'attack') {
      opponent.moveDirection = 0;
      opponent.stateTimer -= dt;
      if (opponent.stateTimer <= 0) {
        opponent.state = 'idle';
        opponent.attack = null;
      }
      return;
    }

    if (opponent.state === 'hit' || opponent.state === 'guard') {
      opponent.moveDirection = 0;
      opponent.stateTimer -= dt;
      if (opponent.stateTimer <= 0) {
        opponent.state = 'idle';
        opponent.attack = null;
        opponent.guardAfterHit = 0;
      }
      return;
    }

    opponent.state = 'idle';
    opponent.moveDirection = 0;
    opponent.cooldown = 999;

    if ((tutorialState.step === 'receive' || tutorialState.step === 'dodge')
      && tutorialState.attackScheduledAt > 0
      && performance.now() >= tutorialState.attackScheduledAt) {
      tutorialPrepareTrainerAttack();
    }
  }

  function creditsOpponentListHtml() {
    return FIGHTER_ORDER
      .map((id) => `<div>${FIGHTERS[id]?.name || id}</div>`)
      .join('');
  }

  function buildCreditsHtml() {
    return `
      <section class="credits-section">
        <h2>OPONENTES</h2>
        ${creditsOpponentListHtml()}
      </section>

      <section class="credits-section">
        <h2>PERSONAJES JUGABLES</h2>
        <div>Genérico #1</div>
        <div>Alessandro "Tibe" Tarantino ✝ 2013</div>
        <div>Alejandra "Nixxy" Diz ✝ 2026</div>
      </section>

      <section class="credits-section credits-dedication">
        <p>Alessandro fue y es uno de mis mejores amigos al que le arrebataron la vida injustamente en el 2013, para algunos simplemente un logo, para mí el mejor "loco" que podría haber conocido. La canción que suena de fondo una de sus canciones favoritas de ese momento (Don't You Worry Child - Swedish House Mafia)</p>

        <p>Alejandra era y es de las personas más bonitas que podría haber conocido, atenta, amable, preocupada e incondicional. Lamentablemente murió junto a su familia en el doble terremoto de La Guaira. Perdón por nunca haber terminado de cuadrar para jugar a los Backrooms con Tyler.</p>

        <p>"La vida es un minuto, para todo lo que queramos hacer y para todas las personas a nuestro alrededor, nunca te quedes sin decir lo que sientes"</p>

        <p>"No importa que tan inalcanzable sea lo que quieres lograr si realmente estás dispuesto a todo por lograrlo. Siempre es hoy el mejor día para hacer cosas imposibles".</p>
      </section>
    `;
  }

  function stopCreditsRoll() {
    if (creditsScrollRaf) cancelAnimationFrame(creditsScrollRaf);
    creditsScrollRaf = 0;
  }

  function closeCreditsSequence() {
    creditsRunToken += 1;
    stopCreditsRoll();
    if (dom.creditsVideo) {
      try {
        dom.creditsVideo.pause();
        dom.creditsVideo.removeAttribute('src');
        dom.creditsVideo.load();
      } catch (_) {}
      dom.creditsVideo.hidden = true;
    }
    if (dom.creditsRoll) dom.creditsRoll.hidden = true;
    if (dom.creditsSequence) {
      dom.creditsSequence.classList.add('hidden');
      dom.creditsSequence.setAttribute('aria-hidden', 'true');
    }
    dom.gameMenu.classList.remove('hidden');
    if (creditsSource === 'information') openInformationMenu();
    else showGameMenu();
  }

  function startCreditsRoll(token) {
    if (token !== creditsRunToken || !dom.creditsSequence || !dom.creditsRoll || !dom.creditsRollContent) return;
    if (dom.creditsVideo) dom.creditsVideo.hidden = true;
    dom.creditsRoll.hidden = false;
    dom.creditsRollContent.innerHTML = buildCreditsHtml();
    dom.creditsRollContent.style.transform = 'translate(-50%, 100vh)';

    const speed = Math.max(10, Number(creditsConfig.scrollPixelsPerSecond || 25));
    let offset = window.innerHeight;
    let last = performance.now();

    const tick = (now) => {
      if (token !== creditsRunToken) return;
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      offset -= speed * dt;
      dom.creditsRollContent.style.transform = `translate(-50%, ${offset}px)`;
      const end = -dom.creditsRollContent.scrollHeight - Math.max(40, window.innerHeight * 0.08);
      if (offset <= end) {
        stopCreditsRoll();
        const holdMs = Math.max(0, Number(creditsConfig.endHoldSeconds || 1.4) * 1000);
        window.setTimeout(() => {
          if (token === creditsRunToken) closeCreditsSequence();
        }, holdMs);
        return;
      }
      creditsScrollRaf = requestAnimationFrame(tick);
    };
    creditsScrollRaf = requestAnimationFrame(tick);
  }

  function playOptionalCreditsVideo(token) {
    return new Promise((resolve) => {
      const video = dom.creditsVideo;
      const path = String(creditsConfig.video || '').trim();
      if (!video || !path) {
        resolve(false);
        return;
      }

      let settled = false;
      let startupTimer = 0;
      const finish = (played) => {
        if (settled) return;
        settled = true;
        if (startupTimer) window.clearTimeout(startupTimer);
        video.removeEventListener('ended', onEnded);
        video.removeEventListener('error', onError);
        video.removeEventListener('playing', onPlaying);
        resolve(Boolean(played && token === creditsRunToken));
      };
      const onEnded = () => finish(true);
      const onError = () => finish(false);
      const onPlaying = () => {
        if (startupTimer) window.clearTimeout(startupTimer);
        startupTimer = 0;
      };
      video.addEventListener('ended', onEnded, { once: true });
      video.addEventListener('error', onError, { once: true });
      video.addEventListener('playing', onPlaying, { once: true });
      startupTimer = window.setTimeout(() => finish(false), 4000);

      try {
        video.src = path;
        video.preload = 'metadata';
        video.hidden = false;
        video.currentTime = 0;
        video.volume = muted ? 0 : channelVolume('music');
        video.load();
        const play = video.play();
        if (play?.catch) play.catch(() => finish(false));
      } catch (_) {
        finish(false);
      }
    });
  }

  async function launchCreditsSequence(source = 'information') {
    if (!dom.creditsSequence) return;
    const token = ++creditsRunToken;
    creditsSource = source;
    stopQuickplayPreview();
    stopMedalsPreview();
    stopStatisticsPreview();
    stopFighterSelectAudio();
    hidePrimaryMenuPanels();
    stopMenuMusic();
    stopTheme();
    dom.gameMenu.classList.add('hidden');

    if (dom.creditsMenuBackground && CONFIG.images.menu) {
      dom.creditsMenuBackground.style.backgroundImage = `url("${CONFIG.images.menu}")`;
    }
    dom.creditsSequence.classList.remove('hidden');
    dom.creditsSequence.setAttribute('aria-hidden', 'false');
    if (dom.creditsRoll) dom.creditsRoll.hidden = true;

    await playOptionalCreditsVideo(token);
    if (token !== creditsRunToken) return;
    startCreditsRoll(token);
  }

  function launchCompletionCredits() {
    launchCreditsSequence('ending');
  }
