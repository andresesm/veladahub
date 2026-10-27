  function refereeImageForPose(pose) {
    const map = {
      serious: images.refereeSerious,
      brows: images.refereeBrows,
      alert: images.refereeAlert,
      blink: images.refereeBlink,
      crossarms: images.refereeCrossarms,
      happy: images.refereeHappy,
      happyMax: images.refereeHappyMax,
      surprise: images.refereeSurprise,
      surpriseMax: images.refereeSurpriseMax
    };
    return map[pose] || null;
  }

  function triggerRefereeReaction(pose, seconds = null) {
    const r = state.referee;
    if (!r || !pose) return;
    const fallback = Number(gameConfig.referee.reactionSeconds || 0.72);
    r.reaction = pose;
    r.reactionTimer = Math.max(0.18, Number(seconds == null ? fallback : seconds));
    r.moving = false;
  }

  function updateReferee(dt) {
    if (tutorialIsActive?.()) return;
    const r = state.referee;
    r.fightTimer = Math.max(0, r.fightTimer - dt);
    r.reactionTimer = Math.max(0, r.reactionTimer - dt);

    if (state.phase === 'countdown' || state.phase === 'round-end' || state.phase === 'midround') {
      r.moving = false;
      return;
    }


    if (state.phase !== 'fighting') return;

    if (r.fightTimer > 0) {
      r.moving = false;
      return;
    }

    if (r.reactionTimer > 0) {
      r.moving = false;
      return;
    }

    if (r.reaction) {
      r.reaction = null;
      r.ambientTimer = rand(
        Number(gameConfig.referee.ambientMinSeconds || 1.8),
        Number(gameConfig.referee.ambientMaxSeconds || 3.6)
      );
    }

    r.ambientTimer = Math.max(0, Number(r.ambientTimer || 0) - dt);
    if (r.ambientTimer <= 0) {
      const pose = REFEREE_AMBIENT_POSES[Math.floor(Math.random() * REFEREE_AMBIENT_POSES.length)];
      triggerRefereeReaction(pose, Number(gameConfig.referee.ambientPoseSeconds || 0.62));
      return;
    }

    // El referee patrulla siempre una franja inferior-derecha de la lona.
    // Las expresiones detienen brevemente la patrulla para que cada sprite sea legible.
    r.moving = true;
    r.x = approach(r.x, r.targetX, gameConfig.referee.speed * dt);
    r.groundY = approach(r.groundY, r.targetGroundY, gameConfig.referee.speed * 0.34 * dt);

    if (Math.abs(r.x - r.targetX) < 1.5 && Math.abs(r.groundY - r.targetGroundY) < 1) {
      const goLeft = r.targetX > (gameConfig.referee.xMin + gameConfig.referee.xMax) / 2;
      r.targetX = goLeft
        ? rand(gameConfig.referee.xMin, gameConfig.referee.xMin + 16)
        : rand(gameConfig.referee.xMax - 16, gameConfig.referee.xMax);
      r.targetGroundY = rand(gameConfig.referee.groundYMin, gameConfig.referee.groundYMax);
    }
  }

  function formatCombatValue(value) {
    const numeric = Number(value);
    if (!Number.isFinite(numeric)) return '0';
    const rounded = Math.round((numeric + Number.EPSILON) * 100) / 100;
    return rounded.toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1');
  }

  function addFloater(text, x, y, color) {
    floaters.push({ text, x, y, color, life: 0.72, maxLife: 0.72 });
  }

  function updateFloaters(dt) {
    for (let i = floaters.length - 1; i >= 0; i--) {
      const f = floaters[i];
      f.life -= dt;
      f.y -= 26 * dt;
      if (f.life <= 0) floaters.splice(i, 1);
    }
  }

  function updatePhase(dt) {
    if (state.phase === 'countdown') {
      state.phaseTime -= dt;
      const portion = gameConfig.countdownSeconds / 3;
      let title = '1';
      if (state.phaseTime > portion * 2) title = '3';
      else if (state.phaseTime > portion) title = '2';
      dom.overlayTitle.textContent = title;

      if (state.round > 1) {
        const transition = gameConfig.roundTransition || {};
        const targetX = Number(transition.centerX ?? gameConfig.opponentInitialX ?? 421);
        const remaining = Math.max(0.04, state.phaseTime);
        const distance = Math.abs(targetX - state.opponent.x);
        const minimumSpeed = Math.max(1, Number(transition.returnSpeed || 84));
        const speed = Math.max(minimumSpeed, distance / remaining);
        const previousX = state.opponent.x;
        state.opponent.x = approach(state.opponent.x, targetX, speed * dt);
        const moved = state.opponent.x - previousX;
        state.opponent.moveDirection = Math.abs(moved) < 0.01 ? 0 : Math.sign(moved);
      }

      if (state.phaseTime <= 0) beginRoundCombat();
      return;
    }

    if (state.phase === 'round-end') {
      const transition = gameConfig.roundTransition || {};
      const cornerX = Number(transition.cornerX ?? gameConfig.opponentMoveMinX ?? 228);
      const remaining = Math.max(0.04, state.phaseTime);
      const distance = Math.abs(state.opponent.x - cornerX);
      const minimumSpeed = Math.max(1, Number(transition.returnSpeed || 84));
      const speed = Math.max(minimumSpeed, distance / remaining);
      const previousX = state.opponent.x;
      state.opponent.x = approach(state.opponent.x, cornerX, speed * dt);
      const moved = state.opponent.x - previousX;
      state.opponent.moveDirection = Math.abs(moved) < 0.01 ? 0 : Math.sign(moved);
      state.phaseTime -= dt;
      if (state.phaseTime <= 0) beginMidround();
      return;
    }

    if (state.phase === 'midround') {
      state.phaseTime -= dt;
      state.opponent.moveDirection = 0;
      if (state.phaseTime <= 0) {
        // After five seconds resting in the corner, the regular 3-2-1 starts.
        // startRound() keeps the existing return walk toward center during it.
        startRound(state.round + 1);
      }
      return;
    }

    if (state.phase !== 'fighting') return;

    updatePlayerCombo?.(dt);

    if (tutorialIsLesson?.()) {
      updatePlayer(dt);
      if (state.phase !== 'fighting') return;
      updateOpponent(dt);
      return;
    }

    if (tutorialIsSparring?.()) {
      const activeFightMs = dt * 1000;
      state.fightActiveMs += activeFightMs;
      state.roundTime = Math.max(0, state.roundTime - dt);
      // La pelea de examen del tutorial no usa el aviso sonoro de los últimos 10 s.
      updatePlayer(dt);
      if (state.phase !== 'fighting') return;
      updateOpponent(dt);
      if (state.phase !== 'fighting') return;
      if (state.roundTime <= 0) endRound();
      return;
    }

    const activeFightMs = dt * 1000;
    state.fightActiveMs += activeFightMs;
    progression?.addFightTime?.(activeFightMs);
    state.roundTime = Math.max(0, state.roundTime - dt);
    if (!state.roundClapperPlayed && state.roundTime <= 11 && state.roundTime > 0) {
      state.roundClapperPlayed = true;
      playSfx('clapper', 1.0, 'sfx');
    }
    updatePlayer(dt);
    if (state.phase !== 'fighting') return;
    updateOpponent(dt);
    if (state.phase !== 'fighting') return;
    if (state.roundTime <= 0) endRound();
  }

  function update(dt) {
    if (state.phase === 'paused') {
      updateHud();
      syncMobileRuntimeUi();
      return;
    }

    animationClock += dt;
    crowdClock += dt;
    screenShake = Math.max(0, screenShake - 24 * dt);
    playerFlash = Math.max(0, playerFlash - dt);
    opponentFlash = Math.max(0, opponentFlash - dt);
    updateFloaters(dt);
    updatePhase(dt);
    updateReferee(dt);
    updateHud();
    syncMobileRuntimeUi();
  }

  function updateHud() {
    const playerPct = clamp(state.playerHealth / gameConfig.maxHealth * 100, 0, 100);
    const opponentPct = clamp(state.opponentHealth / gameConfig.maxHealth * 100, 0, 100);
    dom.playerHpBar.style.width = `${playerPct}%`;
    dom.opponentHpBar.style.width = `${opponentPct}%`;
    dom.playerHpText.textContent = Math.max(0, Math.ceil(state.playerHealth));
    dom.opponentHpText.textContent = Math.max(0, Math.ceil(state.opponentHealth));
    if (dom.playerNameText) dom.playerNameText.textContent = (currentPlayerName() || 'BOXEADOR').toUpperCase();
    dom.roundText.textContent = tutorialIsLesson?.() ? 'TUTORIAL' : `ROUND ${state.round} / ${gameConfig.rounds}`;
    dom.timerText.textContent = tutorialIsLesson?.() ? '--:--' : formatTime(state.roundTime);
    dom.playerHpBar.style.filter = playerPct <= 25 ? 'saturate(1.25) brightness(.85)' : '';
    dom.opponentHpBar.style.filter = opponentPct <= 25 ? 'saturate(1.25) brightness(.85)' : '';

    const canJab = state.player.stamina >= gameConfig.staminaCost.left && state.player.hitTimer <= 0 && !state.player.action && !state.player.blocking && state.player.attackCooldown.left <= 0;
    const canStrong = state.player.stamina >= gameConfig.staminaCost.right && state.player.hitTimer <= 0 && !state.player.action && !state.player.blocking && state.player.attackCooldown.right <= 0;
    const staminaPct = clamp(state.player.stamina / gameConfig.staminaMax * 100, 0, 100);
    const staminaEmpty = state.player.stamina < gameConfig.staminaCost.left;
    dom.staminaMeter.classList.toggle('ready', canJab);
    dom.staminaMeter.classList.toggle('partial', canJab && !canStrong);
    dom.staminaMeter.classList.toggle('cooling', staminaEmpty);
    dom.staminaMeter.classList.toggle('blocking', state.player.blocking);
    dom.staminaMeter.setAttribute('aria-label', state.player.blocking
      ? 'Cubriéndose'
      : canStrong ? 'Estamina completa: jab o golpe fuerte disponibles'
      : canJab ? 'Estamina suficiente para jab'
      : 'Estamina recuperándose');
    dom.staminaLabel.textContent = 'ESTAMINA';
    dom.staminaFill.style.width = `${staminaPct}%`;
  }

  function formatTime(seconds) {
    const whole = Math.max(0, Math.ceil(seconds));
    const mins = Math.floor(whole / 60);
    const secs = whole % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

