  // PunchHUB native player-combo system.
  // The combo recognises two valid patterns after the first clean hit:
  //   1) jab chain: J-J-J-J...
  //   2) alternating: J-K-J-K... (or the mirrored K-J-K-J...)
  // Any hit that violates the active pattern breaks that chain completely.
  const playerComboConfig = Object.freeze({
    windowSeconds: Math.max(0.1, Number(gameConfig.playerCombo?.windowSeconds ?? (Number(gameConfig.staminaRechargeSeconds || 2) + 0.5))),
    minimumVisibleCombo: Math.max(2, Math.floor(Number(gameConfig.playerCombo?.minimumVisibleCombo ?? 2))),
    damageBonusPerStep: clamp(Number(gameConfig.playerCombo?.damageBonusPerStep ?? 0.01), 0, 0.10),
    maxDamageBonus: clamp(Number(gameConfig.playerCombo?.maxDamageBonus ?? 0.10), 0, 0.30)
  });

  const playerComboState = {
    count: 0,
    maxCombo: 0,
    lastAttack: null,
    pattern: null,
    timeRemaining: 0
  };

  function playerComboEnabled() {
    // Tutorial is intentionally excluded from both gameplay bonus and visual UI.
    return runMode.type !== 'tutorial' && !tutorialIsActive?.();
  }

  function playerComboDamageMultiplier(count = playerComboState.count) {
    const steps = Math.max(0, Math.floor(Number(count) || 0) - 1);
    const bonus = Math.min(
      playerComboConfig.maxDamageBonus,
      steps * playerComboConfig.damageBonusPerStep
    );
    return 1 + bonus;
  }

  function playerComboSnapshot() {
    return Object.freeze({
      count: playerComboState.count,
      maxCombo: playerComboState.maxCombo,
      lastAttack: playerComboState.lastAttack,
      pattern: playerComboState.pattern,
      timeRemaining: playerComboState.timeRemaining,
      visible: playerComboEnabled() && playerComboState.count >= playerComboConfig.minimumVisibleCombo,
      damageMultiplier: playerComboEnabled() ? playerComboDamageMultiplier() : 1
    });
  }

  function renderPlayerComboBadge(pulse = false) {
    if (!dom.comboBadge) return;
    const snapshot = playerComboSnapshot();
    const visible = snapshot.visible && state.phase === 'fighting';
    dom.comboBadge.hidden = !visible;
    dom.comboBadge.classList.toggle('is-visible', visible);
    if (!visible) {
      dom.comboBadge.textContent = '';
      dom.comboBadge.classList.remove('is-pulse');
      return;
    }
    dom.comboBadge.textContent = `x${snapshot.count} COMBO`;
    if (pulse) {
      dom.comboBadge.classList.remove('is-pulse');
      void dom.comboBadge.offsetWidth;
      dom.comboBadge.classList.add('is-pulse');
    }
  }

  function playerComboStartFromHit(type) {
    playerComboState.count = 1;
    playerComboState.lastAttack = type;
    playerComboState.pattern = 'pending';
    playerComboState.timeRemaining = playerComboConfig.windowSeconds;
  }

  function playerComboBreak(reason = 'manual') {
    // maxCombo intentionally survives normal breaks until a completely new fight.
    playerComboState.count = 0;
    playerComboState.lastAttack = null;
    playerComboState.pattern = null;
    playerComboState.timeRemaining = 0;
    renderPlayerComboBadge(false);
    return playerComboSnapshot();
  }

  function playerComboResetFight() {
    playerComboState.count = 0;
    playerComboState.maxCombo = 0;
    playerComboState.lastAttack = null;
    playerComboState.pattern = null;
    playerComboState.timeRemaining = 0;
    if (state?.stats) state.stats.maxCombo = 0;
    renderPlayerComboBadge(false);
    return playerComboSnapshot();
  }

  function playerComboRegisterHit(attackType) {
    if (!playerComboEnabled()) return playerComboSnapshot();
    const type = String(attackType || '');
    if (type !== 'left' && type !== 'right') return playerComboSnapshot();

    let advanced = false;
    const chainActive = playerComboState.count > 0 && playerComboState.timeRemaining > 0;

    if (!chainActive) {
      playerComboStartFromHit(type);
    } else if (playerComboState.pattern === 'pending') {
      if (playerComboState.lastAttack === 'left' && type === 'left') {
        // J-J chooses the unlimited jab-chain pattern.
        playerComboState.pattern = 'jab-chain';
        playerComboState.count += 1;
        advanced = true;
      } else if (playerComboState.lastAttack !== type) {
        // J-K (or K-J) chooses the alternating pattern.
        playerComboState.pattern = 'alternating';
        playerComboState.count += 1;
        advanced = true;
      } else {
        // K-K is not a supported pattern.
        return playerComboBreak('invalid-pattern');
      }
    } else if (playerComboState.pattern === 'jab-chain') {
      if (type === 'left') {
        playerComboState.count += 1;
        advanced = true;
      } else {
        // A K breaks an established J-J-J... chain completely.
        return playerComboBreak('pattern-change');
      }
    } else if (playerComboState.pattern === 'alternating') {
      if (playerComboState.lastAttack !== type) {
        playerComboState.count += 1;
        advanced = true;
      } else {
        // Repeating either attack breaks an alternating chain completely.
        return playerComboBreak('repeated-alternating-hit');
      }
    } else {
      playerComboStartFromHit(type);
    }

    playerComboState.lastAttack = type;
    playerComboState.timeRemaining = playerComboConfig.windowSeconds;
    playerComboState.maxCombo = Math.max(playerComboState.maxCombo, playerComboState.count);
    if (state?.stats) state.stats.maxCombo = Math.max(Number(state.stats.maxCombo || 0), playerComboState.maxCombo);
    renderPlayerComboBadge(advanced && playerComboState.count >= playerComboConfig.minimumVisibleCombo);
    return playerComboSnapshot();
  }

  function updatePlayerCombo(dt) {
    if (!playerComboEnabled()) {
      if (playerComboState.count > 0) playerComboBreak('disabled-mode');
      else renderPlayerComboBadge(false);
      return;
    }
    if (state.phase !== 'fighting' || playerComboState.timeRemaining <= 0) return;
    playerComboState.timeRemaining = Math.max(0, playerComboState.timeRemaining - Math.max(0, Number(dt) || 0));
    if (playerComboState.timeRemaining <= 0 && playerComboState.count > 0) {
      playerComboBreak('timeout');
    }
  }
