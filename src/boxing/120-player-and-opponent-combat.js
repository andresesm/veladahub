  function getPlayerCenterX() {
    return state.player.x + (gameConfig.playerCenterOffsetX ?? 59);
  }

  function getOpponentCenterX() {
    return state.opponent.x + (gameConfig.opponentCenterOffsetX ?? 62);
  }

  function horizontalDistance() {
    return Math.abs(getPlayerCenterX() - getOpponentCenterX());
  }

  function playerInPunchRange() {
    return horizontalDistance() <= gameConfig.playerPunchRange;
  }

  function opponentInAttackRange(reach = gameConfig.opponentAttackStartRange) {
    return horizontalDistance() <= reach;
  }

  function playerSideSwitchCooldownSeconds() {
    return Math.max(0, Number(gameConfig.playerSideSwitchCooldownSeconds ?? 0.20));
  }

  function playerBlockCooldownSeconds() {
    return Math.max(0, Number(gameConfig.playerBlockCooldownSeconds ?? 0.55));
  }

  function playerBlockMaxSeconds() {
    return Math.max(0.25, Number(gameConfig.playerBlockMaxSeconds ?? 1.5));
  }

  function playerSameAttackCooldownSeconds(type) {
    const source = gameConfig.playerSameAttackCooldownSeconds || {};
    return Math.max(0, Number(source[type] ?? (type === 'left' ? 0.35 : 0.45)));
  }

  function tryPlayerMoveInput(code) {
    const direction = code === 'KeyA' ? -1 : code === 'KeyD' ? 1 : 0;
    if (!direction) return false;
    if (tutorialIsActive?.() && !tutorialInputAllowed?.('move')) return false;

    const player = state.player;
    if (state.phase !== 'fighting' || player.hitTimer > 0 || player.blocking || keys.has('KeyS')) return false;
    const switchingSide = player.lastMoveInput !== 0 && direction !== player.lastMoveInput;
    if (switchingSide && player.sideSwitchCooldown > 0) return false;

    // Cuando el cambio de lado si esta permitido, la nueva direccion toma el
    // control inmediatamente aunque la tecla anterior siga fisicamente pulsada.
    keys.delete(direction < 0 ? 'KeyD' : 'KeyA');
    keys.add(code);

    if (player.lastMoveInput === 0 || switchingSide) {
      player.sideSwitchCooldown = playerSideSwitchCooldownSeconds();
    }
    player.lastMoveInput = direction;
    if (tutorialIsActive?.()) tutorialOnMove(direction < 0 ? 'left' : 'right');
    return true;
  }

  function tryPlayerBlockInput() {
    if (tutorialIsActive?.() && !tutorialInputAllowed?.('block')) return false;
    const player = state.player;
    if (state.phase !== 'fighting' || player.blockCooldown > 0 || player.hitTimer > 0 || player.action) return false;
    keys.delete('KeyA');
    keys.delete('KeyD');
    player.lastMoveX = 0;
    player.moveHoldTime = 0;
    player.lastMoveInput = 0;
    player.blockHoldTime = 0;
    keys.add('KeyS');
    return true;
  }

  function startPlayerBlockCooldown() {
    const player = state.player;
    player.blocking = false;
    player.blockCooldown = Math.max(player.blockCooldown, playerBlockCooldownSeconds());
    player.blockHoldTime = 0;
    // Exige una nueva pulsacion despues del cooldown; mantener S hundida no
    // encadena defensas automaticamente.
    keys.delete('KeyS');
  }

  function tryPlayerAttack(type) {
    if (state.phase !== 'fighting') return;
    if (tutorialIsActive?.() && !tutorialInputAllowed?.('attack')) return;
    const player = state.player;
    const cost = gameConfig.staminaCost[type];
    const typeCooldown = Number(player.attackCooldown?.[type] || 0);
    if (player.hitTimer > 0 || player.action || player.blocking || keys.has('KeyS') || player.stamina < cost || typeCooldown > 0) return;

    const isLeft = type === 'left';
    const duration = isLeft ? 0.25 : 0.36;
    player.action = {
      type,
      elapsed: 0,
      impactAt: isLeft ? 0.085 : 0.13,
      duration,
      impactDone: false,
      aiRead: false,
      // RANDOM: la pose se sortea una sola vez al iniciar el golpe y se
      // mantiene durante toda la accion. El siguiente golpe vuelve a sortear.
      spriteVariant: playerProtagonistRandomFrameIndex(isLeft ? 'attackLight' : 'attackHeavy')
    };
    // Es un cooldown por TIPO de golpe. J y K conservan temporizadores separados,
    // por lo que el sistema evita J-J o K-K demasiado seguidos sin convertirlo
    // en un cooldown global que castigue alternar ataques.
    player.attackCooldown[type] = duration + playerSameAttackCooldownSeconds(type);
    player.stamina = clamp(player.stamina - cost, 0, gameConfig.staminaMax);
    state.stats.punchesThrown++;
    if (tutorialIsActive?.()) tutorialOnPlayerAttack(type);
  }

  function resolvePlayerPunch(action) {
    action.impactDone = true;
    const baseDamage = action.type === 'left' ? gameConfig.playerDamage.left : gameConfig.playerDamage.right;

    if (!playerInPunchRange()) {
      playerComboBreak?.('miss');
      if (state.opponent.state === 'evade') state.stats.opponentDodges++;
      addFloater(state.opponent.state === 'evade' ? 'ESQUIVA' : 'FUERA', getPlayerCenterX(), state.player.y - 4, '#d8deea');
      triggerRefereeReaction('brows', 0.42);
      announceCombat('playerMiss');
      return;
    }

    const opponent = state.opponent;
    if (opponent.state === 'guard') {
      playerComboBreak?.('opponent-block');
      state.stats.blocked++;
      state.stats.opponentBlocks++;
      opponent.stateTimer = Math.max(opponent.stateTimer, 0.16);
      playRandomSfx(['block1', 'block2', 'block3'], 0.58, 'sfx');
      addFloater('BLOQUEO', getOpponentCenterX(), opponent.y + 12, '#f1c765');
      triggerRefereeReaction('alert', 0.46);
      announceCombat('opponentBlock');
      return;
    }

    const counter = opponent.state === 'telegraph';
    const counterMultiplier = counter ? gameConfig.playerDamage.counterMultiplier : 1;
    // Combo is registered only after range + guard checks. Therefore misses and
    // blocked punches never receive the bonus and instead break the chain.
    const comboState = playerComboRegisterHit?.(action.type) || { damageMultiplier: 1 };
    const damage = baseDamage
      * counterMultiplier
      * fighterDamageTakenMultiplier()
      * currentTowerPlayerDamageMultiplier()
      * Math.max(1, Number(comboState.damageMultiplier || 1));
    state.opponentHealth = clamp(state.opponentHealth - damage, tutorialIsLesson?.() ? 1 : 0, gameConfig.maxHealth);
    state.stats.playerDamage += damage;
    state.stats.punchesLanded++;

    if (counter) {
      state.stats.counters++;
      opponent.attack = null;
      addFloater(`CONTRA -${formatCombatValue(damage)}`, getOpponentCenterX(), opponent.y + 5, '#f6d166');
      triggerRefereeReaction('surpriseMax', 0.92);
      announceCombat('counter');
    } else {
      addFloater(`-${formatCombatValue(damage)}`, getOpponentCenterX(), opponent.y + 6, '#ffffff');
      triggerRefereeReaction(action.type === 'right' ? 'surprise' : 'brows', action.type === 'right' ? 0.68 : 0.42);
      announceCombat(action.type === 'left' ? 'playerJab' : 'playerHard');
    }

    const diff = difficulty();
    const hitDuration = counter ? 0.39 : 0.23;
    opponent.state = 'hit';
    opponent.stateTimer = hitDuration;
    opponent.hitDuration = hitDuration;
    opponent.comboQueue = [];
    opponent.counterAfterGuard = false;
    opponent.hitVariant = Math.floor(Math.random() * Math.max(1, activeOpponentSprites.hit?.length || 1));
    opponent.guardAfterHit = counter ? 0.12 : diff.postHitGuard;
    if (action.type === 'left') playRandomSfx(['jab1', 'jab2'], 0.68, 'sfx');
    else playSfx('hard', 0.68, 'sfx');
    screenShake = Math.max(screenShake, action.type === 'right' ? 4.2 : 2.8);
    opponentFlash = 0.08;

    if (!tutorialIsLesson?.() && state.opponentHealth <= 0) finishFight('ko_win');
  }

  function chooseOpponentAttack() {
    const r = Math.random();
    if (state.round === 1) {
      if (r < 0.55) return 'jab';
      if (r < 0.80) return Math.random() < 0.5 ? 'hookLeft' : 'hookRight';
      return 'body';
    }
    if (state.round === 2) {
      if (r < 0.38) return 'jab';
      if (r < 0.78) return Math.random() < 0.5 ? 'hookLeft' : 'hookRight';
      return 'body';
    }
    if (r < 0.28) return 'jab';
    if (r < 0.74) return Math.random() < 0.5 ? 'hookLeft' : 'hookRight';
    return 'body';
  }

  function attackDefinition(type) {
    const definitions = {
      jab: { telegraph: 0.62, damage: 4, reach: 70 },
      hookLeft: { telegraph: 0.76, damage: 5.5, reach: 66 },
      hookRight: { telegraph: 0.76, damage: 5.5, reach: 66 },
      body: { telegraph: 0.72, damage: 5, reach: 62 },
      // Hidden SUPER-PUNCH trait: deliberately readable but meaningfully stronger.
      super: { telegraph: 1.02, damage: 9.5, reach: 70 }
    };
    return definitions[type];
  }

  function beginOpponentAttack(forcedType = null, options = {}) {
    const opponent = state.opponent;
    if (!tutorialIsLesson?.() && (opponent.staminaResting || opponentNeedsStaminaBreak?.())) {
      beginOpponentStaminaBreak?.();
      return false;
    }
    const diff = difficulty();
    let type = forcedType || chooseOpponentAttack();
    let def = attackDefinition(type);
    if (!def) return false;

    // Si la IA eligió un golpe que no alcanza desde su distancia actual, intenta
    // otro golpe NORMAL que sí llegue. Esto evita que se quede siguiendo al jugador
    // sin atacar por haber estabilizado el footwork justo fuera del alcance elegido.
    if (!opponentInAttackRange(def.reach) && !forcedType) {
      const reachable = ['jab', 'hookLeft', 'hookRight', 'body']
        .map((candidate) => [candidate, attackDefinition(candidate)])
        .filter(([, candidateDef]) => candidateDef && opponentInAttackRange(candidateDef.reach));
      if (reachable.length) {
        const selected = reachable[Math.floor(Math.random() * reachable.length)];
        type = selected[0];
        def = selected[1];
      }
    }

    // Cada golpe respeta su propio alcance antes siquiera de iniciar la preparación.
    if (!opponentInAttackRange(def.reach)) return false;

    const noCharge = Boolean(options.noCharge);
    const telegraphMultiplier = Math.max(0.18, Number(options.telegraphMultiplier ?? 1));
    const telegraphDuration = noCharge ? 0 : def.telegraph * diff.telegraph * telegraphMultiplier;
    opponent.state = noCharge ? 'directWindup' : 'telegraph';
    opponent.stateTimer = noCharge
      ? clamp(0.105 / Math.max(0.55, diff.reaction), 0.055, 0.125)
      : telegraphDuration;
    spendOpponentActionStamina?.('attack');
    opponent.attack = {
      type,
      definition: def,
      telegraphDuration,
      skill: options.skill || null,
      direct: noCharge,
      // charge y attack son RANDOM_POOL. Cada variante se elige una sola
      // vez al iniciar este ataque y permanece fija durante su estado.
      chargeVariant: Math.floor(Math.random() * Math.max(1, activeOpponentSprites.charge?.length || 1)),
      spriteVariant: Math.floor(Math.random() * Math.max(1, activeOpponentSprites.attack?.length || 1))
    };

    // Los ataques directos omiten por completo la animacion/SFX de carga. El
    // sprite de ataque aparece brevemente antes del impacto para conservar una
    // ventana visual minima y evitar golpes literalmente invisibles.
    if (!noCharge) {
      playRandomSfx(['charge1', 'charge2', 'charge3'], type === 'super' ? 0.62 : (state.round === 3 ? 0.54 : 0.45), 'sfx');
      if (type === 'super') triggerRefereeReaction('alert', 0.70);
      announceCombat(type === 'body' ? 'opponentChargeBody' : 'opponentCharge');
    }
    return true;
  }

  function resolveOpponentAttack() {
    const opponent = state.opponent;
    const attack = opponent.attack;
    if (!attack) return;

    const def = attack.definition;
    // El impacto se evalúa contra la posición REAL de ambos peleadores en este instante.
    // Ya no existe un targetX "congelado" al comenzar la animación: si te separas, falla.
    let hit = opponentInAttackRange(def.reach);
    if (tutorialIsLesson?.()) hit = tutorialOverrideOpponentHit(hit);

    opponent.state = 'attack';
    opponent.stateTimer = 0.13 / difficulty().speed;

    if (hit) {
      const isBlocking = state.player.blocking && state.player.hitTimer <= 0;
      const poweredDamage = def.damage * difficulty().power;
      const damage = isBlocking
        ? Math.max(0.5, poweredDamage * gameConfig.playerBlockDamageMultiplier)
        : poweredDamage;
      state.playerHealth = clamp(state.playerHealth - damage, tutorialIsLesson?.() ? 1 : 0, gameConfig.maxHealth);
      state.stats.opponentDamage += damage;
      state.stats.opponentHits++;
      if (attack.skill === 'technician') state.stats.opponentCounters++;
      state.player.action = null;

      if (state.playerHealth < gameConfig.maxHealth * 0.5 && !state.halfHealthShoutPlayed) {
        triggerHalfHealthCrowdMoment();
      }

      if (isBlocking) {
        triggerRefereeReaction('alert', 0.52);
        state.stats.playerBlocks++;
        state.player.hitTimer = 0.10;
        state.player.hitKind = 'block';
        state.player.hitVariant = playerProtagonistRandomFrameIndex('blockHit');
        startPlayerBlockCooldown();
        playRandomSfx(['block1', 'block2', 'block3'], 0.62, 'sfx');
        addFloater(`BLOQUEO -${formatCombatValue(damage)}`, getPlayerCenterX(), state.player.y - 10, '#9df0bc');
        screenShake = Math.max(screenShake, 2.1);
        announceCombat('playerBlock');
      } else {
        playerComboBreak?.('player-hit');
        // Receiving a clean hit also drains stamina. Jabs remove 25% of the
        // maximum bar; hooks/body/super remove 50%. Blocked chip damage does
        // not drain stamina.
        const staminaLossRatio = attack.type === 'jab' ? 0.25 : 0.50;
        state.player.stamina = clamp(
          state.player.stamina - gameConfig.staminaMax * staminaLossRatio,
          0,
          gameConfig.staminaMax
        );
        triggerRefereeReaction(attack.type.startsWith('hook') ? 'surpriseMax' : 'serious', attack.type.startsWith('hook') ? 0.86 : 0.58);
        state.player.hitTimer = 0.29;
        state.player.hitKind = 'hit';
        state.player.hitVariant = playerProtagonistRandomFrameIndex('hit');
        if (attack.type === 'jab') playRandomSfx(['jab1', 'jab2'], 0.70, 'sfx');
        else playSfx('hard', 0.70, 'sfx');
        addFloater(`-${formatCombatValue(damage)}`, getPlayerCenterX(), state.player.y - 10, '#ffb5bf');
        screenShake = Math.max(screenShake, attack.type.startsWith('hook') ? 5.5 : 4.0);
        playerFlash = 0.12;
        announceCombat('opponentHit');
      }
      if (tutorialIsLesson?.()) tutorialOnOpponentAttackResolved(true, isBlocking);
      if (!tutorialIsLesson?.() && state.playerHealth <= 0) finishFight('ko_loss');
    } else {
      state.stats.dodges++;
      triggerRefereeReaction('happy', 0.58);
      playRandomSfx(['dodge1', 'dodge2'], 0.47, 'sfx');
      addFloater('ESQUIVA', getPlayerCenterX(), state.player.y - 12, '#96f0c0');
      announceCombat('dodge');
      if (tutorialIsLesson?.()) tutorialOnOpponentAttackResolved(false, false);
    }
  }

  function updatePlayer(dt) {
    const p = state.player;
    p.hitTimer = Math.max(0, p.hitTimer - dt);
    p.sideSwitchCooldown = Math.max(0, p.sideSwitchCooldown - dt);
    p.blockCooldown = Math.max(0, p.blockCooldown - dt);
    p.attackCooldown.left = Math.max(0, p.attackCooldown.left - dt);
    p.attackCooldown.right = Math.max(0, p.attackCooldown.right - dt);
    if (p.hitTimer <= 0) p.hitKind = null;

    const wantsBlock = state.phase === 'fighting' && keys.has('KeyS');
    const canBlock = wantsBlock && p.blockCooldown <= 0 && p.hitTimer <= 0 && !p.action;
    if (canBlock) {
      p.blockHoldTime += dt;
      if (p.blockHoldTime >= playerBlockMaxSeconds()) {
        // Hard cap: holding S forever no longer creates a permanent guard.
        startPlayerBlockCooldown();
      } else {
        p.blocking = true;
      }
    } else {
      p.blocking = false;
      if (!wantsBlock) p.blockHoldTime = 0;
    }

    if (p.stamina < gameConfig.staminaMax) {
      // Recarga continua: una barra completamente vacía tarda staminaRechargeSeconds
      // en volver de 0 a staminaMax. Un jab deja media barra y, por tanto,
      // recupera esa mitad de forma proporcional en la mitad de ese tiempo.
      const rechargePerSecond = gameConfig.staminaMax / gameConfig.staminaRechargeSeconds;
      p.stamina = clamp(p.stamina + rechargePerSecond * dt, 0, gameConfig.staminaMax);
    }

    if (p.action) {
      p.action.elapsed += dt;
      if (!p.action.impactDone && p.action.elapsed >= p.action.impactAt) {
        resolvePlayerPunch(p.action);
      }
      if (p.action.elapsed >= p.action.duration) p.action = null;
    }

    if (p.hitTimer > 0) return;

    const dx = p.blocking ? 0 : ((keys.has('KeyD') ? 1 : 0) - (keys.has('KeyA') ? 1 : 0));
    const movementPenalty = p.action ? 0.47 : 1;
    const xSpeed = gameConfig.playerHorizontalSpeed * movementPenalty;
    p.x = clamp(p.x + dx * xSpeed * dt, gameConfig.playerMoveMinX, gameConfig.playerMoveMaxX);

    // A/D muestran primero el dodge. Si la tecla permanece pulsada, tras un
    // breve intervalo visual el sprite cambia a walkL/walkR sin alterar la
    // velocidad ni la logica de movimiento existente.
    if (dx === 0) {
      p.lastMoveX = 0;
      p.moveHoldTime = 0;
    } else {
      if (p.lastMoveX !== dx) p.moveHoldTime = 0;
      p.lastMoveX = dx;
      p.moveHoldTime += dt;
    }
  }

  function updateOpponent(dt) {
    if (tutorialIsLesson?.()) {
      updateTutorialTrainer(dt);
      return;
    }
    const o = state.opponent;
    const diff = difficulty();
    const fighterStats = selectedOpponentProfile().stats || {};

    tickOpponentSkillTimers(dt);
    updateOpponentTactic(dt);
    maybeActivateQuickFeet();

    if (o.state === 'staminaRest') {
      o.moveDirection = 0;
      o.stateTimer -= dt;
      if (o.stateTimer <= 0) {
        resetOpponentActionStamina?.();
        o.state = 'idle';
        o.cooldown = rand(0.28, 0.48);
      }
      return;
    }

    // Recovery can be visually interrupted by a player hit. If the logical
    // stamina-rest flag survives that hit, force the opponent back into the
    // recovery state before any movement, guard read or attack decision runs.
    if (o.staminaResting && o.state !== 'hit') {
      beginOpponentStaminaBreak?.();
      return;
    }

    // The rival can read some player attacks, but never every attack. The
    // chance is driven by reaction/defense plus the current points situation.
    if (maybeReactToPlayerAttack()) return;

    if (o.state === 'faker') {
      o.moveDirection = 0;
      o.fakerElapsed += dt;
      o.stateTimer = Math.max(0, o.fakerDuration - o.fakerElapsed);
      o.fakerPulseTimer -= dt;
      if (o.fakerPulseTimer <= 0) {
        const frames = (activeOpponentSprites?.charge || []).filter(Boolean);
        o.fakerPulseTimer = rand(0.08, 0.16);
        o.attack = {
          type: chooseOpponentAttack(),
          definition: null,
          skill: 'faker',
          chargeVariant: Math.floor(Math.random() * Math.max(1, frames.length)),
          spriteVariant: 0
        };
      }
      if (o.fakerElapsed >= o.fakerStrikeAt) {
        const type = chooseOpponentAttack();
        o.fakerStrikeAt = Number.POSITIVE_INFINITY;
        if (beginOpponentAttack(type, { skill: 'faker', telegraphMultiplier: rand(0.34, 0.52) })) return;
        o.state = 'idle';
        o.attack = null;
        o.cooldown = rand(0.28, 0.48);
        return;
      }
      if (o.fakerElapsed >= o.fakerDuration) {
        o.state = 'idle';
        o.attack = null;
        o.cooldown = rand(0.30, 0.55);
      }
      return;
    }

    if (o.state === 'directWindup') {
      o.moveDirection = 0;
      o.stateTimer -= dt;
      if (o.stateTimer <= 0) resolveOpponentAttack();
      return;
    }

    if (o.state === 'telegraph') {
      o.moveDirection = 0;
      o.stateTimer -= dt;
      if (o.stateTimer <= 0) resolveOpponentAttack();
      return;
    }

    if (o.state === 'attack') {
      o.moveDirection = 0;
      o.stateTimer -= dt;
      if (o.stateTimer <= 0) {
        o.state = 'recover';
        o.stateTimer = 0.27 / (diff.speed * diff.reaction);
      }
      return;
    }

    if (o.state === 'recover') {
      o.moveDirection = 0;
      o.stateTimer -= dt;
      if (o.stateTimer <= 0) {
        if (opponentNeedsStaminaBreak?.()) {
          beginOpponentStaminaBreak?.();
          return;
        }
        if (o.comboQueue?.length) {
          const next = o.comboQueue.shift();
          if (beginOpponentAttack(next, { skill: 'combo', telegraphMultiplier: 0.66 })) return;
          o.comboQueue = [];
        }
        o.state = 'idle';
        o.attack = null;
        const tacticScale = o.tactic === 'pressure' ? 0.78 : (o.tactic === 'protectLead' ? 1.22 : 1);
        o.cooldown = (Math.random() < diff.combo ? rand(0.16, 0.28) / diff.speed : rand(diff.attackMin, diff.attackMax)) * tacticScale;
      }
      return;
    }

    if (o.state === 'hit') {
      o.moveDirection = 0;
      o.stateTimer -= dt;
      if (o.stateTimer <= 0) {
        if (o.guardAfterHit > 0) {
          beginOpponentGuard(o.guardAfterHit, false);
          o.guardAfterHit = 0;
        } else {
          o.state = 'idle';
          o.attack = null;
          o.cooldown = rand(diff.attackMin * 0.75, diff.attackMax * 0.9);
        }
      }
      return;
    }

    if (o.state === 'guard') {
      o.moveDirection = 0;
      o.stateTimer -= dt;
      if (o.stateTimer <= 0) {
        if (opponentNeedsStaminaBreak?.()) {
          beginOpponentStaminaBreak?.();
          return;
        }
        const counterNow = Boolean(o.counterAfterGuard);
        o.counterAfterGuard = false;
        o.state = 'idle';
        if (counterNow && opponentInAttackRange(72)) {
          if (beginOpponentAttack('jab', { skill: 'technician', telegraphMultiplier: 0.60 })) return;
        }
        o.cooldown = rand(diff.attackMin * 0.65, diff.attackMax * 0.85);
      }
      return;
    }

    if (o.state === 'evade') {
      const quickCfg = opponentSkillSettings('quick-feet');
      const burst = o.quickFeetTimer > 0 ? Math.max(1, Number(quickCfg.speedMultiplier ?? 1.5)) : 1;
      const evadeSpeed = diff.trackSpeed * 1.55 * burst;
      const previousX = o.x;
      o.x = clamp(o.x + o.evadeDirection * evadeSpeed * dt, gameConfig.opponentMoveMinX, gameConfig.opponentMoveMaxX);
      const moved = o.x - previousX;
      o.moveDirection = Math.abs(moved) < 0.01 ? 0 : Math.sign(moved);
      o.stateTimer -= dt;
      if (o.stateTimer <= 0 || Math.abs(moved) < 0.001) {
        o.state = 'idle';
        o.evadeDirection = 0;
        o.moveDirection = 0;
        o.cooldown = rand(0.28, 0.55);
      }
      return;
    }

    const lead = opponentScoreLead();
    const defense = Math.max(0.25, Number(fighterStats.defense || 1));
    const pressure = Math.max(0.25, Number(fighterStats.pressure || 1));
    const quickCfg = opponentSkillSettings('quick-feet');
    const quickMultiplier = o.quickFeetTimer > 0 ? Math.max(1, Number(quickCfg.speedMultiplier ?? 1.5)) : 1;

    // Point-aware footwork. When ahead, the AI tries to protect distance and
    // make the player chase. When behind, it deliberately closes the ring.
    const preferredDistance = o.tactic === 'protectLead'
      ? 64
      : (o.tactic === 'pressure' ? 46 : 58);
    const playerCenter = getPlayerCenterX();
    const opponentCenter = getOpponentCenterX();
    const side = opponentCenter >= playerCenter ? 1 : -1;
    let desiredCenter = playerCenter + side * preferredDistance;

    // A clear points lead increases the urge to disengage; being behind does
    // the opposite. This makes the AI care about the judges, not only damage.
    if (lead > 14) desiredCenter += side * 4;
    else if (lead < -14) desiredCenter -= side * 6;

    const centerOffset = Number(gameConfig.opponentCenterOffsetX ?? 62);
    const targetX = clamp(desiredCenter - centerOffset, gameConfig.opponentMoveMinX, gameConfig.opponentMoveMaxX);
    const movementBias = o.tactic === 'pressure' ? 1.15 : (o.tactic === 'protectLead' ? 1.08 : 1);
    const previousX = o.x;
    o.x = approach(o.x, targetX, diff.trackSpeed * movementBias * quickMultiplier * dt);
    const moved = o.x - previousX;
    o.moveDirection = Math.abs(moved) < 0.01 ? 0 : Math.sign(moved);

    // Defensive AI can proactively shell up while protecting a lead. The
    // Technician trait increases the frequency but remains cooldown-limited.
    if (o.tactic === 'protectLead' && opponentInAttackRange(105) && o.cooldown <= 0) {
      const baseGuard = clamp(0.12 + (defense - 1) * 0.16, 0.08, 0.28);
      if (Math.random() < baseGuard * dt * 3.2) {
        beginOpponentGuard(rand(0.30, 0.58), false);
        o.cooldown = rand(0.45, 0.75);
        return;
      }
    }

    const cooldownRate = o.tactic === 'pressure' ? 1.18 * pressure : (o.tactic === 'protectLead' ? 0.82 : 1);
    o.cooldown -= dt * cooldownRate;
    if (o.cooldown > 0 || !opponentInAttackRange(70)) return;
    if (opponentNeedsStaminaBreak?.()) {
      beginOpponentStaminaBreak?.();
      return;
    }

    // Base arsenal: every rival can occasionally punch without using the
    // charge animation. Reaction raises the chance slightly, while protecting
    // a lead lowers it so the AI does not become relentlessly aggressive.
    const directBase = Math.max(0, Number(gameConfig.opponentDirectAttackChance ?? 0.12));
    const directChance = clamp(
      directBase * Math.sqrt(Math.max(0.5, diff.reaction)) * (o.tactic === 'protectLead' ? 0.72 : 1),
      0.06,
      0.20
    );
    if (Math.random() < directChance) {
      if (beginOpponentAttack(null, { noCharge: true })) return;
    }

    // Hidden traits are attempted only at tactical decision points, so an
    // active trait changes a fight without becoming the rival's permanent mode.
    if (checkOpponentSkillTrigger('faker') && opponentInAttackRange(88)) {
      beginOpponentFaker();
      return;
    }

    const superCfg = opponentSkillSettings('super-punch');
    const maxSupers = Math.max(0, Math.floor(Number(superCfg.maxPerRound ?? 2)));
    if (o.superPunchesUsed < maxSupers && checkOpponentSkillTrigger('super-punch')) {
      if (beginOpponentAttack('super', { skill: 'super-punch' })) {
        o.superPunchesUsed += 1;
        return;
      }
    }

    if (checkOpponentSkillTrigger('combo')) {
      if (beginOpponentCombo()) return;
      o.comboQueue = [];
    }

    if (checkOpponentSkillTrigger('technician')) {
      const cfg = opponentSkillSettings('technician');
      beginOpponentGuard(rand(
        Math.max(0.30, Number(cfg.guardMin ?? 0.42)),
        Math.max(0.36, Number(cfg.guardMax ?? 0.78))
      ), true);
      return;
    }

    if (!beginOpponentAttack()) {
      o.cooldown = rand(0.18, 0.34);
    }
  }

  const REFEREE_AMBIENT_POSES = ['serious', 'brows', 'alert', 'blink'];

