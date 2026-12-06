  function opponentSpeedMultiplier(round = state.round) {
    const curves = gameConfig.opponentSpeed;
    const curve = curves[round] || curves[3];
    const roundDuration = Math.max(1, Number(currentRoundDurationSeconds?.() ?? gameConfig.roundSeconds));
    const progress = clamp(1 - state.roundTime / roundDuration, 0, 1);
    const end = round === 3 && state.opponent.round3Frenzy ? curve.frenzyEnd : curve.end;
    return lerp(curve.start, end, progress);
  }

  function difficulty(round = state.round) {
    const fighterStats = selectedOpponentProfile().stats || {};
    const modeBuff = currentModeDifficultyMultiplier();
    const speedStat = Math.max(0.25, Number(fighterStats.speed || 1) * modeBuff);
    const pressureStat = Math.max(0.25, Number(fighterStats.pressure || 1) * modeBuff);
    const defenseStat = Math.max(0.25, Number(fighterStats.defense || 1) * modeBuff);
    const reactionStat = Math.max(0.25, Number(fighterStats.reaction || 1) * modeBuff);
    const speed = opponentSpeedMultiplier(round) * speedStat;
    const guardByRound = [0, 0.16, 0.24, 0.30];
    const comboBase = [0, 0.08, 0.14, 0.18][round] || 0.18;
    return {
      speed,
      power: Math.max(0.25, Number(fighterStats.power || 1) * modeBuff),
      reaction: reactionStat,
      attackMin: 0.88 / speed / pressureStat,
      attackMax: 1.22 / speed / pressureStat,
      telegraph: 1 / (speed * reactionStat),
      trackSpeed: (gameConfig.opponentTrackSpeed || 122) * gameConfig.opponentHorizontalSpeedMultiplier * Math.sqrt(speed) * pressureStat,
      postHitGuard: (guardByRound[round] || 0.30) * defenseStat,
      combo: clamp((comboBase + Math.max(0, speed - 1) * 0.12) * pressureStat, 0.04, 0.45)
    };
  }

  function opponentStaminaStat() {
    const fighterStats = selectedOpponentProfile().stats || {};
    return Math.max(0.25, Number(fighterStats.stamina || 1));
  }

  function opponentActionStaminaConfig() {
    return gameConfig.opponentStamina || {};
  }

  function resetOpponentActionStamina() {
    const o = state.opponent;
    const cfg = opponentActionStaminaConfig();
    const baseBudget = Math.max(1, Number(cfg.baseActionBudget ?? 4));
    o.actionStaminaMax = baseBudget * opponentStaminaStat();
    o.actionStamina = o.actionStaminaMax;
    o.staminaResting = false;
  }

  function opponentNeedsStaminaBreak() {
    return Number(state.opponent.actionStamina || 0) <= 0;
  }

  function spendOpponentActionStamina(kind = 'attack') {
    if (tutorialIsLesson?.()) return;
    const cfg = opponentActionStaminaConfig();
    const cost = kind === 'guard'
      ? Math.max(0, Number(cfg.guardCost ?? 0.75))
      : Math.max(0, Number(cfg.attackCost ?? 1));
    state.opponent.actionStamina = Math.max(0, Number(state.opponent.actionStamina || 0) - cost);
  }

  function beginOpponentStaminaBreak() {
    const o = state.opponent;
    const cfg = opponentActionStaminaConfig();
    const min = Math.max(0.35, Number(cfg.restMinSeconds ?? 1.15));
    const max = Math.max(min, Number(cfg.restMaxSeconds ?? 1.65));

    // `staminaResting` is a logical flag, not an authoritative state. A clean
    // player hit can temporarily replace `staminaRest` with `hit`. Previously,
    // the early return below left the flag true while the opponent went back to
    // `idle`, so every future attack was rejected forever. Always restore the
    // actual rest state when the flag and the animation state become desynced.
    if (o.state === 'staminaRest' && o.stateTimer > 0) {
      o.staminaResting = true;
      return true;
    }

    o.state = 'staminaRest';
    o.stateTimer = rand(min, max);
    o.attack = null;
    o.comboQueue = [];
    o.counterAfterGuard = false;
    o.moveDirection = 0;
    o.staminaResting = true;
    return true;
  }

  function opponentSkillSettings(name) {
    const configKey = {
      'super-punch': 'superPunch',
      'quick-feet': 'quickFeet'
    }[name] || name;
    return gameConfig.opponentSkills?.[configKey] || {};
  }

  function opponentHasSkill(name) {
    return Boolean(state.opponent.activeSkills?.has?.(name));
  }

  function skillCooldownRange(name) {
    const cfg = opponentSkillSettings(name);
    return [Math.max(0.2, Number(cfg.cooldownMin ?? 5)), Math.max(0.3, Number(cfg.cooldownMax ?? 9))];
  }

  function armOpponentSkillCooldown(name, scale = 1) {
    const [min, max] = skillCooldownRange(name);
    state.opponent.skillCooldowns[name] = rand(min, Math.max(min, max)) * Math.max(0.2, scale);
  }

  function checkOpponentSkillTrigger(name) {
    const o = state.opponent;
    if (!opponentHasSkill(name) || Number(o.skillCooldowns[name] || 0) > 0) return false;
    const cfg = opponentSkillSettings(name);
    const chance = clamp(Number(cfg.triggerChance ?? 0.25), 0, 1);
    armOpponentSkillCooldown(name);
    return Math.random() < chance;
  }

  function rollOpponentSkills() {
    const o = state.opponent;
    const declared = Array.isArray(fighterProfile()?.skills) ? fighterProfile().skills : [];
    const chance = clamp(Number(gameConfig.opponentSkills?.activationChance ?? 0.33), 0, 1);
    o.activeSkills = new Set(declared.filter(() => Math.random() < chance));
    o.skillCooldowns = Object.create(null);
    o.activeSkills.forEach((name) => {
      // Give every active trait a short opening delay so the first seconds of
      // every fight remain readable and the trait feels like a match wrinkle.
      o.skillCooldowns[name] = rand(1.8, 4.0);
    });
  }

  function resetOpponentSkillRoundState() {
    const o = state.opponent;
    o.superPunchesUsed = 0;
    o.comboQueue = [];
    o.quickFeetTimer = 0;
    o.fakerElapsed = 0;
    o.fakerDuration = 0;
    o.fakerStrikeAt = 0;
    o.fakerPulseTimer = 0;
    o.counterAfterGuard = false;
    o.evadeDirection = 0;
    o.tactic = 'balanced';
    o.tacticTimer = rand(0.8, 1.5);
    resetOpponentActionStamina();
    o.activeSkills?.forEach?.((name) => {
      o.skillCooldowns[name] = rand(1.2, 3.2);
    });
  }

  function tickOpponentSkillTimers(dt) {
    const o = state.opponent;
    Object.keys(o.skillCooldowns || {}).forEach((name) => {
      o.skillCooldowns[name] = Math.max(0, Number(o.skillCooldowns[name] || 0) - dt);
    });
    o.quickFeetTimer = Math.max(0, Number(o.quickFeetTimer || 0) - dt);
  }

  function judgeScoresForStats(stats) {
    const source = stats || {};
    return {
      player: Number(source.playerDamage || 0)
        + Number(source.punchesLanded || 0) * 0.55
        + Number(source.dodges || 0) * 0.65
        + Number(source.counters || 0) * 1.5,
      opponent: Number(source.opponentDamage || 0)
        + Number(source.opponentHits || 0) * 0.55
        + Number(source.opponentDodges || 0) * 0.65
        + Number(source.opponentCounters || 0) * 1.5
        + Number(source.opponentBlocks || 0) * 0.20
    };
  }

  function currentJudgeScores() {
    return judgeScoresForStats(state.stats);
  }

  function opponentScoreLead() {
    const scores = currentJudgeScores();
    return scores.opponent - scores.player;
  }

  function beginOpponentGuard(duration, counterAfter = false) {
    const o = state.opponent;
    if (o.staminaResting || opponentNeedsStaminaBreak()) {
      beginOpponentStaminaBreak();
      return false;
    }
    const frames = (activeOpponentSprites?.block || []).filter(Boolean);
    o.blockVariant = Math.floor(Math.random() * Math.max(1, frames.length));
    o.state = 'guard';
    o.stateTimer = Math.max(0.12, Number(duration || 0.45));
    o.attack = null;
    o.moveDirection = 0;
    o.counterAfterGuard = Boolean(counterAfter);
    spendOpponentActionStamina('guard');
    return true;
  }

  function beginOpponentEvade(duration = 0.25) {
    const o = state.opponent;
    const opponentCenter = getOpponentCenterX();
    const playerCenter = getPlayerCenterX();
    o.state = 'evade';
    o.stateTimer = Math.max(0.12, Number(duration || 0.25));
    o.evadeDirection = opponentCenter >= playerCenter ? 1 : -1;
    o.moveDirection = o.evadeDirection;
    o.attack = null;
  }

  function maybeActivateQuickFeet() {
    const o = state.opponent;
    if (!opponentHasSkill('quick-feet') || Number(o.skillCooldowns['quick-feet'] || 0) > 0) return;
    const cfg = opponentSkillSettings('quick-feet');
    const trigger = Math.random() < clamp(Number(cfg.triggerChance ?? 0.34), 0, 1);
    armOpponentSkillCooldown('quick-feet');
    if (!trigger) return;
    o.quickFeetTimer = rand(
      Math.max(0.4, Number(cfg.durationMin ?? 1.2)),
      Math.max(0.5, Number(cfg.durationMax ?? 2.4))
    );
  }

  function beginOpponentFaker() {
    const o = state.opponent;
    const cfg = opponentSkillSettings('faker');
    o.state = 'faker';
    o.attack = null;
    o.moveDirection = 0;
    o.fakerElapsed = 0;
    o.fakerDuration = rand(
      Math.max(0.5, Number(cfg.durationMin ?? 0.8)),
      Math.max(0.6, Number(cfg.durationMax ?? 1.55))
    );
    o.fakerStrikeAt = rand(o.fakerDuration * 0.42, o.fakerDuration * 0.92);
    o.fakerPulseTimer = 0;
    o.stateTimer = o.fakerDuration;
  }

  function beginOpponentCombo() {
    const o = state.opponent;
    const finisher = Math.random() < 0.5 ? 'hookLeft' : 'hookRight';
    o.comboQueue = ['jab', finisher];
    return beginOpponentAttack('jab', { skill: 'combo', telegraphMultiplier: 0.78 });
  }

  function maybeReactToPlayerAttack() {
    const action = state.player.action;
    const o = state.opponent;
    if (!action || action.impactDone || action.aiRead) return false;
    if (!['idle', 'recover'].includes(o.state)) return false;
    action.aiRead = true;

    const stats = selectedOpponentProfile().stats || {};
    const reaction = Math.max(0.25, Number(stats.reaction || 1));
    const defense = Math.max(0.25, Number(stats.defense || 1));
    const lead = opponentScoreLead();

    // Rare perfect block available to every rival, independent of traits.
    // Defense/reaction can improve it slightly, but it remains uncommon.
    const perfectBlockBase = Math.max(0, Number(gameConfig.opponentPerfectBlockChance ?? 0.055));
    const perfectBlockChance = clamp(
      perfectBlockBase + Math.max(0, reaction - 1) * 0.018 + Math.max(0, defense - 1) * 0.018,
      0.025,
      0.095
    );
    if (Math.random() < perfectBlockChance) {
      beginOpponentGuard(rand(0.17, 0.24) / Math.sqrt(reaction), false);
      return true;
    }

    if (checkOpponentSkillTrigger('technician')) {
      const cfg = opponentSkillSettings('technician');
      beginOpponentGuard(rand(
        Math.max(0.28, Number(cfg.guardMin ?? 0.42)),
        Math.max(0.34, Number(cfg.guardMax ?? 0.78))
      ), true);
      return true;
    }

    const leadGuardBonus = lead > 8 ? 0.10 : lead < -8 ? -0.03 : 0;
    const guardChance = clamp(0.08 + (defense - 0.75) * 0.16 + (reaction - 0.75) * 0.09 + leadGuardBonus, 0.06, 0.34);
    const evadeChance = clamp(0.05 + (reaction - 0.75) * 0.13 + (action.type === 'right' ? 0.06 : 0), 0.04, 0.26);
    const roll = Math.random();
    if (roll < guardChance) {
      beginOpponentGuard(rand(0.18, 0.34) / Math.sqrt(reaction));
      return true;
    }
    if (roll < guardChance + evadeChance) {
      beginOpponentEvade(rand(0.18, 0.31) / Math.sqrt(reaction));
      return true;
    }
    return false;
  }

  function updateOpponentTactic(dt) {
    const o = state.opponent;
    o.tacticTimer = Math.max(0, Number(o.tacticTimer || 0) - dt);
    if (o.tacticTimer > 0) return;
    o.tacticTimer = rand(1.0, 2.0);

    const lead = opponentScoreLead();
    const hpGap = state.opponentHealth - state.playerHealth;
    const profile = selectedOpponentProfile().stats || {};
    const defense = Math.max(0.25, Number(profile.defense || 1));
    const pressure = Math.max(0.25, Number(profile.pressure || 1));

    if (lead >= 8 || hpGap <= -22) {
      o.tactic = Math.random() < clamp(0.58 + (defense - 1) * 0.18, 0.42, 0.78) ? 'protectLead' : 'balanced';
    } else if (lead <= -8 || hpGap >= 22) {
      o.tactic = Math.random() < clamp(0.58 + (pressure - 1) * 0.18, 0.42, 0.82) ? 'pressure' : 'balanced';
    } else {
      const r = Math.random();
      o.tactic = r < 0.20 * defense ? 'protectLead' : (r > 0.78 / Math.max(0.65, pressure) ? 'pressure' : 'balanced');
    }
  }

